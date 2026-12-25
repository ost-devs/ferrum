# The trials of `tools/cm6/used_by.cjs`

The trials of steps T1 and T1b (`docs/parity/ferrum-view/plan.md`), run by the orchestrator on 2026-12-18 and
2026-12-19. The lists beside this file are written by `python3 tools/cm6/used_by_trial.py --out tools/cm6/used_by-trial`
(trials 1 and 3), except `unreached-view.jsonl` (section 4, a reading); trial 2 is a reading, recorded here. The
outputs the tool writes for `ferrum-view`, from `mirrors/cm6/view` at 6.44.3, are
`docs/parity/ferrum-view/raw/used_by.jsonl` (the 329 inventory rows' references, `found: false` for none),
`docs/parity/ferrum-view/raw/functions.jsonl` (1214 units in 34 files: 261 with a direct DOM read, 443 reaching one,
3827 skeleton entries, 13 reached from no row) and `docs/parity/ferrum-view/raw/untyped.jsonl` (1054 member reads
through a receiver typed any, in every package); `python3 tools/cm6/unit_facts.py ferrum-view --files <file,...>`
prints a run's part of them.

## 1. used_by against ferrum-state's hand-made list

`used_by.md` (counts), `used_by-diffs.jsonl` (one line per difference, with its class and, for a hand-only entry,
what the checker resolves the name on that line to), `used_by-summaries.jsonl` (the hand entries that summarize, with
the tool's count). The tool read cm6 as it stood when the hand list was last changed (commit 98c254b, 2026-11-09,
`old-cm6-pins.json`): against the current mirrors, `view` (6.43.15 then, 6.44.3 now) and the packages that follow a
branch have moved, and a first comparison against them showed 1357 hand-only entries in other packages, nearly all
line drift. Against the old sources, the tool as it stands at T8a: 2903 entries
the same, 119 hand-only, 547 tool-only, 121 summaries.

What the differences are, from reading them (the classes in `used_by-diffs.jsonl` are given by rule; these notes say
what is behind each):

- **Hand only, another declaration (56).** The hand list tied by name, the checker by type. About 34 are reads of
  `LayerCursor`, `HeapCursor` and `SpanCursor` members, classes that match `RangeCursor`
  (`mirrors/cm6/state/src/rangeset.ts:185`) without `implements` (rows `state.cm6.195` to `.200`), and 5 of their
  `startSide`/`endSide` fields listed under `RangeValue` (`.172`, `.173`); 8 are uses of `RangeSet.update`'s spec
  fields through the destructured locals (`.260` to `.264`); the rest are namesakes the hand list took for the item
  (`ViewState.update` and `InputState.update` at `mirrors/cm6/view/src/editorview.ts:317`, `:321`, `:469` for
  `EditorState.update`; `ResolvedSpec.selection` at `mirrors/cm6/state/src/transaction.ts:351`).
- **Hand only, a property typed by another type (30).** 22 are the `changes` of objects returned from
  `changeByRange` callbacks, whose type is that callback's return, not `TransactionSpec` (row `state.cm6.110`; the one
  at `mirrors/cm6/commands/src/comment.ts:136` and the six `RangeComparator` methods of `DecorationComparator` and
  `WrapperComparator`, `mirrors/cm6/view/src/docview.ts:635` to `:650`, are tied since T1b, tagged `, implementation`); the `define` calls whose spec the hand list cites by the call's line (`.259`).
- **Hand only, not named on the line (26).** A value passing through: `config` handed whole to `EditorState.create`
  (`mirrors/cm6/view/src/editorview.ts:204`), `cmpVal` calling `eq` (`mirrors/cm6/state/src/rangeset.ts:403`), a
  `RangeSet` built and returned (`RangeSetBuilder.finish`), object literals passed to `RangeSet.spans` (row
  `state.cm6.209`); and one implicit call: `+` on a `Text` calls `toString`
  (`mirrors/cm6/commands/src/commands.ts:770`).
- **Hand only, untyped receiver (7).** `(ext as any).extension`, `styles.tabSize` on a CSS declaration typed any,
  `changes` declared `let changes = null` in `mirrors/cm6/collab/src/collab.ts:97`. These are the members the S1
  worker greps (the tool's `untyped` field lists such reads for the package's own units).
- **Tool only (547).** References the checker resolves to the item that the hand list left out (467, of which 227
  are T1b's, tagged `structural` (206) or `implementation` (21) in `used_by-diffs.jsonl` and not read one by one; of the
  other 240: in-class
  `this.doc`, static calls such as `EditorSelection.cursor`, prototype assignments at
  `mirrors/cm6/state/src/rangeset.ts:34`; 30 read at random, all real), 44 references inside a type, and 36 names of
  an override or an implementation (`TextLeaf.replace` for `Text.replace`), marked `, declaration` by the tool.
- **Summaries (121).** Compared by count only: 25 differ, 15 of them by 1 to 4 at T1 (the 6 more since T1b, rows `state.cm6.078`, `.079`,
  `.094`, `.219` twice and `.220`, by T1b's structural references); the larger gaps (rows
  `state.cm6.061`, `.110`, `.112`) come from the same classes (literals returned from `changeByRange`,
  references in types the hand count left out).

During the trial the tool was changed where the difference was its own: a static property that aliases a module
value (`static readOnly = readOnly`) now takes that value's references; packages without `src/index.ts` (commands,
search, lint, collab and the languages) are now in the program (before, their imports did not resolve: 856 of
the 922 hand-only entries of other packages in the first comparison against the old sources); an override's or implementation's name is marked `, declaration`.

## 2. Platform reach, read against the source

The tool's `dom` entries for `mirrors/cm6/view/src/docview.ts` (112, in 52 units) are each a DOM or browser read;
`mirrors/cm6/view/src/heightmap.ts` has none, and its source holds no DOM or browser token, so none of its 99 units
reaches the DOM. Five functions read whole: `InputState.keydown` (`input.ts:143`, 25 entries),
`scrollRectIntoView` (`dom.ts:134`, 31), `DOMObserver.readSelectionRange` (`domobserver.ts:205`, 2),
`ViewState.measure` (`viewstate.ts:266`, 17), `tooltipPlugin.readMeasure` (`tooltip.ts:268`, 19): no direct DOM read
missing. The reads through a receiver typed `any` that `dom` cannot name (`input.ts:144`, `:161`, `:171`,
`domobserver.ts:211`, `docview.ts:634`-`635`) made the tool's `untyped` field, which lists them. Not caught, by
design at T1, as the header said then: `Date.now()` (declared in lib.es5, not lib.dom; counted since T1b) and calls
through an interface, a table or a callback (`tv.getCoords`, `tooltipSpace`; tables and some interfaces since T1b). Early drafts overreached through a class name used as a value
(`EditorView.baseTheme(...)` counted as the constructor) and through parameter properties; both were fixed.

## 3. The branch skeleton of @codemirror/state against its behaviors

`skeleton.md` (counts), `skeleton-unnamed.jsonl`, `behaviors-unjoined.jsonl`. As the tool stands after T1b: of 345
units reached from a row not disposed DROP, 1028 skeleton entries: 27 named by no behavior (`skeleton-unnamed.jsonl`:
`surrogateLow`/`High`, `Configuration.resolve`, cursor `forward` loops, three parameter defaults), 587 named by a
cited line or a range of at most 3 lines, 182 only by a range of more than 10 lines (a behavior citing a whole
function names every branch in it, so the join measures what the behaviors cite, not that each branch has a behavior
of its own). Of 968 behaviors, 147 name no entry: 136 cite lines of units where no branch falls, 7 only lines outside
any unit (a declaration, a type), 3 only units no row reaches (the iterator protocol, `ChangeDesc.toString`), 1 no
line of the package. The join sees both defects made on purpose (`skeleton.md`).

The join first showed a defect of the tool: units reached only through an abstract or interface member
(`TextLeaf.replace` through `Text.replace`, `LineCursor.next` through `TextIterator.next`) counted as reached from no
row. A call now reaches every override and implementation, and a row's start includes its overloads and what
implements it: on `view`, units reached from no row fell from 311 to 224 and units reaching the DOM rose from 424 to
428.

## 4. T1b: the calls T1 missed

The plan's row T1b adds four kinds of call to `calls` and so to `reached_from` (the header of `used_by.cjs` lists
them): units written inside code outside functions (a top-level initializer, and also a class property's, where
`TileCache`'s `buckets.map(() => [])` sits), functions in a top-level object read by a computed key (`handlers[type]`),
overrides of another package's member (`MarkDecoration.range` for `RangeValue.range`), and the members of a class
whose instance is passed where an interface it matches without `implements` is expected (`NodeBuilder` to
`RangeSet.spans`, `DecorationComparator` to `RangeSet.compare`). With `Date` in `Date.now()` and `new Date` counted as a
platform read (8 more `view` units with a direct read; `Transaction`'s time annotation in `state`), `view` goes from
224 units reached from no row to 14 (E225 expected at most 50), and from 428 units reaching the DOM to 441; the median
count of rows reaching a unit rose from 25 to 31. `unreached-view.jsonl` classifies the 14 by reading: 5 calls the
checker cannot see (`PluginValue` methods of `LayerView` and `HoverPlugin`, instances returned from
`ViewPlugin.define`'s callback), 4 code nothing calls by grep (`clearAttributes`, `DOMPos.before`, `DOMPos.after`,
`HoverPlugin.tooltip`), 2 only cm6's tests call (`__test`), 2 implicit `toString`, 1 module-load loop counter. In
`state`, 6 stay unreached: the `extension` getters an `Extension` matches without `implements` (a property read, not a
call with an argument), `[Symbol.iterator]`, an implicit `toString`.

The printer, read against `raw/functions.jsonl` for `heightmap.ts`: its 99 unit headers match the units' symbol,
lines and row counts, its 218 branches the units' skeleton, and `NodeBuilder.point`'s branches
(`mirrors/cm6/view/src/heightmap.ts:643`) match the source line by line.
