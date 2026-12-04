// Conformance step 5 (d) W1, W1b and W2c (Q158, Q160), (e) W3 (Q166, Q167), W5 (the record of I3a), W6 (the `from_json` escape) and W7 (the escapes of `replaceSelection` and `update`): the cm6 values of the written tests of units text, change, rangeset and state.
// Run: npx tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/written/values.ts \
//   > docs/parity/ferrum-state/written/values.out
import {ChangeDesc, ChangeSet, Compartment, EditorSelection, EditorState, Prec, SelectionRange, StateField, Text, RangeSet, RangeSetBuilder, RangeValue, countColumn, findColumn} from "@codemirror/state"

const out = (name: string, v: any) => console.log(name, "=>", JSON.stringify(v))
const tryIt = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }

// item 1: integral floats in the JSON readers (JSON.parse of the text, then fromJSON)
for (const t of ["[5.0,-1]", "[2,-1,3e0,0]", "[9007199254740991.0,-1]", "[9007199254740992.0,-1]", "[9223372036854775808.0,-1]"]) {
  out(`desc ${t}`, tryIt(() => { const d = ChangeDesc.fromJSON(JSON.parse(t)); return {json: d.toJSON(), length: d.length, newLength: d.newLength} }))
}
for (const t of ['[[2.0,"a"],3e0]', '[9007199254740992.0]']) {
  out(`set ${t}`, tryIt(() => { const s = ChangeSet.fromJSON(JSON.parse(t)); return {json: s.toJSON(), length: s.length, newLength: s.newLength} }))
}
// conformance-change.jsonl:217, :218
for (const t of ['{"anchor":1e16,"head":0}', '{"anchor":10000000000000000,"head":0}', '{"anchor":10000000000000001,"head":0}',
                 '{"anchor":0,"head":9223372036854774784}', '{"anchor":9223372036854775807,"head":0}']) {
  out(`range ${t}`, tryIt(() => { const r = SelectionRange.fromJSON(JSON.parse(t)); return [r.anchor, r.head] }))
}
// conformance-change.jsonl:116, :117: totals
out("desc total", tryIt(() => ChangeDesc.fromJSON([9223372036854774784, -1, 9223372036854774784, -1]).length))
out("desc new total", tryIt(() => ChangeDesc.fromJSON([0, 9223372036854774784, 0, 9223372036854774784]).newLength))
// map_desc whose new length passes isize::MAX
out("mapDesc 2^62", tryIt(() => { const r = ChangeDesc.fromJSON([0, 2 ** 62]).mapDesc(ChangeDesc.fromJSON([0, 2 ** 62])); return {json: r.toJSON(), length: r.length, newLength: r.newLength} }))
// :120 (mapPos), :124 (touchesRange), :127 (empty), :134 (of)
const d6 = ChangeDesc.fromJSON([2, -1, 2, 3, 2, -1])
out("mapPos 2^64", tryIt(() => d6.mapPos(2 ** 64)))
out("mapPos 2^63", tryIt(() => d6.mapPos(2 ** 63)))
out("touchesRange 0 2^64", tryIt(() => d6.touchesRange(0, 2 ** 64)))
out("touchesRange 0 6", tryIt(() => d6.touchesRange(0, 6)))
out("touchesRange 7 2^64", tryIt(() => d6.touchesRange(7, 2 ** 64)))
out("empty 2^63 mapPos 0", tryIt(() => ChangeSet.empty(2 ** 63).mapPos(0)))
out("of 0..2^64 len 5", tryIt(() => ChangeSet.of({from: 0, to: 2 ** 64}, 5).toJSON()))
out("of 2^64 len 5", tryIt(() => ChangeSet.of({from: 2 ** 64}, 5).toJSON()))
out("of 2^64 insert len 5", tryIt(() => ChangeSet.of({from: 2 ** 64, insert: "x"}, 5).toJSON()))
// :130, :131: a change filter's ranges
for (const r of [[0, 2 ** 64], [0, 6], [2 ** 64, 2 ** 64, 0, 6], [2, 2 ** 64]]) {
  const st = EditorState.create({doc: "onetwo", extensions: EditorState.changeFilter.of(() => r)})
  out(`filter ${JSON.stringify(r)}`, tryIt(() => st.update({changes: {from: 0, to: 6}}).state.doc.toString()))
}

// text: conformance-text.jsonl:133, iterRange with a bound beyond the end
const drain = (it: any) => { const r: string[] = []; for (;;) { it.next(); if (it.done) return r; r.push(it.value) } }
const t2 = Text.of(["one", "two"])
out("iterRange 0 2^63", tryIt(() => drain(t2.iterRange(0, 2 ** 63))))
out("iterRange 0 2^64", tryIt(() => drain(t2.iterRange(0, 2 ** 64))))
out("iterRange 2^64 0", tryIt(() => drain(t2.iterRange(2 ** 64, 0))))
// text: a text doubled by append: cm6 builds no shared tree of that length (the step at which it fails)
{
  let d = Text.of(new Array(1024).fill("x")), i = 0
  try { for (; i < 53; i++) d = d.append(d) } catch (e: any) { out("append doubled fails at step", {i, length: d.length, error: e.message}) }
}
// item 4: state.cm6.216.d2
out("countColumn tabs 2^64-1 2", countColumn("\t\t", 2 ** 64 - 1, 2))
out("findColumn tabs x 2^64-1 2^64-1", findColumn("\t\tx", 2 ** 64 - 1, 2 ** 64 - 1))
out("findColumn tabs x 3 2^64-1", findColumn("\t\tx", 3, 2 ** 64 - 1))
out("findColumn tabs x 2^64-1 4", findColumn("\t\tx", 2 ** 64 - 1, 4))
out("findColumn tabs x 2^64-1 4 strict", findColumn("\t\tx", 2 ** 64 - 1, 4, true))

// rangeset
class M extends RangeValue { constructor(readonly name: string, readonly isPoint = false) { super(); this.point = isPoint } eq(o: M) { return this.name == o.name } }
const a = new M("a"), b = new M("b")
const s = RangeSet.of([a.range(1, 2), b.range(4, 6)])
const list = (c: any) => { const r: any[] = []; while (c.value) { r.push([c.from, c.to, c.value.name]); c.next() } return {ranges: r, from: c.from, to: c.to} }
out("iter 2^64", list(s.iter(2 ** 64)))
out("iter 2^63", list(s.iter(2 ** 63)))
out("iterSets 2^64", list(RangeSet.iter([s, s], 2 ** 64)))
out("goto 2^64", (() => { const c = s.iter(0); c.next(); c.goto(2 ** 64); return list(c) })())
out("iter 2e9", list(s.iter(2e9)))
for (const [ff, ft] of [[0, 2 ** 64], [0, undefined], [2 ** 64, undefined], [0, 100]] as [number, number | undefined][]) {
  let calls = 0
  const r = s.update({filter: () => { calls++; return false }, filterFrom: ff, filterTo: ft})
  out(`update filter false ${ff} ${ft}`, {ranges: list(r.iter()).ranges, calls})
}
{ const calls: any[] = []; s.between(0, 2 ** 64, (f, t, v) => { calls.push([f, t, (v as M).name]) }); out("between 0 2^64", calls) }
{ const calls: any[] = []; s.between(2 ** 63, 10, (f, t, v) => { calls.push([f, t, (v as M).name]) }); out("between 2^63 10", calls) }
{ const calls: any[] = []; s.between(2 ** 63, 2 ** 64, (f, t, v) => { calls.push([f, t, (v as M).name]) }); out("between 2^63 2^64", calls) }
{
  const calls: any[] = []
  const cmp = {compareRange: (f: number, t: number) => calls.push(["range", f, t]), comparePoint: (f: number, t: number) => calls.push(["point", f, t])}
  RangeSet.compare([s], [RangeSet.of([a.range(1, 3)])], ChangeSet.empty(10), cmp, 2 ** 64)
  out("compare minPointSize 2^64", calls)
  const calls2: any[] = []
  const cmp2 = {compareRange: (f: number, t: number) => calls2.push(["range", f, t]), comparePoint: (f: number, t: number) => calls2.push(["point", f, t])}
  RangeSet.compare([s], [RangeSet.of([a.range(1, 3)])], ChangeSet.empty(10), cmp2)
  out("compare minPointSize none", calls2)
}
{
  const p = new M("p", true), q = new M("q", true), r = new M("r", true)
  const x = RangeSet.of([p.range(1, 2), q.range(4, 6)]), y = RangeSet.of([p.range(1, 2), r.range(4, 6)])
  out("eq differing from 2^64 to 999999999", RangeSet.eq([x], [y], 2 ** 64, 999999999))
  out("eq differing from 0 to 999999999", RangeSet.eq([x], [y], 0, 999999999))
  out("eq differing from 0 to 2e9 (does not return in cm6: not run)", null)
  const sp: any[] = []
  const it = {span: (f: number, t: number, act: any[], o: number) => sp.push(["span", f, t, act.map(v => v.name), o]), point: (f: number, t: number, v: any, act: any[], o: number, i: number) => sp.push(["point", f, t, v.name, act.map(v => v.name), o, i])}
  const open = RangeSet.spans([s], 0, 10, it, 2 ** 64)
  out("spans 0 10 minPointSize 2^64", {spans: sp, open})
  const sp2: any[] = []
  const it2 = {span: (f: number, t: number, act: any[], o: number) => sp2.push(["span", f, t, act.map(v => v.name), o]), point: (f: number, t: number, v: any, act: any[], o: number, i: number) => sp2.push(["point", f, t, v.name, act.map(v => v.name), o, i])}
  const open2 = RangeSet.spans([s], 0, 10, it2)
  out("spans 0 10", {spans: sp2, open: open2})
}

// W1b: the exact integers of the readers (JSON.stringify shortens a double above 2^53; BigInt gives every digit)
const exact = (v: number) => BigInt(v).toString()
for (const t of ['{"anchor":10000000000000001,"head":0}', '{"anchor":0,"head":9223372036854774784}',
                 '{"anchor":9223372036854775807,"head":0}', '{"anchor":9223372036854775808,"head":0}',
                 '{"anchor":0,"head":9223372036854775808}']) {
  out(`range exact ${t}`, tryIt(() => { const r = SelectionRange.fromJSON(JSON.parse(t)); return [exact(r.anchor), exact(r.head)] }))
}
for (const t of ["[9007199254740992.0,-1]", "[9223372036854775808.0,-1]", "[9223372036854775807,-1]", "[0,9223372036854774784]"]) {
  out(`desc exact ${t}`, tryIt(() => { const d = ChangeDesc.fromJSON(JSON.parse(t)); return {length: exact(d.length), newLength: exact(d.newLength)} }))
}
out("set exact [9007199254740992.0]", tryIt(() => exact(ChangeSet.fromJSON(JSON.parse("[9007199254740992.0]")).length)))
out("mapDesc 2^62 exact", tryIt(() => { const r = ChangeDesc.fromJSON([0, 2 ** 62]).mapDesc(ChangeDesc.fromJSON([0, 2 ** 62])); return {length: exact(r.length), newLength: exact(r.newLength)} }))
out("desc total exact", exact(ChangeDesc.fromJSON([9223372036854774784, -1, 9223372036854774784, -1]).length))

// W2c, Q160: JSON text parsed by JSON.parse, then read as section lengths
for (const t of ["[9007199254740991.0,-1]", "[961402497.0000000000000,-1]", "[0,961402497.0000000000000]"]) {
  out(`Q160 desc ${t}`, tryIt(() => { const d = ChangeDesc.fromJSON(JSON.parse(t)); return {json: d.toJSON(), length: exact(d.length), newLength: exact(d.newLength)} }))
}
for (const t of ["[9007199254740991.0]", "[961402497.0000000000000]", '[[961402497.0000000000000,"a"]]']) {
  out(`Q160 set ${t}`, tryIt(() => { const s = ChangeSet.fromJSON(JSON.parse(t)); return {json: s.toJSON(), length: exact(s.length), newLength: exact(s.newLength)} }))
}
// W2c, Q158: three sets at the top of the domain, built, updated and mapped; every position is a multiple of
// 1024 at or above 2^62, so that cm6's doubles are the exact integers. The ranges added by `update` are below 1e9: once
// its cursor has ended it stands at C.Far = 1e9 (rangeset.ts:630), below a range added above 1e9 after the set's last
// range, and cm6 hands the cursor's null value to the builder (rangeset.ts:281). It throws a TypeError for a range
// added at 2e9 to a set below 1e9 (rangeset.ts:537), and does not return when the set holds a range above 1e9; both are
// the row state.cm6.183.d2 (written/update.ts). `RangeSet.compare` is not run here: over a change description whose
// document is 1e9 long or longer it does not return in cm6 (rangeset.ts:818, :891), the row state.cm6.188.d3
// (written/compare.ts)
{
  const T = 9223372036854774784, P = 2 ** 62
  const c = new M("c")
  const xs = (set: any) => { const r: any[] = []; for (const it = set.iter(); it.value; it.next()) r.push([exact(it.from), exact(it.to), (it.value as M).name]); return r }
  const control = (label: string, ranges: any[], add: any[], changes: any, len: number) => {
    const set = RangeSet.of(ranges)
    const build = new RangeSetBuilder<M>()
    for (const r of ranges) build.add(r.from, r.to, r.value)
    const built = build.finish()
    const updated = set.update({add, sort: true})
    const mapped = set.map(ChangeSet.of(changes, len))
    out(`Q158 ${label}`, {of: xs(set), size: set.size, builder: xs(built), updated: xs(updated), updatedSize: updated.size,
      mapped: xs(mapped)})
  }
  control("a range at 2^62", [a.range(1, 2), b.range(P, P + 1024)], [c.range(5, 6)], {from: 0, insert: "x".repeat(1024)}, P + 4096)
  control("a range ending at 2^63-1024", [a.range(1, 2), b.range(P, T)], [c.range(5, 6)], {from: 0, to: 1024}, T)
  control("a first range at 2^63-1024", [b.range(T, T)], [a.range(5, 6)], {from: 0, to: 1024}, T)
}
// (e) W3, Q166 and Q167 (docs/decisions/ferrum-state.md "Q165 to Q167"). The set of state.ChangeSet.invert.B3: `invert`
// given a document shorter than the set, then mapped, holds no text for its insertion (Q152). `calls` are the callback's
// calls before the result or the throw.
{
  const b3 = ChangeSet.of({from: 2, to: 4, insert: "abc"}, 6).invert(Text.of(["ab"])).map(ChangeSet.of({from: 0, insert: "z"}, 7))
  out("Q166 B3 set", {length: b3.length, newLength: b3.newLength, desc: b3.desc.toJSON()})
  for (const individual of [false, true]) {
    for (const [name, target] of [["set", b3], ["desc", b3.desc]] as [string, any][]) {
      const calls: number[][] = []
      const r = tryIt(() => target.iterChangedRanges((fA: number, tA: number, fB: number, tB: number) => calls.push([fA, tA, fB, tB]), individual))
      out(`Q166 ${name} iterChangedRanges ${individual}`, {result: r, calls})
    }
  }
  // compose with equal lengths and an unchanged section of length 0, which only fromJSON builds (state.cm6.156.d2).
  // composeDesc is called on the descriptions: called on a set whose operand is empty it returns the set itself
  // (change.ts:97), an identity Ferrum's ChangeDesc result does not have
  for (const [a, b] of [[[5, 0], [[5, "x"]]], [[[2, "a"], 3, 0], [[1, "z"], 3]], [[5, 0], [5]], [[5], [5, 0]]] as any[][]) {
    const x = ChangeSet.fromJSON(a), y = ChangeSet.fromJSON(b)
    const label = `${JSON.stringify(a)} ${JSON.stringify(b)}`
    out(`Q167 lengths ${label}`, {newLength: x.newLength, length: y.length})
    out(`Q167 compose ${label}`, tryIt(() => x.compose(y).toJSON()))
    out(`Q167 desc composeDesc ${label}`, tryIt(() => x.desc.composeDesc(y.desc).toJSON()))
  }
  // ChangeSet.of given the B3 set beside another change (change.ts:320, :330, :563)
  out("Q167 of [B3, q at 7] 8", tryIt(() => ChangeSet.of([b3, {from: 7, insert: "q"}], 8).toJSON()))
  const w = tryIt(() => ChangeSet.of([{from: 0, insert: "w"}, b3], 8))
  out("Q167 of [w at 0, B3] 8", w.ok ? {length: w.ok.length, newLength: w.ok.newLength, desc: w.ok.desc.toJSON()} : w)
  out("Q167 of [w at 0, B3] 8 toJSON", tryIt(() => w.ok.toJSON()))
}

// (e) W5, the record of I3a ("cm6 on the stated pair", docs/decisions/method.md): RangeSet.compare maps the position of
// a chunk shared by both groups through the text diff (findSharedChunks, rangeset.ts:577), which throws for a chunk
// beyond the diff's length (change.ts:140); a set only in the old group is never mapped.
{
  const s = RangeSet.of([a.range(15, 20)]), t = RangeSet.of([b.range(4, 6)])
  const diff = ChangeSet.of({from: 2, insert: "x"}, 10)
  for (const [label, oldSets, newSets] of [["[s] [s, t]", [s], [s, t]], ["[s] [t]", [s], [t]]] as [string, RangeSet<M>[], RangeSet<M>[]][]) {
    const calls: any[] = []
    const names = (vs: readonly M[]) => vs.map(v => v.name)
    const cmp = {
      compareRange: (f: number, t: number, x: M[], y: M[]) => calls.push(["range", f, t, names(x), names(y)]),
      comparePoint: (f: number, t: number, x: M | null, y: M | null) => calls.push(["point", f, t, x ? [x.name] : [], y ? [y.name] : []])
    }
    const r = tryIt(() => RangeSet.compare(oldSets, newSets, diff, cmp))
    out(`I3a compare ${label} over insert x at 2 of 10`, {result: r, calls})
  }
}

// (e) W6, the `from_json` escape (docs/decisions/ferrum-state.md "I3c's merge, Q174 and the `from_json` escape", item
// 3): `f` has no fromJSON, so the initializer fromJSON adds for it (state.ts:229) throws wherever it runs. (1) A higher
// `init` hides it at fromJSON (facet.ts:318); a reconfiguration that removes that `init` makes the JSON initializer the
// field's new one, and the slot's reconfigure runs it (facet.ts:339-340) when `tr.state` is built. (2) A field of higher
// precedence reads `f` in its `create`, which runs the JSON initializer through `EditorState.field` (state.ts:74).
{
  const json = {doc: "ab", selection: {ranges: [{anchor: 0, head: 0}], main: 0}, f: 5}
  const f = StateField.define<number>({create: () => 1, update: v => v})
  const c = new Compartment
  let st: EditorState | undefined
  out("W6 fromJSON (1) reconfigure: fromJSON, f", tryIt(() => { st = EditorState.fromJSON(json, {extensions: [f, c.of(Prec.highest(f.init(() => 7)))]}, {f}); return st.field(f) }))
  let tr: any
  // `update` returns: the value read is the transaction's effect count, which does not build `tr.state`
  // (`tr.reconfigured` would: transaction.ts:237)
  out("W6 fromJSON (1) reconfigure: update", tryIt(() => { tr = st!.update({effects: c.reconfigure([])}); return tr.effects.length }))
  out("W6 fromJSON (1) reconfigure: tr.state", tryIt(() => tr.state.field(f)))
  const g = StateField.define<number>({create: s => s.field(f) + 1, update: v => v})
  out("W6 fromJSON (2) field read in a create", tryIt(() => EditorState.fromJSON(json, {extensions: [Prec.highest(g)]}, {f}).field(g)))
}

// (e) W7, the two escapes of docs/decisions/ferrum-state.md "I3d's merge, Q175 and two escapes", items 4 and 5. Each
// call is read only for whether it returns; a throw is printed with the file and line of its first stack frame (`site`,
// the source of `.harness/state/cm6/state/src`, which is `mirrors/cm6/state/src` at the pin), which names the row of
// `raw/throws.jsonl` it raises. (1) `replaceSelection` builds its changes in `changeByRange` (state.ts:131) from each
// range's `from` and `to`, which `undirectionalRange` stores as given (selection.ts:218); the second document puts a
// character outside ASCII (two UTF-16 units) before the range, and its positions are offsets past it. (2) `update` merges
// a second spec whose changes are a ChangeSet without checking its length (transaction.ts:334, :348-349). (3) A single
// spec whose ChangeSet has another length: what `update` and then `tr.state` do.
{
  const trySite = (f: () => any) => {
    try { return {ok: f()} } catch (e: any) {
      const frame = /([\w.-]+\.ts):(\d+):\d+/.exec(String(e.stack))
      return {error: e.constructor.name, message: e.message, site: frame ? `${frame[1]}:${frame[2]}` : null}
    }
  }
  for (const prefix of ["", "\u{1F600}"]) {
    const p = prefix.length
    const st = EditorState.create({
      doc: prefix + "abcd",
      selection: EditorSelection.create([EditorSelection.cursor(0), EditorSelection.undirectionalRange(p + 3, p + 1)]),
      extensions: EditorState.allowMultipleSelections.of(true)
    })
    const label = `W7 replaceSelection (1) ${JSON.stringify(prefix + "abcd")} [cursor(0), undirectionalRange(${p + 3}, ${p + 1})]`
    out(`${label}: create, ranges`, st.selection.ranges.map(r => [r.from, r.to]))
    out(`${label}: replaceSelection("x")`, trySite(() => { st.replaceSelection("x"); return "returned" }))
  }
  const abc = EditorState.create({doc: "abc"})
  const first = {changes: {from: 0, insert: "x"}}
  out("W7 update (2) insert x at 0, then a set of length 3, sequential", trySite(() => {
    abc.update(first, {changes: ChangeSet.of({from: 0, insert: "y"}, 3), sequential: true}); return "returned"
  }))
  out("W7 update (2) insert x at 0, then a set of length 4, not sequential", trySite(() => {
    abc.update(first, {changes: ChangeSet.of({from: 0, insert: "y"}, 4), sequential: false}); return "returned"
  }))
  let tr: any
  out("W7 update (3) one set of length 4: update", trySite(() => {
    tr = abc.update({changes: ChangeSet.of({from: 0, insert: "y"}, 4)}); return "returned"
  }))
  if (tr) out("W7 update (3) one set of length 4: tr.state", trySite(() => tr.state.doc.toString()))
}
