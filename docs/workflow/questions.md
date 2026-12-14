# Open questions about the method

Questions for the consultant about how the work runs (`docs/workflow/README.md` §7), in the shape of `CLAUDE.md` "Raising a question", ids `M<n>` (the next is M81). The orchestrator adds one when an observation calls the method into question or a stop-loss fires; the consultant removes it when it records the decision (`docs/decisions/method.md`).

## M80. A worker's watcher started with an id no agent has waits silently and watches nothing
- **Found.** On 2026-12-14 the orchestrator started `python3 tools/ledger.py watch <id> --estimate 150000 --report 225000 --stop 300000` for TQ with an id it mistyped; the watcher ran with no output until the orchestrator saw the mistake and restarted it with the agent's id. `timeout 20 python3 tools/ledger.py watch a0000000000000000 --estimate 10 --report 15 --stop 20` ends only at the timeout (exit 124). `tools/ledger.py` `watch` (around line 334) globs the session transcripts for the agent's `subagents/agent-<id>.jsonl` and sleeps while nothing matches.
- **Open because.** The waiting is by design: a worker's transcript may not exist at the instant of the spawn. `docs/workflow/README.md` §5 "Stop-loss" relies on the watcher for the report line and the ceiling, and no text says how a watcher that never found its transcript shows itself.
- **Bears on it.** With a wrong id neither the report line nor the ceiling fires: the worker runs without lines, which is the case the stop-loss exists for (W33). Nothing tells it from a watcher of a worker that has not yet used its first tokens. Deduction, not tried: a time after which a watcher whose pattern still matches nothing exits non-zero would wake the session.
- **Blocks.** Nothing; every later spawn's watcher.
- **Raised by.** The orchestrator, 2026-12-14.

