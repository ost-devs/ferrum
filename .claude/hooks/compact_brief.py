#!/usr/bin/env python3
"""PreCompact hook: compact a run's context only at a safe point, and tell the summary what the run needs after it
(M110, M109, W92).

When. Claude Code asks for an automatic compaction before every request once the context nears the auto-compact
window, and a hook that blocks a proactive one makes it skip that compaction and ask again before the next request
(`mirrors/claude-code-docs/en/hooks.md` "PreCompact"; tried at 2.1.339 on 2026-12-20, `docs/decisions/method.md`
"M110"). Workers and the consultant lower their window to 250,000 (`autoCompactWindow` in their definitions), so the
asking starts before SOFT. This hook allows it:
- at a safe point, once the context (the last request's input) is at least SOFT: the agent's last tool call was
  `tools/ledger.py checkpoint` or `git commit`, or its last message called no tool (a turn that ended: a report,
  an orchestrator's answer);
- at HARD whatever the point, a ceiling of the method's own (M113): about the point where `auto`, the window Anthropic
  tunes for this model, compacts (`model-config.md` "Compaction near 400K on a 1M model"), and far enough above SOFT
  that a run marking checkpoints reaches one first. A block lets the context grow past the session's window (tried at
  2.1.339: 83% past a window of 100,000), so HARD need not be below it;
- for `/compact`, which is a person's;
- when it cannot read the transcript, as before this gate.
Otherwise it blocks, and the run goes on uncompacted to its next safe point. Between two safe points a run holds what
it read for an output it has not written; a summary there keeps a pointer to the read, not the read, and the rows
written after it were corrected more often in the one run counted (W92).

What. On every compaction it allows, its stdout becomes instructions for the summary (`hooks.md` "PreCompact
output"): keep the assignment and each item's state, carry facts from reads and runs as places to read again, and
keep the run's checkpoint lines word for word, which it reads from the transcript.

Write first. A block at SOFT or above means the run holds reads it has not written and is past the size where the next
safe point compacts it; the run cannot see either. The hook writes `.scratch/stop-line/<agent id>.compact` in the main
checkout, which `.claude/hooks/stop_line.py` adds to the agent's context after each of its tool calls, telling it to
write everything it holds before its next checkpoint; the first compaction allowed removes the file. A run that probed
every item before writing any lost its findings to the compaction at its first checkpoint (`ferrum-view`'s S4
`drawn-5`, 2026-12-29, `docs/decisions/method.md` "The interval review at the second sample's `drawn-2` merge").

Log. Each decision is one line of `.scratch/compact-log.jsonl` (agent, trigger, context, safe, why, decision), read
for M110's measurement (the share of compactions at a safe point) and M109's count; `why` names what made the point
safe (`checkpoint`, `commit`, `end of turn`), so that a reading of the log never infers it (M128: a compaction at a
checkpoint was read as one at the end of a turn).

Input: the PreCompact JSON on stdin; a subagent's transcript is found from `transcript_path` and `agent_id`
(`docs/workflow/README.md` §8). Exit 0 always. For a trial, FERRUM_COMPACT_SOFT, FERRUM_COMPACT_HARD and
FERRUM_COMPACT_LOG override the two lines and the log's path; nothing in the work sets them.
Trial: `printf '{"hook_event_name":"PreCompact","trigger":"auto","transcript_path":"<a transcript>"}' | python3 .claude/hooks/compact_brief.py`.
"""
import datetime
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SOFT = int(os.environ.get("FERRUM_COMPACT_SOFT") or 250_000)
HARD = int(os.environ.get("FERRUM_COMPACT_HARD") or 400_000)
LOG = os.environ.get("FERRUM_COMPACT_LOG") or os.path.join(ROOT, ".scratch", "compact-log.jsonl")
SAFE = re.compile(r"ledger\.py\s+checkpoint\b|\bgit\s+commit\b")
CHECKPOINT = re.compile(r"ledger\.py\s+checkpoint\s+(.*)", re.S)
WRITE_FIRST = """Your context is past {soft:,} tokens: it is compacted at your next `ledger.py checkpoint`, commit or end of turn, and at {hard:,} wherever you are. A compaction keeps what your output files hold, not what you have read; a finding kept in a note or a scratch file is checked again before it is written. Before you read or run anything new, write the output of everything you have read and run so far: each item whose checks are done, in full, and each finding you hold, as its row or edit. Then run `python3 tools/ledger.py checkpoint '<what is written and where; what comes next>'`. A checkpoint before what you hold is written compacts it away."""


def write_first(agent, on):
    """Write or remove the agent's write-first flag, which `.claude/hooks/stop_line.py` reads from the main checkout."""
    if not agent or not re.fullmatch(r"[A-Za-z0-9_-]+", agent):
        return
    import importlib.util
    spec = importlib.util.spec_from_file_location("stop_line", os.path.join(os.path.dirname(os.path.abspath(__file__)), "stop_line.py"))
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    flag = mod.main_checkout() / ".scratch" / "stop-line" / f"{agent}.compact"
    try:
        if on and not flag.exists():
            flag.parent.mkdir(parents=True, exist_ok=True)
            flag.write_text(WRITE_FIRST.format(soft=SOFT, hard=HARD), encoding="utf-8")
        elif not on and flag.exists():
            flag.unlink()
    except OSError:
        pass

BRIEF = """Instructions for this summary (Ferrum, .claude/hooks/compact_brief.py). The run goes on after it, and what it writes from now on is read by checks and by later stages as fact. It was compacted at a point where it had written what it had read (a checkpoint, a commit or the end of a turn), unless the last line below says otherwise.
1. Keep word for word: the card path and the section or assignment this run was given (or the kind and question ids of a consultant call), its working directory, and the instruction it was given about `python3 tools/ledger.py checkpoint`.
2. List each item of the assignment with its state: committed (with the commit), written but not committed (with the path), begun (what is left), or not started.
3. List every file this run wrote or changed, by path.
4. Do not carry as facts to cite what came from a read or a run: line numbers, quoted code, probe or tool outputs, counts, values. Carry each as where it is (the path and symbol, or the command that gives it), and end the summary with this sentence: "Every line number, quote, output or count is read again from its file, or run again, before it is written into any output of this run."
5. Keep each question raised and each decision taken, with its id and where it is written."""


def transcript(data):
    path, agent = data.get("transcript_path"), data.get("agent_id")
    if path and agent and re.fullmatch(r"[A-Za-z0-9_.-]+", agent):
        return os.path.join(os.path.splitext(path)[0], "subagents", f"agent-{agent}.jsonl")
    return path


def state(path):
    """(context, why, checkpoints): the last request's input, what made the agent's last message a safe point
    (`checkpoint`, `commit`, `end of turn`, or None), and the text of every checkpoint call, in order."""
    context, why, checkpoints, current, calls = None, None, [], None, []
    with open(path, encoding="utf-8") as f:
        for line in f:
            if '"assistant"' not in line:
                continue
            try:
                o = json.loads(line)
            except ValueError:
                continue
            m = o.get("message")
            if o.get("type") != "assistant" or not isinstance(m, dict):
                continue
            u = m.get("usage") or {}
            n = sum(u.get(k) or 0 for k in ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"))
            if n:
                context = n
            if m.get("id") != current:
                current, calls = m.get("id"), []
            for b in m.get("content") if isinstance(m.get("content"), list) else []:
                if isinstance(b, dict) and b.get("type") == "tool_use":
                    cmd = str((b.get("input") or {}).get("command") or "")
                    calls.append(cmd)
                    c = CHECKPOINT.search(cmd)
                    if c:
                        checkpoints.append(" ".join(c.group(1).split())[:600])
            why = ("end of turn" if not calls else "checkpoint" if any(CHECKPOINT.search(c) for c in calls)
                   else "commit" if any(SAFE.search(c) for c in calls) else None)
    return context, why, checkpoints


def main() -> int:
    try:
        data = json.load(sys.stdin)
    except ValueError:
        data = {}
    context, why, checkpoints, decision = None, None, [], "allow: transcript not read"
    if data.get("trigger") == "manual":
        decision = "allow: manual"
    else:
        try:
            context, why, checkpoints = state(transcript(data))
            if context is None:
                decision = "allow: no size in the transcript"
            elif context >= HARD:
                decision = "allow: ceiling"
            elif context >= SOFT and why:
                decision = "allow: safe point"
            else:
                decision = "block"
        except (OSError, TypeError):
            pass
    try:
        os.makedirs(os.path.dirname(LOG), exist_ok=True)
        with open(LOG, "a", encoding="utf-8") as f:
            f.write(json.dumps({"time": datetime.datetime.now().isoformat(timespec="seconds"),
                                "agent_id": data.get("agent_id"), "agent_type": data.get("agent_type"),
                                "trigger": data.get("trigger"), "session_id": data.get("session_id"),
                                "context": context, "safe": why is not None if context is not None else None,
                                "why": why, "decision": decision}) + "\n")
    except OSError:
        pass
    if data.get("trigger") != "manual" and context is not None:
        write_first(data.get("agent_id"), decision == "block" and context >= SOFT)
    if decision == "block":
        print(json.dumps({"decision": "block", "reason": f"not at a safe point ({context:,} tokens; a checkpoint, a commit or the end of a turn compacts, and {HARD:,} does)"}))
        return 0
    out = BRIEF
    if checkpoints:
        out += "\n6. Keep these checkpoint lines of the run word for word, in this order, under the heading \"Checkpoints\":\n" + \
               "\n".join(f"- {c}" for c in checkpoints[-25:])
    if decision == "allow: ceiling":
        out += "\nThis compaction came at the context's ceiling, not at a safe point: say in the summary that what the run was reading or writing when it stopped is to be read again before anything of it is written."
    print(out[:9800])
    return 0


if __name__ == "__main__":
    sys.exit(main())
