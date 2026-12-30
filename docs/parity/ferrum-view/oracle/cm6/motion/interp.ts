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
//   cursor {head, assoc?, bidiLevel?, goalColumn?}   [EditorSelection.cursor(head, assoc ?? 0, bidiLevel, goalColumn):
//                                   a SelectionRange (goalColumn read since part 2)] head (pos)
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
// Part 2 (cursor.ts, the chunk's EditorView members, MarkDecorationSpec.bidiIsolate). A view's positions are in its
// document; a state's in its document; `sets` and `ranges` lists in the document the op is used with.
// Helpers of the language {harness}
//   add {of: [arg]}                 [the sum of the values]
//   mod {a: arg, b: arg}            [a % b]
//   repeat {text: arg, count: arg}  [text repeated count times] count (pos: the result's length is count times text's)
//   join {of: expr, sep}            [the list's strings joined with sep]
// @codemirror/state values {api}
//   range {anchor, head, goalColumn?, bidiLevel?}   [EditorSelection.range(anchor, head, goalColumn, bidiLevel)]
//                                   anchor, head (pos)
//   range.undirectional {from, to}  [EditorSelection.undirectionalRange(from, to)] from, to (pos)
//   selection {ranges: [expr], main?}   [EditorSelection.create(ranges, main ?? 0)]
//   range.props {of: expr}          [{anchor, head, assoc, bidiLevel, goalColumn, undirectional} of the
//                                   SelectionRange] anchor, head (pos, result)
//   selection.props {of: expr}      [{ranges: the range.props of each range, main: mainIndex}] anchor, head (pos,
//                                   result)
//   state.create {doc: arg, extensions?: [arg]}   [EditorState.create({doc, extensions})]
//   facet.perLine {values}          [the value of EditorView.perLineTextDirection in a state holding one
//                                   EditorView.perLineTextDirection.of(b) per b of values, in order]
// Extensions and decorations {api}
//   ext.lineWrapping {}             [EditorView.lineWrapping]
//   ext.perLine {value}             [EditorView.perLineTextDirection.of(value)]
//   ext.contentAttributes {attrs}   [EditorView.contentAttributes.of(attrs), attrs read whole]
//   ext.wordChars {chars}           [EditorState.languageData.of(() => [{wordChars: chars}])]
//   ext.decorations {of: [expr]}    [EditorView.decorations.of(Decoration.set(of, true))]
//   deco.line {at, style}           [Decoration.line({attributes: {style}}).range(at)] at (pos)
//   deco.mark {from, to, style | class}   [Decoration.mark({attributes: {style}} or {class}).range(from, to)] from,
//                                   to (pos)
//   deco.blockWidget {at, height, side}   [Decoration.widget({widget, block: true, side}).range(at), the widget a
//                                   <div class="widget"> of that height in px holding "W"] at (pos)
//   deco.inlineWidget {at, side}    [Decoration.widget({widget, side}).range(at), the widget a <span class="widget">
//                                   holding "X"] at (pos)
//   deco.replace {from, to, widget?, height?, block?}   [Decoration.replace({widget, block}).range(from, to); widget
//                                   "inline" (the <span> of deco.inlineWidget), "block" (the <div> of
//                                   deco.blockWidget, height 30 when absent) or "lineBreak" (a <span> holding "Z"
//                                   whose widget's lineBreaks is 1)] from, to (pos)
//   ext.atoms {ranges, log?: expr}  [EditorView.atomicRanges.of(f): f pushes "atomicRanges" on log and returns one
//                                   RangeSet, built once, holding per entry [from, to] Decoration.mark({}).range(from,
//                                   to) and per entry [at] a Decoration.widget of the inline widget at at] {api,
//                                   callbacks} from, to, at (pos)
//   ext.isolateMarks {ranges: [[from, to, dir, style?]], isolated, log?: expr}   [a DecorationSet of
//                                   Decoration.mark({bidiIsolate: dir ("ltr", "rtl" or null), attributes: {style}})
//                                   per range, given to EditorView.decorations; when isolated, also to
//                                   EditorView.bidiIsolatedRanges by a function that pushes "bidiIsolatedRanges" on
//                                   log] {api, callbacks} from, to (pos)
//   ext.updateReads {as, reads: [expr], log: expr}   [a ViewPlugin whose update, when the update changed the document,
//                                   binds the variable `as` to the view and evaluates each read, pushing {ok: value}
//                                   or {error: {name, message}} on log] {api, callbacks}
//   ext.decorationReads {as, reads: [expr]}   [EditorView.decorations.of(f): f returns Decoration.none; from its
//                                   second call on it binds `as` to the view and evaluates each read, uncaught]
//                                   {api, callbacks}
// View members {api}
//   view.lineAt {view: expr, pos: arg}   [view.state.doc.lineAt(pos)] pos (pos)
//   view.line {view: expr, number}  [view.state.doc.line(number)]
//   line.props {of: expr}           [{from, to, number} of the Line] from, to (pos, result)
//   view.moveByGroup {view: expr, start: expr, forward}   [view.moveByGroup(start, forward)]
//   view.visualLineSide {view: expr, line, end}   [view.visualLineSide(view.state.doc.line(line), end)]
//   view.moveToLineBoundary {view: expr, start: expr, forward, includeWrap?}   [view.moveToLineBoundary(start,
//                                   forward, includeWrap), includeWrap left out when absent]
//   view.moveVertically {view: expr, start: expr, forward, distance?: arg}   [view.moveVertically(start, forward,
//                                   distance), distance left out when absent]
//   view.walk {view: expr, method, start: expr, forward, max}   [{steps, same}: method ("moveByChar", "moveByGroup"
//                                   or "moveVertically") is called from start, then from each range it returns,
//                                   until it returns the range it was given (same: true) or max ranges were
//                                   returned (same: false); steps holds the range.props of each range returned]
//                                   {api, identity} anchor, head (pos, result)
//   view.posAtCoords {view: expr, x: arg, y: arg, precise?}   [view.posAtCoords({x, y}, precise), precise left out
//                                   when absent: a number or null] (pos, result)
//   view.posAndSideAtCoords {view: expr, x: arg, y: arg, precise?}   [[pos, assoc] of view.posAndSideAtCoords({x,
//                                   y}, precise), or null] pos (pos, result)
//   view.posAndSideShape {view: expr, x: arg, y: arg}   [{keys: Object.keys of the posAndSideAtCoords result,
//                                   isPosAssoc: whether it is an instance of cursor.ts PosAssoc, numberResult: typeof
//                                   view.posAtCoords at the same point}] {api, internal}
//   view.coordsAtPos {view: expr, pos: arg, side?}   [{left, right, top, bottom} of view.coordsAtPos(pos, side), side
//                                   left out when absent, or null] pos (pos)
//   view.coordsForChar {view: expr, pos: arg}   [{left, right, top, bottom} of view.coordsForChar(pos), or null]
//                                   pos (pos)
//   view.textDirectionAt {view: expr, pos: arg}   [view.textDirectionAt(pos): 0 or 1] pos (pos)
//   view.bidiSpansOf {view: expr, line: expr}   [view.bidiSpans(line) for a Line of any document: the array, itself]
//   view.layout {view: expr}        [{content, editor: the {left, right, top, bottom} of contentDOM's and dom's
//                                   bounding rectangles, documentTop, lineHeight: defaultLineHeight, charWidth:
//                                   defaultCharacterWidth, viewport: [from, to], contentHeight, lineWrapping,
//                                   scrollTop: scrollDOM.scrollTop}] viewport (pos, result)
//   view.oracle {view: expr}        [{textHeight, lineLength} of viewState.heightOracle, viewState.paddingTop and
//                                   viewState.docHeight] {internal}
//   view.lineBlockAt {view: expr, pos: arg}   [{from, to, top, height, type, widgetLineBreaks} of
//                                   view.lineBlockAt(pos); a type that is an array holds the same object per block]
//                                   pos, from, to (pos, the last two result)
//   view.elementAtHeight {view: expr, height: arg}   [the same object of view.elementAtHeight(height)] from, to
//                                   (pos, result)
//   view.requestMeasure {view: expr, log: expr}   [view.requestMeasure({read}), read pushing "read" on log;
//                                   undefined] {api, callbacks}
// cursor.ts {internal}: groupAt, blockAt, skipAtomicRanges, skipAtomsForSelection and PosAssoc are not exported by the
//   package (imported from cursor.ts itself).
//   cursor.groupAt {state: expr, pos, bias?}   [groupAt(state, pos, bias), bias left out when absent: the
//                                   SelectionRange] pos (pos)
//   cursor.blockAt {view: expr, pos, side}   [the lineBlockAt object of blockAt(view, pos, side)] pos, from, to (pos,
//                                   the last two result)
//   cursor.skipAtomicRanges {sets, pos, bias}   [skipAtomicRanges(sets, pos, bias), each set built from its entry list
//                                   as ext.atoms builds its one: a number] pos, sets' from, to, at (pos), the result
//                                   (pos, result)
//   cursor.skipAtomsForSelection {sets, selection: expr}   [skipAtomsForSelection(sets, selection), the sets as for
//                                   cursor.skipAtomicRanges: an EditorSelection, itself] sets' from, to, at (pos)
// S4, part 2 (docs/parity/ferrum-view/oracle/cm6/motion/gen-s4-2.ts).
//   ext.lineSeparator {value}       [EditorState.lineSeparator.of(value)] {api}
//   ext.lineNumbers {}              [lineNumbers(): the line number gutter, drawn inside view.dom] {api}
//   view.scrollTo {view: expr, top: arg}   [view.scrollDOM.scrollTop = top; undefined. The viewport follows only
//                                   after a measure (view.requestMeasure, then clock.advance): with clock.advance
//                                   alone it stayed [0, 943] at scrollTop 10000 in the run of 2026-12-25] {api}
//   consumer.pageHeight {view: expr}   [Math.max(view.defaultLineHeight, view.scrollDOM.clientHeight - 5): the page
//                                   height @codemirror/commands' pageInfo passes to moveVertically when no
//                                   scrollMargins facet is set (mirrors/cm6/commands/src/commands.ts:226, :231)]
//                                   {api}
//   range.invertedNoAssoc {from, to}   [SelectionRange.create(from, to, Inverted | no bidi level, undefined): a
//                                   non-empty range whose head is `from` and whose assoc is 0, which no public
//                                   constructor of @codemirror/state builds (EditorSelection.range gives a non-empty
//                                   range an assoc, selection.ts:210; undirectionalRange's head is `to`,
//                                   selection.ts:219)] {internal} from, to (pos)
//   ext.isolateSets {sets: [[[from, to, kind]]]}   [one EditorView.bidiIsolatedRanges.of(set) per entry of sets, in
//                                   order, each set Decoration.set of its ranges (sorted): kind "ltr" or "rtl"
//                                   Decoration.mark({bidiIsolate: Direction.LTR or RTL}), null
//                                   Decoration.mark({bidiIsolate: null}), "absent" Decoration.mark({}) (no
//                                   bidiIsolate key), "replace" Decoration.replace({}); the sets are given to
//                                   bidiIsolatedRanges only, not drawn] {api} from, to (pos)
//   isolates.of {view: expr, line}  [getIsolatedRanges(view, view.state.doc.line(line)) (extension.ts:301, not
//                                   exported; imported from extension.ts itself) as data: per isolate [from, to,
//                                   "ltr" or "rtl", inner isolates in the same form]] {internal} from, to (pos,
//                                   result, in the line's text)
//   ext.blockWidgetDir {}           [EditorView.theme({".widget": {direction: "rtl"}}): every element of class
//                                   "widget" (the <div> of deco.blockWidget and of deco.replace's "block" widget,
//                                   the <span> of the inline widgets) gets the CSS direction rtl] {api}
// S4 item 4 (docs/parity/ferrum-view/oracle/cm6/motion/gen-fix.ts).
//   view.bidiCache {view: expr}     [per entry of the private EditorView.bidiCache (editorview.ts:161), in order:
//                                   [from, to, dir, fresh, isolates], isolates as isolates.of gives them (each
//                                   [from, to, "ltr" or "rtl", inner])] {internal} from, to (pos, result, in the
//                                   document); isolates' from, to (pos, result, in the entry's line text)
// S4 survivors, part 2 (docs/parity/ferrum-view/oracle/cm6/motion/gen-mut.ts).
//   deco.replaceSpec {from, to, widget?, height?, block?, inclusiveStart?, inclusiveEnd?}   [Decoration.replace({widget,
//                                   block, inclusiveStart, inclusiveEnd}).range(from, to), each key passed only when
//                                   present, the widget as for deco.replace: a zero-length replaced range (from == to)
//                                   needs an inclusive side (decoration.ts:354), and a non-inclusive start of a block
//                                   range sorts after a block widget of side 1 at the same position (decoration.ts:184,
//                                   :182)] {api} from, to (pos)
//   deco.markSpec {from, to, style, inclusiveStart?, inclusiveEnd?}   [Decoration.mark({attributes: {style},
//                                   inclusiveStart, inclusiveEnd}).range(from, to), each inclusive key passed only when
//                                   present: an inclusive end (side 1, decoration.ts:179, :287) sorts after the start
//                                   of an inline replace with an inclusive start at the mark's end (side -2,
//                                   decoration.ts:178, :254), so the replace is drawn inside the mark] {api} from, to
//                                   (pos)
// Added by the combinations run of motion (docs/parity/ferrum-view/oracle/cm6/motion/gen-combo.ts; Q188: decorations
// that follow the document).
//   ext.decoField {ranges: [[kind, ...]], provide: [facet]}   [a StateField whose first value is Decoration.set of the
//                                   ranges (sorted), and which maps its value through each transaction's changes
//                                   (value.map(tr.changes), as mirrors/cm6/language/src/fold.ts:105, :128 keep their
//                                   sets); provided to each facet named in provide: "decorations"
//                                   (EditorView.decorations.from(field)), "atomicRanges" (EditorView.atomicRanges
//                                   given a function of the view returning the field's value) and
//                                   "bidiIsolatedRanges" (EditorView.bidiIsolatedRanges.from(field)). Ranges:
//                                   ["mark", from, to, cls] Decoration.mark({class: cls}), or Decoration.mark({}) when
//                                   cls is null; ["isolate", from, to, kind] the mark ext.isolates makes for kind
//                                   ("ltr", "rtl", "auto", "dirAttr"); ["widget", at, side] the inline widget of
//                                   deco.inlineWidget; ["block", at, side, height] the block widget of
//                                   deco.blockWidget; ["replace", from, to, widget, block] Decoration.replace with the
//                                   widget of deco.replace (widget null: none) and block (true or false); ["line", at,
//                                   cls, dir] Decoration.line with class cls when not null and attributes {dir} when
//                                   dir is not null] {api} from, to, at (pos)
import {EditorView, Decoration, Direction, BidiSpan, __test, WidgetType, ViewPlugin} from "@codemirror/view"
import type {DecorationSet} from "@codemirror/view"
import {EditorState, EditorSelection, StateField, Text, Compartment, RangeSet, SelectionRange} from "@codemirror/state"
import * as bidi from "../../../../../../.harness/view/cm6/view/src/bidi"
// not exported by the package (part 2): the same module the bundle holds, by its path in the harness copy
import {groupAt, blockAt, skipAtomicRanges, skipAtomsForSelection, PosAssoc} from "../../../../../../.harness/view/cm6/view/src/cursor"
import {getIsolatedRanges} from "../../../../../../.harness/view/cm6/view/src/extension"
import {lineNumbers} from "@codemirror/view"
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
o("cursor", ["api"], (a, p) => EditorSelection.cursor(A(p, a.head), "assoc" in a ? a.assoc : 0, "bidiLevel" in a ? a.bidiLevel : undefined,
  "goalColumn" in a ? a.goalColumn : undefined))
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

// ---- part 2: cursor.ts, the chunk's EditorView members, MarkDecorationSpec.bidiIsolate
const rangeProps = (r: SelectionRange) => ({anchor: r.anchor, head: r.head, assoc: r.assoc, bidiLevel: r.bidiLevel,
  goalColumn: r.goalColumn, undirectional: r.undirectional})
const rectOf = (r: {left: number, right: number, top: number, bottom: number} | null) =>
  r ? {left: r.left, right: r.right, top: r.top, bottom: r.bottom} : null
const blockProps = (b: any): any => ({from: b.from, to: b.to, top: b.top, height: b.height,
  type: Array.isArray(b.type) ? b.type.map(blockProps) : b.type, widgetLineBreaks: b.widgetLineBreaks})
class BlockW extends WidgetType {
  constructor(readonly h: number) { super() }
  eq(o: BlockW) { return o.h == this.h }
  toDOM() { const d = document.createElement("div"); d.className = "widget"; d.style.height = this.h + "px"; d.textContent = "W"; return d }
}
class InlineW extends WidgetType {
  eq() { return true }
  toDOM() { const s = document.createElement("span"); s.className = "widget"; s.textContent = "X"; return s }
}
class BreakW extends WidgetType {
  eq() { return true }
  toDOM() { const s = document.createElement("span"); s.className = "widget"; s.textContent = "Z"; return s }
  get lineBreaks() { return 1 }
}
const widgetOf = (kind: string, h: any) => kind == "block" ? new BlockW(h ?? 30) : kind == "inline" ? new InlineW
  : kind == "lineBreak" ? new BreakW : (() => { throw new Error("interp: unknown widget kind " + kind) })()
const markSet = (ranges: any[]) => RangeSet.of(ranges.map((r: number[]) =>
  r.length == 1 ? Decoration.widget({widget: new InlineW}).range(r[0]) : Decoration.mark({}).range(r[0], r[1])), true)
const isoDir = (d: any) => d === null ? null : D(d)

// values
o("range", ["api"], a => EditorSelection.range(a.anchor, a.head, "goalColumn" in a ? a.goalColumn : undefined,
  "bidiLevel" in a ? a.bidiLevel : undefined))
o("range.undirectional", ["api"], a => EditorSelection.undirectionalRange(a.from, a.to))
o("selection", ["api"], (a, p) => EditorSelection.create(p.evs(a.ranges), "main" in a ? a.main : 0))
o("range.props", ["api"], (a, p) => rangeProps(p.ev(a.of)))
o("selection.props", ["api"], (a, p) => { const s: EditorSelection = p.ev(a.of); return {ranges: s.ranges.map(rangeProps), main: s.mainIndex} })
o("state.create", ["api"], (a, p) => EditorState.create({doc: A(p, a.doc), extensions: "extensions" in a ? a.extensions.map((x: any) => A(p, x)) : []}))
o("facet.perLine", ["api"], a => EditorState.create({extensions: a.values.map((b: boolean) => EditorView.perLineTextDirection.of(b))})
  .facet(EditorView.perLineTextDirection))
o("add", ["harness"], (a, p) => a.of.reduce((s: number, x: any) => s + A(p, x), 0))
o("mod", ["harness"], (a, p) => A(p, a.a) % A(p, a.b))
o("repeat", ["harness"], (a, p) => String(A(p, a.text)).repeat(A(p, a.count)))
o("join", ["harness"], (a, p) => p.ev(a.of).join(a.sep))
// extensions
o("ext.lineWrapping", ["api"], () => EditorView.lineWrapping)
o("ext.perLine", ["api"], a => EditorView.perLineTextDirection.of(a.value))
o("ext.contentAttributes", ["api"], a => { markRead(a.attrs); return EditorView.contentAttributes.of(a.attrs) })
// chars is read when the extension is built: cm6 calls the languageData function only when a categorizer is asked for
// (a program that installs wordChars and moves by no group read nothing, the combinations run of motion found)
o("ext.wordChars", ["api"], a => { const chars = a.chars; return EditorState.languageData.of(() => [{wordChars: chars}]) })
o("ext.decorations", ["api"], (a, p) => EditorView.decorations.of(Decoration.set(p.evs(a.of), true)))
o("deco.line", ["api"], a => Decoration.line({attributes: {style: a.style}}).range(a.at))
o("deco.mark", ["api"], a => Decoration.mark("style" in a ? {attributes: {style: a.style}} : {class: a.class}).range(a.from, a.to))
o("deco.blockWidget", ["api"], a => Decoration.widget({widget: new BlockW(a.height), block: true, side: a.side}).range(a.at))
o("deco.inlineWidget", ["api"], a => Decoration.widget({widget: new InlineW, side: a.side}).range(a.at))
o("deco.replace", ["api"], a => Decoration.replace({...("widget" in a ? {widget: widgetOf(a.widget, a.height)} : {}),
  ...("block" in a ? {block: a.block} : {})}).range(a.from, a.to))
o("ext.atoms", ["api", "callbacks"], (a, p) => {
  const log = "log" in a ? p.ev(a.log) : null, set = markSet(a.ranges)
  return EditorView.atomicRanges.of(() => { log?.push("atomicRanges"); return set })
})
o("ext.isolateMarks", ["api", "callbacks"], (a, p) => {
  const log = "log" in a ? p.ev(a.log) : null
  const set = Decoration.set(a.ranges.map((r: any[]) => Decoration.mark({bidiIsolate: isoDir(r[2]),
    ...(r.length > 3 ? {attributes: {style: r[3]}} : {})}).range(r[0], r[1])), true)
  return a.isolated ? [EditorView.bidiIsolatedRanges.of(() => { log?.push("bidiIsolatedRanges"); return set }), EditorView.decorations.of(set)]
    : [EditorView.decorations.of(set)]
})
o("ext.updateReads", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.as
  markRead(a.reads)
  return ViewPlugin.define(view => ({update(u) {
    if (!u.docChanged) return
    p.vars[name] = view
    for (const r of a.reads) {
      try { log.push({ok: p.ev(r)}) } catch (e: any) { log.push({error: {name: e?.name ?? "Error", message: String(e?.message ?? e)}}) }
    }
  }}))
})
o("ext.decorationReads", ["api", "callbacks"], (a, p) => {
  const name = a.as
  let calls = 0
  markRead(a.reads)
  return EditorView.decorations.of(view => {
    if (calls++ > 0) { p.vars[name] = view; for (const r of a.reads) p.ev(r) }
    return Decoration.none
  })
})
// view members
o("view.lineAt", ["api"], (a, p) => (p.ev(a.view) as EditorView).state.doc.lineAt(A(p, a.pos)))
o("view.line", ["api"], (a, p) => (p.ev(a.view) as EditorView).state.doc.line(a.number))
o("line.props", ["api"], (a, p) => { const l = p.ev(a.of); return {from: l.from, to: l.to, number: l.number} })
o("view.moveByGroup", ["api"], (a, p) => (p.ev(a.view) as EditorView).moveByGroup(p.ev(a.start), !!a.forward))
o("view.visualLineSide", ["api"], (a, p) => { const v: EditorView = p.ev(a.view); return v.visualLineSide(v.state.doc.line(a.line), !!a.end) })
o("view.moveToLineBoundary", ["api"], (a, p) => { const v: EditorView = p.ev(a.view)
  return "includeWrap" in a ? v.moveToLineBoundary(p.ev(a.start), !!a.forward, a.includeWrap) : v.moveToLineBoundary(p.ev(a.start), !!a.forward) })
o("view.moveVertically", ["api"], (a, p) => { const v: EditorView = p.ev(a.view)
  return "distance" in a ? v.moveVertically(p.ev(a.start), !!a.forward, A(p, a.distance)) : v.moveVertically(p.ev(a.start), !!a.forward) })
o("view.walk", ["api", "identity"], (a, p) => {
  const v: EditorView = p.ev(a.view), forward = !!a.forward, steps: any[] = []
  const m = a.method == "moveByChar" ? (r: SelectionRange) => v.moveByChar(r, forward)
    : a.method == "moveByGroup" ? (r: SelectionRange) => v.moveByGroup(r, forward)
    : a.method == "moveVertically" ? (r: SelectionRange) => v.moveVertically(r, forward)
    : (() => { throw new Error("view.walk: unknown method " + a.method) })()
  let c: SelectionRange = p.ev(a.start)
  while (steps.length < a.max) {
    const next = m(c)
    if (next === c) return {steps, same: true}
    steps.push(rangeProps(next))
    c = next
  }
  return {steps, same: false}
})
o("view.posAtCoords", ["api"], (a, p) => { const v: EditorView = p.ev(a.view), c = {x: A(p, a.x), y: A(p, a.y)}
  return "precise" in a ? v.posAtCoords(c, a.precise) : v.posAtCoords(c) })
o("view.posAndSideAtCoords", ["api"], (a, p) => { const v: EditorView = p.ev(a.view), c = {x: A(p, a.x), y: A(p, a.y)}
  const r = "precise" in a ? v.posAndSideAtCoords(c, a.precise) : v.posAndSideAtCoords(c)
  return r ? [r.pos, r.assoc] : r })
o("view.posAndSideShape", ["api", "internal"], (a, p) => { const v: EditorView = p.ev(a.view), r: any = v.posAndSideAtCoords({x: A(p, a.x), y: A(p, a.y)})
  return {keys: Object.keys(r), isPosAssoc: r instanceof PosAssoc, numberResult: typeof v.posAtCoords({x: A(p, a.x), y: A(p, a.y)})} })
o("view.coordsAtPos", ["api"], (a, p) => { const v: EditorView = p.ev(a.view), pos = A(p, a.pos)
  return rectOf("side" in a ? v.coordsAtPos(pos, a.side) : v.coordsAtPos(pos)) })
o("view.coordsForChar", ["api"], (a, p) => rectOf((p.ev(a.view) as EditorView).coordsForChar(A(p, a.pos))))
o("view.textDirectionAt", ["api"], (a, p) => (p.ev(a.view) as EditorView).textDirectionAt(A(p, a.pos)))
o("view.bidiSpansOf", ["api"], (a, p) => (p.ev(a.view) as EditorView).bidiSpans(p.ev(a.line)))
o("view.layout", ["api"], (a, p) => { const v: EditorView = p.ev(a.view)
  return {content: rectOf(v.contentDOM.getBoundingClientRect()), editor: rectOf(v.dom.getBoundingClientRect()), documentTop: v.documentTop,
    lineHeight: v.defaultLineHeight, charWidth: v.defaultCharacterWidth, viewport: [v.viewport.from, v.viewport.to],
    contentHeight: v.contentHeight, lineWrapping: v.lineWrapping, scrollTop: v.scrollDOM.scrollTop} })
o("view.oracle", ["internal"], (a, p) => { const vs = (p.ev(a.view) as any).viewState
  return {textHeight: vs.heightOracle.textHeight, lineLength: vs.heightOracle.lineLength, paddingTop: vs.paddingTop, docHeight: vs.docHeight} })
o("view.lineBlockAt", ["api"], (a, p) => blockProps((p.ev(a.view) as EditorView).lineBlockAt(A(p, a.pos))))
o("view.elementAtHeight", ["api"], (a, p) => blockProps((p.ev(a.view) as EditorView).elementAtHeight(A(p, a.height))))
o("view.requestMeasure", ["api", "callbacks"], (a, p) => { const log = p.ev(a.log)
  ;(p.ev(a.view) as EditorView).requestMeasure({read: () => { log.push("read") }}); return undefined })
// cursor.ts internals
o("cursor.groupAt", ["internal"], (a, p) => "bias" in a ? groupAt(p.ev(a.state), a.pos, a.bias) : groupAt(p.ev(a.state), a.pos))
o("cursor.blockAt", ["internal"], (a, p) => blockProps(blockAt(p.ev(a.view), a.pos, a.side)))
o("cursor.skipAtomicRanges", ["internal"], a => skipAtomicRanges(a.sets.map(markSet), a.pos, a.bias))
o("cursor.skipAtomsForSelection", ["internal"], (a, p) => skipAtomsForSelection(a.sets.map(markSet), p.ev(a.selection)))

// ---- S4, part 2
o("ext.lineSeparator", ["api"], a => EditorState.lineSeparator.of(a.value))
o("ext.lineNumbers", ["api"], () => lineNumbers())
o("view.scrollTo", ["api"], (a, p) => { (p.ev(a.view) as EditorView).scrollDOM.scrollTop = A(p, a.top); return undefined })
o("consumer.pageHeight", ["api"], (a, p) => { const v: EditorView = p.ev(a.view)
  return Math.max(v.defaultLineHeight, v.scrollDOM.clientHeight - 5) })
o("range.invertedNoAssoc", ["internal"], a => (SelectionRange as any).create(a.from, a.to, 32 | 7, undefined))
const isoKind = (k: any) => k == "replace" ? Decoration.replace({}) : k == "absent" ? Decoration.mark({})
  : Decoration.mark({bidiIsolate: k === null ? null : D(k)})
o("ext.isolateSets", ["api"], a => a.sets.map((set: any[]) =>
  EditorView.bidiIsolatedRanges.of(Decoration.set(set.map((r: any[]) => isoKind(r[2]).range(r[0], r[1])), true))))
const isoData = (xs: readonly any[]): any[] => xs.map(i => [i.from, i.to, i.direction == Direction.RTL ? "rtl" : "ltr", isoData(i.inner)])
o("isolates.of", ["internal"], (a, p) => { const v: EditorView = p.ev(a.view); return isoData(getIsolatedRanges(v, v.state.doc.line(a.line))) })
o("ext.blockWidgetDir", ["api"], () => EditorView.theme({".widget": {direction: "rtl"}}))

// ---- S4 item 4
o("view.bidiCache", ["internal"], (a, p) => ((p.ev(a.view) as any).bidiCache as any[]).map(c =>
  [c.from, c.to, c.dir, c.fresh, isoData(c.isolates)]))

// ---- S4 survivors, part 2
o("deco.replaceSpec", ["api"], a => Decoration.replace({...("widget" in a ? {widget: widgetOf(a.widget, a.height)} : {}),
  ...("block" in a ? {block: a.block} : {}), ...("inclusiveStart" in a ? {inclusiveStart: a.inclusiveStart} : {}),
  ...("inclusiveEnd" in a ? {inclusiveEnd: a.inclusiveEnd} : {})}).range(a.from, a.to))
o("deco.markSpec", ["api"], a => Decoration.mark({attributes: {style: a.style},
  ...("inclusiveStart" in a ? {inclusiveStart: a.inclusiveStart} : {}),
  ...("inclusiveEnd" in a ? {inclusiveEnd: a.inclusiveEnd} : {})}).range(a.from, a.to))

// ---- added by the combinations run of motion (gen-combo.ts)
const fieldRange = (r: any[]) => {
  const [kind] = r
  if (kind == "mark") return (r[3] == null ? Decoration.mark({}) : Decoration.mark({class: r[3]})).range(r[1], r[2])
  if (kind == "isolate") return isoMark(r[3]).range(r[1], r[2])
  if (kind == "widget") return Decoration.widget({widget: new InlineW, side: r[2]}).range(r[1])
  if (kind == "block") return Decoration.widget({widget: new BlockW(r[3]), block: true, side: r[2]}).range(r[1])
  if (kind == "replace") return Decoration.replace({...(r[3] == null ? {} : {widget: widgetOf(r[3], undefined)}), block: !!r[4]}).range(r[1], r[2])
  if (kind == "line") return Decoration.line({...(r[2] == null ? {} : {class: r[2]}), ...(r[3] == null ? {} : {attributes: {dir: r[3]}})}).range(r[1])
  throw new Error("ext.decoField: unknown kind " + kind)
}
o("ext.decoField", ["api"], a => {
  markRead(a.ranges)
  const set = Decoration.set(a.ranges.map(fieldRange), true)
  return StateField.define<DecorationSet>({
    create: () => set,
    update: (v, tr) => v.map(tr.changes),
    provide: f => a.provide.map((name: string) =>
      name == "decorations" ? EditorView.decorations.from(f)
      : name == "atomicRanges" ? EditorView.atomicRanges.from(f, v => () => v)
      : name == "bidiIsolatedRanges" ? EditorView.bidiIsolatedRanges.from(f)
      : (() => { throw new Error("ext.decoField: unknown facet " + name) })())
  })
})

export const run = lang.run
