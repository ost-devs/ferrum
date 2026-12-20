// Page probe of the layer chunk's S2 (a) run (docs/parity/ferrum-view/cards/spec-auditor.md "layer (a)"):
// RectangleMarker (mirrors/cm6/view/src/layer.ts:30-83) and the rectangles of one range (getBase, wrappedLine,
// rectanglesForRange, layer.ts:85-191), in the browser runner's page (linux, the test font: advances 8 px for ASCII,
// BMP non-ASCII and astral letters, 16 px for CJK, line height 22.390625, docs/parity/ferrum-view/oracle/cm6/metrics.json).
// The editor sits at the page's top left, 600 by 400; the base theme pads the content 4 px above and below and each
// line 6 px left and 2 px right (mirrors/cm6/view/src/theme.ts:59-91).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/layer/probe-page-rect.ts
import {EditorView, RectangleMarker, Decoration, WidgetType} from "@codemirror/view"
import {EditorSelection, EditorState, SelectionRange} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const mount = (doc: string, extensions: any[] = []) => { const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(100); return v }
const r2 = (n: number) => Math.round(n * 1000) / 1000
const rect = (m: any) => [m.className, r2(m.left), r2(m.top), m.width == null ? null : r2(m.width), r2(m.height)]
const rects = (v: EditorView, range: SelectionRange, cls = "s") => { try { return RectangleMarker.forRange(v, cls, range).map(rect) } catch (e) { return {throws: String(e)} } }
const sel = (a: number, h: number) => EditorSelection.range(a, h)
const fixed = (h = 200) => EditorView.theme({"&": {height: h + "px"}})

class Block extends WidgetType {
  constructor(readonly h: number) { super() }
  eq(o: Block) { return o.h == this.h }
  toDOM() { const d = document.createElement("div"); d.style.height = this.h + "px"; d.className = "blk"; return d }
  get estimatedHeight() { return this.h }
}
class Inline extends WidgetType {
  constructor(readonly breaks = 0) { super() }
  eq(o: Inline) { return o.breaks == this.breaks }
  toDOM() { const s = document.createElement("span"); s.textContent = "W"; if (this.breaks) s.style.display = "inline-block", s.style.height = (this.breaks + 1) * 22 + "px"; return s }
  get lineBreaks() { return this.breaks }
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // R: the marker itself
  {
    const a = new RectangleMarker("c", 1.5, 2, null, 4), b = new RectangleMarker("c", 1.5, 2, 3, 4)
    const ea = a.draw(), eb = b.draw()
    out["R.draw"] = {nullWidth: [ea.tagName, ea.className, ea.getAttribute("style")], width: eb.getAttribute("style")}
    const c = new RectangleMarker("c", 7, 8, null, 9), d = new RectangleMarker("other", 7, 8, 1, 9)
    const updSame = c.update(eb, b), styleSame = eb.getAttribute("style")
    const e2 = b.draw(), updOther = d.update(e2, b), styleOther = e2.getAttribute("style")
    out["R.update"] = {same: updSame, styleAfterNullWidth: styleSame, other: updOther, styleUntouched: styleOther}
    out["R.eq"] = {same: new RectangleMarker("c", 1, 2, 3, 4).eq(new RectangleMarker("c", 1, 2, 3, 4)),
      nullVsZero: new RectangleMarker("c", 1, 2, null, 4).eq(new RectangleMarker("c", 1, 2, 0, 4)),
      nullVsNull: new RectangleMarker("c", 1, 2, null, 4).eq(new RectangleMarker("c", 1, 2, null, 4)),
      cls: new RectangleMarker("c", 1, 2, 3, 4).eq(new RectangleMarker("d", 1, 2, 3, 4)),
      left: new RectangleMarker("c", 1, 2, 3, 4).eq(new RectangleMarker("c", 1.0001, 2, 3, 4)),
      nan: new RectangleMarker("c", NaN, 2, 3, 4).eq(new RectangleMarker("c", NaN, 2, 3, 4))}
    const neg = new RectangleMarker("c", -3, -4, 0, 0).draw()
    out["R.draw.negative"] = neg.getAttribute("style")
  }

  // F.cursor: empty ranges
  {
    const v = mount("abc\ndef\n\nx")
    out["F.cursor"] = {
      at0: rects(v, EditorSelection.cursor(0)), at2: rects(v, EditorSelection.cursor(2)), at3: rects(v, EditorSelection.cursor(3)),
      at3before: rects(v, EditorSelection.cursor(3, -1)), at4: rects(v, EditorSelection.cursor(4)), at4before: rects(v, EditorSelection.cursor(4, -1)),
      emptyLine8: rects(v, EditorSelection.cursor(8)), end: rects(v, EditorSelection.cursor(10)),
      coords0: (() => { const c = v.coordsAtPos(0)!; return [c.left, c.top, c.right, c.bottom] })(),
      scroller: (() => { const c = v.scrollDOM.getBoundingClientRect(); return [c.left, c.top, v.scrollDOM.clientWidth] })()}
    v.destroy()
  }

  // F.cursor.wrap: a cursor at a wrap point, both sides
  {
    const line = "abcd ".repeat(30)
    const v = mount(line, [EditorView.lineWrapping])
    // find the first position whose line block differs vertically on side -1 and 1
    let wrapAt = -1
    for (let p = 1; p < line.length; p++) { const a = v.coordsAtPos(p, -1), b = v.coordsAtPos(p, 1); if (a && b && a.top != b.top) { wrapAt = p; break } }
    out["F.cursor.wrap"] = {wrapAt, before: rects(v, EditorSelection.cursor(wrapAt, -1)), after: rects(v, EditorSelection.cursor(wrapAt, 1)),
      assoc0: rects(v, EditorSelection.cursor(wrapAt))}
    v.destroy()
  }

  // F.cursor.offscreen: a position outside the viewport and the scrolled base
  {
    const doc = Array.from({length: 2000}, (_, i) => "line " + i).join("\n")
    const v = mount(doc, [fixed(200)])
    const far = v.state.doc.line(1500).from
    out["F.cursor.offscreen"] = {viewport: [v.viewport.from, v.viewport.to], far, coords: v.coordsAtPos(far), rects: rects(v, EditorSelection.cursor(far)),
      rangeOutside: rects(v, sel(far, far + 3))}
    const p10 = v.state.doc.line(10).from
    const before = rects(v, EditorSelection.cursor(p10))
    v.scrollDOM.scrollTop = 100; v.scrollDOM.dispatchEvent(new Event("scroll")); clock().advance(100)
    out["F.cursor.scrolled"] = {scrollTop: v.scrollDOM.scrollTop, before, after: rects(v, EditorSelection.cursor(p10)),
      coordsTop: v.coordsAtPos(p10)!.top}
    // a range starting above the viewport, ending inside it
    v.dispatch({effects: EditorView.scrollIntoView(v.state.doc.line(1000).from, {y: "start"})}); clock().advance(200)
    const vp = v.viewport
    out["F.range.clipped"] = {viewport: [vp.from, vp.to], scrollTop: v.scrollDOM.scrollTop, rects: rects(v, sel(0, vp.from + 10)),
      endOnly: rects(v, sel(vp.from + 3, vp.from + 10)), lineAtVpFrom: v.state.doc.lineAt(vp.from).number, visible: v.visibleRanges.map(r => [r.from, r.to])}
    v.destroy()
  }

  // F.range: one line, several lines, adjacent lines, empty lines, line edges
  {
    const v = mount("abcdef\nghij\nklmnop\n\nqrs\n")
    out["F.range"] = {
      oneLine: rects(v, sel(1, 4)), reversed: rects(v, sel(4, 1)),
      twoAdjacent: rects(v, sel(2, 9)), threeLines: rects(v, sel(2, 14)),
      wholeLine: rects(v, sel(0, 6)), lineBreakOnly: rects(v, sel(6, 7)), endAtLineStart: rects(v, sel(2, 7)),
      startAtLineEnd: rects(v, sel(6, 9)), emptyLineOnly: rects(v, sel(19, 20)), acrossEmpty: rects(v, sel(15, 21)),
      toDocEnd: rects(v, sel(20, 24)), all: rects(v, sel(0, 24)), pastEnd: rects(v, sel(20, 25)), cursorPastEnd: rects(v, EditorSelection.cursor(25)),
      contentRect: (() => { const c = v.contentDOM.getBoundingClientRect(); return [c.left, c.top, c.right] })(),
      lineCoords: [0, 7, 12].map(p => { const c = v.coordsAtPos(p)!; return [c.top, c.bottom] })}
    v.destroy()
  }

  // F.range.text: text classes
  {
    const v = mount("a\u{1D400}b中cé́d\te")
    out["F.range.text"] = {astral: rects(v, sel(1, 3)), cjk: rects(v, sel(4, 5)), cluster: rects(v, sel(6, 8)), tab: rects(v, sel(9, 10)),
      halfSurrogate: rects(v, sel(2, 3)), all: rects(v, sel(0, 11))}
    v.destroy()
    const v2 = mount("ab\r\ncd", [EditorState.lineSeparator.of("\r\n")])
    out["F.range.crlf"] = {docLines: v2.state.doc.lines, across: rects(v2, sel(1, 5)), breakOnly: rects(v2, sel(2, 4))}
    v2.destroy()
    const v3 = mount("ab cd")
    out["F.range.u2028"] = {lines: v3.state.doc.lines, rects: rects(v3, sel(1, 4))}
    v3.destroy()
  }

  // F.range.bidi: RTL text in an LTR editor, an RTL editor
  {
    const v = mount("abc אבג def\nxy")
    out["F.range.bidi.ltrEditor"] = {spans: v.bidiSpans(v.state.doc.line(1)).map(s => [s.from, s.to, s.level]),
      inRtl: rects(v, sel(5, 6)), acrossDir: rects(v, sel(2, 6)), multi: rects(v, sel(5, 13)), fromRtlLineStart: rects(v, sel(4, 13))}
    v.destroy()
    const v2 = mount("abc\ndef\nghi", [EditorView.contentAttributes.of({dir: "rtl"})])
    out["F.range.bidi.rtlEditor"] = {dir: v2.textDirection, oneLine: rects(v2, sel(1, 2)), multi: rects(v2, sel(1, 9)), cursor: rects(v2, EditorSelection.cursor(1)),
      scroller: (() => { const c = v2.scrollDOM.getBoundingClientRect(); return [c.left, c.right, v2.scrollDOM.clientWidth] })()}
    v2.destroy()
  }

  // F.range.wrap: line wrapping
  {
    const line = "abcd ".repeat(30)
    const v = mount(line + "\nxyz", [EditorView.lineWrapping])
    let wraps: number[] = []
    for (let p = 1; p < line.length; p++) { const a = v.coordsAtPos(p, -1), b = v.coordsAtPos(p, 1); if (a && b && a.top != b.top) wraps.push(p) }
    out["F.range.wrap"] = {wraps, inSecondVisual: rects(v, sel(wraps[0] + 2, wraps[0] + 6)), acrossOneWrap: rects(v, sel(wraps[0] - 3, wraps[0] + 3)),
      acrossTwoWraps: rects(v, sel(3, wraps[1] + 3)), toNextLine: rects(v, sel(wraps[1] + 2, line.length + 2)),
      atWrapPoint: rects(v, sel(wraps[0], wraps[0] + 2))}
    v.destroy()
  }

  // F.range.block: block widgets at the start and end of a range
  {
    const deco = EditorView.decorations.of(Decoration.set([
      Decoration.widget({widget: new Block(30), block: true, side: -1}).range(4),
      Decoration.widget({widget: new Block(20), block: true, side: 1}).range(7)]))
    const v = mount("abc\ndef\nghi\njkl", [deco])
    const blk = Array.from(v.contentDOM.querySelectorAll(".blk")).map(e => { const r = e.getBoundingClientRect(); return [r.top, r.bottom] })
    out["F.range.block"] = {blocks: v.viewportLineBlocks.map(b => [b.from, b.to, b.top, b.bottom, Array.isArray(b.type) ? b.type.map((t: any) => [t.from, t.to, t.type, t.top, t.bottom]) : b.type]),
      widgetRects: blk, contentTop: v.contentDOM.getBoundingClientRect().top, documentTop: v.documentTop,
      startAtWidget: rects(v, sel(4, 6)), endAtWidget: rects(v, sel(1, 7)), overBoth: rects(v, sel(2, 10)),
      fromBeforeWidget: rects(v, sel(3, 5)), cursorAtWidget: rects(v, EditorSelection.cursor(4))}
    v.destroy()
  }

  // F.range.widgetLineBreaks: a replaced range over line breaks inside a line block
  {
    const deco = EditorView.decorations.of(Decoration.set([Decoration.replace({widget: new Inline}).range(2, 9)]))
    const v = mount("ab\ncd\nef\ngh\nij", [deco])
    const b = v.lineBlockAt(0)
    out["F.range.replaceNoBreaks"] = {block: [b.from, b.to, b.widgetLineBreaks, b.top, b.bottom], one: rects(v, sel(0, 10)), within: rects(v, sel(0, 1)),
      toNext: rects(v, sel(1, 13))}
    v.destroy()
    for (const n of [1, 2]) {
      const dn = EditorView.decorations.of(Decoration.set([Decoration.replace({widget: new Inline(n)}).range(2, 9)]))
      const vn = mount("ab\ncd\nef\ngh\nij", [dn])
      const bn = vn.lineBlockAt(0)
      out["F.range.widgetLineBreaks." + n] = {block: [bn.from, bn.to, bn.widgetLineBreaks, bn.top, bn.bottom], acrossWidget: rects(vn, sel(1, 10)),
        toNextLine: rects(vn, sel(1, 13)), fromNextLine: rects(vn, sel(0, 1)), cursorAfter: rects(vn, EditorSelection.cursor(9))}
      vn.destroy()
    }
    const blockRep = EditorView.decorations.of(Decoration.set([Decoration.replace({widget: new Block(60), block: true}).range(3, 8)]))
    const v2 = mount("ab\ncd\nef\ngh\nij", [blockRep])
    out["F.range.blockReplace"] = {blocks: v2.viewportLineBlocks.map(b => [b.from, b.to, b.top, b.bottom, Array.isArray(b.type) ? "array" : b.type, b.widgetLineBreaks]),
      across: rects(v2, sel(1, 10)), startInside: rects(v2, sel(4, 10)), endInside: rects(v2, sel(1, 5)),
      widgetRect: (() => { const r = v2.contentDOM.querySelector(".blk")!.getBoundingClientRect(); return [r.top, r.bottom] })(), documentTop: v2.documentTop,
      contentTop: v2.contentDOM.getBoundingClientRect().top}
    v2.destroy()
  }

  // F.range.midpoint: the middle of the gap between two line pieces is read as a document height (layer.ts:129)
  {
    const lines = Array.from({length: 60}, (_, i) => "line" + i).join("\n")
    const deco = EditorView.decorations.of(Decoration.set([Decoration.widget({widget: new Block(150), block: true, side: -1}).range(0)]))
    const v = mount(lines, [deco, fixed(300)])
    const l = (n: number) => v.state.doc.line(n)
    const range = sel(l(20).from + 1, l(21).from + 2)
    const notScrolled = rects(v, range)
    v.scrollDOM.scrollTop = 20 * 22.390625 + 150 - 60; v.scrollDOM.dispatchEvent(new Event("scroll")); clock().advance(100)
    const c20 = v.coordsAtPos(l(20).from + 1)!, c21 = v.coordsAtPos(l(21).from)!
    const mid = (c20.bottom + c21.top) / 2
    const e = v.elementAtHeight(mid)
    out["F.range.midpoint"] = {notScrolled, scrollTop: v.scrollDOM.scrollTop, mid, elementAtMid: [e.from, e.to, e.type, e.top, e.bottom],
      docHeightOfMid: mid - v.documentTop, scrolled: rects(v, range)}
    v.destroy()
  }

  // F.range.scaled: an editor scaled by a CSS transform
  {
    const v = mount("abc\ndef\nghi", [EditorView.theme({"&": {transform: "scale(1.5)", transformOrigin: "0 0"}})])
    out["F.range.scaled"] = {scaleX: v.scaleX, cursor: rects(v, EditorSelection.cursor(1)), multi: rects(v, sel(1, 9))}
    v.destroy()
  }
  return out
}
