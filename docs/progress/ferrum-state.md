# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"). What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How the crate went through its stages: `docs/parity/ferrum-state/plan.md`.

- **Stage:** done through its improvement delta: `docs/parity/ferrum-state/conformance.md`, CONFORMANT with ten adopted improvements, release 0.2.0 (`crates/ferrum-state/CHANGELOG.md`).
- **Reopen:** when a later crate's stage asks a change of it (a release delta, `docs/workflow/README.md` §1), at the points of evaluation of its register rows (`raw/improvements.jsonl`: `state.imp.004`, `.005`, `.006`, `.020` and the candidates `.009`, `.010` at `ferrum-view`'s specification and G8; `.026` and `.028` scheduled and the candidate `.029` at its next code delta, which runs before `ferrum-view`'s implementation stage starts), or when Q234 (`docs/parity/ferrum-state/questions.md`) is decided with a change to its gates.
