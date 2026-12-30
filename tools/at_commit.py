#!/usr/bin/env python3
"""A tree of a commit in which the current tools run a gate (M75, M94, docs/decisions/method.md).

    python3 tools/at_commit.py <commit> <dir> [--carry <path> ...]

The tools take the repository root from their own path, so a gate reads the tree its tool sits in. Every gates run
is a call of `tools/gates.py`, which calls this for each run, at the commit its outputs name (--at's, or HEAD's), so
that merges into the main tree while a gate runs never reach what it reads (M94). This makes the tree, or makes an
existing one current, and prints its path on the last line:
  - `git worktree add --detach <dir> <commit>`, when <dir> is not already a worktree of <commit>;
  - HEAD's `tools/`, copied over the commit's;
  - each gitignored input of `.worktreeinclude` (the list Claude Code copies into the worktrees it creates, M59: the
    harness and the mirrors), linked to the main tree's copy, read-only by convention,
    but for each harness's tsconfig.json, written with the tree's own `tools/` and `docs/` (`harnesses`);
  - each `--carry` path (a file or a directory, from the repository root): the working tree's copy, over the commit's
    (a record the old commit lacks and a current tool reads, such as a shown list or a conformance README row).
It fails, before printing the path, when a `.worktreeinclude` entry matches nothing in the main tree (the session
has not fetched the mirrors or built the harness), when a `--carry` path does not exist, or when the tree's HEAD is
not <commit>. `tools/gates.py` keeps the tree in its run's `.scratch/` directory (`wt`), so that a cut run resumes
in it, and removes a tree there of another commit before making it again (`git worktree remove --force <dir>`).
"""
import glob, os, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def git(*a, cwd=ROOT):
    return subprocess.run(["git", *a], cwd=cwd, capture_output=True, text=True)


def includes():
    """The top-level paths `.worktreeinclude` names (`.harness/**` gives `.harness`; `mirrors/cm6/**` gives
    `mirrors/cm6`), in order."""
    out = []
    for l in open(os.path.join(ROOT, ".worktreeinclude"), encoding="utf-8").read().split("\n"):
        l = l.strip()
        if not l or l.startswith("#"): continue
        p = l.split("*", 1)[0].rstrip("/")
        if p and p not in out: out.append(p)
    return out


def harnesses(src, dst):
    """The harness of a tree: each entry of the main tree's packages linked, but the package's tsconfig.json written
    with this tree's tools/ and docs/. Its paths are absolute, and `@harness/browser` finds the interpreters from its
    own place: under a linked tsconfig.json a browser chunk replayed in the tree ran the main tree's interpreters and
    page code, and a break planted in the tree's passed (2026-12-30)."""
    if os.path.islink(dst): os.unlink(dst)
    tree = os.path.dirname(dst)
    for pkg in sorted(os.listdir(src)):
        s, d = os.path.join(src, pkg), os.path.join(dst, pkg)
        if not os.path.isfile(os.path.join(s, "tsconfig.json")):
            if not os.path.lexists(d): os.makedirs(dst, exist_ok=True); os.symlink(s, d)
            continue
        os.makedirs(d, exist_ok=True)
        for e in os.listdir(s):
            if e != "tsconfig.json" and not os.path.lexists(os.path.join(d, e)): os.symlink(os.path.join(s, e), os.path.join(d, e))
        text = open(os.path.join(s, "tsconfig.json"), encoding="utf-8").read()
        for top in ("tools", "docs"): text = text.replace(f'"{ROOT}/{top}/', f'"{tree}/{top}/')
        with open(os.path.join(d, "tsconfig.json"), "w", encoding="utf-8") as f: f.write(text)


def main():
    a = sys.argv[1:]
    if len(a) < 2 or a[0] in ("-h", "--help"): print(__doc__); return 0 if a and a[0] in ("-h", "--help") else 2
    commit, d = a[0], os.path.abspath(a[1])
    carry = a[a.index("--carry") + 1:] if "--carry" in a else []
    fails = []
    full = git("rev-parse", "--verify", commit + "^{commit}")
    if full.returncode: sys.exit(f"{commit}: no commit")
    full = full.stdout.strip()
    inc = includes()
    for p in inc:
        if not glob.glob(os.path.join(ROOT, p)): fails.append(f"{p}: in .worktreeinclude and absent from the main tree (fetch the mirrors, build the harness)")
    for p in carry:
        if not os.path.exists(os.path.join(ROOT, p)): fails.append(f"--carry {p}: absent from the working tree")
    if fails:
        for f in fails: print("FAIL  " + f)
        return 1
    if os.path.isdir(d):
        head = git("rev-parse", "HEAD", cwd=d)
        if head.returncode or head.stdout.strip() != full:
            print(f"FAIL  {d}: exists and is not a worktree at {commit}"); return 1
    else:
        r = git("worktree", "add", "-q", "--detach", d, full)
        if r.returncode: print(f"FAIL  git worktree add: {r.stderr.strip()}"); return 1
    shutil.rmtree(os.path.join(d, "tools"), ignore_errors=True)
    shutil.copytree(os.path.join(ROOT, "tools"), os.path.join(d, "tools"), ignore=shutil.ignore_patterns("__pycache__"))
    linked = []
    for p in inc:
        for src in glob.glob(os.path.join(ROOT, p)):
            rel = os.path.relpath(src, ROOT); dst = os.path.join(d, rel)
            if rel == ".harness":
                harnesses(src, dst); linked.append(rel); continue
            if os.path.lexists(dst): continue
            os.makedirs(os.path.dirname(dst), exist_ok=True); os.symlink(src, dst); linked.append(rel)
    for p in carry:
        src, dst = os.path.join(ROOT, p), os.path.join(d, p)
        if os.path.isdir(src): shutil.rmtree(dst, ignore_errors=True); shutil.copytree(src, dst)
        else: os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy2(src, dst)
    print(f"{commit} in {d}: HEAD's tools/; linked {', '.join(linked) or 'nothing new'}; carried {len(carry)} path(s)")
    print(d)
    return 0


if __name__ == "__main__":
    sys.exit(main())
