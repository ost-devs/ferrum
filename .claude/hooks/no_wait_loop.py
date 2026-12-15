#!/usr/bin/env python3
"""PreToolUse hook on Bash, for every session and subagent (M83, docs/decisions/method.md).

Blocks a shell loop that waits with `pgrep -f`: the pattern is in the loop's own command line, so `pgrep -f` matches
the loop itself and it never ends. Seven such loops, left by two workers that had reported, ran for 15 to 20 hours
beside timed gates (2026-12-14). A command of one's own is waited on by running it with `run_in_background`, which
wakes the session when it exits; another session's process is none of a worker's business.

Exit 0 allows the call; exit 2 blocks it and shows stderr to the agent.
"""
import json
import re
import sys

LOOP = re.compile(r"\b(while|until)\s[^;\n]*\bpgrep\b[^;\n]*\s-\w*f[^;\n]*(;|\n)\s*do\b")  # pgrep -f in the loop's condition


def main() -> int:
    data = json.load(sys.stdin)
    if data.get("tool_name") != "Bash":
        return 0
    cmd = (data.get("tool_input") or {}).get("command") or ""
    if LOOP.search(cmd):
        print("Blocked (M83): a loop that waits with `pgrep -f` matches its own command line and never ends. "
              "Run the command you wait for with `run_in_background`: you are woken when it exits.", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
