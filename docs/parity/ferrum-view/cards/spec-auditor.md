# spec-auditor card: S4, the lazy-read check, its fixes (ferrum-view and ferrum-state)

Your run is (ii) of the row "S4, the lazy-read check" of `docs/parity/ferrum-view/plan.md`. A chunk's interpreter op
reads every key of its input before it returns (`tools/cm6/program.ts`, its header "Reading every part of an input"):
an op that hands cm6 a spec or data that cm6 reads only on demand calls `markRead` on it when it builds it, since a
program may never trigger the read. Replay now reports each key of an op's input first read after that op returned
(`tracked` in `tools/cm6/program.ts`), and `tools/spec_check.py` fails on one ("have keys read after their op
returned"). Your run makes every listed op read its keys before it returns. No output changes.

## lazy-read fixes

**Redoes:** none

### The list

From `npx tsx --tsconfig .harness/state/tsconfig.json tools/cm6/replay.ts ferrum-state text change facet state rangeset`
and `npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/replay.ts ferrum-view decoration heights layer tooltip view
extension gutter motion input render` at the commit of this card: `late`, as "<op> <path>": fixtures (array indexes
written []). The chunks not named have none.

| crate | chunk | op (where it is registered) | paths read late: fixtures |
|---|---|---|---|
| ferrum-state | facet | `combineConfig.entries` (`docs/parity/ferrum-state/oracle/cm6/facet/interp.ts:516`) | `/defaults/b/[]`: 1 |
| ferrum-state | facet | `ext` (`docs/parity/ferrum-state/oracle/cm6/facet/interp.ts:520`, `Scope.build`) | `/steps/[]/node/computeN/[]/const/length`: 1; `/steps/[]/node/computeN/[]/const/[]`: 1 |
| ferrum-state | facet | `define` (`docs/parity/ferrum-state/oracle/cm6/facet/interp.ts:519`, `Scope.define`) | `/steps/[]/def/[]/create/fresh`: 4; `/steps/[]/def/[]/create/fresh/v`: 3 |
| ferrum-state | state | `define` (`docs/parity/ferrum-state/oracle/cm6/state/interp.ts:368`, the facet chunk's `Scope`) | `/steps/[]/def/[]/create/throw`: 2; `/steps/[]/def/[]/update/throwOnce`: 1 |
| ferrum-view | decoration | `ext.contentAttributes` (`docs/parity/ferrum-view/oracle/cm6/decoration/interp.ts:343`) | `/steps/[]/extensions/[]/attrs/dir`: 2 |
| ferrum-view | view | `ext.editorAttributes` (`docs/parity/ferrum-view/oracle/cm6/view/interp.ts:594`) | `/steps/[]/config/extensions/[]/attrs/style`: 83; `/steps/[]/attrs/style`: 77; `/steps/[]/attrs/dir`: 24; `/steps/[]/args/[]/of/effects/ext/attrs/data-x`: 1 |
| ferrum-view | view | `ext.contentAttributes` (`docs/parity/ferrum-view/oracle/cm6/view/interp.ts:777`) | `/steps/[]/config/extensions/[]/attrs/class`: 1; `/steps/[]/state/extensions/[]/attrs/class`: 1 |
| ferrum-view | input | `event.fireDuringUpdate` (`docs/parity/ferrum-view/oracle/cm6/input/interp.ts:612`) | `/steps/[]/extensions/[]/target/selector`: 2 |
| ferrum-view | render | `ext.gutter` (`docs/parity/ferrum-view/oracle/cm6/render/interp.ts:805`) | `/steps/[]/extensions/[]/byLines`: 4 |

To find the fixtures behind a path, run `npx tsx --tsconfig .harness/<state|view>/tsconfig.json
tools/cm6/replay.ts <crate> <chunk>` and read its `late`; for one fixture's ops, `--trace <chunk> <fixture id>` (the
header of `tools/cm6/replay.ts`).

### The fix

- In each listed op, read the listed keys before the op returns: `markRead(<the value>)` where the op hands cm6 the
  value itself (`ext.phrases`, `docs/parity/ferrum-view/oracle/cm6/decoration/interp.ts:341`, and `ext.contentAttributes`
  of the gutter chunk, `docs/parity/ferrum-view/oracle/cm6/gutter/interp.ts:482`, are the form), or a read into a local
  that a callback closes over where the op builds a callback (`ext.wordChars`,
  `docs/parity/ferrum-view/oracle/cm6/input/interp.ts:1014`). A `Scope` method shared by the two `ferrum-state` chunks
  is fixed once, in `docs/parity/ferrum-state/oracle/cm6/facet/interp.ts`.
- Change nothing else in an op: what it gives cm6 and what cm6 does with it stay the same.
- A listed read that no op of an interpreter makes (the evaluator's, or a tool's under `tools/`) is no fix of yours:
  name it in your report with its fixture and path, and change nothing under `tools/`.
- Write only the interpreters named in the list; no fixture, row or generator changes.

### Before you report

For each chunk of the list, `python3 tools/spec_check.py <crate> --chunk <chunk>` passes: "0 have keys read after their
op returned", "regenerated <chunk>: identical", "checks passed". Run them one at a time. Run `python3 tools/ledger.py
checkpoint '<ops fixed; the chunk next>'` after each chunk passes. Your working files go in `.scratch/spec-auditor/<your
id>/`, none under `docs/`. No commit: the orchestrator merges.

**Final report:** per op, the change (file and line) and the count of late keys before and after; per chunk, the three
lines above of its `spec_check`; any listed read you did not fix and why; then the two lines `CLAUDE.md` "Reporting from
a card" asks for.
