# What the runners of `ferrum-state` 0.2.0 measure, on each side

The method of the showcase's runners for `ferrum-state` 0.2.0 (`docs/showcase/plan.md`, step 3 and the standing rules "How it is timed"): for each measure, what each side counts and why the two count the same thing, with the probe that shows it and its output. The page (`docs/showcase/README.md`) states each figure's conditions from here.

- **Versions.** Ferrum: `crates/ferrum-state` at tag `ferrum-state-v0.2.0` (be5b6a3); every `crates/ferrum-state/src/...:line` below is a line at that tag. cm6: the published npm package `@codemirror/state` 6.7.6 with `@marijn/find-cluster-break` 1.0.4, installed by `docs/showcase/bench/ferrum-state/cm6/package-lock.json`, on Node v22.23.5. A `mirrors/cm6/...:line` is a line at the pin of `mirrors/mirrors.json` (`state` 6.7.6, `view` 6.43.15, `commands` 6.11.1).
- **The probes' outputs below** were made on 2026-12-17 from the repository at fd9ac71 with the runners and probes of this file's commit, with `--root` the repository itself (its `crates/` and `docs/showcase/corpus/` are the tag's tree's: `git diff be5b6a3 fd9ac71 -- crates/` is empty). Each probe ran in a process of its own, one document per process. They are smoke runs that show what a runner counts; the figures the page shows come from the runs of `tools/showcase.py run`, never from here.

## The runners

`docs/showcase/bench/ferrum-state/runners.json` holds eight entries, each one shell command run in `docs/showcase/bench/ferrum-state` of the tag's tree (`$SHOWCASE_TREE`, made by `tools/showcase.py run`).

| Entry | Process | Writes |
|---|---|---|
| `opening-ferrum`, `typing-ferrum` | `rust/src/bin/scenario.rs`, one process per document | `out/<entry>/<document>.json` and the samples, one time in ns per line, `<document>.txt` |
| `opening-cm6`, `typing-cm6` | `node cm6/scenario.mjs`, one process per document | the same |
| `memory-ferrum` | `rust/src/bin/memory.rs`, one process per document | `out/memory-ferrum/<document>.json` |
| `memory-cm6` | `node --expose-gc cm6/memory.mjs`, one process per document | `out/memory-cm6/<document>.json` |
| `g8-ferrum` | `cargo bench -q -p ferrum-state --bench g8` at the tree's root | `out/g8-ferrum/rust.jsonl` |
| `g8-cm6` | `docs/parity/ferrum-state/bench/g8.ts` under `tsx` | `out/g8-cm6/cm6.jsonl` |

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

## Clocks

Each keystroke and each opening is timed by reading the clock before and after it: `std::time::Instant::now()` and `elapsed()` on Ferrum's side, `process.hrtime.bigint()` on cm6's (`now` in `cm6/common.mjs`), both in ns. Both read the system's monotonic clock: a value each prints lies between two readings of `CLOCK_MONOTONIC` taken around its process.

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

Each output holds every time (the samples file) and, over the steady times, the median and the 99th percentile by nearest rank (the value at rank `ceil(p / 100 * n)`), the slowest, the mean and the count (`stats`, the same function on both sides). The first opening and the first typing of the process are apart: on cm6's side they include compiling the engine's code as it runs.

## Memory

**What the figure is.** What the state alone keeps alive (`docs/showcase/plan.md`, "Memory: what the state alone keeps alive"; the decision on Q6, `docs/decisions/method.md`, "2026-12-17 · What a memory figure counts"): `state_bytes`, the state that holds the document with its cursor where typing puts it; `typed_states_bytes`, the states of one typing of the block (138 for a Latin document, 64 for a Han one: `typed_states_kept`), all kept, beyond the state they were typed from. Each figure is the second of two identical constructions in one process (`construct` on both sides); what the first leaves after it is dropped is `first_use_kept_bytes`, the engine's first use, apart. The runtime's figures are apart too: `runtime` (the heap and the resident set before the program reads anything) and, on cm6's side, `engine_loaded_heap_bytes`, what loading `@codemirror/state` adds (the runner loads it with a dynamic `import` after the runtime's figures).

**Each side's count.**
- *cm6*: the growth of V8's used heap (`process.memoryUsage().heapUsed`) after two forced full collections (`gc()`, `--expose-gc`), which counts each object whole, its header included.
- *Ferrum*: the bytes the system allocator (glibc's `malloc`) holds for the live blocks, counted by a global allocator that wraps it (`Counting` in `rust/src/bin/memory.rs`): for each block, the usable size the allocator reports (`malloc_usable_size`) and its header word, so each block's header and rounding are in; beside it, the bytes requested (`*_requested_bytes`) and the count of blocks (`*_blocks`). A block served by `mmap` carries a second header word, which is added from `mallinfo2`'s count of such blocks (`*_mmapped_blocks`); there are none in any figure of the four documents (the third-construction probe below).

**The runner's own references are out.** On both sides the work runs inside functions that have returned before the heap is read (`build`, `type_all`/`typeAll`, `construct`), and the list that keeps the typed states is made before every baseline, so neither the runner's copy of the text nor its list is counted. On cm6's side V8's record of the last regular expression match (`RegExp.input`), which keeps its subject alive and which `EditorState.create` and `toText` set when they split a string, is cleared before each collection by a match on the empty string (`heap()` in `cm6/memory.mjs`).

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

The state and the typed states of the runner's second construction (`--probe state`), each counted and against `mallinfo2`'s growth, with glibc's per-thread cache off, then on:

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

### Probe: the third construction beside the second, and `RegExp.input` cleared and not

Each memory runner with `--third` (a third construction after the second is dropped, measured the same way), and cm6's with `--keep-last-match` (`RegExp.input` left as the program leaves it before each collection), one process per document and run:

```
$ memory --root <root> --doc <document> --out <file> --third
$ node --expose-gc cm6/memory.mjs --root <root> --doc <document> --out <file> --third
$ node --expose-gc cm6/memory.mjs --root <root> --doc <document> --out <file> --keep-last-match
typical-latin ferrum: state 5392 / third 5424; typed 428096 / third 428144; first use 2256; mmapped blocks 0, 0, 0, 0
typical-latin cm6:    state 9288 / third 8680; typed 130008 / third 130352; first use 212488; external growth 0, 0, 0, 0
typical-latin cm6, RegExp.input not cleared: state 9288; typed 129960; first use 212488
large-latin ferrum: state 248272 / third 248480; typed 502144 / third 502000; first use 2256; mmapped blocks 0, 0, 0, 0
large-latin cm6:    state 347152 / third 350472; typed 205472 / third 219448; first use 209824; external growth 0, 0, 0, 0
large-latin cm6, RegExp.input not cleared: state 347152; typed 204760; first use 210376
typical-han ferrum: state 3696 / third 3696; typed 240768 / third 240720; first use 2256; mmapped blocks 0, 0, 0, 0
typical-han cm6:    state 7008 / third 10472; typed 58312 / third 51640; first use 161480; external growth 0, 0, 0, 0
typical-han cm6, RegExp.input not cleared: state 5304; typed 58264; first use 163184
large-han ferrum: state 152160 / third 152208; typed 214576 / third 214592; first use 2256; mmapped blocks 0, 0, 0, 0
large-han cm6:    state 141120 / third 131480; typed 69560 / third 70232; first use 189664; external growth 0, 0, 0, 0
large-han cm6, RegExp.input not cleared: state 44408; typed 69512; first use 286376
```

(Read from the outputs' `state_bytes`, `typed_states_bytes`, `third`, `first_use_kept_bytes`, `*_mmapped_blocks` and `external_bytes_growth`.)

- *Third against second.* Ferrum's figures move by at most 0.6% from the second construction to the third. cm6's move by 0.3% to 7% on the Latin documents and on `large-han`, and by 49% on the state of `typical-han` (7,008 to 10,472) and 11% on its typed states. Whether the second construction is steady enough is step 4's question (Q6's decision, "Reopens it").
- *`RegExp.input` not cleared.* The figures of `large-han` and `typical-han` change: `large-han`'s state counts 44,408 instead of 141,120. A deduction, not measured apart: the baseline then holds the text of the dropped first construction, which `RegExp.input` keeps until the second construction's split replaces it, so the figure loses about one text (`large-han`'s grows the heap by 96,856, the probe `source`).
- *Nothing outside the heap.* A cm6 state's external memory (ArrayBuffers and what native code holds for JavaScript objects) grows by 0 in every measure.
- *First use.* What the first construction leaves on Ferrum's side is 2,256 bytes held on every document; on cm6's, 161,480 to 212,488, with no sign of growing with the document.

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
