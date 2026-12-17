# Review of the showcase page for `ferrum-state` 0.2.0

The page `docs/showcase/site/index.html` at commit cb4c0a8 (built by `docs/showcase/page/build.py` with `prose.py`, `page.js`, `style.css`), read against the run `docs/showcase/data/ferrum-state/0.2.0/`, the corpus `docs/showcase/corpus/`, the fixtures `docs/showcase/bench/ferrum-state/correctness.json`, the runners under `docs/showcase/bench/ferrum-state/` and their `method.md`, and the screenshots `.scratch/showcase/shots-9/index-1280.png` and `index-390.png` (tiles under `.scratch/showcase/review-9/`). Run R9 of `docs/showcase/cards/showcase-reviewer.md`, step 9 of `docs/showcase/plan.md`.

Each finding: its letter (the reviewer's definition, `.claude/agents/showcase-reviewer.md`), the claim quoted with its place on the page, the data or code on the other side, and whether it is verified or suspected. A key `summary.json:<entry>[<output>]...` is a key of `docs/showcase/data/ferrum-state/0.2.0/summary.json`; a path `<entry>/<round>/out/<entry>/<document>.json` is a round's output under the same directory.

Empty boxes in the correctness cases on the screenshots (Devanagari, emoji, Hangul jamo) are the sandbox Chromium's missing fonts, not the page's, and are not counted.

## Findings

### R1. (f) The scenario pairs do not say which script each is

- **Claim.** In "Everyday editing: the typical note" and "Large notes", each scenario ("Opening the note", "Typing a block of text", "Pasting a block of text", "Pasting a whole note", "Typing with a cursor at every occurrence of a word", "Saving the editor's state", "Restoring the editor's state") shows two cards side by side with no heading: the left is the Latin note, the right the Han note (`id="typical"`, `id="large"`). Only the order of the note cards at the top of the section ("Typical note, Latin script", "Typical note, Han script") tells them apart, and the Han typing card's "one character per keystroke".
- **Other side.** On the phone screenshot (`index-390.png`, tile `.scratch/showcase/review-9/m02.png`) the two cards stack under one another with nothing between them, screens below the note cards: a reader cannot tell "Ferrum 2.3× faster" (Latin) from "Ferrum 2.5× faster" (Han) without counting cards. On the desktop (`d01.png`) the cards carry no column heading either. The keys bound in each card do name the document (`summary.json:opening-ferrum['out/opening-ferrum/typical-latin.json']...` against `...typical-han.json`), so the page knows which is which.
- **Verified** on both screenshots.

### R2. (c) Cold start: cm6's "opening the note" includes loading the engine, listed beside it as a separate part

- **Claim.** "Cold start", the table: "The program's own time: from its first statement to the note opened and the block typed: Ferrum 1.01 ms, cm6 16.6 ms", then two rows "of which opening the note: Ferrum 62.7 µs, cm6 7.62 ms" and "of which loading the engine (Ferrum's is mapped with the program, before its first statement): —, 6.58 ms". The two "of which" rows read as two parts of the 16.6 ms, and the opening row as cm6 taking 7.62 ms to open the note against Ferrum's 62.7 µs.
- **Other side.** `docs/showcase/bench/ferrum-state/cm6/cold.mjs`: `const t0 = process.hrtime.bigint()`, then `await import("@codemirror/state")` (`loaded`), then the file read and `opened(cm, text, at)`, then `const openedNs = process.hrtime.bigint() - t0`. `opened_ns` is measured from `t0`, before the import: the 7.62 ms (`summary.json:cold-start-cm6['out/cold-start-cm6/typical-latin.json'].started.opened.steady.median_ns.mean`) holds the 6.58 ms of loading the engine (`...started.engine_loaded.steady.median_ns.mean`). The note's own opening on a cold cm6 process is about 1.0 ms, not 7.62 ms; the rows overlap rather than add. On Ferrum's side `rust/src/bin/cold.rs` measures `opened_ns` from `t0` as well, with no engine load in it, so the 62.7 µs is the read of the file and the opening.
- **Verified** from the runner's code.

### R3. (c) Work beside typing: the work never met a keystroke, and the ratios are the keystroke's own cost

- **Claim.** "Work beside typing": "An editor also works beside typing … Ferrum's states are immutable and can be shared, so a second thread searches the same state with no copy ([D6]) … [cm6] is shown each way an application can run it, at its best: on its one thread, with the search cut in slices that end as soon as a keystroke is due; …", then "Ferrum 3.1× faster than cm6 on its one thread, the search in slices", "4.3× … a worker sent a copy of the text", "3.3× … a worker kept current by each edit" (large Latin note), and 3.4×, 3.9×, 3.4× (large Han note). The section, framed by D6 and the three ways to run the search, presents the ratios as what sharing the state gives while work runs beside typing.
- **Other side.** In the data run no keystroke arrived while the search ran: `parallel-cm6-main/1/out/parallel-cm6-main/large-latin.json` and `/2/...` `slices.ended_for_keystroke` 0 of 1,242 slices, and `large-han.json` 0 of 1,088, in both rounds. A search takes 317 µs (Latin) and 115 µs (Han) on cm6's thread (the page's "One search" column) against a keystroke every 239 ms (`pace_ns` 238,660,000), so on both notes the search ends long before the next keystroke is due, on every variant. The ratios are then close to the keystroke's own cost apart from any work: cm6's typing is 3.3× (Latin large) and 3.7× (Han large) Ferrum's in "Typing a block of text" (`summary.json:typing-*['...large-latin.json'].steady.median_ns.mean` 18,474 / 5,621; 13,536 / 3,690), against 3.1× and 3.4× here. The page does not say that at this pace, on these notes, the search never delays a keystroke on any side, nor that the scenario's differences between the ways cm6 runs the search are therefore not waits for the search; the main thread's cost per change (Ferrum 1.58 µs, cm6 306 µs to copy) is in the table but falls between keystrokes. (`method.md` "Parallel work", "No slice ended for a keystroke at this pace", says it; the page does not.)
- **Verified** from the outputs of both rounds.

### R4. (b) Pauses: the slowest keystroke's ratios rest on two single keystrokes that differ by up to 6× between rounds

- **Claim.** "Pauses: the slowest keystrokes": "Typical note, Latin script: the slowest keystroke: Ferrum 47.6 µs, cm6 780 µs, Ferrum 16.4× faster, Of the 1 ms keystroke target: Ferrum 4.8%, cm6 78%" and "Typical note, Han script: the slowest keystroke: Ferrum 19.7 µs, cm6 916 µs, Ferrum 46.6× faster, … cm6 92%"; the table gives the large notes' cm6 slowest as 767 µs and 1.09 ms.
- **Other side.** Each "slowest" is the mean of two rounds' single maxima, and the rounds disagree widely (`typing-cm6/<round>/out/typing-cm6/<document>.json` `steady.max_ns`): typical Latin 1,267,274 and 291,757 ns; typical Han 1,579,647 and 253,352; large Latin 1,092,264 and 441,773; large Han 1,854,043 and 334,687. Ferrum's typical Latin: 74,410 and 20,776. The spreads are `summary.json:typing-cm6['out/typing-cm6/typical-han.json'].steady.max_ns.s` 5.235 (band 11.47) and `typing-ferrum[...typical-latin.json].steady.max_ns.s` 2.582 (band 6.16). The direction is beyond the band, but a ratio to three figures ("46.6×", "16.4×") and "cm6 92%" / "78%" of the target state a precision the two rounds do not hold: in round 1 cm6's slowest keystroke was past the 1 ms target on all four notes (1.09 to 1.85 ms), in round 2 at 25% to 44% of it. The page shows neither the two values nor the band for these figures, as it does for the memory figures ("Over ten constructions …").
- **Verified** from the outputs of both rounds.

### R5. (a) "Within the band of 1.25× that the runs' spread allows": the 1.25× is the floor, not the spread

- **Claim.** Every "About the same" verdict reads "About the same: within the band of «1.25×» that the runs' spread allows" (e.g. "Typing with a cursor at every occurrence of a word", typical Han note; "Saving the editor's state" and "Restoring the editor's state", large Han note; "Holding the note, with its cursor", large Han note). "Costs" opens its list with "Where Ferrum is slower, or uses more memory, than [cm6] beyond the spread of the runs:".
- **Other side.** The band is `max(1.25, 1 + 2s)` (`docs/showcase/README.md`, `docs/showcase/plan.md` "One session per version"); where it is 1.25× the spread did not set it. In `summary.json` (`<entry>[<output>].steady.median_ns.s`, the larger of the two sides): many cursors, typical Han, Ferrum 76,573 against cm6 64,625 ns (1.19×), `1 + 2s` = 1.044; saving, large Han, `saving.steady.median_ns` 1.22× slower, `1 + 2s` = 1.033; restoring, large Han, 1.16× slower, 1.036; opening, large Han, 1.07× slower, 1.004; many cursors, large Han, 1.06× slower, 1.054. Memory, large Han state: Ferrum `memory-ferrum[...large-han.json].state_bytes` 154,336 against cm6 126,672 (1.22× more), `s` 0.0, and the page's own range "Over ten constructions: Ferrum 151 KiB to 151 KiB; cm6 124 KiB to 124 KiB". In each of these the runs' spread is under 6%, and Ferrum's difference is beyond it but under the floor. The wording says the spread allows 1.25×; the data says the spread allows far less. The same wording makes "beyond the spread of the runs" in "Costs" narrower than it reads: the five differences above are beyond the runs' spread and are not in the list. (That the page says "about the same" within the floor is the plan's rule; the finding is the words that give the floor's reason.)
- **Verified** from `summary.json`.

### R6. (d) Cold start does not say which note it opens and types into

- **Claim.** "Cold start": "From a process that has done nothing to the note opened and the block typed", "Median of 1,000 starts, each typing 138 keystrokes", and the table's "opening the note".
- **Other side.** Every cold-start figure is on one document, `typical-latin` (`summary.json:cold-start-ferrum['out/cold-start-ferrum/typical-latin.json']`, the only output of `cold-start-ferrum` and `cold-start-cm6`; `method.md` "Cold start", `runners.json`). The section names no note or script; only the table under "The first keystrokes of a session against later ones" names "Typical note" with Latin and Han, which a reader may take to be the documents of the cold start too, while its Han row comes from the typing runner, not from a cold start.
- **Verified** from the summary's keys.

### R7. (e) Costs: the memory of kept states after `state.imp.028`, and the cost the decision accepted, are not on the page

- **Claim.** "Costs": "The memory the kept states take is mostly a table of facet defaults that every state an edit is made from keeps and does not need; the row [state.imp.028] removes it." The register row: "A kept state holds no table of facet defaults that it does not need, which is most of what a typed state holds beyond [cm6]'s", scheduled.
- **Other side.** `docs/decisions/ferrum-state.md`, "2026-12-17 · Q236", decision item 3 ("The rest is accepted"): "Without the table, a kept state holds 1.1 to 1.2 times cm6's bytes on three documents … On `typical-han` it is 2.1 times … That cost is recorded in the row's note with the reopening condition, and not scheduled." The per-state table in the same entry gives, for `typical-han`, 3,645 requested bytes per kept state of which the table is 2,048, against cm6's 790. The page's "removes it" leaves a reader with no memory cost after the row is made; on the typical Han note the cost that stays (about 2.1×, beyond the band) is accepted and is not stated, nor its row note. (That "mostly" holds: 2,048 of 2,984 to 3,645 requested bytes per kept state, by the same table.)
- **Verified** from the decision.

### R8. (e) `long.replace` in "all measurements": up to 33,149× slower, with no reason and no register row

- **Claim.** "Every operation of the crate's benchmark", group `long`: "long.replace n: 100,000 extreme characters on one line 19.0 µs 74.8 ns 253.6× slower", "10n: 1,000,000 … 230 µs 138 ns 1,669.7× slower", "100n: 10,000,000 … 4.56 ms 138 ns 33,149.4× slower".
- **Other side.** `docs/decisions/ferrum-state.md`, "2026-12-17 · `state.imp.027`, `.026` and `.029`", "What the runs give": "`long.replace` is 4.56 ms against 138 ns at 100n, but `long.replace.read`, the same edit with the line then read, is 4.56 ms against 4.52 ms: cm6 defers the copy to the read", and decision item 1: "`long.replace` belongs to `state.imp.010`, whose point (`ferrum-view`'s G8 with a 10 MB line) stands." `state.imp.010` (`docs/parity/ferrum-state/raw/improvements.jsonl`, "A document structure that keeps very long lines cheap", candidate) appears nowhere on the page (`grep -c 'state.imp.010'` on `index.html`: 0), and the register's `state.imp.027` row, "Single operations where Ferrum is slower than [cm6], outside [state.imp.026]", reads as covering it while the decision puts it outside `.027`. The page gives the extreme label but neither that cm6's figure leaves the copy for a later read, nor the row that weighs it. The README asks that where Ferrum is slower the page say so and what the slowness buys.
- **Verified** from the decision and the page.

### R9. (b) The extreme work beside typing: "503.7×" from two rounds that differ by 1.45×

- **Claim.** "Work beside typing on a constructed note" (extreme): "Ferrum 503.7× faster than cm6, a worker sent a copy of the text", from Ferrum 23.4 µs and cm6 11.8 ms.
- **Other side.** `parallel-cm6-worker/1/out/parallel-cm6-worker/g8-100n.json` `steady.median_ns` 9,660,289 and `/2/` 13,961,139. Four significant figures on a ratio whose cm6 term moved by 45% between the rounds state a precision the data does not hold (the band for that pair is about 1.9×). The direction stands.
- **Verified** from the outputs of both rounds.

### R10. (f) Correctness: the table by script does not add up to the count above it

- **Claim.** "Where the cursor stops": "among 29,610,732 places read in 781,398 lines of 6,896 real notes", then the table "Main script of the note / Notes / Lines": Latin 5,742, Han 990, Hangul 72, Hiragana 42, Cyrillic 34, Katakana 2.
- **Other side.** The rows sum to 6,882 notes and 781,383 lines. `docs/showcase/data/ferrum-state/0.2.0/clusters/*/out/clusters/compare.json` `by_dominant_script` holds a seventh row, `(none)`: 14 notes, 15 lines, 0 places read (`method.md` "Clusters on real notes", the smoke output, and `distribution.json` `notes_by_dominant_script.overall`). A reader who checks the table against the sentence finds 14 notes missing with no word why.
- **Verified** from the data and `distribution.json`.

### R11. (a) "The note's most frequent word" is not the word the runners select

- **Claim.** "Typing with a cursor at every occurrence of a word": "Every occurrence of the note's most frequent word is selected, and the word is typed again at all of them at once." Saving: "with every occurrence of that word selected". Work beside typing: "every occurrence of a word is searched".
- **Other side.** The word is `measure.py`'s (`method.md` "The word"): on a Latin note "the most frequent maximal run of letters of four or more code points", on a Han note "the most frequent pair of consecutive code points of script Han". On `typical-latin` that is `repository`, 16 occurrences (`docs/showcase/corpus/documents.json`, `word`), while the note's most frequent word is `git`, 32 times (`a` 18); on `large-latin` it is `class`, 193, while `C` occurs 605 times and `de` 399 (counted with `re.findall(r'[^\W\d_]+', text)` on each document's file). The cursor count the scenario shows (16, 193) is the rule's, not the most frequent word's; the page states neither rule.
- **Verified** from the documents.

### R12. (a) "Whose lines are shorter than a prose writer's": no data on the page or in the repository compares them

- **Claim.** "How this was measured": "The notes come from public collections of Markdown notes, mostly programmers' and students' notes, whose lines are shorter than a prose writer's."
- **Other side.** The corpus measures the lengths of its own notes' lines (`distribution.json`, each note's `line_chars_p50`, `line_chars_p90`, `line_chars_max`), and holds no source of prose writing to compare them with; `docs/showcase/plan.md` "The corpus for a crate that lays out text" plans such sources for a later version. The words come from `docs/showcase/plan.md` step 8a, which lists them among the conditions to state; no number on the page binds them.
- **Suspected**: the comparison may be true, but nothing the page or the repository holds shows it.

### R13. (f) On the phone, the wide tables lose their last columns with no sign that they scroll

- **Claim.** The table under "Work beside typing" (columns "Note, Way, Keystroke: median, Slowest in a hundred, Slowest, One search, Main thread's cost per change") and the table under "The first keystrokes of a session against later ones" (columns up to "Later: slowest").
- **Other side.** `index-390.png`: on tiles `.scratch/showcase/review-9/m16.png` and `m17.png` the work-beside-typing table shows five columns and ends at "Slowest"; "One search" and "Main thread's cost per change" (where the page puts cm6's 306 µs to copy and send the text and Ferrum's 1.58 µs to hand the state over) are off the screen. The first-keystrokes table is cut inside its "Later: slowest" column (tile `m14.png`). `docs/showcase/page/style.css:58`, `.table-wrap { overflow-x: auto; }`: the tables scroll sideways, and nothing on the screen says so. A phone reader does not see the copy's cost, which is the one figure of that section that differs in kind between the ways.
- **Verified** on the phone screenshot and the stylesheet.

### R14. (a) "Each keystroke the transaction cm6's view builds for typed text": two keystrokes of the Latin block are line breaks

- **Claim.** "Typing a block of text": "The block is typed one keystroke at a time …, each keystroke the transaction [cm6]'s view builds for typed text."
- **Other side.** `method.md` "Typing", "The transaction of a keystroke": "for a line break the one `insertNewline` builds" (`mirrors/cm6/commands/src/commands.ts:810`, `userEvent: "input"`), and the probe line `typical-latin | … | breaks 2 2`: the Latin block (three list lines) holds two line breaks per typing (`summary.json:typing-cm6['out/typing-cm6/typical-latin.json'].line_breaks_per_typing` 2), each typed through `insertNewline`, not the typed-text transaction. The Han block holds none.
- **Verified** from `method.md` and the summary. Small: 2 of 138 keystrokes per typing.

## Counts

| Letter | Findings | Verified | Suspected |
|---|---|---|---|
| (a) unsupported | R5, R11, R12, R14 | 3 | 1 (R12) |
| (b) exaggeration | R4, R9 | 2 | 0 |
| (c) scope | R2, R3 | 2 | 0 |
| (d) conditions | R6 | 1 | 0 |
| (e) omission | R7, R8 | 2 | 0 |
| (f) readability | R1, R10, R13 | 3 | 0 |
| Total | 14 | 13 | 1 |

Read and found to hold (no finding): the typical and large scenarios' verdicts against `summary.json` and their bands; the note and block sizes and their ranges with one source left out (`distribution.json` `picked_percentiles`); the four correctness cases against `correctness.json` (F0053, F0052, F0022, F7008: the boxes match `cm6` and `ferrum`) and its `counts`; the zero count on the corpus (`compare.json`); "mostly a table of facet defaults" (Q236's table: 2,048 of 2,984 to 3,645 requested bytes per kept state); "on [cm6] the slowest keystroke of the first block is past the keystroke target" (`first.max_ns` 2.08 to 2.15 ms Latin, 1.82 to 1.86 ms Han, both rounds); the average typist's pace (`method.md` "Parallel work", the CHI 2018 study); the conditions in words against `stamp.json`; the register rows' status and points against `docs/decisions/ferrum-state.md` from line 3502.

## Step 10, the findings read again (run R10, stopped at its report line: its account as it reported it)

Stopped at its report line (98,663 tokens against 60,000), nothing written to the review file, nothing committed. Its account, as it reported it:

**Per finding, on the page at 84d3ff6.**
- R1. Not read: the screenshots were not looked at. The page text does put "Typical note, Latin script" or "Han script" above each card.
- R2. Resolved. The table now reads "From the program's first statement to the note opened (on cm6, the engine's loading included) | 62.7 µs | 7.62 ms" and "Opening the note once the engine is loaded … (on cm6, the difference of the two medians above) | 62.7 µs | 1.04 ms", with "these rows overlap and do not add up". 7.62 − 6.58 = 1.04; `started.engine_loaded.steady.median_ns.mean` is 6,578,602.
- R3. Resolved on the large notes; the framing is left to Q17. It still stands on the extreme section "Work beside typing on a constructed note" (verified): the page says "It shows how each way scales" and gives "about 4.1×" and "about 3.1×", but `parallel-cm6-main/{1,2}/out/parallel-cm6-main/g8-100n.json` also ended 0 of 7,649 and 0 of 7,652 slices for a keystroke, and the search median (142 ms) is under the 239 ms pace. The note saying no keystroke met the search is not on that section.
- R4. Partly resolved, partly stands (verified). Each typical note's slowest keystroke now shows both rounds' values. Stands: "Ferrum about 47× faster" and "cm6 92%" on the typical Han note: the per-round ratios are 1.58 ms / 18.9 µs ≈ 84× and 253 µs / 20.4 µs ≈ 12×, the per-round shares of the target 158% and 25%. Stands: the pauses table gives the large notes' slowest (767 µs, 1.09 ms) without their rounds (1.85 ms and 335 µs for large Han). Readability: "one keystroke per round holds no more precision than its ratio shows" is hard for a new reader to parse.
- R5. Resolved for times; became another on memory (verified from code): the memory cards say "within the band of … that the two rounds' spread sets", but `docs/showcase/page/build.py` `memory()` sets the band as `max(1.25, 1 + 2·max(spread over ten constructions))`, so the reason given is not what sets it.
- R6. Resolved.
- R7. Resolved, and became another (verified against Q236, decision item 3): "The rest is accepted, not scheduled: without the table a kept state still holds more than cm6's, most on the typical Han note …". The decision gives 1.1 to 1.2 times cm6's on three documents, inside the page's own 1.25× floor, and 2.1 times on `typical-han`, from the consultant's probe, not from a run: "still holds more" on every note says more than the band allows, and the page does not say these figures are traced, not measured.
- R8. Resolved. R9. Resolved. R10. Resolved. R11. Resolved.
- R12. Stands as Q16 (text unchanged).
- R13. Not read on the screenshot; the CSS and JS for a "Wider than the screen: scroll sideways" hint were added.
- R14. Resolved.

**Extreme labels (9582eb7).** Every class matches the rule, with one finding, verified, (c)/(a): `char.code_point_size` is labeled "within real notes" at n and "extreme" at 10n and 100n, as characters on one line; but `g8.rs` at the tag, lines 266–268, builds `chars(n)` only to take one `char` from it and times `code_point_size(c)` on that single code point: nothing of size n reaches the timed operation.

**Files.** Page text extract `.scratch/showcase/review-10/page.txt`; labels extract `.scratch/showcase/review-10/labels.txt`; tiles `.scratch/showcase/review-10/d00.png` to `d12.png`, `m00.png` to `m39.png` (cut, not read).
