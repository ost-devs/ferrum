// Page probe of the decoration chunk's (a) run: highlightSpecialChars, highlightWhitespace,
// highlightTrailingWhitespace, highlightActiveLine and placeholder on real views. Run with probe-run.mts.
import {EditorView, Decoration, DecorationSet, highlightSpecialChars, highlightWhitespace, highlightTrailingWhitespace,
  highlightActiveLine, placeholder, ViewPlugin} from "@codemirror/view"
import {EditorState, EditorSelection, Compartment, StateEffect} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const cap = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
const desc = (v: any) => v.widget ? {widget: v.widget.constructor.name, code: v.widget.code, width: v.widget.width, side: v.startSide}
  : v.spec.class ? {class: v.spec.class, startSide: v.startSide} : {startSide: v.startSide, endSide: v.endSide}
const list = (s: DecorationSet) => { const r: any[] = []; for (let c = s.iter(); c.value; c.next()) r.push([c.from, c.to, desc(c.value)]); return r }
const mount = (doc: string, extensions: any[]) => { const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(100); return v }
const pluginOf = (ext: any): ViewPlugin<any> => Array.isArray(ext) ? ext.find((e: any) => e instanceof ViewPlugin) : ext
const decoOf = (view: EditorView, ext: any) => { const p = view.plugin(pluginOf(ext)); return p ? list((p as any).decorations) : "no plugin instance" }
const errors: string[] = []
const sink = EditorView.exceptionSink.of(e => { errors.push(String(e && e.message)) })

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  // --- highlightSpecialChars
  {
    const ext = highlightSpecialChars()
    out.scShared = {samePlugin: pluginOf(ext) === pluginOf(highlightSpecialChars()), isArray: Array.isArray(ext), length: (ext as any).length}
    const doc = "a\u0000b​c­d e﻿f\u0007g\th‌i‍j\u007fk\u0085l؜m‮n￼o\u{1F600}p\u0010"
    const v = mount(doc, [ext])
    const deco = decoOf(v, ext)
    const p: any = v.plugin(pluginOf(ext))
    out.scDefault = {deco, regexp: String(p.decorator.regexp), flags: p.decorator.regexp.flags, boundary: String(p.decorator.boundary)}
    // the cached decoration per code, and the widget's DOM
    let sameDeco = null
    { const it: any[] = []; for (let c = p.decorations.iter(); c.value; c.next()) it.push(c.value)
      const v2 = mount("\u0000x\u0000", [ext]); const p2: any = v2.plugin(pluginOf(ext)); const it2: any[] = []
      for (let c = p2.decorations.iter(); c.value; c.next()) it2.push(c.value)
      sameDeco = {withinView: it2[0] === it2[1], acrossViews: it2[0] === it[0]}; v2.destroy() }
    out.scCache = sameDeco
    const doms: any = {}
    for (let c = p.decorations.iter(); c.value; c.next()) {
      const w: any = c.value.widget, dom = w.toDOM(v)
      doms[w.code] = {tag: dom.nodeName, text: dom.textContent, title: dom.title, aria: dom.getAttribute("aria-label"), cls: dom.className, editable: dom.contentEditable}
    }
    out.scDom = doms
    out.scEq = (() => { const it: any[] = []; for (let c = p.decorations.iter(); c.value; c.next()) it.push(c.value.widget)
      return {sameCode: it[0].eq({code: it[0].code}), otherCode: it[0].eq(it[1]), ignoreEvent: it[0].ignoreEvent()} })()
    // typing a special character: re-match only [from, to] (boundary /[^]/)
    v.dispatch({changes: {from: 1, insert: "\u0001\u0002"}})
    out.scUpdate = decoOf(v, ext).slice(0, 4)
    v.destroy()
  }
  // render, phrases, tabs through addSpecialChars, astral, CR kept by lineSeparator
  {
    const calls: any[] = []
    const ext = highlightSpecialChars({render: (code, description, ph) => { calls.push([code, description, ph]); const s = document.createElement("b"); s.textContent = ph; return s }})
    const v = mount("x\u0000\u001b", [ext, EditorState.phrases.of({"Control character": "Steuerzeichen"})])
    const p: any = v.plugin(pluginOf(ext))
    const doms: any[] = []
    for (let c = p.decorations.iter(); c.value; c.next()) { const d = c.value.widget!.toDOM(v); doms.push([d.nodeName, d.textContent]) }
    out.scRender = {calls, doms}
    v.destroy()
    const ext2 = highlightSpecialChars({render: () => null as any})
    const v2 = mount("\u0000", [ext2]); const p2: any = v2.plugin(pluginOf(ext2))
    let d2: any; for (let c = p2.decorations.iter(); c.value; c.next()) d2 = c.value.widget!.toDOM(v2)
    out.scRenderNull = {tag: d2.nodeName, cls: d2.className}
    v2.destroy()
  }
  {
    const ext = highlightSpecialChars({addSpecialChars: /\t|x/})
    const v = mount("\tx\u0000\n ab\tc", [ext, EditorState.tabSize.of(4)])
    const p: any = v.plugin(pluginOf(ext))
    out.scAddTab = {regexp: String(p.decorator.regexp), deco: decoOf(v, ext), charWidth: v.defaultCharacterWidth, scaleX: v.scaleX}
    let tabDom: any = null
    for (let c = p.decorations.iter(); c.value; c.next()) if ((c.value.widget as any)?.width != null) { const d = c.value.widget!.toDOM(v); tabDom = {tag: d.nodeName, text: d.textContent, cls: d.className, width: d.style.width}; break }
    out.scAddTab.tabDom = tabDom
    v.destroy()
  }
  {
    const ext = highlightSpecialChars({addSpecialChars: /\u{1F600}/u})
    const v = mount("a\u{1F600}b", [ext])
    const p: any = v.plugin(pluginOf(ext))
    let dom: any = null; for (let c = p.decorations.iter(); c.value; c.next()) { const d = c.value.widget!.toDOM(v); dom = [d.textContent, d.title] }
    out.scAstral = {deco: decoOf(v, ext), dom}
    v.destroy()
  }
  {
    const ext = highlightSpecialChars()
    const v = mount("a\r\nb\rc d\u0085e", [ext, EditorState.lineSeparator.of("\n")])
    out.scLineSep = {lines: v.state.doc.lines, deco: decoOf(v, ext)}
    v.destroy()
    const v2 = mount("a\r\nb\rc d", [ext])
    out.scDefaultSep = {lines: v2.state.doc.lines, length: v2.state.doc.length, deco: decoOf(v2, ext)}
    v2.destroy()
  }
  // specialChars without the g flag; with addSpecialChars (rebuilt with "gu"); a conflict; a source invalid with u
  {
    errors.length = 0
    const ext = highlightSpecialChars({specialChars: /\u0000/})
    const v = mount("a\u0000", [ext, sink])
    out.scNoG = {deco: decoOf(v, ext), errors: errors.slice()}
    v.destroy()
    const ext2 = highlightSpecialChars({specialChars: /\u0000/i, addSpecialChars: /q/})
    const v2 = mount("a\u0000q", [ext2])
    const p2: any = v2.plugin(pluginOf(ext2))
    out.scRebuilt = {regexp: String(p2.decorator.regexp), deco: decoOf(v2, ext2)}
    v2.destroy()
    out.scConflict = cap(() => EditorState.create({extensions: [highlightSpecialChars({specialChars: /a/g}), highlightSpecialChars({specialChars: /b/g})]}).doc.length)
    const same = /a/g
    out.scSameRegexpTwice = cap(() => EditorState.create({extensions: [highlightSpecialChars({specialChars: same}), highlightSpecialChars({specialChars: same})]}).doc.length)
    out.scRenderConflict = cap(() => EditorState.create({extensions: [highlightSpecialChars({render: () => null as any}), highlightSpecialChars({render: () => null as any})]}).doc.length)
    out.scInvalidU = cap(() => { const s = EditorState.create({extensions: [highlightSpecialChars({specialChars: /\-/g, addSpecialChars: /q/})]}); return s.doc.length })
  }
  // reconfiguring: the cache of decorations per code is kept across a new config
  {
    const comp = new Compartment
    const r1 = () => document.createElement("i"), r2 = () => document.createElement("u")
    const v = mount("\u0000", [comp.of(highlightSpecialChars({render: r1}))])
    const p: any = v.plugin(pluginOf(highlightSpecialChars()))
    let w1: any; for (let c = p.decorations.iter(); c.value; c.next()) w1 = c.value
    v.dispatch({effects: comp.reconfigure(highlightSpecialChars({render: r2}))})
    let w2: any; for (let c = p.decorations.iter(); c.value; c.next()) w2 = c.value
    v.dispatch({changes: {from: 1, insert: "\u0001"}})
    let w3: any[] = []; for (let c = p.decorations.iter(); c.value; c.next()) w3.push(c.value)
    out.scReconfigure = {sameDecoAfterReconfig: w1 === w2, oldRenderKept: w2.widget.options.render === r1, newCodeRender: w3[1].widget.options.render === r2,
      domAfter: w2.widget.toDOM(v).nodeName}
    v.destroy()
  }
  // --- highlightWhitespace / highlightTrailingWhitespace
  {
    const ws = highlightWhitespace(), tr = highlightTrailingWhitespace()
    out.wsShared = {ws: ws === highlightWhitespace(), tr: tr === highlightTrailingWhitespace()}
    const doc = "a  b\tc \n\t \n\n  x \n y  \n z﻿\n　"
    const v = mount(doc, [ws, tr])
    out.ws = decoOf(v, ws)
    out.tr = decoOf(v, tr)
    v.dispatch({changes: {from: 2, insert: " "}})
    out.wsUpdate = decoOf(v, ws).slice(0, 5)
    v.dispatch({changes: {from: 7, insert: "x"}})
    out.trUpdate = decoOf(v, tr).slice(0, 3)
    v.destroy()
    const v2 = mount("a \r\nb\t\r\n", [tr, ws])
    out.trCrlf = {tr: decoOf(v2, tr), ws: decoOf(v2, ws)}
    v2.destroy()
  }
  // --- highlightActiveLine
  {
    const al = highlightActiveLine()
    const multi = EditorState.allowMultipleSelections.of(true)
    const v = mount("one\ntwo\nthree\nfour", [al, multi])
    out.alInit = decoOf(v, al)
    v.dispatch({selection: EditorSelection.create([EditorSelection.cursor(1), EditorSelection.range(2, 3), EditorSelection.cursor(9), EditorSelection.range(14, 5)])})
    out.alMulti = {sel: v.state.selection.ranges.map(r => [r.anchor, r.head]), deco: decoOf(v, al)}
    // a replaced range joining lines 1 to 3: the block of a head in line 3 starts at 0
    const comp = new Compartment
    v.dispatch({effects: StateEffect.appendConfig.of(comp.of([]))})
    v.dispatch({effects: comp.reconfigure(EditorView.decorations.of(Decoration.set(Decoration.replace({}).range(2, 10))))})
    out.alAfterFoldNoSel = decoOf(v, al)
    v.dispatch({selection: {anchor: 12}})
    out.alFolded = {block: v.lineBlockAt(12).from, deco: decoOf(v, al)}
    v.dispatch({changes: {from: 0, insert: "x"}})
    out.alDocChanged = decoOf(v, al)
    v.destroy()
    const v2 = mount("", [al])
    out.alEmpty = decoOf(v2, al)
    v2.destroy()
    const v3 = mount("a\n\u{1D400}b\r\nc", [al])
    v3.dispatch({selection: {anchor: 6}})
    out.alText = {length: v3.state.doc.length, deco: decoOf(v3, al)}
    v3.destroy()
  }
  // --- placeholder
  {
    const ph = placeholder("Type here")
    out.phShape = {isArray: Array.isArray(ph), shared: pluginOf(ph) === pluginOf(placeholder("Type here"))}
    const v = mount("", [ph])
    const p: any = v.plugin(pluginOf(ph))
    const set0 = p.decorations
    out.phEmpty = {deco: list(set0), aria: v.contentDOM.getAttribute("aria-placeholder"), widgetEq: (() => { let w: any; for (let c = set0.iter(); c.value; c.next()) w = c.value.widget; return {eq: w.eq(w), ignoreEvent: w.ignoreEvent(), estimatedHeight: w.estimatedHeight} })()}
    let dom: any; for (let c = set0.iter(); c.value; c.next()) dom = c.value.widget.toDOM(v)
    out.phDom = {tag: dom.nodeName, cls: dom.className, pe: dom.style.pointerEvents, hidden: dom.getAttribute("aria-hidden"), child: dom.firstChild.nodeName, text: dom.textContent}
    const lineStyle = window.getComputedStyle(v.contentDOM.querySelector(".cm-line")!)
    out.phCoords = {coordsAtPos0: v.coordsAtPos(0), lineHeight: lineStyle.lineHeight, parsed: parseInt(lineStyle.lineHeight), dir: lineStyle.direction}
    v.dispatch({changes: {from: 0, insert: "a"}})
    out.phTyped = {deco: list(p.decorations), none: p.decorations === Decoration.none}
    v.dispatch({changes: {from: 0, to: 1}})
    out.phBack = {sameSet: p.decorations === set0}
    v.destroy()
    // empty string: no widget, the attribute still set
    const ph2 = placeholder("")
    const v2 = mount("", [ph2])
    out.phEmptyString = {isArray: Array.isArray(ph2), deco: decoOf(v2, ph2), aria: v2.contentDOM.getAttribute("aria-placeholder")}
    v2.destroy()
    // an element: cloned per draw; a function: called per draw
    const el = document.createElement("em"); el.textContent = "hint"
    let n = 0
    const ph3 = placeholder(el), ph4 = placeholder(() => { n++; const s = document.createElement("strong"); s.textContent = "fn"; return s })
    const v3 = mount("", [ph3, ph4])
    const ws3: any[] = []
    for (const x of [ph3, ph4]) { const pp: any = v3.plugin(pluginOf(x)); for (let c = pp.decorations.iter(); c.value; c.next()) ws3.push(c.value.widget) }
    const a = ws3[0].toDOM(v3), b = ws3[0].toDOM(v3)
    ws3[1].toDOM(v3)
    out.phContent = {isArray3: Array.isArray(ph3), aria: v3.contentDOM.getAttribute("aria-placeholder"), clone: a.firstChild !== el && a.firstChild !== b.firstChild, cloneTag: a.firstChild.nodeName,
      fnCalls: n, drawnCount: v3.contentDOM.querySelectorAll(".cm-placeholder").length}
    v3.destroy()
    // a tall content: coordsAt cuts the rectangle to one line height
    const tallEl = document.createElement("div"); tallEl.style.height = "100px"; tallEl.style.display = "inline-block"; tallEl.textContent = "big"
    const v4 = mount("", [placeholder(tallEl)])
    const ph4dom = v4.contentDOM.querySelector(".cm-placeholder")!
    const r = (ph4dom.firstChild as HTMLElement).getBoundingClientRect()
    out.phTall = {coords: v4.coordsAtPos(0), contentRect: {top: r.top, bottom: r.bottom, left: r.left, right: r.right}}
    v4.destroy()
    const v5 = mount("", [placeholder(document.createElement("span")), EditorView.contentAttributes.of({dir: "rtl"})])
    out.phNoRect = {coords: v5.coordsAtPos(0)}
    v5.destroy()
  }
  return out
}
