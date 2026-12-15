#!/usr/bin/env python3
"""The release mark of each crate: its tag and its GitHub release, made from the committed changelog
(docs/workflow/conformance.md §4; docs/decisions/method.md, "M70").

    python3 tools/release.py plan                      what publish would make, and what exists; makes nothing
    python3 tools/release.py notes <crate> <version>   the release notes of one entry
    python3 tools/release.py publish                   make each absent tag and release (the workflow's, with GH_TOKEN)
    python3 tools/release.py check <crate>             the newest entry, on the working tree, before its release commit
    (--root <dir>: another clone than the repository, for trying the tool)

Each `## <version> · <date>` heading of a `crates/<crate>/CHANGELOG.md` is one release. Its commit is the first that
added the heading (`git log --reverse -S`), which must hold `version = "<version>"` in the crate's `Cargo.toml`, or the
tool fails. The tag `<crate>-v<version>` is annotated, on that commit, with the message `<crate> <version> · <date>`,
a blank line and the entry's body; the release is titled `<crate> <version>`, its notes are the entry's body, and it is
a pre-release while the version is `0.x` (the API is provisional until the facade's first release,
docs/workflow/README.md §4). A tag that exists with another commit or another message is never moved: `plan` prints it
as differing and `publish` fails on it. `plan` reads the local tags and, where `git ls-remote` reaches the remote, the
remote's; `publish` fetches the tags first, pushes each tag it makes to `origin`, and calls `gh` for the releases.

Since a tag is made from the first commit that adds the heading and is never moved, an entry must be whole at that
commit. `check` reads the crate's newest entry as the files stand and fails unless its version is the one in
`Cargo.toml` and it names, by id, every row of docs/parity/<crate>/raw/improvements.jsonl that is not a `candidate` and
is new or of another status than at the previous entry's commit (`.NNN` after a full id is read with that id's
prefix). The orchestrator runs it before the release commit (docs/workflow/conformance.md §4); it is the case of
ferrum-state 0.2.0, whose first release commit lacked the declined and scheduled rows the plan named.
"""
import glob, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HEADING = re.compile(r"^## (\d+\.\d+\.\d+) · (\d{4}-\d{2}-\d{2})\s*$")


def git(root, *args, check=True, stdin=None):
    r = subprocess.run(["git", *args], cwd=root, capture_output=True, text=True, input=stdin)
    if check and r.returncode != 0:
        sys.exit(f"git {' '.join(args)} failed: {r.stderr.strip()}")
    return r


def entries(root):
    """(crate, version, date, heading, body) for every changelog entry, newest first per crate."""
    out = []
    for path in sorted(glob.glob(os.path.join(root, "crates", "*", "CHANGELOG.md"))):
        crate = os.path.basename(os.path.dirname(path))
        lines = open(path, encoding="utf-8").read().split("\n")
        heads = [(i, HEADING.match(l)) for i, l in enumerate(lines) if HEADING.match(l)]
        for k, (i, m) in enumerate(heads):
            end = heads[k + 1][0] if k + 1 < len(heads) else len(lines)
            body = "\n".join(lines[i + 1:end]).strip("\n")
            out.append((crate, m.group(1), m.group(2), lines[i], body))
    return out


def commit_of(root, crate, version, heading):
    rel = f"crates/{crate}/CHANGELOG.md"
    revs = git(root, "log", "--format=%H", "--reverse", "-S" + heading, "--", rel).stdout.split()
    if not revs:
        sys.exit(f"{crate} {version}: no commit adds the heading {heading!r} to {rel} (is the clone shallow?)")
    rev = revs[0]
    toml = git(root, "show", f"{rev}:crates/{crate}/Cargo.toml").stdout
    if not re.search(r'(?m)^version\s*=\s*"' + re.escape(version) + '"', toml):
        sys.exit(f"{crate} {version}: the commit {rev[:7]} that adds its entry does not hold version = \"{version}\" in crates/{crate}/Cargo.toml")
    return rev


def message(crate, version, date, body):
    return f"{crate} {version} · {date}\n\n{body}\n"


def local_tag(root, tag):
    """(commit, message) of a local annotated tag, or None."""
    if git(root, "rev-parse", "-q", "--verify", f"refs/tags/{tag}", check=False).returncode != 0:
        return None
    rev = git(root, "rev-list", "-n1", tag).stdout.strip()
    kind = git(root, "cat-file", "-t", tag).stdout.strip()
    msg = git(root, "tag", "-l", "--format=%(contents)", tag).stdout if kind == "tag" else ""
    return rev, msg


def remote_tags(root):
    """{tag: commit} on origin, or None when the remote cannot be read."""
    r = git(root, "ls-remote", "--tags", "origin", check=False)
    if r.returncode != 0:
        return None
    tags = {}
    for line in r.stdout.splitlines():
        sha, ref = line.split("\t")
        name = ref[len("refs/tags/"):]
        if name.endswith("^{}"):
            tags[name[:-3]] = sha  # the commit an annotated tag points to
        else:
            tags.setdefault(name, sha)
    return tags


def state(found, rev, msg):
    if found is None:
        return "absent"
    if found[0] != rev:
        return f"differs: at {found[0][:7]}, not {rev[:7]}"
    if found[1].rstrip("\n") != msg.rstrip("\n"):
        return "differs: its message is not the entry"
    return "equal"


IMP_ID = re.compile(r"\b([a-z]+\.imp\.)(\d{3})\b|(?<![\w.])\.(\d{3})\b")


def named_rows(body):
    """The register ids an entry names, short forms `.NNN` read with the prefix of the last full id before them."""
    out, prefix = set(), None
    for m in IMP_ID.finditer(body):
        if m.group(1):
            prefix = m.group(1); out.add(prefix + m.group(2))
        elif prefix:
            out.add(prefix + m.group(3))
    return out


def register(text):
    import json
    return {r["id"]: r.get("status") for r in (json.loads(l) for l in text.split("\n") if l.strip())}


def check(root, crate):
    mine = [e for e in entries(root) if e[0] == crate]
    if not mine:
        sys.exit(f"no entry in crates/{crate}/CHANGELOG.md")
    _, version, date, heading, body = mine[0]
    fails = []
    toml = open(os.path.join(root, "crates", crate, "Cargo.toml"), encoding="utf-8").read()
    if not re.search(r'(?m)^version\s*=\s*"' + re.escape(version) + '"', toml):
        fails.append(f"crates/{crate}/Cargo.toml does not hold version = \"{version}\"")
    rel = f"docs/parity/{crate}/raw/improvements.jsonl"
    now = register(open(os.path.join(root, rel), encoding="utf-8").read()) if os.path.exists(os.path.join(root, rel)) else {}
    before = {}
    if len(mine) > 1:
        rev = commit_of(root, crate, mine[1][1], mine[1][3])
        r = git(root, "show", f"{rev}:{rel}", check=False)
        before = register(r.stdout) if r.returncode == 0 else {}
    want = sorted(i for i, st in now.items() if st != "candidate" and before.get(i) != st)
    missing = [i for i in want if i not in named_rows(body)]
    if missing:
        fails.append(f"rows new or changed since the previous entry, not named: {', '.join(missing)}")
    print(f"{crate} {version} · {date}: {len(want)} rows new or changed since the previous entry, "
          f"{len(want) - len(missing)} named")
    for f in fails:
        print(f"FAIL  {f}")
    return 1 if fails else 0


def main(argv):
    root = ROOT
    if "--root" in argv:
        i = argv.index("--root"); root = os.path.abspath(argv[i + 1]); del argv[i:i + 2]
    if not argv or argv[0] not in ("plan", "notes", "publish", "check"):
        sys.exit(__doc__)
    cmd = argv[0]
    if cmd == "check":
        if len(argv) != 2:
            sys.exit(__doc__)
        return check(root, argv[1])
    if cmd == "notes":
        if len(argv) != 3:
            sys.exit(__doc__)
        for crate, version, date, heading, body in entries(root):
            if (crate, version) == (argv[1], argv[2]):
                print(body); return 0
        sys.exit(f"no entry {argv[2]} in crates/{argv[1]}/CHANGELOG.md")
    if cmd == "publish":
        git(root, "fetch", "--tags", "--force", "origin")
    remote = remote_tags(root) if cmd == "plan" else None
    failed = 0
    for crate, version, date, heading, body in entries(root):
        tag = f"{crate}-v{version}"
        rev = commit_of(root, crate, version, heading)
        msg = message(crate, version, date, body)
        st = state(local_tag(root, tag), rev, msg)
        if cmd == "plan":
            rs = "not read" if remote is None else ("absent" if tag not in remote else
                 ("at its commit" if remote[tag] == rev else f"at {remote[tag][:7]}, not {rev[:7]}"))
            print(f"{tag}: commit {rev[:7]}; local tag {st}; remote tag {rs}")
            continue
        if st.startswith("differs"):
            print(f"FAIL  {tag}: the tag {st}; a tag is never moved (delete it to have it made again)"); failed += 1; continue
        if st == "absent":
            env = dict(os.environ, GIT_COMMITTER_NAME=os.environ.get("GIT_COMMITTER_NAME", "github-actions[bot]"),
                       GIT_COMMITTER_EMAIL=os.environ.get("GIT_COMMITTER_EMAIL", "41898282+github-actions[bot]@users.noreply.github.com"))
            r = subprocess.run(["git", "tag", "-a", tag, rev, "-F", "-"], cwd=root, input=msg, text=True, capture_output=True, env=env)
            if r.returncode != 0:
                sys.exit(f"git tag {tag} failed: {r.stderr.strip()}")
            git(root, "push", "origin", f"refs/tags/{tag}")
            print(f"made  {tag} at {rev[:7]}")
        if subprocess.run(["gh", "release", "view", tag], cwd=root, capture_output=True).returncode == 0:
            print(f"ok    {tag}: its release exists"); continue
        args = ["gh", "release", "create", tag, "--verify-tag", "--title", f"{crate} {version}", "--notes-file", "-"]
        if version.startswith("0."):
            args.append("--prerelease")
        r = subprocess.run(args, cwd=root, input=body + "\n", text=True, capture_output=True)
        if r.returncode != 0:
            print(f"FAIL  {tag}: gh release create: {r.stderr.strip()}"); failed += 1; continue
        print(f"made  the release {crate} {version}")
    if failed:
        print(f"{failed} release(s) failed"); return 1
    return 0


if __name__ == "__main__":
    if sys.argv[1:2] in (['-h'], ['--help']):  # the docstring is the usage (tools/README.md)
        print(__doc__)
        sys.exit(0)
    sys.exit(main(sys.argv[1:]))
