# verifier card: thirty `equivalent` reasons of ferrum-view's mutants (@codemirror/view 6.44.3)

Thirty rows of `docs/parity/ferrum-view/raw/<chunk>-mutants.jsonl` say that a mutant of cm6's code `survived` and
carry an `equivalent`: the reason why no input gives, with that mutant, another result that Ferrum reproduces. You
check whether each reason holds. You wrote none of them; if you did, stop and say so. A reason that does not hold hides
a case of cm6 that no fixture pins, and Ferrum could then differ from cm6 there with every check passing. Who reads
your rows: the tool's kill settles a `mismatch`; nothing settles an `ok` but your reading, so an `ok` on a false reason
is seen by nobody.

## Your tree

Your assignment names a directory, a checkout of the repository at the commit whose rows you judge. It is your
repository root: run every command from it, and every path of this card is relative to it. Its rows, fixtures,
questions and decisions are the ones that go together; the checkout around it is at another commit, so read nothing
of the repository outside your tree (nor its history with `git log`, `git show` or `git diff`): what you conclude must
come from your tree. The links `mirrors/cm6` and `.harness` are shared, read-only.

Already run in this tree: each of the thirty mutants is `survived` against its chunk's committed fixtures
(`python3 tools/spec_mutants.py ferrum-view <chunk> --ids <ids> --cut 30 --min-ms 60000`). Do not repeat it.

## The rows

`<chunk>:<id>`, in the order to judge them:

heights:228, tooltip:115, tooltip:116, tooltip:114, render:420, view:28, view:157, tooltip:113, view:20, view:97,
heights:671, view:83, tooltip:117, render:260, render:253, render:336, tooltip:407, tooltip:158, heights:296,
heights:217, heights:571, view:24, render:58, view:10, view:164, tooltip:367, view:195, tooltip:129, view:85,
tooltip:122

A row is `{id, file, line, kind, symbol, entry, op, outcome, fixture, reached, equivalent}`. `reached` is how many
fixtures reached the entry. `op` is the forced outcome, as `tools/cm6/mutate.cjs` defines it in its header and helpers
(`__fmC`, `__fmL`, `__fmN`): `T` true and `F` false, the condition still evaluated; `L` the left side as the result, the
right never evaluated; `R` the right side as the result, after the left is evaluated; `S` an early return or throw
skipped; `Z` a loop statement skipped; `N` a `?.` chain `undefined`, the chain not evaluated. Read the helpers before
you judge whether a side effect happens under a mutant.

## What makes a reason hold

Judge the reason against the code it names and the forced side, not against how plausible it reads. Look for the input
it leaves out before you accept it. The reasons that qualify:
- both sides give one result, at lines the reason names;
- the side only does work that no output reads (a cache, a measure that measures the same);
- the difference is JavaScript's alone (`undefined` where `null`, which no reader tells apart: D11 (c));
- the difference stays inside code disposed `DROP`, unless an open question of
  `docs/parity/ferrum-view/questions.md` puts that code's disposition in question;
- the difference needs a client subclass of a class whose kinds are closed in Ferrum: `Decoration`, a class its
  package's `src/index.ts` does not export, or one whose constructor is `private`. A class cm6 exports for clients to
  extend (`WidgetType`, `GutterMarker`) is open;
- the difference needs a value of an internal reached only through `__test` that cm6's own code never gives it (D15).

The domain of an input:
- it counts only if Ferrum's types can express it (D12, `.claude/rules/decisions.md`);
- a method a client overrides (a widget's `estimatedHeight`, `lineBreaks` or `coordsAt`) may answer differently at each
  call, and Ferrum calls it where and as often as cm6 reads it (D14);
- a size, a coordinate, a scale or a scroll offset is an answer a surface gives, any finite number. What the runner's
  Chromium gives, or never gives, is no reason: sizes of 0, scales other than 1, negative coordinates and moves smaller
  than a tolerance cm6 tests are all answers a surface can give. Negative, NaN or infinite *sizes* are Q171's, open;
- a difference only the browser's report of uncaught errors shows (an exception thrown by an event listener) counts
  (D13); `page.errors` in `docs/parity/ferrum-view/oracle/cm6/tooltip/interp.ts` reads that report.

A row's `equivalent` may cite its entry's note in `docs/parity/ferrum-view/raw/<chunk>-skeleton.jsonl`.

## Verdicts

- `ok`: the reason holds. The `note` says what you read or ran, and the inputs you tried or excluded and why.
- `mismatch`: it does not hold. Show it with a program that kills the mutant (below). If you are convinced and find no
  killing program, write `mismatch` with `fixture` null, and the `note` says what you tried.

A killing program is a fixtures file of the chunk, one JSON line per program, whose output is the one plain cm6
gives. Build it as data for the chunk's interpreter (`docs/parity/ferrum-view/oracle/cm6/<chunk>/interp.ts`; its header
documents every op; the chunk's `gen*.ts` files beside it are models) and let the runner write the output:

```ts
// from your tree: npx tsx --tsconfig .harness/view/tsconfig.json <this file>.mts
import {openBrowser} from "@harness/browser"
import {encode, fixtureWriter, flushWrites} from "@harness/lib"
const b = await openBrowser({crate: "ferrum-view", chunk: "<chunk>"})
const engine = await b.stamp("linux")
const write = fixtureWriter("<your fixtures file>", true)
const input = encode({engine, case: "<name>", note: "<what it does>", steps: [/* ops */], out: {/* name: {$: "a name a step bound"} */}})
write("trial", [], input, b.run(input), "F0001")
await flushWrites(); await b.close()
```

Then: `python3 tools/spec_mutants.py ferrum-view <chunk> --ids <id> --cut 30 --min-ms 60000 --fixtures <your fixtures file>`.
Only `killed` shows it; `timeout` or `survived` does not. One command of this tool per chunk at a time: two on one chunk
write the same working files. A page probe that mounts a view, without the interpreter:
`npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts <probe.ts> [linux|mac|windows]` (its header).

## Output

**Write only** under the directory your assignment names for output: `outcomes.jsonl`, one line per row, appended as
soon as you settle that row and before you read for the next:
`{"id": 228, "chunk": "heights", "verdict": "ok" | "mismatch", "fixture": "<file, or null>", "tool": "<the line of the tool's output with the outcome, or null>", "note": "<...>"}`,
and beside it `fixtures/` (each killing fixtures file and the script that wrote it). Checkpoint after every few rows.
Nothing else in the tree is changed: no committed row, fixture or generator.

**Final report**: the count of each verdict, the ids of each `mismatch` with its fixture, the three `ok` rows you are
least sure of and why; then the two lines of `CLAUDE.md` "Reporting from a card".
