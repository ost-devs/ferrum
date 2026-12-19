// Page probe of the decoration chunk's (a) run, continued: the cases probe-page-ext.ts does not reach
// (highlightActiveLine after a change of decorations alone, highlightTrailingWhitespace at the cut of a long line,
// Placeholder.coordsAt in a right-to-left line and with line-height "normal", a newline kept in a line by the line
// separator, configs merged from two highlightSpecialChars calls, tab widths after the first measure).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/decoration/probe-page-ext2.ts
import {EditorView, Decoration, DecorationSet, highlightSpecialChars, highlightTrailingWhitespace, highlightWhitespace,
  highlightActiveLine, placeholder, ViewPlugin} from "@codemirror/view"
import {EditorState, Compartment, StateEffect} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const desc = (v: any) => v.widget ? {widget: v.widget.constructor.name, code: v.widget.code, width: v.widget.width}
  : v.spec.class ? {class: v.spec.class} : {startSide: v.startSide}
const list = (s: DecorationSet) => { const r: any[] = []; for (let c = s.iter(); c.value; c.next()) r.push([c.from, c.to, desc(c.value)]); return r }
const mount = (doc: string, extensions: any[]) => { const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(100); return v }
const pluginOf = (ext: any): ViewPlugin<any> => Array.isArray(ext) ? ext.find((e: any) => e instanceof ViewPlugin) : ext
const decoOf = (view: EditorView, ext: any) => { const p = view.plugin(pluginOf(ext)); return p ? list((p as any).decorations) : "no plugin instance" }

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  // highlightActiveLine: a change of decorations with no change of document or selection does not recompute
  {
    const al = highlightActiveLine()
    const comp = new Compartment
    const v = mount("one\ntwo\nthree\nfour", [al, comp.of([])])
    v.dispatch({selection: {anchor: 12}})
    const p: any = v.plugin(pluginOf(al))
    const before = p.decorations
    out.alBefore = {deco: list(before), block: v.lineBlockAt(12).from}
    v.dispatch({effects: comp.reconfigure(EditorView.decorations.of(Decoration.set(Decoration.replace({}).range(2, 10))))})
    out.alAfterDecoChange = {deco: decoOf(v, al), block: v.lineBlockAt(12).from, sameSet: p.decorations === before}
    v.dispatch({selection: {anchor: 12}})
    out.alSameSelectionAgain = {deco: decoOf(v, al), sameSet: p.decorations === before}
    v.destroy()
  }
  // highlightTrailingWhitespace on a long line cut by line gaps (no wrapping)
  {
    const tr = highlightTrailingWhitespace(), ws = highlightWhitespace()
    const line = "ab ".repeat(10000)
    const v = mount(line + "\nend  ", [tr])
    const deco = decoOf(v, tr) as any[]
    out.trLongLine = {lineLength: line.length, docLength: v.state.doc.length, viewport: v.viewport,
      visible: v.visibleRanges.map(r => [r.from, r.to]), deco,
      notAtLineEnd: deco.filter(([f, t]: any) => t != line.length && t != v.state.doc.length).map(([f, t]: any) => [f, t])}
    v.destroy()
    const v2 = mount(line, [ws])
    const d2 = decoOf(v2, ws) as any[]
    out.wsLongLine = {visible: v2.visibleRanges.map(r => [r.from, r.to]), count: d2.length, first: d2[0], last: d2[d2.length - 1]}
    v2.destroy()
  }
  // Placeholder.coordsAt: right-to-left line, line-height normal with a tall content
  {
    const v = mount("", [placeholder("Type"), EditorView.contentAttributes.of({dir: "rtl"})])
    const span = v.contentDOM.querySelector(".cm-placeholder")!.firstChild as Text
    const rg = document.createRange(); rg.selectNodeContents(span); const r = rg.getClientRects()[0]
    out.phRtl = {coords: v.coordsAtPos(0), textRect: {left: r.left, right: r.right, top: r.top, bottom: r.bottom}}
    v.destroy()
    const tall = document.createElement("div"); tall.style.height = "100px"; tall.style.display = "inline-block"; tall.textContent = "big"
    const v2 = mount("", [placeholder(tall), EditorView.theme({".cm-line": {lineHeight: "normal"}})])
    const line = v2.contentDOM.querySelector(".cm-line")!
    const r2 = (v2.contentDOM.querySelector(".cm-placeholder")!.firstChild as HTMLElement).getBoundingClientRect()
    out.phNormal = {lineHeight: getComputedStyle(line).lineHeight, parsed: parseInt(getComputedStyle(line).lineHeight),
      coords: v2.coordsAtPos(0), contentRect: {top: r2.top, bottom: r2.bottom}}
    v2.destroy()
    // a document that is not empty: the placeholder's set is not shown; the widget is not drawn
    const v3 = mount("x", [placeholder("Type")])
    out.phNonEmpty = {drawn: v3.contentDOM.querySelectorAll(".cm-placeholder").length, aria: v3.contentDOM.getAttribute("aria-placeholder")}
    v3.destroy()
  }
  // a newline kept in a line's text when the line separator is "\r\n"
  {
    const ext = highlightSpecialChars()
    const v = mount("a\nb\r\nc\rd", [ext, EditorState.lineSeparator.of("\r\n")])
    const p: any = v.plugin(pluginOf(ext))
    const doms: any[] = []
    for (let c = p.decorations.iter(); c.value; c.next()) { const d = c.value.widget!.toDOM(v); doms.push([c.from, d.textContent, d.title]) }
    out.scNewlineInLine = {lines: v.state.doc.lines, deco: list(p.decorations), doms}
    v.destroy()
  }
  // two highlightSpecialChars configs with different fields merge; a regexp given without addSpecialChars keeps its flags
  {
    let calls = 0
    const a = highlightSpecialChars({render: (code, d, ph) => { calls++; const s = document.createElement("i"); s.textContent = ph; return s }})
    const b = highlightSpecialChars({addSpecialChars: /q/})
    const v = mount("q\u0000", [a, b])
    const p: any = v.plugin(pluginOf(a))
    out.scMerged = {regexp: String(p.decorator.regexp), deco: list(p.decorations), drawnTags: [...v.contentDOM.querySelectorAll("i")].map(e => e.textContent), calls}
    v.destroy()
    const c = highlightSpecialChars({specialChars: /\u0001/g})
    const v2 = mount("\u0001a\u0001", [c])
    const p2: any = v2.plugin(pluginOf(c))
    out.scAsGiven = {flags: p2.decorator.regexp.flags, deco: list(p2.decorations)}
    v2.destroy()
    const astralNoU = highlightSpecialChars({specialChars: /😀/g})
    const v3 = mount("x\u{1F600}y", [astralNoU])
    out.scAstralNoU = {deco: decoOf(v3, astralNoU), drawn: [...v3.contentDOM.querySelectorAll(".cm-specialChar")].map(e => [e.textContent, (e as HTMLElement).title])}
    v3.destroy()
  }
  // tab widths: computed when the decoration is built, with the character width known then
  {
    const ext = highlightSpecialChars({addSpecialChars: /\t/})
    const v = mount("\tx", [ext, EditorState.tabSize.of(4)])
    out.tabBuilt = {deco: decoOf(v, ext), charWidth: v.defaultCharacterWidth}
    v.dispatch({changes: {from: 0, insert: "z"}})
    out.tabAfterInsertBefore = {doc: v.state.doc.toString(), deco: decoOf(v, ext)}
    v.dispatch({changes: {from: 1, to: 2, insert: "\t"}})
    out.tabRematched = {deco: decoOf(v, ext), charWidth: v.defaultCharacterWidth}
    v.destroy()
  }
  return out
}
