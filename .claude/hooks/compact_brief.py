#!/usr/bin/env python3
"""PreCompact hook: tell the compaction summary what a run of Ferrum's work needs after it (M109, W92).

With the maintainer's auto-compact window, every run past about 270,000 tokens of context compacts once, and the
default summary keeps the run's card and plan but not what it read or ran. `ferrum-view`'s `S2, extension (a)`
wrote rows after its compaction that its continuation corrected more often than those it wrote before
(`docs/workflow/learnings.md` W92). A PreCompact hook's stdout becomes instructions for the summary
(`mirrors/claude-code-docs/en/hooks.md` "PreCompact output"). This one asks the summary to keep the assignment and
each item's state, and to carry every fact from a read or a run as a place to read it again, not as a value to cite.

It also appends one line to `.scratch/compact-log.jsonl` (agent id, agent type, trigger, time), so that whether it
fires for a subagent's compaction is read from the log, not supposed: M109 is decided at the end of `ferrum-view`'s
S4 with what the log and the corrected rows show.

Input: the PreCompact JSON on stdin. Output: the instructions on stdout; exit 0 always (it never blocks a compaction:
the window is the maintainer's setting).
Trial: `printf '{"hook_event_name":"PreCompact","trigger":"auto","agent_id":"a1","agent_type":"spec-auditor"}' | python3 .claude/hooks/compact_brief.py`.
"""
import datetime
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

BRIEF = """Instructions for this summary (Ferrum, .claude/hooks/compact_brief.py). The run goes on after it, and what it writes from now on is read by checks and by later stages as fact.
1. Keep word for word: the card path and the section or assignment this run was given (or the kind and question ids of a consultant call), and its working directory.
2. List each item of the assignment with its state: committed (with the commit), written but not committed (with the path), begun (what is left), or not started.
3. List every file this run wrote or changed, by path.
4. Do not carry as facts to cite what came from a read or a run: line numbers, quoted code, probe or tool outputs, counts, values. Carry each as where it is (the path and symbol, or the command that gives it), and end the summary with this sentence: "Every line number, quote, output or count is read again from its file, or run again, before it is written into any output of this run."
5. Keep each question raised and each decision taken, with its id and where it is written."""


def main() -> int:
    try:
        data = json.load(sys.stdin)
    except ValueError:
        data = {}
    try:
        os.makedirs(os.path.join(ROOT, ".scratch"), exist_ok=True)
        with open(os.path.join(ROOT, ".scratch", "compact-log.jsonl"), "a", encoding="utf-8") as f:
            f.write(json.dumps({"time": datetime.datetime.now().isoformat(timespec="seconds"),
                                "agent_id": data.get("agent_id"), "agent_type": data.get("agent_type"),
                                "trigger": data.get("trigger"), "session_id": data.get("session_id")}) + "\n")
    except OSError:
        pass
    print(BRIEF)
    return 0


if __name__ == "__main__":
    sys.exit(main())
