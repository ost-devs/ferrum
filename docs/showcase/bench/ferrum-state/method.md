# What the runners of `ferrum-state` 0.2.0 measure, on each side

The method of the showcase's runners for `ferrum-state` 0.2.0 (`docs/showcase/plan.md`, steps 3 and 5a and the standing rules "How it is timed"): for each measure, what each side counts and why the two count the same thing, with the probe that shows it and its output. The page (`docs/showcase/README.md`) states each figure's conditions from here.

- **Versions.** Ferrum: `crates/ferrum-state` at tag `ferrum-state-v0.2.0` (be5b6a3); every `crates/ferrum-state/src/...:line` below is a line at that tag. cm6: the published npm package `@codemirror/state` 6.7.6 with `@marijn/find-cluster-break` 1.0.4, installed by `docs/showcase/bench/ferrum-state/cm6/package-lock.json`, on Node v22.23.5. A `mirrors/cm6/...:line` is a line at the pin of `mirrors/mirrors.json` (`state` 6.7.6, `view` 6.43.15, `commands` 6.11.1, `language` 6.13.1).
- **The probes' outputs below** were made on 2026-12-17 from the repository at fd9ac71 with the runners and probes of this file's commit, with `--root` the repository itself (its `crates/` and `docs/showcase/corpus/` are the tag's tree's: `git diff be5b6a3 fd9ac71 -- crates/` is empty). Each probe ran in a process of its own, one document per process. They are smoke runs that show what a runner counts; the figures the page shows come from the runs of `tools/showcase.py run`, never from here. The sections step 5c wrote or rewrote ("Correctness: the fixtures `state.imp.001` changes", "Clusters on real notes", and under "Memory" its first paragraph and the probe "the five constructions of each document and side") were run on 2026-12-17 from the repository at 3f74453, the same way, while a pilot of other runners was running on the machine: no time in them is data.

## The runners

`docs/showcase/bench/ferrum-state/runners.json` holds twenty-one entries, each one shell command run in `docs/showcase/bench/ferrum-state` of the tag's tree (`$SHOWCASE_TREE`, made by `tools/showcase.py run`).

| Entry | Process | Writes |
|---|---|---|
| `opening-ferrum`, `typing-ferrum` | `rust/src/bin/scenario.rs`, one process per document | `out/<entry>/<document>.json` and the samples, one time in ns per line, `<document>.txt` |
| `opening-cm6`, `typing-cm6` | `node cm6/scenario.mjs`, one process per document | the same |
| `many-cursors-ferrum`, `saving-ferrum` | `rust/src/bin/scenario.rs`, one process per document | `out/<entry>/<document>.json` and the samples `<document>.txt` (for `saving`, the saving times, then the restoring times) |
| `many-cursors-cm6`, `saving-cm6` | `node cm6/scenario.mjs`, one process per document | the same |
| `pasting-ferrum` | `rust/src/bin/scenario.rs`, one process per document and pasted text | `out/pasting-ferrum/<document>-<block or typical>.json` and the samples `<document>-<block or typical>.txt` |
| `pasting-cm6` | `node cm6/scenario.mjs`, one process per document and pasted text | the same, under `out/pasting-cm6/` |
| `memory-ferrum` | `rust/src/bin/memory.rs`, one process per document | `out/memory-ferrum/<document>.json` |
| `memory-cm6` | `node --expose-gc --no-concurrent-recompilation --no-concurrent-osr cm6/memory.mjs`, one process per document | `out/memory-cm6/<document>.json` |
| `g8-ferrum` | `cargo bench -q -p ferrum-state --bench g8` at the tree's root | `out/g8-ferrum/rust.jsonl` |
| `g8-cm6` | `docs/parity/ferrum-state/bench/g8.ts` under `tsx` | `out/g8-cm6/cm6.jsonl` |
| `cold-start-ferrum`, `cold-start-cm6` | `rust/src/bin/coldstart.rs`, which starts the side's process (`rust/src/bin/cold.rs`; `node cm6/cold.mjs`) and its runtime's empty process (`rust/src/bin/empty.rs`; `node cm6/empty.mjs`) again and again, on `typical-latin` | `out/<entry>/typical-latin.json`, the samples `typical-latin.txt`, and `keys.txt`, the keystrokes the started process types |
| `parallel-ferrum` | `cm6/g8_word.py`, then `rust/src/bin/parallel.rs`, one process per document | `out/parallel-ferrum/g8-word.json`, and `<document>.json` and the samples `<document>.txt` for `large-latin`, `large-han` and `g8-100n` |
| `clusters` (side `both`) | `cm6/clusters_notes.py` once, then `node cm6/clusters.mjs` and `rust/src/bin/clusters.rs`, each one process for every corpus note, then `cm6/clusters_compare.py`; the notes removed | `out/clusters/cm6.json`, `out/clusters/ferrum.json`, `out/clusters/compare.json` |
| `parallel-cm6-main`, `parallel-cm6-worker`, `parallel-cm6-changes` | `cm6/g8_word.py`, then `node cm6/parallel.mjs --variant main`, `--variant worker` (with `cm6/parallel-worker.mjs`) or `--variant changes` (with `cm6/parallel-changes-worker.mjs`), one process per document | the same, under `out/<entry>/` |

The documents are `typical-latin` (the headline), `large-latin`, `typical-han` and `large-han`, and the blocks `block-latin` and `block-han`, read by id from `docs/showcase/corpus/documents.json` by both sides (`entry`, `block_of` in `rust/src/lib.rs`; `entry`, `blockOf` in `cm6/common.mjs`); a document's typed text is the block of its `script`.

**Ferrum as applications build it.** `rust/` is a Cargo package of its own (an empty `[workspace]` table), built with the release profile's defaults and the system allocator, its `Cargo.lock` committed and used `--locked`. Its dependencies of `ferrum-state` are those of the tag's root `Cargo.lock`:

```
$ cargo tree --locked -p ferrum-state -e normal,build --prefix none   # in rust/, and at the root of the tag's tree
ferrum-state v0.2.0
serde v1.0.229
serde_core v1.0.229
serde_json v1.0.154
itoa v1.0.19
memchr v2.8.3
serde_core v1.0.229
zmij v1.0.23
unicode-segmentation v1.13.3
```

The two outputs are identical once the path of `ferrum-state` is left out (the tag's tree at `.scratch/showcase/tree-ferrum-state-v0.2.0`, HEAD be5b6a3).

**cm6 as applications run it.** The scenario and memory runners load `@codemirror/state` as Node resolves an `import`: its ES build, `dist/index.js` (the probe `cm6/probes/builds.mjs`, under "G8").

## Each side's unit

Ferrum counts UTF-8 bytes (D1, `.claude/rules/decisions.md`), cm6 UTF-16 code units. Each output names its unit (`unit`) and gives lengths in it (`doc_length`, `line.length`). What is placed by the text itself, not by a length, is computed in code points on both sides, so that it is the same place: the middle code point and the line that holds it, under "Typing".

## Opening

**What is timed.** `EditorState.create` with the document's text as its `doc` and nothing else: on Ferrum's side `open` (`rust/src/lib.rs`), `EditorState::create(EditorStateConfig { doc: TextSpec::String(doc), .. })` (`crates/ferrum-state/src/state.rs:559`); on cm6's, `cm.EditorState.create({doc: input})` (`cm6/scenario.mjs`, `opening`). Each opening is given a string of its own, made before its clock starts: Ferrum's side a `String` copied from the text read once, moved into the call; cm6's a string decoded from the file's bytes read once (`bytes.toString("utf8")`). The process's first opening is reported apart (`first_ns`); at least 1,000 more follow (`STEADY_AT_LEAST`), reported as `steady`.

**What each side does inside the timed call.** Ferrum's `create` splits the string into its lines, copies each into the line tree, and frees the string it was given before it returns (`create_checked`, `crates/ferrum-state/src/state.rs:576`; the `TextSpec::String(s)` arm at `:580` owns the string and drops it when it ends). cm6 keeps the string it was given: its lines hold it alive (the probe `split`, under "Memory"). The state the call returns is dropped after the clock stops, on both sides; on cm6's side V8 frees it at a later collection, which falls in whatever is running then.

**The same document on both sides.** The smoke runs of both sides on the four documents give the same count of lines (`doc_lines`), each length in its side's unit (`doc_length`):

```
typical-latin lines 49 49 | length 2079 UTF-8 byte 2079 UTF-16 code unit
large-latin lines 2584 2584 | length 116258 UTF-8 byte 115581 UTF-16 code unit
typical-han lines 22 22 | length 2075 UTF-8 byte 841 UTF-16 code unit
large-han lines 751 751 | length 113972 UTF-8 byte 48346 UTF-16 code unit
```

(`scenario opening` and `node cm6/scenario.mjs opening` on each document, Ferrum's figure first, read from their outputs.)

## Typing

**Where.** The block is typed at the end of the line that holds the document's middle code point: the code point at index `floor(code points / 2)` of the document's text, counted the same way on both sides (`middle` in `rust/src/lib.rs` and in `cm6/common.mjs`), converted to the side's unit by walking the text, then `lineAt` of that position. The state typed into is the document with a cursor at that line's end (`opened`).

**One keystroke is one grapheme cluster of the block,** as each side's own `findClusterBreak` cuts it from the start, forward, extending characters included (`clusters` on both sides): Ferrum's `find_cluster_break` and cm6's `findClusterBreak`. The two rules differ on some text (the adopted improvement `state.imp.001`, D2); on these two blocks they cut the same keys, which the smoke runs compare (`keys same` below).

**The transaction of a keystroke** is the one `@codemirror/view` builds for typed text with one cursor, and for a line break the one `insertNewline` builds:
- *Typed text.* `applyDefaultInsert` (`mirrors/cm6/view/src/domchange.ts:226`), for an insertion at the cursor, builds `startState.replaceSelection(view.state.toText(before + change.insert.sliceString(0, undefined, view.state.lineBreak) + after))` (`:244`; `before` and `after` are empty when the selection is a cursor at the change) and returns `startState.update(tr, {userEvent, scrollIntoView: true})` (`:296`), with `userEvent` `"input.type"` (`:286`) outside composition.
- *A line break.* `insertNewline` (`mirrors/cm6/commands/src/commands.ts:810`): `state.update(state.replaceSelection(state.lineBreak), {scrollIntoView: true, userEvent: "input"})`.
- *cm6's side* calls exactly these (`keystroke` in `cm6/common.mjs`), and takes the new state (`.state`).
- *Ferrum's side* makes the same calls at the tag (`keystroke` in `rust/src/lib.rs`): `state.update(&[state.replace_selection(state.to_text(key)), TransactionSpec { user_event: "input.type".into(), scroll_into_view: true, .. }])`, and for a line break `state.replace_selection(state.line_break().to_string())` with `user_event: "input"`; `update` `crates/ferrum-state/src/state.rs:280`, `replace_selection` `:297`, `to_text` `:384`, `line_break` `:636`, `TransactionSpec` `crates/ferrum-state/src/transaction.rs:246` (`user_event` `:268`, `scroll_into_view` `:272`). Then `tr.state()`.
- *The new state is built when it is read, on both sides:* cm6's `get state()` applies the transaction on first access (`mirrors/cm6/state/src/transaction.ts:219`), and Ferrum's `Transaction::state` builds it on first access too (`crates/ferrum-state/src/transaction.rs:453`, `get_or_build` `:691`). Each side's timed keystroke reads it once.

**What is timed, and what is freed in it.** Each keystroke alone: the spec, the transaction, the new state. On Ferrum's side the call also frees what the keystroke leaves, the transaction and the state it replaces (`keystroke` drops `tr` and assigns `*state = next` inside the call). On cm6's side the old state and the transaction become garbage that V8 collects later; a collection's pause falls in whichever keystroke or gap is running when V8 starts it, and is in a keystroke's time only when it falls inside one (a deduction from how a tracing collector frees; not measured here). Each side's figure is what an application pays on that side.

**How often.** The block is typed from the opened state, then again from the same opened state, until at least 1,000 keystrokes after the first typing are timed. The first typing of the process is reported apart (`first`, with every time in `first_ns`); `steady` is over the others. Each typing's final document and cursor are checked against the document with the block inserted at the line's end (`typed_doc_ok`).

**The probe: the same place and the same keys on both sides.** The smoke runs of `typing` on the four documents, Ferrum's figure first:

```
typical-latin | code points 2079 2079 | middle 1039 1039 | line 25 25 cp 66 66 len 66 66 | keys same True 138 | breaks 2 2 | steady 1104 1104 | first 138 138 | ok True True
large-latin | code points 115543 115543 | middle 57771 57771 | line 1235 1235 cp 731 731 len 731 731 | keys same True 138 | breaks 2 2 | steady 1104 1104 | first 138 138 | ok True True
typical-han | code points 841 841 | middle 420 420 | line 15 15 cp 250 250 len 742 250 | keys same True 64 | breaks 0 0 | steady 1024 1024 | first 64 64 | ok True True
large-han | code points 48346 48346 | middle 24173 24173 | line 359 359 cp 61 61 len 61 61 | keys same True 64 | breaks 0 0 | steady 1024 1024 | first 64 64 | ok True True
```

(`code points` is `doc_code_points`; `middle`, `middle_code_point`; `line`, `line.number`; `cp`, `line.code_points`; `len`, `line.length` in the side's unit; `keys same`, whether the two `keys` lists are equal, and their length; `breaks`, `line_breaks_per_typing`; `steady` and `first`, the counts; `ok`, `typed_doc_ok`.) The line typed into in `typical-han` is 742 UTF-8 bytes and 250 UTF-16 units: the same 250 code points.

**Han typing.** Each Han character of `block-han` is typed here as one keystroke, one transaction. A person typing Chinese uses an input method, which composes a word or a phrase and commits it: fewer, larger transactions, which cm6 marks `input.type.compose` while composition lasts (`mirrors/cm6/view/src/domchange.ts:287` to `:293`). The runner does not model an input method; the page labels the Han figures as one character per keystroke.

## The word

The many-cursors and the saving scenarios select every occurrence of the document's word (`docs/decisions/method.md`, "The many-cursors word in a script without spaces, and what the scenario types"). The word is the corpus's: `docs/showcase/corpus/measure.py` (`word`) writes it into each document's entry of `docs/showcase/corpus/documents.json`, with its text, its rule, its count of occurrences and each occurrence's start in code points from the document's start. Neither runner computes it, so both place their ranges at the same occurrences.
- *On a document of dominant script Latin,* the most frequent maximal run of letters of four or more code points, compared exactly; a letter is a code point of General_Category L (Lu, Ll, Lt, Lm, Lo), read from the UCD 17.0.0 file `DerivedGeneralCategory.txt`, pinned in `docs/showcase/corpus/sources.json` beside the other Unicode files `measure.py` reads.
- *On a document of dominant script Han,* the most frequent pair of consecutive code points of script Han (`Scripts.txt`), its occurrences found left to right without overlap within each maximal run of Han code points, and counted the same way to pick it.
- *On a tie,* the word whose first occurrence comes first in the document.

Each side converts the code point positions to its own unit by walking the text, and checks that each range's text is the word (`word_ranges` in `rust/src/lib.rs`, `wordRanges` in `cm6/common.mjs`). `measure.py --offline` printed, on 2026-12-17 at 461fdca:

```
typical-latin  word 'repository', 10 code points, 16 occurrences
large-latin    word 'class', 5 code points, 193 occurrences
typical-han    word '笔记', 2 code points, 16 occurrences
large-han      word '服务', 2 code points, 270 occurrences
```

## Many cursors, pasting, saving: the smoke runs

The outputs quoted in the three sections below were made on 2026-12-17 from the repository at 10226d4 (`git diff be5b6a3 10226d4 -- crates/` is empty), each runner of `runners.json` run with `$SHOWCASE_TREE` the repository itself and its `out/` under `.scratch/`; the JSON probe under "Saving and restoring" ran at 9d1afb8, which adds only the probe's two files. Like the probes above, they show what a runner counts; the page's figures come from `tools/showcase.py run`.

## Many cursors

**The state.** The document with one range over each occurrence of the word, anchor at its start and head at its end, the first occurrence the main range (`selected`: `EditorSelection.create(ranges, 0)` of `EditorSelection.range(from, to)`; `EditorSelection::create(&ranges, 0)` of `EditorSelection::range(from, to, None, None, 0)`). The state carries `allowMultipleSelections` on both sides (`multiple`: `EditorState.allowMultipleSelections.of(true)`; `EditorState::ALLOW_MULTIPLE_SELECTIONS.of(true)`, `crates/ferrum-state/src/state.rs:605`): without it, `create` keeps only the main range (`mirrors/cm6/state/src/state.ts:251`, `selection.asSingle()`; `crates/ferrum-state/src/state.rs:595`).

**One keystroke** is one grapheme cluster of the word (`clusters`, as under "Typing"), and its transaction is step 3's `keystroke`, unchanged. With several ranges, typed text still reaches `applyDefaultInsert`: a change at or over the main selection meets the condition at `mirrors/cm6/view/src/domchange.ts:239`, and `:244` builds `startState.replaceSelection(...)`, which changes every range (`replaceSelection`, `mirrors/cm6/state/src/state.ts:129`, a `changeByRange` over all ranges; `replace_selection`, `crates/ferrum-state/src/state.rs:297`). The first keystroke replaces every occurrence with the word's first cluster, each later one inserts at every cursor, and the document ends as it began.

**What is timed, and how often:** as under "Typing". Each keystroke alone; the word typed from the selected state, then again from the same state, until at least 1,000 keystrokes after the first typing; the first typing apart (`first`, `first_ns`). After each typing the runner checks (`typed_doc_ok`) that the document equals the original, that the selection holds as many ranges as there were occurrences, its main index 0, and that each range is a cursor at its occurrence's end: a state that had kept only the main range would end with the same document, and fails this check. The output records the count of cursors of the selected state (`cursors`) beside the corpus's count (`word_count`).

```
typical-latin | word repository count 16 | cursors 16 16 | keys same True 10 | steady 1000 1000 | first 10 10 | ok True True
large-latin | word class count 193 | cursors 193 193 | keys same True 5 | steady 1000 1000 | first 5 5 | ok True True
typical-han | word 笔记 count 16 | cursors 16 16 | keys same True 2 | steady 1000 1000 | first 2 2 | ok True True
large-han | word 服务 count 270 | cursors 270 270 | keys same True 2 | steady 1000 1000 | first 2 2 | ok True True
```

(Ferrum's figure first; `count`, `documents.json`'s `word.count`; `cursors`, each side's `cursors`; `keys same`, whether the two `keys` lists are equal, and their length; `steady` and `first`, the counts; `ok`, `typed_doc_ok`. Read from the outputs by a script in `.scratch/showcase/`, output `.scratch/showcase/s5a-c/probe-compare.txt`.)

## Pasting

**What is pasted, and where.** Into each document, two texts, each in a process of its own: the block of the document's script (`--paste block`) and the typical document of that script whole (`--paste typical`), at the place step 3 types (the end of the middle line, one cursor: `middle`, `opened`).

**The transaction** is the one `@codemirror/view` builds for a paste, `doPaste` (`mirrors/cm6/view/src/input.ts:488`), outside its line-wise branch, which runs only after a line-wise copy in the same editor (`:492`, `lastLinewiseCopy`); the default `clipboardInputFilter` is empty, so the text goes in as given (`docs/decisions/method.md`, "The transaction of the showcase's paste (Q8 of the showcase)"). `doPaste` converts the text (`state.toText(input)`, `:490`) and compares its line count with the number of ranges (`byLine`, `:491`):
- *as many lines as ranges* (here, a one-line text with one cursor): `changeByRange`, each range replaced by its line and a cursor at `range.from + line.length` with `assoc` -1 (`:503` to `:508`);
- *otherwise*: `replaceSelection(text)` (`:510`);
- dispatched with `{userEvent: "input.paste", scrollIntoView: true}` (`:512` to `:514`).

Both sides make the same test and the same calls (`paste` in `cm6/common.mjs` and in `rust/src/lib.rs`): Ferrum's `to_text` (`crates/ferrum-state/src/state.rs:384`), `Text::lines`, `change_by_range` (`:338`) with a `RangeChange` whose changes replace the range by `line.text()` and whose range is `EditorSelection::cursor(range.from() + line.len(), -1, None, None)`, or `replace_selection` (`:297`), then `update` with `user_event: "input.paste"` and `scroll_into_view: true`. Each output names the branch taken (`transaction`, from `paste_branch` and `pasteBranch`, computed outside the clock with the same test). `block-han` is one line, so it takes `changeByRange`; the other texts take `replaceSelection`.

**What is timed, and how often.** Each paste alone, from the opened state: the text's conversion, the transaction, the new state, and on Ferrum's side the release of what the paste leaves, as a keystroke under "Typing". The process's first paste apart (`first`, `first_ns`), then 1,000 more (`steady`). Each paste's document and cursor are checked (`typed_doc_ok`): the document with the text inserted at the line's end, one cursor, empty, after the text, with `assoc` -1.

```
typical-latin block | pasted block-latin | lines 3 3 | len 140 138 | cursors 1 1 | replaceSelection replaceSelection | steady 1000 1000 | first 1 1 | ok True True
typical-latin typical | pasted typical-latin | lines 49 49 | len 2079 2079 | cursors 1 1 | replaceSelection replaceSelection | steady 1000 1000 | first 1 1 | ok True True
large-latin block | pasted block-latin | lines 3 3 | len 140 138 | cursors 1 1 | replaceSelection replaceSelection | steady 1000 1000 | first 1 1 | ok True True
large-latin typical | pasted typical-latin | lines 49 49 | len 2079 2079 | cursors 1 1 | replaceSelection replaceSelection | steady 1000 1000 | first 1 1 | ok True True
typical-han block | pasted block-han | lines 1 1 | len 140 64 | cursors 1 1 | changeByRange changeByRange | steady 1000 1000 | first 1 1 | ok True True
typical-han typical | pasted typical-han | lines 22 22 | len 2075 841 | cursors 1 1 | replaceSelection replaceSelection | steady 1000 1000 | first 1 1 | ok True True
large-han block | pasted block-han | lines 1 1 | len 140 64 | cursors 1 1 | changeByRange changeByRange | steady 1000 1000 | first 1 1 | ok True True
large-han typical | pasted typical-han | lines 22 22 | len 2075 841 | cursors 1 1 | replaceSelection replaceSelection | steady 1000 1000 | first 1 1 | ok True True
```

(Ferrum's figure first; `lines`, `pasted_lines`; `len`, `pasted_length` in the side's unit; `cursors`; the two `transaction`s; `steady` and `first`, the counts; `ok`, `typed_doc_ok`. Same script and output file as under "Many cursors".) A pasted Han block is one person's paste of a phrase, not an input method's composition: the paste path is the one above whatever the script.

## Saving and restoring

**The state saved** is the many-cursors scenario's selected state (every occurrence of the word selected, multiple selections allowed), built once per process.

**What is timed.** Each way alone, the process's first apart (`first_ns`), then 1,000 more of each (`steady`):
- *saving* (`save`): cm6's `JSON.stringify(state.toJSON())` (`toJSON`, `mirrors/cm6/state/src/state.ts:205`: the document as one string, `sliceDoc()`, and `selection.toJSON()`); Ferrum's `serde_json::to_string(&state.to_json(&[]))` (`to_json`, `crates/ferrum-state/src/state.rs:453`: the same two members);
- *restoring* (`restore`): cm6's `EditorState.fromJSON(JSON.parse(text), config)` (`mirrors/cm6/state/src/state.ts:222`), Ferrum's `EditorState::from_json(&serde_json::from_str(text)?, config, &[])` (`crates/ferrum-state/src/state.rs:500`), each with no fields. `config` carries `allowMultipleSelections` on both sides, since `fromJSON` builds the state through `create` with the configuration it is given; it is built before the clock starts (cm6's `{extensions}` object around an extension made once; Ferrum's `EditorStateConfig` with `multiple()`).

The text and the restored state are dropped after their clocks stop on Ferrum's side; on cm6's side V8 collects them later, as under "Typing". After each round the runner checks (`restored_ok`) that the restored state's document equals the saved one's and that its selection is equal (`EditorSelection.eq`, `mirrors/cm6/state/src/selection.ts:136`: the count of ranges, the main index, and each range's anchor, head and goal column, `:92`; Ferrum's `PartialEq for EditorSelection`, `crates/ferrum-state/src/selection.rs:417`, the same members, `:182`).

**The two texts hold the same value.** Ferrum's positions are UTF-8 bytes and cm6's UTF-16 code units, and Ferrum's text writes the selection's `main` before its `ranges` where cm6's writes `ranges` first; otherwise the texts hold the same value. The probe `cm6/probes/json-units.mjs` converts each position of cm6's saved text to UTF-8 bytes and compares the value with the text Ferrum's side saves (written by `rust/src/bin/json_text.rs`):

```
$ .scratch/showcase/target/release/json_text --root . --dir .scratch/showcase/s5a-c/json
$ node probes/json-units.mjs --root /ferrum --ferrum /ferrum/.scratch/showcase/s5a-c/json   # in cm6/
typical-latin | bytes cm6 2607 ferrum 2607 | same value, positions in UTF-8 bytes: true | ranges 16 main 0 | keys cm6 ranges,main ferrum main,ranges
large-latin | bytes cm6 126368 ferrum 126378 | same value, positions in UTF-8 bytes: true | ranges 193 main 0 | keys cm6 ranges,main ferrum main,ranges
typical-han | bytes cm6 2556 ferrum 2584 | same value, positions in UTF-8 bytes: true | ranges 16 main 0 | keys cm6 ranges,main ferrum main,ranges
large-han | bytes cm6 122700 ferrum 122924 | same value, positions in UTF-8 bytes: true | ranges 270 main 0 | keys cm6 ranges,main ferrum main,ranges
```

(Output saved at `.scratch/showcase/s5a-c/probe-json-units.txt`.) Each output records its text's UTF-8 bytes (`json_utf8_bytes`). A Han document's text is longer on Ferrum's side by the digits of its larger positions.

The smoke runs:

```
typical-latin | cursors 16 16 | saving steady 1000 1000 | restoring steady 1000 1000 | restored ok True True
large-latin | cursors 193 193 | saving steady 1000 1000 | restoring steady 1000 1000 | restored ok True True
typical-han | cursors 16 16 | saving steady 1000 1000 | restoring steady 1000 1000 | restored ok True True
large-han | cursors 270 270 | saving steady 1000 1000 | restoring steady 1000 1000 | restored ok True True
```

(Ferrum's figure first; `cursors`; the counts of `saving.steady` and `restoring.steady`; `restored_ok`. Same script and output file as under "Many cursors".)

## Cold start

The decision behind the measure: `docs/decisions/method.md`, "2026-12-16 · Memory, cold start and parallel work in the showcase", item 2. The outputs quoted in this section and the next were made on 2026-12-17 from the repository at 8354545 (`git diff be5b6a3 8354545 -- crates/` is empty), each entry of `runners.json` run alone with `$SHOWCASE_TREE` the repository, its `out/` under `.scratch/showcase/s5b/run/` and its build under `.scratch/showcase/target` (the script `.scratch/showcase/s5b/tools/runone.py`); the three parallel-work entries ran at the same time as one another, so their times are not data. Like the probes above, they show what a runner counts; the page's figures come from `tools/showcase.py run`.

**What a start is.** A process that has done nothing is started; it reads the headline document (`typical-latin`) from its file, opens a state on it with a cursor where the typing scenario types (the end of the middle line, `opened`), types the block of its script (`block-latin`, 138 keystrokes, each `keystroke`, the typing scenario's transaction), and prints one line. Its first keystrokes are this one typing of the block: the typing scenario's first typing, whose keystrokes the typing runners record apart from the steady ones (`first`, `first_ns` against `steady`), so that the page sets the first keystrokes' times against the steady ones from the typing outputs.
- *Ferrum's process* is `cold` (`rust/src/bin/cold.rs`): a binary of the showcase's package, built as an application builds it. The engine's code is part of the binary, which the system maps before `main` runs.
- *cm6's process* is `node cm6/cold.mjs`: an ES module that loads `@codemirror/state` with a dynamic `import` after its clock starts, from the package `package-lock.json` installs (the published `dist/index.js`, as under "The runners"). Its static imports, `node:fs` and `common.mjs` (which loads no engine: the engine is passed to its functions as `cm`), are evaluated before its first statement.
- *Both read the same input.* The launcher computes the keystrokes once, as `clusters` cuts the block (Ferrum's `find_cluster_break`; on `block-latin` cm6's `findClusterBreak` cuts the same 138, the probe under "Typing"), and writes them to `keys.txt`, separated by NUL; each process reads that file. The cursor's place is the launcher's `middle`, given to each process in its unit (`--at`: the line's end in UTF-8 bytes for Ferrum, the count of UTF-16 units of the text before it for cm6, the same code point). After its line each process checks that its document is the document with the block inserted there and the cursor after it, and prints the result (`typed_doc_ok`).

**The empty process of each runtime** prints the same line from its first statement and does nothing else: `empty` (`rust/src/bin/empty.rs`, a binary of the same package that links no code of `ferrum-state`), and `node cm6/empty.mjs` (an ES module that imports `node:fs` and loads no engine). Its figures are the runtime's, labeled so, never cm6's or Ferrum's.

**What is timed.** The launcher `coldstart` (`rust/src/bin/coldstart.rs`) is the same program for both sides. For each start it reads the clock (`Instant`, under "Clocks"), spawns the process (`std::process::Command`, standard input empty, standard output a pipe, standard error inherited), reads the first line from the pipe, and reads the clock again: that is the start's wall time (`started.wall`, `runtime_empty.wall`). Then it reads the rest, waits for the process to exit, and checks its exit status, outside the time. The time inside the process is the one its line reports, read by the process's own clock from its first statement to just before the line is written (`inside`): `Instant::now()` on Ferrum's side, `process.hrtime.bigint()` on cm6's. Each line also reports the time to the opened state (`opened`), and cm6's the time its `import` took (`engine_loaded`). Each process writes its line at once: Ferrum's through a locked `stdout` flushed after the line, cm6's with `writeSync` on descriptor 1.

**How often.** One started process, then one empty process, in turn, 1,001 times (`starts`: the first apart, `first_ns`, then `STEADY_AT_LEAST` more, `steady`, with the statistics of "Statistics"). The samples file holds every time: the started process's wall times, its times inside, the empty process's wall times, its times inside.

**What the wall time holds that the time inside does not.** The system's start of a process (spawning, mapping the binary, the dynamic loader), the runtime's own start before the program's first statement (Rust's before `main`; Node's bootstrap and its loading of the module and of its static imports), and the pipe. The empty process holds the same parts but the program's own work, so the started process's wall time less the empty one's is close to the time inside; on cm6's side it is longer by what `cold.mjs`'s static imports cost, which the empty module does not load (`common.mjs`).

**The conditions.** Every start reads its files through the system's file cache: after the first start, and after the build that precedes the entry, the binary, Node, the package and the document are in memory, and emptying the cache needs root (`/proc/sys/vm/drop_caches`), which the runs do not have. The figure is a start of a process on a machine that has started it before, not a start after the machine boots. cm6 runs on Node, not in a browser or Electron, whose start is not measured (the decision, item 2). The output records `NODE_OPTIONS` and `NODE_COMPILE_CACHE` as the launcher's environment holds them (`env`; `null` when unset), since either changes how Node loads a module.

**The smoke runs.** Both sides read the same keys (`cmp` of the two `keys.txt`: identical) and type at the same place:

```
ferrum | starts 1001 | at 1092 UTF-8 byte | keystrokes 138 | typed ok True | wall median: started 1361538 empty 563230 difference 798308 | inside median: started 795929 empty 112 | opened 48979 | engine loaded - | first wall 1432279 first inside 792822
cm6 | starts 1001 | at 1092 UTF-16 code unit | keystrokes 138 | typed ok True | wall median: started 49868771 empty 31008037 difference 18860734 | inside median: started 16969932 empty 940 | opened 7746309 | engine loaded 6679253 | first wall 58108213 first inside 17119089
```

(In ns; `starts`; `at` and `unit`; `keystrokes`; `typed_doc_ok`; the medians of `started.wall.steady` and `runtime_empty.wall.steady` and their difference; the medians of `started.inside.steady`, `runtime_empty.inside.steady`, `started.opened.steady` and `started.engine_loaded.steady`; `started.wall.first_ns` and `started.inside.first_ns`. Output saved at `.scratch/showcase/s5b/probe-cold.txt`.) On Ferrum's side the difference of the wall medians and the median inside differ by 2.4 µs; on cm6's the difference of the wall medians is the longer by 1.9 ms, which is what loading the static imports of `cold.mjs` would add (a deduction: they are the one part of the started module the empty one does not load, and they are not timed apart).

## Parallel work

The decision behind the measure: `docs/decisions/method.md`, "2026-12-16 · Memory, cold start and parallel work in the showcase", item 3; behind Ferrum's side, D6 (`.claude/rules/decisions.md`: every public value is immutable, cheap to clone and `Send + Sync`, and no foundation crate starts a thread, so the thread is the scenario's).

**The documents.** `large-latin` and `large-han`, and G8's largest document, `g8-100n`, labeled an extreme on the page: 1,000,000 lines, line i being `line <i> of the document` (`crates/ferrum-state/benches/g8.rs`, `fn lines`, and `fn doc`, at 100 times the base `L`; the same rule as `docs/parity/ferrum-state/bench/g8.ts`), joined by line breaks. Each side builds that text by the rule (`g8_text` in `rust/src/lib.rs`, `g8Text` in `cm6/common.mjs`) and checks its length in its own unit against the count `cm6/g8_word.py` writes (`utf8_bytes`, `utf16_units`: 27,888,889 each, the text being ASCII).

**The word** is the many-cursors word (under "The word"). A corpus document's comes from `documents.json`. `g8-100n` is no corpus note, so `cm6/g8_word.py` builds its text by the same rule and calls `docs/showcase/corpus/measure.py`'s own function, `word(uni, text, "Latin")`, with the Unicode files `measure.py` pins (its `fetch_ucd`, which checks each file's sha256 against `docs/showcase/corpus/sources.json`, and fetches a file into the tree's `.scratch/showcase/corpus/` when the tree does not hold it); the rule is not written again in another language. Each parallel-work entry runs it first and writes `g8-word.json`, which records the text, the rule, the code points and the count:

```
$ python3 cm6/g8_word.py --root <tree> --out g8-word.json
"lines": 1000000, "code_points": 27888889, "utf8_bytes": 27888889, "utf16_units": 27888889,
"word": {"text": "line", "rule": "the most frequent maximal run of letters (General_Category L) of four or more code points, ...", "code_points": 4, "count": 1000000, ...}
```

(`line` and `document` both occur 1,000,000 times; `line` occurs first, and the rule takes the first on a tie.)

**The typing.** The block of the document's script (`g8-100n`'s is `block-latin`) is typed at the end of the middle line, one keystroke per grapheme cluster, each `keystroke`, as under "Typing"; then typed again from the opened state, until at least 1,000 keystrokes after the first typing (`first` with every time in `first_ns`, and `steady`, as the typing outputs record them). Each typing's last state is kept, and checked against the document with the block inserted (`typed_doc_ok`) after the run, outside the timeline. Going back to the opened state for the next typing is a change of the state like a keystroke, and is not timed.

**The pace.** Keystroke k (from 1) arrives at the start plus k times the pace, 238.66 ms (`pace_ns`, given by `runners.json`): the average inter-key interval of a study of 168,000 volunteers typing transcribed sentences on physical keyboards, "Average inter-key interval is 238.66 ms (SD = 111.6)" (V. Dhakal, A. M. Feit, P. O. Kristensson, A. Oulasvirta, "Observations on Typing from 136 Million Keystrokes", CHI 2018, https://doi.org/10.1145/3173574.3174220, section "Inter-key intervals", and its Table 3). The page's headline is the typical document, and this is the average participant's pace. The same section gives the other ends: "For fast typists, the average IKI is ~120 ms", and "A lower bound of about 60 ms can be observed". What a steady pace leaves out: the spread of real intervals (an SD of 111.6 ms) and bursts. A keystroke that arrives while the main thread is busy (the previous keystroke, a slice of the search, a copy for the worker) waits, as an input event waits in an application's queue. At this pace a document of Latin script takes 1,242 keystrokes (nine typings of 138), about 4.9 minutes, and one of Han script 1,088 (seventeen of 64), about 4.3 minutes (the smoke runs' `wall_ns`): about 14 minutes per entry and per round, and about 57 for the four entries.

**The latency** of a keystroke is the time from its arrival to its new state: from the instant it was due to the clock read after `keystroke` returned. It includes any wait for the main thread. A main thread that waits for an arrival reads the clock in a loop and does what its variant does between keystrokes (below); it never sleeps, on either side, so no latency holds a thread's wake-up.

**The search.** Every occurrence of the word, found by reading the lines of a state: `iter_lines(None)` (`crates/ferrum-state/src/text.rs:417`) and cm6's `doc.iterLines()` (`mirrors/cm6/state/src/text.ts:115`), each line searched by `find_word` (`rust/src/lib.rs`) or `findWord` (`cm6/common.mjs`): the word's matches, left to right without overlap (`str::match_indices`; `indexOf` from the end of the last match), their positions in the side's unit collected in a list.
- *Latin.* A match is kept when the code point before it and the one after it, where there is one, are not alphabetic (Rust's `char::is_alphabetic`; `/\p{Alphabetic}/u`: the Unicode property Alphabetic, on both sides), so that it is a whole run of letters. The corpus's rule asks for a run of General_Category L; Alphabetic is "Uppercase + Lowercase + Lt + Lm + Lo + Nl + Other_Alphabetic" (the UCD 17.0.0 file `DerivedCoreProperties.txt`, line 264), which holds every letter and more (letter numbers, and the marks of Other_Alphabetic), and each side's table comes from its own Unicode version. On these three documents the counts agree with the corpus's: each output records the count its search found on the opened state (`found`) beside the word's count (`word_count`, `found_ok`), and the smoke runs below show them equal.
- *Han.* Every match is kept. The corpus counts a pair's occurrences left to right without overlap within each run of Han code points (`run.find(pair, at + 2)` in `measure.py`, `word`); a match of a pair of Han code points lies inside one run, and a run lies inside one line, so a left-to-right search of each line finds the same occurrences (a deduction, which the counts below confirm on `large-han`).

**When a search runs.** At the start, the search is given the opened state (version 0); when a search ends, the next one is given the latest state if it changed since the last was given one; otherwise the next change starts one. A search always finishes on the state it was given. The first search, on the opened document, gives `found`. Each output records the searches' count and their times (`searches`).

**Ferrum: a thread the scenario starts** (`rust/src/bin/parallel.rs`). The thread waits on a channel (`std::sync::mpsc`) for a state, searches it with `search` (`rust/src/lib.rs`), drops it, and sends back the count and its time. The main thread hands it a clone of the state (`EditorState::clone`, which shares the state's parts: D6), the clone and the send timed apart (`handoffs`); between keystrokes it polls the reply channel (`try_recv`).

The three cm6 variants are each cm6's best way on its thread (`docs/decisions/method.md`, "2026-12-17 · cm6's best way on each thread in the parallel-work scenario"): a figure that made cm6 wait longer than an application that takes care would make it wait would overstate what Ferrum gives.

**cm6 on its one thread** (`node cm6/parallel.mjs --variant main`). The search is cut in slices that follow one another with no pause: a slice reads lines (`Search.step` in `cm6/common.mjs`, an `iterLines` cursor kept across slices) and checks the clock every 64 lines (`CHECK_EVERY`); it ends at the first check at which its length, 25 ms (`slice_ns`, from `runners.json`), has passed or the next keystroke is due, whichever comes first (`runSlice` in `cm6/parallel.mjs`). A keystroke is handled between slices, so it waits at most for the lines read between two checks. That is how `@codemirror/language` ends a slice of its own background work where the host reports pending input: its `work` callback stops at `isInputPending && isInputPending() || Date.now() > endTime` (`mirrors/cm6/language/src/language.ts:624`, `isInputPending` from `navigator.scheduling` at `:574`); here the runner compares the clock with the next keystroke's arrival, which it knows, where a host's `isInputPending` reports an input event once it is pending. The figure is cm6's main thread at its best, each slice yielding as soon as a keystroke is due. Where the host does not report pending input, `@codemirror/language`'s own slices last 25 ms at least (`Work.MinSlice`, `:292`, with `requestIdleCallback`) or 100 ms (`Work.Slice`, `:294`, without it), and a keystroke due during one waits for its end: that is cm6's code, not a wait this runner measures. Between keystrokes the main thread runs the next slice, or starts a search when the state changed. Each output records the slices' count and times, and how many ended because a keystroke was due before their length had passed (`slices`: `count`, `ended_for_keystroke`, `time`), and the lines between checks (`check_every_lines`).

**cm6 in a worker sent a copy** (`node cm6/parallel.mjs --variant worker`). A `worker_threads` worker (`cm6/parallel-worker.mjs`, which loads no `@codemirror/state`) is sent a copy of the state's text, `state.doc.toString()` posted on a `MessageChannel` port; it searches the string line by line (`searchText`, the same `findWord`) and posts back the count and its time. The main thread receives the reply between keystrokes with `receiveMessageOnPort`, a synchronous read of the port, so that its loop has the shape of Ferrum's. The copy (`toString` and `postMessage`) is timed apart on the main thread (`copies`); it is in a keystroke's latency only when the keystroke arrives during it. It shows what a copy costs, which sharing a state avoids.

**cm6 in a worker kept current by the changes** (`node cm6/parallel.mjs --variant changes`). A worker (`cm6/parallel-changes-worker.mjs`) loads `@codemirror/state` and holds a replica of the document, as cm6's own `@codemirror/collab` carries edits between replicas (an `Update` holds a `ChangeSet`: `mirrors/cm6/collab/src/collab.ts:4-7`). Before the clock starts it is sent the opened document's text once and builds its `Text` from it (`Text.of` on the lines split on `/\r\n?|\n/`); the main thread waits for its reply, and the copy's time is recorded apart (`initial_copy_ns`). After each keystroke's new state the main thread posts that transaction's changes, `ChangeSet.toJSON` (`mirrors/cm6/state/src/change.ts:299`), timed apart as the copies are (`sends`); a keystroke's latency is read before the post, so a post is in a keystroke's latency only when the keystroke arrives during it. The keystroke is `keystrokeTransaction` (`cm6/common.mjs`), the same transaction as `keystroke`, its transaction returned. The runner returns to the opened state for each new typing without a transaction (as on every side and variant); for that return it posts the changes a transaction to the opened state would carry, the deletion of the typed block, made once before the clock starts. The worker applies each change set in order to its `Text` (`ChangeSet.fromJSON`, `:358`, and `apply`, `:207`), checking that the versions follow one another; before a search it takes every message already posted (`receiveMessageOnPort`), and it searches its latest text when its version is not the one it last searched, with `Search` run to its end (the main variant's `iterLines` search), posting back the version, the count and the search's time. The main thread reads the replies between keystrokes. After the run, outside the timeline, the worker posts its last text and version, and the output records whether they equal the last state's document and version (`replica_ok`). This is cm6's best latency off the main thread; it pays with a second copy of the text in the worker and the code that keeps it in step.

**The smoke runs: both sides find every occurrence, on every document and in every variant.** Step 5b's, of the runners that step 5d left unchanged (`parallel-ferrum` and `parallel-cm6-worker`):

```
parallel-ferrum large-latin | thread | length 116258 UTF-8 byte lines 2584 | word class count 193 found 193 ok True | keys 138 typings 9 first 138 steady 1104 samples 1242 | typed ok True | searches 1251 median 285910 | handoffs 1251 median 303815 | wall 296416065691
parallel-ferrum large-han | thread | length 113972 UTF-8 byte lines 751 | word 服务 count 270 found 270 ok True | keys 64 typings 17 first 64 steady 1024 samples 1088 | typed ok True | searches 1105 median 143184 | handoffs 1105 median 161033 | wall 259662264800
parallel-ferrum g8-100n | thread | length 27888889 UTF-8 byte lines 1000000 | word line count 1000000 found 1000000 ok True | keys 138 typings 9 first 138 steady 1104 samples 1242 | typed ok True | searches 1250 median 171450324 | handoffs 1250 median 8140 | wall 296416212201
parallel-cm6-worker large-latin | worker | length 115581 UTF-16 code unit lines 2584 | word class count 193 found 193 ok True | keys 138 typings 9 first 138 steady 1104 samples 1242 | typed ok True | searches 1251 median 215227 | copies 1251 median 787096 | wall 296416622540
parallel-cm6-worker large-han | worker | length 48346 UTF-16 code unit lines 751 | word 服务 count 270 found 270 ok True | keys 64 typings 17 first 64 steady 1024 samples 1088 | typed ok True | searches 1105 median 89980 | copies 1105 median 267940 | wall 259662486256
parallel-cm6-worker g8-100n | worker | length 27888889 UTF-16 code unit lines 1000000 | word line count 1000000 found 1000000 ok True | keys 138 typings 9 first 138 steady 1104 samples 1242 | typed ok True | searches 557 median 223124920 | copies 557 median 237861363 | wall 296415853290
```

(`length` and `unit`, `doc_length`; `lines`, `doc_lines`; `word` and `count`, the word and its count from `documents.json` or `g8-word.json`; `found`, the occurrences the search found on the opened state, and `ok`, `found_ok`; `keys`, `keystrokes_per_typing`; `typings`; `first` and `steady`, the counts; `samples`, the lines of the samples file; `typed ok`, `typed_doc_ok`; `searches`, their count and median time in ns; then `handoffs` or `copies` (count and median), and `wall_ns`. Read by `.scratch/showcase/s5b/tools/parsum.py`, output `.scratch/showcase/s5b/probe-parallel.txt`.) The three entries ran at the same time on four cores, so their times are not data and say nothing of one side against the other: a Ferrum handoff, a clone and a send, took 0.9 µs (median) on `large-latin` in a run alone at a 2 ms pace before the runners' commit (`.scratch/showcase/s5b/out/pf-large-latin.json`), and 0.3 ms here, where the woken search thread could only take the core of the thread that woke it (a deduction from the two runs).

Step 5d's, of the two runners it changed and added, each run alone with its `runners.json` command at commit 8cc7527 (`SHOWCASE_TREE` the repository, `out/` under `.scratch/showcase/s5d/smoke/`), the two entries at the same time on this machine, with nothing else running, so their times are not data either (read by `.scratch/showcase/s5d/parsum.py`, output `.scratch/showcase/s5d/probe-parallel.txt`; the statistics are in ns):

```
parallel-cm6-main large-latin | main-thread | found 193 of 193 ok True | typed ok True | keys 138 typings 9 | steady {"count": 1104, "median_ns": 46720, "p99_ns": 260075, "max_ns": 312475, "mean_ns": 52142.3} | searches 1242 {"count": 1242, "median_ns": 320384, "p99_ns": 375360, "max_ns": 2867207, "mean_ns": 327767.8} | slices 1242 ended_for_keystroke 0 {"count": 1242, "median_ns": 320384, "p99_ns": 375360, "max_ns": 2867207, "mean_ns": 327767.8} | wall 296415791595
parallel-cm6-main large-han | main-thread | found 270 of 270 ok True | typed ok True | keys 64 typings 17 | steady {"count": 1024, "median_ns": 40764, "p99_ns": 105686, "max_ns": 269771, "mean_ns": 44315.7} | searches 1088 {"count": 1088, "median_ns": 114895, "p99_ns": 315049, "max_ns": 1011292, "mean_ns": 120001.6} | slices 1088 ended_for_keystroke 0 {"count": 1088, "median_ns": 114895, "p99_ns": 315049, "max_ns": 1011292, "mean_ns": 120001.6} | wall 259662139315
parallel-cm6-main g8-100n | main-thread | found 1000000 of 1000000 ok True | typed ok True | keys 138 typings 9 | steady {"count": 1104, "median_ns": 100671, "p99_ns": 171010, "max_ns": 1076207, "mean_ns": 103394} | searches 1242 {"count": 1242, "median_ns": 144413144, "p99_ns": 181707494, "max_ns": 201198771, "mean_ns": 147179022.5} | slices 7669 ended_for_keystroke 0 {"count": 7669, "median_ns": 25005067, "p99_ns": 29826084, "max_ns": 43479464, "mean_ns": 23835747.3} | wall 296415858306
parallel-cm6-changes large-latin | worker-changes | found 193 of 193 ok True | typed ok True | keys 138 typings 9 | steady {"count": 1104, "median_ns": 47147, "p99_ns": 235778, "max_ns": 317519, "mean_ns": 51792.7} | searches 1242 {"count": 1242, "median_ns": 327151, "p99_ns": 381821, "max_ns": 4494647, "mean_ns": 337719.9} | initial_copy_ns 929968 | sends 1251 {"count": 1251, "median_ns": 14532, "p99_ns": 28605, "max_ns": 90702, "mean_ns": 14367.1} | replica_ok True | wall 296415843280
parallel-cm6-changes large-han | worker-changes | found 270 of 270 ok True | typed ok True | keys 64 typings 17 | steady {"count": 1024, "median_ns": 39829, "p99_ns": 99523, "max_ns": 297695, "mean_ns": 41595.1} | searches 1088 {"count": 1088, "median_ns": 132010, "p99_ns": 258280, "max_ns": 3077193, "mean_ns": 145414.9} | initial_copy_ns 876254 | sends 1105 {"count": 1105, "median_ns": 12562, "p99_ns": 28410, "max_ns": 264221, "mean_ns": 13396.5} | replica_ok True | wall 259662209999
parallel-cm6-changes g8-100n | worker-changes | found 1000000 of 1000000 ok True | typed ok True | keys 138 typings 9 | steady {"count": 1104, "median_ns": 80959, "p99_ns": 152461, "max_ns": 492587, "mean_ns": 84479.8} | searches 1242 {"count": 1242, "median_ns": 147590361, "p99_ns": 161945122, "max_ns": 185861713, "mean_ns": 148304043.6} | initial_copy_ns 146910877 | sends 1251 {"count": 1251, "median_ns": 22870, "p99_ns": 38576, "max_ns": 390440, "mean_ns": 23656.5} | replica_ok True | wall 296415895765
```

The output fields of `parallel-cm6-main`: `block`, `check_every_lines`, `clock_overhead_ns`, `doc_length`, `doc_lines`, `document`, `first`, `first_ns`, `found`, `found_ok`, `keys`, `keystrokes_per_typing`, `pace_ns`, `samples`, `scenario`, `searches`, `side`, `slice_ns`, `slices`, `steady`, `typed_doc_ok`, `typings`, `unit`, `variant`, `wall_ns`, `word`, `word_count`, `word_from`, `word_rule`; of `parallel-cm6-changes`, the same without `check_every_lines`, `slice_ns` and `slices`, with `initial_copy_ns`, `initial_copy_what`, `sends` and `replica_ok`.

- *Every check holds.* `found_ok`, `typed_doc_ok` and, for the changes variant, `replica_ok` are true on the three documents: the worker's replica followed every keystroke and every return to the opened state.
- *No slice ended for a keystroke at this pace* (`ended_for_keystroke` 0 on the three documents). A search starts when the state changes, after a keystroke, and on `g8-100n` ends before the next keystroke is due (searches: median 144.4 ms, slowest 201.2 ms, against a pace of 238.66 ms), so no keystroke arrived during a slice. That a slice does end for a keystroke is shown by a run of the same code at a 2 ms pace before the commit (`--pace-ns 2000000`, not `runners.json`'s; `.scratch/showcase/s5d/draft/out/main-g8-100n.json`): 1,180 of its 1,203 slices ended for a keystroke. A slice is still not bounded to its 25 ms: on `g8-100n` the slices have a median of 25.0 ms, a 99th percentile of 29.8 ms and a slowest of 43.5 ms; the runner checks the clock every 64 lines, so a longer slice holds a pause the check cannot end (V8's collector, or the system's scheduler; which, the run does not show).
- *The changes' cost on the main thread.* A post of a keystroke's changes (`sends`) took a median of 12.6 to 22.9 µs and at most 0.39 ms on the three documents; the opened document's one copy before the clock, `initial_copy_ns`, 0.9 ms on the large documents and 146.9 ms on `g8-100n`. The data run gives these on an idle machine.

## Clocks

Each keystroke, opening, paste, saving and restoring is timed by reading the clock before and after it: `std::time::Instant::now()` and `elapsed()` on Ferrum's side, `process.hrtime.bigint()` on cm6's (`now` in `cm6/common.mjs`), both in ns. Both read the system's monotonic clock: a value each prints lies between two readings of `CLOCK_MONOTONIC` taken around its process.

```
$ python3 cm6/probes/clock.py <target>/release/clock
Instant::now(): 29125055373950 ns; within CLOCK_MONOTONIC's readings around it: True; within CLOCK_BOOTTIME's: True (CLOCK_BOOTTIME - CLOCK_MONOTONIC = 534 ns)
process.hrtime.bigint(): 29125081880419 ns; within CLOCK_MONOTONIC's readings around it: True; within CLOCK_BOOTTIME's: True (CLOCK_BOOTTIME - CLOCK_MONOTONIC = 170 ns)
```

On this machine `CLOCK_BOOTTIME` differs from `CLOCK_MONOTONIC` by less than a microsecond (it has not been suspended), so the probe does not tell the two apart; they advance alike while the machine runs.

**What a reading costs.** A timed time includes one pair of readings. Each output records the side's median cost of an empty timed region over 10,000 (`clock_overhead_ns`, `clock_overhead` and `clockOverhead`); the times are not corrected by it. In the smoke runs above (`typing`, then `opening`, Ferrum's figure first, cm6's second):

```
typical-latin clock 21 64 19 66
large-latin clock 19 66 19 50
typical-han clock 21 65 20 64
large-han clock 21 56 19 49
```

## Statistics

Each output holds every time (the samples file) and, over the steady times, the median and the 99th percentile by nearest rank (the value at rank `ceil(p / 100 * n)`), the slowest, the mean and the count (`stats`, the same function on both sides). The first opening, typing, paste, saving and restoring of the process are apart: on cm6's side they include compiling the engine's code as it runs.

## Memory

**What the figure is.** What the state alone keeps alive, measured as what dropping it frees (`docs/showcase/plan.md`, "Memory: what the state alone keeps alive"; the decisions on Q6 and Q13, `docs/decisions/method.md`, "2026-12-17 · What a memory figure counts" and "2026-12-17 · cm6's memory figure that goes negative: a figure is what dropping the state frees"). In one construction (`construct` on both sides) the runner builds the state that holds the document, with its cursor where typing puts it, then the states of one typing of the block (138 for a Latin document, 64 for a Han one: `typed_states_kept`), all kept; then it drops the typed states, then the state. `typed_states_bytes` is the memory in use with the typed states held, less once they are dropped while the state they were typed from is still held; `state_bytes` is the memory in use with the state held, less once it is dropped. What the construction leaves once all is dropped, the memory in use after it less before it, is the engine's (compiled code, on V8), recorded per construction in `engine_residue_bytes_constructions`. In one process the runner makes a first construction and drops it; what it leaves is `first_use_kept_bytes`, the engine's first use, apart. Then five identical constructions, the second to the sixth, each dropped before the next; each figure is the median of the five, and the five, in the order made, are beside it in `<figure>_constructions` (`constructions`: 5), as the standing rule says since Q7 (`docs/decisions/method.md`, "2026-12-17 · cm6's memory figure that moves between constructions, and the pilot's noise"). A figure not above zero in any construction makes the runner exit non-zero and write nothing (on Ferrum's side, the bytes held and requested and the blocks of both figures). The runtime's figures are apart too: `runtime` (the heap and the resident set before the program reads anything) and, on cm6's side, `engine_loaded_heap_bytes`, what loading `@codemirror/state` adds (the runner loads it with a dynamic `import` after the runtime's figures).

**Each side's count.**
- *cm6*: what dropping frees of V8's used heap (`process.memoryUsage().heapUsed`), which counts each object whole, its header included. Each reading forces full collections (`gc()`, `--expose-gc`) until two readings in a row are equal (`heap()` in `cm6/memory.mjs`; `collections_max`, the most one reading took, 5 or 6 in the probe of the five constructions below). `memory-cm6`'s command runs V8's optimizing compilers on the main thread (`node --no-concurrent-recompilation --no-concurrent-osr`, in this runner only): code compiled in the background is installed in the heap whenever its job ends, which can be between two readings; the flags change when compiled code lands, not what a state holds (Q13's decision, item 2). The timed runners keep V8's defaults.
- *Ferrum*: the bytes the system allocator (glibc's `malloc`) holds for the live blocks, counted by a global allocator that wraps it (`Counting` in `rust/src/bin/memory.rs`): for each block, the usable size the allocator reports (`malloc_usable_size`) and its header word, so each block's header and rounding are in; beside it, the bytes requested (`*_requested_bytes`) and the count of blocks (`*_blocks`). A block served by `mmap` carries a second header word, which is added from `mallinfo2`'s count of such blocks (`*_mmapped_blocks`); there are none in any construction of the four documents (the probe of the five constructions below).

**The runner's own references are out.** On both sides the work runs inside functions that have returned before the heap is read (`build`, `type_all`/`typeAll`), and the list that keeps the typed states is made before every baseline, so neither the runner's copy of the text nor its list is counted. On cm6's side the state is held in a one-element list (`slot`) that `construct` empties to drop it, so that no frame of `construct` keeps it. On cm6's side V8's record of the last regular expression match (`RegExp.input`), which keeps its subject alive and which `EditorState.create` and `toText` set when they split a string, is cleared before each collection by a match on the empty string (`heap()` in `cm6/memory.mjs`).

**What the state keeps of its input is the state's.** A cm6 line keeps the whole string it was split from alive, so an application that hands its text to `EditorState.create` and keeps no copy pays for that string through the state; the page states that condition. Ferrum's state holds no reference to the caller's string.

### Probe: each count against blocks or strings of known sizes

Ferrum's count against 1,000 blocks of each size (10 of 200,001 bytes, which the allocator serves by `mmap`), in a list made before the baseline, and the growth of the allocator's own report of its bytes in use (`mallinfo2`, `uordblks + hblkhd`):

```
$ memory --probe alloc
alloc size=1 k=1000: requested 1000, blocks 1000, counted held 32000 (32 per block), mallinfo2 in use grew 32000, mmapped blocks grew 0
alloc size=24 k=1000: requested 24000, blocks 1000, counted held 32000 (32 per block), mallinfo2 in use grew 31776, mmapped blocks grew 0
alloc size=25 k=1000: requested 25000, blocks 1000, counted held 48000 (48 per block), mallinfo2 in use grew 47952, mmapped blocks grew 0
alloc size=100 k=1000: requested 100000, blocks 1000, counted held 112000 (112 per block), mallinfo2 in use grew 112000, mmapped blocks grew 0
alloc size=1001 k=1000: requested 1001000, blocks 1000, counted held 1024000 (1024 per block), mallinfo2 in use grew 1024000, mmapped blocks grew 0
alloc size=4000 k=1000: requested 4000000, blocks 1000, counted held 4016000 (4016 per block), mallinfo2 in use grew 4016000, mmapped blocks grew 0
alloc size=200001 k=10: requested 2000010, blocks 10, counted held 2006960 (200696 per block), mallinfo2 in use grew 2007040, mmapped blocks grew 10

$ GLIBC_TUNABLES=glibc.malloc.tcache_count=0 memory --probe alloc
alloc size=1 k=1000: requested 1000, blocks 1000, counted held 32016 (32 per block), mallinfo2 in use grew 32016, mmapped blocks grew 0
alloc size=24 k=1000: requested 24000, blocks 1000, counted held 32016 (32 per block), mallinfo2 in use grew 32016, mmapped blocks grew 0
alloc size=25 k=1000: requested 25000, blocks 1000, counted held 48000 (48 per block), mallinfo2 in use grew 48000, mmapped blocks grew 0
alloc size=100 k=1000: requested 100000, blocks 1000, counted held 112000 (112 per block), mallinfo2 in use grew 112000, mmapped blocks grew 0
alloc size=1001 k=1000: requested 1001000, blocks 1000, counted held 1024000 (1024 per block), mallinfo2 in use grew 1024000, mmapped blocks grew 0
alloc size=4000 k=1000: requested 4000000, blocks 1000, counted held 4016000 (4016 per block), mallinfo2 in use grew 4016000, mmapped blocks grew 0
alloc size=200001 k=10: requested 2000010, blocks 10, counted held 2006960 (200696 per block), mallinfo2 in use grew 2007040, mmapped blocks grew 10
```

- The count holds each block's rounding and header: a request of 25 bytes holds 48, one of 1,001 holds 1,024.
- With glibc's per-thread cache off (the second run), the count equals `mallinfo2`'s growth for every heap block. With it on, `mallinfo2` also counts as in use the freed blocks the cache keeps (24 and 25 bytes: 224 and 48 short; a deduction: the new blocks reused cached ones, already counted); the count, which follows live blocks only, does not move.
- A block served by `mmap` holds 8 bytes more than the usable size and one header word (2,007,040 against 2,006,960 for 10 blocks): the second header word `construct` adds from `mallinfo2`'s `hblks`.

cm6's count against k distinct flat strings of 1,000 one-byte characters, then of 1,000 two-byte characters:

```
$ node --expose-gc cm6/probes/memory.mjs <root> scale
scale one-byte k=100: characters kept 100000 bytes, heap grew 103056, 1.0306 per byte
scale one-byte k=1000: characters kept 1000000 bytes, heap grew 1033992, 1.0340 per byte
scale one-byte k=10000: characters kept 10000000 bytes, heap grew 10162192, 1.0162 per byte
scale two-byte k=100: characters kept 200000 bytes, heap grew 203776, 1.0189 per byte
scale two-byte k=1000: characters kept 2000000 bytes, heap grew 2018552, 1.0093 per byte
scale two-byte k=10000: characters kept 20000000 bytes, heap grew 20163456, 1.0082 per byte
```

The heap grows by what is kept, with each string's header: 1.008 to 1.034 bytes per byte of characters.

### Probe: Ferrum's count on the runner's states, against the allocator's report

The state and the typed states of the runner's second construction (`--probe state`), each counted and against `mallinfo2`'s growth, with glibc's per-thread cache off, then on. Each figure is a growth from a baseline (`probe`, the section `state`, in `rust/src/bin/memory.rs`): the state's, from before the state is built to once it is built; the typed states', from then to once every typed state is kept. That is not the data's figure, which is what dropping frees (`construct`), so the probe's state figures lack the block the state takes on while the typed states are built and frees when it is dropped (2,048 bytes requested, one block: the bullet *Ferrum* under the probe of the five constructions below), and its typed states' figures count that block. The probe shows that the count equals the allocator's report, and that holds for a difference between any two points the count reads. Its output stands: the consultant ran it again on the committed runner at 093aa15, with the cache off, and every line gave the same bytes requested and blocks, bytes held within 32, and the count equal to `mallinfo2`'s growth (`docs/decisions/method.md`, "2026-12-17 · The showcase's `method.md` \"Memory\" after step 5d").

```
$ GLIBC_TUNABLES=glibc.malloc.tcache_count=0 memory --probe state --root <root> --doc <document>
state typical-latin: the state: counted held 5392, requested 4640, blocks 59; mallinfo2 in use grew 5392, mmapped blocks grew 0
state typical-latin: the 138 typed states: counted held 428352, requested 413944, blocks 1108; mallinfo2 in use grew 428352, mmapped blocks grew 0
state large-latin: the state: counted held 247680, requested 213712, blocks 2832; mallinfo2 in use grew 247680, mmapped blocks grew 0
state large-latin: the 138 typed states: counted held 502128, requested 485704, blocks 1384; mallinfo2 in use grew 502128, mmapped blocks grew 0
state typical-han: the state: counted held 3728, requested 3344, blocks 28; mallinfo2 in use grew 3728, mmapped blocks grew 0
state typical-han: the 64 typed states: counted held 240800, requested 235384, blocks 384; mallinfo2 in use grew 240800, mmapped blocks grew 0
state large-han: the state: counted held 151712, requested 141632, blocks 805; mallinfo2 in use grew 151712, mmapped blocks grew 0
state large-han: the 64 typed states: counted held 214528, requested 207664, blocks 512; mallinfo2 in use grew 214528, mmapped blocks grew 0

$ memory --probe state --root <root> --doc <document>
state typical-latin: the state: counted held 5392, requested 4640, blocks 59; mallinfo2 in use grew 3760, mmapped blocks grew 0
state typical-latin: the 138 typed states: counted held 428128, requested 413944, blocks 1108; mallinfo2 in use grew 442176, mmapped blocks grew 0
state large-latin: the state: counted held 248336, requested 213712, blocks 2832; mallinfo2 in use grew 198112, mmapped blocks grew 0
state large-latin: the 138 typed states: counted held 501984, requested 485704, blocks 1384; mallinfo2 in use grew 536240, mmapped blocks grew 0
state typical-han: the state: counted held 3696, requested 3344, blocks 28; mallinfo2 in use grew 96, mmapped blocks grew 0
state typical-han: the 64 typed states: counted held 240688, requested 235384, blocks 384; mallinfo2 in use grew 204960, mmapped blocks grew 0
state large-han: the state: counted held 152208, requested 141632, blocks 805; mallinfo2 in use grew 59968, mmapped blocks grew 0
state large-han: the 64 typed states: counted held 214704, requested 207664, blocks 512; mallinfo2 in use grew 242944, mmapped blocks grew 0
```

With the cache off the count equals the allocator's report on every figure. With it on, as the runner runs, the allocator's report moves with the blocks its cache keeps, while the count moves by under 1% (a deduction: which free block a request reuses changes a block's rounding). That is why the runner counts live blocks rather than reading `mallinfo2`. The bytes held exceed the bytes requested by 7% to 16% on the states and by 2% to 4% on the typed states.

### Probe: a cm6 line keeps the string it was split from

The document's text split on `/\r\n?|\n/`, its longest line kept alone, the text and the other lines dropped; measured with `RegExp.input` as `split` leaves it, then cleared; then the same line copied flat:

```
$ node --expose-gc cm6/probes/memory.mjs <root> split <document>
split typical-latin: the text grew the heap 1624; its longest line (84 UTF-16 units) kept alone holds 2120 with RegExp.input the text (2079 units), 2152 with it reset; the same line copied flat holds 424
split large-latin: the text grew the heap 230712; its longest line (998 UTF-16 units) kept alone holds 231240 with RegExp.input the text (115581 units), 231272 with it reset; the same line copied flat holds 1368
split typical-han: the text grew the heap 1232; its longest line (250 UTF-16 units) kept alone holds 1744 with RegExp.input the text (841 units), 1776 with it reset; the same line copied flat holds 856
split large-han: the text grew the heap 96240; its longest line (905 UTF-16 units) kept alone holds 96768 with RegExp.input the text (48346 units), 96800 with it reset; the same line copied flat holds 2184
```

One line of 998 units, kept alone, holds the whole text of `large-latin` alive (231,272 bytes); copied flat it holds 1,368. A state built from a string holds more than one built from flat copies of its lines (each measured as the second of two, inside a function):

```
$ node --expose-gc cm6/probes/memory.mjs <root> source <document>
source typical-latin: the text alone 2240; a state from the text, the text dropped, 8408; a state from flat copies of its lines 7488; difference 920
source large-latin: the text alone 231328; a state from the text, the text dropped, 345800; a state from flat copies of its lines 208488; difference 137312
source typical-han: the text alone 1848; a state from the text, the text dropped, 5944; a state from flat copies of its lines 5416; difference 528
source large-han: the text alone 96856; a state from the text, the text dropped, 139440; a state from flat copies of its lines 116416; difference 23024
```

The figure counts a state built from the string, as applications build it (Q6's decision, item 1); a state from flat copies is the cm6 nobody runs, shown here only to size what the source string costs.

### Probe: Ferrum's state holds none of the caller's string

A state created from a `&str` of the text, the text kept, then dropped (after one state built and dropped):

```
$ memory --probe source --root <root> --doc <document>
source typical-latin: the text's buffer 2079 bytes; a state from it, the text kept, 6719 requested (7536 held); the text dropped, 4640 requested (5440 held); difference 2079 requested
source large-latin: the text's buffer 116258 bytes; a state from it, the text kept, 329970 requested (364512 held); the text dropped, 213712 requested (248240 held); difference 116258 requested
source typical-han: the text's buffer 2075 bytes; a state from it, the text kept, 5419 requested (5808 held); the text dropped, 3344 requested (3712 held); difference 2075 requested
source large-han: the text's buffer 113972 bytes; a state from it, the text kept, 255604 requested (266000 held); the text dropped, 141632 requested (152016 held); difference 113972 requested
```

Dropping the text frees exactly its buffer: the state copied what it keeps.

### Probe: the five constructions of each document and side, the growth beside, and `RegExp.input` cleared and not

Each memory runner at commit a428bdf with the flag `--growth`, which `runners.json` does not pass: beside each figure it prints the growth of the memory in use from the baseline before the construction (`<figure>_growth_constructions`), the measure the runners used before Q13. Four documents, one process each on Ferrum's side and three on cm6's; then cm6's once more with `--keep-last-match` (`RegExp.input` left as the program leaves it before each collection). Run on this machine while the orchestrator's pilot of step 5b ran beside it (not data; outputs in `.scratch/showcase/s5d/mem/`):

```
$ memory --root <root> --doc <document> --out <file> --growth
$ node --expose-gc --no-concurrent-recompilation --no-concurrent-osr cm6/memory.mjs --root <root> --doc <document> --out <file> --growth
$ node --expose-gc --no-concurrent-recompilation --no-concurrent-osr cm6/memory.mjs --root <root> --doc <document> --out <file> --keep-last-match
typical-latin ferrum: state 7536 [7520, 7536, 7488, 7536, 7536] growth [5456, 5472, 5424, 5472, 5472]; typed 426000 [426128, 426000, 426016, 425888, 425984] growth [428192, 428064, 428080, 427952, 428048]; residue [0, 0, 0, 0, 0]; first use 2272; mmapped blocks [0, 0, 0, 0, 0] [0, 0, 0, 0, 0]
typical-latin cm6 1: state 7640 [7640, 7640, 7608, 7664, 7944] growth [9160, 7856, 7704, 32064, 7864]; typed 124136 [124136, 124104, 124136, 124136, 124136] growth [128304, 143400, 126648, 143224, 132640]; residue [5688, 19512, 2608, 43488, 8424]; first use 216040; collections at most 6
typical-latin cm6 2: state 7640 [7640, 7640, 7608, 7664, 7944] growth [9160, 7856, 7704, 32064, 7864]; typed 124136 [124136, 124104, 124136, 124136, 124136] growth [128304, 143400, 126648, 143224, 132640]; residue [5688, 19512, 2608, 43488, 8424]; first use 216040; collections at most 6
typical-latin cm6 3: state 7640 [7640, 7640, 7608, 7664, 7944] growth [9160, 7856, 7704, 32064, 7864]; typed 124136 [124136, 124104, 124136, 124136, 124136] growth [128304, 143400, 126648, 143224, 132640]; residue [5688, 19512, 2608, 43488, 8424]; first use 216040; collections at most 6
typical-latin cm6, RegExp.input not cleared: state 7640 [7640, 7640, 7608, 7664, 7944]; typed 124136 [124136, 124104, 124136, 124136, 124136]; residue [5688, 19512, 2608, 43488, 8424]; first use 214944
large-latin ferrum: state 250496 [250416, 250448, 250496, 250576, 250720] growth [248352, 248384, 248432, 248512, 248656]; typed 499936 [500016, 499824, 499888, 500000, 499936] growth [502080, 501888, 501952, 502064, 502000]; residue [0, 0, 0, 0, 0]; first use 2288; mmapped blocks [0, 0, 0, 0, 0] [0, 0, 0, 0, 0]
large-latin cm6 1: state 345424 [345416, 345416, 345424, 345424, 345592] growth [354160, 346832, 338632, 367728, 338808]; typed 182376 [182376, 182344, 182376, 182376, 182376] growth [207704, 216696, 204064, 173072, 223960]; residue [34072, 35768, 14896, 13000, 34800]; first use 213760; collections at most 6
large-latin cm6 2: state 345424 [345416, 345416, 345424, 345424, 345592] growth [354160, 346832, 338632, 367728, 338808]; typed 182376 [182376, 182344, 182376, 182376, 182376] growth [207704, 216696, 204064, 173072, 223960]; residue [34072, 35768, 14896, 13000, 34800]; first use 213760; collections at most 6
large-latin cm6 3: state 345424 [345416, 345416, 345424, 345424, 345592] growth [354160, 346832, 338632, 367728, 338808]; typed 182376 [182376, 182344, 182376, 182376, 182376] growth [207704, 216696, 204064, 173072, 223960]; residue [34072, 35768, 14896, 13000, 34800]; first use 213760; collections at most 6
large-latin cm6, RegExp.input not cleared: state 345424 [345416, 345416, 345424, 345424, 345592]; typed 182376 [182376, 182344, 182376, 182376, 182376]; residue [34072, 35768, 14896, 13000, 34800]; first use 212664
typical-han ferrum: state 5760 [5760, 5760, 5760, 5760, 5760] growth [3696, 3696, 3696, 3696, 3696]; typed 238720 [238768, 238560, 238512, 238720, 238784] growth [240832, 240624, 240576, 240784, 240848]; residue [0, 0, 0, 0, 0]; first use 2272; mmapped blocks [0, 0, 0, 0, 0] [0, 0, 0, 0, 0]
typical-han cm6 1: state 5456 [5488, 5488, 5456, 5456, 5456] growth [6880, 5632, 5552, 27160, 5712]; typed 50544 [50544, 50512, 50544, 50544, 50544] growth [55032, 59544, 53248, 50664, 54616]; residue [5880, 9176, 2800, 21824, 4328]; first use 165320; collections at most 6
typical-han cm6 2: state 5456 [5488, 5488, 5456, 5456, 5456] growth [6880, 5632, 5552, 27160, 5712]; typed 50544 [50544, 50512, 50544, 50544, 50544] growth [55032, 59544, 53248, 50664, 54616]; residue [5880, 9176, 2800, 21824, 4328]; first use 165320; collections at most 6
typical-han cm6 3: state 5456 [5488, 5488, 5456, 5456, 5456] growth [6880, 5632, 5552, 27160, 5712]; typed 50544 [50544, 50512, 50544, 50544, 50544] growth [55032, 59544, 53248, 50664, 54616]; residue [5880, 9176, 2800, 21824, 4328]; first use 165320; collections at most 6
typical-han cm6, RegExp.input not cleared: state 3752 [3784, 3784, 3752, 3752, 3752]; typed 50544 [50544, 50512, 50544, 50544, 50544]; residue [5880, 9176, 2800, 21824, 4328]; first use 165928
large-han ferrum: state 154288 [154128, 154160, 154304, 154480, 154288] growth [152064, 152096, 152240, 152416, 152224]; typed 212608 [212576, 212496, 212672, 212608, 212640] growth [214640, 214560, 214736, 214672, 214704]; residue [0, 0, 0, 0, 0]; first use 2272; mmapped blocks [0, 0, 0, 0, 0] [0, 0, 0, 0, 0]
large-han cm6 1: state 126672 [126672, 126672, 126640, 126640, 126808] growth [129408, 130624, 123240, 161128, 123400]; typed 68976 [68976, 68944, 68976, 68976, 68976] growth [81776, 70192, 71456, 69120, 76432]; residue [15536, 5200, -920, 34632, 4048]; first use 193280; collections at most 6
large-han cm6 2: state 126672 [126672, 126672, 126640, 126640, 126808] growth [129408, 130624, 123240, 161128, 123400]; typed 68976 [68976, 68944, 68976, 68976, 68976] growth [81776, 70192, 71456, 69120, 76432]; residue [15536, 5200, -920, 34632, 4048]; first use 193280; collections at most 6
large-han cm6 3: state 126672 [126672, 126672, 126640, 126640, 126808] growth [129408, 130624, 123240, 161128, 123400]; typed 68976 [68976, 68944, 68976, 68976, 68976] growth [81776, 70192, 71456, 69120, 76432]; residue [15536, 5200, -920, 34632, 4048]; first use 193280; collections at most 6
large-han cm6, RegExp.input not cleared: state 29960 [29960, 29960, 29928, 29928, 30096]; typed 68976 [68976, 68944, 68976, 68976, 68976]; residue [15536, 5200, -920, 34632, 4048]; first use 288896
```

(Each line reads one output: the median, then `<figure>_constructions`, then `<figure>_growth_constructions`, of `state_bytes` and `typed_states_bytes`; `engine_residue_bytes_constructions`; `first_use_kept_bytes`; on Ferrum's side `state_mmapped_blocks_constructions` and `typed_states_mmapped_blocks_constructions`, on cm6's `collections_max`. The figures' requested bytes and blocks are in Ferrum's outputs; its blocks are the same in all five constructions of each document. External memory freed, `external_bytes_freed`, is 0 in every construction of every cm6 output.)

- *cm6, the figures.* The three processes of each document give the same numbers, to the byte. Within one, the five constructions spread by at most 4.4% (`typical-latin`'s state, 7,608 to 7,944; the other states 0.6% or less); the typed states by 0.07% or less. No figure is at or below zero.
- *cm6, the growth beside.* The growth from the baseline still spreads, the fourth construction's state the largest on every document (`typical-latin` 32,064 against 7,704 to 9,160). What a construction leaves once dropped, `engine_residue_bytes_constructions`, is the largest at that fourth construction on `typical-latin` (43,488), `typical-han` (21,824) and `large-han` (34,632), not on `large-latin`. A deduction, as Q13's decision reads it: the growth counted what V8 allocated during a construction and kept (compiled code), which dropping the state does not free; what each residue holds is not traced. One residue is negative (`large-han`'s third, −920): V8 freed then something an earlier construction left.
- *Ferrum.* Its five constructions differ by at most 0.64% (`typical-latin`'s state, 7,488 to 7,536; every other figure 0.23% or less), and each leaves nothing (`engine_residue_bytes_constructions` 0). In every construction of every document the state frees 2,064 bytes more than its growth from the baseline, and the typed states 2,064 less; the state's bytes requested are 2,048 more than the probe `state` shows for its growth (`typical-latin` 6,688 against 4,640), and its blocks one more: a block allocated while the typed states are built and held by the state they were typed from, which the state frees when it is dropped. The block is traced (`docs/decisions/ferrum-state.md`, "2026-12-17 · Q236"): an allocation probe on this scenario at the tag's code, whose totals equal the data's bytes requested and blocks on the four documents, finds it to be the state's table of facets read with no provider, 64 buckets allocated in one block of 2,048 bytes by `Absent::default_of` (`crates/ferrum-state/src/state.rs:93`), the first time the state's `to_text`, which each keystroke's transaction calls, reads `LINE_SEPARATOR` (`state.rs:385`, through `:439` and `:976`). Every state a transaction is made from holds one such block for as long as it lives. By the standing rule it is the state's. Recovering it is the register row `state.imp.028`, scheduled.
- *`RegExp.input` not cleared.* The Latin documents' figures do not move; the Han documents' states count less (`large-han` 29,960 instead of 126,672, 96,712 fewer, about its text, which grows the heap by 96,856, the probe `source`). A deduction, not measured apart: with `RegExp.input` left, the text the state was built from stays alive through it once the state is dropped, so dropping the state does not free it. Why the Latin documents do not show it is not verified.
- *First use.* What the first construction leaves on Ferrum's side is 2,272 to 2,288 bytes held; on cm6's, 165,320 to 216,040, with no sign of growing with the document.

## Correctness: the fixtures `state.imp.001` changes

`docs/showcase/bench/ferrum-state/correctness.py` writes `correctness.json` beside it from committed files only (the paths and their sha256 are its `sources`): for each fixture that `docs/parity/ferrum-state/fixtures/improved/state.imp.001.jsonl` holds, the input and the output recorded from cm6 (`docs/parity/ferrum-state/fixtures/text.jsonl`), and the improved output, which is what cm6 gives once patched by the row's reference patch and what Ferrum's replay compares against. Whether Ferrum ran it comes from the replay of the restated verdict, `docs/parity/ferrum-state/conformance/delta/accepted/report.jsonl` (made at 38b7d9b; `git diff 38b7d9b be5b6a3 -- crates/ferrum-state` touches only `CHANGELOG.md`, `README.md` and the version in `Cargo.toml`, and `git diff be5b6a3 3f74453` of the three files read is empty). Each entry's fields: `id`, `item_id`, `behaviors`, `op` (`steps` for a generated case of several calls), `note`, `text` (the input string; `{"utf16": [...]}` for one a Rust string cannot hold), `input` (whole), `unit` (UTF-16 code units: the fixtures' `encoding`, on both sides), `cm6`, `reference_patch`, `ferrum` (the improved output where the replay ran the fixture whole or in part, `null` where it ran nothing), `ferrum_replay` (`equal`, `part` or `none`) and `ferrum_left_out` (the replay's reasons, for `part` and `none`). The script fails when a fixture's improved output equals cm6's, or when the replay did not compare a fixture with this row's output.

```
$ python3 docs/showcase/bench/ferrum-state/correctness.py; python3 -c '…print(d["counts"])'
{'fixtures': 133, 'by_replay': {'equal': 36, 'part': 65, 'none': 32}, 'by_op': {'countColumn': 6, 'findClusterBreak': 16, 'findClusterBreak.walk': 2, 'findColumn': 11, 'steps': 98}}
```

The 32 that Ferrum's replay ran in no part are inputs of lone surrogates (`type`, `docs/parity/ferrum-state/conformance.md`, the row of `state.imp.001`); their `ferrum` is null, and only `reference_patch` gives what the improvement's rule says. The first entry, read from the file:

```
{"id":"F0022", … "op":"findClusterBreak", "note":"subdivision flag: the tag characters are Extend but at or above U+30000, outside the package's table, so the cluster ends after U+1F3F4", "text":"🏴󠁧󠁢󠁥󠁮󠁧󠁿x", … "unit":"UTF-16 code unit", "cm6":{"ok":2}, "ferrum":{"ok":14}, "reference_patch":{"ok":14}, "ferrum_replay":"equal", "ferrum_left_out":[]}
```

The script writes the same bytes on each run (no time, no machine in the file): run again after its commit, `git status --porcelain` on the file is empty.

## Clusters on real notes

Where cm6's `findClusterBreak` stops inside what Ferrum's `find_cluster_break` keeps as one cluster, on every corpus note, through the two public functions (`docs/showcase/plan.md`, step 5c, item (ii)).

- *The notes.* `cm6/clusters_notes.py` reads every note as `docs/showcase/corpus/measure.py` reads it, with its own functions (`fetch_source`, `tree`, `blobs`, `is_note`; a source missing from the tree's `.scratch/showcase/corpus/` is fetched, which needs the network), in its order, and checks the list against the committed `docs/showcase/corpus/distribution.json` (source, path and bytes of each note, and their count). It writes each note's lines, split on `/\r\n?|\n/` as cm6 splits a document by default (`mirrors/cm6/state/src/change.ts:3`, `DefaultSplit`), with the note's `dominant_script` from `distribution.json`. The runner writes the file once, passes it to both sides and to the comparison, and removes it.
- *Per line, not per note.* An editor's cursor moves inside a line: a document's lines hold no break (D2, `.claude/rules/decisions.md`). So a line break, `\r\n` among them, where cm6 stops inside the pair and Ferrum does not (fixture F0084), is no position a person reaches, and it is not counted.
- *Each side.* `cm6/clusters.mjs` (`findClusterBreak` of `@codemirror/state`, `includeExtending` at its default, true) and `rust/src/bin/clusters.rs` (`find_cluster_break` of `ferrum-state`, `include_extending` true) walk each line forward from its start and backward from its end, one call a step, and record the code point boundaries inside the line where the walk did not stop (`joins`), in code points from the line's start: cm6's UTF-16 positions and Ferrum's UTF-8 positions converted, and a cm6 stop between the two units of a surrogate pair counted apart (`stops_inside_code_point`). Both record what they read (`notes_bytes`, `notes`, `lines`, `positions_read`, `calls_forward`, `calls_backward`).
- *The count.* `cm6/clusters_compare.py` reads both outputs, fails unless they read the same notes, and counts `cm6_stops_inside_ferrum_cluster`: positions where Ferrum's two walks both join and a walk of cm6 stops; and the other way, `ferrum_stops_inside_cm6_cluster`. It counts by the note's dominant script, with the notes, lines and positions read of each, and by the Script (Scripts.txt, Unicode 17.0.0, pinned by `docs/showcase/corpus/sources.json`) of the code point after the position, and lists each position with its text around it.
- *One runner, both sides.* The entry `clusters` of `runners.json`, side `both` (`tools/showcase.py` `run`: a runner that times nothing and runs the two sides together), runs the four programs in that order: `cm6/clusters_notes.py` writes the notes once to `out/clusters/notes.jsonl`, `cm6/clusters.mjs` and `rust/src/bin/clusters.rs` walk them, and `cm6/clusters_compare.py --notes` compares their outputs; a `trap` on the shell's exit removes the notes, whether the runner ends or fails. Its outputs: `out/clusters/cm6.json`, `out/clusters/ferrum.json` and `out/clusters/compare.json`. The comparison runs in the data run with the two sides, so its output is committed with the run's other outputs (the decision on Q11, `docs/decisions/method.md`, "2026-12-17 · The comparison of the two cluster runners has no step that runs it"). In a fresh tag tree `cm6/clusters_notes.py` fetches the sources missing from `.scratch/showcase/corpus/`, which needs the network; step 6 of `docs/showcase/plan.md` runs it once before the data run for that reason.

The runner alone at commit b3ab186, with its `runners.json` command (`SHOWCASE_TREE` the repository, `out/` under `.scratch/showcase/s5d/smoke/`, the build under `.scratch/showcase/target/`); 8 seconds of wall time:

```
clusters exit 0, outputs 3, missing [], notes.jsonl removed
out/clusters/cm6.json fields: ['calls_backward', 'calls_forward', 'function', 'joins', 'joins_backward', 'joins_format', 'joins_forward', 'lines', 'lines_with_joins', 'notes', 'notes_bytes', 'position_unit', 'positions_read', 'side', 'stops_inside_code_point']
out/clusters/ferrum.json fields: ['calls_backward', 'calls_forward', 'function', 'joins', 'joins_backward', 'joins_format', 'joins_forward', 'lines', 'lines_with_joins', 'notes', 'notes_bytes', 'position_unit', 'positions_read', 'side']
out/clusters/compare.json fields: ['about', 'by_dominant_script', 'by_script_after', 'calls', 'cm6_stops_inside_ferrum_cluster', 'ferrum_stops_inside_cm6_cluster', 'lines', 'notes', 'position_unit', 'positions', 'positions_read', 'walks_disagree']
compare: notes 6896, lines 781398, positions_read 29610732, calls {'cm6': 60378648, 'ferrum': 60378648}, cm6_stops_inside_ferrum_cluster 0, ferrum_stops_inside_cm6_cluster 0, walks_disagree 0, by_script_after {}, positions []
by_dominant_script (notes, lines, positions_read, cm6_stops_inside_ferrum_cluster, ferrum_stops_inside_cm6_cluster): {'(none)': (14, 15, 0, 0, 0), 'Cyrillic': (34, 6323, 293780, 0, 0), 'Han': (990, 165155, 7408670, 0, 0), 'Hangul': (72, 3033, 85378, 0, 0), 'Hiragana': (42, 4481, 64956, 0, 0), 'Katakana': (2, 50, 514, 0, 0), 'Latin': (5742, 602341, 21757434, 0, 0)}
```

Both counts are 0 in every script. Both sides join at the same 1,279 boundaries on the same 992 lines (`joins_forward`, `lines_with_joins`, equal on both), and cm6 stops inside no code point. On the corpus the two functions stop at the same places, and the page shows that count as it is (the decision on Q12, `docs/decisions/method.md`, "2026-12-17 · On the corpus, cm6 and Ferrum stop at the same places").

*The runner sees a difference where there is one.* The same two programs and the comparison, at step 5c, on one note of five lines written for the probe (`.scratch/showcase/s5c/cl/probe.jsonl`: a subdivision flag, `🏴󠁧󠁢󠁥󠁮󠁧󠁿x`; conjoining Hangul jamo `각 각`; the Devanagari `क्षि`; `é a👍🏽 b` with a combining accent and a skin tone; the flag `🇧🇷`):

```
$ node cm6/clusters.mjs --notes probe.jsonl --out probe-cm6.json; clusters --notes probe.jsonl --out probe-ferrum.json
cm6    joins: [[0, 2, [1, 3], [1, 3]], [0, 3, [1, 5], [1, 5]], [0, 4, [1], [1]]]
ferrum joins: [[0, 0, [1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6]], [0, 1, [1, 2, 5], [1, 2, 5]], [0, 2, [1, 2, 3], [1, 2, 3]], [0, 3, [1, 5], [1, 5]], [0, 4, [1], [1]]]
$ python3 cm6/clusters_compare.py --root <root> --notes probe.jsonl --cm6 probe-cm6.json --ferrum probe-ferrum.json --out probe-compare.json
cm6_stops_inside_ferrum_cluster 10, ferrum_stops_inside_cm6_cluster 0, walks_disagree 0, by_script_after {'Common': 6, 'Devanagari': 1, 'Hangul': 3}
```

cm6 stops after the flag's black flag and after each of its tag characters but the last (6), between the jamo and between the syllable 가 and its final jamo (3), and after the conjunct's virama (1); the accent, the skin tone and the flag pair join on both sides.

## G8

G8 is the crate's own benchmark of every timed operation (`docs/workflow/README.md` §1), whose figures reach only "all measurements". Both entries run it unchanged in the tag's tree.

- *Ferrum.* `cargo bench -q -p ferrum-state --bench g8` at the tree's root: the crate's bench target (`crates/ferrum-state/benches/g8.rs`) in its own workspace, with the root `Cargo.lock` of the tag. It writes `docs/parity/ferrum-state/bench/rust.jsonl`, which the entry copies to its output and restores from git.
- *cm6.* `node cm6/node_modules/tsx/dist/cli.mjs --tsconfig cm6/tsconfig.json $SHOWCASE_TREE/docs/parity/ferrum-state/bench/g8.ts`: the crate's `g8.ts` unchanged, with `@codemirror/state` resolved by `cm6/tsconfig.json`'s `paths` to the published package's CommonJS build, `dist/index.cjs` (its `target`, `module` and `moduleResolution` are those of the verdict's harness, `.harness/state/tsconfig.json`). It writes `docs/parity/ferrum-state/bench/cm6.jsonl`, copied and restored the same way.

**The build `g8.ts` loads.** `cm6/probes/loaded.cjs`, preloaded into a partial run of `g8.ts` (one entry, one size; `tsx` starts a child process, and the preload runs in both), prints the package files each process loaded:

```
$ NODE_OPTIONS="--require ./cm6/probes/loaded.cjs" node cm6/node_modules/tsx/dist/cli.mjs --tsconfig cm6/tsconfig.json <tree>/docs/parity/ferrum-state/bench/g8.ts --size n --entry text.replace
loaded: node_modules/@codemirror/state/dist/index.cjs, node_modules/@marijn/find-cluster-break/dist/index.cjs
loaded: none through require
```

The scenario and memory runners load the ES build. That the two builds hold the same code, export by export:

```
$ node probes/builds.mjs          # in cm6/; the repository's path shortened to …
resolved: import file:///…/docs/showcase/bench/ferrum-state/cm6/node_modules/@codemirror/state/dist/index.js, require /…/docs/showcase/bench/ferrum-state/cm6/node_modules/@codemirror/state/dist/index.cjs
exports: 29 in the ES build, 29 in the CommonJS build; source text differs for 3: ChangeDesc, EditorState, findClusterBreak; once module bindings are named alike, for 0
```

The three that differ differ only in how a build names a module binding (`exports.<name>` and `findClusterBreak$1.findClusterBreak` in the CommonJS build).
