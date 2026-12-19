// heights (a), part 1: the values the behaviors of raw/heights-behaviors.jsonl state for heightmap.ts.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/probe-heightmap-a.ts
// Prints one JSON line per labelled case: {case, value}. Uses the package's `__test` export (index.ts:30), as
// mirrors/cm6/view/test/test-heightmap.ts does, so no DOM is involved: every height here is an oracle estimate or a
// number passed as a measurement.
import {Decoration, WidgetType, BlockInfo, __test} from "@codemirror/view"
import {Text, ChangeSet} from "@codemirror/state"
// heightRelevantDecoChanges is not exported by the package: imported from the same module file the package loads.
import {heightRelevantDecoChanges} from "../../../../../../.harness/view/cm6/view/src/heightmap"

const {HeightMap, HeightOracle, MeasuredHeights, QueryType, ChangedRange, clearHeightChangeFlag, getHeightChangeFlag} = __test as any
const byH = QueryType.ByHeight, byP = QueryType.ByPos, byN = QueryType.ByPosNoHeight

function out(c: string, value: any) { process.stdout.write(JSON.stringify({case: c, value}) + "\n") }
function o(doc: Text, wrap = false) { return (new HeightOracle(wrap)).setDoc(doc) }
function mk(text: Text, deco: any[] = [], oracle = o(text)) {
  return HeightMap.empty().applyChanges([Decoration.set(deco, true)], Text.empty, oracle, [new ChangedRange(0, 0, 0, text.length)])
}
function doc(...lens: number[]) { return Text.of(lens.map(l => "x".repeat(l))) }
function bi(b: BlockInfo): any {
  let t = b.type
  return {from: b.from, length: b.length, to: b.to, top: b.top, height: b.height, bottom: b.bottom,
          type: Array.isArray(t) ? (t as BlockInfo[]).map(bi) : t, widget: b.widget ? (b.widget as any).value ?? "w" : null,
          widgetLineBreaks: b.widgetLineBreaks}
}
class W extends WidgetType {
  constructor(readonly value: number, readonly br = 0) { super() }
  eq(other: W) { return this.value == other.value && this.br == other.br }
  toDOM(): HTMLElement { throw new Error("no DOM") }
  get estimatedHeight() { return this.value }
  get lineBreaks() { return this.br }
}
class NoH extends WidgetType { toDOM(): HTMLElement { throw new Error("no DOM") } }
function flagAround(f: () => any) { clearHeightChangeFlag(); let r = f(); return {result: r, flag: getHeightChangeFlag()} }

// --- HeightOracle defaults and estimates
{
  let or = new HeightOracle(false)
  out("oracle.defaults", {lineHeight: or.lineHeight, charWidth: or.charWidth, textHeight: or.textHeight, lineLength: or.lineLength, doc: or.doc.length})
  let t = doc(100, 0, 5)
  or.setDoc(t)
  out("oracle.heightForLine.nowrap", [0, 30, 1000].map(n => or.heightForLine(n)))
  out("oracle.heightForGap.nowrap", [[0, 0], [0, 106], [101, 101], [0, 100]].map(([a, b]) => or.heightForGap(a, b)))
  let ow = new HeightOracle(true).setDoc(t)
  out("oracle.heightForLine.wrap", [0, 30, 31, 55, 56, 1000].map(n => ow.heightForLine(n)))
  out("oracle.heightForGap.wrap", [[0, 0], [0, 106], [101, 101], [0, 100], [0, 30]].map(([a, b]) => ow.heightForGap(a, b)))
  ow.lineLength = 5
  out("oracle.heightForLine.wrap.lineLength5", [0, 5, 6, 7].map(n => ow.heightForLine(n)))
  ow.lineLength = 3
  out("oracle.heightForLine.wrap.lineLength3", [0, 3, 4, 5].map(n => ow.heightForLine(n)))
}
// mustRefreshForWrapping
{
  let or = new HeightOracle(false), ow = new HeightOracle(true)
  let ws = ["pre", "pre-wrap", "normal", "pre-line", "break-spaces", "nowrap", ""]
  out("oracle.mustRefreshForWrapping", ws.map(w => [w, or.mustRefreshForWrapping(w), ow.mustRefreshForWrapping(w)]))
}
// mustRefreshForHeights and refresh
{
  let or = new HeightOracle(false)
  out("oracle.mustRefreshForHeights.first", or.mustRefreshForHeights([14, 14.05, 14.1]))
  out("oracle.mustRefreshForHeights.samples", Object.keys(or.heightSamples))
  out("oracle.mustRefreshForHeights.again", or.mustRefreshForHeights([14.09, 14.15]))
  out("oracle.mustRefreshForHeights.negativeSkipsNext", [or.mustRefreshForHeights([-3, 99]), Object.keys(or.heightSamples)])
  out("oracle.mustRefreshForHeights.negativeLast", or.mustRefreshForHeights([-3]))
  out("oracle.mustRefreshForHeights.empty", or.mustRefreshForHeights([]))
  let r1 = or.refresh("pre", 14.2, 8, 12, 50, [20, -2, 40])
  out("oracle.refresh.small", {changed: r1, lineHeight: or.lineHeight, charWidth: or.charWidth, textHeight: or.textHeight, lineLength: or.lineLength, wrap: or.lineWrapping, samples: Object.keys(or.heightSamples)})
  let r2 = or.refresh("pre", 14.6, 8, 12, 50, [20, -2, 40, 22.39])
  out("oracle.refresh.lineHeight", {changed: r2, samples: Object.keys(or.heightSamples)})
  let r3 = or.refresh("break-spaces", 14.6, 8, 12, 50, [])
  out("oracle.refresh.wrapping", {changed: r3, wrap: or.lineWrapping, samples: Object.keys(or.heightSamples)})
  let r4 = or.refresh("break-spaces", 14.9, 8, 12, 50, [1])
  out("oracle.refresh.exactly0.3", {changed: r4, lineHeight: or.lineHeight})
}
// MeasuredHeights
{
  let m = new MeasuredHeights(5, [1, 2], null)
  out("measured.more", [m.more, (m.index = 2, m.more)])
  let g = new MeasuredHeights(0, [], [{from: 10, to: 20}])
  out("measured.hasGap", [[0, 10], [10, 11], [19, 30], [20, 30], [0, 100]].map(([a, b]) => g.hasGap(a, b)))
  out("measured.hasGap.null", new MeasuredHeights(0, [], null).hasGap(0, 1e9))
}

// --- BlockInfo
{
  let t = doc(3, 3)
  let deco = Decoration.widget({widget: new W(10), block: true, side: -1})
  let map = mk(t, [deco.range(4)])
  let line = map.lineAt(4, byP, o(t), 0, 0)
  out("blockinfo.composite", bi(line))
  out("blockinfo.composite.childrenSame", Array.isArray(line.type) && (line.type as any)[0] === (line.type as any)[0])
  let a = new BlockInfo(0, 3, 0, 14, 0), b = new BlockInfo(3, 0, 14, 10, 2)
  let j = a.join(b), jj = j.join(j)
  out("blockinfo.join", {j: bi(j), jj: bi(jj), jjChildren: (jj.type as any).length})
  out("blockinfo.widgetLineBreaks", [new BlockInfo(0, 0, 0, 0, 3).widgetLineBreaks, new BlockInfo(0, 0, 0, 0, 3).type])
  let rep = (Decoration.replace({}) as any)
  out("blockinfo.replaceNoWidget", {type: new BlockInfo(0, 0, 0, 0, rep).type, widget: new BlockInfo(0, 0, 0, 0, rep).widget})
  out("decoration.sides", [
    Decoration.widget({widget: new W(1), block: true, side: -1}), Decoration.widget({widget: new W(1), block: true, side: 1}),
    Decoration.widget({widget: new W(1), block: true}), Decoration.replace({block: true}), Decoration.replace({}),
    Decoration.replace({block: true, inclusive: false}), Decoration.replace({block: true, isBlockGap: true} as any),
    Decoration.widget({widget: new W(1), block: true, side: 1, inlineOrder: true} as any),
  ].map((d: any) => [d.startSide, d.endSide, d.block, d.type, d.heightRelevant]))
}

// --- NodeBuilder (through applyChanges from the empty map, as test-heightmap's mk)
{
  out("build.emptyDoc", mk(Text.empty).toString())
  out("build.emptyDoc.height", mk(Text.empty).height)
  out("build.noDeco", mk(doc(3, 4)).toString())
  out("build.inline.unknownHeight", mk(doc(10), [Decoration.widget({widget: new NoH}).range(5)]).toString())
  out("build.inline.height4", mk(doc(10), [Decoration.widget({widget: new W(4)}).range(5)]).toString())
  out("build.inline.height5", mk(doc(10), [Decoration.widget({widget: new W(5)}).range(5)]).toString())
  let lb = mk(doc(10, 3), [Decoration.widget({widget: new W(0, 2)}).range(5)])
  out("build.inline.lineBreaks", {s: lb.toString(), h: lb.height, line: bi(lb.lineAt(0, byP, o(doc(10, 3)), 0, 0))})
  let lb2 = mk(doc(10), [Decoration.widget({widget: new W(30, 1)}).range(5)])
  out("build.inline.heightAndBreaks", {s: lb2.toString(), h: lb2.height})
  out("build.replace.inline", mk(doc(10, 10), [Decoration.replace({}).range(5, 15)]).toString())
  out("build.replace.empty.noWidget", mk(doc(10), [Decoration.replace({inclusive: true}).range(5, 5)]).toString())
  out("build.replace.empty.widget30", mk(doc(10), [Decoration.replace({widget: new W(30), inclusive: true}).range(5, 5)]).toString())
  out("build.block.unknownHeight", (() => { let m = mk(doc(3), [Decoration.widget({widget: new NoH, block: true, side: -1}).range(0)]); return [m.toString(), m.height] })())
  out("build.block.noWidget", (() => { let m = mk(doc(3, 3), [Decoration.replace({block: true}).range(0, 3)]); return [m.toString(), m.height, bi(m.blockAt(0, o(doc(3, 3)), 0, 0))] })())
  out("build.block.after.lastLine", mk(doc(3), [Decoration.widget({widget: new W(9), block: true, side: 1}).range(3)]).toString())
  out("build.block.before.midLine", mk(doc(6), [Decoration.widget({widget: new W(9), block: true, side: -1}).range(3)]).toString())
  out("build.block.after.midLine", mk(doc(6), [Decoration.widget({widget: new W(9), block: true, side: 1}).range(3)]).toString())
  out("build.block.replace.wholeDoc", mk(doc(3, 3), [Decoration.replace({widget: new W(20), block: true}).range(0, 7)]).toString())
  out("build.block.replace.nonInclusive", mk(doc(3, 3, 3), [Decoration.widget({widget: new W(7), block: true, side: 1}).range(4),
     Decoration.replace({widget: new W(20), block: true, inclusive: false}).range(4, 7),
     Decoration.widget({widget: new W(8), block: true, side: -1}).range(7)]).toString())
  out("build.lineDeco.ignored", mk(doc(3, 3), [Decoration.line({class: "x"}).range(4)]).toString())
  out("build.mark.ignored", mk(doc(3, 3), [Decoration.mark({class: "x"}).range(1, 5)]).toString())
  out("build.replace.multiLine.atEnd", mk(doc(3, 3, 3), [Decoration.replace({}).range(5, 11)]).toString())
  out("build.replace.wholeLine.lineBreak", mk(doc(3, 3, 3), [Decoration.replace({}).range(3, 4)]).toString())
  out("build.two.blocks.sameLine", mk(doc(3), [Decoration.widget({widget: new W(9), block: true, side: -1}).range(0),
     Decoration.widget({widget: new W(9), block: true, side: 1}).range(0)]).toString())
  out("build.emptyLines.widgets", mk(doc(0, 0, 0), [Decoration.widget({widget: new W(9)}).range(1)]).toString())
  out("build.emptyLine.widgetAtDocEnd", mk(doc(3, 0), [Decoration.widget({widget: new W(9)}).range(4)]).toString())
  // estimated height of a measured-free text line with collapsed content under wrapping
  let tw = doc(100)
  let mw = mk(tw, [Decoration.replace({}).range(10, 90)], o(tw, true))
  out("build.wrap.collapsed", {s: mw.toString(), h: mw.height})
  let tw2 = doc(100)
  out("build.wrap.gap", mk(tw2, [], o(tw2, true)).height)
}

// --- Gap queries
{
  let t = doc(3, 3, 3, 3, 3), or = o(t), map = mk(t)
  out("gap.nowrap.height", map.height)
  out("gap.nowrap.blockAt", [-50, 0, 13.9, 14, 69, 70, 1e9].map(h => bi(map.blockAt(h, or, 0, 0))))
  out("gap.nowrap.lineAt.byPos", [0, 3, 4, 19].map(p => bi(map.lineAt(p, byP, or, 0, 0))))
  out("gap.lineAt.byPosNoHeight", bi(map.lineAt(5, byN, or, 0, 0)))
  let lines: any[] = []
  map.forEachLine(5, 13, or, 0, 0, (b: BlockInfo) => lines.push(bi(b)))
  out("gap.forEachLine", lines)
  let lines2: any[] = []
  map.forEachLine(-10, 1e9, or, 0, 0, (b: BlockInfo) => lines2.push([b.from, b.top]))
  out("gap.forEachLine.wide", lines2)
  // wrapping gap: uneven lines
  let tw = doc(100, 0, 10), ow = o(tw, true), mw = mk(tw, [], ow)
  out("gap.wrap.height", mw.height)
  out("gap.wrap.blockAt", [0, 13, 14, 30, 60, 90, 1e9].map(h => bi(mw.blockAt(h, ow, 0, 0))))
  out("gap.wrap.lineAt.byPos", [0, 101, 102, 112].map(p => bi(mw.lineAt(p, byP, ow, 0, 0))))
  let wl: any[] = []
  mw.forEachLine(0, 112, ow, 0, 0, (b: BlockInfo) => wl.push(bi(b)))
  out("gap.wrap.forEachLine", wl)
}

// --- Branch queries across lines joined by block widgets, and position at a line break
{
  let t = doc(3, 3), or = o(t)
  let map = mk(t, [Decoration.widget({widget: new W(10), block: true, side: 1}).range(3),
                   Decoration.widget({widget: new W(20), block: true, side: -1}).range(4)])
  out("branch.tree", map.toString())
  out("branch.lineAt.byPos", [0, 3, 4, 7].map(p => bi(map.lineAt(p, byP, or, 0, 0))))
  out("branch.lineAt.byHeight", [0, 15, 30, 40, 1e9, -5].map(h => bi(map.lineAt(h, byH, or, 0, 0))))
  out("branch.blockAt", [0, 15, 30, 40, 1e9, -5].map(h => bi(map.blockAt(h, or, 0, 0))))
  let fe: any[] = []
  map.forEachLine(0, 7, or, 0, 0, (b: BlockInfo) => fe.push([b.from, b.to, b.top, b.height, Array.isArray(b.type) ? (b.type as any).length : b.type]))
  out("branch.forEachLine", fe)
  let fe2: any[] = []
  map.forEachLine(4, 4, or, 0, 0, (b: BlockInfo) => fe2.push([b.from, b.to]))
  out("branch.forEachLine.point", fe2)
}

// --- updateHeight with measurements
{
  let t = doc(3, 3, 3), or = o(t)
  let base = mk(t)
  let r = flagAround(() => base.updateHeight(or, 0, false, new MeasuredHeights(0, [10, -4, 20, 12], null)))
  let map = r.result
  out("measure.spaceAbove", {s: map.toString(), h: map.height, flag: r.flag, line1: bi(map.lineAt(4, byP, or, 0, 0)),
      blockAtSpace: bi(map.blockAt(11, or, 0, 0)), blockBelowSpace: bi(map.blockAt(15, or, 0, 0))})
  let r2 = flagAround(() => map.updateHeight(or, 0, false, new MeasuredHeights(0, [10, 20, 12], null)))
  out("measure.spaceAboveCleared", {h: r2.result.height, flag: r2.flag, line1: bi(r2.result.lineAt(4, byP, or, 0, 0))})
  // same heights again: no flag
  let r3 = flagAround(() => r2.result.updateHeight(or, 0, false, new MeasuredHeights(0, [10, 20, 12], null)))
  out("measure.same", {flag: r3.flag})
  let r4 = flagAround(() => r3.result.updateHeight(or, 0, false, new MeasuredHeights(0, [10, 20.0005, 12], null)))
  out("measure.subEpsilon", {flag: r4.flag, h: r4.result.height})
  // measured lines in a gap, uniform heights equal to the estimate: no flag
  let t2 = doc(3, 3, 3, 3), or2 = o(t2)
  let b5 = mk(t2), b6 = mk(t2), b7 = mk(t2)
  let r5 = flagAround(() => b5.updateHeight(or2, 0, false, new MeasuredHeights(4, [14, 14], null)))
  out("measure.gap.uniformEstimate", {s: r5.result.toString(), flag: r5.flag, h: r5.result.height})
  let r6 = flagAround(() => b6.updateHeight(or2, 0, false, new MeasuredHeights(4, [14, 15], null)))
  out("measure.gap.nonUniform", {s: r6.result.toString(), flag: r6.flag, h: r6.result.height})
  let r7 = flagAround(() => b7.updateHeight(or2, 0, false, new MeasuredHeights(4, [20, 20], null)))
  out("measure.gap.uniformOther", {s: r7.result.toString(), flag: r7.flag, h: r7.result.height})
  // measured heights longer than the document: extra entries ignored
  let r8 = mk(t2).updateHeight(or2, 0, false, new MeasuredHeights(0, [10, 10, 10, 10, 10, 10], null))
  out("measure.extraEntries", {s: r8.toString(), h: r8.height})
  // measured line in a gap with a negative entry
  let r9 = mk(t2).updateHeight(or2, 0, false, new MeasuredHeights(4, [-5, 25], null))
  out("measure.gap.spaceAbove", {s: r9.toString(), h: r9.height, line: bi(r9.lineAt(4, byP, or2, 0, 0))})
  // measured line overlapping a wrap gap is estimated
  let t3 = doc(100, 100), ow = o(t3, true)
  let m3 = mk(t3, [], ow).updateHeight(ow, 0, false, new MeasuredHeights(0, [50, 50], [{from: 10, to: 20}]))
  out("measure.hasGap.estimate", {s: m3.toString(), h: m3.height, line0: bi(m3.lineAt(0, byP, ow, 0, 0)), line1: bi(m3.lineAt(101, byP, ow, 0, 0))})
  let m4 = m3.updateHeight(ow, 0, false, new MeasuredHeights(0, [50, 50], [{from: 10, to: 20}]))
  out("measure.hasGap.estimate.text", {h: m4.height, line0: bi(m4.lineAt(0, byP, ow, 0, 0))})
  // force re-estimates measured lines
  let m5 = mk(t2).updateHeight(or2, 0, false, new MeasuredHeights(0, [20, 20, 20, 20], null))
  let r10 = flagAround(() => m5.updateHeight(or2, 0, true))
  out("measure.force", {h: r10.result.height, flag: r10.flag})
  let r11 = flagAround(() => m5.updateHeight(or2, 0, false))
  out("measure.noForce", {h: r11.result.height, flag: r11.flag})
  // measured.from past the node: no change
  let m6 = mk(t2).updateHeight(or2, 0, false, new MeasuredHeights(100, [20], null))
  out("measure.fromPastEnd", {s: m6.toString(), h: m6.height})
  // block widget measured
  let tb = doc(3)
  let mb = mk(tb, [Decoration.widget({widget: new W(10), block: true, side: -1}).range(0)])
  let rb = flagAround(() => mb.updateHeight(o(tb), 0, false, new MeasuredHeights(0, [-3, 13, 14], null)))
  out("measure.block.spaceAbove", {h: rb.result.height, flag: rb.flag, line: bi(rb.result.lineAt(0, byP, o(tb), 0, 0)),
      blockAt1: bi(rb.result.blockAt(1, o(tb), 0, 0))})
}

// --- applyChanges and replace
{
  // HeightMapText.replace: kept height when the new line length differs by < 10
  let t = doc(20), or = o(t)
  let m = mk(t).updateHeight(or, 0, false, new MeasuredHeights(0, [33], null))
  let t2 = t.replace(5, 5, Text.of(["123456789"]))
  let r = flagAround(() => m.applyChanges([], t, o(t2), [new ChangedRange(5, 5, 5, 14)]))
  out("replace.text.keep9", {s: r.result.toString(), h: r.result.height, flag: r.flag})
  let t3 = t.replace(5, 5, Text.of(["1234567890"]))
  let r2 = flagAround(() => m.applyChanges([], t, o(t3), [new ChangedRange(5, 5, 5, 15)]))
  out("replace.text.reestimate10", {s: r2.result.toString(), h: r2.result.height, flag: r2.flag})
  // change in a gap within one line
  let g = doc(3, 3, 3), mg = mk(g)
  let g2 = g.replace(5, 5, Text.of(["ab"]))
  out("replace.gap.inside", mg.applyChanges([], g, o(g2), [new ChangedRange(5, 5, 5, 7)]).toString())
  // changes that merge (adjacent ranges on one line)
  let mm = mk(doc(10, 10, 10)).updateHeight(o(doc(10, 10, 10)), 0, false, new MeasuredHeights(0, [10, 20, 30], null))
  let d0 = doc(10, 10, 10)
  let cs = ChangeSet.of([{from: 12, to: 13, insert: "ab"}, {from: 15, to: 16}], d0.length)
  let d1 = cs.apply(d0)
  let ranges: any[] = []
  cs.iterChangedRanges((fA: number, tA: number, fB: number, tB: number) => ranges.push(new ChangedRange(fA, tA, fB, tB)))
  let rr = mm.applyChanges([], d0, o(d1), ranges)
  out("applyChanges.twoChangesOneLine", {s: rr.toString(), h: rr.height, n: ranges.length})
  // the oracle's doc after applyChanges
  let ord = o(d0)
  mm.applyChanges([], d0, ord, ranges)
  out("applyChanges.oracleDocAfter", ord.doc.length == d1.length)
  // deletion of whole document
  let r3 = mk(doc(3, 3)).applyChanges([], doc(3, 3), o(Text.empty), [new ChangedRange(0, 7, 0, 0)])
  out("applyChanges.deleteAll", {s: r3.toString(), h: r3.height})
  // empty changes array
  let m0 = mk(doc(3))
  out("applyChanges.noChanges", m0.applyChanges([], doc(3), o(doc(3)), []) === m0)
}

// --- heightRelevantDecoChanges
{
  let d = doc(10, 10, 10)
  let empty = ChangeSet.empty(d.length)
  let w = (h: number, p: number) => Decoration.widget({widget: new W(h)}).range(p)
  out("relevant.addWidget5", heightRelevantDecoChanges([], [Decoration.set([w(5, 3)])], empty))
  out("relevant.addWidget4", heightRelevantDecoChanges([], [Decoration.set([w(4, 3)])], empty))
  out("relevant.addReplace", heightRelevantDecoChanges([], [Decoration.set([Decoration.replace({}).range(2, 4)])], empty))
  out("relevant.addEmptyReplace", heightRelevantDecoChanges([], [Decoration.set([Decoration.replace({inclusive: true}).range(2, 2)])], empty))
  out("relevant.mark", heightRelevantDecoChanges([], [Decoration.set([Decoration.mark({class: "a"}).range(2, 4)])], empty))
  out("relevant.margin5", heightRelevantDecoChanges([], [Decoration.set([w(5, 3), w(5, 8), w(5, 14)])], empty))
  out("relevant.block", heightRelevantDecoChanges([], [Decoration.set([Decoration.widget({widget: new NoH, block: true}).range(11)])], empty))
  out("relevant.lineBreaks", heightRelevantDecoChanges([], [Decoration.set([Decoration.widget({widget: new W(0, 1)}).range(11)])], empty))
  let same = Decoration.set([w(5, 3)])
  out("relevant.same", heightRelevantDecoChanges([same], [same], empty))
  out("relevant.eqWidget", heightRelevantDecoChanges([Decoration.set([w(5, 3)])], [Decoration.set([w(5, 3)])], empty))
}

// --- flag on building: a map whose node class changes sets the flag
{
  let t = doc(3, 3)
  let e = HeightMap.empty()
  let r = flagAround(() => e.applyChanges([], Text.empty, o(t), [new ChangedRange(0, 0, 0, t.length)]))
  out("flag.build.fromEmpty", {s: r.result.toString(), flag: r.flag})
  let t1 = doc(3)
  let e1 = HeightMap.empty()
  let r1 = flagAround(() => e1.applyChanges([], Text.empty, o(t1), [new ChangedRange(0, 0, 0, t1.length)]))
  out("flag.build.fromEmpty.oneLine", {s: r1.result.toString(), flag: r1.flag, h: r1.result.height})
}
// --- gap lineAt clamp versus forEachLine sum, wrapped
{
  let tw = doc(100, 0, 10), ow = o(tw, true), mw = mk(tw, [], ow)
  let sum = 0
  mw.forEachLine(0, 112, ow, 0, 0, (b: BlockInfo) => { sum += b.height })
  out("gap.wrap.sumVsHeight", {sum, height: mw.height})
}
// --- queries on a map built for a document with an astral character and CRLF-free text (positions are UTF-16)
{
  let t = Text.of(["a\u{1D400}b", "c"]), or = o(t), m = mk(t, [Decoration.widget({widget: new W(9)}).range(3)])
  out("utf16.lengths", {s: m.toString(), len: m.length, line: bi(m.lineAt(2, byP, or, 0, 0))})
}
// --- balanced tree depth and size after many single-line inserts
{
  let t = doc(...new Array(64).fill(2)), or = o(t)
  let m = mk(t).updateHeight(or, 0, false, new MeasuredHeights(0, new Array(64).fill(10), null))
  function depth(h: any): number { return h.left ? Math.max(depth(h.left), depth(h.right)) + 1 : 1 }
  out("balance.64", {size: m.size, depth: depth(m), h: m.height})
}
// --- wrapped gap: forEachLine from a position inside a line shifts that line's top by perChar per character before it
{
  let tw = doc(100, 0, 10), ow = o(tw, true), mw = mk(tw, [], ow)
  let a: any[] = [], b: any[] = []
  mw.forEachLine(0, 0, ow, 0, 0, (x: BlockInfo) => a.push([x.from, x.top, x.height]))
  mw.forEachLine(50, 50, ow, 0, 0, (x: BlockInfo) => b.push([x.from, x.top, x.height]))
  out("gap.wrap.forEachLine.midLine", {from0: a, from50: b, lineAt50: bi(mw.lineAt(50, byP, ow, 0, 0))})
}
// --- wrapped gap: blockAt compares the absolute query height with lineHeight
{
  let t = doc(3, 100, 100, 100), ow = o(t, true)
  let m = mk(t, [], ow).updateHeight(ow, 0, false, new MeasuredHeights(0, [5], null))
  out("gap.wrap.blockAt.belowLineHeight", {s: m.toString(), at10: bi(m.blockAt(10, ow, 0, 0)), at20: bi(m.blockAt(20, ow, 0, 0))})
}
// --- a line with spaceAbove keeps its spaceAbove when an edit keeps its height (HeightMapText.replace, text node)
{
  let t = doc(20, 3), or = o(t)
  let m = mk(t, [Decoration.widget({widget: new W(9)}).range(5)]).updateHeight(or, 0, false, new MeasuredHeights(0, [-4, 30, 14], null))
  let before = bi(m.lineAt(0, byP, or, 0, 0))
  let t2 = t.replace(6, 6, Text.of(["ab"]))
  let m2 = m.applyChanges([Decoration.set([Decoration.widget({widget: new W(9)}).range(5)])], t, o(t2), [new ChangedRange(6, 6, 6, 8)])
  out("replace.text.spaceAbove", {before, s: m2.toString(), after: bi(m2.lineAt(0, byP, o(t2), 0, 0))})
  // applyChanges mutated m in place: its tree now describes t2
  out("applyChanges.mutatesReceiver", {s: m.toString(), length: m.length})
  let fresh = mk(t, [Decoration.widget({widget: new W(9)}).range(5)]).updateHeight(or, 0, false, new MeasuredHeights(0, [-4, 30, 14], null))
  let m3 = fresh.applyChanges([], t, o(t2), [new ChangedRange(6, 6, 6, 8)])
  out("replace.gap.spaceAbove", {s: m3.toString(), after: bi(m3.lineAt(0, byP, o(t2), 0, 0))})
}
// --- HeightMapBlock.updateHeight ignores force: a block widget's height is never re-estimated
{
  let t = doc(3), or = o(t)
  let m = mk(t, [Decoration.widget({widget: new W(10), block: true, side: -1}).range(0)])
  m = m.updateHeight(or, 0, false, new MeasuredHeights(0, [40, 14], null))
  out("block.force", {before: m.height, after: m.updateHeight(or, 0, true).height})
}
// --- a position past the document's end: the gap reads the document (Text.lineAt throws), a text line does not
{
  let t = doc(3, 3), or = o(t)
  let gapMap = mk(t), lineMap = mk(t).updateHeight(or, 0, false, new MeasuredHeights(0, [10, 10], null))
  let tryIt = (f: () => any) => { try { return {value: f()} } catch (e: any) { return {error: e.constructor.name + ": " + e.message} } }
  out("pastEnd.gap.lineAt", tryIt(() => bi(gapMap.lineAt(10, byP, or, 0, 0))))
  out("pastEnd.gap.lineAt.noHeight", tryIt(() => bi(gapMap.lineAt(10, byN, or, 0, 0))))
  out("pastEnd.text.lineAt", tryIt(() => bi(lineMap.lineAt(10, byP, or, 0, 0))))
  let fe: any[] = []
  out("pastEnd.gap.forEachLine", tryIt(() => { gapMap.forEachLine(5, 100, or, 0, 0, (b: BlockInfo) => fe.push([b.from, b.to])); return fe }))
}
// --- test-heightmap#05's map after the widget is removed: the line keeps the old line's height
{
  let text = doc(20)
  let map = mk(text, [Decoration.widget({widget: new W(20)}).range(5)])
  let after = map.applyChanges([], text, o(text), [new ChangedRange(5, 5, 5, 5)])
  out("test05.height", {before: 20, s: after.toString(), h: after.height})
}
// --- heightForLine for 30 and 90 positions under wrapping (heights-q1: 30 CJK characters are 30 UTF-16 units and 90 UTF-8 bytes)
{
  let ow = new HeightOracle(true)
  out("oracle.heightForLine.wrap.30vs90", [ow.heightForLine(30), ow.heightForLine(90)])
}
