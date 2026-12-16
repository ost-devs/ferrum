# The showcase: questions for the consultant

Open questions only (`docs/workflow/README.md` §3), in the shape of `CLAUDE.md` "Raising a question", about the showcase (`docs/showcase/README.md`, `docs/showcase/plan.md`). Ids are stable and never reused; the next is Q6. The consultant removes a question when it records the decision (`docs/decisions/method.md`).

## Q2. The plan names a typed text but gives no rule for its size

- **Found.** `docs/showcase/plan.md` step 2 lists, among the texts of `documents.json`, "a paragraph at the 50th percentile of paragraph length, the typed text"; step 3's typing scenario enters "the typed text ... one character at a time in the middle of the document"; the standing rule says "paste texts and typed text are corpus text. No size is chosen by hand." No rule gives the typed text's length or how it is picked. `docs/showcase/corpus/documents.json` gives the entry `typed` the text of the entry `paragraph` (146 bytes, a paragraph of `aleroses/notes`), marked as waiting on this question.
- **Open because.** The plan, the card (`docs/showcase/cards/showcase-writer.md`, step 2) and `docs/showcase/README.md` do not say whether the typed text is the paragraph, another paragraph, or a text of another length.
- **Bears on it.** The typed text's length is the count of keystrokes the typing scenario times; the scenario reports the median, the 99th percentile, the slowest and the first keystrokes against the steady ones (step 3), so the count fixes how many keystrokes those figures rest on (146 here, the bytes of the paragraph; its code points are 146 too, as it is ASCII). Its script decides whether keystrokes insert non-ASCII text: the paragraph picked is ASCII (`documents.json`, `paragraph.measures.non_ascii_char_share` 0).
- **Blocks.** Step 3's typing runner reads the entry `typed`.
- **Raised by.** showcase-writer (run S2), 2026-12-16.

## Q4. The plan does not define a paragraph, and the definition measure.py uses decides the paste text

- **Found.** `docs/showcase/corpus/measure.py` (its docstring, "Paragraph") takes a paragraph to be a maximal run of non-blank lines outside front matter and fenced code blocks and without an ATX heading line; lists, tables and block quotes count as paragraphs. Over 137,912 paragraphs, the 50th percentile is 146 bytes (`paragraph_bytes.overall`), and the paragraph picked (`docs/showcase/corpus/documents/paragraph.txt`) is a numbered list of six English questions from `aleroses/notes`.
- **Open because.** `docs/showcase/plan.md` steps 2 and 5a ("the paragraph ... inserted at the middle") name a paragraph without defining it; `docs/showcase/README.md` names "pasting" as a scenario without saying what is pasted.
- **Bears on it.** What counts as a paragraph moves the 50th percentile: counting headings as paragraphs adds many short ones; leaving lists out removes many. The paste scenario times one transaction that inserts this text, so its size is the size the page reports for "pasting a paragraph".
- **Blocks.** Step 5a's paste runner reads the entry `paragraph`.
- **Raised by.** showcase-writer (run S2), 2026-12-16.

## Q5. What counts as "a field of the run's stamp.json" that the page must bind
- **Found.** `docs/showcase/plan.md` "Step 1" makes `check` fail "on a field of the run's `stamp.json` bound nowhere on the page", and has `run` write in `stamp.json` "the npm versions from the lockfile" and "each runner's wall time". `tools/showcase.py` `check` reads a field as each leaf of `stamp.json` (`_leaves`, the STAMP rule), so a page must bind each npm package's version and each runner's wall time in each round, one by one. `run` writes `npm` as every package a lockfile under the runners' directory installs that the lockfile does not mark `dev` (`_npm`), and `wall_s` as one number per runner per round. The check case `docs/showcase/check-cases/stamp-unbound.html` fails on the one leaf `kernel` it leaves out.
- **Open because.** Neither the plan, `docs/showcase/README.md` ("The page states its conditions: cm6 runs on Node's V8 and not in a browser; the machine; the versions; the document sizes") nor the card says whether a field is a top-level key of `stamp.json` (`npm` bound when one package's version is) or each value in it.
- **Bears on it.** Deduction, not measured: step 6 runs every runner of the version twice (`--runs 2`); with the runners steps 3, 5a and 5b name (opening, typing, memory, two G8 entries, pasting, many cursors, saving and restoring, cold start, parallel work, correctness), on two sides, that is some tens of wall times the page's conditions must each show. The number of npm packages depends on whether step 3 puts its runner's tools (such as `tsx`) in `dependencies` or `devDependencies` of its `package.json`. With the top-level reading, a page could show one runner's wall time, or one package's version, and pass.
- **Blocks.** Nothing now: `check` holds the stricter reading. Step 8a's page writer builds against it.
- **Raised by.** showcase-writer, step 1 (run S1), 2026-12-16.
