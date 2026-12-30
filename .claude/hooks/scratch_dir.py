#!/usr/bin/env python3
"""SubagentStart hook: give each subagent run a working directory no other run writes to, and tell it how to mark
its safe points.

Runs started by one session share its working tree and the scratchpad the harness names in every agent's
environment, and several run at once (up to four workers, a researcher beside them). A working file at a fixed
name there is overwritten by the next run that picks the same name: `ferrum-view` S1 facts F1 lost its printer
output that way and stopped at its report line, and the showcase's step 2b lost a draft written to the session
scratchpad, which its write rules refuse (ledger escapes of 2026-12-17 and 2026-12-19; docs/decisions/method.md
"2026-12-19 · The method review at S1 dispositions"). This hook creates `.scratch/<agent type>/<agent id>/` and
tells the run to keep its working files there. It names nothing for an agent whose write rules refuse that path
(`.claude/agents/<type>.md`, read by `guard.py`'s own functions) or that has no definition in `.claude/agents/`.
The directory gets a `Cargo.toml` that holds an empty workspace: `cargo new` adds a crate to the nearest workspace above
it, and a `rust-researcher`'s probe crate was added so to the root `Cargo.toml` and `Cargo.lock` (2026-12-30); an
`exclude` in the root does not stop it (tried with cargo 1.97.0).

Every agent with a definition is also told to run `python3 tools/ledger.py checkpoint` where what it read is written:
`.claude/hooks/compact_brief.py` compacts a large context only at such a point, a commit or the end of a turn, or at
its ceiling, and keeps the checkpoint lines in the summary (M110, `docs/decisions/method.md`). The text is given at
the start rather than in each definition, so that it has one home.

Every agent with a definition is also told to end its background commands before it reports: a survivor run of
`ferrum-view` left one running after its report, which the session stopped, and the sentence the session then added to
each spawn prompt held in the three runs after it (`docs/decisions/method.md` "2026-12-27 · The interval review after
`input` part 8"); given here, it reaches every run without the session's memory.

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
    texts = []
    path = f".scratch/{agent}/{run}"
    if not write_blocked(path + "/x", agent_rules(agent, ROOT)):
        os.makedirs(os.path.join(ROOT, path), exist_ok=True)
        if not os.path.exists(os.path.join(ROOT, path, "Cargo.toml")):
            with open(os.path.join(ROOT, path, "Cargo.toml"), "w", encoding="utf-8") as f:
                f.write('[workspace]\nresolver = "3"\n')
        texts.append(f"Your working directory for files only this run reads (drafts, a command's saved output, probes) is "
                     f"`{path}/`, created for you. Other runs work in this tree at the same time, and a working file at any "
                     f"other name under `.scratch/` or in the session scratchpad the environment names can be overwritten by "
                     f"them; the session scratchpad is also outside your write rules. Paths your card or prompt names stay as "
                     f"named. When you stop before finishing, name this directory in your report, so that a continuation can "
                     f"read what you left in it.")
    texts.append("Write each item's output (its rows, its edit) once its reads and runs are done, before you read or run "
                 "for the next item: a finding kept in a note or a scratch file is not written, and after a compaction it "
                 "is checked again. Each time everything your output needs from what you have read or run so far is "
                 "written into its files (an item of your card done, or a batch of its rows written), run "
                 "`python3 tools/ledger.py checkpoint '<what is written and where; what comes next>'` before you read for "
                 "the next part. Once your context is large it is compacted only at such a point, a commit or the end of "
                 "your turn (or at its ceiling), and the summary keeps every checkpoint line word for word; what you read "
                 "after the last one is read again after a compaction.")
    texts.append("Before you report, end every command you started in the background that still runs (`kill` "
                 "with its process id; a subagent has no `TaskStop`), or wait for it: a command left running goes on writing into the tree and using the "
                 "machine under the run that comes after yours.")
    text = "\n\n".join(texts)
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "SubagentStart", "additionalContext": text}}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
