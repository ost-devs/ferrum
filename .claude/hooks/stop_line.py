#!/usr/bin/env python3
"""PostToolUse hook, every agent: tells a worker that its run reached its report line (M111, after M62 and M107).

    registered in .claude/settings.json; reads the hook's JSON on stdin

Why: a worker cannot read its own context size (`mirrors/claude-code-docs/en/context-window.md`: `/context` is a
command the user runs), so a card cannot say "at <line>, report". The orchestrator's watcher
(`python3 tools/ledger.py watch <agent id> --estimate <e> --report <line> --stop <ceiling>`) writes
`.scratch/stop-line/<agent id>` when the run's context reaches the report line; from then on, after each tool call
of that agent, this hook adds the file's text to its context (`additionalContext`, `hooks.md` "Add context for
Claude"), and the worker ends its run with its account. The orchestrator then resumes it with `SendMessage`, its
context kept, gives the rest to a fresh run, or stops it as looping (`docs/workflow/README.md` §5 "Stop-loss"). The
next watcher of the same agent removes the flag, so a resumed worker is not told again.

It also adds `.scratch/stop-line/<agent id>.compact`, which `.claude/hooks/compact_brief.py` writes while it blocks a
compaction of that agent at 250,000 or above for want of a safe point: write what you hold, then checkpoint.

The flag is read in the main checkout, also when the worker runs in a worktree. Nothing happens for the main session
(no `agent_id`) or for an agent with no such file. Exit status is always 0.
Trial: `mkdir -p .scratch/stop-line && echo hi > .scratch/stop-line/a1 && printf '{"agent_id":"a1"}' | python3 .claude/hooks/stop_line.py`.
"""
import json
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parents[2]


def main_checkout():
    """The main checkout, also from a worker's worktree (`isolation: worktree`), where the watcher writes the flag."""
    try:
        common = subprocess.run(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"], cwd=HERE,
                                capture_output=True, text=True, timeout=5).stdout.strip()
        return pathlib.Path(common).parent if common else HERE
    except (OSError, subprocess.SubprocessError):
        return HERE


def main():
    try:
        data = json.load(sys.stdin)
    except ValueError:
        return
    agent = data.get("agent_id")
    if not agent or "/" in agent or agent.startswith("."):
        return
    base = main_checkout() / ".scratch" / "stop-line"
    flags = [f for f in (base / agent, base / f"{agent}.compact") if f.is_file()]
    if not flags:
        return
    text = "\n\n".join(f.read_text(encoding="utf-8") for f in flags)[:9500]
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "PostToolUse", "additionalContext": text}}))


if __name__ == "__main__":
    main()
