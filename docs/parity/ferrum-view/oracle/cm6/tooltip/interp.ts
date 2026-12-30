// Fixture interpreter for chunk `tooltip` (ferrum-view): tooltip.ts (the tooltip plugin and its view manager,
// showTooltip, tooltips, getTooltip, repositionTooltips, hoverTooltip with its field, HoverPlugin and host,
// activateHover, hasHoverTooltips, closeHoverTooltip(s)) and dom.ts clipMargins. Every fixture of
// docs/parity/ferrum-view/fixtures/tooltip.jsonl stores the `input` this module ran; `run(input)` returns the output
// written beside it. The chunk runs in the page of tools/cm6/browser.ts (oracle/cm6/order.json `engines`): the
// generators are the ones under docs/parity/ferrum-view/oracle/cm6/tooltip/ that oracle/cm6/order.json names, in its
// order (gen.ts first, gen-combo.ts last).
//
// An input is a program or a bare expression of the language of tools/cm6/program.ts (its header: steps, variables,
// `if`, `out`, the language's ops, kinds, ops between steps). The chunk has no setup keys: a program mounts its views
// with `view.mount` on the page's <div id="editor"> (600 by 400 at the top left of an 800 by 600 page,
// tools/cm6/browser.ts) and moves the runner's clock with `clock.advance` (a mounted view measures, and the tooltip
// plugin places its tooltips, only when the clock moves). The pointer moves only by the between op `input.mouse`
// (tools/cm6/page.ts: trusted events, x and y in CSS pixels of the page, which the program's input holds as data:
// the generator takes them from cm6's coordsAtPos in a run of its own, and each fixture's output repeats the
// rectangles it aimed at).
// Descriptive keys that no op reads: `engine` (the page's stamp, tools/cm6/browser.ts `stamp`), `case` (the case's
// name in the generator), `seed`, `note`.
//
// Arguments. An argument written `arg` is an <expr> (evaluated) or data (used as it is, read whole); every other
// argument is data, except those written `expr`, which are always expressions.
// Positions. (pos) marks an argument, result or recorded callback argument that is a document position in UTF-16 code
// units passing between the program and cm6; each has its row in docs/parity/ferrum-view/raw/positions.jsonl,
// which names the text it is measured on. Coordinates and sizes in CSS pixels, sides (-1, 1), times in milliseconds,
// counts and bidi directions are not positions.
// Rectangles are written {left, right, top, bottom} (CSS pixels of the page) or null.
//
// Ops of the chunk (result in brackets; kinds in braces).
// The language's browser ops (tools/cm6/page.ts, registered by browserOps): clock.advance {ms} {harness};
//   input.mouse (between) {harness}: the pointer; input.key, input.text, input.compose (between) {harness}: registered,
//   not used by this chunk's fixtures.
// Values the program builds {harness}
//   cell.make {value: arg}          [a new object {value}: a value the program changes later with cell.set, read by the
//                                   functions fn.coords and fn.space each time cm6 calls them]
//   cell.set {cell: expr, value: arg}   [cell.value = value; undefined]
//   log.take {of: expr}             [a copy of the array, which is then emptied]
//   clock.now {}                    [Date.now() minus the runner's epoch: the runner's clock in ms (100 after the first
//                                   clock.advance of 100)]
//   page.container {}               [a new <div> appended to document.body, for tooltips({parent})]
//   page.spacer {height}            [appends a <div> of that height in px to document.body (the page can then scroll);
//                                   undefined]
//   page.children {of: expr}        [the element's number of element children]
//   page.containerClass {of: expr}  [the className of the element's last element child (for tooltips({parent}): the
//                                   container cm6 appends, tooltip.ts:192-196), or null]
//   page.scroll {y}                 [window.scrollTo(0, y), then dispatches nothing more: the scroll event the browser
//                                   fires is delivered when the page's event loop turns (after a between op); undefined]
// Tooltip views and tooltips {api, callbacks}
//   create.box {name, log?: expr, counter?: expr, width?, height?, text?, methods?, offset?: arg, overlap?: arg,
//               resize?: arg, getCoords?: expr, inlineHeight?, arrowChild?}
//                                   [a `create` function. Each call (view) builds a TooltipView: its dom is a new <div>
//                                   whose attribute data-name is the view's name (name, or name + "#" + n with
//                                   counter.value incremented to n when a counter cell is given); with width and height,
//                                   one child <div> of that size in px; else, with text, its textContent; with
//                                   inlineHeight, style.height set on the dom itself; with arrowChild, a child
//                                   div.cm-tooltip-arrow. Each member of `methods` ("mount", "update", "destroy",
//                                   "positioned") is a method that appends to `log`: [name, "mount", whether view.dom
//                                   is in the document], [name, "update"], [name, "destroy"], [name, "positioned",
//                                   the space rectangle]. offset, overlap, resize and getCoords are set on the view only
//                                   when given (as data or evaluated)]
//   fn.coords {cell: expr, calls?: expr}   [a getCoords function: each call (pos) appends pos to `calls` and returns
//                                   cell.value at that moment; recorded through p.passed] calls: pos (pos)
//   fn.space {cell: expr, calls?: expr}    [a tooltipSpace function: each call appends 1 to `calls` and returns
//                                   cell.value]
//   tooltip.make {pos: arg, create: expr, end?: arg, options?}   [a Tooltip, a plain object {pos, end (when given),
//                                   create, ...options}; options is data: above, strictSide, arrow, clip with any value]
//                                   pos, end (pos)
// Extensions {api}
//   ext.showTooltip {tooltip: expr | null}   [showTooltip.of(tooltip)]
//   ext.tooltips {config?: arg}     [tooltips(config), or tooltips() when absent]
//   tooltipList.make {}             [a list source: {field, set}, a StateField of a tooltip array that a set effect
//                                   replaces, providing showTooltip through showTooltip.computeN([field], s =>
//                                   s.field(field)) (the shape of probe-page-place.ts, case manager)] {api, harness}
//   tooltipList.ext {of: expr}      [the list source's field, the extension]
//   tooltipList.effect {of: expr, tooltips: arg}   [the effect that sets the field's value to tooltips (an array whose
//                                   members are tooltips or null)]
//   ext.theme {spec, dark?}         [EditorView.theme(spec), or EditorView.theme(spec, {dark}) when dark is given]
//   compartment.make {}             [new Compartment]
//   compartment.of {comp: expr, ext: arg}   [comp.of(ext)]
//   effect.reconfigure {comp: expr, ext: arg}   [comp.reconfigure(ext)]
//   ext.contentAttributes {attrs}   [EditorView.contentAttributes.of(attrs)]
//   ext.exceptionSink {log: expr}   [EditorView.exceptionSink.of(e => log.push(String(e)))]
//   ext.updateLog {log: expr}       [EditorView.updateListener.of(u => log.push([u.transactions.length,
//                                   u.docChanged]))]: one entry per view update with transactions
//   ext.replaceWidget {from, to, text}   [EditorView.decorations.of(a set of one Decoration.replace with a widget
//                                   whose toDOM is a <span> holding text, over from..to)] from, to (pos)
//   ext.lineWrapping {}             [EditorView.lineWrapping]
//   ext.scrollMargins {margins}     [EditorView.scrollMargins.of(() => margins)] (margins in px, data)
// Hover tooltips {api, callbacks}
//   source.make {calls: expr, answer, range?, tips?, value?: expr}   [a hover source (view, pos, side): each call
//                                   appends [pos, side, the runner's clock in ms] to `calls`, then answers by `answer`:
//                                   "one": with range [from, to] and pos outside it, null; else a new Tooltip from
//                                   tips[0]; "many": a new array of a new Tooltip per member of tips; "value": the value
//                                   of `value`, evaluated once when the source is made (the same object at every
//                                   call); "deferred": a new thenable whose then(resolve, reject) stores both functions
//                                   on the source, for deferred.resolve and deferred.reject; "promise": a Promise
//                                   already resolved with a new Tooltip from tips[0]. A member of tips is data {pos?,
//                                   end?, create: expr, options?} (pos absent: the call's pos; options as in
//                                   tooltip.make)] calls[*][0], range, tips[*].pos, tips[*].end (pos)
//   deferred.resolve {source: expr, index, value: arg}   [calls the resolve function stored by the index-th then of
//                                   the source's thenables with value; undefined]
//   deferred.reject {source: expr, index, message}   [calls the stored reject function with new Error(message);
//                                   undefined]
//   fn.hideOn {calls: expr, pos?}   [a hideOn function (tr, tooltip): appends [tooltip.pos, tr.docChanged] to calls and
//                                   returns tr.docChanged && tooltip.pos == pos, or tr.docChanged when pos is absent
//                                   (lsp-client's, mirrors/cm6/lsp-client/src/hover.ts:15); recorded through p.passed] pos, calls[*][0] (pos)
//   ext.hoverTooltip {source: expr, options?, hideOn?: expr}   [hoverTooltip(source, {...options, hideOn}) (options
//                                   data: hideOnChange, hoverTime; hideOn passed only when given; with neither, the
//                                   second argument is left out)]
//   ext.list {of: [expr]}           [an array of the extensions]
//   activateHover {view: expr, pos: arg, side, tooltip?: arg, until?}   [activateHover(view, pos, side, options):
//                                   options.tooltip when given; options.until by `until`: "docChanged" tr =>
//                                   tr.docChanged, "selection" tr => !!tr.selection, "never" () => false; without
//                                   tooltip and until, options left out; undefined] pos (pos)
//   effect.closeHoverTooltips {}    [closeHoverTooltips]
//   effect.closeHoverTooltip {ext: expr}   [closeHoverTooltip(ext)]
//   effect.carrying {value: expr}   [StateEffect.define().of(value): an effect of a type of its own whose value is
//                                   the given value]
//   effect.appendConfig {ext: arg}  [StateEffect.appendConfig.of(ext)]
//   effect.scrollIntoView {pos}     [EditorView.scrollIntoView(pos)] pos (pos)
//   hover.field {ext: expr}         [ext.active, the hoverTooltip's state field]
//   hover.active {view: expr, ext: expr}   [[pos, end, or null when end is null or undefined] of each tooltip of
//                                   view.state.field(ext.active)] (pos, both)
//   hover.value {view: expr, ext: expr}   [view.state.field(ext.active), the array itself] {api, identity}
//   hover.protoNull {view: expr, ext: expr}   [for each tooltip of the field, Object.getPrototypeOf(t) === null]
//                                   {api, internal}
//   hasHoverTooltips {view: expr}   [hasHoverTooltips(view.state)]
//   hover.host {view: expr}         [the innerHTML of the editor's .cm-tooltip-hover element, or null]
// The tooltip plugin's DOM and state
//   getTooltip {view: expr, tooltip: expr}   [null when getTooltip(view, tooltip) is null, else the data-name of its
//                                   dom, or its className when it has none] {api}
//   repositionTooltips {view: expr} [repositionTooltips(view); undefined] {api}
//   tooltips.styles {view: expr, root?: expr}   [for each element child of the container (with root, the element given
//                                   to tooltips({parent}), its last element child, the div cm6 appends to it; else
//                                   view.dom) with
//                                   class cm-tooltip, in DOM order: {name: data-name or null, top, left, height,
//                                   position (its style values), cls: its classes joined by spaces, arrow: style.left
//                                   of its .cm-tooltip-arrow descendant or null, children: the class names of its
//                                   element children}] {api}
//   tooltips.setSize {view: expr, root?: expr, index, width, height}   [sets the size in px of the first child of the
//                                   index-th of those elements (a create.box node with width and height): the client
//                                   changes its own content; undefined] {harness}
//   tooltips.setTop {view: expr, root?: expr, index, top}   [sets the top style in px of the index-th of those
//                                   elements, as a script of the page could: moves the node without changing its size;
//                                   undefined] {harness}
//   tooltips.arrowRect {view: expr, root?: expr, index}   [the bounding rectangle of the .cm-tooltip-arrow element of
//                                   the index-th of those elements, or null] {api}
//   tooltips.rects {view: expr, root?: expr}   [the bounding rectangle of each of those elements] {api}
//   tooltipPlugin.state {view: expr}   [null without the tooltip plugin, else {tooltips: the plugin's tooltip count,
//                                   above: a copy of its sides, inView: its recorded inView, measureRequests: the
//                                   number of measure requests the view holds}] {internal}
//   tooltipPlugin.views {view: expr}   [a copy of the plugin's tooltip views list] {internal, identity}
//   hover.pending {view: expr, ext: expr}   [the HoverPlugin of ext: its pending request {pos} or null] {internal}
//                                   pos (pos)
//   hover.hostInfo {view: expr}     [the tooltip plugin's host tooltip and view: {pos, end, above, arrow, cls,
//                                   arrowChild: whether the host's dom has a .cm-tooltip-arrow child, offset, resize,
//                                   overlap, getCoords: the host view's getters} or null] {internal} pos, end (pos)
//   hover.hostProp {view: expr, name}   [the host view's getter `name` (offset, resize, overlap, getCoords), the value
//                                   itself] {internal, identity}
//   clipMargins {rect, margins}     [clipMargins(rect, margins) of dom.ts, not exported] {internal}
// Views {api}
//   view.mount {doc: arg, extensions: [arg]}   [new EditorView({doc, extensions, parent: <div id="editor">})]
//   view.destroy {view: expr}       [view.destroy(); undefined]
//   view.dispatch {view: expr, spec: arg}   [view.dispatch(spec); undefined] spec.changes: from, to (pos), the length
//                                   of each insert; spec.selection: anchor (pos)
//   view.docLength {view: expr}     [view.state.doc.length] (pos)
//   view.coordsAtPos {view: expr, pos: arg, side?}   [the rectangle of view.coordsAtPos(pos, side)] pos (pos)
//   view.coordsForChar {view: expr, pos}   [the rectangle of view.coordsForChar(pos)] pos (pos)
//   view.posAtCoords {view: expr, x, y, precise?}   [view.posAtCoords({x, y}, precise) (precise true when absent)]
//                                   result (pos)
//   view.bidiSpans {view: expr, line}   [{from: the line's start, spans: [from, to, dir] of view.bidiSpans(line)} for the
//                                   line of that number] from (pos); spans' from, to (pos, offsets in the line)
//   view.metrics {view: expr}       [{lineHeight: defaultLineHeight, charWidth: defaultCharacterWidth, direction:
//                                   textDirection, inView, scroll: the scroll element's rectangle, editor: view.dom's
//                                   rectangle}]
//   view.scrollTop {view: expr, top}   [view.scrollDOM.scrollTop = top; undefined]
// Ops of S4 (docs/parity/ferrum-view/oracle/cm6/tooltip/gen-s4.ts, the matcher's generator)
//   page.container {style?}         (above) with style, a CSS text set as the new <div>'s style.cssText {harness}
//   ext.replaceWidget {from, to, text, block?}   (above) with block true, Decoration.replace({widget, block: true}):
//                                   the widget is a block <div> holding text {api} from, to (pos)
//   page.removeGlobal {name}        [window[name] = undefined for the rest of the program (a browser without
//                                   ResizeObserver or IntersectionObserver: cm6 tests typeof == "function" when a
//                                   plugin is built, tooltip.ts:173, :179); undefined] {harness}
//   page.rootStyle {css}            [document.documentElement.style.cssText = css (the root's scrollbar-gutter, width
//                                   and margins that fixedRange reads, tooltip.ts:124-134); undefined] {harness}
//   page.scrollX {x}                [window.scrollTo(x, window.scrollY); undefined] {harness}
//   create.throwing {message}       [a `create` function whose every call throws new Error(message)] {api, callbacks}
//   tooltips.computed {view: expr, root?: expr, index, selector?, pseudo?, props}   [for the index-th tooltip node (as
//                                   tooltips.styles finds them), or its first descendant matching selector when given:
//                                   {prop: getComputedStyle(element, pseudo)[prop]} for each name of props, pseudo
//                                   "::before" or "::after" or absent] {api}
//   view.docGeometry {view: expr}   [{documentTop, paddingTop, paddingBottom (documentPadding), contentHeight}] {api}
// Ops of S4 item 4 (docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix.ts, the fix run's generator)
//   create.box {..., arrowUnder?}   (above) with arrowUnder, a list of class names: after the content, a chain of nested
//                                   <div>s, the first a child of the dom, each next a child of the one before, each
//                                   with its class name in order ("" for none), the last holding a div.cm-tooltip-arrow
//                                   {api, callbacks}
//   ext.perLineTextDirection {}     [EditorView.perLineTextDirection.of(true)] {api}
//   ext.lineAttributes {at, attrs}  [EditorView.decorations.of(a set of one Decoration.line({attributes: attrs}) at the
//                                   line start at)] at (pos)
//   view.textDirectionAt {view: expr, pos}   [view.textDirectionAt(pos): 0 left to right, 1 right to left] {api}
//                                   pos (pos)
// Ops of the S4 survivor run, part 2 (docs/parity/ferrum-view/oracle/cm6/tooltip/gen-mut-2.ts)
//   tooltips.setLeft {view: expr, root?: expr, index, left}   [sets the left style of the index-th tooltip node (as
//                                   tooltips.styles finds them) to the string left ("" removes it), as a script of the
//                                   page could: a left style parseInt reads as NaN (setLeftStyle, tooltip.ts:397);
//                                   undefined] {harness}
//   ext.markAttributes {from, to, attrs}   [EditorView.decorations.of(a set of one Decoration.mark({attributes: attrs})
//                                   over from..to)] {api} from, to (pos)
// Ops of the S4 survivor run, part 3 (docs/parity/ferrum-view/oracle/cm6/tooltip/gen-mut-3.ts)
//   page.errors {}                  [a new array; from then on, for each error the page reports as uncaught (an
//                                   exception thrown by an event listener, such as HoverPlugin's mousemove, which the
//                                   browser calls with no caller to receive it), the window's "error" event appends
//                                   the error's constructor name, or null when the event carries no error] {harness}
// Ops of the second sample's fix run (docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix-s2.ts)
//   page.bodyStyle {css}            [document.body.style.cssText = css (a transform or containment on the body, which
//                                   makes it a fixed node's offsetParent, tooltip.ts:283); undefined] {harness}
//   ext.prec {level, ext: arg}      [Prec[level](ext), level one of "highest", "high", "default", "low", "lowest"]
//                                   {api}
//   view.className {view: expr}     [view.dom.className: the editor element's class attribute] {api}
//   ext.editorAttributes {attrs}    [EditorView.editorAttributes.of(attrs)] {api}
//   effect.value {of: expr}         [the effect's value, the object itself] {api, identity}
//   tooltip.inherited {pos: arg, create: expr, options?}   [a Tooltip whose own members are pos and the options (data,
//                                   as in tooltip.make) and whose create is inherited from its prototype, {create}, as
//                                   a tooltip built by a class with a create method has it] {api} pos (pos)
// Ops of the combinations run (docs/parity/ferrum-view/oracle/cm6/tooltip/gen-combo.ts; Q188: decorations that follow
// the document)
//   ext.lineSeparator {sep}         [EditorState.lineSeparator.of(sep)] {api}
//   ext.allowMultiple {}            [EditorState.allowMultipleSelections.of(true)] {api}
//   selection.make {ranges, main?}  [EditorSelection.create(ranges as EditorSelection.range(anchor, head), main, 0 when
//                                   absent)] {api} ranges [[anchor (pos), head (pos)]]
//   ext.decoField {ranges: [[kind, ...]]}   [a StateField whose first value is Decoration.set of the ranges (sorted by
//                                   cm6) and which maps its value through each transaction's changes (value.map(
//                                   tr.changes), as mirrors/cm6/language/src/fold.ts:105 and :128 keep their sets),
//                                   provided to EditorView.decorations. Ranges: ["mark", from, to, cls]
//                                   Decoration.mark({class: cls}); ["widget", at, side, text] Decoration.widget of an
//                                   inline widget whose toDOM is a <span> holding text, with that side; ["block", at,
//                                   side, text] Decoration.widget({block: true, side}) of a widget whose toDOM is a
//                                   <div> holding text; ["replace", from, to, text, block] Decoration.replace({block})
//                                   with the widget of ext.replaceWidget holding text (a <div> when block, else a
//                                   <span>), or with no widget when text is null; ["line", at, cls]
//                                   Decoration.line({class: cls})] {api} from, to, at (pos)
import {EditorView, showTooltip, tooltips, getTooltip, repositionTooltips, hoverTooltip, activateHover,
  closeHoverTooltips, closeHoverTooltip, hasHoverTooltips, Decoration, WidgetType} from "@codemirror/view"
import type {DecorationSet} from "@codemirror/view"
import {StateField, StateEffect, Compartment, Prec, EditorState, EditorSelection} from "@codemirror/state"
import {clipMargins} from "../../../../../../.harness/view/cm6/view/src/dom"
import {Language, Program, markRead} from "@harness/program"
import {browserOps} from "@harness/page"

const EPOCH = 1767225600000
const isExpr = (x: any) => !!x && typeof x == "object" && !Array.isArray(x) && ("$" in x || "op" in x)
/** An `arg`: an expression's value, or the data as it is (read whole). */
const A = (p: Program, x: any) => { if (isExpr(x)) return p.ev(x); markRead(x); return x }
const rect = (r: any) => r ? {left: r.left, right: r.right, top: r.top, bottom: r.bottom} : null
const editorParent = () => document.getElementById("editor")!
const now = () => Date.now() - EPOCH

export const lang = browserOps(new Language("tooltip", ["engine", "case", "seed", "note"]))
const o = (name: string, kinds: any[], run: (a: any, p: Program) => any) => lang.op(name, kinds, run)

// values the program builds
o("cell.make", ["harness"], (a, p) => ({value: A(p, a.value)}))
o("cell.set", ["harness"], (a, p) => { p.ev(a.cell).value = A(p, a.value); return undefined })
o("log.take", ["harness"], (a, p) => { const l = p.ev(a.of), c = l.slice(); l.length = 0; return c })
o("clock.now", ["harness"], () => now())
o("page.container", ["harness"], a => { const d = document.createElement("div"); if ("style" in a) d.style.cssText = a.style; document.body.appendChild(d); return d })
o("page.removeGlobal", ["harness"], a => { (window as any)[a.name] = undefined; return undefined })
o("page.rootStyle", ["harness"], a => { document.documentElement.style.cssText = a.css; return undefined })
o("page.scrollX", ["harness"], a => { window.scrollTo(a.x, window.scrollY); return undefined })
o("page.bodyStyle", ["harness"], a => { document.body.style.cssText = a.css; return undefined })
o("page.spacer", ["harness"], a => { const d = document.createElement("div"); d.style.height = a.height + "px"; document.body.appendChild(d); return undefined })
o("page.children", ["harness"], (a, p) => p.ev(a.of).childElementCount)
o("page.containerClass", ["harness"], (a, p) => { const c = p.ev(a.of).lastElementChild; return c ? c.className : null })
o("page.scroll", ["harness"], a => { window.scrollTo(0, a.y); return undefined })
o("page.errors", ["harness"], () => {
  const errors: (string | null)[] = []
  window.addEventListener("error", (e: ErrorEvent) => { errors.push(e.error ? e.error.constructor.name : null) })
  return errors
})

// tooltip views and tooltips
o("create.box", ["api", "callbacks"], (a, p) => {
  const log = "log" in a ? p.ev(a.log) : null, counter = "counter" in a ? p.ev(a.counter) : null
  const methods: string[] = a.methods ?? []
  const offset = "offset" in a ? A(p, a.offset) : undefined, overlap = "overlap" in a ? A(p, a.overlap) : undefined
  const resize = "resize" in a ? A(p, a.resize) : undefined, getCoords = "getCoords" in a ? p.ev(a.getCoords) : undefined
  const {name, width, height, text, inlineHeight, arrowChild, arrowUnder} = a
  markRead(a)
  return (view: EditorView) => {
    const nm = counter ? name + "#" + (++counter.value) : name
    const dom = document.createElement("div")
    dom.setAttribute("data-name", nm)
    if (width != null && height != null) {
      const inner = document.createElement("div")
      inner.style.width = width + "px"; inner.style.height = height + "px"
      dom.appendChild(inner)
    } else if (text != null) dom.textContent = text
    if (inlineHeight != null) dom.style.height = inlineHeight + "px"
    if (arrowUnder) {
      let at: HTMLElement = dom
      for (const cls of arrowUnder as string[]) { const d = document.createElement("div"); d.className = cls; at.appendChild(d); at = d }
      const ar = document.createElement("div"); ar.className = "cm-tooltip-arrow"; at.appendChild(ar)
    }
    if (arrowChild) { const ar = document.createElement("div"); ar.className = "cm-tooltip-arrow"; dom.appendChild(ar) }
    const tv: any = {dom}
    for (const m of methods) {
      if (m == "mount") tv.mount = (v: EditorView) => log.push([nm, "mount", v.dom.isConnected])
      else if (m == "update") tv.update = () => log.push([nm, "update"])
      else if (m == "destroy") tv.destroy = () => log.push([nm, "destroy"])
      else if (m == "positioned") tv.positioned = (s: any) => log.push([nm, "positioned", rect(s)])
      else throw new Error("create.box: unknown method " + m)
    }
    if ("offset" in a) tv.offset = offset
    if ("overlap" in a) tv.overlap = overlap
    if ("resize" in a) tv.resize = resize
    if ("getCoords" in a) tv.getCoords = getCoords
    return tv
  }
})
o("fn.coords", ["api", "callbacks"], (a, p) => {
  const cell = p.ev(a.cell), calls = "calls" in a ? p.ev(a.calls) : null
  return (pos: number) => { if (calls) calls.push(p.passed("fn.coords", pos)); return cell.value }
})
o("fn.space", ["api", "callbacks"], (a, p) => {
  const cell = p.ev(a.cell), calls = "calls" in a ? p.ev(a.calls) : null
  return () => { if (calls) calls.push(1); return cell.value }
})
const makeTip = (p: Program, spec: any, pos: number) => {
  const t: any = {pos}
  if ("end" in spec) t.end = A(p, spec.end)
  t.create = p.ev(spec.create)
  if (spec.options) { markRead(spec.options); Object.assign(t, spec.options) }
  return t
}
o("tooltip.make", ["api"], (a, p) => makeTip(p, a, A(p, a.pos)))
o("tooltip.inherited", ["api"], (a, p) => {
  const t: any = Object.create({create: p.ev(a.create)})
  t.pos = A(p, a.pos)
  if (a.options) { markRead(a.options); Object.assign(t, a.options) }
  return t
})
o("create.throwing", ["api", "callbacks"], a => { const m = a.message; return () => { throw new Error(m) } })

// extensions
o("ext.showTooltip", ["api"], (a, p) => showTooltip.of(a.tooltip === null ? null : p.ev(a.tooltip)))
o("ext.tooltips", ["api"], (a, p) => "config" in a ? tooltips(A(p, a.config)) : tooltips())
o("tooltipList.make", ["api", "harness"], () => {
  const set = StateEffect.define<any[]>()
  const field = StateField.define<any[]>({create: () => [], update: (v, tr) => { for (const e of tr.effects) if (e.is(set)) v = e.value; return v },
    provide: f => showTooltip.computeN([f], s => s.field(f))})
  return {field, set}
})
o("tooltipList.ext", ["api"], (a, p) => p.ev(a.of).field)
o("tooltipList.effect", ["api"], (a, p) => p.ev(a.of).set.of(A(p, a.tooltips)))
o("ext.theme", ["api"], a => { markRead(a.spec); return "dark" in a ? EditorView.theme(a.spec, {dark: a.dark}) : EditorView.theme(a.spec) })
o("compartment.make", ["api"], () => new Compartment)
o("compartment.of", ["api"], (a, p) => p.ev(a.comp).of(A(p, a.ext)))
o("effect.reconfigure", ["api"], (a, p) => p.ev(a.comp).reconfigure(A(p, a.ext)))
o("ext.contentAttributes", ["api"], a => { markRead(a.attrs); return EditorView.contentAttributes.of(a.attrs) })
o("ext.exceptionSink", ["api"], (a, p) => { const log = p.ev(a.log); return EditorView.exceptionSink.of((e: any) => { log.push(String(e)) }) })
o("ext.updateLog", ["api"], (a, p) => { const log = p.ev(a.log); return EditorView.updateListener.of(u => { if (u.transactions.length) log.push([u.transactions.length, u.docChanged]) }) })
class TextWidget extends WidgetType {
  constructor(readonly text: string, readonly block = false) { super() }
  toDOM() { const s = document.createElement(this.block ? "div" : "span"); s.textContent = this.text; return s }
}
o("ext.replaceWidget", ["api"], a => EditorView.decorations.of(Decoration.set(
  (a.block ? Decoration.replace({widget: new TextWidget(a.text, true), block: true}) : Decoration.replace({widget: new TextWidget(a.text)})).range(a.from, a.to))))
o("ext.markAttributes", ["api"], a => { markRead(a.attrs); return EditorView.decorations.of(Decoration.set(Decoration.mark({attributes: a.attrs}).range(a.from, a.to))) })
o("ext.lineWrapping", ["api"], () => EditorView.lineWrapping)
o("ext.scrollMargins", ["api"], a => { markRead(a.margins); const m = a.margins; return EditorView.scrollMargins.of(() => m) })
o("ext.prec", ["api"], (a, p) => {
  if (!["highest", "high", "default", "low", "lowest"].includes(a.level)) throw new Error("ext.prec: unknown level " + a.level)
  return (Prec as any)[a.level](A(p, a.ext))
})
o("ext.list", ["harness"], (a, p) => a.of.map((x: any) => p.ev(x)))

// hover tooltips
o("source.make", ["api", "callbacks"], (a, p) => {
  const calls = p.ev(a.calls), answer = a.answer, range = a.range, tips = a.tips ?? []
  const value = answer == "value" ? A(p, a.value) : undefined
  if (range) markRead(range)
  // the create of each member is evaluated once, at the source's construction
  const specs = tips.map((t: any) => ({pos: "pos" in t ? A(p, t.pos) : undefined, end: "end" in t ? A(p, t.end) : undefined, hasEnd: "end" in t,
    create: p.ev(t.create), options: t.options ? (markRead(t.options), t.options) : null}))
  const build = (s: any, pos: number) => { const t: any = {pos: s.pos === undefined ? pos : s.pos}; if (s.hasEnd) t.end = s.end; t.create = s.create; if (s.options) Object.assign(t, s.options); return t }
  const deferred: any[] = []
  const src: any = (view: EditorView, pos: number, side: number) => {
    calls.push([pos, side, now()])
    switch (answer) {
      case "one": return range && (pos < range[0] || pos > range[1]) ? null : build(specs[0], pos)
      case "many": return specs.map((s: any) => build(s, pos))
      case "value": return value
      case "deferred": return {then(res: any, rej: any) { deferred.push([res, rej]) }}
      case "promise": return Promise.resolve(build(specs[0], pos))
    }
    throw new Error("source.make: unknown answer " + answer)
  }
  src.deferred = deferred
  return src
})
o("deferred.resolve", ["api", "callbacks"], (a, p) => { const d = p.ev(a.source).deferred[a.index]; d[0](A(p, a.value)); return undefined })
o("deferred.reject", ["api", "callbacks"], (a, p) => { const d = p.ev(a.source).deferred[a.index]; d[1](new Error(a.message)); return undefined })
o("fn.hideOn", ["api", "callbacks"], (a, p) => {
  const calls = p.ev(a.calls), any = !("pos" in a), pos = a.pos
  return (tr: any, t: any) => { calls.push([p.passed("fn.hideOn", t.pos), tr.docChanged]); return tr.docChanged && (any || t.pos == pos) }
})
o("ext.hoverTooltip", ["api"], (a, p) => {
  const source = p.ev(a.source)
  if (!("options" in a) && !("hideOn" in a)) return hoverTooltip(source)
  const opts: any = {...(a.options ?? {})}
  markRead(a.options)
  if ("hideOn" in a) opts.hideOn = p.ev(a.hideOn)
  return hoverTooltip(source, opts)
})
const untilFn = (u: string) => u == "docChanged" ? (tr: any) => tr.docChanged : u == "selection" ? (tr: any) => !!tr.selection
  : u == "never" ? () => false : (() => { throw new Error("activateHover: unknown until " + u) })()
o("activateHover", ["api"], (a, p) => {
  const view = p.ev(a.view), pos = A(p, a.pos)
  if (!("tooltip" in a) && !("until" in a)) { activateHover(view, pos, a.side); return undefined }
  const opts: any = {}
  if ("tooltip" in a) opts.tooltip = A(p, a.tooltip)
  if ("until" in a) opts.until = untilFn(a.until)
  activateHover(view, pos, a.side, opts)
  return undefined
})
o("effect.closeHoverTooltips", ["api"], () => closeHoverTooltips)
o("effect.closeHoverTooltip", ["api"], (a, p) => closeHoverTooltip(p.ev(a.ext)))
o("effect.carrying", ["api"], (a, p) => StateEffect.define<any>().of(p.ev(a.value)))
o("effect.value", ["api", "identity"], (a, p) => p.ev(a.of).value)
o("effect.scrollIntoView", ["api"], a => EditorView.scrollIntoView(a.pos))
o("effect.appendConfig", ["api"], (a, p) => StateEffect.appendConfig.of(A(p, a.ext)))
o("hover.field", ["api"], (a, p) => p.ev(a.ext).active)
o("hover.active", ["api"], (a, p) => p.ev(a.view).state.field(p.ev(a.ext).active).map((t: any) => [t.pos, t.end ?? null]))
o("hover.value", ["api", "identity"], (a, p) => p.ev(a.view).state.field(p.ev(a.ext).active))
o("hover.protoNull", ["api", "internal"], (a, p) => p.ev(a.view).state.field(p.ev(a.ext).active).map((t: any) => Object.getPrototypeOf(t) === null))
o("hasHoverTooltips", ["api"], (a, p) => hasHoverTooltips(p.ev(a.view).state))
o("hover.host", ["api"], (a, p) => { const h = p.ev(a.view).dom.querySelector(".cm-tooltip-hover"); return h ? h.innerHTML : null })

// the tooltip plugin's DOM and state
const nameOf = (d: HTMLElement) => d.getAttribute("data-name") ?? d.className
o("getTooltip", ["api"], (a, p) => { const tv = getTooltip(p.ev(a.view), p.ev(a.tooltip)); return tv ? nameOf(tv.dom) : null })
o("repositionTooltips", ["api"], (a, p) => { repositionTooltips(p.ev(a.view)); return undefined })
const tipNodes = (a: any, p: Program) => {
  // with root (the element given to tooltips({parent})), the container is the div cm6 appends to it (tooltip.ts:192-196)
  const root: HTMLElement = "root" in a ? p.ev(a.root).lastElementChild : p.ev(a.view).dom
  if ("root" in a) p.ev(a.view)  // read, so that the input names the view whose plugin placed the nodes
  return ([...root.children] as HTMLElement[]).filter(e => e.classList.contains("cm-tooltip"))
}
o("tooltips.styles", ["api"], (a, p) => tipNodes(a, p).map(d => ({name: d.getAttribute("data-name"), top: d.style.top, left: d.style.left,
  height: d.style.height, position: d.style.position, cls: [...d.classList].join(" "),
  arrow: (d.querySelector(".cm-tooltip-arrow") as HTMLElement | null)?.style.left ?? null, children: [...d.children].map(c => c.className)})))
o("tooltips.setSize", ["harness"], (a, p) => { const d = tipNodes(a, p)[a.index].firstElementChild as HTMLElement; d.style.width = a.width + "px"; d.style.height = a.height + "px"; return undefined })
o("tooltips.setTop", ["harness"], (a, p) => { tipNodes(a, p)[a.index].style.top = a.top + "px"; return undefined })
o("tooltips.setLeft", ["harness"], (a, p) => { tipNodes(a, p)[a.index].style.left = a.left; return undefined })
o("tooltips.arrowRect", ["api"], (a, p) => { const ar = tipNodes(a, p)[a.index].querySelector(".cm-tooltip-arrow"); return ar ? rect(ar.getBoundingClientRect()) : null })
o("tooltips.rects", ["api"], (a, p) => tipNodes(a, p).map(d => rect(d.getBoundingClientRect())))
o("tooltips.computed", ["api"], (a, p) => {
  const node = tipNodes(a, p)[a.index], el = "selector" in a ? node.querySelector(a.selector) : node
  markRead(a.props)
  if (!el) return null
  const cs: any = getComputedStyle(el, "pseudo" in a ? a.pseudo : null), r: any = {}
  for (const k of a.props) r[k] = cs[k]
  return r
})
const pluginOf = (view: any) => view.plugins.map((x: any) => x.value).find((x: any) => x && x.manager && x.measureReq) ?? null
o("tooltipPlugin.state", ["internal"], (a, p) => {
  const view = p.ev(a.view), pl = pluginOf(view)
  return pl ? {tooltips: pl.manager.tooltips.length, above: pl.above.slice(), inView: pl.inView, measureRequests: view.measureRequests.length} : null
})
o("tooltipPlugin.views", ["internal", "identity"], (a, p) => pluginOf(p.ev(a.view)).manager.tooltipViews.slice())
o("hover.pending", ["internal"], (a, p) => {
  const view = p.ev(a.view), field = p.ev(a.ext).active
  const hp = view.plugins.map((x: any) => x.value).find((x: any) => x && x.field === field && "pending" in x)
  return hp.pending ? {pos: hp.pending.pos} : null
})
const hostOf = (view: any) => {
  const pl = pluginOf(view)
  if (!pl) return null
  // the host is the view whose dom has class cm-tooltip-hover (HoverTooltipHost's constructor, tooltip.ts:553)
  const i = pl.manager.tooltipViews.findIndex((v: any) => v.dom.classList.contains("cm-tooltip-hover"))
  return i < 0 ? null : {tip: pl.manager.tooltips[i], view: pl.manager.tooltipViews[i]}
}
o("hover.hostInfo", ["internal"], (a, p) => {
  const h = hostOf(p.ev(a.view))
  if (!h) return null
  const {tip, view} = h
  return {pos: tip.pos, end: tip.end, above: tip.above, arrow: tip.arrow, cls: view.dom.className,
    arrowChild: !!view.dom.querySelector(":scope > .cm-tooltip-arrow"), offset: view.offset, resize: view.resize, overlap: view.overlap, getCoords: view.getCoords}
})
o("hover.hostProp", ["internal", "identity"], (a, p) => { const h = hostOf(p.ev(a.view)); return h ? (h.view as any)[a.name] : null })
o("clipMargins", ["internal"], a => { markRead(a); return clipMargins(a.rect, a.margins) })

// views
o("view.mount", ["api"], (a, p) => new EditorView({doc: A(p, a.doc), extensions: a.extensions.map((x: any) => A(p, x)), parent: editorParent()}))
o("view.destroy", ["api"], (a, p) => { p.ev(a.view).destroy(); return undefined })
o("view.dispatch", ["api"], (a, p) => { p.ev(a.view).dispatch(A(p, a.spec)); return undefined })
o("view.docLength", ["api"], (a, p) => p.ev(a.view).state.doc.length)
o("view.coordsAtPos", ["api"], (a, p) => { const v = p.ev(a.view), pos = A(p, a.pos); return rect("side" in a ? v.coordsAtPos(pos, a.side) : v.coordsAtPos(pos)) })
o("view.coordsForChar", ["api"], (a, p) => rect(p.ev(a.view).coordsForChar(a.pos)))
o("view.posAtCoords", ["api"], (a, p) => p.ev(a.view).posAtCoords({x: a.x, y: a.y}, "precise" in a ? a.precise : true))
o("view.bidiSpans", ["api"], (a, p) => {
  const v = p.ev(a.view), line = v.state.doc.line(a.line)
  return {from: line.from, spans: v.bidiSpans(line).map((s: any) => [s.from, s.to, s.dir])}
})
o("view.metrics", ["api"], (a, p) => {
  const v = p.ev(a.view)
  return {lineHeight: v.defaultLineHeight, charWidth: v.defaultCharacterWidth, direction: v.textDirection, inView: v.inView,
    scroll: rect(v.scrollDOM.getBoundingClientRect()), editor: rect(v.dom.getBoundingClientRect())}
})
o("view.scrollTop", ["api"], (a, p) => { p.ev(a.view).scrollDOM.scrollTop = a.top; return undefined })
o("ext.perLineTextDirection", ["api"], () => EditorView.perLineTextDirection.of(true))
o("ext.lineAttributes", ["api"], a => { markRead(a.attrs); return EditorView.decorations.of(Decoration.set([Decoration.line({attributes: a.attrs}).range(a.at)])) })
o("view.textDirectionAt", ["api"], (a, p) => p.ev(a.view).textDirectionAt(a.pos))
o("view.className", ["api"], (a, p) => p.ev(a.view).dom.className)
o("ext.editorAttributes", ["api"], a => { markRead(a.attrs); return EditorView.editorAttributes.of(a.attrs) })
o("view.docGeometry", ["api"], (a, p) => {
  const v = p.ev(a.view)
  return {documentTop: v.documentTop, paddingTop: v.documentPadding.top, paddingBottom: v.documentPadding.bottom, contentHeight: v.contentHeight}
})

// ops of the combinations run (gen-combo.ts)
o("ext.lineSeparator", ["api"], a => EditorState.lineSeparator.of(a.sep))
o("ext.allowMultiple", ["api"], () => EditorState.allowMultipleSelections.of(true))
o("selection.make", ["api"], a => EditorSelection.create(a.ranges.map(([x, y]: number[]) => EditorSelection.range(x, y)), a.main ?? 0))
const fieldRange = (r: any[]) => {
  const [kind] = r
  if (kind == "mark") return Decoration.mark({class: r[3]}).range(r[1], r[2])
  if (kind == "widget") return Decoration.widget({widget: new TextWidget(r[3]), side: r[2]}).range(r[1])
  if (kind == "block") return Decoration.widget({widget: new TextWidget(r[3], true), block: true, side: r[2]}).range(r[1])
  if (kind == "replace") return Decoration.replace({...(r[3] == null ? {} : {widget: new TextWidget(r[3], !!r[4])}), block: !!r[4]}).range(r[1], r[2])
  if (kind == "line") return Decoration.line({class: r[2]}).range(r[1])
  throw new Error("ext.decoField: unknown kind " + kind)
}
o("ext.decoField", ["api"], a => {
  markRead(a.ranges)
  const set = Decoration.set(a.ranges.map(fieldRange), true)
  return StateField.define<DecorationSet>({create: () => set, update: (v, tr) => v.map(tr.changes), provide: f => EditorView.decorations.from(f)})
})

export const run = lang.run
