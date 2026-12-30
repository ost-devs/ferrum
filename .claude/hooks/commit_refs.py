#!/usr/bin/env python3
"""PreToolUse hook on Bash, for every session and subagent (docs/decisions/method.md, "The end-of-stage review of
`ferrum-state`'s improvement delta").

Runs `tools/check_refs.py` on the files a `git commit` is about to record, and blocks the commit while it has findings.
The check was written into every role's instructions as "run it on what you wrote", and a plan line above its limit
still stayed in five commits of ferrum-state's improvement delta, through two roles, until a later rewrite removed it:
a rule that must bind a running session is a check at the write (M46).

What is checked: the paths after `--` of the commit (the form every role uses), or the staged paths when there is no
`--`; of them, the `.md` and `.py` files under docs/, .claude/ and tools/, and README.md and CLAUDE.md at the root, as
`python3 tools/check_refs.py docs .claude tools` would read them (a decision record makes it check docs/decisions/,
which check_refs reads only as a directory; learnings, coherence reviews and oracle files are not checked, as there).
Each `.jsonl` file of the commit under docs/ is also read line by line, and a line that is not JSON blocks the commit:
a row hand-edited with an unescaped quote (`view.imp.005`, 9e6fca7) stayed unreadable to every tool until a later
call parsed the file. A directory after `--` is read as the changed files under it. A command with no `git commit`, or
whose files include none of these, passes untouched; a commit whose paths the hook cannot read is blocked, since a
commit nobody checked looks like a clean one (four commits of `ferrum-view`'s S5 call 7 passed so, 2026-12-30). A
failure of the hook itself lets the commit through.

Exit 0 allows the call; exit 2 blocks it and shows stderr to the agent.
"""
import glob
import json
import os
import re
import shlex
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
COMMIT = re.compile(r"\bgit\s+(?:-C\s+\S+\s+)?commit\b")


HEREDOC = re.compile(r"(?<!<)<<(?!<)-?\s*(['\"]?)(\w+)\1")


def strip_heredocs(cmd):
    """The command without the bodies of its here-documents: a body is data, not words of the command, and an
    apostrophe in one (Python or prose fed to `python3 - <<'EOF'`) made the whole command unreadable, so a commit
    chained after it went through unchecked (2026-12-16)."""
    out, lines, i = [], cmd.split("\n"), 0
    while i < len(lines):
        out.append(lines[i])
        ends = [m.group(2) for m in HEREDOC.finditer(lines[i])]
        i += 1
        for end in ends:
            while i < len(lines) and lines[i].strip() != end:
                i += 1
            i += 1  # the delimiter line
    return "\n".join(out)


def words(cmd):
    """The command's words with its separators (`;`, `&`, `|`, a newline) as words of their own, here-document bodies
    and comments left out; None when it cannot be read as words (an unclosed quote)."""
    lex = shlex.shlex(strip_heredocs(cmd).replace("\\\n", " "), posix=True, punctuation_chars=";&|\n")
    lex.whitespace, lex.whitespace_split = " \t\r", True
    lex.commenters = ""
    out, comment = [], False
    try:
        for w in lex:
            if w and set(w) <= set(";&|\n"):
                comment = comment and "\n" not in w
                out.append(w)
            else:
                comment = comment or w.startswith("#")
                if not comment:
                    out.append(w)
    except ValueError:
        return None
    return out


VAR = re.compile(r"\$(?:\{(\w+)\}|(\w+))")
SHELL = {"then", "do", "else", "{", "(", "!", "time"}  # words a command may follow


def commit_paths(cmd):
    """(groups, unread): the paths of each `git commit` in the command, those after `--`, or None for a commit without
    them; and each path of one that this hook cannot turn into names (`$(...)`, a variable the command does not set
    itself). A variable set earlier in the same command (`F="a b"; git commit ... -- $F`) is replaced by its words,
    and a glob by the files it matches: until 2026-12-30 both were read as the name of no file, and a command on a
    line of its own after another was not seen, so such commits went through unchecked."""
    ws = words(cmd)
    if ws is None:
        return [], (["the command, which has an unclosed quote as this hook reads it"] if COMMIT.search(strip_heredocs(cmd)) else [])
    groups, unread, part, env = [], [], [], {}
    for w in ws + [";"]:
        if not (w and set(w) <= set(";&|\n")):
            part.append(w)
            continue
        while part and (part[0] in SHELL or re.match(r"\w+=", part[0])):
            if "=" in part[0] and part[0] not in SHELL:
                k, _, v = part[0].partition("=")
                env[k] = VAR.sub(lambda m: env.get(m.group(1) or m.group(2), m.group(0)), v)
            part.pop(0)
        if part and part[0].lstrip("(") == "git":
            i = 1
            while i < len(part) and part[i].startswith("-"):  # git's own options: -C <dir>, -c <k=v>, --no-pager
                i += 2 if part[i] in ("-C", "-c") else 1
            if i < len(part) and part[i] == "commit":
                rest, got = part[i + 1:], None
                if "--" in rest:
                    got = []
                    for x in rest[rest.index("--") + 1:]:
                        if re.match(r"\d*[<>]", x):  # a redirection, not a path
                            continue
                        for y in VAR.sub(lambda m: env.get(m.group(1) or m.group(2), m.group(0)), x).split():
                            y = y.rstrip(")")
                            if "$" in y or "`" in y:
                                unread.append(y)
                            elif re.search(r"[*?\[]", y):
                                got += [os.path.relpath(f, ROOT) for f in glob.glob(os.path.join(ROOT, y), recursive=True)] or [y]
                            else:
                                got.append(y)
                groups.append(got)
        part = []
    return groups, unread


def wanted(path):
    p = os.path.normpath(path)
    if p in ("README.md", "CLAUDE.md"):
        return p
    if not p.endswith((".md", ".py")) or not p.split("/")[0] in ("docs", ".claude", "tools"):
        return None
    if p.startswith("docs/decisions/"):
        return "docs/decisions"
    if "/oracle/" in p or p.startswith("docs/workflow/reviews/") or os.path.basename(p) == "learnings.md" \
            or p.startswith(".claude/worktrees/"):
        return None
    return p


def main() -> int:
    data = json.load(sys.stdin)
    if data.get("tool_name") != "Bash":
        return 0
    cmd = (data.get("tool_input") or {}).get("command") or ""
    if not COMMIT.search(cmd):
        return 0
    groups, unread = commit_paths(cmd)
    if unread:
        print("Blocked: this hook reads the paths of a commit to check them, and cannot read these: "
              + ", ".join(sorted(set(unread))[:5]) + ". Run the commit in a command of its own, with each path written "
              "out after `--` (or a variable the same command sets to the paths).", file=sys.stderr)
        return 2
    paths = []
    for g in groups:
        if g is None:
            g = subprocess.run(["git", "diff", "--cached", "--name-only"], cwd=ROOT, capture_output=True,
                               text=True).stdout.split()
        for x in g:
            if os.path.isdir(os.path.join(ROOT, x)):  # the changed files under it
                st = subprocess.run(["git", "diff", "HEAD", "--name-only", "--", x], cwd=ROOT, capture_output=True, text=True)
                paths += st.stdout.split()
            else:
                paths.append(x)
    bad = []
    for p in sorted(set(paths)):
        f = os.path.join(ROOT, p)
        if p.endswith(".jsonl") and os.path.normpath(p).startswith("docs/") and os.path.isfile(f):
            for i, line in enumerate(open(f, encoding="utf-8"), 1):
                try:
                    line.strip() and json.loads(line)
                except ValueError as e:
                    bad.append(f"{p}:{i}: {e}")
    if bad:
        print("Blocked: these lines are not JSON; fix each one, then commit again.\n" + "\n".join(bad), file=sys.stderr)
        return 2
    args = sorted({w for w in (wanted(p) for p in paths) if w and os.path.exists(os.path.join(ROOT, w))})
    if not args:
        return 0
    r = subprocess.run([sys.executable, "tools/check_refs.py", *args], cwd=ROOT, capture_output=True, text=True,
                       timeout=55)
    if r.returncode == 0 or "findings" not in r.stdout:
        return 0
    print("Blocked: tools/check_refs.py finds these in the files of this commit. Fix each file where the finding "
          "says the fact goes (never the wording alone), then commit again.\n" + r.stdout.strip(), file=sys.stderr)
    return 2


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception:  # the hook never stops work by failing itself
        sys.exit(0)
