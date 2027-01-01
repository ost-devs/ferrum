# Specification stage

Turns one cm6 package into the specification of its Ferrum crate: what the crate must do, item by item and behavior by behavior, as runs of cm6 that anyone can repeat, the cm6 tests to port, the questions Ferrum must answer, and the crate's design, which the consultant derives from those facts. It is the implementer's work list and the reference of the conformance stage. Roles and decisions: `docs/workflow/README.md`. Tools: `tools/README.md`.

This brief holds what is true of every crate. How one crate goes through the stage (its chunks, which decisions precede which step, what needs a browser or a grammar, effort and budget per step, the pilot chunk) is the section "Specification" of `docs/parity/<crate>/plan.md`, written by the consultant at S0 (`README.md` §1).

---

## 1. Inputs

- The cm6 package at its latest release and the harness built from it, both set up in S0 (§9) as `docs/workflow/README.md` §1 "The cm6 reference" requires.
- The scope from `docs/foundation/ferrum-foundation.md` §4.2: what the crate owns.
- The crates below it: their approved specification (`docs/parity/<crate>/`) and their conformance report.
- The decisions in force: `.claude/rules/decisions.md` and `.claude/rules/rust-naming-decisions.md`.

## 2. Ground rules

1. **cm6's code is the specification.** Read the whole function and every helper it calls before stating a behavior. When a README or doc comment disagrees with the code, the code wins.
2. **Purpose filter** (`ferrum-foundation.md` §2). A disposition says what the item does for a native editor, with a reason specific to that item. Nothing is kept only because cm6 has it. Nothing is dropped only because cm6 implements it with the DOM: native-relevant behavior becomes a contract or a surface job.
3. **Decision-neutral where a decision is open.** The rows state what cm6 does and which questions Ferrum must answer, never Ferrum's answers; Rust shapes appear only in the consultant's design (§7). A decision already in force (`.claude/rules/decisions.md`) is applied: the card lists it, and no row asks it again.
4. **Facts with evidence.** Every row cites cm6 `file:line` with the symbol. What was deduced and not read or run is marked as deduction.
5. **Facts and questions, never proposals.** The consultant derives the dispositions, the design and every answer from the facts the stage gathers (`README.md` §3; questions in the shape of `CLAUDE.md` "Raising a question").
6. **Complete or explicit.**
   - Declare the totals first; every table then has exactly that many rows.
   - One item per row; no "etc." or "same as above".
   - Each worker saves after each item and keeps `done`/`remaining` per chunk.
   - An unlisted gap counts as a falsified result.

## 3. Inventory and dispositions

**Inventory.** `tools/cm6/inventory.cjs` writes one row per:
- top-level export reachable from `src/index.ts`;
- public instance or static member;
- enum member;
- field of a non-exported object type that an exported function takes as a parameter.

`@internal` and private members are read as helpers but get no row. Compare the rows with the package README's symbol list and report every discrepancy.

**Dispositions.** One per row and one per source file:

| Disposition | Meaning | The reason must say |
|---|---|---|
| `CORE` | Platform-independent logic; this crate reproduces it exactly | what the item does that a native editor needs |
| `CONTRACT` | The logic belongs here but asks something cm6 gets from the DOM or Lezer | the question asked and what the logic does with the answer |
| `SURFACE` | Drawing, measuring or OS integration belongs to a surface crate | which model, facet or effect this crate still owns |
| `ELSEWHERE: <crate>` | Belongs to another Ferrum crate | which and why |
| `DROP` | Exists only because of cm6's stack: the DOM, CSS, browsers, the JavaScript runtime (UTF-16 strings, module loading) or the TypeScript type system (`ferrum-foundation.md` §2) | the item-specific reason, and whether a surface needs a native equivalent |

A phone is a consumer (`ferrum-foundation.md` §4.4). "Only on Android" or "only on iOS" is not a reason: a row whose code serves a phone names what it does for the person editing there and who does it in Ferrum (this crate, or the surface with what the core gives it), and `DROP` rests on the browser having made the need.

There is no "later" disposition (D10, `ferrum-foundation.md` §6): every item of the package gets one of the dispositions above, and every item in scope is specified. Every item not ported is listed in every verdict (`README.md` §4).

## 4. Deliverables and schemas

All in `docs/parity/<crate>/`. The JSON Lines files under `raw/` and `fixtures/` are the only copy of each fact. No rendered view of them is committed: `tools/render.py` and `tools/spec_synth.py` print a table when someone needs to read one.

```
plan.md                    how this crate goes through each stage (consultant; README.md §1)
design.md                  the crate's Rust design (consultant, at S5; §7)
questions.md               open questions for the consultant (README.md §3)
cards/<role>.md            cards, written by the orchestrator from plan.md
raw/inventory.jsonl        §3: every item with its facts, disposition and reason
raw/files.jsonl            the same facts and disposition per source file
raw/functions.jsonl, raw/used_by.jsonl, raw/untyped.jsonl
                           S1: what the TypeScript checker gives (tools/cm6/used_by.cjs, whose header holds their fields): each unit of the package with its branches, calls and platform reads; each reference to a row; each read through `any`
raw/units.jsonl            S1, where a file is kept in part: per unit what it does, computes and asks (its facts), its disposition and reason (the consultant)
raw/behaviors.jsonl        §5
raw/<chunk>-skeleton.jsonl the branches of a chunk's units that choose no observable result of their own, each with why (the run that writes the behaviors; `tools/chunk_checks.py`)
raw/<chunk>-blind.jsonl    §8 item 2: what the lister found without seeing the rows
raw/<chunk>-mutants.jsonl  §8 item 6: each mutant of the chunk's code, its outcome, and a survivor's `equivalent` (`tools/spec_mutants.py`)
raw/tests.jsonl            §6: the package's own test cases
raw/throws.jsonl           §7: every throw cm6 reaches
raw/names.jsonl            §7: names the mechanical conversion may not settle
raw/decisions.jsonl        the consultant's decisions about single items (README.md §3); nobody else writes it
raw/improvements.jsonl     the consultant's register of ways to be better than cm6 (README.md §1); nobody else writes it
raw/xc.jsonl               capabilities needed from lower crates, and offered to higher ones
raw/contracts.jsonl        for a crate with `CONTRACT` items: per platform question, its item (or none), the units where the code reaches the platform and the calls to code not ported it asks through (`via`, §5 item 9), the logic's use of each answer, the smallest fake (§7)
raw/coverage.jsonl         §8 item 1: lines and branches of cm6 no recorded run reaches (written by the tool)
raw/fixture-ops.jsonl      §8 item 1: per chunk and op, its kinds and the fixtures and behaviors that run it (written by the tool)
raw/replay.jsonl           what the crate's fixture replayer does with each op that is not only `api`, nor a Node chunk's computation (the consultant, at S5); nobody else writes it
raw/positions.jsonl        for each op, each argument or result that is a position, offset or length, and the text it is measured on (S2, with the op)
fixtures/<chunk>.jsonl     golden values produced by cm6
oracle/cm6/<chunk>/        the chunk's interpreter and its generators (no generated data)
oracle/cm6/order.json      the cm6 package and, per chunk, its generators in run order
oracle/<name>/             other runs of cm6 the design rests on, each named by the section that uses it: the patch of what Ferrum does otherwise with the outputs it changes (`oracle/ferrum-page/` of `ferrum-view`), answers a surface gives, probes
verification.md            §8: what was checked, the mismatches, the rates
raw/verify-sample.json     §8 item 3: the sample, its seed and the commit it was drawn at (tools/spec_verify.py draw)
raw/verify-<part>.jsonl    §8 item 3: one outcome row per subject and check, per verifier run
raw/verify-design/         §8 item 7: the sample of the design's units and its outcomes (tools/spec_verify.py design-draw)
```

Schemas (one JSON object per line; `[]` marks arrays):

- `raw/inventory.jsonl`: `id, item, kind, file, line, chunk, does, platform, used_by[], disposition, reason`. S1 writes the facts: `does` (what the item does, from its code), `platform` (what it takes from the DOM, CSS, the browser, Lezer or the TypeScript type system, with `file:line`, or `none`), `used_by` (the cm6 packages and items that call it). The consultant writes `disposition` and `reason`.
- `raw/behaviors.jsonl`: `id, item_id, text, cm6, hazards[], stack[], consumer_values[], cost, fixtures[], golden_note`, and `astral_note` where the text classes of §5 item 3 do not apply (there); and `added` on a row written, or whose text was corrected, after the specification was approved: the stage and the unit that found the case (`implementation change`). Conformance reads every such row (`conformance.md` §3), because neither the completeness reading nor the sample of `specification.md` §8 saw it as it now stands; and `corrected` on a row whose text the fixtures run corrected to what its fixtures show, before approval: `[{was, fixtures[], why}]`, read by §8 item 2 against cm6's code
- `raw/files.jsonl`: `file, chunk, does, platform, used_by[], disposition, reason`
- `raw/throws.jsonl`: `cm6, kind, error, condition, protects, checkable, public_entry, behaviors[], fixtures[], tests[]`; and `positions` on a row whose `error` interpolates a value: which of the interpolated values are positions, offsets or lengths and the text each is measured on in the throwing function's own terms, or `none` (from `ferrum-view` on, written with the row; for `ferrum-state` the four such messages are in `docs/parity/ferrum-state/plan.md` "Positions", rule 10). A fixture output holds these messages, so the replayer converts their numbers like any other position
- `raw/names.jsonl`: `id, item, signature, does, case` (which kind of §7 `names` case it is)
- `raw/tests.jsonl`: `id, file, line, describe, name, generated, scenario, expected, behaviors[], class, class_reason, port_notes`. `behaviors` is the one record of which cm6 test covers which behavior: the behaviors, of any chunk, whose result the case's assertions check: those through which, on the case's input, an asserted value is computed, so that a different result of the behavior would make an assertion fail, at whatever depth (each step of a chain whose end result is asserted, such as the viewport that decides whether `coordsAtPos` has an answer), and not those the case only runs through to build what it checks, on whose result no asserted value depends. `tools/impl_check.py` counts a behavior as tested and `tools/conf_check.py` lists a behavior's ported cases from it, so a link left out makes a behavior show as unchecked and a link too many hides one; a behavior row repeats none of it (M112)
- `fixtures/<chunk>.jsonl`: `id, item_id, behaviors[], input, output, encoding`. Values JSON cannot hold are written in one encoding, applied to inputs and outputs by `tools/cm6/oracle-lib.ts` and by nothing else: a string with a lone surrogate as `{"utf16": [every code unit]}`; `NaN`, `Infinity`, `-Infinity` and `-0` as `{"js_number": "NaN"}` and so on; `undefined` as `{"js_undefined": true}`; a function value as `{"js_function": true}`; a value that differs between runs (the wall clock) as `{"js_unstable": "<what>"}`. `null` then always means `null`, and a string is always that string
- `raw/xc.jsonl`: `capability, cm6, direction (needs|offers), crate, searched, exists`
- `raw/decisions.jsonl` (the consultant writes it): `id` (`<inventory id>.d<n>`, what an annotation cites through its inventory id), `item_id`, `question`, `class` (`reproduce`: cm6's result is kept although it looks unintended; `deviation-a`, `-b`, `-c`: Ferrum differs, in the class of D11 named; `form`: the item's Rust form), `decision` (the binding text), `behaviors[]`, `fixtures[]` (`<chunk>:<id>`: the fixtures in which the row's deviation occurs. A row that states a "Condition for the replayer" leaves out of the comparison only the calls that meet it, and the list is every fixture that holds such a call, computed by running the fixtures on cm6 with the deviation written into it; the fixtures of a row that states none are not compared at all. The replayer leaves out nothing else of its own accord: the crate's `design.md` says what has no counterpart and how that is counted)
- `raw/improvements.jsonl` (the consultant writes it): `id` (`<crate prefix>.imp.<nnn>`, what an annotation cites), `title`, `items[]` (inventory ids), `decisions[]` (the rows of `raw/decisions.jsonl` that keep cm6's result meanwhile), `behaviors[]` (the behaviors an adoption may change; the tool fails on a change outside them), `cm6` (what cm6 does, with `file:line` or fixture ids), `better` (what Ferrum would do, and for whom it is better), `basis` (the evidence that it is better: a named standard, cm6's own documentation or comment, what native platforms do; that a result looks unintended is not evidence), `kind` (`replaces` a behavior of cm6, or `adds` beside it), `status` (`candidate`, `scheduled`, `adopted`, `declined`), `when` (the point at which a candidate is evaluated or a scheduled one is made), `reference` (how the expected values are produced: the patch, the standard's data), `note` (cost, risk, what is not yet known; for `declined`, the reason, which is never fidelity to cm6); and `g8_pairs`, on a row whose Ferrum entry of G8 has no cm6 entry of its name: an object from that Ferrum entry to the cm6 entry that times what its caller waits for in cm6, both of one of the row's items (`conf_check g8` and `tools/bench_report.py` read it; Q225)
- `raw/fixture-ops.jsonl` (the tool writes it): `chunk, op, kinds[], fixtures, behaviors[]`
- `raw/positions.jsonl` (the chunk's `spec-auditor`, with each op it writes, §5 item 3; in `ferrum-state` a `cm6-researcher` at S5, from the interpreters and cm6's code; the worker that changes an op afterwards keeps its rows): `chunk, op, where` (`arg`, `result`, or `callback`: a number cm6 passes to a function the op makes, or that the function reads from what cm6 passes it, which reaches the output through what the function records; the function hands it to `Program.passed(op, value)` of `tools/cm6/program.ts` where it records it, so that the text-classes check sees it; a position such a function returns to cm6 is `arg`; M114), `field`, `text` (the text of the input the number is measured on, or `none` with what the number is measured on instead), `source` (where the input holds that text), `evidence` (the interpreter's header and code by op name, cm6 by `file:line`), `note`. It is what the replayer converts positions through; the crate's plan says what it does where the input holds no text. A row is a fact: a wrong one shows as a fixture that fails for non-ASCII text
- `raw/replay.jsonl` (the consultant writes it): `chunk, op, how` (`run`, `test`, `part`, `identity`, `fake`, `none` or `skip`, as the crate's `design.md` defines them), `parts[]` (what of the op's result has no counterpart in Ferrum), `note`. `tools/spec_check.py` counts the ops of `raw/fixture-ops.jsonl` that have no row and whose kinds are not only `api`, nor only `harness` in a Node chunk (there an op only `harness` is a computation of the program, which the replayer's evaluator runs; in a browser chunk it can set what cm6 reads, a scroll, the focus, the visual viewport, or read what cm6 drew, and the design decides it, M127): an op added after S5 waits for the consultant, and the specification is approved at zero

Ids:
- inventory: `<crate-short>.cm6.<nnn>`, for example `state.cm6.042`;
- behaviors: `<crate-short>.<item>.B<n>`; in a crate whose S2 writes a behaviors file per chunk, a behavior a chunk writes for an item whose inventory `chunk` is another is `<crate-short>.<item>.<chunk>.B<n>`, since two runs of a batch cannot see each other's files (`tools/chunk_checks.py` check 3);
- tests: `<file>#<nn>`;
- fixtures: `F<nnnn>` within their chunk file;
- questions: `Q<n>` within the crate.

Ids are stable once published.

## 5. Behaviors and evidence

For every item in scope (`CORE`, `CONTRACT`, the core-owned part of `SURFACE`, and `ELSEWHERE` pointing here):

1. **Read** the whole cm6 function and every helper it uses, transitively.
2. **Behaviors** `B1…Bn`: one per branch, guard, early return, edge case and side effect. Each gives:
   - the input class;
   - the observable result;
   - cm6 `file:line`.

   Which cm6 tests cover it is written on the tests' rows (§4 `raw/tests.jsonl` `behaviors`, §6).

   A behavior states a result only for the cases a fixture or a probe of the row runs. A claim over a class of inputs or of code (on every call, for any node, that nothing reads a value, that no consumer overrides a member, what a consumer passes) cites what covers the class: the probe cases that run each member the code tells apart (a destroyed view as well as a live one, a nested match as well as a direct child), the search's command and its output, or each branch that builds a consumer's value. A fake's numbers come from the data the page's metrics are built from, cited by file. A case the text states and nothing runs is run, or raised as a question (`ferrum-view`'s measured sample found 6 high mismatches of this kind in 203 behaviors, each made by an S2 run: E270).

   Dimensions to consider (add whatever the code shows):
   - the return value, including "did nothing";
   - the resulting selection: anchor and head, `assoc`, goal column, bidi level, main index, order, merging;
   - generated changes and transaction metadata;
   - the configuration consulted;
   - boundaries: empty document, document start and end, empty line, last line without a break;
   - text semantics: position unit, separators, grapheme clusters, surrogate pairs, CRLF, RTL, tabs, word categories;
   - identity: does any caller compare results with `===`?
   - interaction with other packages.
3. **Golden fixtures** for every behavior that runs headless. A fixture is one cm6 run, written by `fixtureWriter`:
   - never written by hand. The recorded `input` is a program in the one language of `tools/cm6/program.ts` (ops, variables, an `out` template; a bare op is a program of one step): the generator builds it as data and produces the output by running that same value through the chunk's interpreter (`oracle/cm6/<chunk>/interp.ts`: the chunk's ops, their arguments as data, each registered with its kinds and documented at its top; every number that is a position, offset or length and passes between the program and cm6 is marked there, results and callback arguments included, and has its row of `raw/positions.jsonl`, written by the chunk's author with the op: in `ferrum-state` the marks were written without the text and read afterwards, which found 32 numbers unmarked and cost a run of its own, `docs/workflow/learnings.md` W49), so the recorded input is the input used by construction, and the crate's fixture replayer implements one evaluator and each op once. No call is recorded as prose or as a JavaScript expression for a reader (`docs/workflow/learnings.md` W39). Every output is `{"ok": value}` or `{"error": …}`. No expected value is written in the input: every leaf of `out` is a variable, and a value the input holds as data reaches an output only as a `label`, a word that says which step was reached and shows nothing about cm6;
   - an op's kinds say what it observes: `api`, `internal` (an `@internal` or unexported member, or cm6's internal layout), `identity` (JavaScript object identity), `callbacks` (how cm6 calls a function the input supplies), `harness` (no cm6 value). The design decides, per op that is not only `api`, what the replayer does with it;
   - positions in UTF-16 code units, as cm6 produces them, with the text stored so they can be mapped to the unit of D1;
   - **text classes:** a behavior whose result is a position, a length, an offset or a count measured on text, or depends on where lines or grapheme clusters break, gets besides its ASCII fixture one whose text has an astral character before or inside the positions involved and one for each case its result turns on: CRLF, lone CR, U+2028 (with and without `lineSeparator`), a grapheme cluster of several code points. These are the cases where another position unit or text model would give another answer, whatever was decided about them. A behavior whose every position is one no unit or text model moves (each is 0, as in an empty document: the placeholder's, Q154 of `ferrum-view`) gets no fixture shaped to carry an astral character but an `astral_note` saying why; `tools/chunk_checks.py` accepts it only where every position its fixtures return is 0, and the specification's approval reads each one;
   - exceptions are outputs (`capture`): the error's name and message. An output never holds a place in cm6's source (a file and line, a stack): it is what Ferrum is compared with, Ferrum has no value for it, and it changes at every cm6 release that moves a line. Where an uncaught throw came from is kept beside the run by the language and compared with `raw/throws.jsonl` by the tool (§8 item 1);
   - lone surrogates are encoded (`encode`).

   A behavior that needs a DOM is recorded like any other, by running cm6 in headless Chromium through the browser runner (`tools/cm6/browser.ts`, with the properties of `docs/parity/ferrum-view/plan.md` "The browser"); it gets `golden_note` only for what no run of the page can produce (an operating system's input method outside the DevTools protocol, a screen reader, a second window), with that reason, and its expected values are then taken from cm6 test assertions. A state of the page that cm6 reads is not such a thing: a `navigator` field that `browser.ts` turns into a flag (an operating system, a browser), the visual viewport, the window's size are set by the runner, through the DevTools protocol or a script run before cm6 loads, and a branch on them is recorded under that state, which the fixture's input names; a `golden_note` on that ground cites the run that tried to set the state and failed. A behavior whose fixtures reach some of its branches keeps its fixtures and gets a `golden_note` that names, as `` `<file>:<line>` `` in backticks, each branch they do not reach and why no run reaches it (M115); `tools/spec_check.py` takes that note as the coverage site's reason (§8 item 1), so the reason is written once, where the test writer and conformance read the row. A behavior that needs a grammar gets `golden_note` with the reason, and its expected values are taken from cm6 test assertions.
4. **Consumer values.** Grep every mirrored cm6 package that uses the item for the constants and ranges it passes, for example decoration sides ±1e8…±6e8, precedence levels and large positions. Include them in behaviors and fixtures. Values from consumers fall far outside a package's own tests (`docs/workflow/learnings.md` W2).
5. **Generators** for every pure item: seeded through `rng` of `tools/cm6/oracle-lib.ts`, which conformance G5 reseeds through `ORACLE_SEED_SALT` (a generator that must port another stream of draws exactly reads that variable itself, so that G5 still draws new cases from it), with a header stating the seed, the case count, and how they cover each entry of this checklist (or why an entry does not apply):
   - empty input, single element, many elements;
   - equal and duplicate elements, including the same object reused;
   - adjacent, overlapping and nested elements; unsorted input;
   - boundaries: 0, document end, end of line, just inside and just outside a range;
   - consumer and extreme values of every numeric parameter;
   - ASCII, BMP non-ASCII, astral characters, CRLF, lone CR, U+2028;
   - one case 100 times the typical size.

   Besides these, each chunk has one **combination generator** (`gen-combo.ts`, named last in the chunk's line of `order.json`), written by a `spec-auditor` run after the chunk's matcher of §8 item 2, when its interpreter holds its ops. A feature it is to draw whose op the interpreter lacks gets the op in the same run when the op is one call of a cm6 public constructor, facet or method (with its kinds, header line and positions rows, every earlier fixture regenerating identical), since a generator without it leaves the feature's pairs uncrossed; an op whose output needs a choice of what to record is a question (`docs/decisions/method.md` "2026-12-30 · The interval review at the combinations rollout's `heights` merge"). It writes about 200 programs. Each program draws with `rng`, independently and at a chance each that its header lists, several of the features the chunk's units read: extensions and facets with the values the chunk's fixtures use, separators and text classes, platforms, selections of one and of several ranges, and decorations. Decorations a program edits under come from a field that maps them through the changes, and a program records them read from that field. The documents are short enough that the drawn features meet at one position. Then come 2 to 6 of the chunk's actions, with a read of their results after each. A draw is conditioned on another only to keep a program valid. A program draws no two inputs that the browser joins by the real time between them (two taps become a double tap), and drops a key the runner reports as leaving the page (M133). An action or read is drawn only where the interpreter's own preconditions hold (a node to size, a call to resolve), and a position only on the document current at that action: one that fails in the interpreter, or at cm6's check of a position on an earlier document, crosses no input of a unit and leaves the replayer one more error to reproduce, while a throw cm6 gives past its entry checks is what the programs are for. The run's report counts the actions and reads recorded as an error of the first two kinds apart from the rest (`ferrum-view`'s `tooltip` recorded 38 in the interpreter, `gutter` 3 on an earlier document). Its fixtures have `item_id` null and `behaviors` empty. The per-item generators cross each input alone. In `ferrum-view` 8 of the 12 high mismatches of two samples were pairs of inputs each crossed alone and never together, and mutating cm6's branches killed every mutant at them (`docs/decisions/method.md` "2026-12-30 · M131"). A pair a sample finds uncrossed is counted in the chunk's combination programs, at the committed seed and at five fresh seeds (`docs/decisions/ferrum-view.md` "2026-12-30 · The combinations pilot review; Q188").
6. **Cost class** as cm6 implements it: O(1), O(log n), local to a line, range or chunk, or linear in the document. Also what cm6 avoids, for example materializing the document as a string.
7. **Hazards** the implementation relies on, with `file:line`. Each listed hazard becomes a check and a conformance gate. Once the crate below has a design, a hazard class its types exclude (a fractional or `NaN` position where positions are integers) is recorded once for the crate, not per behavior:
   - object identity (`===`, `indexOf`, `Map`/`WeakMap` keys) used for equality, deduplication or change detection;
   - lazily cached getters; re-entrant access during a computation;
   - mutation of shared objects; aliasing;
   - exceptions and their messages; `undefined`, `null` and `NaN` results;
   - JS numbers: values outside a narrow Rust integer, negative or fractional values, `Infinity`, `-1` sentinels;
   - integer-keyed iteration order, `Array.sort` stability, `Map` insertion order;
   - UTF-16 string operations, regex `\p{…}`, `Intl.Segmenter`;
   - module-level counters and global state, `Date.now()`;
   - prototype dispatch, `instanceof`, duck typing, union-typed parameters, optional fields with defaults;
   - closures capturing mutable state.
8. **Stack notes.** Record each mechanism in the item that exists because of cm6's stack rather than because of the editor's need. Examples of that stack: one JavaScript thread, garbage collection and object identity, UTF-16 strings, the browser owning layout, CSS, input and accessibility, DOM size limits, bundle size, backward compatibility. Each note gives:
   - the mechanism;
   - the evidence of why it exists: a code comment, a `CHANGELOG.md` entry, a commit message quoted in the source, or the structure of the code;
   - the editor need underneath, if there is one.

   Write `none found` when there is none. These are facts for the consultant, not proposals (`ferrum-foundation.md` §2).
9. **Contract questions** for `CONTRACT` items, and for every place where kept code reaches the platform (a unit that reads it, or calls code not ported that does; where the crate's S1 wrote unit facts, a check joins them, as `tools/chunk_checks.py` check 5 for `ferrum-view`): each keyed by its item, or none when no single item owns it, and by those units:
   - the question in cm6 terms, for example "`moveVertically` asks for the coordinates of the head and for the position at (x, y ± line height)";
   - what the logic does with each answer;
   - the smallest fake that reproduces cm6's tests: fixed-width cells, fixed line height, a hand-built tree.

   A unit whose every reach of the platform is through code not ported, and whose answer or effect no kept code reads (a DOM node created for the browser, a clock read stored only for code not ported), asks nothing: it is named by a row marked `kept: false`, with no item, whose `question` says each reach and why nothing kept reads it, so that the check counts it apart and the design reads it against the code instead of counting it as a question (`docs/decisions/ferrum-view.md` "Q39").

   A row's `units` say where its question reaches the platform, not that every reach of each unit is that question. A unit's own reads lie on branches the skeleton join holds to behaviors; a reach through a call to code not ported has no behavior anywhere, so each such call of a unit (where the crate's S1 wrote unit facts, the pairs check 5 prints) is named in the `via` of a row that names the unit: a row that asks, whose `question` then says what the kept code reads of that call's answer or effect, or a `kept: false` row, when only code not ported reads it; one unit may be named by both kinds (`docs/decisions/ferrum-view.md` "tooltip-q10").

## 6. Tests

**Catalog.** Every `it()` in the package's `test/` directory, `webtest-*` included, one row per generated case. Per case:
- scenario, action and expected result;
- the behaviors it covers, of whichever chunk: those whose result its assertions check (§4). A behavior written after the row is added to the row's `behaviors` by the run that writes the behavior;
- a class:
  - `LOGIC-ONLY`: its asserted values come from the state and the test's actions through logic the crate ports (a view's model and the calls it makes to client code included), and none depends on a layout parameter or asserts DOM structure;
  - `NEEDS LAYOUT`: needs the layout fake; name its parameters;
  - `NEEDS GRAMMAR`: needs a grammar; name it and list which values depend on it;
  - `DOM-ONLY`: asserts DOM structure only. Give the reason and the semantic the case pins down, which may be portable even when the assertion is not.
- port notes: helpers used, values that change under D1 or D2 (computed from the stored text), loops and randomness to reproduce.

A cm6 test that looks wrong (for example a loop that overwrites its own random range) is recorded as found, with a question; it is not corrected in the catalog.

**Helpers.** For every cm6 test helper (for example `mirrors/cm6/commands/test/state.ts` `mkState`: `|` marks a cursor, `<…>` a range), record its exact parsing and assertion rules, so the Ferrum helper can mirror it.

**Behaviors without a cm6 test** are covered by their fixtures: each fixture names the behaviors it shows (`behaviors`), and the crate's replayer reports its results per behavior. No row is written for them in `raw/tests.jsonl`: such a row only repeats the fixture, and the copy goes stale when a later pass adds fixtures (`docs/workflow/learnings.md` W40).

## 7. Synthesis

The orchestrator writes, from the merged rows:

- `raw/contracts.jsonl` for a crate with `CONTRACT` items: per question asked of the platform (its item or none, and the units where the code reaches the platform), what the logic does with each answer, the smallest fake (input to D3, D4 and D8), and the rows marked `kept: false` (§5 item 9) kept apart;
- `raw/xc.jsonl`:
  - every capability this crate needs from a lower crate, checked against the lower crate's specification. A capability missing or different becomes a question in the lower crate's `questions.md`, with a fixture showing what is needed;
  - every capability higher cm6 packages use from this one, for the later stages.
- `questions.md` (`README.md` §3). It gathers:
  - every question the workers raised;
  - every decision the specification depends on (D1–D10 with the items and fixtures that show its consequences);
  - every quirk or apparent bug of cm6 whose reproduction is a choice;
  - every place where a standard, cm6's own documentation, a comment in its code or its `CHANGELOG.md` shows a result of cm6 to be a limitation, stated as a fact with that source. The consultant answers each of these two kinds with a decision row, a row of `raw/improvements.jsonl`, or both: cm6's result is the floor, and whether and when Ferrum goes above it is decided per case (`README.md` §1).

  Each question has the shape of `CLAUDE.md` "Raising a question": no options, no recommendation.
- `raw/names.jsonl`: every inventory row whose name the mechanical conversion of `.claude/rules/rust-crates.md` Architecture 4 may not settle, with what the member does and its signature: a static member; a name that is a std trait method or convention (the names in clippy's `should_implement_trait` table, such as `next`, `from_str`, `default`, `add`, `hash`; and `len`, `is_empty`, `to_string`, `iter`, `into_iter`, `from`, `as_ref`); serialization (`toJSON`, `fromJSON`); a name an entry of `.claude/rules/rust-naming-decisions.md` covers, to check that the entry's category fits it. Facts only: the consultant decides the entries at S5.
- `raw/throws.jsonl`: for each cm6 throw, its condition (`file:line`), what it protects, and whether a caller can check the condition in advance.

Hazards and stack notes stay on their behaviors; `tools/spec_synth.py` groups them per item when the consultant reads them.

The consultant writes at S5 (§9), from those facts, `design.md`: the crate's Rust design. It records decisions, each with its reason and its entry in `docs/decisions/`. A choice in it that changes observable behavior or public API is a deviation: it is recorded in the item's row or in `.claude/rules/decisions.md`, where annotations can cite it, the design points to it, and a first iteration of D1–D10 goes to a draft for the maintainer (`docs/workflow/README.md` §3). It contains:
- **Module map**: one Rust module per cm6 source file in scope, its public items, what stays `pub(crate)`.
- **Core types and invariants**, and how each invariant is kept.
- **The Rust form of each cm6 idiom the crate uses**, with what must hold whatever the form:

  | cm6 idiom | Must hold |
  |---|---|
  | object literal with optional fields | defaults equal to cm6's |
  | union-typed parameter | every union member stays expressible |
  | class hierarchy, `instanceof`, duck typing | open construction must not break invariants |
  | identity (`===`, `Map` keys) | value equality is not identity |
  | lazily cached getter | computed once; re-entrancy as in cm6 |
  | exception | an error contract per precondition |
  | JS `number` | no truncation of the values consumers pass; geometry keeps fractions |
  | callback with early stop | the stop semantics |
  | module-level counter, `Date.now()` | determinism in tests |
  | strings and UTF-16 offsets | positions in the unit of D1; no whole-document `String` |

- **Error contract per precondition**, from `raw/throws.jsonl`: what a Rust caller observes when the precondition fails where cm6 throws, and how a test checks it.
- **Ownership and threading** (D6) and **dependencies** with license.
- **The checks a fixture cannot give**: which behaviors need a written test (identity, hazards, cost) and why, the fakes, the oracle drivers.
- **Obvious decisions**: one line each, `OBVIOUS-<n>: <decision>: <reason>`, for choices with a single reasonable answer.
- **Native opportunities**: where a mechanism the stack notes record exists only because of cm6's stack and another serves a Ferrum goal better: what cm6 does (`file:line`), the mechanism chosen, the goal, the measurement that confirms the benefit, and the behavior impact. With no observable impact, the implementer adopts it with a proof test; an observable impact makes it a deviation or an improvement, recorded as above or in `raw/improvements.jsonl`.

## 8. Verification

Each kind of error is checked by the cheapest means that shows it. The items are numbered by kind, and run in the order of §9 "The order of S4". What a deterministic tool can show is never left to an agent, and what only an independent reading can show is read for every item, not for a sample (`docs/workflow/learnings.md` W33, W35, W41, W42).

1. **Mechanical checks**, run by the orchestrator with one command, `python3 tools/spec_check.py <crate>`, before any agent checks anything and again after every change to the rows. No worker writes its own script for them:
   - totals recounted; no duplicate ids; every id a row cites exists;
   - every in-scope item has behaviors;
   - every behavior has fixtures or a `golden_note`;
   - every generator, re-run in the order `oracle/cm6/order.json` records, reproduces its fixtures byte for byte;
   - every fixture replays: its recorded input, run through its chunk's interpreter while every key read is recorded, gives its recorded output; no key is left unread but the descriptive ones the interpreter names, and none is first read after the op whose input holds it returned; every op has its kinds (`raw/fixture-ops.jsonl`); no `out` references a variable that a `data` step bound, and the labels are listed; every fixture whose run ends in a throw nothing caught was thrown at a line that has a row of `raw/throws.jsonl` (the fixtures a row does not list are counted; `tools/spec_facts.py` writes which fixtures end at which row);
   - **cm6 coverage:** the generators run under V8 coverage; every line and branch of the package's source that no run reached is written to `raw/coverage.jsonl`. Each gets a fixture, or a reason why no input reaches it: in the `golden_note` of the behavior that owns its branch (§5 item 3), else in `verification.md`. A site only a unit disposed `DROP` holds has its reason in that disposition, and the tool counts it (`dropped_sites`, M119);
   - every test case is classified;
   - `tools/check_refs.py` is clean.

   A check the tool lacks is added to the tool, not scripted by a worker (the text classes of §5 item 3 per behavior; the fields the consultant owns, `disposition` and `reason`, unchanged since their decision).
2. **Completeness, every in-scope item.** A fresh `spec-auditor` per chunk, which has not seen the chunk's rows, writes from cm6's source only the list of behaviors of each item: input class, observable result, cm6 `file:line`. A second worker matches that list with `raw/behaviors.jsonl`, or the chunk's own file where S3's join comes after this item. Every entry found on one side only, and every pair that states different results for the same input class, is settled by running cm6, and the rows and fixtures are corrected. This runs once. It is what finds a behavior the first reading missed or stated wrongly, which nothing later shows: the implementation would lack it and conformance would not ask for it. Where a tool gives the package's branch skeleton and item 1 holds every branch of a unit in scope to a behavior that names it, the lister writes only what that check and coverage cannot show (results of code where no branch falls, input classes, calls the tool cannot see), as the crate's plan says (`docs/parity/ferrum-view/plan.md` "S4: what changes for this crate"). Where each chunk has its own files, a run that shows by a run of cm6 a row of another chunk wrong writes none of that chunk's files and nothing about it in its own rows (a hazard restating it goes stale when the row is corrected): it settles its own entries with its fixture and names in its report the row, the fixture or probe case and what it shows. After its merge the orchestrator gives the correction to one `spec-auditor` run with that chunk's write paths, whose section carries the finder's report line as committed output and `**Redoes:**` the step that wrote the row, and which reads again the chunk's rows that state the same claim; the escape is recorded at that run's merge (`docs/decisions/method.md` "2026-12-25 · The seventh interval review of `ferrum-view`'s S4").
3. **Measured sample**, by `verifier`s that wrote no rows (card: Appendix B), drawn by `python3 tools/spec_verify.py <crate> draw --seed <n>`: at least 10% of the in-scope items of each chunk (minimum 20 in all), every row of `raw/contracts.jsonl`, every `DROP` row, and every site a reason table of `verification.md` `## Coverage` names. The items drawn get every check below; a contract row is read for its contract facts, which are the input of D3, D4 and D8 and which no tool reads against cm6: its question against each platform read of the units it names, its logic against the lines that use each answer, its fake against the question, and each `via` entry at the unit's code, with how the unit reaches it (M123). A `DROP` row is read against its premise; a coverage reason against the code and the runner it cites, since a wrong "no input reaches" hides a missing behavior. For the items drawn, item 3 checks what items 1 and 2 cannot show: the facts a disposition rests on (`used_by`, `platform`), test classifications, stack notes, consumer values with their citations, a reason text repeated across rows against every row that carries it, three fixtures per item run with the verifier's own calls to cm6, not through the chunk's generator or interpreter (item 1 already reproduces those), and, for every behavior of a sampled item, each case its text states a result for (a "never", an "always", "in one set or in two", "therefore") against the fixtures and probe cases it cites: a case none of them crosses, not marked as a deduction (§2 rule 4), is run, and a wrong result is a high mismatch, an unmarked right one low (`ferrum-view`'s `view.getIsolatedRanges.extension.B3` stated as a fact for every pair of marks what its cases showed for touching ones, and its matcher took the dimension as already stated). Each mismatch is recorded with its severity:
   - **high**: Ferrum would behave differently or lack a behavior, or a decision would rest on a false fact (a missing or wrong behavior, a wrong value, a false fact under a disposition or a question);
   - **low**: everything else (wording, a citation's line, a note, a link).

   Each run writes one outcome row per subject and check to `raw/verify-<part>.jsonl` (the row: `tools/spec_verify.py`), a file of its own, so that runs at once share no file, and passes `python3 tools/spec_verify.py <crate> check --chunk <c>` for its chunks before it reports: a subject drawn without its row fails it.
4. **Fixes.** Every mismatch is fixed as a class: the fixer states the condition a correct row meets, tests it on every row with a script (never on one example per group), and fixes every row that fails it; the script and its count go in `verification.md`. A mismatch with no condition a script can test is fixed where it was found, and a worker re-reads the rows that share its cause.
5. **End of the step.** The sample is a measurement, not a loop: it is not repeated until it comes back clean. `verification.md` states, per severity, the mismatches found, the items sampled and the rate, as `tools/spec_verify.py check` prints them from the outcome rows. A second sample with a new seed is drawn only when the first found a high mismatch that item 2 should have caught, after that gap in item 2 is closed for every item. The consultant reads the rates when it approves the specification (§9 S5) and may ask for a sweep of one class; low mismatches never start another sample. (In `ferrum-state`, six samples drawn until clean cost about 7.66 million tokens against 1.7 million for S2, read at most 168 of 261 items, and still found high mismatches in the fourth and sixth: W33, W42.)
6. **Mutants of cm6's code**, where the crate's plan orders them (`tools/spec_mutants.py`; `ferrum-view`'s T8 is the first). A surviving mutant gets a case that kills it or an `equivalent`, the reason both sides give one result. An `equivalent` that is an argument names the situation it assumes, and cites a run of the mutant in each of these that lies outside it, or says why the entry is not reached there: after a reconfigure, after the whole state is replaced, after the object is destroyed, with a second instance or source of the same extension, with several selection ranges, on a value changed since the last measure. The false arguments traced in `ferrum-view` had each left one of them out. A reader's `ok` on an `equivalent` is not evidence that it holds: once the rows are written, `python3 tools/spec_mutants.py <crate> all --standing --salts <n>,…` runs them on fresh programs, and each kill becomes a case (`docs/decisions/method.md` "2026-12-30 · The interval review before S5 call 8", point 13). The mutants run after the combination programs (§5 item 5) have merged, so that no survivor goes to an agent that a program already ordered would kill. The drawn kind of item 3 waits for the survivors' last merge, so that one sample reads the rows as they stay: `ferrum-view` drew one before and one after, and the two with their fixes took a tenth of the stage. A `survived` row says what its run gave on the fixtures of that day: a fixture added later that kills the mutant pins the line, and the row is not run again for it (`docs/decisions/method.md` "2027-01-01 · The end-of-stage review of `ferrum-view`'s specification, part (a)", M136).
7. **The design's facts.** S5 writes the design after item 3's sample, and a statement in it of what cm6 or a browser does, which no fixture records, is read by nobody else before code is written from it. So once the replay rows are decided and before the approval, a `verifier` checks a drawn sample of the units of `design.md` and `raw/decisions.jsonl` (`python3 tools/spec_verify.py <crate> design-draw`, `design-check`): each statement against the source or a run, on every kind of case it covers. An order to the core or a surface that holds under a condition or for a class is read with it: which kinds of case it can meet, and whether one is left without an answer. The approval reads the rates (`docs/decisions/method.md` "2026-12-31 · The interval review before S5 call 15", point 2: 4 of about 14 such statements of `ferrum-view` that a run was later ordered on were wrong or wider than their evidence). With two units or more that hold a high mismatch, the design is read whole, by sets of sections (`design-draw --sections … --set …`), each before the first step of the implementation that writes code from it. A statement a replayed fixture shows is marked `shown` with the fixture, and gets no probe: its replay is its proof, and the reader's work goes to what no fixture shows, the orders of Ferrum's own above all (`docs/decisions/method.md` "2026-12-31 · The interval review at the approval of `ferrum-view`'s specification").

## 9. Steps

| Step | Who | Work | Ends with (committed) |
|---|---|---|---|
| S0 Setup | orchestrator | Pin the package and the core packages it reads for consumer values at their latest release (`npm view @codemirror/<package> version`, then `/mirrors pin cm6/<package> @<version>`), re-resolve the dependency pins (`.claude/rules/mirrors.md` "Dependency pins"), and queue a release delta for every conforming crate whose package moved (`docs/workflow/README.md` §1 "The cm6 reference"). Commit `mirrors/mirrors.json`. Check the mirrors (`/mirrors check`) and build the harness (`tools/cm6/setup_harness.py`) with the patches of every `adopted` improvement of the conforming crates below loaded and listed in its `harness.json` (`README.md` §1 "When an improvement is made"). Run the inventory and test tools; expand generated test cases from the list of cases cm6's runner registers, never by a script of the session (M104; its row in `tools/README.md` names the lister and the check). Declare the totals. List the scope: source files, test files, consumer packages. Split into chunks of about 40–80 inventory rows or up to 1,000 source lines. Write `docs/progress/<crate>.md`. The consultant then writes the "Specification" section of `plan.md` from the package as the tools show it (rows per file, tests, what needs a browser or a grammar, the decisions in force and the open ones this crate must take, the ledger of the crates before), and the orchestrator writes the cards from it | raw rows, plan, cards, progress |
| S1 Facts | orchestrator. For a package too large to read in one context, `spec-auditor`s per group of files | The facts of every row (`does`, `platform`, `used_by`, §4) and of every source file, no disposition. `used_by` starts from one reference list per package that a shared tool in `tools/cm6/` produces with the TypeScript checker over `mirrors/cm6/*/src` (written before the first S1 that lacks it); the worker cross-checks it with grep and judges each reference, rather than writing its own search. The checker does not report a read through an untyped receiver (`(x as any).member`, a value typed `any`), so the grep covers each member name on such receivers, and an empty `used_by` says it did (in `ferrum-state` a `DROP` rested on an empty `used_by` that missed such a read: `docs/parity/ferrum-state/verification.md` "Seed 4101" V1). Entries of `docs/parity/<crate>/early-decisions.md`, if it exists, are written into their rows as decided and the file is deleted | facts in `raw/inventory.jsonl` |
| S1 Dispositions | `consultant` | Derives a disposition and an item-specific reason for every row and every file from the facts and cm6's code; verifies the premise of every `DROP` against cm6 | dispositions in the rows, their entry in `docs/decisions/` |
| S2 Chunks | `spec-auditor`, one per chunk, at most 4 at a time | §5, §6 for the chunk's items and test cases | rows, fixtures and probes per chunk; tokens per chunk in progress |
| S3 Synthesis | orchestrator | §7; `tools/check_refs.py`. A crate whose S2 writes a file per chunk (`raw/<chunk>-behaviors.jsonl` and the like) joins them, and writes the deliverables of §7, after S4's item 2 and before its item 3: item 2's checks read, and its workers write, a chunk's own files, several chunks at once, and change the rows a join taken before them would hold (`docs/parity/ferrum-view/plan.md`, the join) | the remaining deliverables |
| S4 Verification | orchestrator (items 1 and 6's runs), `spec-auditor`s (item 2 in fresh contexts, the combination generators, the survivors, the fixes), `verifier`s (item 3) | §8, in the order below | `verification.md`, with the rates per severity |
| S5 Decision | `consultant`; before the approval, a `verifier` on the sample of the design (§8 item 7) | Decides `questions.md`; decides an entry of `.claude/rules/rust-naming-decisions.md` for every case in `raw/names.jsonl` that no entry settles; writes the crate's design (`design.md`, §7) and the "Implementation" section of `plan.md` (`docs/workflow/implementation.md` §3); takes the decisions D1–D10 whose evidence this specification provides; reads, once the design is written, each unit disposed `DROP` that it or a decision names (`python3 tools/spec_facts.py <crate> --dropped`), since such a unit has no behavior, test or mutant whatever the design asks of it; reads the rates of item 3's sample and of the design's; approves the specification. Drafts for the maintainer per `README.md` §3 | decisions in their places with their entries in `docs/decisions/`; the questions file emptied of decided entries |
| S6 Review | the `consultant` and three `coherence-reviewer` runs, called by the orchestrator | the end-of-stage review of `README.md` §7 item 2, in its three parts: (a) the method (open method questions decided, expectations settled from the ledger), (b) the coherence sweep, (c) the consultant on its findings. The orchestrator writes the stage report for the maintainer (`README.md` §6) and points progress at the implementation stage | decisions, report, progress |

**The order of S4.** (1) item 1, run again after every merge; (2) item 2, per chunk, the matcher after its lister; (3) the combination generators of §5 item 5, per chunk after its matcher; (4) S3's join, then item 3's contract rows, `DROP` rows and coverage reasons, which no mutant reads, with their fixes (item 4); (5) item 6, where the plan orders it: the mutants, then the survivors; (6) item 3's drawn items, with their fixes; (7) item 7, once S5 has written the design. No crate has run (3) to (6) in this order yet: `ferrum-view` drew its first sample before the mutants and wrote its combinations last, and what that cost is why it changed (`docs/decisions/method.md` "2027-01-01 · The end-of-stage review of `ferrum-view`'s specification, part (a)", points 2 and 3).

S2 starts only after the S1 dispositions, because chunks cover only the items in scope. The first chunk of S2 is the pilot of the plan.

## 10. Cost and orchestration

Quality comes first. The steps that produce evidence are never shortened to save tokens:
- reading every helper;
- one behavior per branch;
- running cm6 for fixtures;
- the shape checklist;
- verification.

A step is changed when another way gives the same or better evidence for less work, with the measurement that shows it (`docs/workflow/README.md` §7).

Cost is cut by not repeating work:
- one harness for everyone;
- one card per role and crate;
- each fact written once (a row cites a fixture id instead of repeating its input and output);
- deterministic work is a tool in `tools/`, run by the orchestrator, never a script each worker rewrites;
- tools print counts and write results to files;
- the orchestrator reads JSONL and reports, not the sources a worker owns;
- chunk size follows the measured tokens per chunk;
- workers append each finished item and keep `raw/<chunk>.progress` with `done`/`remaining`, so an interrupted worker resumes (the file is removed when the chunk is merged);
- a reason shared by several rows is one group entry, true for every member;
- final reports are short: counts, unfinished ids, the five most important findings with ids.

## 11. Do not

- write Ferrum code or tests;
- hand-write golden values;
- skip a source or test file because it is large or a `webtest`;
- port DOM machinery into the specification because cm6 has it, or drop native-relevant behavior because cm6 implements it with the DOM;
- propose an answer to a question, or decide one;
- invent a reason: a difference without a verifiable reason is a question.

---

## Appendix A. Card template: `spec-auditor`

The orchestrator fills in the brackets and writes `docs/parity/<crate>/cards/spec-auditor.md`. It holds what a spec-auditor needs to do its chunk without opening this brief, and nothing it cannot act on (`docs/workflow/README.md` §5 "Context"); it adds to the agent's definition and never relaxes the rules.

```
# spec-auditor card: [crate] ([cm6 package] [version], mirror commit [short])

Run probes: npx tsx --tsconfig .harness/[package]/tsconfig.json <file>.ts
Import cm6 as "@codemirror/[name]", helpers as "@harness/lib" (rng, capture, encode, fixtureWriter).
Consumer packages to grep for values: [mirrors/cm6/... list].
Write only: docs/parity/[crate]/raw/[chunk]-*.jsonl (positions in raw/[chunk]-positions.jsonl, which the join takes to
raw/positions.jsonl; after the join, the chunk's own rows of the joined files), fixtures/[chunk].jsonl,
oracle/cm6/[chunk]/, raw/[chunk].progress.

## For every item you own (docs/workflow/specification.md §5)
[the nine points of §5, condensed: read; behaviors with their fields; fixtures as programs run by the chunk's interpreter,
 with the text classes; consumer values; generators with the checklist; cost; hazards (list); stack notes; contract questions]

## For every test case you own (§6)
[scenario, action, expected, behaviors, class with reason, port notes; helper specifications; no row for a
 behavior that only fixtures cover]

## Schemas (§4)
[paste the schemas of the files this worker writes; for each field, one line: who reads it and what a wrong
 or missing value causes later (a missing behavior is missing from Ferrum; a missing text class leaves a conversion
 untested; a stack note is the evidence of a design decision)]

## Decisions in force that bear on your rows
[each decision id with its one-line text, from .claude/rules/decisions.md and the crate's rows; "none yet" for
 a decision still open, with the question it asks]

## Questions
Write each question you cannot settle from cm6's code into raw/[chunk]-questions.jsonl, in the shape of
CLAUDE.md "Raising a question": {id, item_id, problem, found[], open_because, bears_on[], blocks}.
No options, no recommendation.

## Final report
Counts per file, unfinished ids (or "none"), questions raised, the five most important findings with ids.
```

## Appendix B. Card template: `verifier` (specification)

```
# verifier card: [crate] specification

Seed: [n], drawn at [commit] (raw/verify-sample.json). Your part: [the items drawn of your chunks, or the contract
rows, DROP rows and coverage sites of your chunks].
Checks: docs/workflow/specification.md §8 item 3, for your part's kind. Item 1 already ran (tools/spec_check.py,
result: [counts]); do not repeat it or write scripts for it.
Run a probe with: npx tsx --tsconfig .harness/[package]/tsconfig.json <file>.ts
Write only docs/parity/[crate]/raw/verify-[part].jsonl: one row per subject and check, as the docstring of
tools/spec_verify.py gives it; a mismatch says what the row says, what cm6 shows (file:line, or the run with its
command and output) and its severity (high or low, as §8 item 3 defines them).
Before you report: python3 tools/spec_verify.py [crate] check --chunk <c> for each of your chunks passes.
Final report: what that check prints for your chunks, the five mismatches that matter most with their subjects.
```
