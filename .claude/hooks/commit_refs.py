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
call parsed the file. A command with no `git commit`, or whose files include none of these, passes untouched. A
failure of the hook itself lets the commit through.

Exit 0 allows the call; exit 2 blocks it and shows stderr to the agent.
"""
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


def commit_paths(cmd):
    """The paths of each `git commit` in the command, here-document bodies left out: those after `--`, or None for a
    commit without them; None for the whole when the rest cannot be read as words (an unclosed quote)."""
    try:
        lex = shlex.shlex(strip_heredocs(cmd), posix=True, punctuation_chars=";&|")
        lex.whitespace_split = True
        words = list(lex)
    except ValueError:
        return None
    out, part = [], []
    for w in words + [";"]:
        if w and set(w) <= set(";&|"):
            g = part.index("git") if "git" in part else len(part)
            i = g + 1 if all("=" in w for w in part[:g]) else len(part)  # git as the command, after VAR=value only
            while i < len(part) and part[i].startswith("-"):  # git's own options: -C <dir>, -c <k=v>, --no-pager
                i += 2 if part[i] in ("-C", "-c") else 1
            if i < len(part) and part[i] == "commit":
                rest = part[i + 1:]
                out.append(rest[rest.index("--") + 1:] if "--" in rest else None)
            part = []
        else:
            part.append(w)
    return out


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
    groups = commit_paths(cmd)
    if groups is None:
        return 0
    paths = []
    for g in groups:
        if g is None:
            g = subprocess.run(["git", "diff", "--cached", "--name-only"], cwd=ROOT, capture_output=True,
                               text=True).stdout.split()
        paths += g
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
