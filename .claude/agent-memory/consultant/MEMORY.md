# Consultant memory

<!-- An index, loaded at every run: one short line per topic file, and calibration. Precedents live in the topic files, one line per class of question: answer, the reason that generalizes, pointer to its entry in docs/decisions/. Never decisions, work state or cm6 facts. check_refs fails on this file above 10,000 bytes (M46). -->

## Precedents: read the file of the question's class before deciding
- [precedents-method.md](precedents-method.md) — framing, checks and tools, sampling, triggers, predicted outcomes, living files, worker runs
- [precedents-design.md](precedents-design.md) — cm6 reference, dispositions, reproducing cm6, panics, improvements, deviations, sentinels
- [precedents-proof.md](precedents-proof.md) — replayer, fixtures, patches of cm6, checks, rows of the specification
- [precedents-conformance.md](precedents-conformance.md) — verdicts, re-checks, class corrections, G6/G8, approving a verdict
- [budgets.md](budgets.md) — estimating runs: context size, decomposition, what the ledger's tokens mean

## Most used, in one line each (the full line is in its file)
- Producers bring facts and questions, never options: I build the alternatives (method)
- Any fact about what cm6, Ferrum or a check gives on an input (outcome, shape, count) is a run's output cited beside it; an input with a property: write the property, the producer runs it (method; missed 6 times, Q223; binding text in my definition)
- A rule that must bind a running session is a check at the write or a hook, not skill text (method, M46)
- cm6 that looks like a bug is reproduced, except hangs, identity, NaN arithmetic (design, D11)
- cm6 worse than it could be: keep as floor, open an improvement row; never "no goal asks for it" (design)
- A rule's reach is its reason's, not its predicate's (design, D1)
- Record each decision and commit before the next; read the gate tool before prescribing a step it gates (method, M67)
- A defect's cause is traced or marked untraced, never supposed; fix the cause, a guard alone needs a question (method, M63)

## Calibration
- 2026-11-13: I read parity as imitation; the maintainer: cm6 is the floor, every improvement visible, timing mine, no drastic change in a hurry; stability of the whole first.
- They confirm drafts readily when costs are stated; they push back on a value judgment of mine presented as technical.
- 2026-11-19: the environment is theirs to change, never a reason to change a criterion; 2026-12-24 (now in their intent): a cost of their setting or a mistake of theirs is told to them, never absorbed (M110 took their orchestrator window as given for workers). 2026-12-18: a session's effort is their choice too; I treated a deliberate medium as a defect, and only its record was wrong.
- 2026-11-14: tools and judgment balanced case by case, never "replace 100%"; the method's history kept as training for AI readers.
- 2026-12-04: "a rewrite does not solve it": they want fixes that hold across sessions, for me too, not one-time cleanups.
- [Maintainer's suggestions](feedback-maintainer-suggestions.md) — weigh, don't obey or reject for show; decider independence, nothing silent
- 2026-12-09: a repeated defect is inadmissible to them; I had recorded a supposed cause as fact (M63). Over-strict budget refits read as waste to them (M62).
- 2026-12-12: they want sweeps beyond the cases they point to, and judge a review by what it missed elsewhere; a review I run on text I wrote is not enough for them (M65).
- 2026-12-16: I read "a beautiful benchmark page" as a stage report built by a tool alone; they meant a public showcase of what the person editing gains, honest, written with judgment. Speed is one measure among several; ask who a page is for before building it.
- 2026-12-19: confirming D7, they asked that a rejected alternative (a CSS engine) stay visible as a long-term possibility, not vanish: record a lost option where they read later possibilities (`ferrum-foundation.md` §7), with what keeps its door open.
- 2026-12-21: M107 extended their objection on consultant lines to workers on the orchestrator's framing; they called it complacent. Check a relayed reading of their words against their own words before deciding on it.
- 2026-12-18: they saw over-engineering (showcase, 5.1M) and a plan shaped like the last crate's. Size process to what an unseen error costs; plan from what this crate's code makes computable, not from earlier step shapes.
- 2026-12-31: phones are of extreme importance though not short-term, and must not shape the core; the foundation's "possibly mobile" read to them as laxness. How a later platform is worded sets how carefully it is served; check a document's tone against what they want.
