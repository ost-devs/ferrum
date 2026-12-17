# showcase: showcase-reviewer card

The sections of the runs of this role not yet merged, and what every run of the role for the current version shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges it (M64).

**Every run of the first version (`ferrum-state` 0.2.0).**

**Read first, whole, with the Read tool:** `docs/showcase/README.md` (what the page is for, its honesty rules, its levels), and in `docs/showcase/plan.md` the section "Standing rules for every version": they are what a claim is held to. Your definition says what you look for; this card says where.

**The release the page shows.** `ferrum-state` 0.2.0 (tag `ferrum-state-v0.2.0`, commit be5b6a3) against the published `@codemirror/state` 6.7.6. Facts about cm6 come from `mirrors/cm6/` with their `file:line`; facts about the crate from its source at the tag (`git show ferrum-state-v0.2.0:<path>`).

**Report.** End with: the review file's path and its commit, your counts by letter, and the two lines of `CLAUDE.md` "Reporting from a card" (what you looked up outside this card and where; what in this card you did not use).

## Step 9, run R9: the review of the page at step 8b's commit

<!-- refs:planned docs/showcase/reviews/ferrum-state-0.2.0.md -->

**Redoes:** none

**What you review.** The page `docs/showcase/site/index.html` at commit cb4c0a8, built by `docs/showcase/page/build.py` (with `prose.py`, `page.js`, `style.css`). Its screenshots: `.scratch/showcase/shots-9/index-1280.png` and `.scratch/showcase/shots-9/index-390.png`, full pages too tall to read whole (16,396 and 28,579 CSS pixels): read them in tiles you cut under `.scratch/showcase/review-9/` (Pillow is installed under `.scratch/showcase/pylib`; `PYTHONPATH` it). The sandbox's Chromium lacks Devanagari, emoji and Hangul jamo fonts: empty boxes in the correctness cases are the sandbox's, not the page's; say so, do not count them as findings.
- **The data the page binds:** `python3 tools/showcase.py check docs/showcase/site/index.html --data docs/showcase` passes (0 failures, 4,390 numbers bound): every number on the page is its key's value formatted, so your work is the claims around the numbers, not their arithmetic. A bound element carries its key in `data-k`; read it there. The run is `docs/showcase/data/ferrum-state/0.2.0/` (`stamp.json`, `summary.json`, `entries.json`, each runner's outputs); the corpus `docs/showcase/corpus/documents.json` and `distribution.json`; the fixtures `docs/showcase/bench/ferrum-state/correctness.json`.
- **What each runner measures:** `docs/showcase/bench/ferrum-state/method.md` (`grep -n '^## '` gives its sections) and the runners under `docs/showcase/bench/ferrum-state/rust/` and `docs/showcase/bench/ferrum-state/cm6/`, read for a claim you check, not whole.
- **Decisions the page states:** `docs/decisions/ferrum-state.md` lines 3502 to the file's end (Q236, `state.imp.026` to `.029`), and `docs/showcase/questions.md` Q15 (open: which G8 entries the extreme label applies to; the page uses one reading now). A label that follows Q15's open reading is not a finding unless the page states more than that reading.

**Write:** `docs/showcase/reviews/ferrum-state-0.2.0.md`, each finding as you confirm it, in the form your definition gives (letter, the claim quoted with its place on the page, the data or code on the other side, verified or suspected). Drafts and tiles under `.scratch/showcase/`.

**Commit** the review file when written: `git add -- docs/showcase/reviews/ferrum-state-0.2.0.md`, then `git commit -m 'showcase: step 9, the review' -- docs/showcase/reviews/ferrum-state-0.2.0.md`.
