// Conformance step 5 (d) W1, W1b and W2c (Q158, Q160), (e) W3 (Q166, Q167), W5 (the record of I3a), W6 (the `from_json` escape) and W7 (the escapes of `replaceSelection` and `update`), (g′) W9a (Q184, Q187), W11 (the second site of state.cm6.190.d3): the cm6 values of the written tests of units text, change, rangeset and state.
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

// (g′) W9a: the checks of units text and change (plan.md "Conformance" step 5 (g′) item 1; Q184, Q187). Positions in
// UTF-16 units; the Rust tests convert them through the same text. `exact` prints every digit of a double.
{
  const lined = (n: number, tag: string) => Array.from({length: n}, (_, i) => i % 7 == 3 ? "" : `${tag}${i}é`)
  // conformance-text.jsonl:327: lengths that differ, line counts that do not, the shorter ending in an empty line
  for (const [a, b] of [[["a", ""], ["a", "z"]], [["a", ""], ["a", "b"]], [["a", "", ""], ["a", "", "b"]]]) {
    const [x, y] = [Text.of(a), Text.of(b)]
    out(`W9a eq ${JSON.stringify(a)} ${JSON.stringify(b)}`, [x.eq(y), y.eq(x)])
  }
  // conformance-text.jsonl:322 to :326: a text of `l<i>é` lines (every 7th from 3 empty) against itself with the first
  // character of line `k` replaced by "m", and by the same "l"
  for (const [n, k] of [[70, 65], [700, 404], [40000, 1664]]) {
    const d = Text.of(lined(n, "l")), at = d.line(k).from
    for (const ch of ["m", "l"]) {
      const e = d.replace(at, at + 1, Text.of([ch]))
      out(`W9a eq lines ${n} line ${k} first char ${ch}`, [d.eq(e), e.eq(d)])
    }
  }
  // conformance-text.jsonl:335: the 40-line text, a range over the "é" of line 1 (units 2 to 3), first skip 5
  {
    const it = Text.of(lined(40, "l")).iterRange(2, 3)
    it.next(5)
    out("W9a iterRange 40 lines over é next(5)", {value: it.value, lineBreak: it.lineBreak, done: it.done})
  }
  // conformance-text.jsonl:338: both bounds at or above 2^63
  const t2 = Text.of(["one", "two"])
  out("W9a iterRange 2^63 2^64", drain(t2.iterRange(2 ** 63, 2 ** 64)))
  out("W9a iterRange 2^64 2^63", drain(t2.iterRange(2 ** 64, 2 ** 63)))
  out("W9a iterRange 2^64 2^64", drain(t2.iterRange(2 ** 64, 2 ** 64)))
  // conformance-text.jsonl:339: a column of 2^63 - 1, which no double holds (it rounds to 2^63), and findColumn with a
  // tab size of 2^63 + 1, which rounds to 2^63
  out("W9a countColumn tab 2^63-1 1", exact(countColumn("\t", 2 ** 63 - 1, 1)))
  out("W9a findColumn tabs x 2^64 2^63+1", findColumn("\t\tx", 2 ** 64, 2 ** 63 + 1))

  // conformance-change.jsonl:288, :275: a deletion beside a large total
  out("W9a desc exact [2^63-1024,0,0,2^63-1024]", tryIt(() => { const d = ChangeDesc.fromJSON([9223372036854774784, 0, 0, 9223372036854774784]); return {length: exact(d.length), newLength: exact(d.newLength)} }))
  // conformance-change.jsonl:289: `of` whose new length passes 2^63 - 1 although its length does not, and the set's own
  // `map` at that bound (2^63 - 1024 + 1023 is 2^63 - 1, which rounds to 2^63)
  out("W9a of insert x at 0 len 2^63-1", tryIt(() => { const s = ChangeSet.of({from: 0, insert: "x"}, 2 ** 63 - 1); return {length: exact(s.length), newLength: exact(s.newLength)} }))
  for (const n of [1023, 1024]) {
    out(`W9a set map insert ${n} at 0 over [0,2^63-1024]`, tryIt(() => {
      const s = ChangeSet.of({from: 0, insert: "x".repeat(n)}, 0).map(ChangeDesc.fromJSON([0, 9223372036854774784]))
      return {length: exact(s.length), newLength: exact(s.newLength)}
    }))
  }
  // conformance-change.jsonl:276: the set's own iterChangedRanges on sets that hold their texts (C2r's three sets)
  for (const [label, spec] of [["one", {from: 1, to: 3, insert: "xyz"}],
                               ["two", [{from: 0, insert: "a"}, {from: 1, to: 2, insert: ""}, {from: 3, to: 5, insert: "bc"}]],
                               ["adjacent", [{from: 1, to: 2, insert: "p"}, {from: 2, to: 4}]]] as [string, any][]) {
    const s = ChangeSet.of(spec, 6)
    for (const individual of [false, true]) {
      const calls: number[][] = []
      s.iterChangedRanges((fA, tA, fB, tB) => { calls.push([fA, tA, fB, tB]) }, individual)
      out(`W9a set iterChangedRanges ${label} ${individual}`, calls)
    }
  }
  // Q187: cm6 returns a set where Ferrum panics under D17 (a part, or the parts composed up to one, past 2^63 - 1)
  const q187 = (label: string, spec: any, len: number) =>
    out(`W9a Q187 ${label}`, tryIt(() => { const s = ChangeSet.of(spec, len); return {length: exact(s.length), newLength: exact(s.newLength)} }))
  q187("E [insert abc at 5, delete 0..10] len 2^63-3", [{from: 5, insert: "abc"}, {from: 0, to: 10}], 2 ** 63 - 3)
  q187("C2r [delete 0..2^63-1, insert x at 0] len 2^63-1", [{from: 0, to: 2 ** 63 - 1}, {from: 0, insert: "x"}], 2 ** 63 - 1)
  q187("decision [insert ab at 5, insert ab at 3, delete 0..10] len 2^63-3", [{from: 5, insert: "ab"}, {from: 3, insert: "ab"}, {from: 0, to: 10}], 2 ** 63 - 3)
}

// (g′) W11, state.cm6.190.d3's second site (conformance-rangeset.jsonl:371, :372): where `HeapCursor.forward` meets its
// ended cursor (value null, `to` C.Far = 1e9) at position 1e9 and reads `null.endSide` (rangeset.ts:705). It needs a
// heap cursor: a point ending at 1e9 beside a second set, or in a set of two layers. The values are cm6's with the end
// 1e9 + 1, which the row decides Ferrum gives for an end of exactly 1e9; the lines "... at 1e9" show that cm6 throws
// there, with the file and line of the throw's first stack frame (`site`), and that the site is the row's second one.
{
  const e = 1e9 + 1
  const trySite = (f: () => any) => {
    try { return {ok: f()} } catch (err: any) {
      const frame = /([\w.-]+\.ts):(\d+):\d+/.exec(String(err.stack))
      return {error: err.constructor.name, message: err.message, site: frame ? `${frame[1]}:${frame[2]}` : null}
    }
  }
  const r = new M("r"), x = new M("x"), ma = new M("a"), mb = new M("b"), P = new M("P", true), Q = new M("Q", true)
  // two sets: [r 1-2, P 5-end] and [x 3-4]; one set of two layers: [a 0-10] above [b 1-3, P 5-end] (RangeSet.of sorts)
  const two = (end: number, pt: M) => [RangeSet.of([r.range(1, 2), pt.range(5, end)]), RangeSet.of([x.range(3, 4)])]
  const one = (end: number, pt: M) => [RangeSet.of([ma.range(0, 10), pt.range(5, end), mb.range(1, 3)], true)]
  const names = (vs: readonly M[]) => vs.map(v => v.name)
  // each call: ["span", from, to, active, openStart] or ["point", from, to, value, active, openStart, index]
  const spans = (sets: RangeSet<M>[], to: number) => {
    const calls: any[] = []
    const open = RangeSet.spans(sets, 0, to, {
      span(f: number, t: number, active: readonly M[], openStart: number) { calls.push(["span", f, t, names(active), openStart]) },
      point(f: number, t: number, v: M, active: readonly M[], openStart: number, index: number) { calls.push(["point", f, t, v.name, names(active), openStart, index]) }})
    return {calls, open}
  }
  const compare = (a: RangeSet<M>[], b: RangeSet<M>[]) => {
    const log: any[] = []
    RangeSet.compare(a, b, ChangeSet.empty(10), {
      compareRange(f: number, t: number, p: M[], q: M[]) { log.push(["range", f, t, names(p), names(q)]) },
      comparePoint(f: number, t: number, p: M | null, q: M | null) { log.push(["point", f, t, p && p.name, q && q.name]) }})
    return log
  }
  // the ranges of each layer, from its chunks (`chunkPos`, `chunk`: internal members of RangeSet and Chunk)
  const layers = (set: RangeSet<M>) => {
    const out: any[] = []
    for (let l: any = set; l && l.size; l = l.nextLayer) {
      const rs: any[] = []
      l.chunk.forEach((c: any, i: number) => c.value.forEach((v: M, j: number) => rs.push([l.chunkPos[i] + c.from[j], l.chunkPos[i] + c.to[j], v.name])))
      out.push(rs)
    }
    return out
  }
  out("W11 one set layers [a 0-10, P 5-1e9+1, b 1-3]", layers(one(e, P)[0]))
  for (const [label, make] of [["[[r 1-2, P 5-1e9+1], [x 3-4]]", two], ["[[a 0-10, P 5-1e9+1, b 1-3]]", one]] as [string, typeof two][]) {
    for (const to of [10, 999999999]) {
      out(`W11 spans ${label} 0 ${to}`, spans(make(e, P), to))
      out(`W11 spans ${label} 0 ${to} at 1e9`, trySite(() => spans(make(1e9, P), to)))
    }
    out(`W11 compare ${label} Q for P empty(10)`, compare(make(e, P), make(e, Q)))
    out(`W11 compare ${label} Q for P empty(10) at 1e9`, trySite(() => compare(make(1e9, P), make(1e9, Q))))
    for (const to of [4, 10]) {
      out(`W11 eq ${label} Q for P 0 ${to}`, RangeSet.eq(make(e, P), make(e, Q), 0, to))
      out(`W11 eq ${label} Q for P 0 ${to} at 1e9`, trySite(() => RangeSet.eq(make(1e9, P), make(1e9, Q), 0, to)))
    }
  }
}
