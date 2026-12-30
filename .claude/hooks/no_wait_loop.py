#!/usr/bin/env python3
"""PreToolUse hook on Bash, for every session and subagent: a run waits for and stops its own processes only.

(1) M83 (docs/decisions/method.md). Blocks a shell loop that waits with `pgrep -f`: the pattern is in the loop's own command line, so `pgrep -f` matches
the loop itself and it never ends. Seven such loops, left by two workers that had reported, ran for 15 to 20 hours
beside timed gates (2026-12-14). A command of one's own is waited on by running it with `run_in_background`, which
wakes the session when it exits; another session's process is none of a worker's business.

(2) The interval review of 2026-12-30 before S5 call 8 (docs/decisions/method.md). Blocks `pkill` and `killall`, which
match every process of the machine by name: a consultant's `pkill -f "spec_check.py ferrum-view"` ended the
orchestrator's check of another chunk (it exited 144). A pattern that holds the run's own agent id (its directory under
`.scratch/`) and `pkill -P <pid>` (the children of a process it started) pass.

Exit 0 allows the call; exit 2 blocks it and shows stderr to the agent.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from commit_refs import strip_heredocs  # noqa: E402

LOOP = re.compile(r"\b(while|until)\s[^;\n]*\bpgrep\b[^;\n]*\s-\w*f[^;\n]*(;|\n)\s*do\b")  # pgrep -f in the loop's condition

KILL = re.compile(r"(?:^|[;&|(\n]|\b(?:then|do|else)\s)\s*(?:pkill|killall)\b([^;&|\n]*)")
QUOTED = re.compile(r"'[^']*'|\"(?:\\.|[^\"\\])*\"", re.S)  # an argument that only mentions the word is no command


def main() -> int:
    data = json.load(sys.stdin)
    if data.get("tool_name") != "Bash":
        return 0
    cmd = (data.get("tool_input") or {}).get("command") or ""
    if LOOP.search(cmd):
        print("Blocked (M83): a loop that waits with `pgrep -f` matches its own command line and never ends. "
              "Run the command you wait for with `run_in_background`: you are woken when it exits.", file=sys.stderr)
        return 2
    run = data.get("agent_id") or "\0"
    text = strip_heredocs(cmd)
    for m in KILL.finditer(QUOTED.sub(lambda q: "_" * len(q.group(0)), text)):
        args = text[m.start(1):m.end(1)]
        if run not in args and not re.search(r"\s-P\b", args):
            print("Blocked: `pkill` and `killall` end every process that matches, those of the runs working beside you "
                  "included. Stop a command you started with `TaskStop` (a subagent has none) or with `kill` and its process id "
                  "(`pgrep -af <pattern>` lists them: take only one your own command started).", file=sys.stderr)
            return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
