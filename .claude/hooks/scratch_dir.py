#!/usr/bin/env python3
"""SubagentStart hook: give each subagent run a working directory no other run writes to.

Runs started by one session share its working tree and the scratchpad the harness names in every agent's
environment, and several run at once (up to four workers, a researcher beside them). A working file at a fixed
name there is overwritten by the next run that picks the same name: `ferrum-view` S1 facts F1 lost its printer
output that way and stopped at its report line, and the showcase's step 2b lost a draft written to the session
scratchpad, which its write rules refuse (ledger escapes of 2026-12-17 and 2026-12-19; docs/decisions/method.md
"2026-12-19 · The method review at S1 dispositions"). This hook creates `.scratch/<agent type>/<agent id>/` and
tells the run to keep its working files there. It names nothing for an agent whose write rules refuse that path
(`.claude/agents/<type>.md`, read by `guard.py`'s own functions) or that has no definition in `.claude/agents/`.

Input: the SubagentStart JSON on stdin (`agent_id`, `agent_type`). Output: `additionalContext`, or nothing.
Trial: `printf '{"agent_id":"a1","agent_type":"spec-auditor"}' | python3 .claude/hooks/scratch_dir.py`.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guard import agent_rules, write_blocked  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def main() -> int:
    try:
        data = json.load(sys.stdin)
    except ValueError:
        return 0
    agent, run = data.get("agent_type") or "", data.get("agent_id") or ""
    if not re.fullmatch(r"[A-Za-z0-9_.-]+", agent) or not re.fullmatch(r"[A-Za-z0-9_.-]+", run):
        return 0
    if not os.path.exists(os.path.join(ROOT, ".claude", "agents", agent + ".md")):
        return 0
    path = f".scratch/{agent}/{run}"
    if write_blocked(path + "/x", agent_rules(agent, ROOT)):
        return 0
    os.makedirs(os.path.join(ROOT, path), exist_ok=True)
    text = (f"Your working directory for files only this run reads (drafts, a command's saved output, probes) is "
            f"`{path}/`, created for you. Other runs work in this tree at the same time, and a working file at any "
            f"other name under `.scratch/` or in the session scratchpad the environment names can be overwritten by "
            f"them; the session scratchpad is also outside your write rules. Paths your card or prompt names stay as "
            f"named. When you stop before finishing, name this directory in your report, so that a continuation can "
            f"read what you left in it.")
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "SubagentStart", "additionalContext": text}}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
