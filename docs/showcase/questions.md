# The showcase: questions for the consultant

Open questions only (`docs/workflow/README.md` §3), in the shape of `CLAUDE.md` "Raising a question", about the showcase (`docs/showcase/README.md`, `docs/showcase/plan.md`). Ids are stable and never reused; the next is Q8. The consultant removes a question when it records the decision (`docs/decisions/method.md`).

## Q7. On typical-han, cm6's second construction is not steady: the third counts 49% more
- **Found.** `docs/showcase/bench/ferrum-state/method.md` (commit 9dbe376), the memory probes with `--third`: Ferrum's figures move by at most 0.6% from the second construction to the third; cm6's move by 0.3% to 7%, except `typical-han`, whose state goes from 7,008 to 10,472 bytes (+49%) and whose typed states move by 11%. With `RegExp.input` left uncleared (`--keep-last-match`), `large-han`'s cm6 state counts 44,408 instead of 141,120; the run reads it as the baseline holding the previous text, not measured apart.
- **Open because.** The decision on Q6 (`docs/decisions/method.md`, "What a memory figure of the showcase counts") names as what reopens it "a probe showing that the second construction is not steady (the third differs beyond what step 4 accepts)"; no bound has been set yet.
- **Bears on it.** `typical-han` is a typical document of the page; a cm6 figure that moves by half between two identical constructions makes a ratio of the two sides on it depend on which construction is shown. The probe outputs are under `.scratch/showcase/s3d/` (not committed); `method.md` pastes them. Not verified: whether the movement recurs on a second process, or what V8 does between the two constructions.
- **Blocks.** The memory figures of the page (step 8a); step 4 reads it with the pilot's data.
- **Raised by.** The orchestrator, at the merge of step 3's run 3-d, 2026-12-17.
