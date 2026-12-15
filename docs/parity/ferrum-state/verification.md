# ferrum-state: verification

S4 of the specification stage (`docs/workflow/specification.md` §8), `@codemirror/state` 6.7.6, mirror commit 651084c. One section per seed. The orchestrator writes each seed's sample; the `verifier` appends its results under it. The orchestrator fixes every mismatch (§8 item 4), and a new seed runs until a sample comes back clean.

## Seed 4101

**Sample** (drawn by the orchestrator, 2026-11-10: Python `random.Random(4101)`; for each chunk in the order `text`, `change`, `facet`, `state`, `rangeset`, `rng.sample` of ⌈10%⌉ of its `CORE` rows in `raw/inventory.jsonl` order; then `rng.sample` of 3 rows of `raw/files.jsonl`):

- In-scope items, 28 of 260:
  - `text` (4 of 39): `state.cm6.217` `findColumn`, `state.cm6.222` `Line.text`, `state.cm6.242` `Text.toString`, `state.cm6.246` `Text^of`.
  - `change` (7 of 62): `state.cm6.064` `EditorSelection.map`, `state.cm6.070` `EditorSelection.toJSON`, `state.cm6.071` `EditorSelection^fromJSON`, `state.cm6.076` `EditorSelection^undirectionalRange`, `state.cm6.082` `SelectionRange.head`, `state.cm6.142` `ChangeSet.iterChanges`, `state.cm6.165` `MapMode.TrackAfter`.
  - `facet` (4 of 35): `state.cm6.035` `StateCommand`, `state.cm6.042` `Facet.from`, `state.cm6.248` `FacetConfig.combine`, `state.cm6.255` `StateFieldSpec.compare`.
  - `state` (8 of 77): `state.cm6.008` `EditorState.field`, `state.cm6.011` `EditorState.changeByRange`, `state.cm6.017` `EditorState^fromJSON`, `state.cm6.027` `EditorState.phrase`, `state.cm6.109` `TransactionSpec`, `state.cm6.121` `Annotation^define`, `state.cm6.125` `StateEffect.value`, `state.cm6.128` `StateEffect^define`.
  - `rangeset` (5 of 47): `state.cm6.177` `Range`, `state.cm6.182` `RangeSet.size`, `state.cm6.183` `RangeSet.update`, `state.cm6.194` `RangeCursor`, `state.cm6.198` `RangeCursor.from`.
- `DROP` rows, all 4: `state.cm6.043` `Facet.tag`, `state.cm6.045` `FacetReader.tag`, `state.cm6.049` `StateField.extension`, `state.cm6.214` `fromCodePoint`.
- `CONTRACT` items: none exist.
- Dispositions: the 28 sampled items and the 4 `DROP` rows, and the source files `mirrors/cm6/state/src/extension.ts`, `mirrors/cm6/state/src/facet.ts`, `mirrors/cm6/state/src/text.ts` (`raw/files.jsonl`).

### Results (verifier, 2026-11-10)

Fresh context; I wrote none of the rows checked. Probes and copies are in `.scratch/s4/` (not versioned): `regen.sh` (all generators), `mech*.py` (mechanical checks), `rerun.ts` and `probe2.ts` (independent re-runs).

#### Item 1: mechanical checks (whole specification)

| Check | Result |
|---|---|
| Totals recounted | `inventory.cjs`: 264 rows, ids, items, kinds, files and lines identical to `raw/inventory.jsonl`; 260 `CORE`, 4 `DROP`. `tests.cjs`: 172 cm6 cases, all present in `raw/tests.jsonl` with the same line and name; the other 562 rows are `derived:` rows. No duplicate id in inventory, behaviors (885), tests (734) or any fixture file. |
| Every in-scope item has behaviors | Yes (260 of 260); no behavior on a `DROP` row. |
| Every behavior has fixtures or a `golden_note` | Yes. Every fixture a behavior cites exists in its chunk's file and lists that behavior back; every behavior a fixture lists cites it back; every behavior without a cm6 test has a `derived:` row; `cm6_tests` and test `behaviors` back-links agree in both directions. |
| Generators reproduce their fixtures | Yes. All 20 scripts run in the given order (`rangeset` fixtures.ts, random.ts; `change` s2-fixtures.ts, s2-generator.ts, gapfill-mapset.ts; `text` the 11 probes and generators in id-range order, then probe-gapfill.ts; `state` s2-run.ts; `facet` s2-fixtures.ts, s2-generator.ts, gapfill-field-require.ts), exit 0. All write into `fixtures/`; afterwards `git diff --stat -- docs/parity/ferrum-state/fixtures` is empty and each file is byte-identical to the committed copy. Nothing to restore. |
| Every test case classified | Yes: 734 of 734 `LOGIC-ONLY` with a `class_reason`; `generated` is false on all rows, and no `it()` in the 7 test files sits in a loop (172 `it(` lines). |
| Repeated reason texts | `inventory.reason`, `files.reason`: none repeated. `class_reason`: 9 texts over 734 rows; each text is confined to one test file or to `derived:` rows, and every cm6 test file of `@codemirror/state` imports only `@codemirror/state` and `ist`, so `LOGIC-ONLY` holds for each row. `inventory.platform`: "toJSON hook" on 070, 090, 144 (each is a `toJSON` method, true); "union of one value or an array" on 112, 113 (both `asArray` fields, true). `golden_note` (3 rows, wall clock): true for each. Repeated `port_notes` "Values that change under D1 or D2: none; every document is ASCII" (test-text#01-#29): true, `test-text.ts` has no non-ASCII character or `\r`. "…none (no positions; the only document text is ASCII "hello")" (test-facet rows): the conclusion holds, but "no positions" is loose for test-facet#10 and #11, which read `doc.length` and set `anchor: 2` (observation O4). |
| `tools/check_refs.py` | `files 0 findings 0`. |
| Rendered views | Every behavior text, inventory and file reason and test scenario of the raw rows appears verbatim in `behaviors.md`, `inventory.md`, `dispositions.md`, `tests.md`; `tests.md` counts 734 rows. |
| Stack field | **132 behaviors, all in chunk `facet`, have `stack: []`**: neither a note nor `none found` (`docs/workflow/specification.md` §5 item 8). See mismatch V6. |

#### Item 2: sample

Re-derived from cm6 source: the 28 items (whole function and helpers), the 4 `DROP` rows, the dispositions of the 32 rows and of `extension.ts`, `facet.ts`, `text.ts`. Fixtures re-run independently (my own calls to `@codemirror/state`, not the generators): 76 distinct fixtures; all match except V7. Items with fewer than three fixtures were re-run on all they have: `StateCommand` (none, `golden_note`), `TransactionSpec` (2), `Annotation^define` (1), `StateEffect^define` (1), `RangeSet.size` (2), `RangeCursor` (1), `RangeCursor.from` (2), `SelectionRange.head` (2), `EditorSelection.toJSON` (2); `StateFieldSpec.compare` 2 of its 3 (F0181, F0069). Test classifications of the sampled behaviors' cm6 tests (test-text, test-change, test-selection, test-facet, test-state, test-rangeset rows linked from them) and derived rows: correct. File dispositions of `extension.ts`, `facet.ts`, `text.ts`: facts and line citations correct (spot-checked 33 citations in `text.ts`). `DROP` rows 043, 045, 214: facts correct (probe: `"tag" in facet` is false; `fromCodePoint` consumers are exactly `closebrackets.ts:69`, `filter.ts:112`, `cursor.ts:79`). Row 049: V1.

Mismatches:

- **V1** `state.cm6.049` `StateField.extension` (`DROP`). Row: `does` "nothing in cm6 reads this getter", `used_by` `[]`, `reason` "the getter is only reached when duplicate copies of @codemirror/state break `instanceof`". cm6: `mirrors/cm6/lsp-client/src/client.ts:264` (`LSPClient` constructor) reads `(ext as any).extension` to tell an `Extension` from an `LSPClientExtension` in `config.extensions` (type `mirrors/cm6/lsp-client/src/client.ts:205`); a `StateField` passed there is recognized only through this getter (probe: `field.extension === field`, truthy). The disposition's factual basis and `used_by` are wrong. Severity: medium (the disposition stands on a false fact; the consultant re-decides).
- **V2** `state.cm6.064` `EditorSelection.map`: missing behavior. A selection with zero ranges (`EditorSelection.fromJSON({ranges: [], main: -1})`, `state.EditorSelection^fromJSON.B3`) mapped through a non-empty change throws `RangeError("A selection needs at least one range")` (`selection.ts:129` → `selection.ts:189`; re-run). The same fact contradicts `hazards.md` row `selection.ts:189`, "Other paths cannot produce an empty list (… deduction)". Severity: low.
- **V3** `state.cm6.017` `EditorState^fromJSON`: missing behavior. The JSON field initializers are placed before `config.extensions` (`state.ts:236`), so a `field.init(...)` in `config.extensions` at the same precedence loses to the JSON value (probe: 7, not 99) and wins at higher precedence (`Prec.highest`: 99). Item 3 finding too (bad-start `state.EditorState.fromJSON.B2` "placed before `config.extensions`"). Severity: low.
- **V4** `state.cm6.017` `EditorState^fromJSON`: missing behavior. A field named in `fields` whose spec has no `fromJSON` throws `TypeError("field.spec.fromJSON is not a function")` at creation (`state.ts:229`; re-run). The fact is recorded on `state.StateField^define config StateFieldSpec.fromJSON.B2` and in `hazards.md` (`state.ts:229`) but is not a behavior of the item whose body throws, unlike its counterpart `state.EditorState.toJSON.B4`. Severity: low.
- **V5** `deps` lacks D1 under the rule in force (input or result includes a document position, length or offset): `state.findColumn.B7`, `.B8`, `.B9` (results are offsets: F0470 2, F0485 3, F0490 4; in B8 and B9 the offsets change with the unit, U+0301 being 2 UTF-8 bytes and U+200D 3); `state.EditorSelection.toJSON.B1` (anchors and heads, F0603); `state.EditorSelection^fromJSON.B1` (F0605); `state.EditorSelection^undirectionalRange.B1` (from, to, anchor, head, F0508); `state.ChangeSet.iterChanges.B2` (fromA…toB; F0372 inserts an astral character, toB 4); `state.MapMode.TrackAfter.B1` (mapPos position in and out, F0113); `state.Range.B1` (from, to, F0086); `state.EditorState^fromJSON.B5`, `.B6` (selection positions against the document length, F0139, F0141); `state.EditorState.changeByRange.B4`, `.B5` (positions mapped through changes); `state.Line.text.B2` (from 0, to 3, `lineAt(2)`, F0821); `state.Text^of.B5` (length 5, F1081). Severity: low each (16 rows).
- **V6** `stack` empty on 132 `facet` behaviors (`docs/workflow/specification.md` §5 item 8: a note, or `none found`). In the sample: `state.StateCommand.B2`, `state.Facet.from.B1`-`.B5`, `state.Facet^define config FacetConfig.combine.B1`-`.B4`, `state.StateField^define config StateFieldSpec.compare.B1`-`.B2`. Two of these items have a stack mechanism that their own inventory `platform` names and no note: `Facet.from` (two TypeScript overloads and the `get!` non-null assertion, `facet.ts:106-110`) and `StateFieldSpec.compare` (default `===` identity, `facet.ts:312`); `stack.md` leaves both items out. Severity: medium (a deliverable incomplete for a whole chunk).
- **V7** fixture `rangeset:F0168` (`state.RangeCursor.from.B1`, `state.RangeCursor.goto.B1`-`.B3`): the recorded `op` lists five reads ("read; goto(5); read; goto(1); read; goto(11); read; goto(0); read"), the run does a sixth, `c.next(); rd()` (`oracle/cm6/rangeset/fixtures.ts:457`), and `output.multi` has six entries. The recorded input is not the input used (`docs/workflow/specification.md` §5 item 3). Severity: low.

Observations (not mismatches):

- O1 `deps` marginal under the D1 rule (positions appear only in the input or in passing): `state.EditorSelection.map.B1`, `state.EditorSelection^fromJSON.B2`, `state.EditorState.changeByRange.B1`, `.B3`, `state.RangeSet.update.B1`, `.B3`, `state.RangeCursor.B1`. Other tags: `state.ChangeSet.iterChanges.B2` has no D2 although F0372 inserts `"\r\nC"` (inserted text `["", "C"]`).
- O2 `state.EditorSelection^fromJSON.B3` names negative and fractional `main` but not NaN, which also passes (`typeof NaN == "number"`, `NaN >= length` is false; re-run gives `mainIndex` NaN).
- O3 `state.Facet^define config FacetConfig.combine.B1` says inputs come "in extension order"; they come in precedence order, then extension order (`facet.ts:521-556`; F0004 records `combine f [2,1,3]` with the 2 under `Prec.high`).
- O4 Repeated test-facet `port_notes` "no positions": test-facet#10 and #11 read `doc.length` and set `anchor: 2`; the values do not change under D1 (ASCII).

#### Item 3: earlier state audit (`bad-start`)

Compared the cm6 side of `docs/parity/state/behaviors.md` for the 28 sampled items and the 4 `DROP` rows (the bad-start ids are the same `state.cm6.<nnn>`; 043 and 045 have no section there), and `oracle.md`'s generator families for these items. Every bad-start cm6 behavior has a counterpart here, except:
- bad-start `state.EditorState.fromJSON.B2` (field initializers before `config.extensions`): verified against cm6, reported as V3.
- bad-start `state.StateCommand.B2`, `.B3` (a command may dispatch several transactions, or return true without dispatching): type-level freedoms with no runtime code in `@codemirror/state`; not reported.
- bad-start `state.findColumn.B4` ("column inside a tab → offset before the tab") contradicts `state.findColumn.B3`; cm6 gives `findColumn("a\tb", 2, 4) = 2`, the offset after the tab, so the current row is right.
- bad-start `state.StateField.extension.B2` (repeated inclusion gives one field) is `flatten` deduplication, covered under `Extension`.

#### Counts and verdict

Item 1: 264 inventory rows and 172 cm6 tests recounted; 885 behaviors, 734 test rows, 4066 fixtures in 5 files cross-checked; 20 generators re-run, 0 differences; 9 repeated `class_reason` texts, 3 `platform` texts, 1 `golden_note` text and 2 `port_notes` texts checked against all rows that carry them. Item 2: 28 items, 4 `DROP` rows, 32 row dispositions and 3 file dispositions; 76 fixtures re-run independently. Item 3: 32 sections compared.

Mismatches: V1 (`state.cm6.049`), V2 (`state.cm6.064`, `hazards.md` `selection.ts:189`), V3 and V4 (`state.cm6.017`), V5 (16 `deps` rows), V6 (132 `facet` behaviors with empty `stack`), V7 (`rangeset:F0168`). **Seed 4101 is not clean.**

## Seed 4102

**Sample** (drawn by the orchestrator, 2026-11-10, after the fixes of seed 4101 and the tag passes of M3 and M7: Python `random.Random(4102)`; for each chunk in the order `text`, `change`, `facet`, `state`, `rangeset`, `rng.sample` of ⌈10%⌉ of its `CORE` rows in `raw/inventory.jsonl` order; then `rng.sample` of 3 rows of `raw/files.jsonl`):

- In-scope items, 28 of 261:
  - `text` (4 of 39): `state.cm6.218` `Line`, `state.cm6.241` `Text.iterLines`, `state.cm6.244` `Text.children`, `state.cm6.246` `Text^of`.
  - `change` (7 of 62): `state.cm6.065` `EditorSelection.eq`, `state.cm6.067` `EditorSelection.asSingle`, `state.cm6.077` `SelectionRange`, `state.cm6.078` `SelectionRange.from`, `state.cm6.079` `SelectionRange.to`, `state.cm6.146` `ChangeSet^empty`, `state.cm6.158` `ChangeDesc.touchesRange`.
  - `facet` (4 of 36): `state.cm6.040` `Facet.compute`, `state.cm6.050` `Extension`, `state.cm6.057` `Compartment`, `state.cm6.255` `StateFieldSpec.compare`.
  - `state` (8 of 77): `state.cm6.018` `EditorState^create`, `state.cm6.019` `EditorState^allowMultipleSelections`, `state.cm6.024` `EditorState^readOnly`, `state.cm6.028` `EditorState^languageData`, `state.cm6.030` `EditorState.charCategorizer`, `state.cm6.031` `EditorState.wordAt`, `state.cm6.115` `TransactionSpec.scrollIntoView`, `state.cm6.133` `StateEffectType.of`.
  - `rangeset` (5 of 47): `state.cm6.173` `RangeValue.endSide`, `state.cm6.181` `RangeSet`, `state.cm6.196` `RangeCursor.goto`, `state.cm6.210` `SpanIterator.span`, `state.cm6.261` `RangeSetUpdate.sort`.
- `DROP` rows, all 3: `state.cm6.043` `Facet.tag`, `state.cm6.045` `FacetReader.tag`, `state.cm6.214` `fromCodePoint`.
- `CONTRACT` items: none exist.
- Dispositions: the 28 sampled items and the 3 `DROP` rows, and the source files `mirrors/cm6/state/src/charcategory.ts`, `mirrors/cm6/state/src/config.ts`, `mirrors/cm6/state/src/facet.ts` (`raw/files.jsonl`).
- Also: the fixes of seed 4101's mismatches V1–V7 (`state.cm6.049` is now `CORE`, Q53).

### Results (verifier, 2026-11-10)

Fresh context; I wrote none of the rows checked. Tree at `acad102`. Probes and copies are in `.scratch/s4-4102/` (not versioned): `regen.sh` (all generators), `mech.py` (mechanical checks), `p/*.ts` (independent re-runs, my own calls to `@codemirror/state`), `stale-derived.txt` (the rows of V8).

#### Item 1: mechanical checks (whole specification)

| Check | Result |
|---|---|
| Totals recounted | `inventory.cjs`: 264 rows, ids, items, kinds, files and lines identical to `raw/inventory.jsonl`; 261 `CORE`, 3 `DROP`. `tests.cjs`: 172 cm6 cases, all in `raw/tests.jsonl` with the same file, line and name; the other 573 rows are `derived:` rows. No duplicate id in inventory, behaviors (896), tests (745) or any fixture file (4,588: `text` 1,526, `change` 1,246, `facet` 419, `state` 1,028, `rangeset` 369). |
| Every in-scope item has behaviors | Yes (261 of 261); no behavior on a `DROP` row. |
| Every behavior has fixtures or a `golden_note` | Yes. Every fixture a behavior cites exists in its chunk's file and lists it back, and the reverse; every behavior without a cm6 test has a `derived:` row; `cm6_tests` and test `behaviors` agree both ways. |
| Tag-fixture check | 514 tagged behaviors (D1 231, D2 172, D6 245, D5 2, D8 1). Read literally, the `state` fixtures that record their input as a JS call string (`"lineSeparator.of(\"\\r\\n\")"`) fail the check on 8 behaviors; reading JS escapes in recorded strings, the exceptions are 6: D1 `state.codePointSize.B2`, `.B3`; D2 `state.Text.lineAt.B4`, `state.Text^of.B1`, `state.Text^empty.B1`, `state.ChangeSet^fromJSON.B4`. All 6 are on the list of exceptions checked by hand in `docs/progress/ferrum-state.md`, and each reason holds against cm6: `codePointSize` takes a number, and F0135–F0137 are astral code points (`char.ts:37`); `Text.lineAt.B4`, `Text^of.B1`, `Text^empty.B1` have no text that could hold a separator (`text.ts:154`, `:155`, `:376`); `ChangeSet^fromJSON.B4` takes already-split lines and no `lineSeparator` (`change.ts:370-372`). The other entries of that list now pass by script: `state.codePointAt.B3`, `.B4` (encoded lone surrogates, F0117–F0119), `state.Line.text.B2` (F6091, astral), and `state.ChangeSet^fromJSON.B1`, `.B3`, `state.ChangeSet.invert.B1` (their own separator reason, `change.ts:356-376`, holds too). |
| Generators reproduce their fixtures | Yes. 29 scripts in the order of `docs/progress/ferrum-state.md` "Regenerating" (`rangeset` 3, `change` 6, `text` 12 in `writer.ts` range order then `probe-gapfill.ts`, `s4-tags.ts`; `state` 4; `facet` 4), all exit 0. Afterwards `git diff --stat -- docs/parity/ferrum-state/fixtures` is empty and each file is byte-identical to the committed copy. Nothing to restore. |
| Every test case classified | Yes: 745 of 745 `LOGIC-ONLY` with a `class_reason`; `generated` false on all; every test file imports only `@codemirror/state` and `ist`. |
| Repeated reason texts | `inventory.reason`, `files.reason`: none repeated. `inventory.platform`: the `toJSON` hook text (070, 090, 144) and the one-or-array text (112, 113), true for each. `golden_note`: the wall-clock text on 3 rows (`state.EditorState.update.B1`, `state.Transaction.B2`, `state.Transaction^time.B2`), true (`transaction.ts:187`). `class_reason`: 10 texts over 745 rows, each confined to one test file or to `derived:` rows of one chunk; true. `port_notes`: 34 repeated texts; "ASCII only." (test-change#31–#33) true; "no positions; the only document text is ASCII "hello"" (test-facet#01–#09, #13, #17–#22): no position is read and no value changes under D1 or D2, true. The `derived:` rows' fixture lists ("Other fixtures of this behavior: …", "the other fixtures of the behavior (…)"): **84 rows list fewer fixtures than their behavior cites** (V8); the shared text "Other fixtures of this behavior: none." on 53 `rangeset` rows is true. |
| `tools/check_refs.py` | `docs/parity/ferrum-state`: `files 12 findings 0`; `docs .claude tools --quiet`: `files 44 findings 0`. |
| Rendered views | `tools/spec_synth.py … stack contracts hazards views` regenerated the 6 views with one difference each, the header's Ferrum commit (`9dd2e08` → `acad102`); the content is current. Restored with `git checkout`. |
| Stack field | No behavior has an empty `stack` (V6 fixed). |

#### Item 2: sample

Re-derived from cm6 source: the 28 items (98 behaviors, 57 of them tagged) with their helpers, the 3 `DROP` rows, the dispositions of the 31 rows and of `charcategory.ts`, `config.ts`, `facet.ts` (line citations spot-checked: 23 in `facet.ts`, 10 in `charcategory.ts`; `config.ts` read whole). Fixtures re-run independently: 89, all match (`text` 12, `change` 31, `facet` 11, `state` 23, `rangeset` 12); items with fewer than three fixtures were re-run on all of them (`Line` F0800, `StateEffectType.of` F0807, `EditorState^languageData` F0261–F0262, `RangeCursor.goto` F0168–F0169, `RangeSetUpdate.sort` F0103–F0104), `StateFieldSpec.compare` on F0069 and F0181. Test classifications of the cm6 tests linked from the sampled behaviors (test-text, test-selection, test-facet, test-state, test-rangeset) and their scenarios (#23, #25 of test-text, #15, #22 of test-facet, #08, #13, #27 of test-state, #20, #34 of test-rangeset, test-selection#01 read against the test source): correct. No missing behavior found; the candidates I checked are covered by other items (`EditorState^create` by `EditorStateConfig.doc`, `.selection`, `.extensions`; `TransactionSpec.scrollIntoView` through filters and extenders by `state.Transaction.scrollIntoView.B1`, `state.EditorState^transactionExtender.B4`; unsorted `add` without `sort` by `state.RangeSet.update.B3`, `.B4`; a falsy compartment content by `state.Compartment.reconfigure.B5`; `bidiLevel` and `undirectional` ignored by `eq` by `state.SelectionRange.eq.B1`). `DROP` rows: facts correct (probe: `"tag" in facet` and `"tag" in facet.reader` false, `facet.reader === facet`; `fromCodePoint` consumers are exactly `closebrackets.ts:69`, `filter.ts:112`, `cursor.ts:79`; CHANGELOG 6.3.1 at `mirrors/cm6/state/CHANGELOG.md:119`). File dispositions: facts correct; the harness reports Unicode 17.0 on Node 22.23.4 as `charcategory.ts`'s row says.

Seed 4101 fixes, confirmed: V1 (`state.cm6.049` `CORE`, `used_by` names `mirrors/cm6/lsp-client/src/client.ts:264`, read at `:264`); V2 (`state.EditorSelection.map.B6`; `hazards.md` rows `selection.ts:189`, `:129` corrected); V3, V4 (`state.EditorState^fromJSON.B8`, `.B9`); V5 (all 16 rows re-derived under the M3 tests: D1 kept on `findColumn.B7`–`.B9`, `ChangeSet.iterChanges.B2`, `MapMode.TrackAfter.B1`, `EditorState^fromJSON.B6`, `changeByRange.B4`, `Line.text.B2`, `Text^of.B5`; dropped on rows whose numbers are only carried or ordered, which the new D1 test excludes: `EditorSelection.toJSON.B1`, `^fromJSON.B1`, `^undirectionalRange.B1`, `Range.B1`, `EditorState^fromJSON.B5`, `changeByRange.B5`); V6 (no empty `stack`; `Facet.from` and `StateFieldSpec.compare` have notes and are in `stack.md`); V7 (`rangeset:F0168` `op` records the sixth read, `next(); read`, matching `oracle/cm6/rangeset/fixtures.ts:457`).

Mismatches:

- **V8** `derived:` test rows, `port_notes`: the list of the behavior's other fixtures is incomplete on 84 rows (`text` 59, `state` 22, `rangeset` 3; list in `.scratch/s4-4102/stale-derived.txt`). 51 of them leave out fixtures written by the S4 fix and tag passes, which are the D1/D2 fixtures the tags require (`text` 26, `state` 22, `rangeset` 3); the other 33 `text` rows leave out generator fixtures (F2000–F4999). In the sample: `derived:state.Text^of.B5` says "Other fixtures of the behavior: F1081", the behavior cites also F6085–F6090; `derived:state.EditorState.wordAt.B5` says "the other fixtures of the behavior (F0333)", the behavior cites also F2019, F3016–F3024; `derived:state.EditorState.wordAt.B3`, `.B6` (F2017–F2018, F2020–F2023); `derived:state.RangeValue.endSide.B3` lists F0041–F0043, not F6018–F6020; `derived:state.Text.iterLines.B6`, `.B7` and `derived:state.Line.text.B2` ("none") leave out F6005–F6045 and F6091. The rows were not updated when the passes added fixtures. Severity: low (the behavior's `fixtures` field is complete; a test writer reading the derived row sees only the ASCII cases).
- **V9** `stack` "none found" where the item's own inventory `platform` names a stack mechanism the behavior asserts (the case of V6 for `Facet.from`): `state.ChangeDesc.touchesRange.B3` asserts the string `"cover"` of the return union `boolean | "cover"` (`change.ts:147`; platform: "a JS string literal mixed with booleans"); `state.SpanIterator.span.B2` asserts that `active` is the cursor's live array, mutated later, typed `readonly` only in TypeScript (`rangeset.ts:744`, `:434`; platform: "type-only … live mutable array (aliasing)"); `state.TransactionSpec.scrollIntoView.B1` asserts `!!value` for a value of any type (`transaction.ts:339`; platform: "JS `!!` coercion"). Whole specification, by script: 81 items have a `platform` other than `none` and every behavior "none found"; many of those platforms are TypeScript `readonly` or `private` remarks, not mechanisms, so this count is an upper bound I did not check row by row. Severity: low.
- **V10** `state.Facet.compute.B11` lacks `D6`. Its assertion is a cached value the caller observes: a getter that reads an untracked slot keeps returning its old input ("the input stays stale until a listed dependency fires", `facet.ts:164`), and the `D6` test names "a cached value" (`docs/workflow/specification.md` §5 item 2). Its siblings that keep the old input (`.B6`–`.B9`) carry `D6`. Severity: low.

Observations (not mismatches):

- O5 `state.Facet.compute.B3` carries `D1`, `D2` for the getter's view of the document (F0044: `doc.length` 5, 6, 7 after inserting an astral character, CRLF, U+2028). What the provider itself decides, rerunning on `docChanged` (`facet.ts:164`), turns on neither; the lengths are `Text`'s, and the row's own stack note says "this item adds no UTF-16 handling of its own". Under "apply each test to the behavior's own assertion" the tags look unsupported; the behavior text does state the lengths, so I leave it to the orchestrator. Related to V10: `.B4`, `.B5`, `.B10` assert when the cached input is reused without calling the getter and carry no `D6`; read strictly, the "cached value" wording reaches them too.
- O6 (M8) My reading of the 9 `change` rows tagged `D2` for joining Texts: on `state.ChangeSet^of.B2`, `.B4`, `.B5` and `state.ChangeSpec.B3` the tag holds without M8, since those behaviors split the inserted strings themselves (`change.ts:335`, `insert.split(lineSep || DefaultSplit)` in `ChangeSet.of`). On the other 5 (`state.ChangeDesc.iterChangedRanges.B4`, `state.ChangeSet.iterChanges.B1`, `state.ChangeSet.map.B2`, `.mapDesc.B2`, `.compose.B3`) the joined Texts are ones the behavior reads, "taken as the string cm6 split to build it", and the asserted lines and lengths turn on each insert having been split separately (F7016, F7030: `"a\r"` then `"\nb"` give lines `["a","","b"]`, length 4, not one CRLF); I read the M7 bullet as supporting those tags.
- O7 The tag-fixture check depends on reading JS escapes in the `state` fixtures' recorded call strings (`"\\r\\n"`, `"\\u{1F600}"`); a script that reads them literally reports 8 more exceptions (`state.EditorState.charCategorizer.B3`, `state.EditorStateConfig.doc.B4`, `state.EditorState.doc.B3`, `state.EditorState.toText.B3`, `state.EditorState^lineSeparator.B3`, `.B4`, `state.EditorState.lineBreak.B1`, `state.EditorState.changeByRange.B1`), each of which has such a fixture.
- O8 Seed 4101's `tools/check_refs.py` row ("`files 0 findings 0`") was a run without arguments, which checks no file; the runs above are the real check.

#### Item 3: earlier state audit (`bad-start`)

Compared the cm6 side of `docs/parity/state/behaviors.md` for the 28 sampled items and the 3 `DROP` rows (29 sections; 043 and 045 have none there) and `oracle.md`'s generator families for these items. Every bad-start cm6 behavior has a counterpart here: `Line` length invariant (`state.cm6.223`), `iterLines` `lineBreak` always false (`state.TextIterator.lineBreak.B1`), tree depth after edits (`state.Text.children.B2` → `Text.replace`), `Facet.compute` evaluation order and cycles (`state.Facet.B6`, `.B9`), `Extension` precedence buckets (`Prec`), `RangeValue.endSide` default 0 (`state.RangeValue.B1`), the categorizer's U+0085/U+FEFF (`state.CharCategory.Space.B2` and generator fixtures F3611 ff.). Nothing to report.

#### Counts and verdict

Item 1: 264 inventory rows and 172 cm6 tests recounted; 896 behaviors, 745 test rows, 41 throws, 4,588 fixtures in 5 files cross-checked; 514 tagged behaviors through the tag-fixture check, 6 exceptions checked by hand (and the other 6 listed ones confirmed); 29 generators re-run, 0 differences; repeated texts: 10 `class_reason`, 34 `port_notes`, 2 `platform`, 1 `golden_note`, plus the fixture lists of 269 `derived:` rows. Item 2: 28 items (98 behaviors, tags checked both ways), 3 `DROP` rows, 31 row and 3 file dispositions; 89 fixtures re-run independently, 0 differences; seed 4101's V1–V7 confirmed fixed. Item 3: 29 sections compared.

Mismatches: V8 (84 `derived:` rows), V9 (`state.ChangeDesc.touchesRange.B3`, `state.SpanIterator.span.B2`, `state.TransactionSpec.scrollIntoView.B1`), V10 (`state.Facet.compute.B11`). **Seed 4102 is not clean.**

## Seed 4103

**Sample** (drawn by the orchestrator, 2026-11-10, after the fixes of seed 4102: Python `random.Random(4103)`; for each chunk in the order `text`, `change`, `facet`, `state`, `rangeset`, `rng.sample` of ⌈10%⌉ of its `CORE` rows in `raw/inventory.jsonl` order; then `rng.sample` of 3 rows of `raw/files.jsonl`):

- In-scope items, 28 of 261:
  - `text` (4 of 39): `state.cm6.169` `CharCategory.Other`, `state.cm6.217` `findColumn`, `state.cm6.219` `Line.from`, `state.cm6.238` `Text.eq`.
  - `change` (7 of 62): `state.cm6.079` `SelectionRange.to`, `state.cm6.083` `SelectionRange.empty`, `state.cm6.086` `SelectionRange.bidiLevel`, `state.cm6.088` `SelectionRange.extend`, `state.cm6.136` `ChangeSet`, `state.cm6.143` `ChangeSet.desc`, `state.cm6.154` `ChangeDesc.invertedDesc`.
  - `facet` (4 of 36): `state.cm6.042` `Facet.from`, `state.cm6.058` `Compartment.of`, `state.cm6.250` `FacetConfig.compareInput`, `state.cm6.255` `StateFieldSpec.compare`.
  - `state` (8 of 77): `state.cm6.016` `EditorState.toJSON`, `state.cm6.018` `EditorState^create`, `state.cm6.022` `EditorState^lineSeparator`, `state.cm6.030` `EditorState.charCategorizer`, `state.cm6.094` `Transaction.changes`, `state.cm6.117` `TransactionSpec.sequential`, `state.cm6.123` `AnnotationType.of`, `state.cm6.132` `StateEffectType`.
  - `rangeset` (5 of 47): `state.cm6.179` `Range.to`, `state.cm6.182` `RangeSet.size`, `state.cm6.190` `RangeSet^spans`, `state.cm6.200` `RangeCursor.rank`, `state.cm6.210` `SpanIterator.span`.
- `DROP` rows, all 3: `state.cm6.043` `Facet.tag`, `state.cm6.045` `FacetReader.tag`, `state.cm6.214` `fromCodePoint`.
- `CONTRACT` items: none exist.
- Dispositions: the 28 sampled items and the 3 `DROP` rows, and the source files `mirrors/cm6/state/src/char.ts`, `mirrors/cm6/state/src/facet.ts`, `mirrors/cm6/state/src/transaction.ts` (`raw/files.jsonl`).
- Also: the fixes of seed 4102's mismatches V8–V10.

### Results (verifier, 2026-11-10)

Fresh context; I wrote none of the rows checked. Sample drawn at `46c917f`; during the run the consultant committed `5be7264` (the `reason` of `state.cm6.065` in `raw/inventory.jsonl` and `dispositions.md`, outside the sample). Probes and copies are in `.scratch/s4-4103/` (not versioned): `regen.sh` (all generators), `mech.py` (mechanical checks), `p/*.ts` (independent re-runs, my own calls to `@codemirror/state`), `committed/` (the fixture files as committed).

#### Item 1: mechanical checks (whole specification)

| Check | Result |
|---|---|
| Totals recounted | `inventory.cjs`: 264 rows, ids, items, kinds, files and lines identical to `raw/inventory.jsonl`; 261 `CORE` (`text` 39, `change` 62, `facet` 36, `state` 77, `rangeset` 47), 3 `DROP`. `tests.cjs`: 172 cm6 cases, all in `raw/tests.jsonl` with the same file, line, describe and name; 573 `derived:` rows. No duplicate id in inventory, behaviors (896), tests (745) or any fixture file (4,588: `text` 1,526, `change` 1,246, `facet` 419, `state` 1,028, `rangeset` 369); no duplicate throw site (41). |
| Every in-scope item has behaviors | Yes (261 of 261); none on a `DROP` row. |
| Every behavior has fixtures or a `golden_note` | Yes (6 `golden_note` rows). Every cited fixture exists in its chunk's file and lists the behavior back, and the reverse; every behavior without a cm6 test has a `derived:` row; `cm6_tests` and test `behaviors` agree both ways. |
| Tag-fixture check | 517 tagged behaviors (D1 230, D2 171, D6 249, D5 2, D8 1; the fix step's changes to `state.Facet.compute.B3`, `.B4`, `.B5`, `.B10`, `.B11` account for the difference from 514). Reading JS escapes in the `state` fixtures' recorded call strings, the exceptions are 6: D1 `state.codePointSize.B2`, `.B3`; D2 `state.Text.lineAt.B4`, `state.Text^of.B1`, `state.Text^empty.B1`, `state.ChangeSet^fromJSON.B4` (read literally, 8 more, as O7 of seed 4102 lists). All 6 are on the list checked by hand in `docs/progress/ferrum-state.md`, and each reason holds against cm6: `codePointSize` takes a number and F0135–F0137 are astral code points, F0138–F0142 non-code-point numbers (`char.ts:37`); `Text.lineAt.B4` (empty document), `Text^of.B1` (empty array throws, `text.ts:154`), `Text^empty.B1` (`text.ts:376`) have no text that could hold a separator; `ChangeSet^fromJSON.B4` builds `Text.of(part.slice(1))` from already-split lines with no `lineSeparator` (`change.ts:370-372`). The other listed entries (`state.codePointAt.B3`, `.B4`, `state.Line.text.B2`, `state.ChangeSet^fromJSON.B1`, `.B3`, `state.ChangeSet.invert.B1`) now pass by script. Two tagged behaviors have a `golden_note` and are exempt (`state.ChangeDesc.mapDesc.B9`, `state.EditorState.update.B1`). |
| Generators reproduce their fixtures | Yes. 29 scripts in the order of `docs/progress/ferrum-state.md` "Regenerating", all exit 0. Afterwards `git diff --stat -- docs/parity/ferrum-state/fixtures` is empty and each file is byte-identical to the committed copy. Nothing to restore. |
| Every test case classified | Yes: 745 of 745 `LOGIC-ONLY` with a `class_reason`; `generated` false on all; the 7 test files import only `@codemirror/state` and `ist`. |
| Repeated reason texts | `inventory.reason`, `inventory.does`, `files.*`, `behaviors.text`, `throws.protects`, `throws.condition`: none repeated. `inventory.platform`: the `toJSON` hook text (070, 090, 144; the 8 `JSON.stringify` calls in `mirrors/cm6/*/src` take no state object) and the one-or-array text (112, 113; `transaction.ts:406`), true. `golden_note`: the wall-clock text on 3 rows, true (`transaction.ts:187`). `throws.checkable`: 2 texts on 2 sites each, true. `class_reason`: 10 texts, each confined to one test file or the `derived:` rows of one chunk, true. `port_notes`: 34 repeated texts; the 15 test-text rows "every document is ASCII" checked against the test bodies (only #12 builds characters, `String.fromCharCode` of A–Z), true; the `derived:` fixture lists: every row that lists the behavior's other fixtures now lists all of them (V8 fixed). `stack`: 16 repeated notes over 52 rows, read against each row: true (one citation remark, O11). `hazards`: 21 repeated texts, spot-checked on the sampled rows (`state.CharCategory.Other.B1`–`.B3` Unicode data; true). |
| `tools/check_refs.py` | `docs .claude tools --quiet`: `files 44 findings 0`; `docs/parity/ferrum-state`: `files 12 findings 0`. |
| Rendered views | `tools/spec_synth.py … stack contracts hazards views` regenerated the 6 views; each differs only in the header's Ferrum commit (`fca162f` → `5be7264`), except `inventory.md`, which also gets the new `reason` of `state.cm6.065` from `5be7264` (O12). Restored with `git checkout`. |
| Stack field | No behavior has an empty `stack`. Items with a `platform` other than `none` whose behaviors are all "none found": 14 (81 at seed 4102), each a type-only remark or a mechanism no behavior asserts (`state.cm6.117`, O10). |

#### Item 2: sample

Re-derived from cm6 source: the 28 items (83 behaviors, 36 of them tagged) with their helpers (`column.ts`, `charcategory.ts`, `find-cluster-break` `nextClusterBreak`, `Text.eq` with `scanIdentical`, `selection.ts:1-242`, `change.ts:75-275`, `:390-403`, `:550-565`, `facet.ts:1-200`, `:300-445`, `:486-540`, `state.ts:60-76`, `:195-300`, `:365-376`, `extension.ts:10-25`, `transaction.ts:14-100`, `:300-407`, `rangeset.ts:40-100`, `:245-260`, `:405-441`, `:585-866`), the 3 `DROP` rows, the dispositions of the 31 rows and of `char.ts`, `facet.ts`, `transaction.ts` (their line citations checked: 7 in `char.ts`, 29 in `facet.ts`, 30 in `transaction.ts`). Every `cm6` citation of the 83 behaviors points at the line it names. Consumer facts in the 28 `reason` fields checked by grep (`findColumn` at `view/src/rectangular-selection.ts:26`, `:30`, `view/src/cursor.ts:46`; `invertedDesc` at `commands/src/history.ts:374`, `view/src/docview.ts:621`; `Facet.from` at `view/src/tooltip.ts:857`, `language/src/fold.ts:128`, `autocomplete/src/snippet.ts:140`; `Compartment.of` in `merge/src/mergeview.ts:113`; `RangeSet.size` in `fold.ts:231`, `lint.ts:219`, `merge/src/deco.ts:131`; `RangeCursor.rank` at `view/src/buildtile.ts:199`; `sequential` at `language/src/indent.ts:394`; `Text.eq` at `view/src/editorview.ts:289`, `view/src/domobserver.ts:656`): true. Fixtures re-run independently: 108, all match (`text` 21, `change` 26, `facet` 13, `state` 32, `rangeset` 16); every fixture of the items with three or fewer was re-run (`SelectionRange.to`, `.empty`, `ChangeSet.desc`, `Compartment.of`, `AnnotationType.of`, `StateEffectType`, `Range.to`, `RangeSet.size`, `RangeCursor.rank`, `SpanIterator.span`). Test classifications of the linked cm6 tests (test-charcategory#03, test-text#14–#16, #24–#26, test-selection#01, test-change#29, #34, test-state#02, #04, #07–#10, #13, #20, #21, #25, test-rangeset#01, #03–#07, #35–#43): correct; test-state#07's `ist(…, null)` passing on `undefined` is as the row says. `DROP` rows: facts correct (probe: `"tag" in facet` and in `facet.reader` false, `facet.reader === facet`; `fromCodePoint` of 0xD800, 0x110000, -1, 65.5 gives `[55296]`, `[56320, 56320]`, `[65535]`, `[65]`; consumers exactly `autocomplete/src/closebrackets.ts:69`, `autocomplete/src/filter.ts:112`, `search/src/cursor.ts:79`; CHANGELOG 6.3.1 at `mirrors/cm6/state/CHANGELOG.md:119`). File dispositions: facts correct, including the Unicode 17.0.0 Extend table of `find-cluster-break` (`mirrors/marijn/find-cluster-break/src/index.js:6-15`). No missing behavior found beyond O9 and O10; candidates checked and covered elsewhere: negative and fractional `bidiLevel` (`state.EditorSelection^cursor.B3`, `^range.B3`), `ChangeSet` as a spec (`state.ChangeSpec.B5`), compartment presence and precedence (`state.Compartment.B2`–`.B5`), the `Configuration.resolve` order of `create` (`state.EditorStateConfig.*`).

Seed 4102 fixes, confirmed: V8 (the three sampled rows `derived:state.Text^of.B5`, `derived:state.EditorState.wordAt.B5`, `derived:state.RangeValue.endSide.B3` now list every fixture of their behavior; by script, no `derived:` row that lists other fixtures leaves one out; O13 for rows that list none); V9 (`state.ChangeDesc.touchesRange.B3`, `state.SpanIterator.span.B2`, `state.TransactionSpec.scrollIntoView.B1` carry stack notes that match `change.ts:147`, `rangeset.ts:434`, `:744`, `transaction.ts:339`); V10 (`state.Facet.compute.B11` carries `D6`). The rule-wide extension of V10 and of V9 left one row each (V11, V12).

Mismatches:

- **V11** `state.Facet.from.B3` lacks `D6`. It asserts that the facet input is not recomputed, so the cached input is kept, when the field's `compare` reports no change ("a field whose update returns an equal value under its compare does not trigger the getter"; `facet.ts:110` makes `from` a `compute([field], …)`, `:164`, `:333`). The V10 fix gave `D6` for exactly this assertion to `state.Facet.compute.B5` ("the getter reruns when the dependency's slot reported a change … a field whose `compare` said unequal") and to `.B4`, `.B10`, `.B11`. Re-run: a field with `compare: (a, b) => a.length == b.length` whose `update` returns a copy: getter called once over two states, facet output the same object (`.scratch/s4-4103/p/facet.ts` `fromCompare`; F0069). Same rule, outside the sample: `state.Facet.compute.B3` (a `"doc"` dependency: not rerun "for a selection-only or empty transaction") has no tag while its sibling `.B4` (`"selection"` dependency, same assertion shape) has `D6`. Severity: low.
- **V12** `state.Text.eq.B1` `stack` "none found", while `state.cm6.238`'s `platform` names the mechanism it asserts: "object identity (`==` on Text objects) as a fast path for the whole document (`mirrors/cm6/state/src/text.ts:87`)". B1 is that fast path ("The same object returns true at once", cites `text.ts:87`); its sibling `.B5` carries a stack note for the same mechanism on subtrees (`text.ts:328`). This is the condition of V9, left by its rule-wide fix because the item has one behavior with a note. Severity: low.
- **V13** `fixtures/text.jsonl` F1011 (`state.Text.eq.B5`) records as input `expr` three calls ("d.eq(d.replace(5000, 5001, d.slice(5000, 5001))), d.eq(d.replace(5000, 5001, Text.of([\"y\"]))), d.eq(d.replace(19000, 19001, Text.of([\"y\"])))") and as output four values `[true, false, false, false]`. The generator runs a fourth call, `d.eq(d.replace(0, 1, of(["y"])))` (`docs/parity/ferrum-state/oracle/cm6/text/probe-text.ts:211-212`), that the recorded input omits; `docs/workflow/specification.md` §5 item 3 requires the recorded input to be the input actually used. A replayer reading the input cannot account for the fourth value. Severity: low.

Observations (not mismatches):

- O9 Tags read both ways, kept: `state.ChangeDesc.invertedDesc.B1` `D1` rests on the D1 test's "or that its inputs were built from" (the swapped lengths measure inserted text, F7000), though the behavior only rearranges numbers it receives; `state.Text.eq.B1` and `.B5` carry `D6` for identity comparisons whose result a caller cannot observe (the item's `platform`: "the result does not depend on it"); the D6 test's "a value compared with `===`" supports them literally, "a caller can observe" does not. Left to the orchestrator.
- O10 `state.cm6.117` `TransactionSpec.sequential`: its `platform` names the `!!` coercion (`transaction.ts:348`), and no behavior asserts a non-boolean `sequential` (the case `state.TransactionSpec.scrollIntoView.B1` has for `!!spec.scrollIntoView`). No mirrored consumer passes anything but `true` (`language/src/indent.ts:394`).
- O11 The shared stack note on 6 behaviors ("Types are identified by object identity only …", including the sampled `state.StateEffectType.B1`) cites `transaction.ts:25, :86, :226` as "`==` on type objects"; `:86` and `:226` are such comparisons, `:25` is `Annotation.define` returning `new AnnotationType` (evidence of no id, not a comparison).
- O12 `inventory.md` is stale for `state.cm6.065` since `5be7264` (the consultant updated `raw/inventory.jsonl` and `dispositions.md`, not the rendered inventory). `docs/progress/ferrum-state.md` still gives the tag totals as D1 231, D2 172, D6 245 (514 tagged); they are now D1 230, D2 171, D6 249 (517).
- O13 15 `derived:` rows name only the fixture they replay and none of the tag fixtures their behavior gained in the S4 passes (`change` 7: `derived:state.ChangeDesc.touchesRange.B4`, `.B6`, `derived:state.ChangeSet^of.B2`, `derived:state.ChangeSet.compose.B4`, `derived:state.SelectionRange.map.B6`, `derived:state.EditorSelection.map.B4`, `.B5`; `state` 8: `derived:state.EditorStateConfig.selection.B5`, `derived:state.EditorState^fromJSON.B6`, `derived:state.EditorState.changeByRange.B4`, `derived:state.EditorState.changes.B3`, `derived:state.Transaction.newDoc.B3`, `derived:state.Transaction.newSelection.B2`, `derived:state.TransactionSpec.changes.B2`, `derived:state.EditorState^transactionFilter.B9`). They state nothing false (`docs/workflow/specification.md` §6 asks for one fixture), and the module's fixture replayer runs every fixture (`docs/workflow/implementation.md` §3 step 2); it is the effect V8 named without its false list (M9).
- O14 `RangeSet.spans` splits a span at an empty non-point range: marks `[0,6]` a and `[3,3]` b give `span(0,3,[a],0)`, `span(3,6,[a],1)` (`.scratch/s4-4103/p/rangeset.ts` `emptyMark`). No behavior states it in these words; it follows from `state.RangeSet^spans.B1` ("empty stretches are not reported") and `.B3` (open count), so I do not count it as missing.

#### Item 3: earlier state audit (`bad-start`)

Compared the cm6 side of `docs/parity/state/behaviors.md` for the 28 sampled items and the 3 `DROP` rows (29 sections; 043 and 045 have none there) and `oracle.md`'s generator families for them (C1 text, C2 change, C3 char and categorizer, C6 `size` and `spans`). Every bad-start cm6 behavior has a counterpart here: `Line.from` one position per break (`state.Line.from.B1`); `Text.eq` line count participates (`state.Text.eq.B3`, F1008); `ChangeSet` private constructor and `filter` (inventory `platform`, `state.EditorState^changeFilter.*`); `SelectionRange.to` of an undirectional range (`state.SelectionRange.empty.B1`, F0405); bidi level kept by `map`, dropped by `extend` (`state.SelectionRange.map.*`, `state.SelectionRange.extend.B3`); `findColumn` with `tabSize` 0 (`state.findColumn.B7`); `Compartment.of` presence, duplicates, precedence (`state.Compartment.B2`–`.B5`); `RangeSet.spans` tie order and open counts (`state.RangeSet^spans.B3`, `.B10`); `RangeCursor.rank` -1 (`state.RangeCursor.rank.B2`); the exhaustive categorizer run (generator fixtures F3500–F3619). Nothing to report.

#### Counts and verdict

Item 1: 264 inventory rows and 172 cm6 tests recounted; 896 behaviors, 745 test rows, 41 throws, 4,588 fixtures in 5 files cross-checked; 517 tagged behaviors through the tag-fixture check, 6 exceptions checked by hand (and the other 6 listed entries confirmed passing); 29 generators re-run, 0 differences; repeated texts: 2 `platform`, 1 `golden_note`, 2 `checkable`, 10 `class_reason`, 34 `port_notes`, 16 `stack`, 21 `hazards`, plus the fixture lists of 573 `derived:` rows. Item 2: 28 items (83 behaviors, tags checked both ways, citations checked), 3 `DROP` rows, 31 row and 3 file dispositions; 108 fixtures re-run independently, 0 differences; seed 4102's V8–V10 confirmed fixed. Item 3: 29 sections compared.

Mismatches: V11 (`state.Facet.from.B3`; same rule `state.Facet.compute.B3`), V12 (`state.Text.eq.B1`), V13 (`text:F1011`). **Seed 4103 is not clean.**

## Seed 4104

**Sample** (drawn by the orchestrator, 2026-11-10, after the fixes of seed 4103; not yet run: Python `random.Random(4104)`; for each chunk in the order `text`, `change`, `facet`, `state`, `rangeset`, `rng.sample` of ⌈10%⌉ of its `CORE` rows in `raw/inventory.jsonl` order; then `rng.sample` of 3 rows of `raw/files.jsonl`):

- In-scope items, 28 of 261:
  - `text` (4 of 39): `state.cm6.212` `findClusterBreak`, `state.cm6.217` `findColumn`, `state.cm6.239` `Text.iter`, `state.cm6.244` `Text.children`.
  - `change` (7 of 62): `state.cm6.074` `EditorSelection^cursor`, `state.cm6.140` `ChangeSet.compose`, `state.cm6.145` `ChangeSet^of`, `state.cm6.147` `ChangeSet^fromJSON`, `state.cm6.150` `ChangeDesc.newLength`, `state.cm6.153` `ChangeDesc.iterChangedRanges`, `state.cm6.163` `MapMode.TrackDel`.
  - `facet` (4 of 36): `state.cm6.037` `Facet.reader`, `state.cm6.056` `Prec.lowest`, `state.cm6.248` `FacetConfig.combine`, `state.cm6.256` `StateFieldSpec.provide`.
  - `state` (8 of 77): `state.cm6.007` `EditorState.selection`, `state.cm6.008` `EditorState.field`, `state.cm6.015` `EditorState.facet`, `state.cm6.026` `EditorState^phrases`, `state.cm6.097` `Transaction.scrollIntoView`, `state.cm6.100` `Transaction.state`, `state.cm6.130` `StateEffect^reconfigure`, `state.cm6.259` `StateEffectSpec.map`.
  - `rangeset` (5 of 47): `state.cm6.187` `RangeSet^iter`, `state.cm6.188` `RangeSet^compare`, `state.cm6.199` `RangeCursor.to`, `state.cm6.200` `RangeCursor.rank`, `state.cm6.262` `RangeSetUpdate.filter`.
- `DROP` rows, all 3: `state.cm6.043` `Facet.tag`, `state.cm6.045` `FacetReader.tag`, `state.cm6.214` `fromCodePoint`.
- `CONTRACT` items: none exist.
- Dispositions: the 28 sampled items and the 3 `DROP` rows, and the source files `mirrors/cm6/state/src/state.ts`, `mirrors/cm6/state/src/text.ts`, `mirrors/cm6/state/src/transaction.ts` (`raw/files.jsonl`).
- Also: the fixes of seed 4103's mismatches V11–V13.

### Results (verifier, 2026-11-11)

Fresh context; I wrote none of the rows checked. Run at `53a2b9c`. Probes and copies are in `.scratch/s4-4104/` (not versioned): `regen.sh` (all generators), `mech.py` (mechanical checks), `show.py` (a behavior's rows with the source lines its citations name), `p/*.ts` (independent re-runs, my own calls to `@codemirror/state`), `committed/` (the fixture files as committed).

#### Item 1: mechanical checks (whole specification)

| Check | Result |
|---|---|
| Totals recounted | `inventory.cjs`: 264 rows, ids, items, kinds, files and lines identical to `raw/inventory.jsonl`; 261 `CORE` (`text` 39, `change` 62, `facet` 36, `state` 77, `rangeset` 47), 3 `DROP`. `tests.cjs`: 172 cm6 cases, all in `raw/tests.jsonl` with the same file, line, describe and name; 574 `derived:` rows. No duplicate id in inventory, behaviors (897), tests (746) or any fixture file (4,603: `text` 1,526, `change` 1,246, `facet` 419, `state` 1,043, `rangeset` 369); no duplicate throw site (41). |
| Every in-scope item has behaviors | Yes (261 of 261); none on a `DROP` row. |
| Every behavior has fixtures or a `golden_note` | Yes (6 non-empty `golden_note`). Every cited fixture exists in its chunk's file and lists the behavior back, and the reverse; `cm6_tests` and test `behaviors` agree both ways; every behavior without a cm6 test has a `derived:` row. Every `derived:` row that lists the behavior's other fixtures lists all of them (`derived:state.StateField.B5` by the range "F5184-F5194"). |
| Tag-fixture check | 531 tagged behaviors (D1 230, D2 171, D6 264, D5 2, D8 1), equal to `docs/progress/ferrum-state.md`. Decoding JS escapes in the `state` call strings, 6 exceptions: D1 `state.codePointSize.B2`, `.B3`; D2 `state.Text.lineAt.B4`, `state.Text^of.B1`, `state.Text^empty.B1`, `state.ChangeSet^fromJSON.B4` (read literally: 14). All 6 are on the hand-checked list and each reason holds: F0135–F0142 are numbers (`char.ts:37`); F0913, F1072, F1083 have an empty document or array (`text.ts:154`, `:376`); F0323, F0324 hold already-split lines and `fromJSON` takes no separator (`change.ts:370-372`). The other listed entries pass by script. Tagged behaviors exempt by `golden_note`: `state.ChangeDesc.mapDesc.B9`, `state.StateCommand.B1`, `.B2`, `state.EditorState.update.B1`, `state.Transaction.B2`, `state.Transaction^time.B2`. |
| Generators reproduce their fixtures | Yes. 30 scripts in the assigned order, all exit 0; the three non-terminating `change` inputs ran through `runIsolated` and recorded `{"timeout": 5000}`; no child process left. `git diff --stat -- docs/parity/ferrum-state/fixtures` empty; each file byte-identical to the committed copy. Nothing to restore. |
| Every test case classified | Yes: 746 of 746 `LOGIC-ONLY` with a `class_reason`; `generated` false on all; the 7 test files import only `@codemirror/state` and `ist`. |
| Repeated reason texts | `inventory.does`, `.reason`, `files.*`, `behaviors.text`, `throws.condition`, `.protects`: none repeated. `inventory.platform`: the 2 texts of seed 4103 (070, 090, 144; 112, 113), true. `stack`: 16 notes over 64 rows; only the type-identity note changed since seed 4103; every cited line printed and read against each note: true. `golden_note`: wall-clock text on 3 rows, true (`transaction.ts:187`). `consumer_values`: 7 texts over 17 rows, each cited consumer line read (`language.ts:267`, `isolate.ts:107`, `search.ts:214-217`, `closebrackets.ts:216`, `:258`, `:261`, `client.ts:264`, the five `next()` callers): true. `hazards`: 21 texts over 77 rows, checked on the sampled rows: true except the find-cluster-break table text (V14). `throws.checkable` (2), `throws.error` (5, the cm6 messages), `class_reason` (10), `port_notes` (34): unchanged since seed 4103 apart from the rows of its fixes, true. |
| `tools/check_refs.py` | `docs .claude tools --quiet`: `files 44 findings 0`; `docs/parity/ferrum-state`: `files 12 findings 0`. |
| Rendered views | `tools/spec_synth.py … stack contracts hazards views` changed only the header's Ferrum commit (`d8939e0` → `53a2b9c`) in the 6 views; restored with `git checkout`. |
| Stack field | No behavior has an empty `stack`. Items whose `platform` names a mechanism and whose behaviors are all "none found": 13, each a type-only remark or a mechanism no behavior asserts (checked `state.cm6.018`, `.113`, `.208` against their behaviors). |

#### Item 2: sample

Re-derived from cm6 source: the 28 items (124 behaviors, 85 tagged) with their helpers (`mirrors/marijn/find-cluster-break/src/index.js` whole and `bin/build-extenders.js`, `column.ts`, `text.ts:95-160`, `:160-470`, `selection.ts:1-80`, `:120-215`, `change.ts:1-145`, `:296-430`, `:488-570`, `facet.ts:50-80`, `:100-260`, `:300-350`, `:376-560`, `:560-580`, `state.ts:28-130`, `:194-199`, `:243-254`, `:309-314`, `transaction.ts:14-120`, `:160-240`, `:300-407`, `rangeset.ts:110-130`, `:255-300`, `:360-400`, `:565-760`, `:865-902`), the 3 `DROP` rows, the dispositions of the 31 rows and of `state.ts`, `text.ts`, `transaction.ts` (every line citation in their `does` and `platform` printed and read). Every `cm6` citation of the 124 behaviors points at the line it names (690 cited lines printed by `show.py` and read). Consumer facts in the 28 `reason` and `used_by` fields checked by reading the cited lines (39 sites, e.g. `editorview.ts:296`, `:307`, `lint.ts:1012`, `:1023`, `buildtile.ts:198-200`, `:384`, `gutter.ts:194`, `:286`, `docview.ts:642`, `:655`, `:668`, `heightmap.ts:722`, `history.ts:208`, `:345`, `collab.ts:103`, `:115`, `decoration.ts:333`, `snippet.ts:19`, `matchdecorator.ts:143`, `fold.ts:111`, `:128`, `:152`): true (O17 for one unsupported word). Fixtures re-run independently: 93, all match (`text` 14, `change` 23, `facet` 11, `state` 30, `rangeset` 15); every fixture of the items with three or fewer was re-run (`Prec.lowest`, `ChangeDesc.newLength`, `EditorState^phrases`, `RangeCursor.to`, `RangeCursor.rank`). Test classifications of the 51 linked cm6 tests: correct (21 read against the test file). `DROP` rows: facts correct (probe: `"tag" in facet` and in `facet.reader` false; `fromCodePoint` of 0xD800, 0x110000, -1, 65.5 gives `[55296]`, `[56320, 56320]`, `[65535]`, `[65]`; consumers exactly `closebrackets.ts:69`, `filter.ts:112`, `search/src/cursor.ts:79`; `CHANGELOG.md:119`, `:125`). Tags read both ways on the 124 behaviors: no tag missing or unsupported beyond the borderline readings in O19. Candidates checked and covered elsewhere: cyclic slot reads (`state.Facet.B9`, `state.EditorState.B3`), a second `tr.state` after a throwing update (`state.Facet.B10`; probe: returns the partly built state, a slot read throws the cyclic error), null returned by an effect map (`state.StateEffect.map.B3`), `iter(from)` positioning (`state.RangeSet.iter.B1`), composeSets joining (`state.ChangeDesc.composeDesc.B8`), the `enables` level (`state.Prec.B4`).

Seed 4103 fixes, confirmed: V11 (`state.Facet.from.B3` and `state.Facet.compute.B3` carry `D6`); V12 (`state.Text.eq.B1` carries the identity stack note citing `text.ts:87`; the rule re-run finds 13 items, none with a behavior asserting the named mechanism); V13 (F1011 records the four calls its output answers; the class fix also corrected F0240, but not F0164, V20); O10 (`state.TransactionSpec.sequential.B5` with F4000–F4010, `transaction.ts:348`); O11 (the type-identity note now cites `transaction.ts:25`, `:94` as allocations and `:86`, `:186`, `:226` as comparisons); O12 (views current apart from the header commit; progress tag totals current). O9 was resolved by keeping the tags, with the `state.Text.eq.B1` note stating that the result does not depend on the fast path.

Mismatches:

- **V14** The cluster table of `@marijn/find-cluster-break` is described as Grapheme_Cluster_Break=Extend only, with tag characters absorbed. `state.findClusterBreak.B5` says every following Extend code point is absorbed, "tag characters U+E0020-U+E007F" among them, and its hazard says "Grapheme_Cluster_Break values other than Extend are not used"; `state.findClusterBreak.B9` says "SpacingMark such as U+093F does not join its base (no GB9a)"; `state.cm6.212` `does` and `platform`, `raw/files.jsonl` `char.ts` `platform` and `questions.md` Q42 item (6) ("no SpacingMark or Prepend joining") repeat the Extend-only table. cm6: the table is built from Extend and SpacingMark (minus 31 listed exceptions) for code points below U+30000 only (`mirrors/marijn/find-cluster-break/bin/build-extenders.js:9-16`, `:25-29`); the comment at `src/index.js:6` that says Extend is what the rows followed. Re-run: `findClusterBreak("किx", 0)` is 2 and `"कःx"` 2 (SpacingMark joins), `"ကါx"` 1 (excluded), `"a\u{E0061}x"` 1 and `"辺\u{E0100}x"` 1 (tag and supplementary variation selector not absorbed). The committed fixtures already show it: F0049 gives 2, F0053 walks `[2, 4, 6]`, F0022 (subdivision flag) gives 2; their recorded `note` fields say the opposite ("SpacingMark U+093F: no GB9a", "tag characters are Extend"). The earlier state audit had it right (`bad-start` `docs/parity/state/behaviors.md`, `state.findClusterBreak.B4`: "GCB Extend and SpacingMark, only < U+30000"), so this is also an item 3 finding. Severity: medium (the D2 evidence of Q42 misstates which clusters cm6 forms; a port from the rows would split Indic SpacingMarks and join tags; the fixtures would catch it at replay).
- **V15** `state.findClusterBreak.B15` says "forward from a negative pos returns the first break after 0 (charCodeAt of a negative index is NaN, size 2, so pos + 2)". cm6: `isExtendingChar(NaN)` is true (`index.js:18-25`: every comparison with NaN is false, so the loop returns true), so NaN code units read at negative indexes are absorbed as Extend two at a time. Re-run (`.scratch/s4-4104/p/text1.ts`, `text2.ts`): `findClusterBreak("ab", p)` for p = -1…-6 gives 1, 0, 1, 0, 1, 0 (even negatives give 0, not the first break); `"😀a"` from -1 gives 1, inside the surrogate pair; with `includeExtending` false, -3 gives -1 and -5 gives -3 (negative results). F0097 and F0098 cover only odd negatives with the default. Severity: low (no cm6 caller passes a negative position; Q9).
- **V16** `state.Text.iter.B2` says `iter(2)` "runs but skips every line break (F1013)". That holds on a leaf document only. cm6: on a node document the doubled step jumps over the break bit inside leaves but lands on the break between children and skips children (`text.ts:423-436`, `:450-457`). Re-run on 70 lines (children 32, 32, 6): `iter(2)` yields lines 0–31, then `"\n"`, `"\n"`, then `done`; the other 38 lines are never yielded. No behavior or fixture covers it (all six `iter(2)` fixtures, F1013, F6002–F6042, use leaf documents); `state.Text.iter.B3` covers only `iter(0)` on node documents. Severity: low (typed `1 | -1`, no caller passes 2).
- **V17** `raw/throws.jsonl` row `mirrors/cm6/state/src/text.ts:451` says "Seen by probe (100-line document); the behavior row and fixture use a leaf document." Stale: `state.Text.iter.B3` states the node-document throw at `text.ts:451` with fixtures F5204 (40 lines) and F5205 (41 lines), both node documents (re-run: same TypeError). Severity: low.
- **V18** `state.Facet^define config FacetConfig.combine.B2` says that with no combine the output is "a new array whenever the facet is recomputed, so its identity changes exactly when it is recomputed and not kept by compare". cm6: the default `compare` is `sameArray` (`facet.ts:73`), and both recomputation paths keep the old output when it says equal (`facet.ts:498` static, `:238`, `:250-252` dynamic). Re-run (`.scratch/s4-4104/p/facet1.ts`): `f.of(1)` reconfigured to a new `f.of(1)` keeps the same output object (`true`); a `compute(["doc"])` provider with `compareInput: () => false` returning 1 after a document change keeps it too; the same scenario with an explicit `combine` (compare `===`) gives a new object. `state.Facet.B7`, `.B8` and `state.Facet^define config FacetConfig.compare.B1` state the keeping correctly; F0163, the row's own fixture, has distinct inputs only. Severity: medium (a `D6` identity assertion; consumers detect change with `!=`, `editorview.ts:296`, `domobserver.ts:452`).
- **V19** `state.RangeSet^iter.B4` says "after the end, rank stays at the rank of the last layer reported". cm6: ended layer cursors all sit at `from = to = 1e9` with value null, so the heap orders them by rank and the top is the lowest rank among the layers (`rangeset.ts:630`, `:664-666`, `:718`); with one layer the `LayerCursor` keeps its fixed rank (`:690`). The row's own fixture F0164 `twoSets` (sets `[1,2]` and `[1,3]`) reports `[1,3]` with rank 1 last and ends with rank 0. Re-run (`p/rs1.ts`): sets `[0,1]`, `[5,6]` report rank 1 last and end with 0; `[empty, [0,1], [5,6]]` ends with 1. Severity: low.
- **V20** `fixtures/rangeset.jsonl` F0164 records as input `op` "RangeSet.iter([]) and RangeSet.iter([RangeSet.empty, of(1,2)]), each advanced to its end" and as output three runs, `none`, `oneAtIndex1` and `twoSets`. The generator runs a third cursor, `RangeSet.iter([Q.set([[1, 2, 0]]), Q.set([[1, 3, 1]])])` advanced twice (`docs/parity/ferrum-state/oracle/cm6/rangeset/fixtures.ts:444`), that the recorded input omits. The condition of seed 4103's V13 (`docs/workflow/specification.md` §5 item 3: the recorded input is the input actually used); its class fix found F0240 and not this one. Severity: low.
- **V21** `state.RangeSet^compare.B2` says chunks "that appear (same object) in both groups … are skipped by both cursors: their ranges are never read". cm6: `findSharedChunks` collects only top-layer chunks (`set.chunk`, `rangeset.ts:572`, `:575`), so a chunk shared in a nested layer is walked. Re-run (`p/rs2.ts`): `RangeSet.of([a(0,10), b(2,4)])` (b in the nested layer) compared with itself through `ChangeSet.empty(20)`: a value getter on the top chunk is never hit, the one on the nested chunk is hit twice. Results are the same; reads and cost differ. Severity: low.

Observations (not mismatches):

- O15 `state.Text.children.B3` cites F1067 for "iteration and child count change" after pushing onto `doc.children`; F1067 records `toString` length unchanged (20199, `sliceString` stops at the cached length) and does not record iteration. Probe: `[...doc]` grows from 20199 to 23431 characters. The row is true; its fixture shows only half of it.
- O16 `state.Text.children.B2`: "5000 lines nodes of four 32-line leaves"; the last of the 39 nodes holds five children, `[32, 32, 32, 32, 8]` (F1066, re-run).
- O17 `state.cm6.147` `reason`: "history JSON and collaboration". The only mirrored caller is `mirrors/cm6/commands/src/history.ts:208`; `mirrors/cm6/collab/src` and its README do not serialize change sets. Unsupported, not shown false (the consultant's field).
- O18 `state.findClusterBreak.B9` lists the UAX #29 rules the package does not implement but not GB4/GB5: CR, LF and controls followed by an Extend code point or ZWJ join (probe: `"\ŕx"` 2, `"\n‍x"` 3, `"\t́x"` 2; generator fixtures F2038, F2056, F2158; `state.findColumn.B8` for the tab). The behavior is covered by `.B5` and those fixtures, but B9's hazard ("different breaks for every input class listed here") and Q42 (6) rest on that list. The earlier audit listed it (`bad-start` `state.findClusterBreak.B9`).
- O19 Tags read both ways, kept: `state.StateEffect^define config StateEffectSpec.map.B1` asserts the mapping's lengths (3, 4) and F2086 gets 4 for an inserted `"\r\n"` built inside the same `update`; under M7 it is a change set the behavior receives, so not `D2`. `state.findClusterBreak.B16` carries `D2` and not `D1` for the defaults (assertion about defaults, not positions).
- O20 210 `derived:` rows whose behavior has more than one fixture name only the fixture they replay (seed 4103 O13 listed the 15 among them that gained tag fixtures). Nothing false (`docs/workflow/specification.md` §6 asks for one fixture; M9).

#### Item 3: earlier state audit (`bad-start`)

Compared the cm6 side of `docs/parity/state/behaviors.md` for the 28 sampled items and `state.cm6.214` (29 sections; 043 and 045 have none there). One behavior has no correct counterpart here: the cluster table of Extend and SpacingMark below U+30000 (`state.findClusterBreak.B4` there), verified against cm6 and reported as V14; the control-before-Extend joining (`state.findClusterBreak.B9` there) has a counterpart in `.B5` and fixtures (O18). Three bad-start statements are wrong against cm6 and correct here: `findColumn` inside a tab returns the offset after the tab (`column.ts:26-28`, `state.findColumn.B3`), `RangeCursor.rank` is -1 at the end only with no layers (`rangeset.ts:690`, `:709-712`), and the phrases `compare` runs on the output arrays by identity (`state.ts:310-313`, F0231). Every other bad-start behavior of these sections has a counterpart (`Text.iter` empty lines in `state.TextIterator.next.B1`, skip in `.B3`–`.B5`; tree depth after edits in `state.Text.replace.B3`–`.B5`; compose joining in `state.ChangeDesc.composeDesc.B8`; the `checkSelection` invariant in `state.EditorState.update.B5` and the `EditorStateConfig.selection` rows; the single-layer cursor in `state.RangeCursor.rank.B2`).

#### Counts and verdict

Item 1: 264 inventory rows and 172 cm6 tests recounted; 897 behaviors, 746 test rows, 41 throws, 4,603 fixtures in 5 files cross-checked; 531 tagged behaviors through the tag-fixture check, 6 exceptions checked by hand; 30 generators re-run, 0 differences; repeated texts: 2 `platform`, 16 `stack` (64 rows), 1 `golden_note`, 7 `consumer_values`, 21 `hazards`, 2 `checkable`, 5 `error`, 10 `class_reason`, 34 `port_notes`, plus the fixture lists of 574 `derived:` rows. Item 2: 28 items (124 behaviors, 85 tagged, tags checked both ways, 690 cited lines read), 3 `DROP` rows, 31 row and 3 file dispositions; 93 fixtures re-run independently, 0 differences; 51 linked test classifications; seed 4103's V11–V13 and O9–O12 confirmed. Item 3: 29 sections compared.

Mismatches: V14 (find-cluster-break table: `state.findClusterBreak.B5`, `.B9`, `state.cm6.212`, `char.ts` file row, Q42; medium), V15 (`state.findClusterBreak.B15`), V16 (`state.Text.iter.B2`), V17 (throw row `text.ts:451`), V18 (`state.Facet^define config FacetConfig.combine.B2`; medium), V19 (`state.RangeSet^iter.B4`), V20 (`rangeset:F0164`), V21 (`state.RangeSet^compare.B2`). **Seed 4104 is not clean.**

## Seed 4105

**Sample** (drawn by the orchestrator, 2026-11-12, after the fixes of seed 4104: Python `random.Random(4105)`; for each chunk in the order `text`, `change`, `facet`, `state`, `rangeset`, `rng.sample` of ⌈10%⌉ of its `CORE` rows in `raw/inventory.jsonl` order; then `rng.sample` of 3 rows of `raw/files.jsonl`):

- In-scope items, 28 of 261:
  - `text` (4 of 39): `state.cm6.242` `Text.toString`, `state.cm6.216` `countColumn`, `state.cm6.217` `findColumn`, `state.cm6.232` `Text.lineAt`.
  - `change` (7 of 62): `state.cm6.165` `MapMode.TrackAfter`, `state.cm6.163` `MapMode.TrackDel`, `state.cm6.070` `EditorSelection.toJSON`, `state.cm6.084` `SelectionRange.assoc`, `state.cm6.068` `EditorSelection.addRange`, `state.cm6.086` `SelectionRange.bidiLevel`, `state.cm6.161` `MapMode`.
  - `facet` (4 of 36): `state.cm6.057` `Compartment`, `state.cm6.059` `Compartment.reconfigure`, `state.cm6.053` `Prec.high`, `state.cm6.054` `Prec.default`.
  - `state` (8 of 77): `state.cm6.097` `Transaction.scrollIntoView`, `state.cm6.026` `EditorState^phrases`, `state.cm6.030` `EditorState.charCategorizer`, `state.cm6.096` `Transaction.effects`, `state.cm6.112` `TransactionSpec.effects`, `state.cm6.106` `Transaction^userEvent`, `state.cm6.002` `EditorStateConfig.doc`, `state.cm6.033` `EditorState^transactionFilter`.
  - `rangeset` (5 of 47): `state.cm6.181` `RangeSet`, `state.cm6.171` `RangeValue.eq`, `state.cm6.182` `RangeSet.size`, `state.cm6.183` `RangeSet.update`, `state.cm6.172` `RangeValue.startSide`.
- `DROP` rows, all 3: `state.cm6.043` `Facet.tag`, `state.cm6.045` `FacetReader.tag`, `state.cm6.214` `fromCodePoint`.
- `CONTRACT` items: none exist.
- Dispositions: the 28 sampled items and the 3 `DROP` rows, and the source files `mirrors/cm6/state/src/change.ts`, `mirrors/cm6/state/src/facet.ts`, `mirrors/cm6/state/src/extension.ts` (`raw/files.jsonl`).
- Also: the fixes of seed 4104's mismatches V14–V21 and observations O15–O18, O20.

### Results (verifier, 2026-11-12)

Fresh context; I wrote none of the rows checked. Run at `fa7edc6`. Probes and copies are in `.scratch/s4-4105/` (not versioned): `regen.sh` (all generators), `mech.py` (mechanical checks), `rep.py` (repeated texts, against `29b0f81`), `tagfx.py` (fixture classes per tagged behavior), `show.py` (a behavior's rows with the source lines its citations name), `fx.py`, `p/*.ts` (independent re-runs, my own calls to `@codemirror/state`), `committed/` (the fixture files as committed).

#### Item 1: mechanical checks (whole specification)

| Check | Result |
|---|---|
| Totals recounted | `inventory.cjs`: 264 rows; id, item, kind, file and line identical to `raw/inventory.jsonl`; 261 `CORE` (`text` 39, `change` 62, `facet` 36, `state` 77, `rangeset` 47), 3 `DROP`. `tests.cjs`: 172 cm6 cases, all in `raw/tests.jsonl` with the same file, line, describe and name; 578 `derived:` rows. No duplicate id in inventory, behaviors (901), tests (750) or any fixture file (4,695: `text` 1,586, `change` 1,246, `facet` 429, `state` 1,046, `rangeset` 388); no duplicate throw site (41). Equal to `docs/progress/ferrum-state.md`. |
| Every in-scope item has behaviors | Yes (261 of 261); none on a `DROP` row. |
| Every behavior has fixtures or a `golden_note` | Yes (6 non-empty `golden_note`). Every cited fixture exists in its chunk's file and lists the behavior back, and the reverse; `cm6_tests` and test `behaviors` agree both ways; every behavior without a cm6 test has a `derived:` row. Every `derived:` row that says "Other fixtures of the/this behavior: none" has one fixture. |
| Tag-fixture check | 535 tagged behaviors (D1 232, D2 174, D6 265, D5 2, D8 1), equal to the progress file. Decoding JS escapes in the `state` call strings, 6 exceptions: D1 `state.codePointSize.B2`, `.B3`; D2 `state.Text.lineAt.B4`, `state.Text^of.B1`, `state.Text^empty.B1`, `state.ChangeSet^fromJSON.B4` (read literally: 14). All 6 are on the hand-checked list and each reason holds: F0135–F0142 are numbers (`char.ts:37`); F0913, F1072, F1083 have an empty document or array (`text.ts:154`, `:376`); F0323, F0324 hold already-split lines and `fromJSON` takes no separator (`change.ts:358-376`). The other listed entries pass by script. Exempt by `golden_note`: `state.ChangeDesc.mapDesc.B9`, `state.StateCommand.B1`, `.B2`, `state.EditorState.update.B1`, `state.Transaction.B2`, `state.Transaction^time.B2`. |
| Generators reproduce their fixtures | Yes. 35 scripts in the assigned order, all exit 0; the three non-terminating `change` inputs ran through `runIsolated` and recorded `{"timeout": 5000}`; no child process left. `git diff --stat -- docs/parity/ferrum-state/fixtures` empty; each file byte-identical to the committed copy. Nothing to restore. |
| Every test case classified | Yes: 750 of 750 `LOGIC-ONLY` with a `class_reason`; `generated` false on all; each `class_reason` text confined to one test file or the `derived:` rows of one chunk. |
| Repeated reason texts | Compared with `29b0f81` (seed 4104's run): `inventory.*`, `files.*`, `behaviors.text`, `throws.condition`, `.protects`: none repeated. `inventory.platform` (3 texts, 99 rows), `golden_note` (1), `consumer_values` (7), `throws.checkable` (2), `throws.error` (5): unchanged. Changed or new: the `stack` note on fractional positions (`state.Text.replace.B7`, `state.Text.slice.B5`), every cited line read (`text.ts:187`, `:206`, `:219`, `:333`, `:388-389`): true; hazards "Arguments outside the domain (Q9)" (14 rows), "Produces a Text breaking the lines >= 1 invariant" (`state.Text.slice.B4`, `.B5`: 0-line results, F0977, F7046), "Union-typed numeric parameter not checked at runtime" (`state.Text.iter.B2`–`.B4`, `dir` typed `1 \| -1`, `text.ts:412-415`): true; `class_reason` and `port_notes` texts gained the new `derived:` rows of their own chunk only: true. |
| `tools/check_refs.py` | `docs .claude tools --quiet`: `files 44 findings 0`; `docs/parity/ferrum-state`: `files 12 findings 0`. |
| Rendered views | `tools/spec_synth.py … stack contracts hazards views` changed only the header's Ferrum commit (`361d147` → `fa7edc6`) in the 6 views; restored with `git checkout`. |
| Stack field | No behavior has an empty `stack`. Items whose `platform` names a mechanism and whose behaviors are all "none found": the same 13 as at seed 4104, each type-only or not asserted by any behavior. |

#### Item 2: sample

Re-derived from cm6 source: the 28 items (108 behaviors, 64 tagged) with their helpers (`column.ts` whole, `mirrors/marijn/find-cluster-break/src/index.js:1-80` and `bin/build-extenders.js`, `text.ts:38-47`, `:130-132`, `:153-157`, `:175-183`, `:259-267`, `change.ts:5-16`, `:100-145`, `selection.ts:1-242`, `facet.ts:370-560`, `state.ts:90-130`, `:240-250`, `:286`, `:309-314`, `:373-376`, `transaction.ts:300-407`, `charcategory.ts:13-35`, `extension.ts:5-31`, `rangeset.ts:1-130`, `:226-300`, `:415-441`, `:498-563`, `:595-722`, `:870-902`), the 3 `DROP` rows, the dispositions of the 31 rows and of `change.ts`, `facet.ts`, `extension.ts` (every line citation in their `does`, `platform` and `reason` printed and read). Every `cm6` citation of the 108 behaviors points at the line it names (184 citations, 562 lines printed by `show.py` and read). Consumer facts in the sampled `reason`, `used_by` and `consumer_values` fields checked by reading the cited lines (46 sites, e.g. `editorview.ts:296`, `:307`, `bidi.ts:431`, `:438`, `docview.ts:218-219`, `commands.ts:63`, `:317`, `:557`, `:577`, `:800`, `:860`, `:935`, `cursor.ts:46`, `:76`, `rectangular-selection.ts:26`, `:30`, `:48`, `input.ts:630`, `selection-match.ts:170`, `history.ts:75`, `:201-202`, `decoration.ts:171-185`, `:236-254`, `:333`, `closebrackets.ts:33`, `:38-39`, `:47`, `snippet.ts:19`, `:184`, `tooltip.ts:839`, `fold.ts:111`, `:149`, `:231`, `lint.ts:219`, `merge/src/deco.ts:131`, `matchdecorator.ts:143`, `indent.ts:167`, `:374`, `keymap.ts:120`, `highlight.ts:194`, `domchange.ts:296`): true. Fixtures re-run independently: 112, all match (`text` 19, `change` 21, `facet` 15, `state` 29, `rangeset` 28); every fixture of the items with three or fewer was re-run (`Text.toString` three of 11 plus the CRLF case, `EditorSelection.toJSON`, `MapMode`, `Prec.high`, `Prec.default`, `Transaction.effects`, `Transaction^userEvent`, `EditorState^phrases`, `RangeSet.size`). Test classifications of the 33 linked cm6 tests: correct (13 read against the test file; O22). `DROP` rows: facts correct (probe: `"tag" in facet` and in `facet.reader` false, `facet.reader === facet`; `fromCodePoint` of 0xD800, 0x110000, -1, 65.5 gives `[55296]`, `[56320, 56320]`, `[65535]`, `[65]`; consumers exactly `closebrackets.ts:69`, `filter.ts:112`, `search/src/cursor.ts:79`; `CHANGELOG.md:119`). Tags read both ways on the 108 behaviors: no tag missing or unsupported beyond the readings in O24; the fixtures each tag requires (`docs/workflow/specification.md` §5 item 3) are present, except an ASCII fixture where the behavior's input class cannot be ASCII (O23). Candidates checked and covered elsewhere: assoc and bidi level kept by `map`, rebuilt by `extend` and merges (`state.SelectionRange.map.B4`, `.extend.B3`, `state.EditorSelection^create.B4`), effects mapped back through change filters (`state.EditorState^changeFilter.B1`, `.B9`), `startSide` default (`state.RangeValue.B1`), `tr.reconfigured` after a compartment effect (`state.Transaction.reconfigured.B1`), a nested instance of the same compartment (`state.Compartment.B2`).

Seed 4104 fixes, confirmed:
- V14: `state.findClusterBreak.B5`, `.B9`, `state.cm6.212` `does`/`platform`, the `char.ts` file row, Q42 item (6), Q23 and the fixture notes of F0022, F0049 (F0053's note removed) state the table as Extend and SpacingMark below U+30000 minus 31 exceptions, as `bin/build-extenders.js:9-16`, `:25-29` builds it. Re-run: `"किx"` 2, `"कःx"` 2, `"กำx"` 2, `"ကါx"` 1, `"ᩡx"` 1, `"a\u{E0061}x"` 1, `"辺\u{E0100}x"` 1; walk of `"किक्षि"` `[2, 4, 6]`. Class condition (no text states the table as Extend only, SpacingMark as not joining, or tag characters as absorbed), swept over `raw/*.jsonl`, `questions.md`, the fixture notes and the views: one remnant, V23.
- V15: `state.findClusterBreak.B15` re-run: `"ab"` from -1…-7 gives 1, 0, 1, 0, 1, 0, 1; `"😀a"` from -1, -3 gives 1; `includeExtending` false -1…-5 gives 1, 0, -1, -2, -3; `"́ab"` from -2 gives 1; `("ab", 5)` 7, `("", 1)` 3, `("ab", 1.5)` 2.5, backward 1.5 gives 0.5, NaN forward NaN, backward 0: all as the row says.
- V16: `state.Text.iter.B2` now limits "skips every line break" to leaf documents; `state.Text.iter.B4` states the node case. Re-run on 70 lines (`[32, 32, 6]`): `iter(2)` yields L0–L31 then `"\n"` twice; `iter(-2)` the last child reversed then `"\n"` twice; `iter(3)` lines and breaks of the first and last children; a 4-line leaf throws at `iter(3)`, a 32-line leaf does not (21 values).
- V17: the throws row `text.ts:451` names F5204, F5205 (node documents); the leaf case is the row `text.ts:444` (F1014, F7043). Re-run: same TypeError in both.
- V18: `state.Facet^define config FacetConfig.combine.B1`–`.B3`, `state.Facet.of.B4`, `state.EditorState.facet.B3` state the `sameArray` default and the keeping on both paths. Re-run: a new `f.of(1)` keeps the output without combine and gives a new one with a copying combine.
- V19: `state.RangeSet^iter.B4`, `state.RangeCursor.rank.B2` re-run on 11 set lists (two sets in either order, `[s(1,2), s(1,3)]`, `[empty, s, s]`, `[empty, s]`, a two-layer set, three sets, `[]`, `[empty]`): ended rank, rank after a further `next()` and after `goto(100)` as the rows say.
- V20: F0164 records the third cursor. Class condition (no recorded input omits a call or argument its output answers): by script, outputs holding `Transaction.time` 1000 whose input does not record it: none (the `state` part of the class); list outputs longer than their recorded `ops` or `calls`: one, V22. 29 `state` fixtures re-run from their recorded input alone, all reproduced.
- V21: `state.RangeSet^compare.B2` re-run: comparing `RangeSet.of([a(0,10), b(2,4)])` with itself reads the top chunk 0 times and the nested chunk 2 times (F7012).
- O15: F7059 records iteration; re-run: children 7 → 8, iteration 399 → 401 values and 20199 → 20203 characters, `toString` 20199, `toJSON` 201 lines. O16: `state.Text.children.B2` gives the last node `[32, 32, 32, 32, 8]`; re-run 39 nodes, first `[32, 32, 32, 32]`. O17: the consultant restated the `reason` of `state.cm6.147` and `.144` (`4e7708c`); the cited lines (`history.ts:85`, `:89`, `:199`, `:208`; `collab.ts:31`, `:44`, `:143`) say what the reasons say, and `collab/src` calls neither `toJSON` nor `fromJSON`. O18: `state.findClusterBreak.B9` lists GB4/GB5 with F7011–F7014.
- O20: an observation with nothing false (M9), not changed: 16 `derived:` rows do not name every fixture of their behavior, the 15 of seed 4103's O13 and `derived:state.Facet^define config FacetConfig.combine.B2`, whose behavior gained F7000–F7009 in the V18 fix.

Mismatches:

- **V22** `fixtures/rangeset.jsonl` F0126 (`state.RangeSet.update.B11`, `.B12`, a sampled item) records as input `ops` two calls ("update({filter: () => false}) === RangeSet.empty", "update({filter: f => f == 0}).nextLayer === RangeSet.empty") and as output three values, `[true, true, [dump of two layers]]`. The generator returns a third value, `P.dump(s)`, the structure of the input set (`docs/parity/ferrum-state/oracle/cm6/rangeset/fixtures.ts:365`), which the recorded input does not name. This is the V20 class (`docs/workflow/specification.md` §5 item 3: the recorded input is the input actually used), which the class fix (88 `rangeset` inputs) did not reach. A replayer reading `ops` cannot account for the third value. Severity: low.
- **V23** `docs/parity/ferrum-state/questions.md` Q7, **Found**, last bullet: "Grapheme clustering uses a separate table pinned in @marijn/find-cluster-break (Unicode 17.0.0 Grapheme_Cluster_Break=Extend, mirrors/marijn/find-cluster-break/src/index.js:6-8)". cm6: the table holds the Extend and SpacingMark code points below U+30000 minus 31 exceptions (`mirrors/marijn/find-cluster-break/bin/build-extenders.js:9-16`, `:25-29`); the comment at `src/index.js:6-8` names only Extend, which is what this bullet follows. Re-run: `findClusterBreak("किx", 0)` is 2 (SpacingMark joined). This is the V14 class (the Extend-only table), whose fix corrected Q42 item (6) and Q23 but not this bullet. Severity: low (Q7 is about word categories; the bullet is context, and Q42 item (6) states the table correctly).

Observations (not mismatches):

- O21 `state.EditorSelection.addRange.B4` (D6): "Adding a range object already in the selection: indexOf finds its first occurrence, so the duplicate pair merges and the main index depends on identity (Q13)". On every selection built by `EditorSelection.create`, the result of `addRange(r, main)` with `r` taken from the selection equals the result with an equal distinct range: 20,000 random selections, 0 differences (`.scratch/s4-4105/p/change.ts`), because a sorted selection keeps the prepended copy before the original and duplicates merge into one group whatever their order (`selection.ts:224-233`). Identity changes the main index only on a selection whose ranges are not sorted, which only `EditorSelection.fromJSON` builds (`selection.ts:175-179`, no `create`): `fromJSON({ranges: [5-8, 5-5], main: 1}).addRange(ranges[1], false)` gives main 0, with an equal copy main 1 (`p/addrange.ts`). The row does not state that condition, and its fixtures F0593, F0594 give the same output as an equal copy would, so they do not show the D6 assertion. The tag stands on the `fromJSON` case.
- O22 Linked cm6 tests that run a behavior's input but assert nothing about its result: test-state#27 (`mirrors/cm6/state/test/test-state.ts:262-272`) passes `scrollIntoView: true` and asserts only the effects, yet is a `cm6_tests` entry of `state.Transaction.scrollIntoView.B1`; test-state#06 and #07 (`:40-56`) call `EditorState.create({})` and read no document, yet are the two `cm6_tests` of `state.EditorStateConfig.doc.B5`. Neither behavior has a `derived:` row, since each has cm6 tests; their fixtures (F0459–F0466; F0001, F0017–F0019) are still replayed.
- O23 `docs/workflow/specification.md` §5 item 3 asks a `D1` or `D2` behavior for an ASCII fixture; `state.countColumn.B7`, `.B8`, `state.findColumn.B8`, `.B9` (a tab next to an extending code point or a ZWJ) and `state.Text.lineAt.B3` (a position inside a surrogate pair) have none, because their input class cannot be ASCII. The neighbouring ASCII behavior carries it (`state.countColumn.B2`, `state.Text.lineAt.B2`).
- O24 Tags read both ways, kept: `state.Transaction.effects.B1` has no `D1` although F0458 asserts a mapped position (3 after inserting "XX"); the behavior asserts effect order, and the mapping is `state.TransactionSpec.effects.B2`'s `D1` assertion (F2066). `state.TransactionSpec.effects.B2` and `state.EditorState^transactionFilter.B7` carry `D1` and not `D2` although their positions come from strings that `update` splits itself (F2066, F1329 insert `"\r\n"`); the same reading as seed 4104's O19 under M7.

#### Item 3: earlier state audit (`bad-start`)

Compared the cm6 side of `docs/parity/state/behaviors.md` for the 28 sampled items and `state.cm6.214` (29 sections; 043 and 045 have none there; `TransactionSpec.effects`, `Transaction.effects`, `Transaction.scrollIntoView`, `Transaction^userEvent`, `EditorState^phrases`, `EditorState.charCategorizer`, `EditorState^transactionFilter`, `RangeSet`, `RangeValue.*` sections read as well). Every bad-start cm6 behavior has a counterpart here: no position inside a line break (`state.Text.lineAt.B2`), `toString` always joins with "\n" (`state.Text.toString.B1`), assoc and bidi level kept by `map` and rebuilt by `extend` and merges (`state.SelectionRange.map.B4`, `.extend.B3`, `state.EditorSelection^create.B4`), `undirectionalRange` bidi level 0 (`state.SelectionRange.bidiLevel.B2`), the four `MapMode` conditions (`state.MapMode.*`), compartment content forgotten when unreached and the duplicate error (`state.Compartment.B2`, `.B3`, `state.Compartment.reconfigure.B4`), the precedence of a compartment instance's content (`state.Compartment.B5`), `tr.reconfigured` (`state.Transaction.reconfigured.B1`), `countColumn` clamping of `to` (`state.countColumn.B5`), `findColumn` with tabSize 0 before the first tab (`state.findColumn.B7`). One bad-start statement is wrong against cm6 and correct here, as seed 4103 found: a column inside a tab gives the offset after the tab (`column.ts:26-28`; re-run `findColumn("a\tb", 2, 4)` is 2). Nothing to report.

#### Counts and verdict

Item 1: 264 inventory rows and 172 cm6 tests recounted; 901 behaviors, 750 test rows, 41 throws, 4,695 fixtures in 5 files cross-checked; 535 tagged behaviors through the tag-fixture check, 6 exceptions checked by hand; 35 generators re-run, 0 differences; repeated texts: 3 `platform`, 17 `stack` (66 rows), 22 `hazards` (82 rows), 1 `golden_note`, 7 `consumer_values`, 2 `checkable`, 5 `error`, 10 `class_reason`, 34 `port_notes`, plus the fixture lists of 578 `derived:` rows. Item 2: 28 items (108 behaviors, 64 tagged, tags and required fixtures checked both ways, 184 citations and 562 cited lines read), 3 `DROP` rows, 31 row and 3 file dispositions; 112 fixtures re-run independently, 0 differences; 33 linked test classifications; seed 4104's V14–V21 and O15–O18 confirmed fixed with their class conditions swept, two class remnants (V22, V23); O20 unchanged (nothing false). Item 3: 29 sections compared.

Mismatches: V22 (`rangeset:F0126`, V20 class), V23 (`questions.md` Q7 bullet, V14 class). **Seed 4105 is not clean.**

## Seed 4106

**Sample** (drawn by the orchestrator, 2026-11-12, after the fixes of seed 4105: Python `random.Random(4106)`; for each chunk in the order `text`, `change`, `facet`, `state`, `rangeset`, `rng.sample` of ⌈10%⌉ of its `CORE` rows in `raw/inventory.jsonl` order; then `rng.sample` of 3 rows of `raw/files.jsonl`):

- In-scope items, 28 of 261:
  - `text` (4 of 39): `state.cm6.231` `Text.lines`, `state.cm6.237` `Text.sliceString`, `state.cm6.213` `codePointAt`, `state.cm6.226` `TextIterator.value`.
  - `change` (7 of 62): `state.cm6.160` `ChangeDesc^fromJSON`, `state.cm6.091` `SelectionRange^fromJSON`, `state.cm6.077` `SelectionRange`, `state.cm6.150` `ChangeDesc.newLength`, `state.cm6.082` `SelectionRange.head`, `state.cm6.076` `EditorSelection^undirectionalRange`, `state.cm6.153` `ChangeDesc.iterChangedRanges`.
  - `facet` (4 of 36): `state.cm6.053` `Prec.high`, `state.cm6.041` `Facet.computeN`, `state.cm6.134` `combineConfig`, `state.cm6.060` `Compartment.get`.
  - `state` (8 of 77): `state.cm6.119` `Annotation.type`, `state.cm6.097` `Transaction.scrollIntoView`, `state.cm6.015` `EditorState.facet`, `state.cm6.117` `TransactionSpec.sequential`, `state.cm6.114` `TransactionSpec.userEvent`, `state.cm6.103` `Transaction.reconfigured`, `state.cm6.113` `TransactionSpec.annotations`, `state.cm6.023` `EditorState.lineBreak`.
  - `rangeset` (5 of 47): `state.cm6.177` `Range`, `state.cm6.202` `RangeSetBuilder.constructor`, `state.cm6.170` `RangeValue`, `state.cm6.208` `RangeComparator.boundChange`, `state.cm6.178` `Range.from`.
- `DROP` rows, all 3: `state.cm6.043` `Facet.tag`, `state.cm6.045` `FacetReader.tag`, `state.cm6.214` `fromCodePoint`.
- `CONTRACT` items: none exist.
- Dispositions: the 28 sampled items and the 3 `DROP` rows, and the source files `mirrors/cm6/state/src/change.ts`, `mirrors/cm6/state/src/transaction.ts`, `mirrors/cm6/state/src/selection.ts` (`raw/files.jsonl`).
- Also: the fixes of seed 4105's mismatches V22, V23 and observation O21.

### Results (verifier, 2026-11-12)

Fresh context; I wrote none of the rows checked. Run at `eefd8a4`. Probes and copies are in `.scratch/s4-4106/` (not versioned): `regen.sh` (all generators, log in `regen.out` and `logs/`), `committed/` (the fixture files as committed), `mech.py` (link and count checks), `tagfx.py` (tag-fixture check, JS escapes decoded in `state` strings; `--literal` skips decoding), `reqfx.py` (fixture classes per sampled tagged behavior), `rep.py` (repeated texts against a base commit), `v22class.py` and `toplevel*.txt` (V22 class sweep), `show.py` (an item's rows with the source lines their `cm6` citations name), `p/*.ts` (independent re-runs, my own calls to `@codemirror/state`).

#### Item 1: mechanical checks (whole specification)

| Check | Result |
|---|---|
| Totals recounted | `inventory.cjs`: 264 rows; id, item, kind, file and line identical to `raw/inventory.jsonl`; 261 `CORE` (`text` 39, `change` 62, `facet` 36, `state` 77, `rangeset` 47), 3 `DROP`. `tests.cjs`: 172 cm6 cases, the same ids with the same file, line, describe and name as `raw/tests.jsonl`; 578 `derived:` rows. No duplicate id in inventory, behaviors (901), tests (750) or any fixture file (4,701: `text` 1,586, `change` 1,252, `facet` 429, `state` 1,046, `rangeset` 388); no duplicate throw site (41). Equal to `docs/progress/ferrum-state.md`. |
| Every in-scope item has behaviors | Yes (261 of 261); none on a `DROP` row. |
| Every behavior has fixtures or a `golden_note` | Yes (6 non-empty `golden_note`: `state.ChangeDesc.mapDesc.B9`, `state.StateCommand.B1`, `.B2`, `state.EditorState.update.B1`, `state.Transaction.B2`, `state.Transaction^time.B2`). Every cited fixture exists in its chunk's file and lists the behavior back, and the reverse; `cm6_tests` and test `behaviors` agree both ways; every behavior without a cm6 test has a `derived:` row; every `derived:` row saying "Other fixtures of the/this behavior: none" has one fixture. The scenario and expected texts of the 578 `derived:` rows equal their fixture's current input and output (537 compared whole, 39 by their 600-character prefix before "truncated", 2 `StateCommand` rows without a runnable fixture). |
| Tag-fixture check | 535 tagged behaviors (D1 232, D2 174, D6 265, D5 2, D8 1), equal to the progress file. Decoding JS escapes in the `state` strings, 6 exceptions (read literally: 14): D1 `state.codePointSize.B2`, `.B3`; D2 `state.Text.lineAt.B4`, `state.Text^of.B1`, `state.Text^empty.B1`, `state.ChangeSet^fromJSON.B4`. All 6 are on the hand-checked list and each reason holds: F0135-F0142 are numbers (`char.ts:37`); F0913, F1072, F1083 hold an empty document or empty array; F0323, F0324 hold already-split lines and `fromJSON` takes no separator. The other listed entries (`state.codePointAt.B3`, `.B4`, `state.Line.text.B2`, `state.ChangeSet^fromJSON.B1`, `.B3`, `state.ChangeSet.invert.B1`) pass by script. |
| Generators reproduce their fixtures | Yes. 35 scripts in the assigned order (`rangeset` 4, `change` 7 with `s4-fix5.ts`, `text` 13, `state` 6, `facet` 5), all exit 0; the three non-terminating `change` inputs ran through `runIsolated` and recorded `{"timeout": 5000}`; no child process left. `git diff --stat -- docs/parity/ferrum-state/fixtures` empty; each file byte-identical to the committed copy. Nothing to restore. |
| Every test case classified | Yes: 750 of 750 `LOGIC-ONLY` with a `class_reason`; `generated` false on all. |
| Repeated reason texts | Compared with `fa7edc6` (seed 4105's run): `inventory.platform` (3 texts, 99 rows), `hazards` (22, 82), `stack` (17, 66), `consumer_values` (7, 17), `golden_note` (1, 3), `behaviors.cm6` (30, 64), `throws.checkable` (2, 4), `throws.error` (5, 13), `class_reason` (10, 750), `port_notes` (34, 351), `tests.expected` (57, 123): unchanged. Changed: 8 `derived:` scenario texts shared by two to five rows (F0813 in `state`; F0001, F0040, F0086, F0104, F0125, F0168, F0237 in `rangeset`), each the input of the fixture its rows replay after the V22 fix: true. No other row text changed except `state.EditorSelection.addRange.B4` (O21). |
| `tools/check_refs.py` | `docs .claude tools --quiet`: `files 44 findings 0`. |
| Rendered views | `tools/spec_synth.py … stack contracts hazards views` changed only the header's Ferrum commit (`ea24c95` → `eefd8a4`) in the 6 views; restored with `git checkout`. |
| Stack field | No behavior has an empty `stack`. |

#### Item 2: sample

Re-derived from cm6 source: the 28 items (74 behaviors, 42 tagged: D1 18, D2 8, D6 20) with their helpers (`text.ts:20-47`, `:153-223`, `:250-314`, `:400-546`, `:580-583`, `char.ts:1-37`, `change.ts:21-81`, `:169-175`, `:404-424`, `selection.ts:1-242`, `facet.ts:40-260`, `:366-440`, `:470-579`, `config.ts:1-23`, `state.ts:90-125`, `:190-199`, `:286`, `transaction.ts:14-36`, `:160-240`, `:300-407`, `rangeset.ts:1-80`, `:270-300`, `:440-560`, `:630-700`, `:820-902`), the 3 `DROP` rows, the dispositions of the 31 rows and of `change.ts`, `transaction.ts`, `selection.ts` (each line their `does` names printed: `change.ts:3`, `:6`, `:21`, `:188`, `:196`, `:269`, `:384`, `:393`, `:404`, `:428`, `:494`, `:530`; `selection.ts:3`, `:115`, `:195`, `:202`, `:223`, `:225`, `:226`, `:239`; `transaction.ts:15`, `:27`, `:38`, `:51`, `:117`, `:121`, `:154`, `:163`, `:165`, `:187`, `:204`, `:220`, `:288`, `:290`, `:302`, `:403`, `:407`). Every `cm6` citation of the 74 behaviors points at the lines it names (121 citations, 509 lines printed by `show.py` and read). Other cited lines read: the stack, hazard and consumer citations of the sampled rows (`facet.ts:58`, `:72`, `:135`, `:137`, `:145`, `:418`, `:455`, `:472`, `:535-538`; `transaction.ts:25`, `:33`, `:86`, `:94`, `:186`, `:215-226`; `state.ts:58`, `:121`, `:124`, `:190`; `rangeset.ts:505`, `:536`, `:744`, `:851`, `:888`; `view/src/draw-selection.ts:69`, `domobserver.ts:452`, `layer.ts:240`, `gutter.ts:35-37`, `:463`, `:502`, `decoration.ts:206-208`, `:304`, `:323-324`, `:333`, `:362`, `:431`, `domchange.ts:122`, `:245`, `:296`, `domreader.ts:6`, `editorview.ts:307`, `cursor.ts:35`, `:167-168`, `input.ts:591`, `:653`, `keymap.ts:220`, `special-chars.ts:110`; `commands.ts:462`, `:483`, `:557`; `history.ts:43`; `language/src/indent.ts:394`; `autocomplete/src/closebrackets.ts:38-39`, `:148-149`, `:153-154`, `filter.ts:34`, `:63`, `:76`, `:96`, `:139`; `search/src/cursor.ts:57`; `CHANGELOG.md:41`, `:119`, `:149`, `:281`, `:325`): true except V27. Fixtures re-run independently from their recorded inputs: 74, all match (`text` 13, `change` 22, `facet` 11, `state` 19, `rangeset` 9), at least three per item and every fixture of the items with three or fewer (`ChangeDesc.newLength`, `SelectionRange.head`, `Prec.high`, `Annotation.type`, `Transaction.reconfigured`, `TransactionSpec.annotations`, `RangeSetBuilder.constructor`, `RangeValue`, `Range.from`), plus F7500, F7501 (O21). Test classifications of the 20 linked cm6 tests: correct (`test-state#04`, `#06`, `#07`, `#27`, `test-facet#12`, `test-text#25`, `#28` read against the test file). `DROP` rows: facts correct (probe: `"tag" in facet` and in `facet.reader` false, `facet.reader === facet`; `fromCodePoint` of 0xD800, 0x110000, -1, 65.5 gives `[55296]`, `[56320, 56320]`, `[65535]`, `[65]`; consumers exactly `closebrackets.ts:69`, `filter.ts:112`, `search/src/cursor.ts:79`; `CHANGELOG.md:119`). Consumer facts in the sampled `reason` fields hold (no `mirrors/cm6/*/src` call of `Compartment.get` or `Transaction.reconfigured`; `merge/src/mergeview.ts` uses compartments through `of` and `reconfigure` only). Tags read both ways on the 74 behaviors: none missing or unsupported beyond the readings in O27; the fixtures each tag requires are present (O26 for the input classes that cannot be ASCII).

Seed 4105 fixes, confirmed:
- V22: F0126 now records the third read in `ops` ("dump(set) (the set the two updates were called on)", `rangeset/fixtures.ts:374-376`). Class condition swept beyond the cited row, in all chunks: list-valued `ops`/`calls`/`reads`/`steps` against list outputs of another length: none; top-level output keys whose name occurs nowhere in the input: in `change` and `facet` every output key is one the chunk's documented interpreter op returns (`change/interp.ts:29-49`, op by op over the 1,252 fixtures; `facet/interp.ts:47-53`); in `text`, `state`, `rangeset` the 288 candidates read by hand are reads of the single result or keyed-by-name reads and comparisons (M15 reading, O25); inputs holding a value JSON serialization emptied (`{}`): one remnant, V28. The 74 sampled re-runs used the recorded inputs alone and reproduced all outputs, F0561 only with the generator's effect type (V28).
- V23: `questions.md` Q7 **Found**, last bullet, states the table as the Unicode 17.0.0 Extend and SpacingMark code points below U+30000 minus 31 SpacingMark exceptions, citing `bin/build-extenders.js:4`, `:9-17`, `:25-29` (31 code points at `:10-14`, the `(Extend|SpacingMark)` test at `:25`). Class condition (no text states the table as Extend only) swept over `raw/*.jsonl`, the fixture files, `questions.md`, `hazards.md`, `stack.md`, `contracts.md`: none left. Q23's "every failing string contains a tab followed by an Extend code point" holds as a fact about its strings: the `gen-column.ts` alphabet holds no SpacingMark (only U+0301 among marks; the 20 failing roundTrips F3000-F3149 each have U+0301 or ZWJ after a tab).
- O21: `state.EditorSelection.addRange.B4` states that identity changes the main index only on an unsorted selection from `fromJSON` (`selection.ts:175-178`; the only other `new EditorSelection` sites, `:152`, `:183`, `:195`, `:235`, build one range, an already sorted array or the normalized one) and cites F7500-F7505. Re-run: `fromJSON({ranges: [5-8, 5-5], main: 1}).addRange(ranges[1], false)` gives `[5-5, 5-8]` main 0; an equal copy gives main 1; as F7500, F7501.

Mismatches:

- **V24** `state.cm6.237` `Text.sliceString` (sampled) has no behavior for fractional positions. `state.Text.sliceString.B2` says "A line break at position p ... is included exactly when from <= p < to", and B5 covers NaN only. cm6: `TextLeaf.sliceString` cuts lines with `String.prototype.slice`, which truncates a fractional index, while the break test compares the untruncated `from`/`to` (`text.ts:214-219`; `TextNode.sliceString` `:307-312`). Re-run on `Text.of(["one", "two", "", "three"])` (`.scratch/s4-4106/p/t1.ts`, `rerun.ts`): `sliceString(2.5, 5)` is `"e\nt"` (the unit at 2 included), `sliceString(3.5, 5)` is `"\nt"` (the break at 3 included with `from` 3.5 > 3), `sliceString(0, 3.5)` is `"one"` (the break at 3 left out with `to` 3.5 > 3), `sliceString(0, 2.5)` is `"on"`. The sibling items record their fractional cases (`state.Text.lineAt.B5`, `state.Text.line.B3`, `state.Text.slice.B5`, `state.Text.replace.B7`, `state.codePointAt.B7`), and Q9's **Blocks** names `Text.sliceString`; the only fractional `sliceString` fixtures are the inside-a-break ranges of `state.Text.slice.B5` (F7046-F7058, result `""`). Severity: low (Q9 domain; callers pass integers).
- **V25** `state.SelectionRange.B1` (and the `does` of `state.cm6.077`): "Instances come only from EditorSelection.cursor, range, undirectionalRange, SelectionRange.fromJSON and the @internal SelectionRange.create (the constructor is private)." cm6: `SelectionRange.map` builds its result with the private constructor directly, `new SelectionRange(from, to, this.flags, this.goalColumn)` (`selection.ts:81`), not through any of the listed functions; it is the one path that copies `flags` unchanged (direction, assoc, bidi level, undirectional; `state.SelectionRange.map.B4`). Severity: low (the mapping behavior itself is in `state.SelectionRange.map.B4`).
- **V26** `state.cm6.041` `Facet.computeN` (sampled) has no behavior for a getter returning a value that is not iterable. cm6: `dynamicFacetSlot.get` spreads a multi provider's value with `for (let val of value)` (`facet.ts:223`), so a number, `null`, `undefined` or `{length: 2}` throws `TypeError("value is not iterable")` when the facet is computed; re-run (`p/f1.ts`): `EditorState.create({extensions: f.computeN([], () => v)})` throws that TypeError for each of the four. `state.Facet.computeN.B5` records the duck typing for a non-array iterable (a string), and `raw/throws.jsonl` records implicit TypeErrors at other sites (14 `implicit` rows, e.g. `text.ts:177`), but no row covers `facet.ts:223`. Severity: low (outside the declared type `readonly Input[]`, as B5's string is).
- **V27** `state.RangeComparator.boundChange.B1` (sampled) `consumer_values`: "view docview.ts:636, :649 add a zero-length changed range at pos". cm6: `mirrors/cm6/view/src/docview.ts:636` is `DecorationComparator.comparePoint` (adds `from`-`to`) and `:649` is `WrapperComparator.comparePoint() {}` (adds nothing); the `boundChange` methods that call `addRange(pos, pos, this.changes)` are `:637` and `:650`, as `raw/inventory.jsonl` and `raw/xc.jsonl` cite them. Severity: low (wrong line citation).
- **V28** `fixtures/state.jsonl` F0561 (`state.TransactionSpec.sequential.B2`, sampled) records its specs as serialized objects: `"effects": {"type": {}, "value": 3}` and `{"type": {}, "value": 0}`. The effect type is not named: the generator passes `posEffect.of(3)` and `posEffect.of(0)` (`oracle/cm6/state/s2-update.ts:438`), a type defined with `map: (v, m) => m.mapPos(v)` (`oracle/cm6/state/s2-lib.ts:92`); `JSON.stringify` turned the type object into `{}`. The output's mapped value 4 depends on that `map`: re-run with the mapping type gives effects `[4, 0]` (the recorded output), with a type without `map` `[3, 0]` (`p/rerun.ts`). This is the V20/V22 class (`docs/workflow/specification.md` §5 item 3: the recorded input is the input actually used), which the seed 4105 class fix did not reach; a scan of every fixture input for an emptied object finds no other effect or annotation recorded this way (the other `{}` values are empty specs, options or JSON inputs). Severity: low.
- **V29** Item 3 (below): the earlier audit's `state.combineConfig.B6` "Returns a fresh object" (`config.ts:13`, `:22`) has no counterpart in `state.combineConfig.B1`-`B10`. cm6: `let result: any = {}` and `return result`, so the result is never one of the configs or the defaults object, and two calls give two objects; re-run (`p/cc.ts`): `combineConfig([cfg], {}) === cfg` false, `combineConfig([], d) === d` false, two calls with the same arguments `===` false, mutating the result leaves `cfg` unchanged. Consumers observe it through identity: a facet whose `combine` returns `combineConfig(...)` gets the default compare `===` (`facet.ts:73`), e.g. `selectionConfig` (`mirrors/cm6/view/src/draw-selection.ts:20-26`), whose change is detected with `!=` (`draw-selection.ts:69`); so every recombination of such a facet yields a new output object (deduction from the code, not run in a view). No fixture records the identity. Severity: low.

Observations (not mismatches):

- O25 The V22 class under the M15 reading. Beyond the getter reads M15 names (`tabSize`), the recorded inputs leave three kinds of output value unnamed except by their key: comparisons of the result with a constant or an input (38 `state` fixtures, e.g. F0001 `docIsTextEmpty`, F0017 `isTextEmpty`, F0023 `sameObject`, F0037 `mainRangeKept`, F0230 `firstIsO2`, F0454 `startStateIsState`; `text` F6006-F6046 `freshJSON`; `rangeset` F0007 `sameOrder`), reads with an argument (`state` F0544 `ann1` = `t3.annotation(ann1)` and `userEvent` = `t3.annotation(Transaction.userEvent)`, `oracle/cm6/state/s2-update.ts:411`; F0400 `timeIsNumber`, `timeIsInteger`), and a read at another time than the one the input names (`text` F0822 `before`, the length before the assignment the `expr` names). Facts for M15; not findings by themselves.
- O26 `state.codePointAt.B3`, `.B4` and `state.Text.sliceString.B4` (D1) have no ASCII fixture because their input class (a high surrogate at the end or before a non-low unit, a range end inside a pair) cannot be ASCII, as O23 recorded for other rows.
- O27 Tags read both ways, kept: `state.TransactionSpec.sequential.B1` and `.B2` carry `D1` and not `D2` although the positions of a later spec depend on how `update` splits an earlier spec's inserted string (F1141 inserts `"\r\n"`); `.B4` carries `D2` for the same dependency through the range check. The same reading as seed 4105's O24 and seed 4104's O19 under M7.
- O22 (seed 4105) is unchanged: `test-state#27` is still a `cm6_tests` entry of `state.Transaction.scrollIntoView.B1` while asserting only the effects (`test-state.ts:262-272`).

#### Item 3: earlier state audit (`bad-start`)

Compared the cm6 side of `docs/parity/state/behaviors.md` for the 28 sampled items and the 3 `DROP` rows (29 sections; `Facet.tag` and `FacetReader.tag` have none there), and `docs/parity/state/oracle.md`. Counterparts found for every other bad-start cm6 behavior: `TextIterator.value` "" before the first `next()` and after the end, `"\n"` whatever the separator (`state.TextIterator.value.B1`); `Text.lines` at least 1 and line content never adding lines (`state.Text.lines.B1`); `sliceString` clipping, `to` default, `lineSep`, lone surrogates (`state.Text.sliceString.B1`-`B4`); `iterChangedRanges` default `individual` false (`.B1`); `ChangeDesc^fromJSON` both branches; `undirectionalRange` bidi level 0, no ordering, no goal column; `SelectionRange` flags and identity reuse in `map` (`state.SelectionRange.map.B3`); `codePointAt` and `fromCodePoint` (`DROP` facts) branches; `computeN` dependencies and update (`state.Facet.computeN.B3`, `.B6`); `Compartment.get` content and `undefined`; `EditorState.facet` default, static, on-demand and kept outputs; `RangeValue` constructor check and consumer sides (`state.RangeValue.eq.B3`, `state.RangeValue.startSide.B5`); `boundChange` absence, call position and exclusions (`state.RangeSet^compare.B6`). One bad-start behavior has no counterpart: V29.

#### Counts and verdict

Item 1: 264 inventory rows and 172 cm6 tests recounted; 901 behaviors, 750 test rows, 41 throws, 4,701 fixtures in 5 files cross-checked; 578 `derived:` texts compared with their fixtures; 535 tagged behaviors through the tag-fixture check, 6 exceptions checked by hand; 35 generators re-run, 0 differences; repeated texts compared with `fa7edc6` in 20 fields, 8 changed texts checked. Item 2: 28 items (74 behaviors, 42 tagged, tags and required fixtures checked both ways, 121 citations and 509 cited lines read), 3 `DROP` rows, 31 row and 3 file dispositions; 74 fixtures re-run independently, 0 differences; 20 linked test classifications; seed 4105's V22, V23 and O21 confirmed fixed at their rows, with class sweeps over all chunks: one V22-class remnant (V28), none for V23. Item 3: 29 sections compared, one gap (V29).

Mismatches: V24 (`state.Text.sliceString`, fractional positions missing), V25 (`state.SelectionRange.B1`, instance sources), V26 (`state.Facet.computeN`, non-iterable getter result), V27 (`state.RangeComparator.boundChange.B1`, `docview.ts` lines), V28 (`state:F0561`, V22 class), V29 (`state.combineConfig`, fresh result object). **Seed 4106 is not clean.**

## Coverage

Step B of `docs/parity/ferrum-state/plan.md`: the 33 sites of `raw/coverage.jsonl` as `python3 tools/spec_check.py ferrum-state` wrote them at commit 0ee34bb (`@codemirror/state` 6.7.6, mirror commit 651084c), in that order. A `branch` site is a V8 block range with count 0 after source mapping; its line is where the range starts. Probes and their scripts: `.scratch/coverage/` (`cov.sh` runs one file under V8 coverage and c8 as the check does; `raw0.py` and `mapr.mjs` read the check's raw V8 output in `.scratch/spec-check/v8/` and map compiled offsets back to the source).

How the 13 `artifact` rows were settled: tsx compiles each module of the package with esbuild to CommonJS (one compiled line holding the module), whose last statement is esbuild's export annotation `0&&(module.exports={...});`, never executed. In every run of the check, the module function of each file holds exactly one nested range with count 0 at its end (two in `charcategory.ts`, the other being its `catch`); mapping that range's start and end through the run's `source-map-cache` gives the site's line and column in each of the 13 files, the last source mapping before the annotation. Compiling `char.ts` and `charcategory.ts` with tsx's esbuild (`format: "cjs"`, `minifyWhitespace`, `keepNames`) shows the annotation as the final statement (`...;0&&(module.exports={codePointAt,codePointSize,findClusterBreak,fromCodePoint});`). The compiled offsets below are from the check's V8 output at 0ee34bb (`.scratch/coverage/mapr.mjs` maps them again from any later run's output).

| site | kind | outcome | evidence |
|---|---|---|---|
| `mirrors/cm6/state/src/change.ts:576` (SectionIter, closing brace) | branch | artifact | The line holds `}`, the end of class `SectionIter` and of the file; no statement or branch. The range is compiled offsets 12000-12062 of `change.ts`, the export annotation `0&&(module.exports={...})`, mapped to 576:0. |
| `mirrors/cm6/state/src/change.ts:562` (SectionIter.textBit) | branch | unreachable | The range is `&& !len ? Text.empty` (the right operand of `&&` and the `Text.empty` result); `Text.empty` needs `!len`, that is `len == 0`. `textBit` is a method of the unexported class `SectionIter` (change.ts:532) and its only caller is `composeSets` at change.ts:518, in the branch where `a.ins` is neither 0 (handled at :501) nor -1 (:511), so `a.len2 = a.ins` when `a.ins > 0`; and `b.len > 0` (`b.len == 0 && !b.done` is handled at :503, `b.done` throws at :507). So `len = Math.min(a.len2, b.len) > 0` for every section list a public constructor builds, and `Text.empty` is never the result. `!len` itself is evaluated only when `index >= inserted.length` for an insertion section of `setA`: `ChangeSet.of` (:341), `composeSets` (:512, :518, :521), `mapSet` (:456), `filter` (:280) and `fromJSON` (:370-372) store an entry with each section with `ins > 0`, and `invert` (:219-231) pushes one per insertion section; by reading (not run), a set inverted against a document shorter than it gets an insertion whose text is shorter or empty, which a later `mapSet` would drop (`addInsert` returns on empty text, :394), so `!len` may be reachable that way, `Text.empty` still not. Tried (`.scratch/coverage/p-change.ts`): the `@internal` `ChangeSet.createSet([0, 3], [])` composed with `ChangeSet.of({from: 3, insert: "x"}, 3)` evaluates `!len` and throws TypeError "Cannot read properties of undefined (reading 'slice')" at :563, the unreached range then being 562:40 (`Text.empty`); `createSet([0, -3, 0, -3], [])` composed with the same set (a.ins -3, so `a.len2 = a.len = 0`) never returned (cut off after 5 s): by reading, it calls `textBit(0)`, returns `Text.empty`, then `forward2(0)` and `forward(0)` make no progress. `Text.empty` is reached only through the `@internal` `createSet` with a negative `ins` other than -1 and -2, in a run that does not end; no fixture added. |
| `mirrors/cm6/state/src/change.ts:563` (SectionIter.textBit) | branch | unreachable | The range is the `undefined` result of `len == null ? undefined : this.off + len`. The only caller, change.ts:518 (`composeSets`), passes `len = Math.min(a.len2, b.len)`, a number (NaN at worst, and `NaN == null` is false), never null or undefined; `SectionIter` is not exported (change.ts:532), so there is no other caller. The `createSet` probes of the row above leave this range unreached. |
| `mirrors/cm6/state/src/char.ts:37` (codePointSize) | branch | artifact | The line holds `export function codePointSize(code)` with its body `return code < 0x10000 ? 1 : 2`; both sides of that conditional are reached (V8 ranges 1984-1986 and 1986-1988 of `char.ts`, counts 1393 and 600 in one generator's run of the check at 0ee34bb). The unreached range is compiled offsets 2028-2105, the export annotation `0&&(module.exports={codePointAt,codePointSize,findClusterBreak,fromCodePoint})`, mapped to 37:16 (the name `codePointSize`). A probe calling `codePointSize(5)`, `codePointSize(0x10000)` and `fromCodePoint` leaves the range unreached. |
| `mirrors/cm6/state/src/char.ts:31` (fromCodePoint) | line | not ported | `if (code <= 0xffff) return String.fromCharCode(code)`, in `fromCodePoint` (char.ts:30), item `state.cm6.214`, disposition `DROP` in `raw/inventory.jsonl`. |
| `mirrors/cm6/state/src/char.ts:32` (fromCodePoint) | line | not ported | `code -= 0x10000`, in `fromCodePoint` (char.ts:30), item `state.cm6.214`, disposition `DROP`. |
| `mirrors/cm6/state/src/char.ts:33` (fromCodePoint) | line | not ported | `return String.fromCharCode((code >> 10) + 0xd800, (code & 1023) + 0xdc00)`, in `fromCodePoint` (char.ts:30), item `state.cm6.214`, disposition `DROP`. |
| `mirrors/cm6/state/src/char.ts:34` (fromCodePoint) | line | not ported | `}`, the end of `fromCodePoint` (char.ts:30), item `state.cm6.214`, disposition `DROP`. |
| `mirrors/cm6/state/src/charcategory.ts:16` (module-level `wordChar`) | branch | unreachable | The range is `catch (_) {}` of `try { wordChar = new RegExp("[\\p{Alphabetic}\\p{Number}_]", "u") } catch (_) {}`, run once at module load. The constructor throws only on a JavaScript engine without Unicode property escapes in `u` regexps (ES2018); the node 22.23.4 the harness runs accepts it (`new RegExp(...).test("é")` is true). No input of any program reaches it: the statement runs before any call. Why it exists: for older JavaScript engines (the stack); evidence: the try/catch structure and the fallback in `hasWordChar`; no code comment or `CHANGELOG.md` entry found. |
| `mirrors/cm6/state/src/charcategory.ts:28` (makeCategorizer) | branch | artifact | The line holds `export function makeCategorizer(wordChars: string) {`, a declaration. The range is compiled offsets 1953-2002 of `charcategory.ts`, the export annotation `0&&(module.exports={CharCategory,makeCategorizer})`, mapped to 28:16. |
| `mirrors/cm6/state/src/charcategory.ts:20` (hasWordChar) | branch | unreachable | The range is the fallback after `if (wordChar) return wordChar.test(str)` (charcategory.ts:19), lines 20-25. `wordChar` is a module-private `let` (:15) assigned only at :16 and non-null whenever the `RegExp` constructor there succeeds, which it does on the harness's node 22.23.4 (row charcategory.ts:16); so `hasWordChar` always returns at :19. |
| `mirrors/cm6/state/src/charcategory.ts:21` (hasWordChar) | line | unreachable | `let ch = str[i]` inside the fallback loop of `hasWordChar`; reached only when `wordChar` is null, which it is not on an engine with Unicode property escapes (rows charcategory.ts:16 and :20). |
| `mirrors/cm6/state/src/charcategory.ts:22` (hasWordChar) | line | unreachable | `if (/\w/.test(ch) ... nonASCIISingleCaseWordChar.test(ch)))` in the fallback loop of `hasWordChar`; unreachable for the reason of rows charcategory.ts:16 and :20. |
| `mirrors/cm6/state/src/charcategory.ts:23` (hasWordChar) | line | unreachable | `return true` in the fallback loop of `hasWordChar`; unreachable for the reason of rows charcategory.ts:16 and :20. |
| `mirrors/cm6/state/src/charcategory.ts:24` (hasWordChar) | line | unreachable | `}`, the end of the fallback loop of `hasWordChar`; unreachable for the reason of rows charcategory.ts:16 and :20. |
| `mirrors/cm6/state/src/charcategory.ts:25` (hasWordChar) | line | unreachable | `return false` after the fallback loop of `hasWordChar`; unreachable for the reason of rows charcategory.ts:16 and :20. |
| `mirrors/cm6/state/src/column.ts:24` (findColumn) | branch | artifact | The line holds `export function findColumn(string, col, tabSize, strict?): number {`, a declaration. The range is compiled offsets 1523-1566 of `column.ts`, the export annotation `0&&(module.exports={...})`, mapped to 24:16. |
| `mirrors/cm6/state/src/config.ts:8` (combineConfig) | branch | artifact | The line holds `export function combineConfig<Config extends object>(`, a declaration. The range is compiled offsets 1470-1504 of `config.ts`, the export annotation `0&&(module.exports={combineConfig})`, mapped to 8:16. |
| `mirrors/cm6/state/src/extension.ts:31` (readOnly) | branch | artifact | The line holds `})`, the end of `export const readOnly = Facet.define<boolean, boolean>({...})` and of the file; its statement is reached at module load. The range is compiled offsets 1768-1899 of `extension.ts`, the export annotation `0&&(module.exports={...})`, mapped to 31:1. |
| `mirrors/cm6/state/src/facet.ts:577` (getAddr) | branch | artifact | The line holds `export function getAddr(state: EditorState, addr: number) {`, a declaration. The range is compiled offsets 11757-11875 of `facet.ts`, the export annotation `0&&(module.exports={...})`, mapped to 577:16. |
| `mirrors/cm6/state/src/index.ts:12` (re-export of `./text`) | branch | artifact | The line holds `export {Line, TextIterator, Text} from "./text"`, a re-export. The range is compiled offsets 2976-3461 of `index.ts`, the export annotation `0&&(module.exports={...})`, mapped to 12:39 (`"./text"`). |
| `mirrors/cm6/state/src/rangeset.ts:914` (findMinIndex) | branch | artifact | The line holds `function findMinIndex(value: RangeValue[], array: number[]) {`, a declaration. The range is compiled offsets 19621-19683 of `rangeset.ts`, the export annotation `0&&(module.exports={...})`, mapped to 914:9. |
| `mirrors/cm6/state/src/rangeset.ts:332` (RangeSet.map) | branch | fixture | Chunk `rangeset`, F7104, F7105, behavior `state.RangeSet.map.B12` (item `state.cm6.184`). D12 class: the range is `next \|\| RangeSet.empty`, taken only when the lower layers' `map` returns a falsy value; every `RangeSet` returns a `RangeSet` from `map` (rangeset.ts:304, :332) and every layer chain ends in `RangeSet.empty`, whose `nextLayer` is itself (:467, :482), so only a layer that is not a `RangeSet` reaches it: `RangeSet.join([s, fake])` with a plain object whose `map` returns null (F7104) or 0 (F7105). New op `layer.fake` (kinds `internal`: it stands in for the `@internal` `nextLayer`). |
| `mirrors/cm6/state/src/rangeset.ts:650` (LayerCursor.setRangeIndex) | branch | fixture | Chunk `rangeset`, F7100 (behavior `state.RangeSet^compare.B2`, item `state.cm6.188`) and F7101 (behavior `state.RangeSet^eq.B7`, item `state.cm6.189`). Not D12. The range is `this.chunkIndex++` in the skip loop, reached when a layer cursor finishes a chunk that is not shared and the next chunk is: 600 ranges (chunks 250, 250, 100), the set updated with a keep-all filter over [0, 3] (first chunk rebuilt, the other two kept by identity), then `RangeSet.compare` with marks (F7100) or `RangeSet.eq` with empty points (F7101; eq walks only chunks with maxPoint >= 0 and shares only chunks with maxPoint <= 0). Ops `set.of`, `set.update`, `compare`, `set.eq` (api); `set.chunkSources`, `set.chunk`, `chunk.countReads` (internal) observe the sharing. |
| `mirrors/cm6/state/src/rangeset.ts:693` (HeapCursor.startSide) | branch | fixture | Chunk `rangeset`, F7102, F7103, behavior `state.RangeSet^spans.B12` (item `state.cm6.190`). D12 class: the range is the `: 0` of `this.value ? this.value.startSide : 0`, read at rangeset.ts:809 (`SpanCursor.next`) only when `activeTo[minActive] == cursor.from`. With range values that are objects, a `HeapCursor`'s value is null only at its end, where `from` is 1e9 (:709-712, a `LayerCursor` ends at :630-632), and `minActive` never indexes a range ending at 1e9: `findMinIndex` (:914-922) skips ends above 1e9 and, on an end equal to 1e9 with no smaller end before it, reads `value[-1].endSide` and throws TypeError (probe: `spans` over a range [0, 1e9] and another set throws "Cannot read properties of undefined (reading 'endSide')"; positions at or beyond 1e9 are outside `RangeSet`'s domain, `state.cm6.187.d1`). Reached with a range value 0 (F7102) or "" (F7103) added by `RangeSetBuilder.add`. New op `builder.addValue` (kinds `api`). |
| `mirrors/cm6/state/src/selection.ts:239` (checkSelection) | branch | artifact | The line holds `export function checkSelection(selection: EditorSelection, docLength: number) {`, a declaration. The range is compiled offsets 5829-5895 of `selection.ts`, the export annotation `0&&(module.exports={...})`, mapped to 239:16. |
| `mirrors/cm6/state/src/selection.ts:87` (SelectionRange.extend) | branch | fixture | Chunk `change`, F7600, F7601, F7602, behavior `state.SelectionRange.extend.B2` (item `state.cm6.088`). Not D12. The range is the `from` result of `Math.abs(from - this.anchor) > Math.abs(to - this.anchor) ? from : to`: `from` and `to` both before the anchor (cursor 10 extended by 2-5 gives anchor 10, head 2). Op `range.extend` (api, identity). |
| `mirrors/cm6/state/src/state.ts:446` (Compartment.reconfigure) | branch | artifact | The line holds `Compartment.reconfigure = StateEffect.define<...>()`, the last statement of the file, reached at module load. The range is compiled offsets 8432-8464 of `state.ts`, the export annotation `0&&(module.exports={EditorState})`, mapped to 446:95 (the closing `)`). |
| `mirrors/cm6/state/src/text.ts:580` (clip) | branch | artifact | The line holds `function clip(text: Text, from: number, to: number) {`, a declaration; its two statements (:581-582) have no branch. The range is compiled offsets 12408-12438 of `text.ts`, the export annotation `0&&(module.exports={...})`, mapped to 580:9. |
| `mirrors/cm6/state/src/text.ts:203` (TextLeaf.replace) | branch | fixture | Chunk `text`, F7200, F7201, F7202, behaviors `state.Text.replace.B3`, `state.Text.replace.B5` (item `state.cm6.234`). Not D12. The range is `return super.replace(from, to, text)` when the inserted Text is not a leaf: a leaf document with a 40-line node inserted (ASCII, F7200; after "é" and an astral character, at UTF-16 position 3, F7201) or replacing the whole leaf (F7202). Ops `text.of`, `text.replace`, `text.desc`, `text.eq` (api), `text.className` (internal) to show the receiver and insert classes. |
| `mirrors/cm6/state/src/text.ts:321` (TextNode.scanIdentical) | branch | fixture | Chunk `text`, F7203, F7204, behaviors `state.Text.eq.B5`, `state.Text.eq.B4` (item `state.cm6.238`). Not D12. The range is `return 0` when the other Text is not a node; `Text.eq` calls `scanIdentical` only after equal length and line counts (text.ts:87-89), a node holds at least 32 lines (`TextNode.from`, :336-340) and a leaf at most 32, so it needs a 32-line node against a 32-line leaf: a 33-line document with its first line deleted, compared with `Text.of` of the same 32 lines (true both ways, F7203) or of 32 lines of the same length with line 31 different (false both ways, F7204). |
| `mirrors/cm6/state/src/text.ts:326` (TextNode.scanIdentical) | branch | fixture | Chunk `text`, F7205, behavior `state.Text.eq.B5` (item `state.cm6.238`). Not D12. The range is `return length` when one side's children run out with every child identical: `doc.slice(0)` of a 2000-line document is a new root over the same children (`text.sharedChildren` all true), and `eq` is true both ways. |
| `mirrors/cm6/state/src/transaction.ts:405` (asArray) | branch | artifact | The line holds `export function asArray<T>(value: undefined \| T \| readonly T[]): readonly T[] {`, a declaration. The range is compiled offsets 7793-7906 of `transaction.ts`, the export annotation `0&&(module.exports={...})`, mapped to 405:16. |

## Conformance step 4: the re-check of step 3's verdicts

The sample: `python3 tools/conf_check.py ferrum-state recheck --seed 20261126` at 658d643 (M30, `plan.md` "Conformance" step 4): 203 of the 1,253 lines that close a question. The rows: `raw/recheck.jsonl`. Each run's counts below are the output of `recheck --results raw/recheck.jsonl --unit <unit>`; the consultant classifies every row that is not `agree` after the runs, before any rate is used.

### U2, the pilot (verifier, 2026-11-26)

```
lines 1627; pool 1253 (findings, item lines and replayer:core left out); by kind {'test': 197, 'hazard': 681, 'panic': 36, 'sentinel': 152, 'branch': 38, 'mutant': 39, 'shared': 108, 'line': 1, 'behavior': 1}
all: 32 rows; branch agree 1, hazard agree 14, hazard later decision 1, hazard overturn 2, mutant agree 3, panic agree 1, panic overturn 1, sentinel agree 3, test agree 6
run 1d41c6e conformance(ferrum-state): step 3, U2 hazards of ChangeDesc, ChangeSet, MapMode, ChangeSpec done; Q138: 8 rows; hazard agree 3, hazard overturn 1, panic overturn 1, sentinel agree 3
run 3b061c5 conformance(ferrum-state): step 3, U2 tests run: 6 rows; test agree 6
run 60726ac conformance(ferrum-state): step 3, U2 hazards run stopped at the usage limit, 13 lines kept: 4 rows; hazard agree 4
run bb051c6 conformance(ferrum-state): step 3, U2 gaps of change.rs: 3 rows; branch agree 1, mutant agree 2
run d35c6e3 conformance(ferrum-state): step 3, U2 gaps of selection.rs; U2 done; M28: 1 rows; mutant agree 1
run eb1e4d9 conformance(ferrum-state): step 3, U2 hazards of EditorSelection and SelectionRange done; U2 hazards complete: 10 rows; hazard agree 7, hazard later decision 1, hazard overturn 1, panic agree 1
the six runs of M28: 14 rows; branch agree 1, hazard agree 7, hazard later decision 1, hazard overturn 1, mutant agree 3, panic agree 1
hazard, panic, shared, sentinel of runs above 200,000 (M28 runs apart): 8 rows; hazard agree 3, hazard overturn 1, panic overturn 1, sentinel agree 3
hazard, panic, shared, sentinel of runs below 200,000 (M28 runs apart): 4 rows; hazard agree 4
```

Not `agree`: `raw/conformance-change.jsonl:74` `state.ChangeDesc.length.B1:h1` overturn low (`EXCLUDED` by D11 (b), not `EXERCISED`); `:115` `src/change.rs:1012` overturn low (the `# Panics` texts of `ChangeSet::map`, `ChangeSet::map_desc` and `ChangeDesc::map_desc` omit the equal-length case of `state.cm6.156.d2`); `:178` `state.SelectionRange.B2:h1` overturn low (no fixture or test reaches `checkSelection` with a `from > to` range); `:197` `state.EditorSelection^create.B6:h1` later decision (Q137 makes a constructor's refusal `EXCLUDED`). Noted by the re-checker on lines that stand: `src/change.rs:515`, already a finding, also has a silent consequence (`ChangeSet::of(ChangeSpec::List(vec![]), usize::MAX, None)` returns a set of length 0 with no panic); the definitions of `CHANGED` disagree (M31).

### U3, part a: 21 hazard and branch lines (verifier, 2026-11-26)

```
lines 1627; pool 1253 (findings, item lines and replayer:core left out); by kind {'test': 197, 'hazard': 681, 'panic': 36, 'sentinel': 152, 'branch': 38, 'mutant': 39, 'shared': 108, 'line': 1, 'behavior': 1}
all: 21 rows; branch agree 4, hazard agree 17
run 342e254 conformance(ferrum-state): step 3, U3 gaps part C: 3 rows; branch agree 3
run c118331 conformance(ferrum-state): step 3, U3 hazards of RangeSet; Q139: 10 rows; hazard agree 10
run c9f4511 conformance(ferrum-state): step 3, U3 hazards of the other groups and the lists; Q140: 7 rows; hazard agree 7
run cba4763 conformance(ferrum-state): step 3, U3 gaps part B: 1 rows; branch agree 1
the six runs of M28: 10 rows; hazard agree 10
hazard, panic, shared, sentinel of runs above 200,000 (M28 runs apart): 7 rows; hazard agree 7
hazard, panic, shared, sentinel of runs below 200,000 (M28 runs apart): 0 rows; 
checks passed
```

All 21 agree. Noted on lines that stand: `raw/conformance-rangeset.jsonl:120` cites `src/change.rs:229` for the `assoc < 0` test, which is at `:226-227` at c08e6da; `:112`'s exclusion rests on the contract of `state.cm6.229.d1` (a `RangeValue` with interior mutability compiles); for `:309` the re-checker printed the recorded line in the same command as its reading of the callers, after settling the verdict.

### U3, part b: 22 test, sentinel and mutant lines (verifier, 2026-11-26)

```
lines 1627; pool 1253 (findings, item lines and replayer:core left out); by kind {'test': 197, 'hazard': 681, 'panic': 36, 'sentinel': 152, 'branch': 38, 'mutant': 39, 'shared': 108, 'line': 1, 'behavior': 1}
all: 22 rows; mutant agree 4, mutant overturn 1, sentinel agree 7, test agree 10
run 342e254 conformance(ferrum-state): step 3, U3 gaps part C: 1 rows; mutant agree 1
run 3af890d conformance(ferrum-state): step 3, U3 tests run; M28 widened: 10 rows; test agree 10
run c9f4511 conformance(ferrum-state): step 3, U3 hazards of the other groups and the lists; Q140: 7 rows; sentinel agree 7
run cba4763 conformance(ferrum-state): step 3, U3 gaps part B: 2 rows; mutant agree 1, mutant overturn 1
run de2039f conformance(ferrum-state): step 3, U3 gaps part A (the G5 case is a replayer conversion): 2 rows; mutant agree 2
the six runs of M28: 10 rows; test agree 10
hazard, panic, shared, sentinel of runs above 200,000 (M28 runs apart): 7 rows; sentinel agree 7
hazard, panic, shared, sentinel of runs below 200,000 (M28 runs apart): 0 rows; 
checks passed
```

Not `agree`: `raw/conformance-rangeset.jsonl:319` `src/rangeset.rs:1082:46 replace + with - in RangeSetBuilder<T>::add_chunk` overturn low (recorded `EQUIVALENT MUTANT`; a filter that drops the range after a chunk taken whole lets a later range with `from` after `to`, stored as given by `state.cm6.201.d1`, start before the chunk's end, and the mutant moves it to the first layer, so `iter` yields it last: 249 ranges `[100+i, 101+i]`, then `L [349,50]`, `X1 [60,30]`, `Y [40,45]`, filter dropping `X1` over 0 to 99; probe `.scratch/verify-recheck/u3-probe`, `add1082`). The re-checker's sentinel row of `:210` (`src/rangeset.rs:867`) was written after the recorded line appeared in one of its greps, the verdict reached before (its evidence says so). The probe also kills `:1150:41` and `:1152:21`, which step 3 recorded as findings.

### U1, part a2: 22 hazard lines (rechecker, 2026-11-27)

The first run under M32's tools (128,966 tokens against 135,000). `recheck-audit` shows all 22 rows first seen through their reveal, after a fix of the audit: it had taken each recorded line's first 48-character piece of evidence, and on four lines that piece was a phrase step 3 wrote on many (`Input excluded by type (D12, …`), which the reveal of `:184` showed; it now takes a piece no other recorded line holds (118 of 1,627 lines have none and are matched by their id and verdict only).

```
lines 1627; pool 1253 (findings, item lines and replayer:core left out); by kind {'test': 197, 'hazard': 681, 'panic': 36, 'sentinel': 152, 'branch': 38, 'mutant': 39, 'shared': 108, 'line': 1, 'behavior': 1}
order shown: tool 22; derivations the reveal corrected (derived differs, outcome agree): 4
all: 22 rows; hazard agree 21, hazard overturn 1
run fc3cef5 conformance(ferrum-state): step 3, U1 hazards of Text and Line; Q137: 22 rows; hazard agree 21, hazard overturn 1
the six runs of M28: 0 rows; 
hazard, panic, shared, sentinel of runs above 200,000 (M28 runs apart): 0 rows; 
hazard, panic, shared, sentinel of runs below 200,000 (M28 runs apart): 22 rows; hazard agree 21, hazard overturn 1
checks passed
```

Not `agree`: `raw/conformance-text.jsonl:212` `state.Text.iterRange.B2:h1` overturn low (recorded `EXERCISED`; bounds above the length take every `usize` by D17, cm6 only compares them, `mirrors/cm6/state/src/text.ts:480-503`, and Ferrum casts them `as isize` at `src/text.rs:1051-1052`, so `iter_range(0, usize::MAX)`, `(0, isize::MAX + 1)`, `(10, usize::MAX)` and `(usize::MAX, 0)` yield nothing where cm6 yields the range cut to the document; the compared fixtures go to 100; probe `.scratch/recheck-U1-a2/probe`; the recorded evidence names the cast as the file's sentinel finding, `conformance/lists.md:227-228`, and says no compared fixture runs a reverse range from past the end, where F1518, `iterRange(100, 15)`, is one). The four derivations the reveal corrected (`:173`, `:177`, `:228` under D11 (b) and `state.cm6.229.d1`; `:197` under D1) were `EXCLUDED` where step 3 wrote `EXERCISED` by a written test asserting the decided result (`written_text.rs::text_of_copies_its_input`, `text_children_are_the_same_nodes_on_every_call`, `text_slice_inside_a_character_panics`, each re-run and passing): Q145. `:173` cites `src/text.rs:448` and `:450` for `:447` and `:449`.

### U1, part b: 13 hazard, 4 branch and 1 behavior lines (rechecker, 2026-11-27)

159,409 tokens against 120,000 (1.33; the per-line part 109,409 against 69,660, 1.57: the run compared every Unicode code point's word category between Rust 1.97, Unicode 17.0.0, and Node 22.23.5, Unicode 17.0, 149,107 word code points equal, for `:284`). `recheck-audit` shows all 18 rows first seen through their reveal.

```
lines 1627; pool 1253 (findings, item lines and replayer:core left out); by kind {'test': 197, 'hazard': 681, 'panic': 36, 'sentinel': 152, 'branch': 38, 'mutant': 39, 'shared': 108, 'line': 1, 'behavior': 1}
order shown: tool 18; derivations the reveal corrected (derived differs, outcome agree): 1
all: 18 rows; behavior agree 1, branch agree 3, branch overturn 1, hazard agree 12, hazard overturn 1
run 50edba7 conformance(ferrum-state): step 3, the rest of U1 stopped at its stop line; M27: 4 rows; branch agree 3, branch overturn 1
run 7efee43 conformance(ferrum-state): step 3, the verifier of U1 text; Q136, M25, M26: 1 rows; behavior agree 1
run ccacc71 conformance(ferrum-state): step 3, U1 hazards of the other groups and the lines after Q136; U1 done: 13 rows; hazard agree 12, hazard overturn 1
the six runs of M28: 13 rows; hazard agree 12, hazard overturn 1
hazard, panic, shared, sentinel of runs above 200,000 (M28 runs apart): 0 rows; 
hazard, panic, shared, sentinel of runs below 200,000 (M28 runs apart): 0 rows; 
checks passed
```

Not `agree`: `raw/conformance-text.jsonl:157` branch `src/text.rs:744:16` overturn low (recorded `UNREACHABLE`; a raw cursor passes an empty line without yielding a value, so `Text::of(["x", "", "yz"]) == Text::of(["x", "y", "z"])`, both of length 5 and 3 lines, reaches `a.line_break != b.line_break` true at the third step; the result is the same as the value comparison would give, and no check runs that input; probe `.scratch/recheck-U1-b/probe`). `:251` hazard `state.findClusterBreak.B4:h2` overturn low (recorded `EXERCISED` by `find_cluster_break_inside_a_character_panics`, which passes and asserts D1's panic, not cm6's repair of a position inside a character: `EXCLUDED` by D1, `assert_char_boundary` at `src/char.rs:198`; the same split as Q145). The one corrected derivation, `:284` `state.CharCategory.B2:h1`, asked for a suite test comparing Unicode data where `state.cm6.166.d1` makes it a comparison at conformance. Notes in `settled`: `:1` the re-checker's repro has a wrong byte `to`; `:155` cm6 clips `from` too (`mirrors/cm6/state/src/text.ts:212`); `:250` the same verdict by the forward walks; `:297` the recorded line cites a written test the re-checker had not found. The hook refused a recursive `grep` from `crates/ferrum-state` and from `conformance/`, and a `cd` into `raw/`; the re-checker read `raw/decisions.jsonl` by its path, which the hook allows.

### U1, part c: 5 test, 1 mutant and 14 list lines (rechecker, 2026-11-27)

108,575 tokens against 123,100 (0.88). `recheck-audit` shows all 20 rows first seen through their reveal; every derivation equal to the recorded verdict.

```
lines 1627; pool 1253 (findings, item lines and replayer:core left out); by kind {'test': 197, 'hazard': 681, 'panic': 36, 'sentinel': 152, 'branch': 38, 'mutant': 39, 'shared': 108, 'line': 1, 'behavior': 1}
order shown: tool 20; derivations the reveal corrected (derived differs, outcome agree): 0
all: 20 rows; mutant agree 1, panic agree 4, sentinel agree 6, sentinel later decision 3, shared agree 1, test agree 5
run 7efee43 conformance(ferrum-state): step 3, the verifier of U1 text; Q136, M25, M26: 20 rows; mutant agree 1, panic agree 4, sentinel agree 6, sentinel later decision 3, shared agree 1, test agree 5
the six runs of M28: 0 rows; 
hazard, panic, shared, sentinel of runs above 200,000 (M28 runs apart): 0 rows; 
hazard, panic, shared, sentinel of runs below 200,000 (M28 runs apart): 14 rows; panic agree 4, sentinel agree 6, sentinel later decision 3, shared agree 1
checks passed
```

Not `agree`: three sentinel lines are `later decision`, their `SAFE` written at 7efee43 (2026-11-24) before D17 (2db9bf2, 2026-11-26) and holding only by it: `raw/conformance-text.jsonl:83` (`src/text.rs:335`, `slice`: `from as isize` wraps above `isize::MAX`; a document that long cannot be built by doubling, 7.8 GB resident at about 2e10 bytes), `:90` (`src/text.rs:645`, `replace_general`: the clip does not bound the value), `:96` (`src/text.rs:739`, `Text`'s `PartialEq`: the recorded reason `start <= len` is wrong, `start` reaches `len + 1`: `e = d.slice(0, d.len())` on a 200-line document gives a top node whose 7 children are shared with `d`, and the forward sum at `src/text.rs:719` is 20,200 for a length of 20,199). `:73` (`src/text.rs:535`) agrees; its reason names two of the three callers of `line_inner`, the third, `is_char_boundary` at `src/text.rs:469-472`, checks the bound too.

Seen outside the part, and not among step 3's lines of `raw/conformance-text.jsonl` (the orchestrator's search of its 33 findings): `src/text.rs` has no check of D17's bound where a length is built (`replace_general` `:650`, `replace_inner` `:608`), where D17 asks a call that would make a longer text to panic; `Text::line_at`'s `# Panics` (`src/text.rs:267-268`) gives `Invalid position …` for a position off a character boundary, where the code panics with `Position <pos> is not on a character boundary of the document` (`not_a_boundary`, `:478-480`). The cast of `iter_range`'s bounds it also reports is step 3's finding `:104` and `:105`. Probe: `.scratch/recheck-U1c/probe`.

### U4a: 16 hazard, 3 test, 1 mutant, 1 branch and 6 list lines (rechecker, 2026-11-27)

139,722 tokens against 154,200 (0.91). `recheck-audit` shows all 27 rows first seen through their reveal; every derivation equal to the recorded verdict where they agree.

```
lines 1627; pool 1253 (findings, item lines and replayer:core left out); by kind {'test': 197, 'hazard': 681, 'panic': 36, 'sentinel': 152, 'branch': 38, 'mutant': 39, 'shared': 108, 'line': 1, 'behavior': 1}
order shown: tool 27; derivations the reveal corrected (derived differs, outcome agree): 0
all: 27 rows; branch agree 1, hazard agree 16, mutant agree 1, panic agree 2, sentinel agree 1, shared agree 2, shared overturn 1, test agree 2, test overturn 1
run 04f24b8 conformance(ferrum-state): step 3, U4a hazards of the other groups and the lists; Q142, M29: 15 rows; hazard agree 9, panic agree 2, sentinel agree 1, shared agree 2, shared overturn 1
run 449481e conformance(ferrum-state): step 3, U4a hazards of Facet; Q141: 7 rows; hazard agree 7
run 658d643 conformance(ferrum-state): step 3, U4a and U4b gaps; step 3 done: 2 rows; branch agree 1, mutant agree 1
run fec1e11 conformance(ferrum-state): step 3, U4a tests run: 3 rows; test agree 2, test overturn 1
the six runs of M28: 0 rows; 
hazard, panic, shared, sentinel of runs above 200,000 (M28 runs apart): 22 rows; hazard agree 16, panic agree 2, sentinel agree 1, shared agree 2, shared overturn 1
hazard, panic, shared, sentinel of runs below 200,000 (M28 runs apart): 0 rows; 
checks passed
```

Not `agree`: `raw/conformance-facet.jsonl:213` shared `src/facet.rs:455` (`compute_n`) overturn high (recorded `SAFE`, "a trait bound, not state; the status is per state"; the getter it keeps is given the state under construction, which it can clone to another thread: a thread spawned by the getter reads a facet not yet computed, computes the slot itself and returns `[1]` with no panic, where `design.md` §6 (Q142) asks for the panic "A state under construction is read from a thread that is not building it", a message found nowhere in `src/`; and the building thread reading a slot the other thread is computing makes `EditorState::create` panic with "Cyclic dependency between fields and/or facets" at `src/facet.rs:1282` with no cycle; probe `.scratch/recheck-U4a/probe213`. The missing guard is step 3's finding at `raw/conformance-state.jsonl:349` to `:372` (`src/state.rs:57`, `:59`, `:62`, `:643` to `:645`) and the mutant line `raw/conformance-facet.jsonl:266`; this line passed it, and every slot callback reaches it). `:10` test `test_cm6_facet_10_can_specify_a_dependency_on_the_document` overturn low (recorded `EQUIVALENT`; `cm6_facet.rs:176-178` carries three `// literal` comments, `"doc"` as `Slot::Doc` by N17 and `count` as an `AtomicI64` by D14 and D6, which M31 calls `CHANGED`; the test passes and asserts cm6's three values, `test-facet.ts:66-74`).

### U4b, part a: 23 hazard lines and 1 line (rechecker, 2026-11-27)

158,341 tokens against 143,200 (1.11). `recheck-audit` shows all 24 rows first seen through their reveal, after a second fix of its piece of evidence: on `raw/conformance-state.jsonl:103` the piece was a quote of cm6's source (`mirrors/cm6/state/src/state.ts:326`, `Object.prototype.hasOwnProperty.call(map, phrase)`), which the run read on purpose; the piece is now one found neither in another recorded line nor in any file the hook lets a re-checker read (of the 138 rows so far, 10 have none and are matched by id and verdict only).

```
lines 1627; pool 1253 (findings, item lines and replayer:core left out); by kind {'test': 197, 'hazard': 681, 'panic': 36, 'sentinel': 152, 'branch': 38, 'mutant': 39, 'shared': 108, 'line': 1, 'behavior': 1}
order shown: tool 24; derivations the reveal corrected (derived differs, outcome agree): 0
all: 24 rows; hazard agree 23, line agree 1
run 0081109 conformance(ferrum-state): step 3, U4b hazards run H1: 11 rows; hazard agree 11
run 0ef58be conformance(ferrum-state): step 3, U4b hazards run H3: 1 rows; hazard agree 1
run 442f5cc conformance(ferrum-state): step 3, U4b hazards run H2; Q143: 11 rows; hazard agree 11
run 658d643 conformance(ferrum-state): step 3, U4a and U4b gaps; step 3 done: 1 rows; line agree 1
the six runs of M28: 0 rows; 
hazard, panic, shared, sentinel of runs above 200,000 (M28 runs apart): 23 rows; hazard agree 23
hazard, panic, shared, sentinel of runs below 200,000 (M28 runs apart): 0 rows; 
checks passed
```

All agree, every derivation equal to the recorded verdict. Noted: no fixture or test gives `EditorState::from_json` a `fields` key present with the JSON value `null` (`raw/conformance-state.jsonl:181`, `state.EditorState^fromJSON.B9:h2`); `src/state.rs:361` reads it with `json.get`, which gives `Some(Null)` and makes an initializer as cm6's `hasOwnProperty` does, and no check would catch a change that took a null value for an absent one.

### U4b, part b: 4 test and 11 list lines (rechecker, 2026-11-27)

87,988 tokens against 103,700 (0.85). `recheck-audit` shows all 15 rows first seen through their reveal.

```
lines 1627; pool 1253 (findings, item lines and replayer:core left out); by kind {'test': 197, 'hazard': 681, 'panic': 36, 'sentinel': 152, 'branch': 38, 'mutant': 39, 'shared': 108, 'line': 1, 'behavior': 1}
order shown: tool 15; derivations the reveal corrected (derived differs, outcome agree): 0
all: 15 rows; panic agree 2, sentinel agree 1, shared agree 8, test agree 4
run 0ef58be conformance(ferrum-state): step 3, U4b hazards run H3: 11 rows; panic agree 2, sentinel agree 1, shared agree 8
run e750922 conformance(ferrum-state): step 3, U4b tests run: 4 rows; test agree 4
the six runs of M28: 0 rows; 
hazard, panic, shared, sentinel of runs above 200,000 (M28 runs apart): 11 rows; panic agree 2, sentinel agree 1, shared agree 8
hazard, panic, shared, sentinel of runs below 200,000 (M28 runs apart): 0 rows; 
checks passed
```

All agree, every derivation equal to the recorded verdict; nothing was re-run. The sentinel `src/transaction.rs:508` (`SAFE`) rests, on both sides, on a deduction that no system clock comes near `i64::MAX` milliseconds; no source of an operating system is mirrored.

### U3, redone: 17 hazard, 4 branch and 1 sentinel lines (rechecker, 2026-11-27)

The lines of U3's earlier parts whose agreements showed no order (M32; those rows are in `raw/recheck-not-blind.jsonl`). 148,805 tokens against 134,500 (1.11). `recheck-audit` shows all 22 rows first seen through their reveal.

```
lines 1627; pool 1253 (findings, item lines and replayer:core left out); by kind {'test': 197, 'hazard': 681, 'panic': 36, 'sentinel': 152, 'branch': 38, 'mutant': 39, 'shared': 108, 'line': 1, 'behavior': 1}
order shown: tool 22; derivations the reveal corrected (derived differs, outcome agree): 2
all: 22 rows; branch agree 4, hazard agree 17, sentinel agree 1
run 342e254 conformance(ferrum-state): step 3, U3 gaps part C: 3 rows; branch agree 3
run c118331 conformance(ferrum-state): step 3, U3 hazards of RangeSet; Q139: 10 rows; hazard agree 10
run c9f4511 conformance(ferrum-state): step 3, U3 hazards of the other groups and the lists; Q140: 8 rows; hazard agree 7, sentinel agree 1
run cba4763 conformance(ferrum-state): step 3, U3 gaps part B: 1 rows; branch agree 1
the six runs of M28: 10 rows; hazard agree 10
hazard, panic, shared, sentinel of runs above 200,000 (M28 runs apart): 8 rows; hazard agree 7, sentinel agree 1
hazard, panic, shared, sentinel of runs below 200,000 (M28 runs apart): 0 rows; 
checks passed
```

All agree. Two derivations the reveal corrected, each shown wrong by the re-checker's own re-run: `raw/conformance-rangeset.jsonl:327` branch `src/rangeset.rs:1609:69` (derived `FINDING`; the probe's mark `[0,10]` with sides 1 and -1 and point `[5,10]` with -1 and 1 through `RangeSet::spans` leave the mark out, but `SpanCursor::forward`, `src/rangeset.rs:1498-1505`, cm6 `rangeset.ts:777-779`, removes it before `active_for_point` runs, so the outcome at `:1609` is not reached: `UNREACHABLE` stands); `:210` sentinel `src/rangeset.rs:867` (derived `FINDING`; `spans` with `to = usize::MAX` over a point `[0,3]` and a mark `[5,8]` reports `point(0, 18446744073709551615, p)` and returns 1 at once, where `to = 999_999_999` gives the point at `(0,3)`, three spans and 0; the wrap is the cast at `:849`, step 3's finding at `:203`, and `:867` gives back the caller's own bits: `SAFE` stands). Probe `.scratch/recheck-U3/probe`.

### U2, redone: 14 hazard, 6 test, 3 mutant, 3 sentinel, 1 branch and 1 panic lines (rechecker, 2026-11-27)

The lines of U2's pilot whose agreements showed no order (M32; those rows are in `raw/recheck-not-blind.jsonl`). 162,597 tokens against 163,500 (0.99), one attempt cut once by the usage limit and resumed with `SendMessage`. `recheck-audit` shows all 28 rows first seen through their reveal.

```
lines 1627; pool 1253 (findings, item lines and replayer:core left out); by kind {'test': 197, 'hazard': 681, 'panic': 36, 'sentinel': 152, 'branch': 38, 'mutant': 39, 'shared': 108, 'line': 1, 'behavior': 1}
order shown: tool 28; derivations the reveal corrected (derived differs, outcome agree): 1
all: 28 rows; branch overturn 1, hazard agree 14, mutant agree 2, mutant overturn 1, panic agree 1, sentinel agree 3, test agree 6
run 1d41c6e conformance(ferrum-state): step 3, U2 hazards of ChangeDesc, ChangeSet, MapMode, ChangeSpec done; Q138: 6 rows; hazard agree 3, sentinel agree 3
run 3b061c5 conformance(ferrum-state): step 3, U2 tests run: 6 rows; test agree 6
run 60726ac conformance(ferrum-state): step 3, U2 hazards run stopped at the usage limit, 13 lines kept: 4 rows; hazard agree 4
run bb051c6 conformance(ferrum-state): step 3, U2 gaps of change.rs: 3 rows; branch overturn 1, mutant agree 1, mutant overturn 1
run d35c6e3 conformance(ferrum-state): step 3, U2 gaps of selection.rs; U2 done; M28: 1 rows; mutant agree 1
run eb1e4d9 conformance(ferrum-state): step 3, U2 hazards of EditorSelection and SelectionRange done; U2 hazards complete: 8 rows; hazard agree 7, panic agree 1
the six runs of M28: 12 rows; branch overturn 1, hazard agree 7, mutant agree 2, mutant overturn 1, panic agree 1
hazard, panic, shared, sentinel of runs above 200,000 (M28 runs apart): 6 rows; hazard agree 3, sentinel agree 3
hazard, panic, shared, sentinel of runs below 200,000 (M28 runs apart): 4 rows; hazard agree 4
checks passed
```

26 agree, 2 overturns, both low, both in `SectionIter::text_bit` (`src/change.rs:1067`), and both on step 3's claim that every builder stores the text of an insertion section:

- `raw/conformance-change.jsonl:261`, mutant `src/change.rs:1067:50` (`&&` to `||`): recorded `EQUIVALENT MUTANT`, re-checked `FINDING`. `invert` on a shorter document stores an empty text for an insertion, and `map` drops it (`add_insert` skips empty values, as cm6's `addInsert` does). With `inv = of([{from:2,to:4,insert:"abc"}],6).invert(Text::of(["ab"]))`, `m = inv.map(of([{from:0,insert:"z"}],7), false)` and `m.compose(of([{from:7,insert:"q"}], m.new_length()))`, the crate panics (index out of bounds; cm6 throws a TypeError on `inserted[1].slice`, `change.ts:557-558`, read and not run in the harness), and the mutant returns `[3,[3,""],2,[0,"q"]]` (`mutant-probe change --probe .scratch/recheck-U2-r/probe`). No check forbids it.
- `:250`, branch `src/change.rs:1067:12` (`index >= self.inserted.len()` never true): recorded `UNREACHABLE`, re-checked `FINDING`; the same input reaches it, and no check runs it.

One derivation the reveal corrected: `:54`, test `test_cm6_selection_02` (derived `EQUIVALENT`; a cm6 default written out under a `// literal` comment is a difference of argument, so `CHANGED` stands).

Beyond the part, for the consultant: the same probe shows mutant `src/change.rs:1067:57` (`:262`, recorded `EQUIVALENT MUTANT`) differing on that input; the hazard line `state.ChangeSet.B1:h1` (`:98`) and the sentinel `src/change.rs:1070` (`:151`) rest on the same claim; `ChangeSet::of` casts `length: usize` with `as isize` and no D17 check (`src/change.rs:514`): `ChangeSet::of(ChangeSpec::List(vec![]), usize::MAX, None)` returns a set of length 0 and new length 0 (run by the orchestrator in a probe on the crate at 290e411); `test_cm6_change_32` writes `map(&set0, false)`, a cm6 default, with no `// literal` comment, while its recorded `EQUIVALENT` and line 54's `CHANGED` read the same kind of difference differently.

## Improvement delta: state.imp.001

Run V1 of `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 5 (verifier, 2026-12-12): the reference d5eb7cd, the tests 53e7b1e, b12454b and 6aaba4a, the code 6c79c13 and 18c511e, read against the row `state.imp.001` of `raw/improvements.jsonl` and against `@marijn/find-cluster-break` 1.0.4. Line numbers refer to 18c511e (the patch's to `docs/parity/ferrum-state/oracle/improvements/state.imp.001/patch`). Probes and outputs: `.scratch/delta/step3/imp001/v1/`. Offsets of cm6 are UTF-16 units, Ferrum's are bytes (D1).

**Result.** 42 items checked (point 1: 6; point 2: 3; point 3: 4; point 4: 26 claims in five lines; point 5: 3 texts). 5 mismatches, all low (12%), none high: the code does what the patch does on every input tried, and no fixture or test outside the row moved. The five are texts that state more or other than what cm6 and Ferrum do: V1-1 in the row, V1-2 to V1-5 in `cm6 deviation:` lines.

### 1. The patch writes what `better` says, and nothing else: agree, with V1-1

- Applied with `patch -p0` to a fresh copy of `.harness/state/node_modules/@marijn/find-cluster-break/dist/index.cjs`, the patch gives byte for byte the file of `.scratch/patches/ferrum-state/state.imp.001.improve/`. That built `dist/index.cjs` matches `mirrors/marijn/find-cluster-break/src/index.js` apart from the module wrapping and the unused `check` function.
- **Boundaries.** They come from `Intl.Segmenter("und", {granularity: "grapheme"})` over the whole string (patch `clusterBreaks`). Node 22.23.5 reports ICU 78.3 and Unicode 17.0. Re-running `gbt.ts` on the patched copy reproduces the committed `gbt.out` exactly (`diff` empty). It ends "766 test lines: 766 agree, 0 disagree; 18 lines changed by the tailoring (18 of them agree)". The committed `GraphemeBreakTest-17.0.0.txt` is byte-identical to `mirrors/unicode-ucd/unicodetools/data/ucd/17.0.0/auxiliary/GraphemeBreakTest.txt`.
- **Tailoring.** At patch:52, `prev == ZWJ && !isControl(next)` clears the boundary. `controlRanges` has 17 ranges, and they are exactly the lines `; CR`, `; LF` and `; Control` of `mirrors/unicode-ucd/unicodetools/data/ucd/17.0.0/auxiliary/GraphemeBreakProperty.txt`, merged. In 17.0 no surrogate code point is Control.
- **`includeExtending == false`.** Patch:54 reads `isBreak[i] = !(!isBreak[i] && (CR LF || prev == ZWJ || next == ZWJ || RI RI))`. So a position is joined only where the tailored rule joins it and one of the three conditions holds, which is the wording of `better`. Positions inside a surrogate pair are never boundaries.
- **"Strictly after or before `pos`, else `pos`".** The forward search scans `pos + 1 ..= length`, the backward one `pos - 1 ..= 0`, and both return `pos` when nothing is found. Ends 0 and `length` are always boundaries.
- **cm6's own path.** Patch:15 sends every `pos` that is not an integer in `0..=length` to the package's unchanged `nextClusterBreak`/`prevClusterBreak`.
- **V1-1 (low): the row's `reference` is narrower than the patch.** The row says cm6's path is kept for "`pos > length`". The patch keeps it for every `pos` outside `0..=length` or not an integer.
  - **What the narrower reading would move.** A copy of the patched harness with the guard changed to `if (pos > str.length)` (`.scratch/delta/step3/imp001/v1/narrow/`) was replayed through `tools/cm6/replay.ts` on all five chunks (`replay-narrow.out`, `narrow-summary.out`). It differs from the recorded output in 249 `text` fixtures, against the patch's 133. That is 116 more, none in the other chunks.
  - **What the 116 are.** 18 name no behavior of the row: F0070 (B12), and F0097, F0098, F0101, F0102, F0104, F0150, F6097, F7023, F7025, F7026, F7028, F7029, F7030, F7032, F7034, F7035, F7036 (B15). The other 98 are fixtures of the generator `oracle/cm6/text/gen-char.ts`, which calls `findClusterBreak` at -1 (`fwdMinus1`, `bwdMinus1`). They also name B3, B4, B8, B11 of `state.findClusterBreak` and `state.codePointAt`/`state.codePointSize` behaviors outside the row.
  - **Reproduction.** `findClusterBreak("ab", -1)` is 1 on plain cm6, 1 on the patched cm6 and 0 under the narrower reading. Backward from -1 it is 0, 0 and -1. `findClusterBreak("abc", 1.5)` is 2.5, 2.5 and 1.5 (`repro-cm6.out`). Ferrum has no counterpart, since these positions are excluded by type (D12).
  - **What this means.** The patch as committed is the reading that keeps the row's promise that nothing outside its behaviors moves. A reference rebuilt from the row's text would move 116 fixtures outside the row.

### 2. No fixture or test outside the row's behaviors moved: agree

- `python3 tools/oracle_patch.py ferrum-state improve state.imp.001 --out .scratch/delta/step3/imp001/v1/improved.jsonl` exits 0 and ends with "checks passed" (`improve.out`).
  - It reports 133 changed fixtures, all in `text`, and 0 changed cm6 tests among 172.
  - The changed fixtures are, per behavior: countColumn B3 36, B4 33, B8 4; findClusterBreak B2 62, B5 69, B6 63, B7 63, B9 77, B10 62, B13 64, B14 62; findColumn B2 34, B4 33, B8 6, B9 5. All of these are behaviors of the row.
  - The output equals the committed `fixtures/improved/state.imp.001.jsonl` (`cmp`: identical, 133 lines).
  - No fixture of `state.EditorState.wordAt.B1`, `.B4`, `state.countColumn.B7` or `state.findClusterBreak.B16` changes. The row allows them to move; it does not require it.
- `git diff 818586a 6aaba4a -- crates/ferrum-state/tests` changes only `tests/written_text.rs`: +249 lines and one removed line. The removed line is the module doc comment (`//! … values.out).`), rewritten to name the tests of the row. No assertion changes.
- `git diff 0fe762b 18c511e -- crates/ferrum-state/tests crates/ferrum-state/benches docs/parity/ferrum-state/fixtures` is empty.

### 3. The code does what the patch does: agree

`cluster_break` (`src/char.rs:85`) and its helpers were read against the patch:

- **The tailoring.** `zwj_joins` (`:62`) and `removed_by_tailoring` (`:104`) clear the same boundaries as patch:52. With `include_extending` true, a boundary that UAX #29 gives and the tailoring removes is passed and the cursor walks on.
- **`include_extending == false`.** `breaks_without_extending` (`:69`) is `!kept || !zwj_joins && is_uax_boundary`. By De Morgan this equals patch:54, case by case: CR LF, ZWJ on either side, RI RI, and every other pair. `next_break_without_extending` and `prev_break_without_extending` (`:109`, `:127`) visit each code point boundary strictly after or before `pos`, as the patch's loops do.
- **`is_control`** (`:40`). It asks whether UAX #29 breaks between `c` and U+0301. GB4 breaks after Control, CR and LF; GB9 joins every other code point to an Extend. The unit test `is_control_is_the_references_table` (`:215`) compares it with the patch's 17 ranges for every scalar value. Re-run with its own target directory, 1 passed (`unit-is-control.out`); the lock holds `unicode-segmentation` 1.13.3.
- **The ends.** `pos == len` forward and `pos == 0` backward return `pos` (`Ok(None)`, `char_before` `None`).

**What the replay and the `GraphemeBreakTest` test cannot show.** A probe compared the patched cm6 (`probe.ts`) with Ferrum (`rprobe/`, a crate depending on `ferrum-state` by path, `unicode-segmentation` 1.13.3) on:
- 51 hand-picked strings and 4,000 seeded random strings of 1 to 8 code points, drawn from a pool of every Grapheme_Cluster_Break value and of the Extended_Pictographic and InCB classes (`gen_cases.py`);
- 2,000 strings of 9 to 30 code points with runs (`gen_long.py`);
- 41,020 strings of Hangul jamo and syllables with space, `.`, `a` and U+0301.

At every code point boundary, it compared `findClusterBreak` in all four modes, `countColumn(s, 4, ·)`, `findColumn` and its strict form for every column up to the count + 1, and `wordAt` (strings without CR or LF). That is 225,340 `findClusterBreak` results on the first two sets alone. Result: 0 strings differ in any field (`compare.out`, `long-compare.out`, `hangul-compare.out`).

The cases the card names, forward walks from 0 in code point indices (`walks.out`), patched cm6 = Ferrum:

| Input | include_extending | Plain cm6 | Patched cm6 | Ferrum |
|---|---|---|---|---|
| U+1F468 ZWJ U+1F469 ZWJ U+1F467 | false | [0, 5] | [0, 5] | [0, 5] |
| U+0DC1 U+0DCA ZWJ U+0DBB | false | [0, 1, 4] | [0, 1, 4] | [0, 1, 4] |
| a ZWJ U+0001 | false | [0, 3] | [0, 2, 3] | [0, 2, 3] |
| U+0001 ZWJ a | false | [0, 3] | [0, 1, 3] | [0, 1, 3] |
| three regional indicators | true and false | [0, 2, 3] | [0, 2, 3] | [0, 2, 3] |
| five regional indicators | true and false | [0, 2, 4, 5] | [0, 2, 4, 5] | [0, 2, 4, 5] |
| "\r\n" | true and false | [0, 1, 2] | [0, 2] | [0, 2] |

For "\r\n" at the position between CR and LF (index 1), all three give 2 forward and 0 backward in both modes. The difference is at the ends: forward from 0, plain cm6 gives 1 and the other two give 2; backward from 2, plain cm6 gives 1 and the other two give 0.

### 4. The `cm6 deviation:` lines: 23 of 26 claims hold; V1-3 to V1-5 are false, V1-2 lacks a scope

There are five lines naming `state.imp.001`: `src/char.rs:155`, `src/column.rs:27`, `:82`, `:96` (three in `column.rs`, not two) and `src/state.rs:760`. Each claim was checked on plain and patched cm6 (`cols.out`, `walks.out`, `repro-cm6.out`), with Ferrum alongside (`repro-ferrum.out`).

**`char.rs:155` (`find_cluster_break`).** Its eight named classes hold with `include_extending` true:
- A Hangul syllable in jamo: forward from 0 on U+1100 U+1161 U+11A8 gives 1 on plain cm6 and 3 on the patched cm6.
- An Indic conjunct: U+0915 U+094D U+0937 gives 2 and 3.
- Prepend: U+0600 "1" gives 1 and 2.
- The flag of England: 2 and 14.
- U+845B U+E0100: 1 and 3.
- CR LF: 1 and 2.
- A mark after a control: U+0001 U+0301 gives 2 and 1.
- A mark after a tab: "\t́x" walks [0, 2, 3] and [0, 1, 2, 3].
- A control after a ZWJ: "a‍\u0001" gives 3 and 2.

**V1-2 (low): the `char.rs:155` line does not say these differences are for `include_extending` true only.** With `include_extending` false, six of its eight cases step one code point on plain cm6, the patched cm6 and Ferrum alike. Only CR LF and a control after a ZWJ differ there. Forward from 0 with `false`:
- U+1100 U+1161 U+11A8: 1, 1, 3 bytes.
- U+0915 U+094D U+0937: 1, 1, 3 bytes.
- U+0600 "1": 1, 1, 2 bytes.
- The flag: 2, 2, 4 bytes.
- U+845B U+E0100: 1, 1, 3 bytes.
- U+0001 U+0301: 1, 1, 1.

The line also leaves out one difference with either value of the flag: a ZWJ after a control, CR, LF or tab is split from it (GB4) where cm6 joins them. U+0001 ZWJ "a" walks [0, 3] on plain cm6 and [0, 1, 3] on the patched cm6 and Ferrum.

**`column.rs:27` (`count_column`).** Its five claims hold:
- Jamo U+1100 U+1161 U+11A8 counts 3 on plain cm6 and 1 on the patched cm6.
- The conjunct counts 2 and 1.
- The flag counts 7 and 1.
- "\r\n" counts 2 and 1.
- U+0001 U+0301 counts 1 and 2. With a tab, cm6's `countColumn` already steps the tab alone (`mirrors/cm6/state/src/column.ts:9-10`), so `countColumn("\t́x", 4)` is 6 on both, as the line says.

It leaves out the Prepend case (U+0600 "1": 2 and 1), the ideographic variant (2 and 1) and the ZWJ cases (U+0001 ZWJ "a": 1 and 2). These are omissions, not false claims.

**V1-3 (low): `column.rs:82` (`find_column`) says "a mark after a control other than a tab starts a column of its own". At a tab it is false.** cm6's `findColumn` steps a tab with `findClusterBreak` (`mirrors/cm6/state/src/column.ts:28-29`), which joins a following mark to the tab. Under the row, the tab ends its cluster (GB4), so the mark after a tab starts a column of its own as well. This is the case the row's `note` on `state.imp.007` counts as made by `state.imp.001`. Its other claims (jamo, conjunct, flag, CR LF, a mark after another control) hold. The jamo, for instance: column 1 is offset 1, inside the syllable, on plain cm6, and 3 on the patched cm6.

| Input | Plain cm6 | Patched cm6 | Ferrum |
|---|---|---|---|
| `findColumn("\t́x", 4, 4)` | 2 | 1 | 1 |
| `findColumn("\tिx", 4, 4)` | 2 | 1 | 1 |
| `findColumn("\t‍x", 4, 4)` | 3 | 1 | 1 |

**V1-4 (low): `column.rs:96` (`try_find_column`) has the same false exclusion.** The strict form gives 2, 1, `Some(1)`, then 2, 1, `Some(1)`, then 3, 1, `Some(1)` on the three inputs of V1-3.

**V1-5 (low): `state.rs:760` (`word_at`) says its ends "never fall inside a Hangul syllable written in jamo … where cm6's can". No input shows cm6's word ends inside one.**
- **The search.** On the 41,020 jamo strings, plain and patched cm6 give the same `wordAt` at every position (`hangul-compare.out`; Ferrum equal to both). Examples: `wordAt` on U+1100 U+1161 U+11A8 at 1 is [0, 3] on both, and on "x " U+AC00 U+11A8 " y" at 3 it is [2, 4] on both.
- **The reason.** cm6's categorizer tests a piece with `\p{Alphabetic}` (`mirrors/cm6/state/src/charcategory.ts`). All 11,534 code points whose Grapheme_Cluster_Break is L, V, T, LV or LVT are Alphabetic in Node's tables (`hangul-alphabetic.out`). So every piece cm6 splits a jamo syllable into is a Word. This is a deduction from the categorizer and the probe; a `wordChars` of the language data only adds word characters.
- **The other claims hold.** For the Indic conjunct, `wordAt` at 1 is [0, 1] on plain cm6 (the virama alone is not a Word) and [0, 3] on the patched cm6 and Ferrum ([0, 9] in bytes). For Prepend, `wordAt` on U+0600 "1" at 0 is null on plain cm6 and [0, 2] patched ([0, 3] in bytes).
- **What the line leaves out.** The ideographic variant: U+845B U+E0100 at 0 is [0, 1] on plain cm6 and [0, 3] patched. Also a tab or control followed by a mark or a ZWJ: "\tिx" at 0 is [0, 3] on plain cm6 and null patched.

### 5. The texts beside the code: agree

- **`crates/ferrum-state/src/README.md`, section `char`.** It names `GraphemeCursor`, the ZWJ tailoring and the separate rule for `include_extending == false`. Its `find_cluster_break` row ("a zero-width joiner kept with what follows unless that is a control") matches `zwj_joins`, with "control" taken as Control, CR or LF. Nothing in `crates/ferrum-state/src/` or the crate's README still names the ported table or `is_extending_char`.
- **`THIRD-PARTY-NOTICES.md`, section "@marijn/find-cluster-break".** It says `ferrum-state` no longer ports the package, and that the patch carries lines of the package's code. The patch's context and removed lines are lines of that code (`const ZWJ = 0x200d;`, the original `findClusterBreak` body, `function nextClusterBreak`).
- **`THIRD-PARTY-NOTICES.md`, section "Unicode data".** It names the Control, CR and LF ranges listed by the patch and by the unit test in `src/char.rs`, and the copy of `GraphemeBreakTest.txt`. Both exist. The notice for `unicode-segmentation` and its tables is the open Q201, not checked here.

## Improvement delta: batch A (state.imp.013, state.imp.019, state.imp.015, state.imp.003)

Run VA of `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 5 (verifier, 2026-12-13). It reads the references 3f395ed (`.013`), c1b0529 (`.019`), c6e813a (`.015`) and 2eef42a (`.003`); the tests 68bc46e, fed42f2, 79850fe and 987e789; and the code 4099bc6, 4f96503, 0d62eec, 1f8a0d6 and 4a28aa6. Each is read against its row of `raw/improvements.jsonl` and against `mirrors/cm6/state/src/`. Crate line numbers refer to 4a28aa6; HEAD's `crates/` equals it (`git diff --quiet 4a28aa6 HEAD -- crates/`). Probes and outputs are in `.scratch/delta/step3/batch-a/va/`:
- `p<row>.ts`, run by `python3 tools/oracle_patch.py ferrum-state run <row id> [--plain] <script>`, writes `p<row>.out` (patched cm6) and `p<row>-plain.out` (plain cm6).
- `rprobe/`, a crate that depends on `ferrum-state` by path (`cargo run --bin p<row>`), writes `p<row>-ferrum.out`.

Offsets of cm6 are UTF-16 units and Ferrum's are bytes (D1). Ferrum's probe converts each position through the text it lies in.

**Result.** 191 items checked:
- point 1: 4 patches and 36 probe cases on plain and patched cm6;
- point 2: 4 `improve` runs, 1 test diff, 3 lines of `no-counterpart.jsonl`, and the labels of `values.ts` under `.019`'s patch;
- point 3: 4 code commits and the same 36 cases on Ferrum;
- point 4: 4 `cm6 deviation:` lines and 16 `unmarked.txt` entries;
- point 5: 4 `row-gate` and 4 `g6` records, the two summaries, 23 missed mutants and 43 hangs;
- point 6: 6 texts.

There are 3 mismatches, all low (1.6%), and none high. Each patch writes its row's `better` and nothing else. No fixture or test outside a row's behaviors moved. On every case tried, Ferrum gives what the patched cm6 gives, non-ASCII text, empty sets, a document of length 0, several specs in one `update` and filters that return specs included. VA-1 and VA-2 are gate counts that report as compared one improved fixture each that the replay leaves out whole. VA-3 is a README sentence that lacks the qualification 4099bc6 gave the doc comments.

### 1. The patch writes what `better` says, and nothing else: agree

Each patch was read against the cm6 code it replaces:
- **`.013`** changes one expression at `mirrors/cm6/state/src/rangeset.ts:889` (`compare`), `a.openEnd(end)` to `a.openEnd(end - dPos)`. This is the row's `reference`, word for word. `end` is a position of the new document and `a.activeTo` holds positions of the old one, so `end - dPos` is `end` in A's coordinates (`dPos = startB - startA`, `:874`). Only the `boundChange` flag reads the expression, so `compareRange` and `comparePoint` cannot change.
- **`.019`** adds, before anything else at `mirrors/cm6/state/src/change.ts:220` (`invert`), the throw of the row's `reference`: `RangeError`, `Change set of length ${this.length} cannot be inverted against a document of length ${doc.length}`.
- **`.015`** makes `mirrors/cm6/state/src/transaction.ts:314` (`mergeTransaction`) build `ChangeSet.empty(b.changes.newLength)`, the row's `reference`.
- **`.003`** gives `resolveTransaction` (`transaction.ts:343`) a parameter `fromFilter = false`. When it is set, the function returns the transaction without `extendTransaction`, and `filterTransaction` (`:387`) passes `true`. The patch also adds one comment line. The outer call keeps `extendTransaction(filter ? filterTransaction(tr) : tr)`, so the extenders run once, after every filter.

Probes on the clauses no fixture holds (patched cm6 / plain cm6):
- **`.013`** (`p013.ts`, 11 cases):
  - C2: the old set `u[3,6) w[3,7)` mapped through a deletion of 0..2 gives `[]` / `[["bound",5]]`.
  - C11: `u[1,4) w[1,5)` with the same ranges built anew after an insertion of "xx" at 0 gives `[]` / `[["bound",6]]`. These are the spurious calls that `better` removes.
  - C3: `u[1,4) w[1,6)` against `u[3,6) w[3,6)` after the same insertion gives `[["bound",6],["range",6,8],["bound",8]]` / `[["range",6,8],["bound",8]]`. This is the missed call that `better` adds.
  - C10: C3 on an old document holding "é" inside the ranges gives the same two outputs.
  - The other seven cases are the same on both: a set mapped through an insertion that shares its chunk (C1, C4), C5 (an insertion of "é" at 0, where `dPos` is 1 unit), empty sets (C6), a document of length 0 (C7), changes whose lengths cancel (C8), and a replacement that keeps the length (C9).
- **`.019`** (`p019.ts`, 10 cases): the set `{from: 2, to: 4, insert: "abc"}` of length 6.
  - Patched cm6 throws the row's message against "a", "ab", "abc" and "abcdefghij", and against `ChangeSet.empty(0)` inverted on "x". It inverts "abcdef", the empty document with the empty set, and an insertion set of length 0.
  - Plain cm6 returns a set in every case. Against "a" and "ab" (the document ends before the replaced range), the inverse `[2,[3,""],2]` mapped over "z" at 0 fails in `toJSON`, `compose` and `apply` with engine `TypeError`s. Against "abc" (it ends inside the range), it gives `[2,[3,"c"],2]` and fails nowhere. Against "abcdefghij", it gives the inverse of "abcdef".
- **`.015`** (`p015.ts`, 9 cases): patched / plain:
  - N1: doc "ab", a sequential insertion of "é" at 0, own effect at 3 (its end): effects [3], mapping 3/3 / `Position 3 is out of range for changeset of length 2`.
  - N2: doc "éabc", a sequential deletion of "é", own effect at 4 (beyond "abc"): `Position 4 is out of range for changeset of length 3` / effects [4].
  - S1: three specs (insert "xyz" at 0; sequential insert "12" at 5 with effect 7; sequential delete 0..3 with effect 4): effects [4, 4], mappings [7,7,7], [7,7,4], [4,4,4] / a throw at 7 of length 5.
  - S2: a sequential spec followed by a spec that is not sequential: effects [5] / a throw.
  - D0: an empty document and a sequential insertion of "abc", effect at 3: effects [3] / a throw at 3 of length 0.
  - Equal on both: D1 (an empty document, a sequential spec without changes), P1 (an effect type without `map`), L1 (the spec's selection at 4, `EditorSelection.map` returning early for an empty mapping, `mirrors/cm6/state/src/selection.ts`) and K1 (a replacement that keeps the length).
- **`.003`** (`p003.ts`, 6 cases):
  - E1: a filter returns `[tr, {sequential, insert "!"}]`, with two extenders. Patched: each extender is called once, the transaction holds effects [4] and annotations ["x2", "x1"], and the extenders see none of them. Plain: each is called twice, gives [4, 4] and ["x2","x1","x2","x1"], and in its second call each sees what the first added.
  - E2: a filter returns `[]`, giving [2] / [2, 2].
  - E3: a filter returns a spec with `filter: false`, giving [3] / [3, 3].
  - E4: the extenders return `null` and `{}`: 2 calls / 4 calls, and nothing added on either.
  - E5: `update` with a second spec whose `filter` is false. No filter runs, and the result is equal on both.
  - E6: the specs a filter returns insert "é" at 0, giving [4] / [4, 4].
  - The committed `written/filter-after-specs-plain.out` shows the filter that runs after the one returning specs seeing [1] on plain cm6, and [] patched.

### 2. No fixture or test outside the row's behaviors moved: agree

- **`improve`.** `python3 tools/oracle_patch.py ferrum-state improve <row> --out .scratch/delta/step3/batch-a/va/<row>.jsonl` exits 0 and ends with "checks passed" for each row (`improve-<row>.txt`). Its output equals the committed `fixtures/improved/<row>.jsonl` (`cmp`: identical).
  - `.013`: 9 fixtures, all `rangeset`, per behavior `state.RangeSet^compare.B3` 9.
  - `.019`: 8, all `change`: `invert.B2` 8, `invert.B3` 1.
  - `.015`: 0.
  - `.003`: 4, all `state`, one in each of `transactionFilter.B4`, `Transaction.B4`, `startState.B1`, `changes.B2` and `transactionExtender.B7`.
  - In every row, 0 of the 172 cm6 tests change. `listed by a row of raw/decisions.jsonl: none`. Every committed script of `written/` gives "0 change" under each patch.
  - The one exception is `values.ts` under `.019`, whose first label not reached is `Q166 B3 set` (its line 156 builds the B3 set by `invert` against a shorter document, which now throws). The tool lists 13 tests citing labels after it.
  - Those labels were run under the patch:
    - `values-b3-guarded.ts` is `values.ts` with lines 155-180 in a `try`. Its patched output equals its plain one, and the plain one equals the committed `values.out` outside Q166 and Q167. The diff is the Q166/Q167 block, which ends at the throw, plus three `W7` lines whose `site` moves from `change.ts:334`, `:509`, `:439` to `:336`, `:511`, `:441` because the patch adds two lines. No test asserts a site; `written_state.rs:305`, `:338` cite the plain mirror's lines in comments.
    - The `Q167` compose labels of that block, run alone (`q167.ts`), equal `values.out` under the patch.
- **Tests.** `git diff 33e89e7 b38dfd3 -- crates/ferrum-state/tests` removes exactly the two tests of 987e789, with `NO_TEXT`, `b3_set` and their comments.
  - Its other removed lines are comments only: the module docs, the six comments of fed42f2 (M68), and the doc comment of `thrown` in `replay/change/shared.rs`.
  - It also changes one replayer statement for `.015`, `replay/state/specs.rs`: for a sequential spec, the known document pair is `(own_after, own_after)` in place of `(a, a)`, so that an own effect maps on the document its spec produces (rule 14).
  - The existing unit test `thrown_converts_the_positions_of_cm6_s_messages` gains assertions, and one message in its list, for `invert`'s message. None of its earlier assertions changes.
  - No other existing assertion changed.
- **Fixtures and benches.** `git diff 9a37101 4a28aa6 -- crates/ferrum-state/tests crates/ferrum-state/benches docs/parity/ferrum-state/fixtures` touches `no-counterpart.jsonl` only, and only in the three named lines:
  - `rangeset:F5046` is removed (4f96503). It is not in `.013`'s improved file. It is the fixture the replaced `state.cm6.188.d2` stopped listing (Q205), and the replay at 4a28aa6 gives it `equal` (`target/replay/ferrum-state/full.jsonl`, stamped at c152c67).
  - `change:F6090` gains a reason of kind `error` (0d62eec). It is in `.019`'s improved file.
  - `change:F8018` is removed (0d62eec). It is in `.019`'s improved file, and is now `equal`.

### 3. The code does what the patch does: agree

- **`.013`.** `src/rangeset.rs:1830` (`compare`) reads `a.open_end(end - d_pos) != b.open_end(end)`, behind the same `clip_end < end_b` guard (cm6's `bounds &&` is the trait's default `bound_change`, which does nothing, `src/rangeset.rs:168`). The `cm6 deviation:` line of `RangeSet::compare` cites `state.imp.013`, in place of the one that cited `state.cm6.188.d2`.
- **`.019`.** `ChangeSet::invert` (`src/change.rs:434`) panics with the row's message, in bytes, before it reads anything else. The rest of its body is unchanged.
  - The panic `The change set holds no text for one of its insertions` (`inserted_text`), its five `# Panics` texts and `ChangeSet::iter_changed_ranges` are removed. `rg 'holds no text|ChangeSet::iter_changed_ranges' crates/ferrum-state/src` finds nothing.
  - The two reads that used `inserted_text` now index (`src/change.rs:965`, `:1206`).
- **`.015`.** `merge_transaction` (`src/transaction.rs:782`) builds `ChangeSet::empty(b.changes.new_length())`. `EditorSelection::map` returns early for an empty mapping (`src/selection.rs:224`), as cm6's does, so a sequential spec's selection is unchanged.
- **`.003`.** `resolve_transaction` (`src/transaction.rs:841`) takes `from_filter` and returns before `extend_transaction` when it is set. `filter_transaction` passes `true` (`:924`) and `EditorState::update` passes `false`. `TransactionExtenderOutput`'s four lines and its README row cite `state.cm6.034.d2`.

**What the replay and the tests cannot show.** The 36 cases of point 1, run on the crate (`p<row>-ferrum.out`), give what the patched cm6 gives in every case, after unit conversion:
- `diff p013.out p013-ferrum.out` is empty. C4, C5 and C10 hold "é", which is 2 bytes and 1 unit.
- `.019`: 10 of 10 equal, including "aéb", where the set and document of 4 and 5 bytes are cm6's 3 and 4 units.
- `.015`: 9 of 9 equal. N1 reads effects [4] and mapping [4,4,4] in bytes, which are 3 units of "éab". N2 panics with `Position 4 is out of range for changeset of length 3`, 4 being one past "abc", as in cm6.
- `.003`: 6 of 6 equal. E6's effect is 5 bytes of "éabc", which is 4 units.

### 4. The `cm6 deviation:` lines and the `unmarked.txt` entries: agree

Each row has one line. The `g6` records list the public functions reaching the change:
- `.013`: `RangeSet::compare` (line), `RangeSet::map` and `ChangeDesc::iter_gaps` (listed).
- `.019`: `ChangeSet::invert` (line), and 14 functions listed.
- `.015` and `.003`: `EditorState::update` (line).

The lines were checked on the probes of point 1:
- **`src/rangeset.rs:887` (`.013`).** It claims missed calls after an insertion (C3, C10), spurious calls on a set mapped through a deletion or an insertion (C2, C11), and cm6's calls after changes that keep the length (C8, C9). It also claims that `compare_range` and `compare_point` are unchanged: no case changes a `range` call, and the patch only sets the flag. All hold.
- **`src/change.rs:433` (`.019`).** Its claims about a shorter document hold: insertions with less text than their length, and failures in `to_json`, `compose` and `apply` once mapped, only when the document ends before a replaced range ("a" and "ab" fail; "abc" does not). So do its claims about a longer document (slices of it) and a document of the set's length (`written/invert-wrong-document-plain.out` equals the patched `.out`). All hold.
- **`src/state.rs:288` (`.015`).** Its claims hold: after an insertion, the effect is kept where cm6 throws (N1, D0); after a deletion, it panics where cm6 keeps it (N2); and the mapping has the produced document's length. So do its unchanged cases: a sequential spec that keeps the length (K1), a spec that is not sequential (S2's last spec), an effect type without `map` (P1), the selection (L1), and the effects of earlier specs (S1's first effect, mapped as cm6 maps it). What extenders add is also unchanged, because `extend_transaction` resolves the extension on `tr.changes().new_length()`, whose `length` equals its `new_length`.
- **`src/state.rs:289` (`.003`).** Its claims hold (E1 to E4, E6, and `filter-after-specs`). Of its list of cases equal to cm6, "a first spec whose `filter` is false" is narrower than the code: any spec with `filter` false turns the filters off (`transaction.ts:345-346`), and E5 is equal on both. This is an omission, not a false claim.
- **`conformance/delta/imp013/unmarked.txt`.** `RangeSet::map` reaches `compare` only through the MIR graph's reading of `Chunk::map`'s `spill` callback. Its own callback is its builder's, so it runs no `compare`. `ChangeDesc::iter_gaps` calls only its caller's `f`. Both reasons hold.
- **`conformance/delta/imp019/unmarked.txt`** (14 entries). `ChangeDesc::iter_changed_ranges` passes `None` for the texts (`src/change.rs:114`). `compose_desc` passes `mk_set` false, so `text_bit` never runs. The other twelve rest on one fact: after `.019`, no public call builds a set lacking an insertion's text.
  - Every set's inserted texts come from `of`, `from_json` (the text sets the section's length), `map`, `compose`, `filter` or `invert`.
  - `invert` now slices `doc` only within its length, the one call that could leave a section without its text. Its probe cases mapped, composed and applied the inverse without a failure.
  - The reason holds as far as reading and probing show.
- No public function whose result a row changes lacks both a line and an entry.

### 5. The gates, read: agree, with VA-1 and VA-2

- **Per row** (`<row>-row-gate.txt`, `<row>-g6.txt`, `run3.sh`, floor 33e89e7):
  - `row-gate` passes at 4f96503, 0d62eec, 1f8a0d6 and 4a28aa6. At each, the failing tests (3, 2, 1, 0) each name a `--later` row, and the replay has 0 mismatch and 0 pending.
  - `g6 --row --changed --later` passes at each commit. Its reach lists are the ones of point 4.
  - At 4f96503 with `.019` not in `--later`, `row-gate` and `g6` fail, as the plan expects.
- **At 4a28aa6** (`summary.txt`, `summary2.txt`):
  - `handoff` failed on F6090's `error` entry and on `check_refs`. `handoff2` passes on c152c67, whose crate is 4a28aa6's.
  - `g6`, `tests`, `items`, coverage and `mutant-functions` pass. Coverage totals: lines 4393/4431, branches 1342/1382.
  - G5 compares 653 (`.001`) and 787 (`.013`) changed new cases, 0 mismatch.
  - `coverage.txt` leaves 8 uncovered lines unsorted and 36 branch outcomes missed, each to its unit's verifier. None of the 8 lines is in a function a row changed. The only outcomes in one are `src/change.rs:1201` (`text_bit`), which is never true and whose second operand is never evaluated: this is the dead guard the mutants below show.
- **VA-1 (low): `.013`'s count "9 fixtures compared with its improved output, its file holds 9" counts `rangeset:F5078`, which the replay leaves out whole.** In `target/replay/ferrum-state/full.jsonl` (stamped at c152c67), F5078 is `"result":"none"`, `left_out` `type` (`startSide` 100000000.5, D12), `"improved":"state.imp.013"`. The other eight are `equal`. `impl_check` counts a fixture under a row when the replayer took the improved output as its reference (`improved_counts`, `tools/impl_check.py:1159`), whatever the result. So 8 of the 9 improved outputs are compared, not 9. F5078 is input Ferrum's types cannot express, so nothing is lost for Ferrum, but the count states more than was compared.
- **VA-2 (low): `.019`'s count "8 fixtures compared" counts `change:F6090`, left out whole.** It is `"result":"none"`, with `left_out` `char` (the set spec `{from: 2, to: 5}` falls inside "😀" of `["a😀"]`) and `error`. 7 of the 8 are compared, all `equal`. `.003`'s 4 are all `equal`.
- **Missed mutants** (`mutants-missed.md`, 23). Every one is in a function already listed by `conformance/mutants-missed.md` or `conformance/g2prime/mutants-missed.md`.
  - The three at `src/change.rs:1201` (`SectionIter::text_bit`, a function `.019` changed: `>=` to `<`, `&&` to `||`, `==` to `!=`) are equivalent to the code. `compose_sets` calls `text_bit` only from the branch where `a.ins > 0` and `b.ins == -1` (`:1115`). There `len = min(a.len2(), b.len)`. `a.len2()` is at least 1 inside an insertion, and `b.len == 0` was taken by the branch at `:1088`. So `len == 0` never reaches `text_bit`, and the guard's other case, `index >= inserted.len()` (a set lacking a text), cannot arise after `.019` (point 4). This is a deduction from the code; no input reaches the guard.
  - `src/rangeset.rs:169`, `bound_change` replaced by `()`, is equivalent: the default body is `let _ = pos;`.
  - The other 19 are in functions no row changed.
- **Hangs** (43). Four are in functions a row changed: `compare` `src/rangeset.rs:1834` (2) and `iter_changes` `src/change.rs:953`, `:972`. All are caught by a hang (M26).

### 6. The texts beside the code: agree, with VA-3

- **`src/README.md`.**
  - The row of `ChangeSet::invert` now says "whose length is the set's length", as the code requires.
  - The row of `ChangeSet::iter_changed_ranges` is gone, with the method.
  - The row of `TransactionExtenderOutput` cites `state.cm6.034.d2`.
  - No row names `state.cm6.188.d2`, `state.cm6.034.d1` or the panic "holds no text".
  - The rows of `RangeSet::compare`, `EditorState::update`, `EditorState::TRANSACTION_FILTER` and `EditorState::TRANSACTION_EXTENDER` state nothing the rows changed.
- **VA-3 (low): the `char` section of `src/README.md` (line 44) says the clusters are "the extended grapheme clusters of UAX #29 at Unicode 17.0 through `unicode-segmentation`'s `GraphemeCursor`".** 4099bc6 changed the module doc (`src/char.rs:1-5`) and `find_cluster_break`'s doc (`:142-146`): the version is that of the `unicode-segmentation` the build resolves, 17.0 for the 1.13 that `Cargo.lock` holds, and a build resolving a later 1.x gets that version's Unicode. `design.md` §1 says the same (Q200). The README sentence is true for this repository's lock, and states as fixed what the doc comments, `design.md` and Q200 make conditional.

## Improvement delta: batch B (state.imp.016, state.imp.002, state.imp.012, state.imp.021, state.imp.018)

Run VB of `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 5 (verifier, 2026-12-14). It reads the references 9ab3cc3 (`.012`), cc68d5d (`.018`), d9ca2da, 7b21fb4 and 91a9b6f (`.016`), 6a61b30 and d6c8bc3 (`.002`) and 72ea403 (`.021`); the tests 4b4a00a, dc57b7a, e399457, c10b097, 3f62b02, ca9da3a and e4d8261; and the code f3bda1e, 888f2ee, 7a8a0e5 (`.016`), e4125e3 (`.002`), 69033f2 (`.012`), 6b91075 (`.021`), 2abe0a3 and 275b88a (`.018`). Each is read against its row of `raw/improvements.jsonl` and against `mirrors/cm6/state/src/`. `.017` is declined and made by `.016` (Q209). Crate line numbers refer to e4d8261; HEAD's `crates/` equals it (`git diff --stat e4d8261 HEAD -- crates/` is empty). Probes and outputs are in `.scratch/delta/step3/batch-b/vb/`:
- `p<row>[b-f].ts`, run by `python3 tools/oracle_patch.py ferrum-state run <row id> [--plain] <script>`, writes `p<…>.out` (patched cm6) and `p<…>-plain.out` (plain cm6).
- `rprobe/`, a crate that depends on `ferrum-state` by path (`cargo run --release --bin p<…>`), writes `p<…>-ferrum.out`.
- `mprobe/` runs the inputs of the mutant findings on `mut/ferrum-state`, a copy of the crate that `mutate.py` mutates one mutant at a time (debug build, overflow checks on, as the test profile). The outputs are `mprobe-original.out` and `mprobe-mutants.out`.

Offsets of cm6 are UTF-16 units and Ferrum's are bytes (D1). Ferrum's probes convert each position through the text it lies in. A position inside a character has no Ferrum input. Where cm6's value is not well-formed UTF-16, the probe expects Ferrum's panic.

**Result.** 413 items checked:
- point 1: 5 patches, 5 `throws` runs, 94 hand-written probe cases and 4 exhaustive probes on plain and patched cm6;
- point 2: 5 `improve` runs, the test diff (7 removed tests or assertions, 3 groups of removed replayer code), 4 lines of `no-counterpart.jsonl` and 1 bench change;
- point 3: 6 code commits, 88 of the hand-written cases and 3 exhaustive probes on Ferrum;
- point 4: 15 `cm6 deviation:` and `ferrum-only:` lines, 64 `unmarked.txt` entries and 6 lines of `panics-unreached.txt`;
- point 5: 5 `row-gate`, 5 `g6` and 6 `panics --reach` records, the `.016` model probe, 4 summaries and hand-offs, 15 G8 entries, 9 unsorted uncovered lines, 24 missed mutants and 20 hangs;
- point 6: 14 texts.

There are 5 mismatches, all low (1.2%), and none high. Each patch writes its row's `better` and nothing else. No fixture or test outside a row's behaviors moved. On every case tried, Ferrum gives what the patched cm6 gives. That includes non-ASCII and astral text, ranges beyond the document, documents of two leaves, every skip in -3..3 over two steps, tab sizes of 0 from static, computed and `fromJSON` inputs, and 20,011 change sets serialized both ways.
- VB-1 is a clause of `TextIterator::next`'s `cm6 deviation:` line that is false about cm6.
- VB-2 and VB-3 are missed mutants in functions the rows changed that are not equivalent: no check holds the input that tells them from the code.
- VB-4 is a line `.018` added that no check reaches.
- VB-5 is two records of the accepted verdict that name tests TB2 removed.

### 1. The patch writes what `better` says, and nothing else: agree

Each patch was read against the cm6 code it replaces:
- **`.016`** (`oracle/improvements/state.imp.016/patch`) changes `PartialTextCursor` (`mirrors/cm6/state/src/text.ts:482-486`, `:507-509`) and the flat model `FlatPartial` of `oracle/cm6/text/interp.ts` in the same way.
  - In the constructor, when `start` and `end` are both non-negative integers, `from` and `to` are lowered to `text.length` after cm6 computes them. The direction and `pos` stay cm6's.
  - In `next`, when `skip`, `pos`, `from` and `to` are integers and `from >= 0`, a negative skip is raised to `Math.min(0, dir < 0 ? pos - to : from - pos)` and a positive one lowered to `dir < 0 ? pos - from : to - pos`. Otherwise cm6's clip runs.
  - This is the row's `reference` as narrowed by RB4 (91a9b6f). RB3 (7b21fb4) added the clip of the range (Q213).
- **`.002`** changes `makeCategorizer` (`mirrors/cm6/state/src/charcategory.ts:32`). When `wordChars` and `char` are strings and both are well-formed, it loops `for (const ch of wordChars)` over code points. Otherwise cm6's loop over `wordChars.length` runs (d6c8bc3 narrowed the test to the domain).
- **`.012`** makes the `tabSize` facet's combine (`mirrors/cm6/state/src/state.ts:267-268`) throw `RangeError("Invalid tab size 0")` when `values.length && values[0] === 0`.
- **`.021`** adds ``if (!field.spec.fromJSON) throw new RangeError(`Field "${prop}" has no from_json function`)`` in `EditorState.fromJSON` (`state.ts:225-229`), before the field's initializer is pushed.
- **`.018`**'s patch and improved file are empty, as its `reference` says ("None needed").

`python3 tools/oracle_patch.py ferrum-state throws <row>` for each row:
- `.016`, `.002` and `.018` add, remove or change no throw.
- `.012` adds 1: `state:F0210`, none to `RangeError("Invalid tab size 0")`.
- `.021` changes 5:
  - `facet:F0186`, `state:F1408`, `state:F1409` and `state:F1412` go from `TypeError("field.spec.fromJSON is not a function")` to the row's `RangeError`.
  - `state:F1411` goes from none (a higher `init` hid the field) to the row's `RangeError`.

Probes on clauses no fixture holds (patched cm6 / plain cm6):
- **`.016`**:
  - `p016.ts` builds documents of up to 3 tokens of "a", "é", "😀" and a line break, with every pair of bounds 0..len+2, every two-step skip sequence in -3..3 and every three-step one in {-2,0,1,3}, plus 40-line documents (two leaves). That is 314,001 cases, 193,560 of 398,412 output lines differing between the two.
  - `p016b.ts` checks `better` on the same cases, at each step, from cm6's `pos`. Patched: 228,290 steps, 0 values outside the range, 0 wrong text, 0 at the wrong place. Plain: 279,541 steps, 85,697 outside, 8,774 wrong text, 130,228 at the wrong place.
  - `p016c.ts` runs every `iterLines` range of documents of up to 4 tokens: 137,494 cases.
  - `p016d.ts` runs the `for` loops of `imp016/unmarked.txt` (L1 to L5, equal on both) and the reverse positive skips of VB-1.
  - `p016e.ts` runs reverse negative first skips: "ab" 1..0 `next(-1)` gives "a" / "ab", and "ab" 2..0 `next(-1)` gives "ab" / "ab".
  - `p016f.ts` runs VB-2's inputs.
- **`.002`** (`p002.ts`, 50 lines): `charCategorizer(0)` on a grid of `wordChars` (empty, astral, astral sharing a surrogate, mixed, BMP only) and of strings, and `wordAt` on documents mixing them; 18 lines differ. For example, with `wordChars` "😀", "😃" and U+1FA00 are Other / Word, and `wordAt` at 0 in "ab😃cd 😀x" gives "ab" / "ab😃cd".
- **`.012`** (`p012.ts`, 16 cases; 11 differ):
  - E1, E4, E5: a first input of 0, dynamic or static, at any precedence, throws / gives 0.
  - E2, E3, E6: a 0 below another input is ignored on both.
  - F1, F2, F4: a field reading the tab size while the state is built throws / reads 0. F3, a field that catches that read, gets `Cyclic dependency between fields and/or facets` / "read 0".
  - J1, J2: `fromJSON` with a 0 throws / gives 0.
  - R1: `reconfigured` of a reconfiguration to 0 throws / true; R2 to 4 gives true on both.
  - D0: a computed 0 at create throws / gives 0. D1: a static 2 above a computed input that becomes 0 gives 2 on both.
- **`.021`** (`p021.ts`, 11 cases; 6 differ):
  - A1, A2: the field without `fromJSON` is refused before a malformed selection and before one beyond the document (patched); plain gives the selection's error.
  - A3, A4, A5, A9: two fields, either order; a JSON value `null`; a field outside `config` that the JSON names. Patched gives the row's message; plain gives a `TypeError`.
  - A6, A7, A8, A10, A11 are equal on both: a field the JSON does not name, a field with `fromJSON` hidden by a higher `init`, a `doc` that is not a string, a `null` read by `fromJSON`, and a field under two names of which one is named.

### 2. No fixture or test outside the row's behaviors moved: agree

- **`improve`.** `python3 tools/oracle_patch.py ferrum-state improve <row> --out .scratch/delta/step3/batch-b/vb/<row>.jsonl` exits 0 and ends with "checks passed" for each row (`improve-<row>.txt`, `improve-exit.txt`). Its output equals the committed `fixtures/improved/<row>.jsonl` (`cmp`: identical, `.018` both empty).
  - `.016`: 10, all `text`. By behavior: `TextIterator.next.B8` 9, `.B7` 6, `.B6` 5, `Text.iterRange.B1` and `.B2` 5 each, `value.B1`, `done.B1` and `lineBreak.B1` 5 each.
  - `.002`: 12, 11 `text` and 1 `state` (`CharCategory.Word.B6` 11, `.B5` 10, `EditorState.charCategorizer.B3` 1).
  - `.012`: 1, `state:F0210` (`EditorState^tabSize.B1`).
  - `.021`: 5, `facet:F0186` (`StateFieldSpec.fromJSON.B2`) and `state:F1408`, `F1409`, `F1411`, `F1412` (`EditorState^fromJSON.B9`; F1411 and F1412 also carry `.B8`, which is not the row's, beside `.B9`, which is).
  - `.018`: 0.
  - In every row, 0 of the 172 cm6 tests change, and no fixture is listed by a row of `raw/decisions.jsonl`.
  - Every committed script of `written/` gives "0 change" under each patch, except the row's own script and, under `.021`, `state.ts` (2 labels) and `values.ts` (4 labels of W6).
    - `state.ts`'s labels `fromJSON noFrom highest init` and `fromJSON noFrom init` are the cases of `from_json_with_a_field_that_has_no_from_json_panics_with_ferrum_s_message` (`crates/ferrum-state/tests/written_state.rs:221`), which c10b097 changed.
    - `values.ts`'s W6 labels (`reconfigure: fromJSON, f`, `: update`, `: tr.state`, `field read in a create`) are the cases of the two tests c10b097 removed. Each is a field without `fromJSON` in `fields`, the row's case.
- **Tests.** `git diff 4b4a00a^ e4d8261 -- crates/ferrum-state/tests` removes, each accounted for:
  - `written_state.rs`: `from_json_s_initializer_of_a_field_without_from_json_panics_at_tr_state_when_a_reconfiguration_removes_a_higher_init` and `from_json_s_initializer_of_a_field_without_from_json_panics_when_another_field_s_create_reads_the_field` (c10b097). Both assert the panic of the initializer that `.021` replaces by the refusal at `from_json`. Both are replaced by `from_json_refuses_at_once_a_field_without_from_json_that_a_higher_init_hides`.
  - `written_state.rs`: `assert_eq!(*st.field(&f), 99)` in `from_json_with_a_field_that_has_no_from_json_panics_with_ferrum_s_message`. Its case (a higher `init`) is `state.ts`'s `fromJSON noFrom highest init`, which now throws under `.021`.
  - `replay/rules.rs`: `rule_the_condition_of_state_cm6_225_d2_is_its_sentence`, `rule_the_condition_of_state_cm6_225_d3_is_its_sentence`, `rule_a_model_check_leaves_a_case_out_under_the_row_its_step_meets` and `rule_a_negative_skip_to_a_line_cursor_over_a_partial_cursor_meets_state_cm6_225_d2`. With them go `cursor_row`, `ROW_D2`/`ROW_D3`, `run_text` (`rules.rs`), the step check in `replay/text/checks.rs` and `replay/text/host.rs` (e4d8261, TB3). They test the left-out rule of `state.cm6.225.d2` and `.d3`, whose condition `.016` removes. The flat model `Partial` (`replay/text/cursor.rs:132-183` at e4d8261) follows the patch's two hunks.
  - `replay/change/set_ops.rs` and `values.rs`: `NO_TEXT`, `unguarded`, `produced` and `Ch::set_in` (dc57b7a). They handled the panic "holds no text" that `.019` removed (batch A).
  - The added tests are TB1 to TB3's: `written_text.rs` (`a_partial_cursor_*`, `helper_doc_byte_of_utf16_*`), `written_state.rs` (`word_chars_matches_an_astral_character_by_character`, `a_tab_size_of_zero_is_refused_where_the_state_is_built`, the `.021` test), `written_change.rs` (`as_json_writes_the_text_of_to_json`, `helper_lists_the_inputs_of_every_fixture_of_to_json`), and rule tests for adopted rows' throws.
  - No other existing assertion changed.
- **Fixtures and benches.** `git diff 888f2ee 275b88a -- crates/ferrum-state/tests crates/ferrum-state/benches docs/parity/ferrum-state/fixtures` touches:
  - `no-counterpart.jsonl`:
    - `text:F6034` loses its reason `state.cm6.225.d2` (7a8a0e5). It is in `.016`'s improved file.
    - `facet:F0186`, `state:F1408` and `state:F1412` (each `engine`, `the message`) are removed (6b91075). All three are in `.021`'s improved file. `state:F1409` keeps its `type` line: its JSON field is `undefined`.
  - Tests and the bench only at ca9da3a (TB2, Q220): `written_change.rs` and `benches/g8.rs`, the entry `change_desc.as_json.stringify` that `.018`'s `reference` names ("measured by G8's pair"). The card names tests only; the bench is that row's measure.

### 3. The code does what the patch does: agree

- **`.016`.** `PartialCursor::new` (`src/text.rs:1098`) lowers `from` and `to` to `text.len()` after `min`/`max`, keeping the direction and `pos` from the bounds as given. `PartialCursor::next` (`:1144`) applies the patch's two clips. `pos`, `from` and `to` became `isize`, and the clamp of the skip to `isize::MAX` in `next_inner` was removed: the clip in `next` keeps every sum inside the type (VB-2).
- **`.002`.** `make_categorizer` (`src/charcategory.rs`) returns Word when `word_chars.chars().any(|c| s.contains(c))`, which is the patch's code-point loop. A `&str` is always well-formed, so the other branch has no Ferrum input.
- **`.012`.** The `TAB_SIZE` combine in `BUILTINS` (`src/facet.rs:133-138`) panics with `Invalid tab size 0` when `values.first() == Some(&0)`, and gives the first value or 4 otherwise.
- **`.021`.** `EditorState::from_json` (`src/state.rs`, from `:481`) returns `Err` for a `doc` that is not a string. Then, for each field whose name the JSON holds, it panics with `Field "<prop>" has no from_json function` when the spec has none, before the selection is read. The initializer holds the `Arc` of the `from_json` it checked.
- **`.018`.** `ChangeDesc::as_json` and `ChangeSet::as_json` (`src/change.rs:283`, `:564`) return the views `ChangeDescJson` and `ChangeSetJson` (`:689-736`). They write each section's numbers, and for a replacement its lines through `Text::serialize_lines` (`src/text.rs:741`), in `to_json`'s order and branches (`change.ts:301-305`).

**What the replay and the tests cannot show.** The probes of point 1, run on the crate (`p<…>-ferrum.out`), give what the patched cm6 gives, after unit conversion:
- `.016`: `p016` has 314,001 cases (84,411 with a bound inside a character, no Ferrum input) and 765,999 equal steps. 16,123 cases end with a skip inside a character, where cm6 gives a lone surrogate and Ferrum panics. 0 mismatches. `p016c` has 137,494 cases, 267,788 equal steps, 4,155 such panics and 0 mismatches. `diff p016d.out p016d-ferrum.out` is empty.
- `.002`: `diff p002.out p002-ferrum.out` is empty (50 lines).
- `.012`: `diff p012.out p012-ferrum.out` is empty (16 cases, F3 included: the read caught with `catch_unwind` panics with the cycle's message).
- `.021`: `diff p021.out p021-ferrum.out` is empty (11 cases).
- `.018`: `p018` compares `as_json` with `to_json` through `serde_json::to_string`, `to_string_pretty` and `to_value` on 20,011 sets and their descriptions. Those include sets of length 0 and 5, JSON escapes (quote, backslash, control characters, U+2028, an astral character), a custom line separator, an inserted text of 100 lines (a tree), composed and mapped sets, and random sets on non-ASCII documents. 0 mismatches. Through `bincode` the two serialize alike too (`mprobe-original.out`).

### 4. The `cm6 deviation:` lines and the `unmarked.txt` entries: agree, with VB-1

`g6` (`delta/batch-b/<row>-g6.txt`) lists the public functions reaching each change:
- `.016`: `Text::iter_range`, `Text::iter_lines` and `TextIterator::next` (line), `TextIntoIter::next` (listed).
- `.002`: `EditorState::char_categorizer` and `EditorState::word_at` (line).
- `.012`: 28 functions; 6 carry a line (`facet`, `from_json`, `create`, `tab_size`, `Transaction::state`, `Transaction::reconfigured`; `TAB_SIZE` too), and 22 are listed.
- `.021`: 23; `EditorState::from_json` carries the line.
- `.018`: `ChangeDesc::as_json` and `ChangeSet::as_json`, listed. Each carries `ferrum-only: …, see state.imp.018` (`src/change.rs:281`, `:562`).

The lines were checked on the probes of point 1:
- **`src/text.rs:395` (`Text::iter_range`).** It holds: no text outside the range (`p016b`); a bound beyond the document read as its end (L3, L4); and, given no skip, cm6's result (L1 to L4, S2, S4, S6 of `p016d`, equal on both).
- **`src/text.rs:416` (`Text::iter_lines`).** It holds: only a negative first skip with a range from a line after the first differs (`p016c`: 5,880 of 137,494 output lines differ, all such).
- **`src/text.rs:1246` (`TextIterator::next`).** Every clause holds but one (VB-1). (Corrected under Q224, 2026-12-14. This bullet said the line's list of equal cases left out a reverse cursor whose start is the document's end, where a first skip of either sign is equal on both. That is false: `p016d` S5, `aa` `iterRange(2, 0)` `next(1)`, gives `[[1,"aa",false]]` on plain cm6 and `[[1,"a",false]]` on the patched cm6 and Ferrum, and `p016e` N2 and N5 ran one call each. `conformance/delta/iq/table2.txt` counts every sequence of a positive first skip of that kind as differing at the call, and some of a negative one. The line is written again from those runs, Q221 IQ2, and read again at step 4.)
- **`src/state.rs:729`, `:746` (`.002`).** They hold on `p002`: only characters sharing a surrogate with a listed astral character, and that are no letter or digit, change; the listed character itself and BMP `wordChars` give cm6's category.
- **`src/state.rs:418`, `:480`, `:539`, `:593`, `:603`, `src/transaction.rs:448`, `:477` (`.012`).** They hold on E1 to E6, F1 to F4, J1, J2, R1, R2, D0 and D1.
- **`src/state.rs:477` (`.021`).** It holds on A1 to A11 and on the W6 labels of `values.ts`: the refusal at once and before the selection; the case where cm6 builds the state because a higher `init` comes first, and throws later at `tr.state`; `Err` first for a `doc` that is not a string; a field that is not named, or has `from_json`, read as in cm6.
- **`conformance/delta/imp016/unmarked.txt`** (4). The three field types are private. `TextIntoIter::next` moves only with `next(0)`, and its five loops give the stated values on both (`p016d` L1 to L5, and Ferrum equal).
- **`imp012/unmarked.txt`** (22).
  - `Facet::define` calls the combine on no values (`src/facet.rs:410`).
  - `new_id` forces `BUILTINS` (`:60-62`), whose built-in combines run on no values.
  - `update` builds no state: R1 throws at `reconfigured`, not at `update`.
  - The reads of `LINE_SEPARATOR` compute no slot.
  - The six lines `69033f2` added to `panics-unreached.txt` give the same reasons. `6b91075` removed the six lines of the initializer's old panic site, which `.021` moved into `from_json`.
- **`imp021/unmarked.txt`** (23). Each rests on `from_json` refusing the field before it builds the state, so no initializer without `from_json` exists in a built state: A3 to A5 and A9 panic at `from_json`. The `Transaction::state` entry is the case of the W6 labels.
- **`imp018/unmarked.txt`** (15). The two `as_json` entries rest on `as_json_writes_the_text_of_to_json` and `p018`. The 13 lines of the private view types: what a caller sees is their output, equal to `to_json`'s through serde_json and bincode on the unmutated code.
- **VB-1 (low): `src/text.rs:1246` says that cm6's reverse cursor "ignores a positive skip before the first `next`". That holds only when the range's upper bound is the document's end.** When it is below the end, cm6's clip by `to - pos` (`mirrors/cm6/state/src/text.ts:509`) makes the skip `to - length`, which `nextInner` (`:496`) cancels with `pos - to`. So the cursor reads from the document's end, and returns text after `to`, which differs from what `next(0)` returns.
  - Input `Text.of(["aa"]).iterRange(1, 0).next(1)`: plain cm6 gives "aa" (and `next(0)` gives "a"); patched cm6 gives "" with `done`; Ferrum gives "" with `done` (`p016d` S3, S4).
  - F0870's document `one|two||three|four`, `iterRange(12, 2).next(2)`: plain gives "four" (and `next(0)` gives "thr"); patched gives "t"; Ferrum gives "t" (S1, S2).
  - In `p016`'s plain output, of the 1,150 reverse cases with a start below the document's end and a first skip above 0, 967 differ from that start's skip 0. Of the 857 with a start at the end, none does.
  - The code is right. The sentence describes cm6 falsely for most reverse ranges, and the row's `better` ("gets text of the range") is the true account.

### 5. The gates, read: agree, with VB-2, VB-3 and VB-4

- **Per row** (`delta/batch-b/<row>-row-gate.txt`, `-g6.txt`, `-panics-reach.txt`, floor 5e7e822):
  - `row-gate` passes at 7a8a0e5, e4125e3, 69033f2, 6b91075 and 275b88a. The failing tests at each (4, 3, 2, 0, 0) each name a `--later` row; the replay has 5,168 fixtures with 0 mismatch or pending.
  - Shown: `.016` 9 of 10, 1 left out whole for type or char; `.002` 12 of 12; `.012` 1 of 1; `.021` 4 of 5, 1 left out whole; `.018` none. These are `shown.jsonl`'s lists of cc9c145.
  - `g6 --row --changed --later` passes at each; its reach lists are point 4's. `panics --reach` passes at the base 888f2ee and at each commit: 59 listed pairs, 65 at `.012`, back to 59 at `.021` (point 4).
- **The `.016` model** (`016-probe.txt`, `g3prime/text-next/probe.out` at 7a8a0e5): 341 texts, 4,570,587 runs, 0 mismatches; 0 panics on ASCII text or with every skip 0.
- **At e4d8261** (`end/summary.txt`, `end/summary2.txt`):
  - `handoff` and `handoff2` fail only on `check_refs` clean: `{'RECORD': 5}` and `{'RECORD': 1}` (`end/handoff.txt:316-319`, `end/handoff2.txt:316-319`). Their `cargo test` has 0 failed, and every other check passes.
  - `g6`, `tree`, `tests`, `items` and `mutant-functions` pass. G5 under the patches compares 653 (`.001`), 80 (`.002`) and 787 (`.013`) changed new cases, 0 mismatch, and none for the other rows.
  - Coverage: 38 uncovered lines, 29 sorted. 8 of the 9 unsorted lines are batch A's eight (`delta/batch-a/coverage.txt`), moved. The 36 missed branch outcomes are batch A's set, by text. The ninth unsorted line is VB-4.
  - G8 (`end/g8-growth.txt`, 15 entries): `text.iter_range`, `charcategory.*`, `editor_state.char_categorizer` and `.word_at` grow by 0.04 or less on both sides. `change_desc.as_json.stringify` grows 1.00, at 2.38e7 ns at 100n against `to_json.stringify`'s 6.89e7 (Rust) and 3.70e7 (cm6). `change_desc.to_json`'s 1.42 against cm6's -0.10 is the verdict's (`g8-growth.txt:3`, +1.49): cm6 returns its own array.
- **Missed mutants** (`end/mutants-missed.md`, 24).
  - 17 are in functions no row changed, each already in `delta/batch-a/mutants-missed.md`, `conformance/mutants-missed.md` or `conformance/g2prime/mutants-missed.md`, at shifted lines: `Text::scan_identical` (2), `PartialEq for Text` (4), `RawCursor::next_inner` (2), `RawCursor::next`, `SectionIter::forward`, `Configuration::resolve` (3), `ensure_addr`, and the three below.
  - In functions a row changed, equivalent:
    - `src/facet.rs:111:72`, `is_static` deleted from `init_field` in `BUILTINS`, whose closure `.012` changed. It is in the earlier records too. The static flag only forbids `compute` on the facet. `init_field` is crate-private and never computed, and a facet whose inputs are all static gets a static slot whatever its flag.
    - `src/text.rs:1123:17`, `>` to `>=` in `PartialCursor::next_inner`: at `skip == limit` both set `skip = limit`.
    - `src/text.rs:1130:34`, `*` to `/`: the factor is ±1. Both are in `g2prime/mutants-missed.md:38`, `:40`; `.016` changed only the types of that function.
    - `src/text.rs:1147:17`, `<` to `<=` in `PartialCursor::next`: at 0 the clip gives `max(0, min(0, x)) = 0`.
    - `src/text.rs:1149:24`, `>` to `>=`: at 0 it gives `min(0, l)`. `l` is negative only where `next_inner` returns done before reading the skip.
    - `src/text.rs:1150:53` and `:82`, `-` to `+`: `next_inner` clips the skip again to `limit`, `pos - from` or `to - pos` after adding the distance to the range (`:1121-1124`), and `min(min(s, a) + e, l) = min(s + e, l)` for every `a >= l`, `e >= 0`. The sums stay below 3 times the document's length. This is a deduction; it holds for documents up to `isize::MAX / 3` bytes. The probe gives the original's output for both (`mprobe-mutants.out`).
  - **VB-2 (low): `src/text.rs:1149:24`, `>` to `<` and `>` to `==` in `PartialCursor::next`, are missed and not equivalent.** Either removes the clip of a positive skip, and `next_inner` then adds the distance to the range to a skip that can be `isize::MAX` (`:1121`).
    - Input `Text::of(&["abc"]).iter_range(1, 3)` then `next(isize::MAX)`, and `iter_range(2, 0)` then `next(isize::MAX)`.
    - Ferrum gives "" with `done` for both. Patched cm6 gives "" with `done` for `next(2^53-1)` and `next(5)`. Plain cm6 gives "" / `done` forward and "abc" backward (`p016f`).
    - Each mutant panics with `attempt to add with overflow` in the test profile (`mprobe-mutants.out`).
    - The clip is what keeps D17's rule ("no step of it leaves its type's range") since 7a8a0e5 removed the `i128` and the clamp. No test gives a partial cursor a skip near `isize::MAX` with the range's start ahead of the cursor.
  - **VB-3 (low): `src/change.rs:729:63`, `1 + text.lines()` to `1 * text.lines()` in `SetPartJson::serialize`, is missed and not equivalent.** The value is the length hint of `serialize_seq`, which serde_json ignores unless it is 0; `text.lines()` is at least 1.
    - A serializer that writes the length (bincode, MessagePack) writes it. For `ChangeSet::of(Change { from: 1, to: Some(2), insert: "x\ny" }, 3)`, `bincode::serialize(&set.as_json())` writes the replacement's length prefix as 3. It equals the bytes of `set.to_json()`'s `Value`, and the mutant writes 2 (`mprobe-original.out`, `mprobe-mutants.out`).
    - `as_json` returns `impl serde::Serialize + '_`, so any serializer can be given it. `as_json_writes_the_text_of_to_json` checks serde_json's text only. The sibling `+` to `-` is caught only because a one-line insertion makes the hint 0.
- **Hangs** (20): 5 in `text.rs` (`RawCursor::next_inner`, `RawCursor::next`, `step`) and 15 in `change.rs` (`ChangeSet::filter` 7, `split_lines`, `SectionIter::next`, `done`, `forward`). Each is in an earlier record (`delta/batch-a/mutants-missed.md`; `split_lines` in `gprime/mutants-missed.md:116`, `f/mutants-missed.md:229`). None is in a function a row changed. All are caught by a hang (M26).
- **VB-4 (low): `src/text.rs:744`, the `Tree::Node` arm of `Text::serialize_lines`, which `.018` added, is reached by no check** (`end/coverage.txt`, unsorted). No test serializes `as_json` of a replacement whose inserted text has more than 32 lines (a node, not a leaf). The code is right: `p018`'s inserted text of 100 lines gives `to_json`'s text. But a defect in that arm (a child skipped, or children in the wrong order) would pass every gate.

### 6. The texts beside the code: agree

- **`src/README.md`.**
  - The rows of `ChangeDesc::as_json` and `ChangeSet::as_json` (lines 26, 39) describe the views; they serialize as `to_json`'s value does.
  - `TextIterator::next` (line 308) cites `state.imp.016` ("within its range on a cursor that has one"). `Text::iter_range`, `Text::iter_lines`, `TextIterator` and `TextIntoIter` (292, 293, 307, 312) state nothing `.016` made false. `TextIntoIter`'s `next(0)` is unchanged.
  - `EditorState::TAB_SIZE`, `tab_size`, `create` and `from_json` (259, 260, 257, 256), `CharCategory`, `char_categorizer` and `word_at` (60, 269, 270) state nothing the rows made false.
- **The Unicode sentence (f3bda1e, M72; line 46)** now reads "at the Unicode version of the `unicode-segmentation` the build resolves (17.0 for the 1.13 the repository's `Cargo.lock` holds)", as the doc comments and `design.md` say (VA-3). `Cargo.lock` holds `unicode-segmentation` 1.13.3, whose `UNICODE_VERSION` is `(17, 0, 0)` (`src/tables.rs:17` of that crate).

### VB-5 (low): two records of the accepted verdict name tests that c10b097 removed

`raw/conformance-state.jsonl:442` and `:443` are `test` rows with `EQUIVALENT` verdicts for `from_json_s_initializer_of_a_field_without_from_json_panics_at_tr_state_when_a_reconfiguration_removes_a_higher_init` and `…_panics_when_another_field_s_create_reads_the_field`. `:172` (`state.EditorState^fromJSON.B3:h3`, `EXERCISED`) cites the second as its evidence. Both tests were removed with `.021`, and the initializer panic they assert no longer exists. `conf_check tests` passed at e4d8261 (`end/tests.txt`), so no tool sees it. Step 4's restated verdict reads these rows.

## Improvement delta step 4: the cm6 deviation line of TextIterator::next (E171)

Verifier run `delta/P1`, 2026-12-15, on the code of c7a83af (`crates/ferrum-state/src/text.rs:1246`, the `cm6 deviation:` line of `TextIterator::next`, written again by IQ2 under M69 reopened, Q221). I wrote none of the line, the code or the runs it was read from.

**What I ran.** All outputs are under `.scratch/delta/step4/P1/`.
- `python3 tools/oracle_patch.py ferrum-state run state.imp.016 docs/parity/ferrum-state/conformance/delta/iq/next-line.ts > patched.out`, and the same with `--plain` into `plain.out` (379,109 lines each). Then `analyze2.py` and `h4.py` from `conformance/delta/iq/`. `diff` of the regenerated `table2.txt` with the committed one is empty. `h4.py` prints `('no diff', 'kind, no diff'): 25636, ('diff', 'kind<=j'): 22760, ('no diff', 'no kind'): 22317`, and no `('diff', 'no kind')` or `('diff', 'kind>j')`.
- `clauses.py`: for each sequence, the first call at which the plain and patched outputs (value, done, lineBreak) differ, and whether a call of one of the line's kinds comes at or before it. It also checks the iter and `iterLines()` sequences, the backward positive first skip, what a call of the second kind reads, and whether each value the patched cursor returns lies in its range. `limits.py`: for the first nonzero call of each sequence, whether the two outputs differ at that call, on both sides of each limit the line states.
- `next-line-u.ts`: next-line.ts's enumeration over four documents outside ASCII (`["é😀"]`, `["a😀", "é"]`, `["😀", "", "éb"]`, `["aé", "b"]`), with bounds and skips in UTF-16 (198,292 sequences), run plain and patched into `plain-u.out` and `patched-u.out`. `clauses-u.py` and `limits.py` were run on those outputs.
- The crate against patched cm6: the probe `.scratch/delta/step4/P1/probe` (`src/main.rs`) runs each sequence on `ferrum-state` and compares value, done and lineBreak at every call, catching panics.
  - On `patched.out` (ASCII, so positions are equal in both units): `equal 379109, differ 0, panicked 0`.
  - On `plain.out`: `equal 231038, differ 148071`. 148,071 is the number of sequences on which `clauses.py` finds plain and patched cm6 different.
  - On non-ASCII documents: `to_bytes.py` restates `patched-u.out` in bytes. A bound converts through the document, and the skip of each call is the byte distance of the same number of code units from where the patched cursor's walk starts. Sequences with a bound or a landing inside a surrogate pair are left out, since D1 gives them no counterpart: 60,429 of them, plus the 5,832 `iter` sequences. On the 132,031 that remain: `equal 132031, differ 0, panicked 0`.

**Clause 1: "a cursor of `iter_range`, or of `iter_lines` with a range, returns only text of its range, at the place a skip names, a bound beyond the document being lowered to its length".**
- Every value the patched cursor returns, located from its recorded `pos` (cut values at the far bound), lies inside the range clipped to the document and equals the document's text there: `{True: 339865}`, none outside (`clauses.py`, ASCII runs).
- The Ferrum side is the same output, since the crate equals patched cm6 on every sequence.
- Agreement.

**Clause 2: "its results can differ from cm6's only from a call that gives it a skip other than 0 of one of these kinds".**
- Sequences with no skip other than 0: `no skip: equal 506 differ 0` (`table2.txt`).
- The `iter` and `iterLines()` cursors, which the line leaves out: `{('iter', '', True): 10206, ('lines', '', True): 7}` (all equal).
- Every range or lines-with-range sequence that differs holds a call of one of the three kinds at or before its first differing call: `{'differ, kind at or before': 148071, ('equal', 'no kind'): 170831, ('equal', 'kind'): 49994}`, with no `differ, NO kind before`.
- On the non-ASCII runs (cm6 plain against patched, UTF-16): `{'differ, kind at or before': 75846, ('equal', 'no kind'): 88392, ('equal', 'kind'): 28218}`, again none without a kind.
- In `table2.txt`, every row marked `some` or `ALWAYS` falls under a kind of the line. The rows not covered by the first nonzero skip's own kind differ only at a later call: forward `iterRange` with `to` beyond the document, `after done`/`after first`/`first`, `pos`, and `first`, `neg`, `lo=0`. Those later calls are of the second kind, as `h4.py` shows.
- Agreement.

**Clause 2a: "going forward, a negative skip given to the first `next` while the range's start (for `iter_lines`, the start of line `from`) lies above 0 and below both its end and the document's end".**
- Case where it says the results differ, and they do: `["abcdef"]`, `iterRange(2, 6)`, `next(-1)`, `next(0)`.
  - Plain cm6 gives `"ef"`, then done.
  - Patched cm6 gives `"cdef"`, then done.
  - Ferrum gives patched cm6's result.
- `iter_lines` case: `["a", "b", "c"]`, `iterLines(2, 4)`, `next(-1)`, `next(0)`, `next(0)`.
  - Plain cm6 gives `"c"`, done, done.
  - Patched cm6 gives `"b"`, `"c"`, done.
- Limits, from `limits.py` on the first call (whether the outputs differ at that call):
  - Inside `0 < lo < min(hi, L)`: range 23,328 differ and 972 equal with `hi <= L`, 15,552 differ and 648 equal with `hi > L`; lines 3,240 differ and 324 equal.
  - At `lo = 0`, `lo >= hi` and `lo >= L`: 0 differ, for range and lines alike (12,312, 4,536, 8,100, 1,944 and 10,692 range sequences; 9,720, 10,044 and 1,296 lines sequences).
  - The same holds on the non-ASCII runs.
- Agreement.

**Clause 2b: "or, on a range whose end lies beyond the document, a negative skip given while the cursor stands at the document's end, which here reads nothing".**
- Case: `["ab"]`, `iterRange(0, 6)`, `next(0)`, `next(2)`, `next(-2)`.
  - Plain cm6 gives `"ab"`, done, `"ab"`.
  - Patched cm6 and Ferrum give `"ab"`, done, done.
- Case: `iterRange(0, 6)`, `next(0)`, `next(-2)`.
  - Plain cm6 gives `"ab"`, `"ab"`.
  - Patched cm6 gives `"ab"`, done.
- Limits, on a later negative call of a forward range (`limits.py`):
  - `hi > L` with the cursor at `L`: 928 differ, 1,400 equal.
  - `hi > L` with the cursor not at `L`: 0 differ of 1,552.
  - `hi <= L`: 0 differ of 5,760.
  - The named case `iterRange(0, 2)`, `next(0)`, `next(-2)` is equal on both.
- "Reads nothing": every one of the 49,334 such calls returns `""` with `done` true in patched cm6 (28,544 on the non-ASCII runs).
- Agreement.

**Clause 2c: "going backward, a skip given before the cursor is done on a range that starts below the document's end".**
- Case: `["abcdef"]`, `iterRange(4, 1)`, `next(0)`, `next(-2)`, `next(0)`: equal on both. This kind "can" differ.
- Case where it differs: `["abc"]`, `iterRange(3, 1)`, `next(-1)`.
  - Plain cm6 gives `"abc"`.
  - Patched cm6 gives `"bc"`.
  - Ferrum gives `"bc"`.
- Limits, backward:
  - `lo < L` and not done: the first call differs for 28,188 negative and 42,930 positive skips. A later call differs for 1,069 negative and 1,156 positive skips.
  - `lo < L` and done before: 0 differ of 512.
  - `lo >= L`: 0 differ of 15,288, done or not.
  - The same holds on the non-ASCII runs.
- Agreement.

**Clause 2d: "a positive one given to the first `next` always giving another result than cm6's when the range ends within the document".**
- VB-1's case: `["aa"]`, `iterRange(1, 0)`, `next(1)`.
  - Plain cm6 gives `"aa"`.
  - Patched cm6 and Ferrum give done.
- F0870, `iterRange(12, 2)`, `next(2)`.
  - Plain cm6 gives `"four"`.
  - Patched cm6 gives `"t"`.
- Limits:
  - `hi <= L`: 34,344 of 34,344 differ at the first call (16,848 of 16,848 on the non-ASCII runs).
  - `hi > L`: 8,586 differ and 18,306 do not.
  - So "always" holds exactly where the line bounds it.
- This is the clause VB-1 found false in the earlier text. The earlier text gave no such skip a difference. This one does.
- Agreement.

**What these runs do not show.**
- Skips are drawn from {-9, -3, -2, -1, 0, 1, 2, 3, 9}.
- Bounds go up to two past the length, with sequences of three skips and then two `next(0)`.
- Documents are at most 9 bytes long and are one leaf: none has more than 32 lines.
- The crate's equality with patched cm6 outside ASCII is shown only on sequences whose bounds and landings convert to char boundaries, with the conversion `to_bytes.py` states.
- A cursor reused after a caught panic of an earlier call is outside every run. On it, the crate's cut can panic where the `# Panics` text of `TextIterator::next` says it never does. That is the `FINDING` of `src/char.rs:34` (`raw/conformance-text.jsonl:66`, round `delta/P1`). Its results there are no cm6 comparison: cm6 never threw on the earlier call.

**Result.** Every clause of the line agrees with the runs. No clause has a mismatch.
