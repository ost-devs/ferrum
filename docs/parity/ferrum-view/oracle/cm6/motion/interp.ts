// Fixture interpreter for chunk `motion` (ferrum-view). Part 1 wrote it for bidi.ts (Direction, BidiSpan with dir,
// side, forward and find, isolatesEq, computeOrder and its passes, trivialOrder, moveVisually with movedOver,
// autoDirection), with the view ops those behaviors need (EditorView.bidiSpans, moveByChar, the browser's display
// order); part 2 extends it for cursor.ts, the chunk's EditorView members and MarkDecorationSpec.bidiIsolate. Every
// fixture of docs/parity/ferrum-view/fixtures/motion.jsonl stores the `input` this module ran; `run(input)` returns the
// output written beside it. The chunk runs in the page of tools/cm6/browser.ts (oracle/cm6/order.json `engines`): the
// generators are docs/parity/ferrum-view/oracle/cm6/motion/gen-1.ts and gen-2.ts.
//
// An input is a program or a bare expression of the language of tools/cm6/program.ts (its header: steps, variables,
// `if`, `out`, the language's ops, kinds, ops between steps). The chunk has no setup keys. Every program runs in a
// fresh document and realm (tools/cm6/browser.ts, property 9): the module state bidi.ts keeps from one analysis to the
// next (the arrays `types` and `BracketStack`, the string `movedOver`) starts as a page load leaves it, and a program
// that shows that state runs the earlier analyses itself, as steps. A program mounts its views with `view.mount` on the
// page's <div id="editor"> (600 by 400 at the top left of an 800 by 600 page) and moves the runner's clock with
// `clock.advance` (a mounted view measures, and reads its text direction from the DOM, only when the clock moves).
// Descriptive keys that no op reads: `engine` (the page's stamp, tools/cm6/browser.ts `stamp`), `case` (the case's
// name in the generator), `variant` (the text class of the case's text), `seed`, `note`.
//
// Arguments. An argument written `arg` is an <expr> (evaluated) or data (used as it is, read whole); every other
// argument is data, except those written `expr`, which are always expressions.
// Directions are written "ltr" or "rtl" (Direction.LTR, 0, and Direction.RTL, 1). An isolate list `isolates` is an
// `arg` whose value is either a list of isolate objects (made by bidi.isolates) or data: a list of [from, to, dir,
// inner?] (inner a list of the same form; absent: none), turned into {from, to, direction, inner} objects as the
// isolates bidi.ts reads (bidi.ts:118, `Isolate`).
// Positions. (pos) marks an argument, result or recorded value that is a position, offset or length in UTF-16 code
// units passing between the program and cm6; each has its row in docs/parity/ferrum-view/raw/motion-positions.jsonl,
// which names the text it is measured on (a line's text for bidi.ts, whose offsets are relative to the line start;
// the document for the view's positions). Levels, directions, assoc values, span indexes and pixels are not positions.
//
// Ops of the chunk (result in brackets; kinds in braces).
// The language's browser ops (tools/cm6/page.ts, registered by browserOps): clock.advance {ms} {harness};
//   input.key, input.text, input.compose, input.mouse (between) {harness}: registered, not used by part 1.
// bidi.ts {internal}: computeOrder, moveVisually and BidiSpan's constructor, side, forward and find are @internal
//   (computeOrder and moveVisually reach the page through the package's `__test` export); trivialOrder, isolatesEq,
//   autoDirection and movedOver are not exported by the package (imported from bidi.ts itself).
//   bidi.order {text: arg, dir, isolates?: arg}   [__test.computeOrder(text, dir, isolates or []): the array of
//                                   BidiSpan objects it returns, itself (for `same`, span.find, bidi.moveVisually);
//                                   `spans` turns it into data] isolates: from, to (pos, in text)
//   bidi.trivialOrder {length: arg} [trivialOrder(length), the array] length (pos)
//   bidi.isolates {of: arg}         [the isolate objects of the data list `of` (the form above), a new array]
//                                   from, to (pos)
//   bidi.isolatesEq {a: arg, b: arg}   [isolatesEq(a, b), each an isolate list]
//   bidi.autoDirection {text: arg, from?: arg, to?: arg}   [autoDirection(text, from ?? 0, to ?? text.length): 0, 1
//                                   or undefined] from, to (pos, in text)
//   bidi.moveVisually {line: expr, order: expr, dir, start: expr, forward}   [moveVisually(line, order, dir, start,
//                                   forward): null, or [head, assoc, bidiLevel] of the cursor it returns (bidiLevel
//                                   null when the cursor has none)] start's head and the result's head (pos, in the
//                                   line's document)
//   bidi.movedOver {}               [the module variable movedOver of bidi.ts as it is now: a string]
//   bidi.walk {line: expr, order: expr, dir, start: expr, forward, max}   [{steps, ended}: moveVisually is called
//                                   from `start`, then from each cursor it returns, until it returns null or `max`
//                                   calls returned a cursor; steps holds, per cursor returned, [head, assoc,
//                                   bidiLevel, movedOver after the call]; ended is true when the last call returned
//                                   null] heads (pos, in the line's document)
//   span.make {from, to, level}     [new BidiSpan(from, to, level)] from, to (pos)
//   span.side {of: expr, end, dir}  [of.side(end, dir)] (pos, result)
//   span.forward {of: expr, forward, dir}   [of.forward(forward, dir)]
//   span.find {order: expr, index: arg, level: arg, assoc: arg}   [BidiSpan.find(order, index, level, assoc): an
//                                   index into order] index (pos)
// BidiSpan's public members and Direction {api}
//   spans {of: expr}                [[from, to, level] of each span of the array, in its order] from, to (pos, result)
//   span.props {of: expr}           [{from, to, level, dir} of the span] from, to (pos, result)
//   spans.order {of: expr, dir}     [the offsets of the line's code units in the left-to-right order the spans give
//                                   in an editor of direction dir: the spans in their order for "ltr", reversed for
//                                   "rtl", the units of an odd-level span from its end down, others from its start
//                                   up (webtest-bidi.ts:61-68, `ourOrder`)] (pos, result)
//   direction {}                    [{LTR: Direction.LTR, RTL: Direction.RTL, name0: Direction[0], name1:
//                                   Direction[1]}]
// @codemirror/state values {api}
//   doc.line {lines: arg, number}   [Text.of(lines).line(number): a Line, whose from, to and text moveVisually reads]
//   cursor {head, assoc?, bidiLevel?}   [EditorSelection.cursor(head, assoc ?? 0, bidiLevel): a SelectionRange]
//                                   head (pos)
//   cursor.parts {of: expr}         [[head, assoc, bidiLevel] of the SelectionRange (bidiLevel null when it has
//                                   none)] head (pos, result)
// Views {api}
//   view.mount {doc: arg, extensions: [arg], selection?: {anchor, head?}}   [new EditorView on <div id="editor"> with
//                                   EditorState.create({doc, extensions, selection})] anchor, head (pos)
//   view.destroy {view: expr}       [view.destroy(); undefined]
//   view.dispatch {view: expr, spec: arg}   [view.dispatch(spec); undefined] spec.changes: from, to (pos), the length
//                                   of each insert
//   view.textDirection {view: expr} [view.textDirection: 0 or 1]
//   view.bidiSpans {view: expr, line}   [view.bidiSpans(view.state.doc.line(line)): the array, itself (for `same` and
//                                   `spans`)]
//   view.moveByChar {view: expr, start: expr, forward, by?: expr}   [view.moveByChar(start, forward, by): the
//                                   SelectionRange] start's head (pos)
//   view.moveByCharSteps {view: expr, start: expr, forward, count}   [count calls of view.moveByChar, each from the
//                                   cursor the one before returned, the first from start: [head, assoc, bidiLevel] of
//                                   each result] heads (pos, result, in the document)
//   view.visualOrder {view: expr, line}   [the offsets, relative to the line start, of the line's characters (one
//                                   entry per code point, at its first code unit) sorted by the left edge of the
//                                   first non-empty client rectangle of a DOM range from view.domAtPos(start) to
//                                   view.domAtPos(end) of that character: the browser's display order, left to right]
//                                   (pos, result, in the line)
//   ext.theme {spec}                [EditorView.theme(spec)]
//   ext.isolates {ranges: [[from, to, kind]]}   [a StateField of a DecorationSet holding, per range,
//                                   Decoration.mark(...).range(from, to), mapped through changes, provided to
//                                   EditorView.decorations and EditorView.bidiIsolatedRanges; kind "ltr" and "rtl":
//                                   attributes {style: "direction: <kind>; unicode-bidi: isolate"} and bidiIsolate
//                                   Direction.LTR or RTL (webtest-bidi.ts:132-139); "auto": attributes {dir: "auto"}
//                                   and bidiIsolate null (webtest-bidi.ts:140-143); "dirAttr": attributes {dir: "ltr"} and
//                                   bidiIsolate Direction.LTR (the mark @codemirror/language's bidiIsolates makes,
//                                   mirrors/cm6/language/src/isolate.ts:126)] from, to (pos)
//   compartment.make {}             [new Compartment]
//   compartment.of {comp: expr, ext: arg}   [comp.of(ext)]
//   effect.reconfigure {comp: expr, ext: arg}   [comp.reconfigure(ext)]
//   fn.by {log?: expr, steps?}      [a `by` function for moveByChar: by(initial) pushes ["initial", initial] on log and
//                                   returns a function that pushes ["next", next] and returns true for its first
//                                   `steps` calls and false after (always true when steps is absent)] {api, callbacks}
// The page {harness}
//   page.browserOrder {strings: arg, dir}   [for each string, the indexes of its code points (counted in code
//                                   points) sorted by the offsetLeft of a <span> holding each, the spans in a <div>
//                                   of white-space pre, in a <div> of CSS direction dir appended to document.body and
//                                   removed after: the browser's own bidi display order (webtest-bidi.ts:6-30,
//                                   `queryBrowserOrder`)] (result, code point indexes: equal to UTF-16 offsets only
//                                   for BMP text)
import {EditorView, Decoration, Direction, BidiSpan, __test} from "@codemirror/view"
import type {DecorationSet} from "@codemirror/view"
import {EditorState, EditorSelection, StateField, Text, Compartment} from "@codemirror/state"
import * as bidi from "../../../../../../.harness/view/cm6/view/src/bidi"
import {Language, Program, markRead} from "@harness/program"
import {browserOps} from "@harness/page"

const isExpr = (x: any) => !!x && typeof x == "object" && !Array.isArray(x) && ("$" in x || "op" in x)
/** An `arg`: an expression's value, or the data as it is (read whole). */
const A = (p: Program, x: any) => { if (isExpr(x)) return p.ev(x); markRead(x); return x }
const editorParent = () => document.getElementById("editor")!
const D = (d: any): Direction => {
  if (d == "ltr") return Direction.LTR
  if (d == "rtl") return Direction.RTL
  throw new Error("interp: a direction is \"ltr\" or \"rtl\", not " + JSON.stringify(d))
}
const isoOf = (xs: any[]): any[] => xs.map((x: any) => Array.isArray(x)
  ? {from: x[0], to: x[1], direction: D(x[2]), inner: isoOf(x[3] ?? [])} : x)
const isolatesArg = (p: Program, a: any, k: string) => {
  if (!(k in a)) return []
  const v = A(p, a[k])
  return isoOf(v)
}
const parts = (c: any) => c ? [c.head, c.assoc, c.bidiLevel] : null
const {trivialOrder, isolatesEq, autoDirection} = bidi as any

export const lang = browserOps(new Language("motion", ["engine", "case", "variant", "seed", "note"]))
const o = (name: string, kinds: any[], run: (a: any, p: Program) => any) => lang.op(name, kinds, run)

// ---- bidi.ts
o("bidi.order", ["internal"], (a, p) => __test.computeOrder(A(p, a.text), D(a.dir), isolatesArg(p, a, "isolates")))
o("bidi.trivialOrder", ["internal"], (a, p) => trivialOrder(A(p, a.length)))
o("bidi.isolates", ["internal"], (a, p) => isoOf(A(p, a.of)))
o("bidi.isolatesEq", ["internal"], (a, p) => isolatesEq(isoOf(A(p, a.a)), isoOf(A(p, a.b))))
o("bidi.autoDirection", ["internal"], (a, p) => {
  const text = A(p, a.text)
  return autoDirection(text, "from" in a ? A(p, a.from) : 0, "to" in a ? A(p, a.to) : text.length)
})
o("bidi.moveVisually", ["internal"], (a, p) =>
  parts(__test.moveVisually(p.ev(a.line), p.ev(a.order), D(a.dir), p.ev(a.start), !!a.forward)))
o("bidi.movedOver", ["internal"], () => bidi.movedOver)
o("bidi.walk", ["internal"], (a, p) => {
  const line = p.ev(a.line), order = p.ev(a.order), dir = D(a.dir), forward = !!a.forward, max = a.max
  let cur: any = p.ev(a.start)
  const steps: any[] = []
  while (steps.length < max) {
    const next = __test.moveVisually(line, order, dir, cur, forward)
    if (!next) return {steps, ended: true}
    steps.push([next.head, next.assoc, next.bidiLevel, bidi.movedOver])
    cur = next
  }
  return {steps, ended: false}
})
o("span.make", ["internal"], a => new (BidiSpan as any)(a.from, a.to, a.level))
o("span.side", ["internal"], (a, p) => p.ev(a.of).side(!!a.end, D(a.dir)))
o("span.forward", ["internal"], (a, p) => p.ev(a.of).forward(!!a.forward, D(a.dir)))
o("span.find", ["internal"], (a, p) => (BidiSpan as any).find(p.ev(a.order), A(p, a.index), A(p, a.level), A(p, a.assoc)))

// ---- BidiSpan's public members, Direction
o("spans", ["api"], (a, p) => (p.ev(a.of) as readonly BidiSpan[]).map(s => [s.from, s.to, s.level]))
o("span.props", ["api"], (a, p) => { const s: BidiSpan = p.ev(a.of); return {from: s.from, to: s.to, level: s.level, dir: s.dir} })
o("spans.order", ["api"], (a, p) => {
  const order: readonly BidiSpan[] = p.ev(a.of), out: number[] = []
  for (const s of D(a.dir) == Direction.LTR ? order : order.slice().reverse()) {
    if (s.level % 2) for (let i = s.to - 1; i >= s.from; i--) out.push(i)
    else for (let i = s.from; i < s.to; i++) out.push(i)
  }
  return out
})
o("direction", ["api"], () => ({LTR: Direction.LTR, RTL: Direction.RTL, name0: (Direction as any)[0], name1: (Direction as any)[1]}))

// ---- @codemirror/state values
o("doc.line", ["api"], (a, p) => Text.of(A(p, a.lines)).line(a.number))
o("cursor", ["api"], a => EditorSelection.cursor(a.head, "assoc" in a ? a.assoc : 0, "bidiLevel" in a ? a.bidiLevel : undefined))
o("cursor.parts", ["api"], (a, p) => parts(p.ev(a.of)))

// ---- views
const isoMark = (kind: string) =>
  kind == "ltr" || kind == "rtl" ? Decoration.mark({attributes: {style: `direction: ${kind}; unicode-bidi: isolate`}, bidiIsolate: D(kind)})
  : kind == "auto" ? Decoration.mark({attributes: {dir: "auto"}, bidiIsolate: null})
  : kind == "dirAttr" ? Decoration.mark({attributes: {dir: "ltr"}, bidiIsolate: Direction.LTR})
  : (() => { throw new Error("ext.isolates: unknown kind " + kind) })()
o("ext.isolates", ["api"], a => {
  const ranges = a.ranges.map((r: any[]) => isoMark(r[2]).range(r[0], r[1]))
  return StateField.define<DecorationSet>({
    create: () => Decoration.set(ranges, true),
    update: (s, tr) => s.map(tr.changes),
    provide: f => [EditorView.decorations.from(f), EditorView.bidiIsolatedRanges.from(f)]
  })
})
o("compartment.make", ["api"], () => new Compartment)
o("compartment.of", ["api"], (a, p) => p.ev(a.comp).of(A(p, a.ext)))
o("effect.reconfigure", ["api"], (a, p) => p.ev(a.comp).reconfigure(A(p, a.ext)))
o("ext.theme", ["api"], a => { markRead(a.spec); return EditorView.theme(a.spec) })
o("view.mount", ["api"], (a, p) => {
  const selection = "selection" in a ? A(p, a.selection) : undefined
  const state = EditorState.create({doc: A(p, a.doc), extensions: a.extensions.map((x: any) => A(p, x)), selection})
  return new EditorView({state, parent: editorParent()})
})
o("view.destroy", ["api"], (a, p) => { p.ev(a.view).destroy(); return undefined })
o("view.dispatch", ["api"], (a, p) => { p.ev(a.view).dispatch(A(p, a.spec)); return undefined })
o("view.textDirection", ["api"], (a, p) => p.ev(a.view).textDirection)
o("view.bidiSpans", ["api"], (a, p) => { const v: EditorView = p.ev(a.view); return v.bidiSpans(v.state.doc.line(a.line)) })
o("view.moveByChar", ["api"], (a, p) => {
  const v: EditorView = p.ev(a.view), start = p.ev(a.start), by = "by" in a ? p.ev(a.by) : undefined
  return v.moveByChar(start, !!a.forward, by)
})
o("view.moveByCharSteps", ["api"], (a, p) => {
  const v: EditorView = p.ev(a.view), forward = !!a.forward, out: any[] = []
  let c = p.ev(a.start)
  for (let i = 0; i < a.count; i++) { c = v.moveByChar(c, forward); out.push(parts(c)) }
  return out
})
o("view.visualOrder", ["api"], (a, p) => {
  const v: EditorView = p.ev(a.view), line = v.state.doc.line(a.line), xs: [number, number][] = []
  for (let i = 0; i < line.length;) {
    const len = line.text.codePointAt(i)! > 0xffff ? 2 : 1
    const s = v.domAtPos(line.from + i), e = v.domAtPos(line.from + i + len), r = document.createRange()
    let left = NaN
    try {
      r.setStart(s.node, s.offset); r.setEnd(e.node, e.offset)
      const rects = Array.from(r.getClientRects()).filter(x => x.width > 0)
      if (rects.length) left = rects[0].left
    } catch (_) { /* left stays NaN */ }
    xs.push([i, left])
    i += len
  }
  return xs.sort((x, y) => x[1] - y[1]).map(x => x[0])
})
o("fn.by", ["api", "callbacks"], (a, p) => {
  const log = "log" in a ? p.ev(a.log) : null, steps = "steps" in a ? a.steps : Infinity
  return (initial: string) => {
    log?.push(["initial", initial])
    let n = 0
    return (next: string) => { log?.push(["next", next]); return n++ < steps }
  }
})

// ---- the page
o("page.browserOrder", ["harness"], (a, p) => {
  const strings: string[] = A(p, a.strings), dir = a.dir
  if (dir != "ltr" && dir != "rtl") throw new Error("page.browserOrder: dir is \"ltr\" or \"rtl\"")
  const scratch = document.body.appendChild(document.createElement("div"))
  scratch.style.direction = dir
  const out: number[][] = []
  for (const str of strings) {
    const wrap = scratch.appendChild(document.createElement("div"))
    wrap.style.whiteSpace = "pre"
    for (const ch of str) { const sp = document.createElement("span"); sp.textContent = ch; wrap.appendChild(sp) }
  }
  for (let cur = scratch.firstChild; cur; cur = cur.nextSibling) {
    const positions: number[][] = []
    let i = 0
    for (let sp = cur.firstChild; sp; sp = sp.nextSibling) positions.push([i++, (sp as HTMLElement).offsetLeft])
    out.push(positions.sort((x, y) => x[1] - y[1]).map(x => x[0]))
  }
  scratch.remove()
  return out
})

export const run = lang.run
