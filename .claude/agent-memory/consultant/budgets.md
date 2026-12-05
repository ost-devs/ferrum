---
name: budgets
description: Precedents for estimating and diagnosing worker run budgets (context size, decomposition of overruns, ledger units) in Ferrum's method
metadata:
  type: feedback
---

Precedents on run budgets, moved out of the index to keep it short. Each points at its record.

- Ledger `tokens` is the run's final request, not its consumption (hooks.md `totalTokens`): compare runs in it, never state a total cost from it. `docs/decisions/method.md`, 2026-11-19
- A budget is a context size (the ledger's unit), so a running worker's transcript shows its size and consumption live and a stop line can stop. `docs/decisions/method.md` M23; the estimate itself is M27 to M29 (`docs/workflow/README.md` §5 "Budgets")
- A worker's budget counts the runs its card asks for (a build per mutant), not only reading; split a card by kind of work above ~140k. A timeout mutant is sorted by its logs (sub-second test still running = hang), never by default. `docs/decisions/method.md` M25, M26
- A budget overrun: measure the transcript's composition before accepting anyone's attribution of it (results by what each command read, path-loaded rules, own output, bytes per token on single results). At M27 both the question's (runs) and my own M25 premise (mutants) were wrong: reading filled both runs, a byte cost 0.43 tokens. A run stopped at its line is not resumed. `docs/decisions/method.md` M27
- An estimate error across runs: decompose each run's final size (first request + input added + own output, which sum exactly) before choosing a correction; the M28 "overestimate" was three different terms, and scaling would have under-budgeted U3's gaps by 2.6x. Path rules load only through Read/Write/Edit, so check what a worker's context really held. `docs/decisions/method.md` M28
- A pilot's cost by part: from its transcript (`ledger.py usage --timeline`), never the worker's own count (F1 counted 0.60 of its run and no fixed part; scaling it misplaces a cut). A stop line crossed only by the report after the card's commit is not a stop-loss: the estimate failed, not the run. `docs/decisions/method.md` M39
- A cut's price is the fixed part each run repeats (about 30,000 for a spec-auditor; F1's 40,000 held a plan paragraph the card can replace): find it in the timeline before choosing between fewer large runs and more small ones. Same entry
- A program-writing run costs per chunk it writes in (about 30,000 cold), not per line: refit a pilot's figures on every later run's timeline, and route a case another chunk must express to that chunk's run. `docs/decisions/method.md` M40
- A line's reading cost depends on what it cites, not a flat figure: about 800 when the chunk's interpreter explains it, about 4,000 when it pulls in cm6 machinery read cold (F4a, 30 `state` lines, 1.50; orchestrator's timeline reading, not re-split by me). Estimate a fixtures card by the kind of its lines. E75 results, 2026-11-27
- A run that writes code (test-writer, implementer): own output 0.55 of input (seven runs, 0.30-0.82, following the judgment its card leaves, not lines written). A cut by item group of a run whose groups edit one module only repeats the module and the rules: keep it whole within the largest of its kind. `docs/decisions/method.md` M43 and its refit 2026-12-03
- An estimate that misses on input: first recount what the card names, binding sources (design sections, records, rows) included; my I1a figure counted modules only and the rule, applied, gave 0.99. A model named by run, not by lines, cost W2e a 26k diff read. Same refit
- Check a run's breakdown for the path rules before trusting its code: a run working only through a shell never loads them (W2d). Same entry
- An implementer's estimate counts lookups beyond its card (about 30,000; I1c's were about 50,000 with two questions raised): I left the term out for I1a to I1c, and I1c came in at 1.36. `docs/decisions/ferrum-state.md` "Q168 to Q170, and the cut of I2"
- A step's figure written before its input exists is a guess: list the input with a tool, then price by kind of work; when a first reading of an author's own claims costs 4x, the figure was wrong, not the scope (never sample a first reading). Cut panic work by site, replayer changes by the `left_out` delta. `docs/decisions/ferrum-state.md` "Q182 and Q183"
- A question's attribution of an overrun ("read the whole diff"): read the command and its result size in the timeline first; at M47 it was 5,210 tokens, and the cost was the fixed part, probes run at D17's bounds, and the tool's code read for the verdict vocabulary, which the card now holds. A kind's refit: keep the fixed part if the first requests confirm it and scale the per-line part (C3 1.26, C4 1.27). `docs/decisions/method.md` 2026-12-05 "M47 and M48"
