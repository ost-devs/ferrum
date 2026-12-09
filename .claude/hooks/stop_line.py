#!/usr/bin/env python3
"""PostToolUse hook, every agent: tells a worker that its run reached its report line (M62).

    registered in .claude/settings.json; reads the hook's JSON on stdin

Why: a worker cannot read its own context size (`mirrors/claude-code-docs/en/context-window.md`: `/context` is a
command the user runs), so a card's "at <line>, stop and report" could not be acted on, and the line was a kill by
`TaskStop` that left no account of what the run had done (M62, `docs/decisions/method.md`). The orchestrator's
watcher (`python3 tools/ledger.py watch <agent id> --report <line> --stop <ceiling>`) writes
`.scratch/stop-line/<agent id>` when the run's context reaches the report line; from then on, after each tool call
of that agent, this hook adds the file's text to its context (`additionalContext`, `hooks.md` "Add context for
Claude"), and the worker writes its account in its own report.

The flag is read in the main checkout, also when the worker runs in a worktree. Nothing happens for the main session
(no `agent_id`) or for an agent with no such file. Exit status is always 0.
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
    flag = main_checkout() / ".scratch" / "stop-line" / agent
    if not flag.is_file():
        return
    text = flag.read_text(encoding="utf-8")[:9500]
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "PostToolUse", "additionalContext": text}}))


if __name__ == "__main__":
    main()
