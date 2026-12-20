// motion (a), part 2: page probe for the motion half of mirrors/cm6/view/src/cursor.ts (groupAt, moveByChar, byGroup,
// moveToLineBoundary, blockAt, moveVertically, skipAtomicRanges, skipAtomsForSelection, skipAtoms) and the EditorView
// members over them (editorview.ts:697-736), in the browser runner's page (tools/cm6/page_probe.ts; linux by default:
// the test font, 8 px per ASCII character, line height 22.390625, text height 18, content padding 4 px top and bottom,
// line padding 6 px left).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/motion/probe-page-motion.ts
// A cursor is written "head" plus " a<assoc>" when assoc is not 0, " l<bidiLevel>" when it is not null, " g<goalColumn>"
// when it is set; a range "anchor-head" with the same suffixes and " u" when undirectional.
import {EditorView, Decoration, WidgetType, ViewPlugin} from "@codemirror/view"
import {EditorState, EditorSelection, SelectionRange, RangeSet, Extension, StateField} from "@codemirror/state"
// not exported by the package: the same modules the bundle holds, by their path in the harness copy
import {groupAt, blockAt, skipAtomicRanges, skipAtomsForSelection} from "../../../../../../.harness/view/cm6/view/src/cursor"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
let current: EditorView | null = null
function mount(doc: string, extensions: Extension = []) {
  if (current) current.destroy()
  current = new EditorView({state: EditorState.create({doc, extensions}), parent: parent()})
  clock().advance(100)
  return current
}
const r3 = (n: number) => Math.round(n * 1000) / 1000
function fmt(r: SelectionRange | null | undefined): string {
  if (!r) return String(r)
  let s = r.empty ? String(r.head) : r.anchor + "-" + r.head
  if (r.assoc) s += " a" + r.assoc
  if (r.bidiLevel != null) s += " l" + r.bidiLevel
  if (r.goalColumn != null) s += " g" + r3(r.goalColumn)
  if (r.undirectional) s += " u"
  return s
}
function walk(v: EditorView, start: SelectionRange, forward: boolean, max = 40, step = (r: SelectionRange) => v.moveByChar(r, forward)) {
  let out: string[] = [], cur = start
  for (let i = 0; i < max; i++) {
    let next = step(cur)
    if (next === cur) { out.push("same"); break }
    out.push(fmt(next))
    if (next.head == cur.head && next.assoc == cur.assoc) { out.push("stuck"); break }
    cur = next
  }
  return out
}
const narrow = EditorView.theme({"&": {width: "10em"}})
const fixedHeight = EditorView.theme({"&": {height: "200px"}})
const rtl = EditorView.theme({".cm-content": {direction: "rtl"}})
class Block extends WidgetType {
  constructor(readonly h = 30) { super() }
  eq(o: Block) { return o.h == this.h }
  toDOM() { let d = document.createElement("div"); d.style.height = this.h + "px"; d.textContent = "W"; return d }
}
class Inline extends WidgetType {
  toDOM() { let s = document.createElement("span"); s.textContent = "X"; return s }
}
const deco = (...ranges: any[]) => EditorView.decorations.of(Decoration.set(ranges, true))
const atoms = (...ranges: [number, number][]) => EditorView.atomicRanges.of(() => RangeSet.of(ranges.map(([f, t]) => Decoration.mark({}).range(f, t)), true))

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // groupAt (cursor.ts:15-36), on a state alone
  {
    const g = (doc: string, pos: number, bias?: 1 | -1, ext: Extension = []) => {
      const s = EditorState.create({doc, extensions: ext})
      return fmt(bias === undefined ? groupAt(s, pos) : groupAt(s, pos, bias))
    }
    out["groupAt"] = {
      "foo bar@3 default": g("foo bar", 3), "foo bar@3 +1": g("foo bar", 3, 1), "foo bar@3 -1": g("foo bar", 3, -1),
      "foo bar@1 +1": g("foo bar", 1, 1), "foo bar@1 -1": g("foo bar", 1, -1),
      "foo bar@0 -1 (line start forces +1)": g("foo bar", 0, -1), "foo bar@7 +1 (line end forces -1)": g("foo bar", 7, 1),
      "a\\n\\nb@2 empty line": g("a\n\nb", 2), "a   b@2 spaces": g("a   b", 2), "a..b@2 other": g("a..b", 2),
      "x.,;y@2 other run": g("x.,;y", 2),
      "x 𝐀𝐀 y@2 astral word": g("x \u{1D400}\u{1D400} y", 2), "x 𝐀𝐀 y@4 astral word, mid-pair start": g("x \u{1D400}\u{1D400} y", 4),
      "e\\u0301e e@1 combining": g("ée e", 1), "ab😀😀 c@2 emoji other": g("ab\u{1F600}\u{1F600} c", 2),
      "a\\u2028b@1 U+2028 space": g("a b", 1), "a\\r\\nb@0 CRLF line": g("a\r\nb", 0), "שלום עולם@2 hebrew": g("שלום עולם", 2),
      "a-b c@0 wordChars -": g("a-b c", 0, 1, EditorState.languageData.of(() => [{wordChars: "-"}])),
      "a-b c@0 no wordChars": g("a-b c", 0, 1),
      "a\\tb@1 tab": g("a\t\tb", 1),
    }
  }

  // EditorView.moveByChar (editorview.ts:697, cursor.ts:79-100)
  {
    const v = mount("ab\u{1D400}c\nd")
    out["moveByChar.ltr.forward"] = walk(v, EditorSelection.cursor(0), true)
    out["moveByChar.ltr.backward"] = walk(v, EditorSelection.cursor(v.state.doc.length), false)
    const atEnd = EditorSelection.cursor(v.state.doc.length, 1, undefined, 50)
    const atStart = EditorSelection.cursor(0, -1, 0, 20)
    out["moveByChar.docEnd.identity"] = {forward: v.moveByChar(atEnd, true) === atEnd, backward: v.moveByChar(atStart, false) === atStart,
      forwardText: fmt(v.moveByChar(atEnd, true)), group: v.moveByGroup(atEnd, true) === atEnd}
    out["moveByChar.range.usesHead"] = {fwd: fmt(v.moveByChar(EditorSelection.range(4, 1), true)), back: fmt(v.moveByChar(EditorSelection.range(1, 4), false))}
    out["moveByChar.lineEnd.assoc"] = {fromEndAssocNeg: fmt(v.moveByChar(EditorSelection.cursor(5, -1), true)), fromEndAssocPos: fmt(v.moveByChar(EditorSelection.cursor(5, 1), true)),
      fromNextStartNeg: fmt(v.moveByChar(EditorSelection.cursor(6, -1), false)), fromNextStartPos: fmt(v.moveByChar(EditorSelection.cursor(6, 1), false))}
    const v2 = mount("éx \u{1F468}‍\u{1F469}‍\u{1F467} \u{1F1EB}\u{1F1F7}\r\n y")
    out["moveByChar.clusters.forward"] = walk(v2, EditorSelection.cursor(0), true)
    out["moveByChar.clusters.lines"] = v2.state.doc.lines
    const v3 = mount("abc אבג def")
    out["moveByChar.mixed.forward"] = walk(v3, EditorSelection.cursor(0), true)
    out["moveByChar.mixed.backward"] = walk(v3, EditorSelection.cursor(v3.state.doc.length), false)
    const v4 = mount("abc אבג def", [rtl])
    out["moveByChar.mixed.rtlEditor.forward"] = walk(v4, EditorSelection.cursor(0, -1), true)
    // `by`: the strings handed to by and to its predicate
    {
      const v5 = mount("ab cd\n ef")
      const seen: string[] = []
      const by = (first: string) => { seen.push("by:" + JSON.stringify(first)); return (n: string) => { seen.push(JSON.stringify(n)); return n != "d" } }
      const r = v5.moveByChar(EditorSelection.cursor(1), true, by)
      out["moveByChar.by.stopAtD"] = {result: fmt(r), seen}
      const seen2: string[] = []
      const r2 = v5.moveByChar(EditorSelection.cursor(1), true, f => { seen2.push("by:" + JSON.stringify(f)); return n => { seen2.push(JSON.stringify(n)); return true } })
      out["moveByChar.by.always"] = {result: fmt(r2), seen: seen2}
      const seen3: string[] = []
      const r3_ = v5.moveByChar(EditorSelection.cursor(5), true, f => { seen3.push("by:" + JSON.stringify(f)); return n => { seen3.push(JSON.stringify(n)); return false } })
      out["moveByChar.by.never.fromLineEnd"] = {result: fmt(r3_), seen: seen3}
      const seen4: string[] = []
      const r4 = v5.moveByChar(EditorSelection.cursor(9), true, f => { seen4.push("by:" + JSON.stringify(f)); return n => true })
      out["moveByChar.by.atDocEnd"] = {result: fmt(r4), seen: seen4}
    }
    // direction read once, at the start line (perLineTextDirection, line 2 right-to-left)
    {
      const v6 = mount("ab\ncd\nef", [EditorView.perLineTextDirection.of(true),
        deco(Decoration.line({attributes: {style: "direction: rtl"}}).range(3))])
      out["moveByChar.perLine.dirs"] = [v6.textDirectionAt(0), v6.textDirectionAt(3), v6.textDirectionAt(6)]
      out["moveByChar.perLine.fromLine1"] = walk(v6, EditorSelection.cursor(0), true, 12)
      out["moveByChar.perLine.fromLine2"] = walk(v6, EditorSelection.cursor(3, -1), true, 6)
      // line 2 holds two spans: the direction handed to moveVisually is line 1's when the motion starts there
      const v7 = mount("ab\n\u05d0\u05d1 cd\nef", [EditorView.perLineTextDirection.of(true),
        deco(Decoration.line({attributes: {style: "direction: rtl"}}).range(3))])
      out["moveByChar.perLine2.dirs"] = [v7.textDirectionAt(0), v7.textDirectionAt(3)]
      out["moveByChar.perLine2.spans"] = v7.bidiSpans(v7.state.doc.line(2)).map(s => s.from + "-" + s.to + ":" + s.level).join(" ")
      out["moveByChar.perLine2.fromLine1"] = walk(v7, EditorSelection.cursor(1), true, 12)
      out["moveByChar.perLine2.fromLine2Start"] = walk(v7, EditorSelection.cursor(3, -1), true, 12)
      out["moveByChar.perLine2.backFromLine3"] = walk(v7, EditorSelection.cursor(11), false, 12)
      out["moveByChar.perLine2.backFromLine2End"] = walk(v7, EditorSelection.cursor(8, 1), false, 12)
      // one call that crosses into line 2 (`by` accepting n more clusters) against single steps that start on line 2
      const counted = (n: number) => { const seen: string[] = []; const r = v7.moveByChar(EditorSelection.cursor(1), true, f => { seen.push(f); let k = n; return c => { seen.push(c); return k-- > 0 } }); return fmt(r) + " " + JSON.stringify(seen) }
      out["moveByChar.perLine2.oneCall"] = [1, 2, 3, 4, 5].map(counted)
    }
  }

  // EditorView.moveByGroup and byGroup (editorview.ts:704, cursor.ts:102-110)
  {
    const v = mount("foo  bar.baz \n  qux,\n\nend")
    const L = v.state.doc.length
    out["moveByGroup.forward"] = walk(v, EditorSelection.cursor(0), true, 20, r => v.moveByGroup(r, true))
    out["moveByGroup.backward"] = walk(v, EditorSelection.cursor(L), false, 20, r => v.moveByGroup(r, false))
    const w = mount("a-b c", [EditorState.languageData.of(() => [{wordChars: "-"}])])
    out["moveByGroup.wordChars"] = walk(w, EditorSelection.cursor(0), true, 5, r => w.moveByGroup(r, true))
    const x = mount("x \u{1D400}\u{1D400}\u{1D400} 中文, العربية y")
    out["moveByGroup.scripts.forward"] = walk(x, EditorSelection.cursor(0), true, 12, r => x.moveByGroup(r, true))
  }

  // visualLineSide (editorview.ts:710-712)
  {
    const v = mount("ab\ncd")
    const line = v.state.doc.line(2)
    out["visualLineSide"] = {end: fmt(v.visualLineSide(line, true)), start: fmt(v.visualLineSide(line, false))}
  }

  // atomic ranges: skipAtoms through moveByChar / moveVertically (cursor.ts:181-184), skipAtomicRanges (:140-154)
  {
    const v = mount("abcdefgh\nijklmnop", [atoms([2, 5])])
    out["atoms.moveByChar"] = {"1 fwd": fmt(v.moveByChar(EditorSelection.cursor(1), true)), "2 fwd": fmt(v.moveByChar(EditorSelection.cursor(2), true)),
      "5 back": fmt(v.moveByChar(EditorSelection.cursor(5), false)), "6 back": fmt(v.moveByChar(EditorSelection.cursor(6), false))}
    const keep = EditorSelection.cursor(0, 1, 0, 33)
    const moved = v.moveByChar(keep, true)
    out["atoms.notMoved.identity"] = {result: fmt(moved)}
    const intoAtom = v.moveByChar(EditorSelection.cursor(2, 1, 0, 33), true)
    out["atoms.moved.dropsLevelAndGoal"] = fmt(intoAtom)
    const v2 = mount("abcdefgh\nijklmnop", [atoms([2, 5]), atoms([4, 7])])
    out["atoms.overlappingSets"] = {"2 fwd": fmt(v2.moveByChar(EditorSelection.cursor(2), true)), "7 back": fmt(v2.moveByChar(EditorSelection.cursor(7), false))}
    const v3 = mount("abcdefgh\nijklmnop", [atoms([2, 4], [4, 6])])
    out["atoms.adjacent"] = {"2 fwd": fmt(v3.moveByChar(EditorSelection.cursor(2), true)), "4 fwd": fmt(v3.moveByChar(EditorSelection.cursor(4), true))}
    const v4 = mount("abcdefgh\nijklmnop", [atoms([2, 5], [3, 8])])
    out["atoms.overlappingOneSet"] = {"2 fwd": fmt(v4.moveByChar(EditorSelection.cursor(2), true)), "8 back": fmt(v4.moveByChar(EditorSelection.cursor(8), false))}
    let calls = 0
    const v5 = mount("abcdefgh", [EditorView.atomicRanges.of(() => { calls++; return RangeSet.empty })])
    calls = 0
    v5.moveByChar(EditorSelection.cursor(1), true); v5.moveByChar(EditorSelection.cursor(1), true)
    out["atoms.functionCalledPerMotion"] = calls
    const s = EditorState.create({doc: "abcdefghij"})
    const set = (rs: [number, number][]) => RangeSet.of(rs.map(([f, t]) => Decoration.mark({}).range(f, t)), true)
    out["skipAtomicRanges"] = {
      "inside, bias 0, nearer start": skipAtomicRanges([set([[2, 7]])], 3, 0), "inside, bias 0, middle": skipAtomicRanges([set([[2, 6]])], 4, 0),
      "inside, bias 0, nearer end": skipAtomicRanges([set([[2, 7]])], 6, 0), "bias -1": skipAtomicRanges([set([[2, 7]])], 6, -1), "bias 1": skipAtomicRanges([set([[2, 7]])], 3, 1),
      "at start": skipAtomicRanges([set([[2, 7]])], 2, 1), "at end": skipAtomicRanges([set([[2, 7]])], 7, -1),
      "chain across sets, bias 0": skipAtomicRanges([set([[2, 5]]), set([[4, 9]])], 4, 0),
      "chain back across sets, bias 0": skipAtomicRanges([set([[4, 9]]), set([[2, 5]])], 5, 0),
      "nested": skipAtomicRanges([set([[1, 9], [3, 5]])], 4, 0), "empty range": skipAtomicRanges([RangeSet.of([Decoration.widget({widget: new Inline}).range(3)])], 3, 0), "no sets": skipAtomicRanges([], 3, 1),
    }
    void s
  }

  // skipAtomsForSelection (cursor.ts:156-179)
  {
    const set = RangeSet.of([Decoration.mark({}).range(2, 6), Decoration.mark({}).range(10, 14)], true)
    const sel = (...r: SelectionRange[]) => EditorSelection.create(r, 0)
    const show = (s: EditorSelection) => ({ranges: s.ranges.map(fmt), main: s.mainIndex})
    const none = sel(EditorSelection.cursor(1), EditorSelection.range(7, 9))
    out["skipAtomsForSelection"] = {
      "unchanged same object": skipAtomsForSelection([set], none) === none,
      "cursor near start": show(skipAtomsForSelection([set], sel(EditorSelection.cursor(3, 1, 1, 40)))),
      "cursor middle": show(skipAtomsForSelection([set], sel(EditorSelection.cursor(4)))),
      "cursor near end": show(skipAtomsForSelection([set], sel(EditorSelection.cursor(5)))),
      "range forward": show(skipAtomsForSelection([set], sel(EditorSelection.range(3, 11, 50)))),
      "range inverted": show(skipAtomsForSelection([set], sel(EditorSelection.range(11, 3)))),
      "range one end": show(skipAtomsForSelection([set], sel(EditorSelection.range(0, 3)))),
      "undirectional": (() => { const u = sel(EditorSelection.undirectionalRange(3, 11)); const r = skipAtomsForSelection([set], u); return {...show(r), same: r === u, rangeSame: r.ranges[0] === u.ranges[0]} })(),
      "merge equal": show(skipAtomsForSelection([set], EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(0), EditorSelection.range(2, 3)], 1))),
      "merge": show(skipAtomsForSelection([set], EditorSelection.create([EditorSelection.cursor(0), EditorSelection.cursor(3), EditorSelection.cursor(4)], 2))),
    }
  }

  // blockAt (cursor.ts:49-63)
  {
    const v = mount("ab\ncd\nef", [deco(Decoration.widget({widget: new Block, block: true, side: -1}).range(3),
                                        Decoration.widget({widget: new Block, block: true, side: 1}).range(5))])
    const b = (pos: number, side: 1 | -1) => { const r = blockAt(v, pos, side); return {from: r.from, to: r.to, type: Array.isArray(r.type) ? "array" : r.type} }
    out["blockAt.widgets"] = {lineType: Array.isArray(v.lineBlockAt(3).type) ? (v.lineBlockAt(3).type as any[]).map(x => [x.from, x.to, x.type]) : v.lineBlockAt(3).type,
      "3 -1": b(3, -1), "3 1": b(3, 1), "4 -1": b(4, -1), "5 -1": b(5, -1), "5 1": b(5, 1), "0 1": b(0, 1)}
    const v2 = mount("abcdef\ngh", [deco(Decoration.replace({widget: new Block, block: true}).range(2, 8))])
    const b2 = (pos: number, side: 1 | -1) => { const r = blockAt(v2, pos, side); return {from: r.from, to: r.to, type: Array.isArray(r.type) ? "array" : r.type} }
    out["blockAt.replace"] = {lineType: (v2.lineBlockAt(0).type as any[]).map(x => [x.from, x.to, x.type]),
      "2 -1": b2(2, -1), "2 1": b2(2, 1), "5 1": b2(5, 1), "8 -1": b2(8, -1), "8 1": b2(8, 1), "1 1": b2(1, 1)}
    const v3 = mount("abcd", [deco(Decoration.widget({widget: new Block, block: true, side: 1}).range(2))])
    const b3 = (pos: number, side: 1 | -1) => { const r = blockAt(v3, pos, side); return {from: r.from, to: r.to, type: Array.isArray(r.type) ? "array" : r.type} }
    out["blockAt.midLineWidget"] = {lineType: Array.isArray(v3.lineBlockAt(2).type) ? (v3.lineBlockAt(2).type as any[]).map(x => [x.from, x.to, x.type]) : v3.lineBlockAt(2).type,
      "2 -1": b3(2, -1), "2 1": b3(2, 1)}
  }

  // moveToLineBoundary (editorview.ts:719-721, cursor.ts:65-77)
  {
    const v = mount("abc def\nxyz")
    out["lineBoundary.noWrap"] = {fwd: fmt(v.moveToLineBoundary(EditorSelection.cursor(2), true)), back: fmt(v.moveToLineBoundary(EditorSelection.cursor(2), false)),
      fwdNoWrapArg: fmt(v.moveToLineBoundary(EditorSelection.cursor(2), true, false)), emptyLineDoc: fmt(mount("a\n\nb").moveToLineBoundary(EditorSelection.cursor(2), true))}
    const w = mount("aaaa bbbb cccc dddd eeee ffff gggg", [EditorView.lineWrapping, narrow])
    const rect = w.dom.getBoundingClientRect()
    const vis: number[][] = []
    for (let i = 0, prevTop = -1; i <= w.state.doc.length; i++) { const c = w.coordsAtPos(i, 1)!; if (c.top != prevTop) { vis.push([i, r3(c.top)]); prevTop = c.top } }
    out["lineBoundary.wrap.layout"] = {width: r3(rect.width), visualLineStarts: vis}
    out["lineBoundary.wrap"] = {
      "0 fwd": fmt(w.moveToLineBoundary(EditorSelection.cursor(0), true)), "2 fwd": fmt(w.moveToLineBoundary(EditorSelection.cursor(2), true)),
      "12 fwd": fmt(w.moveToLineBoundary(EditorSelection.cursor(12), true)), "12 back": fmt(w.moveToLineBoundary(EditorSelection.cursor(12), false)),
      "12 fwd includeWrap false": fmt(w.moveToLineBoundary(EditorSelection.cursor(12), true, false)),
      "10 a-1 fwd": fmt(w.moveToLineBoundary(EditorSelection.cursor(10, -1), true)), "10 a1 fwd": fmt(w.moveToLineBoundary(EditorSelection.cursor(10, 1), true)),
      "10 a-1 back": fmt(w.moveToLineBoundary(EditorSelection.cursor(10, -1), false)), "10 a1 back": fmt(w.moveToLineBoundary(EditorSelection.cursor(10, 1), false)),
      "end back": fmt(w.moveToLineBoundary(EditorSelection.cursor(34), false)),
    }
    const wr = mount("aaaa bbbb cccc dddd eeee ffff gggg", [EditorView.lineWrapping, narrow, rtl])
    out["lineBoundary.wrap.rtl"] = {"2 fwd": fmt(wr.moveToLineBoundary(EditorSelection.cursor(2), true)), "12 back": fmt(wr.moveToLineBoundary(EditorSelection.cursor(12), false))}
    const wb = mount("ab\ncd", [EditorView.lineWrapping, deco(Decoration.widget({widget: new Block, block: true, side: -1}).range(3))])
    out["lineBoundary.blockWidgetLine"] = {"4 back": fmt(wb.moveToLineBoundary(EditorSelection.cursor(4), false)), "3 a-1 fwd": fmt(wb.moveToLineBoundary(EditorSelection.cursor(3, -1), true))}
    const wrr = mount("abcdef\ngh", [EditorView.lineWrapping, deco(Decoration.replace({widget: new Block, block: true}).range(2, 8))])
    out["lineBoundary.inBlockReplace"] = {"5 fwd": fmt(wrr.moveToLineBoundary(EditorSelection.cursor(5), true)), "5 back": fmt(wrr.moveToLineBoundary(EditorSelection.cursor(5), false))}
    const lines: string[] = []
    for (let i = 0; i < 600; i++) lines.push("line " + i + " " + "x".repeat(i % 40))
    const tall = mount(lines.join("\n"), [EditorView.lineWrapping, fixedHeight])
    const far = tall.state.doc.line(500)
    out["lineBoundary.outsideViewport"] = {viewport: tall.viewport, lineFrom: far.from, lineTo: far.to, coords: tall.coordsAtPos(far.from + 3),
      fwd: fmt(tall.moveToLineBoundary(EditorSelection.cursor(far.from + 3), true)), back: fmt(tall.moveToLineBoundary(EditorSelection.cursor(far.from + 3), false))}
    const gut = mount("abc def", [EditorView.lineWrapping, EditorView.theme({".cm-content": {marginLeft: "40px"}})])
    out["lineBoundary.contentInset"] = {fwd: fmt(gut.moveToLineBoundary(EditorSelection.cursor(2), true)), back: fmt(gut.moveToLineBoundary(EditorSelection.cursor(2), false))}
    const widgetBreak = mount("ab\ncd", [deco(Decoration.replace({widget: new class extends WidgetType { toDOM() { const s = document.createElement("span"); s.textContent = "Z"; return s }
      get lineBreaks() { return 1 } }}).range(1, 4))])
    out["lineBoundary.widgetLineBreaks"] = {wlb: (widgetBreak.lineBlockAt(0) as any).widgetLineBreaks, fwd: fmt(widgetBreak.moveToLineBoundary(EditorSelection.cursor(0), true)),
      back: fmt(widgetBreak.moveToLineBoundary(EditorSelection.cursor(5), false))}
  }

  // moveVertically (editorview.ts:734-736, cursor.ts:112-138)
  {
    const v = mount("abcdef\nab\nabcdefgh")
    const c = v.contentDOM.getBoundingClientRect()
    out["vertical.layout"] = {contentLeft: r3(c.left), contentTop: r3(c.top), contentBottom: r3(c.bottom), docTop: v.documentTop, textHeight: (v as any).viewState.heightOracle.textHeight}
    let r1 = v.moveVertically(EditorSelection.cursor(5), true)
    let r2 = v.moveVertically(r1, true)
    let r3_ = v.moveVertically(r2, false)
    out["vertical.goal"] = [fmt(r1), fmt(r2), fmt(r3_), fmt(v.moveVertically(r3_, false))]
    out["vertical.lastLineDown"] = fmt(v.moveVertically(EditorSelection.cursor(13, 0, undefined, 30), true))
    out["vertical.firstLineUp"] = fmt(v.moveVertically(EditorSelection.cursor(3, 0, undefined, 30), false))
    out["vertical.docEnd"] = {down: fmt(v.moveVertically(EditorSelection.cursor(18, 1, 0, 30), true)), up: fmt(v.moveVertically(EditorSelection.cursor(0, -1, 0, 30), false))}
    out["vertical.assocDefault"] = {
      "empty down": fmt(v.moveVertically(EditorSelection.cursor(6), true)), "empty up": fmt(v.moveVertically(EditorSelection.cursor(10), false)),
      "range head=to down": fmt(v.moveVertically(EditorSelection.range(0, 6), true)), "range head=from down": fmt(v.moveVertically(EditorSelection.range(6, 3), true))}
    out["vertical.explicitGoal"] = fmt(v.moveVertically(EditorSelection.cursor(0, 0, undefined, 1000), true))
    out["vertical.distance"] = {"30": fmt(v.moveVertically(EditorSelection.cursor(2), true, 30)), "45": fmt(v.moveVertically(EditorSelection.cursor(2), true, 45)), "1": fmt(v.moveVertically(EditorSelection.cursor(2), true, 1))}
    const w = mount("aaaa bbbb cccc dddd eeee\nxy", [EditorView.lineWrapping, narrow])
    out["vertical.wrapped"] = walk(w, EditorSelection.cursor(2), true, 6, r => w.moveVertically(r, true))
    const b = mount("abc\ndef\nghi", [deco(Decoration.widget({widget: new Block(50), block: true, side: -1}).range(4))])
    out["vertical.overBlockWidget"] = {down: fmt(b.moveVertically(EditorSelection.cursor(1), true)), up: fmt(b.moveVertically(EditorSelection.cursor(5), false))}
    const p = mount("abc\ndef\nghi", [EditorView.theme({".cm-line": {padding: "10px 2px 10px 6px"}})])
    out["vertical.linePadding"] = {down: fmt(p.moveVertically(EditorSelection.cursor(1), true)), up: fmt(p.moveVertically(EditorSelection.cursor(9), false))}
    const a = mount("abcdef\nabcdef\nabcdef", [atoms([8, 12])])
    out["vertical.atom"] = {down: fmt(a.moveVertically(EditorSelection.cursor(2), true)), noAtom: fmt(a.moveVertically(EditorSelection.cursor(0), true))}
    const lines: string[] = []
    for (let i = 0; i < 600; i++) lines.push("line " + i + " " + "x".repeat(i % 40))
    const tall = mount(lines.join("\n"), [fixedHeight])
    const far = tall.state.doc.line(500)
    out["vertical.outsideViewport"] = {viewport: tall.viewport, lineFrom: far.from, startCoords: tall.coordsAtPos(far.from + 3),
      down: fmt(tall.moveVertically(EditorSelection.cursor(far.from + 3), true)), up: fmt(tall.moveVertically(EditorSelection.cursor(far.from + 3), false)),
      lastViewportLine: tall.state.doc.lineAt(tall.viewport.to).number, upLine: tall.state.doc.lineAt(tall.moveVertically(EditorSelection.cursor(far.from + 3), false).head).number,
      visibleRanges: tall.visibleRanges.map(r => [r.from, r.to]), scrollTop: tall.scrollDOM.scrollTop}
    const l0 = tall.state.doc.line(5)
    out["vertical.pageDown"] = {from: l0.from + 2, viewport: tall.viewport, result: fmt(tall.moveVertically(EditorSelection.cursor(l0.from + 2), true, 2000)),
      resultNear: fmt(tall.moveVertically(EditorSelection.cursor(l0.from + 2), true, 150))}
    const tallWrap = mount(lines.join("\n"), [fixedHeight, EditorView.lineWrapping, narrow])
    const l1 = tallWrap.state.doc.line(5)
    out["vertical.pageDown.wrapped"] = {from: l1.from + 2, result: fmt(tallWrap.moveVertically(EditorSelection.cursor(l1.from + 2), true, 4000))}
  }

  // readMeasured during an update (editorview.ts:585-589)
  {
    const log: string[] = []
    const plugin = ViewPlugin.define(view => ({update(u) {
      if (!u.docChanged) return
      for (const [name, f] of [["moveVertically", () => view.moveVertically(EditorSelection.cursor(0), true)], ["moveByChar", () => view.moveByChar(EditorSelection.cursor(0), true)],
                               ["moveToLineBoundary nowrap", () => view.moveToLineBoundary(EditorSelection.cursor(0), true)], ["textDirectionAt", () => view.textDirectionAt(0)],
                               ["bidiSpans", () => view.bidiSpans(view.state.doc.line(1)).length]] as [string, () => any][]) {
        try { const r = f(); log.push(name + ": ok " + (typeof r == "object" ? fmt(r) : r)) } catch (e) { log.push(name + ": " + (e as Error).message) }
      }
    }}))
    const v = mount("abc\ndef", [plugin])
    v.dispatch({changes: {from: 0, insert: "x"}})
    out["duringUpdate"] = log
  }

  if (current) current.destroy()
  return out
}
