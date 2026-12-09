"""Print part <n> (1-based) of <file> cut at line ends into parts of at most 28,000 characters, so that each part a
skill's `!` command prints stays under Claude Code's inline limit of 30,000 characters (BASH_MAX_OUTPUT_LENGTH,
mirrors/claude-code-docs/en/tools-reference.md): a longer output reaches the context as a 2 KB preview only, which is
what three of the consultant's sections were until 2026-12-09. A part past the file's end prints nothing.

    python3 .claude/skills/consultant-context/part.py <n> <file> ...   (several files: concatenated, each headed)
"""
import sys

LIMIT = 28000
n, paths = int(sys.argv[1]), sys.argv[2:]
text = "".join((f"==> {p} <==\n" if len(paths) > 1 else "") + open(p, encoding="utf-8").read() + ("\n" if len(paths) > 1 else "") for p in paths)
parts, cur = [], ""
for line in [l + "\n" for l in text.split("\n")]:  # not splitlines(): it splits at U+2028 too
    if cur and len(cur) + len(line) > LIMIT: parts.append(cur); cur = ""
    cur += line
if cur: parts.append(cur)
if n <= len(parts): sys.stdout.write(parts[n - 1])
if n == 3 and len(parts) > 3: sys.stdout.write(f"\n[part.py: {len(parts)} parts; the skill prints 3: read the rest of {' '.join(paths)} yourself]\n")
