// Fixture interpreter for chunk `heights` (ferrum-view). Part 1 (heightmap.ts, with the chunk's decoration.ts rows:
// BlockType, WidgetType.estimatedHeight and lineBreaks) wrote it; part 2 (viewstate.ts, the EditorView members of the
// viewport, heights and scaling, dom.ts isScrolledToBottom) extends it. Every fixture in fixtures/heights.jsonl stores
// the `input` this module ran; `run(input)` returns the output written beside it ({"ok": value} or
// {"error": {name, message}}). The generators (oracle/cm6/order.json, entry "heights") only build inputs. The chunk runs
// in the browser runner (order.json `engines`): tools/cm6/browser.ts, a fresh realm per program.
//
// An input is a program or a bare expression in the language of tools/cm6/program.ts (its header: steps, variables,
// `if`, the `out` template, `map`, `try`, `capture`, the values the program builds). The chunk has no setup keys.
// Descriptive keys that no op reads: `engine` (the browser stamp, tools/cm6/browser.ts), `case` (the name of the
// generator's case), `variant` (the text class of the case's document: ascii, astral, crlf, cr, u2028, u2028sep,
// cluster), `seed`, `note`, `test` (the cm6 test case a program follows).
//
// The height map has no public constructor: its ops reach it through `__test` of "@codemirror/view" (index.ts:30, as
// mirrors/cm6/view/test/test-heightmap.ts does) and `heightRelevantDecoChanges` from the package's heightmap module
// (not exported); they are kind `internal`. No view is mounted by part 1's ops: every height is an oracle estimate or
// a number the program passes as a measurement.
//
// Arguments. An argument written `arg` is an <expr> (evaluated) or data (used as it is); `of` and the arguments named
// as expressions are always <expr>. Lists of <expr> are written [expr].
// Positions. (pos) marks an argument or result that is a position, an offset or a length in UTF-16 code units of a
// document the program holds (a Text built by text.of, text.doc, text.replace or changes.apply) and that passes
// between the program and cm6. raw/positions.jsonl gives, per mark, the text it is measured on. Heights,
// tops, pixel values, sides, line numbers, counts of nodes and indexes into a heights array are not positions.
// Harness ops (the language's and `add`) compute on the numbers they are given and are not marked.
//
// Ops of the chunk (result in brackets; "undefined" = the op returns nothing). Kinds in braces.
// values the program builds {harness}
//   add {of: [arg]}                  [the numeric sum of the values]
// text and changes (@codemirror/state) {api}
//   text.of {lines}                  [Text.of(lines)]
//   text.empty {}                    [Text.empty]
//   text.doc {text, lineSeparator?}  [EditorState.create({doc: text}).doc, with extensions
//                                     [EditorState.lineSeparator.of(lineSeparator)] when lineSeparator is present]: a
//                                     document split as the editor splits it (CRLF and lone CR are line breaks)
//   text.replace {of: expr, from: arg, to: arg, insert}   [of.replace(from, to, t), t = Text.empty when insert is an
//                                     empty list, else Text.of(insert)] from (pos), to (pos)
//   text.length {of: expr}           [of.length] result (pos)
//   text.lines {of: expr}            [of.lines]
//   changes.of {changes, length: arg}   [ChangeSet.of(changes, length)]: changes as ChangeSet.of reads them, each
//                                     {from, to?, insert?} with insert a string; from (pos), to (pos), length (pos)
//   changes.empty {length: arg}      [ChangeSet.empty(length)] length (pos)
//   changes.apply {of: expr, doc: expr}   [of.apply(doc)]
// the view's change ranges {internal}
//   changes.ranges {of: expr}        [the ChangedRange objects of of.iterChangedRanges, in its order, as ViewUpdate
//                                     builds update.changedRanges (extension.ts:467-469)] result: fromA (pos) and
//                                     toA (pos) of every member on the document the set applies to, fromB (pos) and
//                                     toB (pos) on the document it gives (the members are instances: no op shows them
//                                     but count; map.applyChanges receives them)
//   changedRange {fromA: arg, toA: arg, fromB: arg, toB: arg}   [new ChangedRange(fromA, toA, fromB, toB)] fromA (pos),
//                                     toA (pos), fromB (pos), toB (pos)
// widgets and decorations {api}
//   widget {key, estimatedHeight?, lineBreaks?, block?, domHeight?}   [a new WidgetType of the chunk's one class HW:
//                                     eq(other) is key == other.key and estimatedHeight == other.estimatedHeight and
//                                     lineBreaks == other.lineBreaks; estimatedHeight and lineBreaks are own properties
//                                     of the instance only when given, else WidgetType's getters answer (-1 and 0,
//                                     decoration.ts:135, :141); toDOM builds a <div> (block) or <span> whose height is
//                                     domHeight px when given (part 2: a drawn height that differs from the estimate),
//                                     else estimatedHeight px when given and >= 0. `key` is a string read only by eq]
//   widget.counted {key, estimatedHeight, lineBreaks?, block?, answers?}   [a new WidgetType of the class CW, HW's eq and toDOM,
//                                     whose estimatedHeight is a getter on the class that answers estimatedHeight and
//                                     counts each call (HW's eq reads it too, and that read counts); lineBreaks as for
//                                     widget] {api, callbacks}. With answers (a list of numbers, the second-sample fix
//                                     run), read k (from 0) answers answers[k], and every read past the list's end its
//                                     last member, in place of estimatedHeight: a client's widget whose estimate changes
//                                     between reads (docs/decisions/ferrum-view.md "2026-12-27 · Q173, Q175, Q176 and
//                                     Q180", point 2)
//   widget.reads {of: expr}          [how many times estimatedHeight of the CW widget of has been read since it was
//                                     built] {harness}
//   deco.widget {widget: expr, side?, block?, inlineOrder?}   [Decoration.widget(spec), the spec holding the keys
//                                     given]
//   deco.replace {widget?: expr, block?, inclusive?, inclusiveStart?, inclusiveEnd?}   [Decoration.replace(spec), the
//                                     spec holding the keys given]
//   deco.mark {class}                [Decoration.mark({class})]
//   deco.line {class}                [Decoration.line({class})]
//   deco.range {of: expr, from: arg, to?: arg}   [of.range(from) or of.range(from, to)] from (pos), to (pos)
//   deco.set {of: [expr], sort?}     [Decoration.set(ranges, sort), sort false when absent]
//   deco.map {of: expr, changes: expr}   [of.map(changes): the set's ranges mapped through the ChangeSet]
//   deco.sides {of: expr}            [{startSide, endSide, point}: the decoration's public fields]
//   blockType {name}                 [BlockType[name]]
// decorations, internal {internal}
//   deco.blockGap {widget?: expr}    [Decoration.replace({block: true, isBlockGap: true, widget?}) (the spec field
//                                     isBlockGap is not in ReplaceDecorationSpec; viewstate.ts's line gaps pass it)]
//   deco.point {of: expr}            [{block, type, heightRelevant} of a PointDecoration: block, the getters type
//                                     (decoration.ts:337-339) and heightRelevant (:342-343)]
// BlockInfo {api}
//   block.info {of: expr}            [{from, length, to, top, height, bottom, type, widget, widgetLineBreaks} read
//                                     through BlockInfo's getters: type the BlockType number, or for a composite the
//                                     list of block.info of its children; widget true when the getter gives a widget,
//                                     else null] from (pos), length (pos), to (pos), and the same fields of every
//                                     child in type, at any depth
//   block.widget {of: expr}          [the BlockInfo's widget getter: the WidgetType object or null (for same)]
//   block.type {of: expr}            [the BlockInfo's type getter as it returns it: a number or the children array
//                                     itself (for same)]
// BlockInfo, internal {internal}
//   block.new {from: arg, length: arg, top: arg, height: arg, content}   [new BlockInfo(from, length, top, height,
//                                     c) (@internal constructor) where content is {count: n} for c = n, {deco: expr}
//                                     for c = the decoration, {children: [expr]} for c = the array of the BlockInfos]
//                                     from (pos), length (pos)
//   block.join {a: expr, b: expr}    [a.join(b)] (@internal)
// HeightOracle {internal}
//   oracle.new {lineWrapping}        [new HeightOracle(lineWrapping)]
//   oracle.setDoc {of: expr, doc: expr}   [of.setDoc(doc): the oracle itself]
//   oracle.set {of: expr, field, value: arg}   [of[field] = value; undefined]: field one of lineHeight, charWidth,
//                                     textHeight, lineLength, lineWrapping (public fields)
//   oracle.fields {of: expr}         [{lineWrapping, lineHeight, charWidth, textHeight, lineLength, samples}: samples =
//                                     the keys of of.heightSamples, as numbers, in the object's key order]
//   oracle.doc {of: expr}            [of.doc: the Text the oracle's line lookups read]
//   oracle.heightForGap {of: expr, from: arg, to: arg}   [of.heightForGap(from, to)] from (pos), to (pos)
//   oracle.heightForLine {of: expr, length: arg}   [of.heightForLine(length)] length (pos)
//   oracle.mustRefreshForWrapping {of: expr, whiteSpace}   [of.mustRefreshForWrapping(whiteSpace)]
//   oracle.mustRefreshForHeights {of: expr, heights: arg}   [of.mustRefreshForHeights(heights); the list is read
//                                     whole: cm6 skips the member after a negative one (heightmap.ts:45-46)]
//   oracle.refresh {of: expr, whiteSpace, lineHeight, charWidth, textHeight, lineLength, knownHeights: arg}
//                                     [of.refresh(whiteSpace, lineHeight, charWidth, textHeight, lineLength,
//                                     knownHeights); knownHeights is read whole: cm6 reads it only when
//                                     the refresh changes something, and skips the member after a negative one
//                                     (heightmap.ts:64-70)]
// MeasuredHeights {internal}
//   measured.new {from: arg, heights: arg, gaps?: arg}   [new MeasuredHeights(from, heights, gaps), gaps null when absent;
//                                     gaps a list of {from, to}, read whole: hasGap reads the
//                                     members its query reaches] from (pos), gaps[*].from (pos), gaps[*].to (pos)
//   measured.more {of: expr}         [of.more]
//   measured.index {of: expr}        [of.index] (an index into heights)
//   measured.setIndex {of: expr, index}   [of.index = index; undefined]
//   measured.hasGap {of: expr, from: arg, to: arg}   [of.hasGap(from, to)] from (pos), to (pos)
// HeightMap {internal}
//   map.empty {}                     [HeightMap.empty()]
//   map.applyChanges {of: expr, decorations: [expr], oldDoc: expr, oracle: expr, changes: expr}
//                                     [of.applyChanges(decorations, oldDoc, oracle, changes)]: changes a list of
//                                     ChangedRange (an expression whose value is the list)
//   map.updateHeight {of: expr, oracle: expr, offset?: arg, force?, measured?: expr}   [of.updateHeight(oracle, offset,
//                                     force, measured) with only the arguments given, in that order (a later one given
//                                     passes the earlier ones absent as undefined)] offset (pos)
//   map.blockAt {of: expr, height: arg, oracle: expr, top: arg, offset: arg}   [of.blockAt(height, oracle, top,
//                                     offset)] offset (pos)
//   map.lineAt {of: expr, value: arg, type, oracle: expr, top: arg, offset: arg}   [of.lineAt(value, QueryType[type],
//                                     oracle, top, offset)], type "ByPos", "ByHeight" or "ByPosNoHeight"; value (pos)
//                                     when type is ByPos or ByPosNoHeight, a height when ByHeight; offset (pos)
//   map.forEachLine {of: expr, from: arg, to: arg, oracle: expr, top: arg, offset: arg}   [the BlockInfos the
//                                     callback of of.forEachLine(from, to, oracle, top, offset, f) receives, in call
//                                     order] from (pos), to (pos), offset (pos); callback: the from (pos) and length
//                                     (pos) of each BlockInfo cm6 passes to f, handed to Program.passed (M114)
//   map.info {of: expr}              [{length, height, size, outdated}] length (pos)
//   map.toString {of: expr}          [of.toString()]: the decimal numbers inside the string are lengths (pos)
//   map.tree {of: expr}              [the node's structure: a branch {node: "branch", break, length, height, size,
//                                     outdated, left, right}; a gap {node: "gap", length, height, outdated,
//                                     singleLine}; a text line {node: "line", length, height, outdated, spaceAbove,
//                                     collapsed, widgetHeight, breaks}; a block {node: "block", length, height,
//                                     outdated, spaceAbove, type} (type the decoration's BlockType); singleLine is the
//                                     SingleLine flag bit (4). The kind is read from the node's own fields: left (a
//                                     branch), collapsed (a line), deco (a block), else a gap] length (pos), collapsed
//                                     (pos), at any depth
//   map.depth {of: expr}             [1 for a leaf, else 1 + the larger depth of left and right, as test-heightmap.ts's
//                                     depth()]
//   map.same {a: expr, b: expr}      [whether a and b are the same node object] {internal, identity}
//   flag.clear {}                    [clearHeightChangeFlag(); undefined]
//   flag.get {}                      [the module's heightChangeFlag (getHeightChangeFlag of __test)]
//   heightRelevantDecoChanges {a: [expr], b: [expr], diff: expr}   [heightRelevantDecoChanges(a, b, diff): the flat
//                                     list from, to, ...] result (pos), every member
//
//
// Part 2: views. A program mounts a view with view.new on the page's <div id="editor"> (600 by 400 px at the page's
// top left, tools/cm6/browser.ts), or builds it detached (mount false). A mounted view measures only when the runner's
// clock moves: view.requestMeasure then clock.advance {ms: 16} runs EditorView.measure in the animation frame, as a
// scroll or resize does in the editor (DOMObserver, domobserver.ts:139-148, calls view.measure; the program is
// synchronous, so the browser's scroll events are not delivered while it runs and only this route measures). Whether
// a measure follows a content redraw (mustMeasureContent, viewstate.ts:274; view.ViewState.measure.B13) is stated by
// the steps: a dispatch or a mount before it leaves the flag set, a measure leaves it false.
// Positions of part 2: (pos) marks a number in UTF-16 code units of the view's document at the time of the step (the
// `doc` of view.new and the changes dispatched since). Heights, tops, pixels, scroll offsets, sizes of line gaps in
// pixels and scales are not positions.
// values the program builds {harness}
//   repeat {text, count}             [text.repeat(count)]
//   log.take {of: expr}              [of.splice(0): the entries an update log holds, which it then drops]
// the page {harness}
//   page.style {prop, value}         [the style property prop of <div id="editor"> set to value; undefined]
//   page.scrollTo {y: arg}           [window.scrollTo(0, y); undefined]
//   page.scrollEditor {top: arg}     [<div id="editor">.scrollTop = top; undefined] (with page.style overflow, the
//                                     editor's scrollable ancestor)
//   page.editorScroll {}             [{scrollTop, scrollHeight, clientHeight} of <div id="editor">]
//   page.window {}                   [{pageYOffset, scrollHeight: documentElement.scrollHeight, innerHeight}]
// extensions, effects and selections {api}
//   ext.lineWrapping {}              [EditorView.lineWrapping]
//   ext.height {px}                  [EditorView.editorAttributes.of({style: "height: <px>px"})]
//   ext.contentAttributes {attrs, asFunction?}   [EditorView.contentAttributes.of(attrs), or of(() => attrs) when
//                                     asFunction is true]
//   ext.decorations {set: expr, asFunction?}   [EditorView.decorations.of(set), or of(() => set) when asFunction]
//   ext.outerDecorations {set: expr} [EditorView.outerDecorations.of(set)]
//   ext.decorationsField {set: expr, outer?}   [a StateField starting at set and mapping it through each
//                                     transaction's changes (set.map(tr.changes), as mirrors/cm6/language/src/fold.ts:105,
//                                     :128 keep their sets), provided to EditorView.decorations, or to
//                                     EditorView.outerDecorations when outer is true: a set that follows the document
//                                     (the combinations generator, gen-combo.ts; Q188)
//   ext.theme {spec}                 [EditorView.theme(spec)]
//   ext.lineSeparator {sep}          [EditorState.lineSeparator.of(sep)]
//   ext.updateLog {log: expr}        [EditorView.updateListener.of(u => log.push({viewportChanged, viewportMoved,
//                                     heightChanged, geometryChanged, docChanged, selectionSet, focusChanged}))]
//                                     {api, callbacks}
//   ext.readProbe {log: expr, height: arg, pos: arg}   [a ViewPlugin whose update, at the first update with
//                                     docChanged, pushes to log {lineBlockAtHeight, elementAtHeight, lineBlockAt,
//                                     contentHeight, viewportLineBlocks}, each the `capture` form ({ok: v} or {error:
//                                     {name, message}}) of view.lineBlockAtHeight(height), view.elementAtHeight(height)
//                                     and view.lineBlockAt(pos) read through block.info, view.contentHeight, and the
//                                     count of view.viewportLineBlocks] pos (pos); the from, length and to of the
//                                     block.info results (pos) {api, callbacks}
//   ext.drawSelection {}             [drawSelection() (draw-selection.ts): among its extensions nativeSelectionHidden.of(true)
//                                     (draw-selection.ts:57), the facet ViewState.update reads (viewstate.ts:262)]
//                                     (part 4's survivor run)
//   effect.appendConfig {ext: expr}  [StateEffect.appendConfig.of(ext)]
//   effect.reconfigureAll {ext: expr}   [StateEffect.reconfigure.of(ext): the whole configuration replaced by ext when
//                                     the transaction applies it] (gen-s5-2.ts's run)
//   effect.scrollIntoView {pos: arg, y?}   [EditorView.scrollIntoView(pos, {y}) ({} when y is absent)] pos (pos)
//   selection.cursor {pos: arg, assoc?}   [EditorSelection.cursor(pos, assoc) (assoc 0 when absent)] pos (pos)
//   selection.range {anchor: arg, head: arg}   [EditorSelection.range(anchor, head)] anchor (pos), head (pos)
//   selection.create {ranges: [expr]}   [EditorSelection.create(ranges)]
// views {api}
//   view.new {doc: arg, extensions: [expr], mount, scrollTo?: expr}   [new EditorView({doc, extensions, parent:
//                                     <div id="editor">}), without parent when mount is false; with scrollTo (an
//                                     effect.scrollIntoView value) as the config's scrollTo when given (part 6's
//                                     survivor run): EditorView's constructor stores it as the scroll target without
//                                     moving the viewport (editorview.ts:206-207)]
//   view.destroy {view: expr}        [view.destroy(); undefined]
//   view.dispatch {view: expr, changes?: arg, selection?: arg, effects?: [expr]}   [view.dispatch({changes,
//                                     selection, effects}) with the keys given; undefined] changes as ChangeSpec reads
//                                     them ({from, to?, insert?} or a list of them): from (pos), to (pos); selection
//                                     an EditorSelection or {anchor, head?}: anchor (pos), head (pos)
//   view.requestMeasure {view: expr} [view.requestMeasure(); undefined]
//   view.focus {view: expr}          [view.focus(); undefined]
//   view.blur {view: expr}           [view.contentDOM.blur(); undefined]: the blur observer (input.ts:903-906) then
//                                     dispatches the focus change after 10 ms of the clock (input.ts:882-888) (part 4's
//                                     survivor run)
//   view.get {view: expr, member}    [view[member] for member one of inView, documentTop, documentPadding, scaleX,
//                                     scaleY, contentHeight, defaultCharacterWidth, defaultLineHeight, lineWrapping,
//                                     textDirection, hasFocus]
//   view.docLength {view: expr}      [view.state.doc.length] result (pos)
//   view.viewport {view: expr}       [{from, to} of view.viewport] result: from (pos), to (pos)
//   view.viewportObject {view: expr} [view.viewport itself (for same)] {api, identity}
//   view.visibleRanges {view: expr}  [view.visibleRanges itself (for same); written as [{from, to}]] result: from
//                                     (pos), to (pos) of every member
//   view.viewportLineBlocks {view: expr}   [view.viewportLineBlocks itself (for same and item; block.info reads a
//                                     member)]
//   view.lineBlockAt {view: expr, pos: arg}   [view.lineBlockAt(pos): the BlockInfo (block.info reads it)] pos (pos)
//   view.lineBlockAtHeight {view: expr, height: arg}   [view.lineBlockAtHeight(height): the BlockInfo]
//   view.elementAtHeight {view: expr, height: arg}   [view.elementAtHeight(height): the BlockInfo]
//   view.moveToLineBoundary {view: expr, pos: arg, forward, includeWrap}   [view.moveToLineBoundary(
//                                     EditorSelection.cursor(pos), forward, includeWrap).head] pos (pos), result (pos)
//   view.scroller {view: expr}       [{scrollTop, scrollLeft, scrollHeight, scrollWidth, clientHeight, clientWidth} of
//                                     view.scrollDOM]
//   view.toBlankDocument {view: expr}   [document.implementation.createHTMLDocument("").body.appendChild(view.dom);
//                                     undefined]: the editor's element moved into a document that has no window
//                                     (defaultView null) {harness} (gen-s5-3.ts's run)
//   view.boxes {view: expr}          [{content: {width, height, layoutWidth, layoutHeight}, editor: {left, right, top,
//                                     bottom}, window: {width, height}}: the bounding rectangle's size of
//                                     view.contentDOM with its offsetWidth and offsetHeight (what getScale reads,
//                                     dom.ts:126-132); the bounding rectangle of view.dom with the page's innerWidth and
//                                     innerHeight (what inWindow reads, viewstate.ts:39-43)] {harness} (gen-s5-3.ts's
//                                     run: the surface's answers a case turns on)
//   view.scroll {view: expr, top?: arg, left?: arg}   [view.scrollDOM.scrollTop = top, scrollLeft = left, for the
//                                     ones given; undefined]
// the view's ViewState and measuring {internal}
//   view.measurePending {view: expr} [view.measureScheduled > -1: a measure is scheduled]
//   vs.get {view: expr, field}       [viewState[field] for field one of pixelViewport (a copy {left, right, top,
//                                     bottom}), inView, paddingTop, paddingBottom, contentDOMWidth, contentDOMHeight,
//                                     editorHeight, editorWidth, scaleX, scaleY, scrollOffset, scrolledToBottom,
//                                     scrollAnchorPos, scrollAnchorHeight, printing, mustMeasureContent,
//                                     defaultTextDirection, mustEnforceCursorAssoc, visibleTop, visibleBottom, docHeight,
//                                     contentHeight; scrollParent as "scrollDOM", "window" (null) or "other";
//                                     scrollTarget as whether it is non-null] scrollAnchorPos (pos, -1 the document's
//                                     end)
//   vs.set {view: expr, field, value}   [viewState[field] = value for field printing or mustMeasureContent; undefined]
//   vs.oracle {view: expr}           [viewState.heightOracle (oracle.fields reads it)]
//   vs.heightMap {view: expr}        [viewState.heightMap (map.info and the other map ops read it)]
//   vs.viewports {view: expr}        [[from, to] of each of viewState.viewports] (pos, both)
//   vs.lineGaps {view: expr}         [viewState.lineGaps itself (for same and item); written as [{from, to, size,
//                                     displaySize}]] from (pos), to (pos) of every member
//   vs.lineGapDeco {view: expr}      [for each range of viewState.lineGapDeco: {from, to, size, vertical,
//                                     estimatedHeight, style}: the widget's size, vertical and estimatedHeight and the
//                                     style attribute of its toDOM()] from (pos), to (pos)
//   vs.scaler {view: expr}           [{scale, big, viewports}: big whether it is a BigScaler, viewports its list of
//                                     {from, to, top, bottom, domTop, domBottom} (null for IdScaler)] from (pos), to
//                                     (pos) of every viewport
//   vs.scalerObject {view: expr}     [viewState.scaler itself (for same)] {internal, identity}
//   vs.scalerMap {view: expr, fn, n: arg}   [viewState.scaler.toDOM(n) or fromDOM(n), fn "toDOM" or "fromDOM"]
//   vs.scrollAnchorAt {view: expr, offset: arg}   [viewState.scrollAnchorAt(offset): the BlockInfo]
//   lineGap.same {a: arg, b: arg}    [LineGap.same(A, B), A and B the LineGaps new LineGap(from, to, size,
//                                     displaySize) of the lists of [from, to, size, displaySize]] from (pos), to (pos)
//                                     of every member
//   lineGap.drawEq {view: expr, a: arg, b: arg}   [A.eq(B), A and B the decorations (the `value` of the Range) that
//                                     new LineGap(from, to, size, displaySize).draw(view.viewState, wrapping) returns for
//                                     the lists a and b of [from, to, size, displaySize, wrapping]: Decoration.eq of two
//                                     replace decorations, which compares their LineGapWidgets with LineGapWidget.eq
//                                     (decoration.ts:346-351, :375-377, :127-129)] a[0], a[1], b[0], b[1] (pos) (part 4's
//                                     survivor run)
//   ext.gapLog {log: expr}           [a ViewPlugin whose update, at each update the view hands its plugins (a
//                                     dispatch, and each pass of EditorView.measure's loop whose update is not empty,
//                                     editorview.ts:469-475), pushes to log the list of [from, to, size, displaySize]
//                                     of view.viewState.lineGaps at that moment] {internal, callbacks} callback: from
//                                     (pos) and to (pos) of each gap, handed to Program.passed (M114) (part 7's
//                                     survivor run: the gaps a pass of the measure loop computed, which a later pass
//                                     replaces)
//
// Browser ops (tools/cm6/page.ts, registered by browserOps): clock.advance (part 2's programs), input.key, input.text,
// input.compose, input.mouse (no program uses them).
import {Language, markRead} from "@harness/program"
import {browserOps} from "@harness/page"
import {Decoration, WidgetType, BlockType, BlockInfo, EditorView, ViewPlugin, drawSelection, __test} from "@codemirror/view"
import {Text, EditorState, ChangeSet, EditorSelection, StateEffect, StateField} from "@codemirror/state"
// not exported by the package: the same module file the package's index.ts loads (esbuild resolves the path, so this
// is the one module instance, with the one heightChangeFlag)
import {heightRelevantDecoChanges} from "../../../../../../.harness/view/cm6/view/src/heightmap"
import {LineGap} from "../../../../../../.harness/view/cm6/view/src/viewstate"

const T = __test as any
const {HeightMap, HeightOracle, MeasuredHeights, QueryType, ChangedRange} = T

const isExpr = (x: any) => !!x && typeof x == "object" && !Array.isArray(x) && ("$" in x || "op" in x)
const val = (p: any, x: any) => { if (isExpr(x)) return p.ev(x); markRead(x); return x }

class HW extends WidgetType {
  constructor(readonly key: string, h: number | undefined, br: number | undefined, readonly block: boolean,
              readonly domHeight?: number) {
    super()
    if (h !== undefined) Object.defineProperty(this, "estimatedHeight", {value: h, enumerable: true})
    if (br !== undefined) Object.defineProperty(this, "lineBreaks", {value: br, enumerable: true})
  }
  eq(other: HW) { return this.key == other.key && this.estimatedHeight == other.estimatedHeight && this.lineBreaks == other.lineBreaks }
  toDOM() {
    const e = document.createElement(this.block ? "div" : "span")
    const h = this.domHeight !== undefined ? this.domHeight : Object.getOwnPropertyDescriptor(this, "estimatedHeight")?.value
    if (h !== undefined && h >= 0) { e.style.display = this.block ? "block" : "inline-block"; e.style.height = h + "px" }
    return e
  }
}

// widget.counted: estimatedHeight is a getter (as client widgets define it), counting the reads cm6 makes
class CW extends HW {
  reads = 0
  constructor(key: string, private readonly h: number, br: number | undefined, block: boolean,
              private readonly answers?: number[]) { super(key, undefined, br, block) }
  get estimatedHeight() {
    const k = this.reads++
    return this.answers ? this.answers[Math.min(k, this.answers.length - 1)] : this.h
  }
}

function info(b: BlockInfo): any {
  const t = b.type
  return {from: b.from, length: b.length, to: b.to, top: b.top, height: b.height, bottom: b.bottom,
          type: Array.isArray(t) ? (t as readonly BlockInfo[]).map(info) : t, widget: b.widget ? true : null,
          widgetLineBreaks: b.widgetLineBreaks}
}

function tree(n: any): any {
  if ("left" in n) return {node: "branch", break: n.break, length: n.length, height: n.height, size: n.size, outdated: n.outdated, left: tree(n.left), right: tree(n.right)}
  if ("collapsed" in n) return {node: "line", length: n.length, height: n.height, outdated: n.outdated, spaceAbove: n.spaceAbove, collapsed: n.collapsed, widgetHeight: n.widgetHeight, breaks: n.breaks}
  if ("deco" in n) return {node: "block", length: n.length, height: n.height, outdated: n.outdated, spaceAbove: n.spaceAbove, type: n.deco ? n.deco.type : null}
  return {node: "gap", length: n.length, height: n.height, outdated: n.outdated, singleLine: (n.flags & 4) > 0}
}
const depth = (n: any): number => n.left ? Math.max(depth(n.left), depth(n.right)) + 1 : 1

const pick = (a: any, keys: string[]) => { const o: any = {}; for (const k of keys) if (k in a) o[k] = a[k]; return o }

export const lang = browserOps(new Language("heights", ["engine", "case", "variant", "seed", "note", "test"]))
const o = (name: string, kinds: any[], run: (a: any, p: any) => any) => lang.op(name, kinds, run)

// values the program builds
o("add", ["harness"], (a, p) => a.of.reduce((s: number, x: any) => s + val(p, x), 0))
// text and changes
o("text.of", ["api"], a => Text.of(a.lines))
o("text.empty", ["api"], () => Text.empty)
o("text.doc", ["api"], a => EditorState.create("lineSeparator" in a ? {doc: a.text, extensions: EditorState.lineSeparator.of(a.lineSeparator)} : {doc: a.text}).doc)
o("text.replace", ["api"], (a, p) => p.ev(a.of).replace(val(p, a.from), val(p, a.to), a.insert.length ? Text.of(a.insert) : Text.empty))
o("text.length", ["api"], (a, p) => p.ev(a.of).length)
o("text.lines", ["api"], (a, p) => p.ev(a.of).lines)
o("changes.of", ["api"], (a, p) => ChangeSet.of(a.changes, val(p, a.length)))
o("changes.empty", ["api"], (a, p) => ChangeSet.empty(val(p, a.length)))
o("changes.apply", ["api"], (a, p) => p.ev(a.of).apply(p.ev(a.doc)))
o("changes.ranges", ["internal"], (a, p) => {
  const out: any[] = []
  p.ev(a.of).iterChangedRanges((fA: number, tA: number, fB: number, tB: number) => out.push(new ChangedRange(fA, tA, fB, tB)))
  return out
})
o("changedRange", ["internal"], (a, p) => new ChangedRange(val(p, a.fromA), val(p, a.toA), val(p, a.fromB), val(p, a.toB)))
// widgets and decorations
o("widget", ["api"], a => new HW(a.key, a.estimatedHeight, a.lineBreaks, !!a.block, a.domHeight))
o("widget.counted", ["api", "callbacks"], a => new CW(a.key, a.estimatedHeight, a.lineBreaks, !!a.block,
  a.answers === undefined ? undefined : (markRead(a.answers), a.answers)))
o("widget.reads", ["harness"], (a, p) => { const w = p.ev(a.of); if (!(w instanceof CW)) throw new Error("widget.reads: not a widget.counted widget"); return w.reads })
o("deco.widget", ["api"], (a, p) => Decoration.widget({widget: p.ev(a.widget), ...pick(a, ["side", "block", "inlineOrder"])}))
o("deco.replace", ["api"], (a, p) => Decoration.replace({...("widget" in a ? {widget: p.ev(a.widget)} : {}), ...pick(a, ["block", "inclusive", "inclusiveStart", "inclusiveEnd"])}))
o("deco.mark", ["api"], a => Decoration.mark({class: a.class}))
o("deco.line", ["api"], a => Decoration.line({class: a.class}))
o("deco.range", ["api"], (a, p) => "to" in a ? p.ev(a.of).range(val(p, a.from), val(p, a.to)) : p.ev(a.of).range(val(p, a.from)))
o("deco.set", ["api"], (a, p) => Decoration.set(p.evs(a.of), !!a.sort))
o("deco.map", ["api"], (a, p) => p.ev(a.of).map(p.ev(a.changes)))
o("deco.sides", ["api"], (a, p) => { const d = p.ev(a.of); return {startSide: d.startSide, endSide: d.endSide, point: d.point} })
o("blockType", ["api"], a => (BlockType as any)[a.name])
o("deco.blockGap", ["internal"], (a, p) => Decoration.replace({block: true, isBlockGap: true, ...("widget" in a ? {widget: p.ev(a.widget)} : {})} as any))
o("deco.point", ["internal"], (a, p) => { const d = p.ev(a.of); return {block: d.block, type: d.type, heightRelevant: d.heightRelevant} })
// BlockInfo
o("block.info", ["api"], (a, p) => info(p.ev(a.of)))
o("block.widget", ["api"], (a, p) => p.ev(a.of).widget)
o("block.type", ["api"], (a, p) => p.ev(a.of).type)
o("block.new", ["internal"], (a, p) => {
  const c = a.content
  const content = "count" in c ? c.count : "deco" in c ? p.ev(c.deco) : p.evs(c.children)
  return new (BlockInfo as any)(val(p, a.from), val(p, a.length), val(p, a.top), val(p, a.height), content)
})
o("block.join", ["internal"], (a, p) => (p.ev(a.a) as any).join(p.ev(a.b)))
// HeightOracle
o("oracle.new", ["internal"], a => new HeightOracle(a.lineWrapping))
o("oracle.setDoc", ["internal"], (a, p) => p.ev(a.of).setDoc(p.ev(a.doc)))
o("oracle.set", ["internal"], (a, p) => {
  if (!["lineHeight", "charWidth", "textHeight", "lineLength", "lineWrapping"].includes(a.field)) throw new Error("oracle.set: no field " + a.field)
  p.ev(a.of)[a.field] = val(p, a.value); return undefined
})
o("oracle.fields", ["internal"], (a, p) => {
  const r = p.ev(a.of)
  return {lineWrapping: r.lineWrapping, lineHeight: r.lineHeight, charWidth: r.charWidth, textHeight: r.textHeight,
          lineLength: r.lineLength, samples: Object.keys(r.heightSamples).map(Number)}
})
o("oracle.doc", ["internal"], (a, p) => p.ev(a.of).doc)
o("oracle.heightForGap", ["internal"], (a, p) => p.ev(a.of).heightForGap(val(p, a.from), val(p, a.to)))
o("oracle.heightForLine", ["internal"], (a, p) => p.ev(a.of).heightForLine(val(p, a.length)))
o("oracle.mustRefreshForWrapping", ["internal"], (a, p) => p.ev(a.of).mustRefreshForWrapping(a.whiteSpace))
o("oracle.mustRefreshForHeights", ["internal"], (a, p) => p.ev(a.of).mustRefreshForHeights(val(p, a.heights)))
o("oracle.refresh", ["internal"], (a, p) => p.ev(a.of).refresh(a.whiteSpace, a.lineHeight, a.charWidth, a.textHeight, a.lineLength, val(p, a.knownHeights)))
// MeasuredHeights
o("measured.new", ["internal"], (a, p) => new MeasuredHeights(val(p, a.from), val(p, a.heights), "gaps" in a ? val(p, a.gaps) : null))
o("measured.more", ["internal"], (a, p) => p.ev(a.of).more)
o("measured.index", ["internal"], (a, p) => p.ev(a.of).index)
o("measured.setIndex", ["internal"], (a, p) => { p.ev(a.of).index = a.index; return undefined })
o("measured.hasGap", ["internal"], (a, p) => p.ev(a.of).hasGap(val(p, a.from), val(p, a.to)))
// HeightMap
o("map.empty", ["internal"], () => HeightMap.empty())
o("map.applyChanges", ["internal"], (a, p) => p.ev(a.of).applyChanges(p.evs(a.decorations), p.ev(a.oldDoc), p.ev(a.oracle), p.ev(a.changes)))
o("map.updateHeight", ["internal"], (a, p) => {
  const m = p.ev(a.of), oracle = p.ev(a.oracle)
  const args: any[] = [oracle]
  const last = "measured" in a ? 3 : "force" in a ? 2 : "offset" in a ? 1 : 0
  if (last >= 1) args.push("offset" in a ? val(p, a.offset) : undefined)
  if (last >= 2) args.push("force" in a ? a.force : undefined)
  if (last >= 3) args.push(p.ev(a.measured))
  return m.updateHeight(...args)
})
o("map.blockAt", ["internal"], (a, p) => p.ev(a.of).blockAt(val(p, a.height), p.ev(a.oracle), val(p, a.top), val(p, a.offset)))
o("map.lineAt", ["internal"], (a, p) => {
  if (!(a.type in QueryType) || typeof QueryType[a.type] != "number") throw new Error("map.lineAt: no query type " + a.type)
  return p.ev(a.of).lineAt(val(p, a.value), QueryType[a.type], p.ev(a.oracle), val(p, a.top), val(p, a.offset))
})
o("map.forEachLine", ["internal"], (a, p) => {
  const out: any[] = []
  p.ev(a.of).forEachLine(val(p, a.from), val(p, a.to), p.ev(a.oracle), val(p, a.top), val(p, a.offset), (b: any) => {
    p.passed("map.forEachLine", [b.from, b.length]); out.push(b) })
  return out
})
o("map.info", ["internal"], (a, p) => { const m = p.ev(a.of); return {length: m.length, height: m.height, size: m.size, outdated: m.outdated} })
o("map.toString", ["internal"], (a, p) => p.ev(a.of).toString())
o("map.tree", ["internal"], (a, p) => tree(p.ev(a.of)))
o("map.depth", ["internal"], (a, p) => depth(p.ev(a.of)))
o("map.same", ["internal", "identity"], (a, p) => p.ev(a.a) === p.ev(a.b))
o("flag.clear", ["internal"], () => { T.clearHeightChangeFlag(); return undefined })
o("flag.get", ["internal"], () => T.getHeightChangeFlag())
o("heightRelevantDecoChanges", ["internal"], (a, p) => heightRelevantDecoChanges(p.evs(a.a), p.evs(a.b), p.ev(a.diff)))

// --- part 2: views
const editorParent = () => document.getElementById("editor")!
const cap = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: {name: e?.name ?? "Error", message: String(e?.message ?? e)}} } }
const VIEW_MEMBERS = ["inView", "documentTop", "documentPadding", "scaleX", "scaleY", "contentHeight", "defaultCharacterWidth",
  "defaultLineHeight", "lineWrapping", "textDirection", "hasFocus"]
const VS_FIELDS = ["inView", "paddingTop", "paddingBottom", "contentDOMWidth", "contentDOMHeight", "editorHeight", "editorWidth",
  "scaleX", "scaleY", "scrollOffset", "scrolledToBottom", "scrollAnchorPos", "scrollAnchorHeight", "printing", "mustMeasureContent",
  "defaultTextDirection", "mustEnforceCursorAssoc", "visibleTop", "visibleBottom", "docHeight", "contentHeight"]
const vsOf = (p: any, x: any) => (p.ev(x) as any).viewState
// values the program builds, the page
o("repeat", ["harness"], a => String(a.text).repeat(a.count))
o("log.take", ["harness"], (a, p) => p.ev(a.of).splice(0))
o("page.style", ["harness"], a => { (editorParent().style as any)[a.prop] = a.value; return undefined })
o("page.scrollTo", ["harness"], (a, p) => { window.scrollTo(0, val(p, a.y)); return undefined })
o("page.scrollEditor", ["harness"], (a, p) => { editorParent().scrollTop = val(p, a.top); return undefined })
o("page.editorScroll", ["harness"], () => { const e = editorParent(); return {scrollTop: e.scrollTop, scrollHeight: e.scrollHeight, clientHeight: e.clientHeight} })
o("page.window", ["harness"], () => ({pageYOffset: window.pageYOffset, scrollHeight: document.documentElement.scrollHeight, innerHeight: window.innerHeight}))
// extensions, effects, selections
o("ext.lineWrapping", ["api"], () => EditorView.lineWrapping)
o("ext.height", ["api"], a => EditorView.editorAttributes.of({style: `height: ${a.px}px`}))
o("ext.contentAttributes", ["api"], a => { const attrs = a.attrs; markRead(attrs); return EditorView.contentAttributes.of(a.asFunction ? () => attrs : attrs) })
o("ext.decorations", ["api"], (a, p) => { const set = p.ev(a.set); return EditorView.decorations.of(a.asFunction ? () => set : set) })
o("ext.outerDecorations", ["api"], (a, p) => EditorView.outerDecorations.of(p.ev(a.set)))
o("ext.decorationsField", ["api"], (a, p) => { const set = p.ev(a.set), facet = a.outer ? EditorView.outerDecorations : EditorView.decorations
  return StateField.define<any>({create: () => set, update: (s, tr) => s.map(tr.changes), provide: f => facet.from(f)}) })
o("ext.theme", ["api"], a => { markRead(a.spec); return EditorView.theme(a.spec) })
o("ext.lineSeparator", ["api"], a => EditorState.lineSeparator.of(a.sep))
o("ext.updateLog", ["api", "callbacks"], (a, p) => { const log = p.ev(a.log); return EditorView.updateListener.of(u => log.push({
  viewportChanged: u.viewportChanged, viewportMoved: u.viewportMoved, heightChanged: u.heightChanged, geometryChanged: u.geometryChanged,
  docChanged: u.docChanged, selectionSet: u.selectionSet, focusChanged: u.focusChanged})) })
o("ext.readProbe", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), height = val(p, a.height), pos = val(p, a.pos)
  let done = false
  return ViewPlugin.define(view => ({update(u: any) {
    if (!u.docChanged || done) return
    done = true
    log.push({lineBlockAtHeight: cap(() => info(view.lineBlockAtHeight(height))), elementAtHeight: cap(() => info(view.elementAtHeight(height))),
      lineBlockAt: cap(() => info(view.lineBlockAt(pos))), contentHeight: cap(() => view.contentHeight),
      viewportLineBlocks: cap(() => view.viewportLineBlocks.length)})
  }}))
})
o("ext.drawSelection", ["api"], () => drawSelection())
o("ext.gapLog", ["internal", "callbacks"], (a, p) => {
  const log = p.ev(a.log)
  return ViewPlugin.define(view => ({update() {
    log.push((view as any).viewState.lineGaps.map((g: any) => [...p.passed("ext.gapLog", [g.from, g.to]), g.size, g.displaySize]))
  }}))
})
o("effect.appendConfig", ["api"], (a, p) => StateEffect.appendConfig.of(p.ev(a.ext)))
o("effect.reconfigureAll", ["api"], (a, p) => StateEffect.reconfigure.of(p.ev(a.ext)))
o("effect.scrollIntoView", ["api"], (a, p) => EditorView.scrollIntoView(val(p, a.pos), "y" in a ? {y: a.y} : {}))
o("selection.cursor", ["api"], (a, p) => EditorSelection.cursor(val(p, a.pos), "assoc" in a ? a.assoc : 0))
o("selection.range", ["api"], (a, p) => EditorSelection.range(val(p, a.anchor), val(p, a.head)))
o("selection.create", ["api"], (a, p) => EditorSelection.create(p.evs(a.ranges)))
// views
o("view.new", ["api"], (a, p) => {
  const config: any = {doc: val(p, a.doc), extensions: p.evs(a.extensions)}
  if (a.mount) config.parent = editorParent()
  if ("scrollTo" in a) config.scrollTo = p.ev(a.scrollTo)
  return new EditorView(config)
})
o("view.destroy", ["api"], (a, p) => { p.ev(a.view).destroy(); return undefined })
o("view.dispatch", ["api"], (a, p) => {
  const spec: any = {}
  if ("changes" in a) spec.changes = val(p, a.changes)
  if ("selection" in a) spec.selection = val(p, a.selection)
  if ("effects" in a) spec.effects = p.evs(a.effects)
  p.ev(a.view).dispatch(spec); return undefined
})
o("view.requestMeasure", ["api"], (a, p) => { p.ev(a.view).requestMeasure(); return undefined })
o("view.focus", ["api"], (a, p) => { p.ev(a.view).focus(); return undefined })
o("view.blur", ["api"], (a, p) => { p.ev(a.view).contentDOM.blur(); return undefined })
o("view.get", ["api"], (a, p) => {
  if (!VIEW_MEMBERS.includes(a.member)) throw new Error("view.get: no member " + a.member)
  return p.ev(a.view)[a.member]
})
o("view.docLength", ["api"], (a, p) => p.ev(a.view).state.doc.length)
o("view.viewport", ["api"], (a, p) => { const v = p.ev(a.view).viewport; return {from: v.from, to: v.to} })
o("view.viewportObject", ["api", "identity"], (a, p) => p.ev(a.view).viewport)
o("view.visibleRanges", ["api"], (a, p) => p.ev(a.view).visibleRanges)
o("view.viewportLineBlocks", ["api"], (a, p) => p.ev(a.view).viewportLineBlocks)
o("view.lineBlockAt", ["api"], (a, p) => p.ev(a.view).lineBlockAt(val(p, a.pos)))
o("view.lineBlockAtHeight", ["api"], (a, p) => p.ev(a.view).lineBlockAtHeight(val(p, a.height)))
o("view.elementAtHeight", ["api"], (a, p) => p.ev(a.view).elementAtHeight(val(p, a.height)))
o("view.moveToLineBoundary", ["api"], (a, p) => p.ev(a.view).moveToLineBoundary(EditorSelection.cursor(val(p, a.pos)), a.forward, a.includeWrap).head)
o("view.scroller", ["api"], (a, p) => { const d = p.ev(a.view).scrollDOM
  return {scrollTop: d.scrollTop, scrollLeft: d.scrollLeft, scrollHeight: d.scrollHeight, scrollWidth: d.scrollWidth, clientHeight: d.clientHeight, clientWidth: d.clientWidth} })
o("view.toBlankDocument", ["harness"], (a, p) => { document.implementation.createHTMLDocument("").body.appendChild(p.ev(a.view).dom); return undefined })
o("view.boxes", ["harness"], (a, p) => {
  const v = p.ev(a.view), c = v.contentDOM.getBoundingClientRect(), e = v.dom.getBoundingClientRect()
  return {content: {width: c.width, height: c.height, layoutWidth: v.contentDOM.offsetWidth, layoutHeight: v.contentDOM.offsetHeight},
    editor: {left: e.left, right: e.right, top: e.top, bottom: e.bottom}, window: {width: window.innerWidth, height: window.innerHeight}}
})
o("view.scroll", ["api"], (a, p) => { const d = p.ev(a.view).scrollDOM
  if ("top" in a) d.scrollTop = val(p, a.top)
  if ("left" in a) d.scrollLeft = val(p, a.left)
  return undefined })
// ViewState
o("view.measurePending", ["internal"], (a, p) => p.ev(a.view).measureScheduled > -1)
o("vs.get", ["internal"], (a, p) => {
  const v = p.ev(a.view), s = v.viewState, f = a.field
  if (f == "pixelViewport") { const r = s.pixelViewport; return {left: r.left, right: r.right, top: r.top, bottom: r.bottom} }
  if (f == "scrollParent") return s.scrollParent === v.scrollDOM ? "scrollDOM" : s.scrollParent === null ? "window" : "other"
  if (f == "scrollTarget") return s.scrollTarget != null
  if (!VS_FIELDS.includes(f)) throw new Error("vs.get: no field " + f)
  return s[f]
})
o("vs.set", ["internal"], (a, p) => {
  if (!["printing", "mustMeasureContent"].includes(a.field)) throw new Error("vs.set: no field " + a.field)
  vsOf(p, a.view)[a.field] = a.value; return undefined
})
o("vs.oracle", ["internal"], (a, p) => vsOf(p, a.view).heightOracle)
o("vs.heightMap", ["internal"], (a, p) => vsOf(p, a.view).heightMap)
o("vs.viewports", ["internal"], (a, p) => vsOf(p, a.view).viewports.map((v: any) => [v.from, v.to]))
o("vs.lineGaps", ["internal"], (a, p) => vsOf(p, a.view).lineGaps)
o("vs.lineGapDeco", ["internal"], (a, p) => {
  const out: any[] = []
  for (let c = vsOf(p, a.view).lineGapDeco.iter(); c.value; c.next()) {
    const w = c.value.spec.widget, d = w.toDOM()
    out.push({from: c.from, to: c.to, size: w.size, vertical: w.vertical, estimatedHeight: w.estimatedHeight, style: d.getAttribute("style")})
  }
  return out
})
o("vs.scaler", ["internal"], (a, p) => { const s = vsOf(p, a.view).scaler
  return {scale: s.scale, big: !!s.viewports, viewports: s.viewports ? s.viewports.map((v: any) => ({from: v.from, to: v.to, top: v.top, bottom: v.bottom, domTop: v.domTop, domBottom: v.domBottom})) : null} })
o("vs.scalerObject", ["internal", "identity"], (a, p) => vsOf(p, a.view).scaler)
o("vs.scalerMap", ["internal"], (a, p) => {
  if (a.fn != "toDOM" && a.fn != "fromDOM") throw new Error("vs.scalerMap: no function " + a.fn)
  return vsOf(p, a.view).scaler[a.fn](val(p, a.n))
})
o("vs.scrollAnchorAt", ["internal"], (a, p) => vsOf(p, a.view).scrollAnchorAt(val(p, a.offset)))
o("lineGap.same", ["internal"], (a, p) => {
  const mk = (l: any[]) => l.map(g => new LineGap(g[0], g[1], g[2], g[3]))
  return LineGap.same(mk(val(p, a.a)), mk(val(p, a.b)))
})
o("lineGap.drawEq", ["internal"], (a, p) => {
  const vs = vsOf(p, a.view)
  const mk = (g: any[]) => new LineGap(g[0], g[1], g[2], g[3]).draw(vs, g[4]).value
  return mk(val(p, a.a)).eq(mk(val(p, a.b)))
})

export const run = lang.run
