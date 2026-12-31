// The page side of gen.ts: the interpreter of a chunk named `reentry` that no order.json lists (gen.ts opens the browser
// with REPLAY_ORACLE naming docs/parity/ferrum-view/oracle, so that this file is the chunk's interp.ts).
// Every function an application gives (`KINDS`) does its usual work and, when `arm` has asked for it, calls one member
// of the view (`MEMBERS`) or throws, once. Ops, with the result in brackets:
//   mount {kind, sink}      [undefined] an editor in the slot #editor with the document and the selection of gen.ts, the
//                           kind's extension in a compartment when it is `mounted`, an exception sink when `sink`
//   arm {member}            [undefined] the next call of the kind's function calls this member; "throw": it throws
//   do {act, ...}           [undefined] one act of `ACTS`: what the program does as the application. What it throws goes
//                           to the record as received by the caller
//   frame {ms}              [undefined] clock.advance; what a frame or a timer callback throws goes to the page, as in a
//                           browser (the runner's clock would hand it to its own caller)
//   answer {}               [{result, receivers, measured}: what the armed call gave ({ok} or {error}), or
//                           {js_undefined} when the function has not run; who received an error, in order; the measure
//                           requests of the call that ran]
//   snapshot {}             [{doc, selection, drawn}: the document, the ranges [anchor, head] and the main index, and the
//                           text of each drawn line, a widget's own text in it; drawn is null once the editor has left
//                           the page]
import {EditorState, EditorSelection, Compartment, StateEffect, RangeSet, StateField} from "@codemirror/state"
import {EditorView, ViewPlugin, Decoration, WidgetType, BlockWrapper, GutterMarker, MatchDecorator, keymap, layer, gutter, lineNumbers,
  lineNumberWidgetMarker, gutterWidgetClass, showTooltip, tooltips, hoverTooltip, activateHover, showPanel, showDialog, highlightSpecialChars, placeholder,
  rectangularSelection} from "@codemirror/view"
import {Language} from "@harness/program"
import {browserOps} from "@harness/page"

export const DOC = "one two\nthree four\nfive six\nseven"
export const lang = browserOps(new Language("reentry", ["kind", "member", "engine"]))

let V: EditorView, kind: Kind, armed: string | null = null, result: any = undefined, late: any = null
const comp = new Compartment(), receivers: any[] = [], measured: string[] = []
const failure = (e: any) => ({name: e?.name ?? "Error", message: String(e?.message ?? e)})
const receive = (by: string, e: any, more: any = {}) => { receivers.push({by, ...more, ...failure(e)}) }

/** Called first (or last) by the kind's function. */
function hit(): void {
  if (armed == null) return
  const member = armed
  armed = null
  if (member == "throw") { result = {ok: "threw"}; throw new Error("thrown by the application") }
  try { result = {ok: describe(MEMBERS[member].call(V))} } catch (e) { result = {error: failure(e)} }
}

const range = (r: any) => ({anchor: r.anchor, head: r.head})
function describe(v: any): any {
  if (v == null || typeof v != "object") return v
  if (Array.isArray(v)) return v.map(describe)
  if (v instanceof EditorState) return {state: {doc: v.doc.toString(), selection: v.selection.ranges.map(range)}}
  if (v instanceof EditorView) return {view: {doc: v.state.doc.toString(), selection: v.state.selection.ranges.map(range)}}
  if (v instanceof StateEffect) { const t = (v as any).value; return {effect: {range: range(t.range), y: t.y, x: t.x, yMargin: t.yMargin, xMargin: t.xMargin, isSnapshot: t.isSnapshot}} }
  if ("anchor" in v && "head" in v) return range(v)
  if ("top" in v && "height" in v && "from" in v) return {from: v.from, to: v.to, top: v.top, height: v.height, type: describe(v.type)}
  if ("left" in v && "right" in v) return {left: v.left, right: v.right, top: v.top, bottom: v.bottom}
  if ("level" in v) return {from: v.from, to: v.to, level: v.level}
  return Object.fromEntries(Object.keys(v).map(k => [k, describe(v[k])]))
}

// ---- the members, with arguments valid at rest (gen.ts writes `args` as data)
const cursor = (pos: number) => EditorSelection.cursor(at(pos))
/** A position of the arguments: 0 for a kind whose function runs on an empty document. */
const at = (pos: number) => kind.empty ? 0 : pos
const get = (name: string) => ({args: null, call: (v: any) => v[name]})
const KEY = {}
export const MEMBERS: Record<string, {args: any, calls?: any[], call: (v: EditorView) => any}> = {
  "constructor": {args: [{doc: "another", selection: {anchor: 2}}], call: () => new EditorView({doc: "another", selection: {anchor: 2}})},
  "dispatch": {args: [{changes: {from: 0, insert: "X"}}], call: v => v.dispatch({changes: {from: 0, insert: "X"}})},
  "update": {args: [[{changes: {from: 0, insert: "X"}}]], call: v => v.update([v.state.update({changes: {from: 0, insert: "X"}})])},
  "setState": {args: [{state: {doc: "set\nstate", selection: {anchor: 1}, extensions: ["sink"]}}], call: v => v.setState(EditorState.create({doc: "set\nstate", selection: {anchor: 1}, extensions: sinkExt}))},
  "requestMeasure": {args: [], call: v => v.requestMeasure()},
  "requestMeasure config MeasureRequest.read": {args: [{read: "read"}], call: v => v.requestMeasure({read: () => { measured.push("read") }})},
  "requestMeasure config MeasureRequest.write": {args: [{read: "read", write: "write"}], call: v => v.requestMeasure({read: () => { measured.push("read"); return 7 }, write: x => { measured.push("write " + x) }})},
  "requestMeasure config MeasureRequest.key": {args: null, calls: [[{read: "first read", key: "k"}], [{read: "second read", key: "k"}]],
    call: v => { v.requestMeasure({key: KEY, read: () => { measured.push("first read") }}); v.requestMeasure({key: KEY, read: () => { measured.push("second read") }}) }},
  "plugin": {args: [{plugin: "probe"}], call: v => v.plugin(probe)},
  "elementAtHeight": {args: [30], call: v => v.elementAtHeight(30)},
  "lineBlockAtHeight": {args: [30], call: v => v.lineBlockAtHeight(30)},
  "lineBlockAt": {args: [3], call: v => v.lineBlockAt(at(3))},
  "moveByChar": {args: [{cursor: 2}, true], call: v => v.moveByChar(cursor(2), true)},
  "moveByGroup": {args: [{cursor: 2}, true], call: v => v.moveByGroup(cursor(2), true)},
  "visualLineSide": {args: [{line: 1}, true], call: v => v.visualLineSide(v.state.doc.line(1), true)},
  "moveToLineBoundary": {args: [{cursor: 2}, true], call: v => v.moveToLineBoundary(cursor(2), true)},
  "moveVertically": {args: [{cursor: 2}, true], call: v => v.moveVertically(cursor(2), true)},
  "posAtCoords": {args: [{x: 30, y: 15}], call: v => v.posAtCoords({x: 30, y: 15})},
  "posAndSideAtCoords": {args: [{x: 30, y: 15}], call: v => v.posAndSideAtCoords({x: 30, y: 15})},
  "coordsAtPos": {args: [2], call: v => v.coordsAtPos(at(2))},
  "coordsForChar": {args: [2], call: v => v.coordsForChar(at(2))},
  "textDirectionAt": {args: [2], call: v => v.textDirectionAt(at(2))},
  "bidiSpans": {args: [{line: 1}], call: v => v.bidiSpans(v.state.doc.line(1))},
  "focus": {args: [], call: v => v.focus()},
  "destroy": {args: [], call: v => v.destroy()},
  "scrollSnapshot": {args: [], call: v => v.scrollSnapshot()},
  "setTabFocusMode": {args: [true], call: v => v.setTabFocusMode(true)},
}
for (const g of ["state", "viewport", "visibleRanges", "inView", "composing", "compositionStarted", "themeClasses", "documentTop", "documentPadding", "scaleX", "scaleY",
  "viewportLineBlocks", "contentHeight", "defaultCharacterWidth", "defaultLineHeight", "textDirection", "lineWrapping", "hasFocus"]) MEMBERS[g] = get(g)

// ---- the kinds
const elt = (name: string, text: string, cls = "") => { const e = document.createElement(name); e.textContent = text; if (cls) e.className = cls; return e }
let made = 0
/** A widget whose method `on` calls the view; two of them are never equal, and each can take the other's element. */
class W extends WidgetType {
  id = made++
  constructor(readonly on: string, readonly block = false) { super() }
  toDOM() { if (this.on == "toDOM") hit(); return elt(this.block ? "div" : "span", "[w]", "w") }
  eq(other: W) { if (this.on == "eq") hit(); return this.id == other.id }
  updateDOM() { if (this.on == "updateDOM") hit(); return true }
  get estimatedHeight() { if (this.on == "estimatedHeight") hit(); return this.block ? 22 : -1 }
  get lineBreaks() { if (this.on == "lineBreaks") hit(); return 0 }
  ignoreEvent() { if (this.on == "ignoreEvent") hit(); return true }
  coordsAt(dom: HTMLElement) { if (this.on == "coordsAt") hit(); return null }
  destroy() { if (this.on == "destroy") hit() }
}
class M extends GutterMarker {
  id = made++
  constructor(readonly on = "") { super() }
  eq(other: M) { if (this.on == "eq") hit(); return this.id == other.id }
  toDOM() { if (this.on == "toDOM") hit(); return elt("span", "m") }
  destroy() { if (this.on == "destroy") hit() }
}
const mark = Decoration.mark({class: "k"}), marks = () => Decoration.set(mark.range(0, 3))
/** Decorations of a state field, which keep their place through changes. */
const field = (set: () => any) => StateField.define<any>({create: set, update: (s, tr) => s.map(tr.changes), provide: f => EditorView.decorations.from(f)})
const widgetAt = (on: string, block = false) => () => field(() => Decoration.set(Decoration.widget({widget: new W(on, block), side: 1, block}).range(block ? 7 : 3)))
const plugin = (value: any, spec: any = {}) => () => ViewPlugin.define(() => value, spec)
const handlers = {keydown: () => { hit(); return false }}
const tooltip = (view: any, more: any = {}) => () => showTooltip.of({pos: 2, create: () => ({dom: elt("div", "tip"), ...view}), ...more})
const panel = (value: any) => () => showPanel.of(() => ({dom: elt("div", "panel"), top: true, ...value}))
const lay = (config: any) => () => layer({above: true, class: "l", update: () => true, markers: () => [new LM("")], ...config})
class LM {
  constructor(readonly on: string) {}
  eq() { if (this.on == "eq") hit(); return false }
  draw() { if (this.on == "draw") hit(); return elt("i", "") }
  update() { if (this.on == "update") hit(); return true }
}
const style = (on: string) => () => EditorView.mouseSelectionStyle.of(() => ({
  get() { if (on == "get") hit(); return EditorSelection.single(1) }, update() { if (on == "update") hit(); return false }}))
const matches = (config: any) => () => {
  const m = new MatchDecorator({regexp: /one/g, ...config} as any)
  return ViewPlugin.define(view => ({deco: m.createDeco(view), update(u: any) { this.deco = m.updateDeco(u, this.deco) }}) as any, {decorations: (v: any) => v.deco})
}
const hover = (options: any, source = false) => () => hoverTooltip(() => { if (source) hit(); return {pos: 0, end: 3, create: () => ({dom: elt("div", "tip")})} }, {hoverTime: 300, ...options})

type Step = {op: string, [k: string]: any}
export type Kind = {design: string, mounted: boolean, before?: Step[], trigger: Step[], last?: true, empty?: true, ext?: () => any, config?: () => any}
const act = (a: string, more: any = {}): Step => ({op: "do", act: a, ...more}), frame = (ms: number): Step => ({op: "frame", ms})
const CHANGE = [act("change")], FRAMED = [act("change"), frame(16)], ADD = [act("configure")], ADDED = [act("configure"), frame(16)], REMOVE = [act("remove")]
const FOCUS = [act("focus"), frame(100)], F9 = (modifiers = 0): Step => ({op: "input.key", key: "F9", code: "F9", keyCode: 120, modifiers})
const mouse = (type: string, x: number, y: number, more: any = {}): Step => ({op: "input.mouse", type, x, y, ...more})
const PRESS = [mouse("mousePressed", 30, 15)], CLICK = [...PRESS, mouse("mouseReleased", 30, 15)], HOVER = [mouse("mouseMoved", 18, 15, {button: "none"}), frame(400)]
const on = (ext: () => any, trigger: Step[], design: string, before?: Step[]): Kind => ({design, mounted: true, ext, trigger, ...(before ? {before} : {})})
const add = (ext: () => any, trigger: Step[], design: string): Kind => ({design, mounted: false, ext, trigger})

export const KINDS: Record<string, Kind> = {
  "ViewPlugin^define create": add(() => ViewPlugin.define(() => { hit(); return {} }), ADD, "9.3"),
  "PluginValue.update": on(plugin({update: hit}), CHANGE, "9.3"),
  "PluginValue.docViewUpdate": on(plugin({docViewUpdate: hit}), CHANGE, "9.3"),
  "PluginValue.destroy": on(plugin({destroy: hit}), REMOVE, "9.3"),
  "PluginSpec.eventHandlers": on(plugin({}, {eventHandlers: handlers}), [F9()], "9.3", FOCUS),
  "PluginSpec.eventObservers": on(plugin({}, {eventObservers: {keydown: hit}}), [F9()], "9.3", FOCUS),
  "PluginSpec.provide": add(() => ViewPlugin.define(() => ({}), {provide: () => { hit(); return [] }}), ADD, "9.3"),
  "PluginSpec.decorations": on(plugin({}, {decorations: () => { hit(); return marks() }}), CHANGE, "9.3"),
  "EditorView^domEventHandlers": on(() => EditorView.domEventHandlers(handlers), [F9()], "9.4", FOCUS),
  "EditorView^domEventObservers": on(() => EditorView.domEventObservers({keydown: hit}), [F9()], "9.4", FOCUS),
  "EditorView^inputHandler": on(() => EditorView.inputHandler.of(() => { hit(); return false }), [{op: "input.text", text: "z"}], "9.4", FOCUS),
  "EditorView^clipboardInputFilter": on(() => EditorView.clipboardInputFilter.of(t => { hit(); return t }), [act("paste")], "9.4", FOCUS),
  "EditorView^clipboardOutputFilter": on(() => EditorView.clipboardOutputFilter.of(t => { hit(); return t }), [act("copy")], "9.4", [...FOCUS, act("select")]),
  "EditorView^scrollHandler": on(() => EditorView.scrollHandler.of(() => { hit(); return false }), [act("scroll"), frame(16)], "9.4"),
  "EditorView^focusChangeEffect": on(() => EditorView.focusChangeEffect.of(() => { hit(); return null }), [act("focus"), frame(32)], "9.4"),
  "EditorView^focusChangeEffect, asked by an update": on(() => EditorView.focusChangeEffect.of(() => { hit(); return null }), [act("focus"), act("change")], "9.4"),
  "EditorView^exceptionSink": on(() => [EditorView.exceptionSink.of(e => { receive("the sink", e); hit() }), EditorView.updateListener.of(() => { if (armed != null) throw new Error("reported to the sink") })], CHANGE, "9.4"),
  "EditorView^updateListener": on(() => EditorView.updateListener.of(hit), CHANGE, "9.4"),
  "EditorView^mouseSelectionStyle": on(() => EditorView.mouseSelectionStyle.of(() => { hit(); return null }), CLICK, "9.3"),
  "MouseSelectionStyle.get": on(style("get"), CLICK, "9.3"),
  "MouseSelectionStyle.update": on(style("update"), [...PRESS, act("change"), mouse("mouseReleased", 30, 15)], "9.3"),
  "EditorView^dragMovesSelection": on(() => EditorView.dragMovesSelection.of(() => { hit(); return true }), [act("drop")], "9.4", [...FOCUS, act("select"), act("dragStart")]),
  "EditorView^clickAddsSelectionRange": on(() => [EditorState.allowMultipleSelections.of(true), EditorView.clickAddsSelectionRange.of(() => { hit(); return false })], CLICK, "9.4"),
  "EditorView^decorations": on(() => EditorView.decorations.of(() => { hit(); return marks() }), CHANGE, "9.4"),
  "EditorView^outerDecorations": on(() => EditorView.outerDecorations.of(() => { hit(); return marks() }), CHANGE, "9.4"),
  "EditorView^atomicRanges": on(() => EditorView.atomicRanges.of(() => { hit(); return marks() }), [act("moveByChar")], "9.4"),
  "EditorView^bidiIsolatedRanges": on(() => EditorView.bidiIsolatedRanges.of(() => { hit(); return Decoration.none }), [act("bidiSpans")], "9.4", CHANGE),
  "EditorView^blockWrappers": on(() => EditorView.blockWrappers.of(() => { hit(); return BlockWrapper.set(BlockWrapper.create({tagName: "div"}).range(0, 7)) }), CHANGE, "9.4"),
  "EditorView^scrollMargins": on(() => EditorView.scrollMargins.of(() => { hit(); return null }), [act("scroll"), frame(16)], "9.4"),
  "EditorView^contentAttributes": on(() => EditorView.contentAttributes.of(() => { hit(); return {"data-c": "1"} }), CHANGE, "9.4"),
  "EditorView^editorAttributes": on(() => EditorView.editorAttributes.of(() => { hit(); return {"data-e": "1"} }), CHANGE, "9.4"),
  "EditorViewConfig.dispatchTransactions": {design: "9.4", mounted: true, last: true, trigger: CHANGE, config: () => ({dispatchTransactions: (trs: any, view: EditorView) => { view.update(trs); hit() }})},
  "EditorViewConfig.dispatch": {design: "9.4", mounted: true, last: true, trigger: CHANGE, config: () => ({dispatch: (tr: any, view: EditorView) => { view.update([tr]); hit() }})},
  "KeyBinding.run": on(() => keymap.of([{key: "F9", run: () => { hit(); return true }}]), [F9()], "9.7", FOCUS),
  "KeyBinding.shift": on(() => keymap.of([{key: "F9", shift: () => { hit(); return true }}]), [F9(8)], "9.7", FOCUS),
  "KeyBinding.any": on(() => keymap.of([{any: () => { hit(); return false }}]), [F9()], "9.7", FOCUS),
  "requestMeasure config MeasureRequest.read": {design: "9.4", mounted: true, trigger: [act("measureRead"), frame(16)]},
  "requestMeasure config MeasureRequest.write": {design: "9.4", mounted: true, trigger: [act("measureWrite"), frame(16)]},
  "WidgetType.toDOM": add(widgetAt("toDOM"), ADD, "9.3"),
  "WidgetType.eq": on(widgetAt("eq"), ADD, "9.3"),
  "WidgetType.updateDOM": on(widgetAt("updateDOM"), ADD, "9.3"),
  "WidgetType.estimatedHeight": add(widgetAt("estimatedHeight", true), ADD, "9.3"),
  "WidgetType.lineBreaks": add(widgetAt("lineBreaks", true), ADD, "9.3"),
  "WidgetType.ignoreEvent": on(widgetAt("ignoreEvent"), [mouse("mousePressed", 42, 15), mouse("mouseReleased", 42, 15)], "9.3"),
  "WidgetType.coordsAt": on(() => field(() => Decoration.set(Decoration.replace({widget: new W("coordsAt")}).range(3, 5))), [act("coordsAtPos")], "9.3"),
  "WidgetType.destroy": on(widgetAt("destroy"), REMOVE, "9.3"),
  "MatchDecorator.constructor config decorate": on(matches({decorate: (put: any, from: number, to: number) => { hit(); put(from, to, mark) }}), CHANGE, "9.4"),
  "MatchDecorator.constructor config decoration": on(matches({decoration: () => { hit(); return mark }}), CHANGE, "9.4"),
  "SpecialCharConfig.render": on(() => highlightSpecialChars({render: (code: number) => { hit(); return elt("span", "<" + code + ">") }}), [act("special")], "9.4"),
  "placeholder content": {...on(() => placeholder(() => { hit(); return elt("span", "empty") }), [act("clear")], "9.4"), empty: true},
  "rectangularSelection config eventFilter": on(() => rectangularSelection({eventFilter: () => { hit(); return false }}), CLICK, "9.4"),
  "LayerConfig.update": on(lay({update: () => { hit(); return true }}), CHANGE, "9.4"),
  "LayerConfig.markers": on(lay({markers: () => { hit(); return [new LM("")] }}), FRAMED, "9.4"),
  "LayerConfig.mount": add(lay({mount: hit}), ADD, "9.4"),
  "LayerConfig.destroy": on(lay({destroy: hit}), REMOVE, "9.4"),
  "LayerMarker.eq": on(lay({markers: () => [new LM("eq")]}), FRAMED, "9.3"),
  "LayerMarker.draw": add(lay({markers: () => [new LM("draw")]}), ADDED, "9.3"),
  "LayerMarker.update": on(lay({markers: () => [new LM("update")]}), FRAMED, "9.3"),
  "Tooltip.create": add(() => showTooltip.of({pos: 2, create: () => { hit(); return {dom: elt("div", "tip")} }}), ADD, "9.4"),
  "TooltipView.mount": add(tooltip({mount: hit}), ADD, "9.3"),
  "TooltipView.update": on(tooltip({update: hit}), CHANGE, "9.3"),
  "TooltipView.destroy": on(tooltip({destroy: hit}), REMOVE, "9.3"),
  "TooltipView.positioned": on(tooltip({positioned: hit}), FRAMED, "9.3"),
  "TooltipView.getCoords": on(tooltip({getCoords: () => { hit(); return {left: 20, right: 20, top: 30, bottom: 48} }}), FRAMED, "9.3"),
  "tooltips config tooltipSpace": on(() => [tooltip({})(), tooltips({tooltipSpace: () => { hit(); return {left: 0, right: 800, top: 0, bottom: 600} }})], FRAMED, "9.4"),
  "HoverTooltipSource": on(hover({}, true), HOVER, "9.4"),
  "HoverTooltipSource, asynchronous": on(() => hoverTooltip(async () => { await null; hit(); return {pos: 0, end: 3, create: () => ({dom: elt("div", "tip")})} }, {hoverTime: 300}), HOVER, "9.4"),
  "activateHover config until": on(hover({}), CHANGE, "9.4", [act("activateHover")]),
  "hoverTooltip config hideOn": on(hover({hideOn: () => { hit(); return false }}), CHANGE, "9.4", HOVER),
  "PanelConstructor": add(() => showPanel.of(() => { hit(); return {dom: elt("div", "panel"), top: true} }), ADD, "9.4"),
  "Panel.mount": add(panel({mount: hit}), ADD, "9.3"),
  "Panel.update": on(panel({update: hit}), CHANGE, "9.3"),
  "Panel.destroy": on(panel({destroy: hit}), REMOVE, "9.3"),
  "DialogConfig.content": {design: "9.4", mounted: true, trigger: [act("dialogContent")]},
  "showDialog result": {design: "9.4", mounted: true, before: [act("dialog"), frame(16)], trigger: [act("closeDialog")]},
  "GutterConfig.markers": on(() => gutter({class: "g", markers: () => { hit(); return RangeSet.empty }}), CHANGE, "9.4"),
  "GutterConfig.lineMarker": on(() => gutter({class: "g", lineMarker: () => { hit(); return new M() }}), CHANGE, "9.4"),
  "GutterConfig.widgetMarker": on(() => [widgetAt("", true)(), gutter({class: "g", widgetMarker: () => { hit(); return null }})], CHANGE, "9.4"),
  "GutterConfig.lineMarkerChange": on(() => gutter({class: "g", lineMarkerChange: () => { hit(); return false }}), CHANGE, "9.4"),
  "GutterConfig.initialSpacer": add(() => gutter({class: "g", initialSpacer: () => { hit(); return new M() }}), ADD, "9.4"),
  "GutterConfig.updateSpacer": on(() => gutter({class: "g", initialSpacer: () => new M(), updateSpacer: s => { hit(); return s }}), CHANGE, "9.4"),
  "GutterConfig.domEventHandlers": on(() => gutter({class: "g", lineMarker: () => new M(), domEventHandlers: {mousedown: () => { hit(); return true }}}), [mouse("mousePressed", 5, 15), mouse("mouseReleased", 5, 15)], "9.7"),
  "LineNumberConfig.formatNumber": on(() => lineNumbers({formatNumber: n => { hit(); return String(n) }}), [act("newLine")], "9.4"),
  "LineNumberConfig.domEventHandlers": on(() => lineNumbers({domEventHandlers: {mousedown: () => { hit(); return true }}}), [mouse("mousePressed", 10, 15), mouse("mouseReleased", 10, 15)], "9.7"),
  "lineNumberWidgetMarker": on(() => [widgetAt("", true)(), lineNumbers(), lineNumberWidgetMarker.of(() => { hit(); return null })], CHANGE, "9.4"),
  "gutterWidgetClass": on(() => [widgetAt("", true)(), gutter({class: "g"}), gutterWidgetClass.of(() => { hit(); return null })], CHANGE, "9.4"),
  "GutterMarker.eq": on(() => gutter({class: "g", lineMarker: () => new M("eq")}), CHANGE, "9.3"),
  "GutterMarker.toDOM": add(() => gutter({class: "g", lineMarker: () => new M("toDOM")}), ADD, "9.3"),
  "GutterMarker.destroy": on(() => gutter({class: "g", lineMarker: () => new M("destroy")}), REMOVE, "9.3"),
  "addEventListener on an element": on(() => showPanel.of(() => { const dom = elt("div", "panel"); dom.addEventListener("click", hit); return {dom, top: true} }), [mouse("mousePressed", 10, 8), mouse("mouseReleased", 10, 8)], "9.4"),
}

const clip = (type: string, text: string) => {
  const data = new DataTransfer()
  if (text) data.setData("text/plain", text)
  V.contentDOM.dispatchEvent(new ClipboardEvent(type, {clipboardData: data, bubbles: true, cancelable: true}))
}
let dragged: DataTransfer | null = null
const drag = (type: string, x: number, y: number) => {
  dragged = dragged ?? new DataTransfer()
  V.contentDOM.dispatchEvent(new DragEvent(type, {dataTransfer: dragged, clientX: x, clientY: y, bubbles: true, cancelable: true}))
}
/** What a program does, by name, each as data beside its code. "kind" stands for the kind's extension or function. */
export const ACTS: Record<string, [any, () => void]> = {
  change: [{call: "dispatch", args: [{changes: {from: 0, insert: "a"}}]}, () => V.dispatch({changes: {from: 0, insert: "a"}})],
  configure: [{call: "dispatch", args: [{effects: {reconfigure: "kind"}}]}, () => V.dispatch({effects: comp.reconfigure(kind.ext!())})],
  remove: [{call: "dispatch", args: [{effects: {reconfigure: null}}]}, () => V.dispatch({effects: comp.reconfigure([])})],
  select: [{call: "dispatch", args: [{selection: {anchor: 0, head: 7}}]}, () => V.dispatch({selection: {anchor: 0, head: 7}})],
  clear: [{call: "dispatch", args: [{changes: {from: 0, to: DOC.length}}]}, () => V.dispatch({changes: {from: 0, to: DOC.length}})],
  special: [{call: "dispatch", args: [{changes: {from: 0, insert: "\u0001"}}]}, () => V.dispatch({changes: {from: 0, insert: "\u0001"}})],
  newLine: [{call: "dispatch", args: [{changes: {from: 0, insert: "a\n"}}]}, () => V.dispatch({changes: {from: 0, insert: "a\n"}})],
  scroll: [{call: "dispatch", args: [{effects: {scrollIntoView: 20}}]}, () => V.dispatch({effects: EditorView.scrollIntoView(20)})],
  focus: [{call: "focus", args: []}, () => V.focus()],
  paste: [{event: "paste", text: "P"}, () => clip("paste", "P")],
  copy: [{event: "copy"}, () => clip("copy", "")],
  dragStart: [{event: "dragstart", x: 30, y: 15}, () => { drag("dragstart", 30, 15) }],
  drop: [{event: "drop", x: 30, y: 37, data: "dragstart"}, () => { drag("drop", 30, 37) }],
  moveByChar: [{call: "moveByChar", args: [{cursor: 1}, true]}, () => { V.moveByChar(EditorSelection.cursor(1), true) }],
  bidiSpans: [{call: "bidiSpans", args: [{line: 1}]}, () => { V.bidiSpans(V.state.doc.line(1)) }],
  coordsAtPos: [{call: "coordsAtPos", args: [4]}, () => { V.coordsAtPos(4) }],
  measureRead: [{call: "requestMeasure", args: [{read: "kind"}]}, () => V.requestMeasure({read: () => hit()})],
  measureWrite: [{call: "requestMeasure", args: [{read: 1, write: "kind"}]}, () => V.requestMeasure({read: () => 1, write: () => hit()})],
  activateHover: [{function: "activateHover", args: ["view", 1, 1, {until: "kind"}]}, () => activateHover(V, 1, 1, {until: () => { hit(); return false }})],
  dialogContent: [{function: "showDialog", args: ["view", {content: "kind"}]}, () => { showDialog(V, {content: () => { hit(); return elt("form", "dialog") }}) }],
  dialog: [{function: "showDialog", args: ["view", {label: "dialog"}], then: "kind"}, () => { late = showDialog(V, {label: "dialog"}); late.result.then(() => { hit() }) }],
  closeDialog: [{call: "dispatch", args: [{effects: {close: "dialog"}}]}, () => V.dispatch({effects: late.close})],
}

const probe = ViewPlugin.define(() => ({name: "probe"}))
const sinkExt = EditorView.exceptionSink.of(e => receive("the sink", e))
const o = lang.op.bind(lang)
o("mount", ["harness"], a => {
  // what a frame or a timer throws is the page's to report; window's own error events are the page's report of an event
  // listener's or a microtask's
  const page = (fn: any, from: string) => (...args: any[]) => { try { return fn(...args) } catch (e) { receive("the page", e, {from}) } }
  const raf = window.requestAnimationFrame, timeout = window.setTimeout
  window.requestAnimationFrame = fn => raf(page(fn, "a frame"))
  window.setTimeout = ((fn: any, ms: any, ...args: any[]) => timeout(page(fn, "a timer") as any, ms, ...args)) as any
  window.addEventListener("error", e => { receive("the page", e.error ?? e, {from: "an event or a microtask"}); e.preventDefault() })
  window.addEventListener("unhandledrejection", e => { receive("the page", e.reason, {from: "a promise"}); e.preventDefault() })
  const write = (name: string) => (...args: any[]) => { const e = args[args.length - 1]; receive("the console", e instanceof Error ? e : {name, message: String(e)}, args.length > 1 ? {context: String(args[0])} : {}) }
  console.error = write("console.error"); console.warn = write("console.warn")
  kind = KINDS[a.kind]
  if (!kind) throw new Error("no kind " + a.kind)
  V = new EditorView({doc: DOC, selection: {anchor: 2}, parent: document.getElementById("editor")!,
    extensions: [comp.of(kind.ext && kind.mounted ? kind.ext() : []), probe, a.sink ? sinkExt : []], ...(kind.config ? kind.config() : {})})
})
o("arm", ["harness"], a => { if (a.member != "throw" && !MEMBERS[a.member]) throw new Error("no member " + a.member); receivers.length = 0; armed = a.member })
o("do", ["harness"], a => { try { ACTS[a.act][1]() } catch (e) { receive("the caller", e) } })
o("frame", ["harness"], a => { (globalThis as any).__ferrumClock.advance(a.ms) })
o("answer", ["harness"], () => ({result, receivers: receivers.slice(), measured: measured.slice()}))
o("snapshot", ["harness"], () => ({doc: V.state.doc.toString(), selection: V.state.selection.ranges.map(r => [r.anchor, r.head]), main: V.state.selection.mainIndex,
  drawn: V.dom.isConnected ? Array.from(V.contentDOM.querySelectorAll(".cm-line"), e => e.textContent) : null}))
o("kinds", ["harness"], () => Object.keys(KINDS).map(k => { const {design, mounted, before, trigger, last, empty} = KINDS[k]; return {kind: k, design, mounted, before: before ?? [], trigger, calls: last ? "last" : "first", ...(empty ? {positions: 0} : {})} }))
o("members", ["harness"], () => Object.keys(MEMBERS).map(m => ({member: m, args: MEMBERS[m].args, ...(MEMBERS[m].calls ? {calls: MEMBERS[m].calls} : {})})))
o("acts", ["harness"], () => Object.keys(ACTS).map(a => ({act: a, does: ACTS[a][0]})))
