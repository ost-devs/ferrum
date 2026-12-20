// motion (a), part 2: page probe for the coordinate and direction half of the chunk: posAtCoords and InlineCoordsScan
// (mirrors/cm6/view/src/cursor.ts:38-47, :186-389), EditorView posAtCoords, posAndSideAtCoords, coordsAtPos,
// coordsForChar, textDirection, textDirectionAt, bidiSpans and perLineTextDirection (editorview.ts:764-870, :1043), in
// the browser runner's page (tools/cm6/page_probe.ts; linux by default: the test font, 8 px per ASCII character, line
// height 22.390625, text height 18, content padding 4 px, line padding 6 px left and 2 px right, editor 600 px wide).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/motion/probe-page-coords.ts
// Case "tests": the 35 cases of webtest-coords.ts, webtest-direction.ts and webtest-motion.ts run as written there,
// with `ist` recording each assertion ([ok, a, b]) instead of throwing, on a view mounted like tempView mounts it.
import {EditorView, Decoration, WidgetType, Direction, ViewPlugin} from "@codemirror/view"
import {EditorState, EditorSelection, Extension, Range, StateEffect, Text} from "@codemirror/state"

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
const rect = (r: {left: number, right: number, top: number, bottom: number} | null) => r ? [r3(r.left), r3(r.right), r3(r.top), r3(r.bottom)] : null
const ps = (v: EditorView, x: number, y: number, precise = true) => {
  const r = precise ? v.posAndSideAtCoords({x, y}) : v.posAndSideAtCoords({x, y}, false)
  return r ? r.pos + (r.assoc < 0 ? "<" : ">") : String(r)
}
class Block extends WidgetType {
  constructor(readonly h = 30) { super() }
  eq(o: Block) { return o.h == this.h }
  toDOM() { let d = document.createElement("div"); d.style.height = this.h + "px"; d.textContent = "W"; return d }
}
const inlineW = new class extends WidgetType { toDOM() { let s = document.createElement("span"); s.className = "widget"; s.textContent = "X"; return s } }
const blockW = new class extends WidgetType { toDOM() { let s = document.createElement("div"); s.className = "widget"; s.textContent = "X"; return s } }
const deco = (...d: Range<Decoration>[]) => EditorView.decorations.of(Decoration.set(d, true))
const rtl = EditorView.theme({".cm-content": {direction: "rtl"}})
const fixedHeight = EditorView.theme({"&": {height: "200px"}})
const narrow = EditorView.theme({"&": {width: "10em"}})

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // posAtCoords / posAndSideAtCoords (editorview.ts:764-781, cursor.ts:190-226)
  {
    const v = mount("abc\ndef")
    const c = v.contentDOM.getBoundingClientRect(), top = v.documentTop
    out["pos.layout"] = {content: rect(c), docTop: top, contentHeight: v.contentHeight, lineHeight: v.defaultLineHeight}
    out["pos.aboveBelow"] = {aboveDoc: ps(v, 20, top - 0.5), atDocTop: ps(v, 20, top), inTopPadding: ps(v, 20, c.top + 1), belowDoc: ps(v, 20, top + 2 * v.defaultLineHeight + 0.5),
      atDocBottom: ps(v, 20, top + 2 * v.defaultLineHeight), leftOfContent: ps(v, -50, top + 5), rightOfLine: ps(v, 500, top + 5),
      posAtCoordsAbove: v.posAtCoords({x: 20, y: top - 10}), posAtCoordsZero: v.posAtCoords({x: 0, y: top + 5})}
    const r = v.posAndSideAtCoords({x: 22, y: top + 5})!
    out["pos.resultShape"] = {keys: Object.keys(r), ctor: r.constructor.name, posAtCoordsType: typeof v.posAtCoords({x: 22, y: top + 5})}
    // x across one character: "abc", 'b' spans 14..22 (6 px line padding + 8 px per character)
    out["pos.halves"] = [13.9, 14, 17.9, 18, 18.1, 21.9, 22, 22.1].map(x => [x, ps(v, x, top + 5)])
    out["pos.nan"] = (() => { try { return {xNaN: ps(v, NaN, top + 5), yNaN: ps(v, 20, NaN)} } catch (e) { return String(e) } })()
  }
  {
    const empty = mount("")
    const t = empty.documentTop
    out["pos.emptyDoc"] = {viewport: empty.viewport, precise: ps(empty, 20, t + 5), imprecise: ps(empty, 20, t + 5, false), coords: rect(empty.coordsAtPos(0))}
    const v = mount("\nabc\n")
    const t2 = v.documentTop, lh = v.defaultLineHeight
    out["pos.emptyLines"] = {viewport: v.viewport, firstLine: ps(v, 20, t2 + 5), firstLineImprecise: ps(v, 20, t2 + 5, false), midLine: ps(v, 20, t2 + lh + 5),
      lastLine: ps(v, 20, t2 + 2 * lh + 5), lastLineImprecise: ps(v, 20, t2 + 2 * lh + 5, false), lastLineFarRight: ps(v, 300, t2 + 2 * lh + 5, false)}
    const v2 = mount("a\n\nb")
    const t3 = v2.documentTop
    out["pos.emptyMiddleLine"] = ps(v2, 20, t3 + v2.defaultLineHeight + 5)
  }
  {
    const v = mount("ab\ncd", [deco(Decoration.widget({widget: new Block(40), block: true, side: -1}).range(3))])
    const t = v.documentTop, lh = v.defaultLineHeight
    const wTop = t + lh, wBottom = wTop + 40
    out["pos.blockWidget"] = {blocks: [v.elementAtHeight(lh + 1)].map(b => [b.from, b.to, b.type, r3(b.top), r3(b.height)]),
      upperHalf: ps(v, 20, wTop + 5), atMiddle: ps(v, 20, wTop + 20), lowerHalf: ps(v, 20, wTop + 35), below: ps(v, 20, wBottom + 5)}
  }
  {
    // inline widgets: side 1 at 1, side -1 at 2 in "abc"; a point widget alone on a line
    const v = mount("abc\n\nxy", [deco(Decoration.widget({widget: inlineW, side: 1}).range(1), Decoration.widget({widget: inlineW, side: -1}).range(2),
                                       Decoration.widget({widget: inlineW, side: 1}).range(4))])
    const ws = Array.from(v.contentDOM.querySelectorAll(".widget")).map(w => rect(w.getBoundingClientRect()))
    const t = v.documentTop
    out["pos.inlineWidgets"] = {widgets: ws, scan: [6, 13, 15, 19, 21, 23, 29, 31, 37, 45].map(x => [x, ps(v, x, t + 5)]),
      emptyLineWidget: [6, 9, 11, 20].map(x => [x, ps(v, x, t + v.defaultLineHeight + 5)])}
    const r = mount("abcdef", [deco(Decoration.replace({widget: inlineW}).range(2, 4))])
    const t2 = r.documentTop
    out["pos.replacedRange"] = [17, 21, 23, 25, 29].map(x => [x, ps(r, x, t2 + 5)])
  }
  {
    // outside the viewport: precise null, imprecise estimate (cursor.ts:38-47, :212-218; Q17)
    const lines: string[] = []
    for (let i = 0; i < 600; i++) lines.push("line " + i + " " + "x".repeat(i % 40))
    const v = mount(lines.join("\n"), [fixedHeight])
    const c = v.contentDOM.getBoundingClientRect()
    const l = v.state.doc.line(400), b = v.lineBlockAt(l.from)
    const y = c.top + v.viewState.paddingTop + b.top + 5
    out["pos.outside"] = {viewport: v.viewport, lineFrom: l.from, lineTo: l.to, blockTop: r3(b.top), contentLeft: r3(c.left),
      precise: ps(v, c.left + 10, y), dx: [0, 0.5, 1, 2, 3, 3.06, 4, 100, -5].map(dx => [dx, ps(v, c.left + dx, y, false)]),
      posAtCoordsImprecise: v.posAtCoords({x: c.left + 1, y}, false), posAtCoordsPrecise: v.posAtCoords({x: c.left + 1, y})}
    const w = mount(lines.map((s, i) => "y".repeat(300)).join("\n"), [fixedHeight, EditorView.lineWrapping])
    const cw = w.contentDOM.getBoundingClientRect()
    const lw = w.state.doc.line(401), bw = w.lineBlockAt(lw.from)
    const top = cw.top + w.viewState.paddingTop + bw.top
    out["pos.outsideWrapped"] = {viewport: w.viewport, lineFrom: lw.from, lineTo: lw.to, blockTop: r3(bw.top), blockHeight: r3(bw.height), lineLength: (w as any).viewState.heightOracle.lineLength,
      textHeight: (w as any).viewState.heightOracle.textHeight, contentTop: r3(cw.top),
      atDocY: [0, 30, 60, 90].map(dy => [dy, ps(w, cw.left + 1, top + dy, false)]), atBlockTopAsClientY: [0, 30, 60].map(dy => [dy, ps(w, cw.left + 1, bw.top + dy, false)]), scrollTop: w.scrollDOM.scrollTop,
      blocksAt: [0, 30, 60, 90].map(dy => { const b = w.elementAtHeight(top + dy - w.documentTop); return [dy, b.from, b.to, r3(b.top), r3(b.height)] }),
      docTop: w.documentTop, paddingTop: w.viewState.paddingTop, lineHeight: w.defaultLineHeight, charWidth: w.defaultCharacterWidth}
  }
  {
    // the vertical-motion scan (scanY) of posAtCoords seen through moveVertically is in probe-page-motion.ts; here the
    // bottom leading of a line: a y below the text's rectangle but inside the line block (line height 22.39, text 18)
    const v = mount("abc\ndef\nghi")
    const t = v.documentTop
    out["pos.leading"] = {line1Text: rect(v.coordsAtPos(1)), precise: ps(v, 20, t + 21)}
  }

  // coordsAtPos (editorview.ts:788-806)
  {
    const v = mount("abc\n\ndef")
    out["coordsAtPos.basic"] = {"0": rect(v.coordsAtPos(0)), "0 -1": rect(v.coordsAtPos(0, -1)), "1": rect(v.coordsAtPos(1)), "1 -1": rect(v.coordsAtPos(1, -1)),
      "3": rect(v.coordsAtPos(3)), "3 -1": rect(v.coordsAtPos(3, -1)), "4 empty": rect(v.coordsAtPos(4)), "4 -1": rect(v.coordsAtPos(4, -1)), "8": rect(v.coordsAtPos(8))}
    out["coordsAtPos.throws"] = [9, -1].map(p => { try { return rect(v.coordsAtPos(p)) } catch (e) { return (e as Error).name + ": " + (e as Error).message } })
    const a = mount("a\u{1D400}b中\tc")
    out["coordsAtPos.widths"] = [0, 1, 3, 4, 5, 6, 7].map(p => [p, rect(a.coordsAtPos(p))])
    out["coordsAtPos.midSurrogate"] = rect(a.coordsAtPos(2))
    const lines: string[] = []
    for (let i = 0; i < 600; i++) lines.push("line " + i)
    const t = mount(lines.join("\n"), [fixedHeight])
    const far = t.state.doc.line(400).from
    out["coordsAtPos.outsideViewport"] = {viewport: t.viewport, pos: far, coords: rect(t.coordsAtPos(far)), forChar: rect(t.coordsForChar(far))}
    // the swap at a line end whose span is not in the line's direction (:795-804)
    const b = mount("فرخة\nfooفرخة\nفرخةfoo")
    out["coordsAtPos.swap.ltr"] = {"0 -1": rect(b.coordsAtPos(0, -1)), "4 -1": rect(b.coordsAtPos(4, -1)), "4 1": rect(b.coordsAtPos(4, 1)), "0 1": rect(b.coordsAtPos(0, 1)),
      "12 1": rect(b.coordsAtPos(12, 1)), "8 1": rect(b.coordsAtPos(8, 1)), "13 -1": rect(b.coordsAtPos(13, -1)), "17 -1": rect(b.coordsAtPos(17, -1)),
      "12 -1": rect(b.coordsAtPos(12, -1)), "5 -1": rect(b.coordsAtPos(5, -1))}
  }

  // coordsForChar (editorview.ts:813-816)
  {
    const v = mount("ab\u{1D400}é\t 中\ncd", [deco(Decoration.replace({}).range(11, 12))])
    out["coordsForChar"] = {length: v.state.doc.length, rects: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(p => [p, rect(v.coordsForChar(p))])}
    out["coordsForChar.throws"] = [13, 14, -1].map(p => { try { return rect(v.coordsForChar(p)) } catch (e) { return (e as Error).name + ": " + (e as Error).message } })
    const w = mount("ab", [deco(Decoration.widget({widget: inlineW, side: 1}).range(1))])
    out["coordsForChar.widget"] = [0, 1, 2].map(p => [p, rect(w.coordsForChar(p))])
  }

  // textDirection, textDirectionAt, perLineTextDirection (editorview.ts:830-844, :1043)
  {
    if (current) { current.destroy(); current = null }
    const v = new EditorView({state: EditorState.create({doc: "hi\nthere", extensions: [rtl]}), parent: parent()})
    const before = v.textDirection
    const atBefore = v.textDirectionAt(0)
    clock().advance(100)
    out["direction.measure"] = {beforeMeasure: before, textDirectionAtBeforeMeasure: atBefore, afterMeasure: v.textDirection}
    v.destroy()
    const v2 = new EditorView({state: EditorState.create({doc: "hi", extensions: [EditorView.contentAttributes.of({dir: "rtl"})]}), parent: parent()})
    clock().advance(100)
    out["direction.dirAttribute"] = v2.textDirection
    v2.destroy()
    const v3 = new EditorView({state: EditorState.create({doc: "hi", extensions: [EditorView.theme({"&": {direction: "rtl"}})]}), parent: parent()})
    clock().advance(100)
    out["direction.outerThemeInherited"] = v3.textDirection
    v3.destroy()
    const lines: string[] = []
    for (let i = 0; i < 600; i++) lines.push("line " + i)
    const pl = mount(lines.join("\n"), [fixedHeight, EditorView.perLineTextDirection.of(true),
      deco(Decoration.line({attributes: {style: "direction: rtl"}}).range(0), Decoration.line({attributes: {style: "direction: rtl"}}).range(lines.slice(0, 500).join("\n").length + 1))])
    const vp = pl.viewport
    out["direction.perLine"] = {viewport: vp, line1: pl.textDirectionAt(0), line2: pl.textDirectionAt(7), atViewportTo: pl.textDirectionAt(vp.to), afterViewportTo: pl.textDirectionAt(vp.to + 1),
      line501Rtl: pl.textDirectionAt(lines.slice(0, 500).join("\n").length + 1), editor: pl.textDirection}
    const off = mount("one\ntwo", [deco(Decoration.line({attributes: {style: "direction: rtl"}}).range(4))])
    out["direction.perLineOff"] = [off.textDirectionAt(0), off.textDirectionAt(5)]
    const facet = (vals: boolean[]) => EditorState.create({extensions: vals.map(b => EditorView.perLineTextDirection.of(b))}).facet(EditorView.perLineTextDirection)
    out["direction.facetCombine"] = {none: facet([]), f: facet([false]), ft: facet([false, true])}
    // a pending measure runs inside a geometry query (readMeasured, editorview.ts:588)
    let ran = 0
    const m = mount("abc")
    m.requestMeasure({read: () => { ran++ }})
    const beforeQuery = ran
    m.coordsAtPos(0)
    out["readMeasured.runsPending"] = {beforeQuery, afterQuery: ran}
    const m2 = mount("abc")
    let ran2 = 0
    m2.requestMeasure({read: () => { ran2++ }})
    m2.textDirectionAt(0); m2.bidiSpans(m2.state.doc.line(1)); m2.moveByChar(EditorSelection.cursor(0), true)
    out["readMeasured.notRunBy"] = {textDirectionAtPerLineOff: ran2}
    m2.posAtCoords({x: 0, y: 0})
    out["readMeasured.posAtCoordsRuns"] = ran2
  }

  // bidiSpans and its cache (editorview.ts:858-870)
  {
    const v = mount("abc אבג\nxyz\n" + "א".repeat(4097) + "\n" + "a".repeat(4096))
    const l1 = v.state.doc.line(1), l3 = v.state.doc.line(3), l4 = v.state.doc.line(4)
    const s1 = v.bidiSpans(l1), s1b = v.bidiSpans(l1)
    const s3 = v.bidiSpans(l3), s3b = v.bidiSpans(l3)
    out["bidiSpans.cache"] = {spans: s1.map(s => s.from + "-" + s.to + ":" + s.level).join(" "), sameArray: s1 === s1b,
      long: {len: l3.length, spans: s3.map(s => s.from + "-" + s.to + ":" + s.level).join(" "), sameArray: s3 === s3b}, at4096: v.bidiSpans(l4).length}
    v.dispatch({changes: {from: v.state.doc.line(2).from, insert: "q"}})
    const l1after = v.state.doc.line(1)
    out["bidiSpans.afterUntouchingChange"] = {sameArray: v.bidiSpans(l1after) === s1}
    v.dispatch({changes: {from: 1, insert: "q"}})
    const s1c = v.bidiSpans(v.state.doc.line(1))
    out["bidiSpans.afterTouchingChange"] = {sameArray: s1c === s1, spans: s1c.map(s => s.from + "-" + s.to + ":" + s.level).join(" ")}
    // a Line of another document with the same `from` gets the cached order of the current document's line
    const other = Text.of(["אבג abc"]).line(1)
    out["bidiSpans.foreignLine"] = {spans: v.bidiSpans(other).map(s => s.from + "-" + s.to + ":" + s.level).join(" "), same: v.bidiSpans(other) === s1c,
      computed: mount("אבג abc").bidiSpans(other).map(s => s.from + "-" + s.to + ":" + s.level).join(" ")}
    const r = mount("abc", [rtl])
    out["bidiSpans.rtlEditor"] = {spans: r.bidiSpans(r.state.doc.line(1)).map(s => s.from + "-" + s.to + ":" + s.level).join(" "),
      long: r.bidiSpans(Text.of(["a".repeat(5000)]).line(1)).map(s => s.from + "-" + s.to + ":" + s.level).join(" ")}
    // the isolate list is read again for a cache entry carried over an update (not fresh)
    let calls = 0
    const iso = Decoration.mark({bidiIsolate: Direction.RTL, attributes: {style: "unicode-bidi: isolate; direction: rtl"}})
    const ext = [EditorView.bidiIsolatedRanges.of(() => { calls++; return Decoration.set(iso.range(1, 3)) }), EditorView.decorations.of(Decoration.set(iso.range(1, 3)))]
    const c = mount("aאבb\nzz", ext)
    calls = 0
    const o1 = c.bidiSpans(c.state.doc.line(1)); const callsFirst = calls
    c.bidiSpans(c.state.doc.line(1)); const callsFresh = calls
    c.dispatch({changes: {from: 6, insert: "z"}})
    const o2 = c.bidiSpans(c.state.doc.line(1)); const callsAfterUpdate = calls
    out["bidiSpans.isolates"] = {spans: o1.map(s => s.from + "-" + s.to + ":" + s.level).join(" "), callsFirst, callsFresh, callsAfterUpdate, sameAfterUpdate: o1 === o2}
  }

  // the cm6 tests (webtest-coords.ts, webtest-direction.ts, webtest-motion.ts), with a recording ist
  {
    const ws = parent()
    let cur: EditorView | null = null
    const tempView = (doc = "", extensions: Extension = []) => {
      if (current) { current.destroy(); current = null }
      if (cur) cur.destroy()
      cur = new EditorView({state: EditorState.create({doc, extensions})}); ws.appendChild(cur.dom); clock().advance(100); return cur
    }
    const tests: Record<string, any[]> = {}
    let log: any[] = []
    const ist = (a: any, b: any = true, cmp?: string | ((a: any, b: any) => boolean)) => {
      let ok = cmp === undefined ? a == b : typeof cmp == "function" ? cmp(a, b) : cmp == ">" ? a > b : cmp == "<" ? a < b : cmp == "<=" ? a <= b : cmp == ">=" ? a >= b : false
      log.push(ok ? 1 : [0, typeof a == "number" ? r3(a) : a, typeof b == "number" ? r3(b) : b])
    }
    const it = (name: string, f: () => void) => { log = []; try { f() } catch (e) { log.push("throws " + e) } ; tests[name] = log }
    const cls = Decoration.mark({class: "c"})
    const d = (...x: Range<Decoration>[]) => EditorView.decorations.of(Decoration.set(x))
    const narrowT = EditorView.theme({"&": {width: "10em"}})
    it("#01", () => { let cm = tempView("one two\n\nthree"), prev: any = null
      for (let i = 0; i < cm.state.doc.length; i++) { let coords = cm.coordsAtPos(i)!; if (prev) ist(prev.top < coords.top - 5 || prev.left < coords.left); prev = coords
        ist(cm.posAtCoords({x: coords.left, y: coords.top + 1}), i) } })
    it("#02", () => { let cm = tempView("l1\n" + "l2 ".repeat(400)); let rect = cm.dom.getBoundingClientRect(), line2 = cm.coordsAtPos(3)!.top + 2
      cm.scrollDOM.scrollLeft = 0; let right = cm.posAtCoords({x: rect.right - 2, y: line2}); cm.scrollDOM.scrollLeft = (rect.right - rect.left) - 10
      ist(cm.posAtCoords({x: rect.right - 2, y: line2}), right, ">"); log.push(["right before/after", right, cm.posAtCoords({x: rect.right - 2, y: line2})]) })
    it("#03", () => { let cm = tempView("ab cd efg\nkl nop", d(cls.range(0, 2), cls.range(3, 5), cls.range(6, 9), cls.range(10, 12), cls.range(13, 16)))
      for (let i = 0; i < cm.state.doc.length; i++) { let coords = cm.coordsAtPos(i)!; ist(cm.posAtCoords({x: coords.left, y: coords.top + 1}), i) } })
    it("#04", () => { let cm = tempView("abcd ".repeat(30) + "e", [EditorView.lineWrapping, narrowT])
      for (let i = 0; i < cm.state.doc.length; i++) { let coords = cm.coordsAtPos(i)!; ist(cm.posAtCoords({x: coords.left, y: coords.top + 1}), i) } })
    it("#05", () => { let cm = tempView("abcdef ghijklm nopqr", [EditorView.lineWrapping, narrowT]); let p20 = cm.coordsAtPos(20, -1)!
      ist(cm.posAtCoords({x: p20.left + 30, y: p20.top + 1}), 20) })
    it("#06", () => { let dd: Range<Decoration>[] = []; for (let i = 0; i < 30; i++) dd.push(cls.range(i * 5, i * 5 + 4))
      let cm = tempView("abcd ".repeat(30) + "e", [EditorView.lineWrapping, narrowT, d(...dd)])
      for (let i = 0; i < cm.state.doc.length; i++) { let coords = cm.coordsAtPos(i)!; ist(cm.posAtCoords({x: coords.left, y: coords.top + 1}), i) } })
    const bidiLoop = (cm: EditorView, ltrChar: (s: string) => boolean) => { for (let i = 0; i < cm.state.doc.length; i++) { let coords = cm.coordsForChar(i)!
      if (coords) { let [left, right] = [coords.left + 1, coords.right - 1]; let [before, after] = ltrChar(cm.state.doc.sliceString(i, i + 1)) ? [left, right] : [right, left]
        ist(cm.posAtCoords({x: before, y: coords.top + 1}), i); ist(cm.posAtCoords({x: after, y: coords.top + 1}), i + 1) } } }
    it("#07", () => bidiLoop(tempView("واحد اثنان ثلاثة 444 خمسة\n".repeat(3), [EditorView.theme({".cm-content": {direction: "rtl"}}), d(cls.range(0, 4), cls.range(17, 20))]), s => s == "4"))
    it("#08", () => bidiLoop(tempView("one اثنان three 444 خمسة\n".repeat(3)), s => /[a-z\d ]/.test(s)))
    it("#09", () => bidiLoop(tempView("one اثنان three 444 خمسة ".repeat(3), [EditorView.lineWrapping, narrowT, d(cls.range(0, 3), cls.range(20, 25))]), s => /[a-z\d ]/.test(s)))
    const near = (a: number, b: any) => Math.abs(a - b) < 5
    const sidesTest = (side: 1 | -1, edge: "left" | "right") => { let widget = Decoration.widget({widget: inlineW, side})
      let cm = tempView("abdefg", [d(widget.range(0), widget.range(3), widget.range(6))])
      let sides = Array.prototype.map.call(cm.contentDOM.querySelectorAll(".widget"), (w: Element) => w.getBoundingClientRect()[edge]) as number[]
      for (let [p, i] of [[0, 0], [3, 1], [6, 2]]) { ist(near(cm.coordsAtPos(p, 1)!.left, sides[i])); ist(near(cm.coordsAtPos(p, -1)!.left, sides[i])) }
      log.push(["sides", sides.map(r3), [0, 3, 6].map(p => [r3(cm.coordsAtPos(p, 1)!.left), r3(cm.coordsAtPos(p, -1)!.left)])]) }
    it("#10", () => sidesTest(1, "left"))
    it("#11", () => sidesTest(-1, "right"))
    it("#12", () => { let cm = tempView("a\n\nb\n\nd", [d(Decoration.widget({widget: inlineW, side: 1}).range(2), Decoration.widget({widget: inlineW, side: -1}).range(5)),
      d(Decoration.mark({class: "test"}).range(0, 7))]); let widgets = cm.contentDOM.querySelectorAll(".widget")
      let pos2 = widgets[0].getBoundingClientRect().left; ist(near(cm.coordsAtPos(2, 1)!.left, pos2)); ist(near(cm.coordsAtPos(2, -1)!.left, pos2))
      let pos5 = widgets[1].getBoundingClientRect().right; ist(near(cm.coordsAtPos(5, 1)!.left, pos5)); ist(near(cm.coordsAtPos(5, -1)!.left, pos5))
      log.push(["values", r3(pos2), rect(cm.coordsAtPos(2, 1)), rect(cm.coordsAtPos(2, -1)), r3(pos5), rect(cm.coordsAtPos(5, 1)), rect(cm.coordsAtPos(5, -1))]) })
    it("#13", () => { let wb = Decoration.widget({widget: inlineW, side: -1}), wa = Decoration.widget({widget: inlineW, side: 1})
      let cm = tempView("abdefg", [d(wb.range(0), wa.range(0), wb.range(3), wa.range(3), wb.range(6), wa.range(6))])
      let sides = Array.prototype.map.call(cm.contentDOM.querySelectorAll(".widget"), (w: Element) => w.getBoundingClientRect().right) as number[]
      for (let [p, i] of [[0, 0], [3, 2], [6, 4]]) { ist(near(cm.coordsAtPos(p, 1)!.left, sides[i])); ist(near(cm.coordsAtPos(p, -1)!.left, sides[i])) }
      log.push(["sides", sides.map(r3)]) })
    it("#14", () => { let widget = Decoration.widget({widget: blockW, side: 1, block: true}); let cm = tempView("ab", [d(widget.range(0), widget.range(1), widget.range(2))])
      let sides = Array.from(cm.contentDOM.querySelectorAll(".widget")).map(w => w.getBoundingClientRect().top)
      for (let [p, s, i] of [[0, -1, 0], [0, 1, 0], [0, 2, 1], [1, -1, 1], [1, 1, 1], [1, 2, 2], [2, -1, 2], [2, 1, 2]]) ist(near(cm.coordsAtPos(p, s as any)!.bottom, sides[i]))
      log.push(["sides", sides.map(r3), [[0, -1], [0, 1], [0, 2], [1, -1], [1, 1], [1, 2], [2, -1], [2, 1]].map(([p, s]) => rect(cm.coordsAtPos(p, s as any)))]) })
    it("#15", () => { let widget = Decoration.widget({widget: blockW, side: -1, block: true}); let cm = tempView("ab", [d(widget.range(0), widget.range(1), widget.range(2))])
      let sides = Array.prototype.map.call(cm.contentDOM.querySelectorAll(".widget"), (w: Element) => w.getBoundingClientRect().bottom) as number[]
      for (let [p, s, i] of [[0, -1, 0], [0, 1, 0], [1, -1, 1], [1, -2, 0], [1, 1, 1], [2, -1, 2], [2, -2, 1], [2, 1, 2]]) ist(near(cm.coordsAtPos(p, s as any)!.top, sides[i]))
      log.push(["sides", sides.map(r3), [[0, -1], [0, 1], [1, -1], [1, -2], [1, 1], [2, -1], [2, -2], [2, 1]].map(([p, s]) => rect(cm.coordsAtPos(p, s as any)))]) })
    it("#16", () => { let widget = Decoration.replace({widget: blockW, inclusive: false, block: true}); let cm = tempView("ab", [d(widget.range(0, 2))])
      let r = cm.contentDOM.querySelector(".widget")!.getBoundingClientRect(); ist(near(cm.coordsAtPos(0, 1)!.bottom, r.top)); ist(near(cm.coordsAtPos(2, -1)!.top, r.bottom))
      log.push(["values", rect(r), rect(cm.coordsAtPos(0, 1)), rect(cm.coordsAtPos(2, -1))]) })
    it("#17", () => { let cm = tempView("a b c", [d(Decoration.mark({attributes: {style: "padding: 0 10px"}}).range(2, 3))])
      ist(near(cm.coordsAtPos(2, 1)!.left, cm.coordsAtPos(2, -1)!.left + 10)); ist(near(cm.coordsAtPos(3, -1)!.left, cm.coordsAtPos(3, 1)!.left - 10))
      log.push(["values", [[2, 1], [2, -1], [3, -1], [3, 1]].map(([p, s]) => r3(cm.coordsAtPos(p, s as any)!.left))]) })
    it("#18", () => { let cm = tempView("a\nb", [d(Decoration.widget({widget: blockW, side: 1, block: true}).range(2))]); let c2 = cm.coordsAtPos(2)!, c3 = cm.coordsAtPos(3)!
      ist(c2.top, c3.top, "<"); ist(cm.posAtCoords({x: c2.left, y: c2.top + 1}), 2); ist(cm.posAtCoords({x: c3.left, y: c3.top + 1}), 3); log.push(["values", rect(c2), rect(c3)]) })
    it("#19", () => { let cm = tempView("a\nb", [d(Decoration.widget({widget: blockW, side: -1, block: true}).range(1))]); let c0 = cm.coordsAtPos(0)!, c1 = cm.coordsAtPos(1)!
      ist(c0.top, c1.top, "<"); ist(cm.posAtCoords({x: c0.left, y: c0.top + 1}), 0); ist(cm.posAtCoords({x: c1.left, y: c1.top + 1}), 1); log.push(["values", rect(c0), rect(c1)]) })
    it("#20", () => { let cm = tempView("abcd\nefgh", [d(Decoration.mark({attributes: {style: "font-size: 150%"}}).range(6, 7)), EditorView.theme({".cm-line": {padding: "4px"}})])
      let c4 = cm.coordsAtPos(4)!; ist(cm.posAtCoords({x: c4.left + 5, y: c4.bottom + 7}), 9); log.push(["values", rect(c4), cm.posAtCoords({x: c4.left + 5, y: c4.bottom + 7})]) })
    it("#21", () => { let cm = tempView("abcdefgh", [d(Decoration.mark({attributes: {style: "font-size: 200%"}}).range(6, 7))]); let c4 = cm.coordsAtPos(4)!
      ist(cm.posAtCoords({x: c4.left, y: c4.top - 4}), 4); log.push(["values", rect(c4), cm.posAtCoords({x: c4.left, y: c4.top - 4})]) })
    const nearC = (a: number, b: number) => Math.abs(a - b) < 0.01
    it("#22", () => { let cm = tempView("abc\ndef"); let a = cm.coordsForChar(0)!, c = cm.coordsForChar(2)!, dd = cm.coordsForChar(4)!, f = cm.coordsForChar(6)!
      ist(a.right, a.left, ">"); ist(a.bottom, a.top, ">"); ist(a.top, c.top, nearC); ist(a.bottom, c.bottom, nearC); ist(c.left, a.right, ">"); ist(a.bottom, dd.bottom, "<"); ist(dd.top, f.top, nearC); ist(f.left, c.left, nearC)
      log.push(["values", rect(a), rect(c), rect(dd), rect(f)]) })
    it("#23", () => { let cm = tempView("abc\ndef\n", [d(Decoration.replace({}).range(1, 2))]); ist(cm.coordsForChar(1), null); ist(cm.coordsForChar(3), null); ist(cm.coordsForChar(8), null) })
    it("#24", () => { let cm = tempView("شاهد"); let first = cm.coordsForChar(0)!, last = cm.coordsForChar(cm.state.doc.length - 1)!
      ist(first.left, first.right, "<"); ist(last.left, last.right, "<"); ist(first.left, last.right, ">"); log.push(["values", rect(first), rect(last)]) })
    it("#25", () => { let cm = tempView("abc", [d(Decoration.widget({widget: inlineW, side: 1}).range(1), Decoration.widget({widget: inlineW, side: -1}).range(2))])
      let a = cm.coordsForChar(0)!, b = cm.coordsForChar(1)!, c = cm.coordsForChar(2)!; let wsx = cm.contentDOM.querySelectorAll(".widget") as NodeListOf<HTMLElement>
      let w1 = wsx[0].getBoundingClientRect(), w2 = wsx[1].getBoundingClientRect(), e = 0.01
      ist(a.right - e, w1.left, "<="); ist(b.left + e, w1.right, ">="); ist(b.right - e, w2.left, "<="); ist(c.left + e, w2.right, ">="); log.push(["values", rect(a), rect(b), rect(c), rect(w1), rect(w2)]) })
    it("#26", () => { let cm = tempView("aaaaaaaaa bbbbbbbbbbbbb", [EditorView.theme({"&": {maxWidth: "7em"}}), EditorView.lineWrapping])
      let a = cm.coordsForChar(0)!, b = cm.coordsForChar(10)!, wrap = cm.coordsForChar(9)!
      ist(a.top, b.top, "<"); ist(wrap); ist(wrap.top, a.top, nearC); ist(wrap.top, b.top, "<"); ist(wrap.left, a.right, ">"); log.push(["values", rect(a), rect(b), rect(wrap)]) })
    const posSide = (view: EditorView, x: number, y: number) => { let val = view.posAndSideAtCoords({x, y}); return val ? val.pos + (val.assoc < 0 ? "<" : ">") : "x" }
    it("#27", () => { let cm = tempView("فرخة"); let ch0 = cm.coordsForChar(0)!
      ist(posSide(cm, ch0.right - 1, ch0.top + 2), "0>"); ist(posSide(cm, ch0.right + 1, ch0.top + 2), "0>"); ist(posSide(cm, ch0.left + 1.5, ch0.top + 2), "1<"); ist(posSide(cm, ch0.left - 1, ch0.top + 2), "1>")
      let ch3 = cm.coordsForChar(3)!
      ist(posSide(cm, ch3.right + 1, ch3.top + 2), "3<"); ist(posSide(cm, ch3.right - 1.5, ch3.top + 2), "3>"); ist(posSide(cm, ch3.left + 1, ch3.top + 2), "4<"); ist(posSide(cm, ch3.left - 1, ch3.top + 2), "4<")
      log.push(["values", rect(ch0), rect(ch3)]) })
    it("#28", () => { let cm = tempView("فرخة\nfooفرخة\nفرخةfoo")
      ist(Math.abs(cm.coordsAtPos(0, -1)!.left - cm.coordsAtPos(4, -1)!.left), 0.1, "<"); ist(Math.abs(cm.coordsAtPos(4, 1)!.left - cm.coordsAtPos(0, 1)!.left), 0.1, "<")
      ist(Math.abs(cm.coordsAtPos(12, 1)!.left - cm.coordsAtPos(8, 1)!.left), 0.1, "<"); ist(Math.abs(cm.coordsAtPos(13, -1)!.left - cm.coordsAtPos(17, -1)!.left), 0.1, "<") })
    it("#29", () => { let cm = tempView("abcd\nfooفرخة\nفرخةfoo", EditorView.theme({".cm-content": {direction: "rtl"}}))
      ist(Math.abs(cm.coordsAtPos(0, -1)!.left - cm.coordsAtPos(4, -1)!.left), 0.1, "<"); ist(Math.abs(cm.coordsAtPos(4, 1)!.left - cm.coordsAtPos(0, 1)!.left), 0.1, "<")
      ist(Math.abs(cm.coordsAtPos(5, -1)!.left - cm.coordsAtPos(8, -1)!.left), 0.1, "<"); ist(Math.abs(cm.coordsAtPos(20, 1)!.left - cm.coordsAtPos(17, 1)!.left), 0.1, "<")
      log.push(["values", [[0, -1], [4, -1], [4, 1], [0, 1], [5, -1], [8, -1], [20, 1], [17, 1]].map(([p, s]) => r3(cm.coordsAtPos(p, s as any)!.left))]) })
    it("#30", () => { let cm = tempView("one فرخة", EditorView.decorations.of(Decoration.set(Decoration.mark({class: "foo"}).range(0, 8))))
      let ch4 = cm.coordsForChar(4)!; ist(posSide(cm, ch4.left + 100, ch4.top + 1), "4>"); log.push(["values", rect(ch4)]) })
    it("#31", () => { let cm = tempView("abc", [EditorView.decorations.of(Decoration.set(Decoration.mark({attributes: {style: "display: none"}}).range(0, 3))), EditorView.theme({".cm-line": {height: "30px"}})])
      let lineRect = cm.contentDOM.querySelector(".cm-line")!.getBoundingClientRect(); ist(cm.posAtCoords({x: lineRect.left + 1, y: lineRect.top + 5}), 0)
      log.push(["side", ps(cm, lineRect.left + 1, lineRect.top + 5)]) })
    it("direction#01", () => { let cm = tempView("hi", [EditorView.theme({".cm-content": {direction: "rtl"}})]); cm.measure(); ist(cm.textDirection, Direction.RTL) })
    it("direction#02", () => { let cm = tempView("one\ntwo", [EditorView.decorations.of(Decoration.set(Decoration.line({attributes: {style: "direction: rtl"}}).range(4))), EditorView.perLineTextDirection.of(true)])
      cm.measure(); ist(cm.textDirectionAt(1), Direction.LTR); ist(cm.textDirectionAt(5), Direction.RTL)
      cm.dispatch({effects: StateEffect.appendConfig.of(EditorView.theme({".cm-content": {direction: "rtl"}}))}); cm.measure(); ist(cm.textDirectionAt(1), Direction.RTL) })
    out["tests"] = tests
    if (cur) (cur as EditorView).destroy()
  }

  if (current) current.destroy()
  return out
}
