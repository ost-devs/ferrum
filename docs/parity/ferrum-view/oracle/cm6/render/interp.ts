// Fixture interpreter for chunk `render` (ferrum-view): theme.ts, attributes.ts and the render model (buildtile.ts,
// tile.ts, docview.ts), with the D7 rows of other files (block wrappers, the attribute and theme facets, the class
// fields of decorations, gutters, layers and dialogs, the widget lifecycle calls). Part 1
// (docs/parity/ferrum-view/cards/spec-auditor.md "render (b), part 1") wrote the ops below up to "Part 2"; part 2
// ("render (b), part 2": the tile builder of buildtile.ts) wrote the ops under "Part 2"; part 3 ("render (b), part
// 3": the tile tree of tile.ts) the ops under "Part 3"; part 4 ("render (b), part 4": docview.ts) the ops under
// "Part 4". Every fixture of docs/parity/ferrum-view/fixtures/render.jsonl stores the `input` this module ran; `run(input)`
// returns the output written beside it. The chunk runs in the page of tools/cm6/browser.ts (oracle/cm6/order.json
// `engines`); the generators are docs/parity/ferrum-view/oracle/cm6/render/gen-1.ts (part 1) to gen-4.ts.
//
// An input is a program or a bare expression of the language of tools/cm6/program.ts (its header: steps, variables,
// `if`, `out`, the language's ops, kinds, ops between steps). The chunk has no setup keys. A program mounts its views
// with `view.mount` on the page's <div id="editor"> (600 x 400 px at the page's top left) and moves the runner's clock
// with `clock.advance`: a view measures only when the clock moves (the measure is an animation frame, one every 16 ms
// of the clock). Every program runs in a fresh realm, so style-mod's class name counter (globalThis[Symbol.for("ͼ")])
// and the names cm6 takes at module load (theme.ts:8 baseThemeID, baseLightID, baseDarkID; draw-selection.ts:130
// hideNativeSelection's theme) start as a page load leaves them.
// Descriptive keys that no op reads: `engine` (the page's stamp, tools/cm6/browser.ts `stamp`), `case` (the case's
// name in the generator), `variant` (the text class of the case's document), `seed`, `note`.
//
// Arguments. An argument written `arg` is an <expr> (evaluated) or data (used as it is, read whole); every other
// argument is data, except those written `expr`, which are always expressions. A transaction spec given as data
// reaches cm6 as it is (`changes`, `selection` as {anchor, head?}); one holding effects is built with `record`.
// Logs. A log is an array the program makes (`list` {of: []}); the callbacks the ops below build push one entry per
// call to it, an array whose first member is a word naming the callback (like a `label`, it shows nothing about cm6);
// the other members are what cm6 passed or what the callback read. `log.take` takes a snapshot and empties it.
// Positions. (pos) marks an argument, result or recorded callback argument that is a position, an offset or a length
// in UTF-16 code units passing between the program and cm6; each has its row in
// docs/parity/ferrum-view/raw/positions.jsonl, which names the text it is measured on. Pixels (rectangles,
// scroll offsets), counts, ranks, line counts and the indexes of elements are not positions.
// Widgets. A widget made by widget.make is named by its `name`; its element's text is that name (toDOM writes it, an
// accepting updateDOM rewrites it), so a logged element is written as its text.
//
// Ops of the chunk (result in brackets; kinds in braces).
// The language's browser ops (tools/cm6/page.ts, registered by browserOps): clock.advance {ms} {harness}; input.key,
//   input.text, input.compose, input.mouse, input.wheel, input.touch (between) {harness}.
// Values the program builds {harness}
//   lines {count, text?}            [count lines, line i being text + i (text "line " when absent), joined by "\n"]
//   num.add {a: arg, b: arg}        [a + b]; (pos) when a is a position (a document position moved by b units)
//   obj.withProto {proto: arg, own: arg}   [Object.assign(Object.create(proto), own): an object whose prototype holds
//                                   the keys of proto]
//   log.take {of: expr}             [a copy of the log; the log is emptied]
//   dom.make {tag}                  [a new detached element of that tag]
// attributes.ts {internal}: the module's functions, not exported by the package
//   attrs.combine {source: arg, target: arg}   [combineAttrs(source, target): the target, mutated]
//   attrs.eq {a: arg, b: arg, ignore?}   [attrsEq(a, b, ignore)]
//   attrs.noAttrs {}                [the shared noAttrs object] {internal, identity}
//   attrs.shape {of: expr}          [{protoIsNull: Object.getPrototypeOf(of) === null, keys: Object.keys(of), frozen:
//                                   Object.isFrozen(of)}]
//   attrs.update {el: expr, prev: arg, attrs: arg}   [updateAttrs(el, prev, attrs): whether it changed anything]
//   dom.attrs {of: expr}            [{name: value} of the element's attributes in DOM order] {api}
// theme.ts and style-mod {internal}
//   theme.ids {}                    [{baseThemeID, baseLightID, baseDarkID, lightDarkIDs}]
//   theme.counter {}                [globalThis[Symbol.for("ͼ")], style-mod's class name counter]
//   theme.build {main: arg, spec: arg, scopes?: arg}   [buildTheme(main, spec, scopes).rules]; scopes "lightDark" is
//                                   theme.ts's lightDarkIDs, any other value is used as given
//   theme.baseRules {}              [the rules of theme.ts's core base theme module]
//   modules.rules {of: expr}        [for each StyleModule of the list, its rules]
// Facets and extensions
//   facet.same {facet}              [EditorView[facet] === the module's facet: "styleModule", "contentAttributes",
//                                   "editorAttributes", "blockWrappers" (extension.ts), "darkTheme" (theme.ts)]
//                                   {internal, identity}
//   ext.facet {facet, value: arg}   [EditorView[facet].of(value)], facet "styleModule", "contentAttributes",
//                                   "editorAttributes", "blockWrappers", "darkTheme", "decorations" {api}
//   ext.internalFacet {facet, value: arg}   [F.of(value)], facet "theme" (theme.ts) or "nativeSelectionHidden"
//                                   (extension.ts) {internal}
//   state.create {doc?: arg, extensions?: [arg]}   [EditorState.create({doc, extensions})] {api}
//   state.facet {state: expr, facet}   [state.facet(EditorView[facet])], the facets of ext.facet {api}
//   state.internalFacet {state: expr, facet}   [state.facet(F)], the facets of ext.internalFacet {internal}
//   ext.prec {level, ext: arg}      [Prec[level](ext)] {api}
//   ext.theme {spec: arg, options?: arg}   [EditorView.theme(spec, options)] {api}
//   ext.baseTheme {spec: arg}       [EditorView.baseTheme(spec)] {api}
//   ext.lineWrapping {}             [EditorView.lineWrapping] {api}
//   ext.drawSelection {}            [drawSelection()] {api}
//   ext.tooltips {}                 [tooltips()] {api}
//   ext.showTooltipNull {}          [showTooltip.of(null)] {api}
//   ext.readOnly {}                 [EditorState.readOnly.of(true)] {api}
//   ext.editable {value}            [EditorView.editable.of(value)] {api}
//   ext.tabSize {size}              [EditorState.tabSize.of(size)] {api}
//   ext.cspNonce {value}            [EditorView.cspNonce.of(value)] {api}
//   ext.lineSeparator {sep}         [EditorState.lineSeparator.of(sep)] {api}
//   ext.exceptionSink {log: expr}   [EditorView.exceptionSink.of(e => log.push(["sink", e.name, e.message]))]
//                                   {api, callbacks}
//   ext.attrsFn {facet, log: expr, name, returns}   [EditorView[facet].of(f)], facet "contentAttributes" or
//                                   "editorAttributes": f(view) pushes [name] and returns null for returns "null", or
//                                   {"data-lines": String(view.state.doc.lines)} for returns "lines" {api, callbacks}
//   ext.wrappersFn {log: expr, name, set: expr}   [EditorView.blockWrappers.of(f)]: f(view) pushes [name, view is an
//                                   EditorView] and returns set {api, callbacks}
//   compartment.make {}             [new Compartment] {api}
//   compartment.of {comp: expr, ext: arg}   [comp.of(ext)] {api}
//   effect.reconfigure {comp: expr, ext: arg}   [comp.reconfigure(ext)] {api}
// Decorations {api}
//   deco.mark {spec: arg}           [Decoration.mark(spec)]
//   deco.line {spec: arg}           [Decoration.line(spec)]
//   deco.widget {widget: expr, side?, block?, inlineOrder?}   [Decoration.widget({widget, side, block, inlineOrder}),
//                                   each key given only when present in the op]
//   deco.replace {widget?: expr, block?, inclusive?, inclusiveStart?, inclusiveEnd?}   [Decoration.replace({widget,
//                                   block, inclusive, inclusiveStart, inclusiveEnd}), each key given only when present]
//   deco.range {of: expr, from, to?}   [of.range(from, to)]; from, to (pos)
//   deco.eq {a: expr, b: expr}      [a.eq(b)]
//   deco.fields {of: expr}          [{attrs, tagName} of a mark decoration] {internal}
//   ext.decorations {ranges: [expr], sort?}   [EditorView.decorations.of(Decoration.set(ranges, sort)), sort true
//                                   when absent]
//   decoField.make {init: [expr]}   [a state field of decorations, starting as Decoration.set(init, true), mapped
//                                   through each transaction's changes and replaced by the value of its own effect]
//   decoField.ext {of: expr}        [the field, providing EditorView.decorations]
//   decoField.set {of: expr, ranges: [expr]}   [the field's effect, replacing its value by Decoration.set(ranges, true)]
//   widget.make {log: expr, cls, name, key?, accepts?, coords?: arg}   [a widget] {api, callbacks}: cls "inline" (class
//                                   W), "other" (class W2, a subclass of W), "block" (class B, a subclass of W whose
//                                   toDOM builds an <hr>); eq is true for another widget with the same key (key: name
//                                   when absent); toDOM pushes ["toDOM", name] and returns an element whose text is
//                                   name; updateDOM(dom, view, from) pushes ["updateDOM", name, dom's text, from's
//                                   name], rewrites dom's text to name when accepts is true, and returns accepts
//                                   (false when absent); destroy(dom) pushes ["destroy", name, dom's text];
//                                   coordsAt(dom, pos, side) pushes ["coordsAt", name, dom's text, pos (pos, a
//                                   number cm6 passes to the widget, recorded through p.passed), side] and returns
//                                   coords (null when absent)
// Block wrappers
//   wrapper.create {spec: arg}      [BlockWrapper.create(spec)] {api}
//   wrapper.fields {of: expr}       [{tagName, attributes, rank, startSide, endSide, point, mapMode}] {internal}
//   wrapper.eq {a: expr, b: expr}   [a.eq(b)] {api}
//   wrapper.range {of: expr, from, to?}   [of.range(from, to)]; from, to (pos) {api}
//   wrapper.set {of: [expr], sort?}   [BlockWrapper.set(ranges) or BlockWrapper.set(ranges, sort)] {api}
//   wrapper.list {of: expr}         [[from (pos), to (pos), tagName] of each range of the set in iteration order]
//                                   {api, internal}
//   wrapperField.make {init: expr}  [a state field of block wrappers starting as init, mapped through each
//                                   transaction's changes and replaced by the value of its own effect] {api}
//   wrapperField.ext {of: expr}     [the field, providing EditorView.blockWrappers] {api}
//   wrapperField.set {of: expr, set: expr}   [the field's effect, replacing its value by set] {api}
//   changes.make {doc: arg, spec: arg}   [EditorState.create({doc}).update({changes: spec}).changes]; spec's from,
//                                   to (pos) and each insert's length {api}
//   rangeset.map {of: expr, changes: expr}   [of.map(changes)] {api}
// Views
//   view.mount {doc?: arg, extensions?: [arg], state?: expr}   [new EditorView({state, parent: <div id="editor">}),
//                                   state given, or EditorState.create({doc, extensions})] {api}
//   view.destroy {view: expr}       [view.destroy(); undefined] {api}
//   view.dispatch {view: expr, spec: arg}   [view.dispatch(spec); undefined]; changes from, to (pos), each insert's
//                                   length; selection anchor, head (pos) {api}
//   view.focus {view: expr}         [view.focus(); undefined] {api}
//   view.blur {view: expr}          [view.contentDOM.blur(); undefined] {api}
//   view.hasFocus {view: expr}      [view.hasFocus] {api}
//   view.themeClasses {view: expr}  [view.themeClasses] {api}
//   view.attrs {view: expr, which}  [{name: value} of the attributes of view.dom (which "editor") or view.contentDOM
//                                   (which "content"), in DOM order] {api}
//   view.attrsModel {view: expr}    [{editor: view.editorAttrs, content: view.contentAttrs}] {internal}
//   view.measureScheduled {view: expr}   [view.measureScheduled > -1] {internal}
//   view.mustMeasure {view: expr}   [view.viewState.mustMeasureContent] {internal}
//   view.setState {view: expr, state: expr}   [view.setState(state); undefined] {api}
//   view.setRoot {view: expr}       [view.setRoot(document); undefined] {api}
//   view.scrollTo {view: expr, top}   [view.scrollDOM.scrollTop = top, then view.measure(); undefined] {api}
//   view.viewport {view: expr}      [[view.viewport.from (pos), view.viewport.to (pos)]] {api}
//   view.html {view: expr}          [view.contentDOM.innerHTML, without <img> elements (cm6's widget buffers) and
//                                   without the text ' contenteditable="false"'] {api}
//   view.line {view: expr, index}   [{name: value} of the attributes of the index-th .cm-line element] {api}
//   view.lineTileAttrs {view: expr, index}   [the attrs of the index-th .cm-line element's tile] {internal}
//   view.wrappers {view: expr, tag}   [for each element of that tag inside view.contentDOM, in document order:
//                                   [its className, the class of its tile's domAttrs]] {api, internal}
//   view.find {view: expr, selector}   [the first element inside view.contentDOM matching selector, or null]
//                                   {api, identity}
//   view.widgetEditable {view: expr, selector}   [the contentEditable of the first element inside view.contentDOM
//                                   matching selector] {api}
//   view.coordsAtPos {view: expr, pos, side?}   [view.coordsAtPos(pos, side) as {left, right, top, bottom} with the
//                                   fields the rectangle has, or null]; pos (pos) {api}
//   view.gutters {view: expr}       [for each .cm-gutter element: [className, the className of each child]] {api}
//   view.layers {view: expr}        [the className of each .cm-layer element of view.scrollDOM] {api}
//   view.dialogs {view: expr}       [the className of each .cm-dialog element of view.dom] {api}
// Styles mounted in the document
//   styles.watch {}                 [a log: every later StyleModule.mount call pushes the number of modules it was
//                                   given] {internal, callbacks}
//   styles.rank {keys}              [for each key, its rank (0-based) among the keys present by the place of its first
//                                   occurrence in the text of the document's style elements, or -1 when absent] {api}
//   styles.nonces {}                [the nonce attribute (or null) of each style element of the document] {api}
// Gutters, layers and dialogs {api}
//   ext.gutter {class?: arg, first?, others?, renderEmpty?}   [gutter({class, lineMarker, renderEmptyElements})]: the
//                                   line marker of the first line (line.from (pos) 0, read through p.passed) has
//                                   elementClass first, every other line's others;
//                                   no lineMarker when both are absent; class absent: the key is left out, class
//                                   {"js_undefined": true}: the key is present with value undefined
//   ext.layer {class: arg}          [layer({above: false, class, markers: () => [], update: () => false})]
//   dialog.show {view: expr, label, class?}   [showDialog(view, {label, class}); undefined]
//   dialog.get {view: expr, name}   [getDialog(view, name)?.dom.className, or null]
// Part 2: the tile builder (buildtile.ts). The model a view draws is the tree of tiles at view.docView.tile; the ops
// below write it as data, leaving out what docs/parity/ferrum-view/raw/units.jsonl drops: the widget buffers
// (WidgetBufferTile) and the <br> an empty line or a line ending in a widget gets (buildtile.ts BreakWidget: a widget
// whose isHidden and editable are both true), and the cut of text into tiles of at most 512 code units (adjacent text
// tiles of one parent are written as one run).
// Tile tree (the result of view.tiles, tile.describe, tileUpdate.run), one entry per tile in document order:
//   {text}                          a run of text tiles: their text, joined
//   {widget, length, flags, breakAfter}   a widget tile: widget is the widget's name (widget.make's name; "null:span"
//                                   and "null:div" for the two NullWidget instances of a replaced range without
//                                   widget; "gap" for a BlockGapWidget), length (pos) the length it covers in the
//                                   document, flags the letters of its widget flags (B Before, A After, S IncStart,
//                                   E IncEnd, K Block), breakAfter whether a line break follows it
//   {line, children, breakAfter}    a line tile: line is its attrs ({name: value})
//   {mark, attrs, children}         a mark tile: mark is the mark's tagName, attrs its attributes
//   {wrapper, attrs, children}      a block wrapper tile: wrapper is the wrapper's tagName, attrs the tile's domAttrs
//                                   (with "cm-wrapper-partial-top" in class when it was built partial)
// Flags given as data (cache.findWidget, widgetTile.make) are written with the same letters, and # for BreakAfter.
// Reuse (cache ops): "full" (Reused.Full: the tile kept) or "dom" (Reused.DOM: its element kept), null for none.
//   view.tiles {view: expr}         [the tile tree of view.docView.tile's children] {internal}
//   view.tileSnapshot {view: expr}  [an opaque record of every tile and DOM node of the view's tree now, buffers and
//                                   <br> widgets included] {internal, identity}
//   view.tilesKept {view: expr, since: expr}   [the tile tree's shape, each entry {kept, children?}: kept "tile" when
//                                   the tile object was in the snapshot since, "element" when only its DOM node was,
//                                   "new" otherwise; for a text run, kept is the list of its text tiles' values]
//                                   {internal, identity}
//   view.widgets {view: expr}       [the widget objects of the view's widget tiles in tree order, <br> widgets left
//                                   out] {internal, identity}
//   widget.fields {of: expr}        [{name (as in the tile tree), isHidden, editable, estimatedHeight, ignoreEvent:
//                                   of.ignoreEvent(a new Event("mousedown"))}] {api}
//   widget.newLike {of: expr, arg}  [new of.constructor(arg): a NullWidget of tag arg, a BlockGapWidget of height arg]
//                                   {internal}
//   widget.compare {a: expr, b: expr}   [a.compare(b)] {api}
//   ext.pluginDecorations {ranges: [expr]}   [ViewPlugin.fromClass(class { deco = Decoration.set(ranges, true) },
//                                   {decorations: p => p.deco})] {api}
//   ext.decorationsFn {ranges: [expr]}   [EditorView.decorations.of(() => Decoration.set(ranges, true))] {api}
//   ext.outerDecorations {ranges: [expr], fn?}   [EditorView.outerDecorations.of(set), set = Decoration.set(ranges,
//                                   true), or of(() => set) when fn is true] {api}
//   tiles.buckets {}                [{WidgetTile, LineTile, TextTile, MarkTile, WidgetBufferTile, BlockWrapperTile,
//                                   DocTile: the static bucket number buildtile.ts gives each class}] {internal}
//   tileUpdate.fresh {view: expr}   [what a new TileUpdate over the view's tree holds before it runs: {oldReused (the
//                                   reuse recorded for the old root), newRoot (its builder's root is not the old one),
//                                   rootChildren, openWidget, openMarks, dir, builder: {pos (pos), wrapperPos (pos),
//                                   lastGapEnd (pos), curLine, lastBlock, afterWidget (each null or "set"),
//                                   wrappers (count)}}] {internal}
//   tileUpdate.run {view: expr, changes: [[fromA, toA, fromB, toB]], decorations}   [runs new TileUpdate(view, view's
//                                   tree, view's block wrapper sets, D, M).run(changes as ChangedRange, null), D and M
//                                   the docView's decorations and dynamicDecorationMap for decorations "view", [] and
//                                   [false] for "none"; {tiles: the tile tree of the root it returns, gotos: the calls
//                                   to the block wrapper cursor's goto, maxGap (pos): the largest pos - wrapperPos of
//                                   the builder at a call of updateBlockWrappers, each read in the wrapped method and
//                                   recorded through p.passed}]; fromA, toA (pos) on the view's
//                                   document, fromB, toB (pos) on the same document (no change applied) {internal}
//   textStream.run {view: expr, ops: [[kind, n]]}   [a TextStream over the view's document (the one a new TileUpdate
//                                   holds) given each op in order: ["skip", len] calls skip(len), ["next", maxLen]
//                                   next(maxLen); the list of next's results (a string, or null for a line break)];
//                                   len, maxLen (pos) on the view's document {internal}
//   cache.make {view: expr}         [a new TileCache for the view (the class read from a TileUpdate)] {internal}
//   cache.textTiles {count}         [count new TextTile objects on new text nodes, texts "t1" to "t<count>"] {internal}
//   widgetTile.make {widget: expr, length, flags}   [new WidgetTile(a new <b> element, length, widget, flags)]; length
//                                   (pos) on no text {internal}
//   cache.add {cache: expr, tiles: expr}   [cache.add(t) for each tile of the list, in order; undefined] {internal}
//   cache.state {cache: expr}       [{texts: the text of each tile of the text bucket in array order, widgets: the
//                                   widget name of each tile of the widget bucket in array order, index: each bucket's
//                                   ring index, dir}] {internal}
//   cache.setDir {cache: expr, dir} [cache.dir = dir; undefined] {internal}
//   cache.findText {cache: expr, notText?}   [cache.find(TextTile, t => t.text != notText when notText is given):
//                                   the tile or null] {internal}
//   cache.findWidget {cache: expr, widget: expr, length, flags}   [cache.findWidget(widget, length, flags): a tile,
//                                   null or undefined]; length (pos) on no text {internal, callbacks}
//   cache.reuse {cache: expr, tile: expr}   [cache.reuse(tile)] {internal}
//   cache.maybeReuse {cache: expr, tile: expr}   [cache.maybeReuse(tile): the tile's DOM node or undefined] {internal}
//   cache.reused {cache: expr}      [the reuse of each tile cache.reused holds, in insertion order] {internal}
//   cache.reusedOf {cache: expr, tile: expr}   [the reuse cache.reused holds for the tile, or null] {internal}
//   tile.describe {of: expr}        [the tile as one entry of the tile tree (a text tile alone), or null] {internal}
//   tile.dom {of: expr}             [of.dom] {internal}
//   tile.flags {of: expr}           [the letters of of.flags, # for BreakAfter] {internal}
//   view.state {view: expr}         [view.state] {api}
// Part 3: the tile tree (tile.ts). A tile is addressed by its path from the document tile: tile.at's path is a list of
// indexes of written children (as the tile tree writes them: widget buffers and <br> widgets not counted, a run of text
// tiles counted once and allowed only when it is one tile). One tile written as data (tile.show, and the tiles in the
// results below): an entry of the tile tree, the document tile as {doc: true}, a widget buffer as {buffer: flags} and
// the <br> widget of an empty line or a line ending in a widget as {br: flags}; buffers and <br> widgets are DROP nodes
// (docs/parity/ferrum-view/raw/units.jsonl) and appear only where cm6 hands one back. A rectangle is {left, right, top,
// bottom} in CSS pixels of the page, or null.
//   tile.at {view: expr, path: [int]}   [the tile at path; [] is view.docView.tile] {internal}
//   tile.show {of: expr}            [the tile as data, or null]; a widget entry's length (pos) {internal}
//   tile.kind {of: expr}            ["doc", "wrapper", "line", "mark", "text", "widget", "buffer" or "br"] {internal}
//   tile.list {of: expr}            [the tile and its descendants depth first, in document order, buffers and <br>
//                                   widgets left out] {internal}
//   tile.pos {of: expr}             [{length (pos), breakAfter, posAtStart (pos), posAtEnd (pos)}] {internal}
//   tile.preds {of: expr}           [{isWidget(), isHidden, isComposite(), isLine(), isText(), isBlock(), covers:
//                                   [covers(-1), covers(1)]}] {internal}
//   tile.posBefore {of: expr, child: expr, start?: arg}   [of.posBefore(child) or of.posBefore(child, start)]; start
//                                   and the result (pos) {internal}
//   tile.posAfter {of: expr, child: expr}   [of.posAfter(child)] (pos) {internal}
//   tile.parent {of: expr}          [of.parent] {internal, identity}
//   tile.root {of: expr}            [of.root] {internal, identity}
//   tile.children {of: expr}        [of.children, the array itself] {internal, identity}
//   tile.lastChild {of: expr}       [of.lastChild] {internal, identity}
//   tile.domAttrs {of: expr}        [of.domAttrs, the object itself] {internal, identity}
//   tile.append {of: expr, child: expr}   [of.append(child); undefined] {internal}
//   tile.destroy {of: expr}         [of.destroy(); undefined] {internal, callbacks}
//   tile.coordsIn {of: expr, pos: arg, side, rtl?}   [of.coordsIn(pos, side) or of.coordsIn(pos, side, rtl) as a
//                                   rectangle]; pos (pos), an offset in the tile {internal}
//   textTile.of {text, node?}       [TextTile.of(text), or TextTile.of(text, a new text node holding node)] {internal}
//   lineTile.start {attrs: arg, dom?, keepAttrs?}   [LineTile.start(attrs), or with a new element of tag dom, and
//                                   keepAttrs when given] {internal}
//   markTile.of {mark: expr, dom?}  [MarkTile.of(mark), or with a new element of tag dom] {internal}
//   wrapperTile.of {wrapper: expr, partial, dom?}   [BlockWrapperTile.of(wrapper, partial), or with a new element of
//                                   tag dom] {internal}
//   doc.blockTiles {view: expr, log: expr, stopAt?, returns?}   [view.docView.tile.blockTiles(f)]: f(tile, pos) pushes
//                                   ["block", the tile, pos (pos)] and returns undefined while pos < stopAt (0 when
//                                   absent), then, by returns: "undefined" (the default) undefined, "null" null, "pos"
//                                   a new {at: pos (pos)} {internal, callbacks}
//   doc.resolveBlock {view: expr, pos: arg, side}   [view.docView.tile.resolveBlock(pos, side) as {tile, offset}];
//                                   pos and offset (pos), and the position in the message "No tile at position <pos>"
//                                   {internal}
//   docView.lineAt {view: expr, pos: arg, side}   [view.docView.lineAt(pos, side): the line, or null]; pos (pos)
//                                   {internal}
//   line.resolveInline {of: expr, pos: arg, side, forCoords?}   [of.resolveInline(pos, side) or with forCoords, as
//                                   {tile, offset}, or null]; pos (pos), an offset from the line's start; offset (pos),
//                                   an offset in the tile found {internal}
//   line.dropBuffers {of: expr}     [the line's widget buffer tiles taken out of its children (their elements stay
//                                   drawn); undefined]: the tree Ferrum keeps (no buffers), on cm6's drawn line
//                                   {internal}
//   pointer.make {of: expr}         [new TilePointer(of)] {internal}
//   pointer.advance {of: expr, dist: arg, side, log?: expr, skip?}   [of.advance(dist, side, walker), the value it
//                                   returns]; dist (pos), a length in the document. With log a walker is passed: skip(t,
//                                   from, to) pushes ["skip", t, from (pos), to (pos)] (offsets in t) and returns false
//                                   when skip is "all", or "composite" and t is composite, else undefined; enter(t)
//                                   pushes ["enter", t], leave(t) ["leave", t], break() ["break"]. Without log no walker
//                                   {internal, callbacks}
//   pointer.state {of: expr}        [{tile, index, beforeBreak, depth: of.parents.length}]: index is the offset in the
//                                   tile (pos) when the tile is a leaf, else the count of written children before
//                                   of.index (a buffer or <br> widget there not counted) {internal}
//   pointer.root {of: expr}         [of.root] {internal, identity}
//   browser.set {chrome?, gecko?, safari?}   [sets those flags of cm6's browser module (browser.ts) for the rest of
//                                   the program; undefined]: the WebKit and Safari branches in Chromium {internal}
//   view.contentDOM {view: expr}    [view.contentDOM] {api}
//   dom.append {parent: expr, child: expr}   [parent.appendChild(child); undefined] {harness}
//   dom.textNode {text}             [a new text node] {harness}
//   dom.rects {of: expr}            [the element's client rectangles] {harness}
//   dom.rect {of: expr}             [the element's bounding rectangle] {harness}
//   dom.nodeName {of: expr}         [of.nodeName] {harness}
//   dom.text {of: expr}             [a text node's value, an element's textContent] {harness}
// widget.make also takes cls "hidden" (class W4, a subclass of W whose isHidden is true) and cls "watch" (class W3, a
// subclass of W whose destroy(dom) pushes ["destroy", name, dom's text, the kind (tile.kind) of the parent of dom's
// tile at that moment, or null]).
// Part 4: the document view (docview.ts). The view's DocView is view.docView. One range of a decoration set as data
// (docView.decorations, docView.editContextFormatting): [from (pos), to (pos), what], what being {gap: height} for a
// block gap widget, the widget's name (as in the tile tree) for a widget, the mark's class or {line: class} when the
// spec has a class, {line: null} for a line decoration without class, "replace" for a replacement without widget, and
// the mark's tagName (or "mark") otherwise. A rectangle is as in Part 3.
//   docView.decorations {view: expr}   [each set of docView.decorations, in order, as a list of ranges] {internal}
//   docView.decoIdentity {view: expr}   [{firstIsFormatting: decorations[0] === docView.editContextFormatting,
//                                   lastIsLineGaps: the last set === view.viewState.lineGapDeco}] {internal, identity}
//   docView.dynamicMap {view: expr}   [a copy of docView.dynamicDecorationMap] {internal}
//   docView.wrapperSets {view: expr}   [for each set of docView.blockWrappers: [from (pos), to (pos), tagName] of each
//                                   range in iteration order] {internal}
//   docView.blockGaps {view: expr}  [for each range of docView.computeBlockGapDeco(): {from (pos), to (pos), height,
//                                   startSide, endSide, block, point, inclusive, isBlockGap}] {internal}
//   docView.editContextFormatting {view: expr}   [{ranges, isNone: the set === Decoration.none}] {internal, identity}
//   effect.editContextFormatting {ranges: [expr]}   [setEditContextFormatting.of(Decoration.set(ranges, true))]
//                                   {internal}
//   docView.spy {view: expr, log: expr}   [wraps the docView's update and updateInner for the rest of the program;
//                                   undefined]: updateInner(changes, composition) pushes ["redraw", [[fromA, toA,
//                                   fromB, toB] of each changed range]] (pos) before it runs, update(u) pushes
//                                   ["update", its result, u.transactions.length] after it runs {internal, callbacks}
//   docView.minWidth {view: expr}   [{minWidth, from (pos), to (pos): docView.minWidthFrom, minWidthTo, flexBasis: the
//                                   style.flexBasis of the document tile's element}] {internal}
//   docView.setMinWidth {view: expr, minWidth?, from?: arg, to?: arg}   [sets the fields given; undefined]; from, to
//                                   (pos) {internal}
//   docView.coordsAt {view: expr, pos: arg, side, rtl?}   [docView.coordsAt(pos, side) or with rtl, as a rectangle];
//                                   pos (pos) {internal}
//   docView.coordsForChar {view: expr, pos: arg}   [docView.coordsForChar(pos) as a rectangle]; pos (pos) {internal}
//   docView.textDirectionAt {view: expr, pos: arg}   [docView.textDirectionAt(pos)]; pos (pos) {internal}
//   docView.measureLines {view: expr, from: arg, to: arg}   [docView.measureVisibleLineHeights({from, to}): the
//                                   heights in pixels]; from, to (pos) {internal}
//   docView.measureTextSize {view: expr}   [docView.measureTextSize()] {internal}
//   docView.scrollIntoView {view: expr, target: expr}   [docView.scrollIntoView(target); undefined] {internal}
//   view.viewports {view: expr}     [[from (pos), to (pos)] of each of view.viewState.viewports] {internal}
//   view.scaleY {view: expr}        [view.scaleY] {api}
//   view.lineBlockAt {view: expr, pos: arg}   [{from (pos), to (pos), top, bottom} of view.lineBlockAt(pos)]; pos
//                                   (pos) {api}
//   view.requestMeasure {view: expr}   [view.requestMeasure(); undefined] {api}
//   view.setScroll {view: expr, top?, left?}   [sets view.scrollDOM.scrollTop and scrollLeft, those given; undefined]
//                                   {api}
//   view.scrollPos {view: expr}     [{top, left}: view.scrollDOM.scrollTop and scrollLeft] {api}
//   view.sizes {view: expr}         [{contentClientWidth: view.contentDOM.clientWidth, scrollClientWidth, offsetWidth,
//                                   offsetHeight: of view.scrollDOM}] {api}
//   view.coordsForChar {view: expr, pos: arg}   [view.coordsForChar(pos) as a rectangle]; pos (pos), and the position
//                                   in the message "No tile at position <pos>" {api}
//   view.textDirectionAt {view: expr, pos: arg}   [view.textDirectionAt(pos)]; pos (pos) {api}
//   view.textDirection {view: expr}   [view.textDirection] {api}
//   view.scrollSnapshot {view: expr}   [view.scrollSnapshot().value: a ScrollTarget] {api}
//   view.docLength {view: expr}     [view.state.doc.length] (pos) {api}
//   ext.decorationsFnLog {log: expr, name, ranges: [expr], fresh?}   [EditorView.decorations.of(f)]: f(view) pushes
//                                   [name] and returns one set Decoration.set(ranges, true) built once, or a new set
//                                   built from ranges at each call when fresh is true {api, callbacks}
//   ext.perLineTextDirection {}     [EditorView.perLineTextDirection.of(true)] {api}
//   ext.scrollHandler {log: expr, name, returns}   [EditorView.scrollHandler.of(f)]: f(view, range, opts) pushes
//                                   [name, range.head (pos), range.anchor (pos), opts.y, opts.x, opts.yMargin,
//                                   opts.xMargin, opts is a ScrollTarget], then returns true (returns "true"), false
//                                   ("false") or throws new Error("boom") ("throw") {api, callbacks}
//   scrollTarget.make {head: arg, anchor?: arg, assoc?, y, x, yMargin, xMargin, isSnapshot?}   [new ScrollTarget(range,
//                                   y, x, yMargin, xMargin, isSnapshot (false when absent)), range
//                                   EditorSelection.range(anchor, head) when anchor is given, else
//                                   EditorSelection.cursor(head, assoc (0 when absent))]; head, anchor (pos) {internal}
//   scrollTarget.fields {of: expr}  [{head (pos), anchor (pos), y, x, yMargin, xMargin, isSnapshot}] {internal}
//   editor.style {prop, value}      [sets that style property of the page's <div id="editor">; undefined] {harness}
//   window.viewport {}              [{exists: whether window.visualViewport exists, innerHeight, height, offsetTop:
//                                   of the visual viewport, null when it does not exist}] {harness}
//   str.repeat {text: arg, count}   [String(text) repeated count times] {harness}
// widget.make also takes tag (the tag of the element toDOM returns, in place of <strong> for an inline widget and <hr>
// for a block widget) and style (that element's style.cssText).
// S4, render matcher part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "render matcher, part 1"; generator
// docs/parity/ferrum-view/oracle/cm6/render/gen-s4.ts):
//   view.toShadow {view: expr}      [moves view.dom into the shadow root of a new <div> appended to the page's body and
//                                   calls view.setRoot(that shadow root); undefined] {api}
//   styles.adopted {view: expr, keys}   [for the view's root (view.root): {adopted: root.adoptedStyleSheets.length,
//                                   styleElements: the number of <style> elements inside the root, keys: for each key
//                                   whether the text of some rule of the root's adopted sheets contains it}] {api}
//   styles.sameAdopted {a: expr, b: expr}   [the first adopted sheet of view a's root === that of view b's root]
//                                   {api, identity}
//   view.computed {view: expr, selector, prop, pseudo?, index?}   [getComputedStyle(e, pseudo).getPropertyValue(prop):
//                                   e the element at index (0 when absent) among those inside view.dom matching selector,
//                                   in document order; pseudo ("::before", "::after" or "::selection") the pseudo-element
//                                   of e read in its place] {api}
// ext.gutter also takes eq (true: the markers' eq returns true for any other marker, so two markers of the op's class
//   compare equal) and byLines (true: the elementClass is first or others followed by "-" and the document's line
//   count when lineMarker is called).
// S4, render matcher part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "render matcher, part 2"; generator
// docs/parity/ferrum-view/oracle/cm6/render/gen-s4-2.ts):
//   tileUpdate.spy {log: expr}      [wraps TileUpdate.prototype.run for the rest of the program: each call pushes
//                                   ["run", changes as [[fromA, toA, fromB, toB]] (pos), the composition's range as
//                                   [fromA, toA, fromB, toB] (pos) or null], both recorded through p.passed, then
//                                   runs the original; during that call the update's cache.clear pushes ["clear",
//                                   the number of tiles in all buckets before it empties them]; undefined]
//                                   {internal, callbacks}
//   cache.clear {cache: expr}       [calls the cache's clear(); undefined] {internal}
// S4, render matcher part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "render matcher, part 3"; generator
// docs/parity/ferrum-view/oracle/cm6/render/gen-s4-3.ts):
//   tile.domFlags {of: expr}        [{synced, attrsDirty}: whether of.flags holds TileFlag.Synced (2) and
//                                   TileFlag.AttrsDirty (4), the two DOM flags tile.flags leaves out] {internal}
//   tile.sync {of: expr}            [of.sync(); undefined]: writes the tile's attributes (when AttrsDirty), its text (a
//                                   text tile) and its children into its element {internal}
//   tile.addBreak {of: expr}        [of.flags |= TileFlag.BreakAfter; undefined]: a flag the builder sets only on lines
//                                   and block widgets (buildtile.ts:151), given here to a composite {internal}
//   dom.setAttr {of: expr, name, value}   [of.setAttribute(name, value); undefined] {harness}
// S4, render matcher part 4 (docs/parity/ferrum-view/cards/spec-auditor.md "render matcher, part 4"; generator
// docs/parity/ferrum-view/oracle/cm6/render/gen-s4-4.ts):
//   observer.pending {view: expr}   [view.observer.pendingRecords().length: the mutation records the view's observer
//                                   has not processed, moved from its MutationObserver into its queue (where they
//                                   stay for its next flush)] {internal}
//   observer.flush {view: expr}     [view.observer.flush(): reads the queued records and the DOM selection and applies
//                                   what they change; its result] {internal}
//   observer.gaps {view: expr}      [{observing: whether view.observer.gapIntersection exists, gaps: for each element
//                                   of view.observer.gaps, {gap: whether its tile (Tile.get) is a widget tile holding a
//                                   BlockGapWidget, parent: the kind of that tile's parent ("doc", "wrapper", other:
//                                   its constructor name), height: the element's style.height}}] {internal}
//   dom.watchStyle {of: expr}       [a MutationObserver watching of's style attribute with old values] {harness}
//   dom.styleLog {of: expr}         [the values the watched style attribute held, in order: the old value of each
//                                   record not yet taken, then its value now (null when absent); the records are
//                                   taken] {harness}
//   view.contentHeight {view: expr}   [view.contentHeight] {api}
//   view.docText {view: expr}       [view.state.doc.toString()] {api}
//   view.mainSelection {view: expr}   [{anchor (pos), head (pos)} of view.state.selection.main] {api}
//   docView.state {view: expr}      [{forceSelection: docView.forceSelection, hasComposition: [from (pos), to (pos)]
//                                   of docView.hasComposition, or null}] {internal}
//   docView.spySelection {view: expr, log: expr}   [wraps the docView's updateSelection for the rest of the program;
//                                   undefined]: each call pushes ["updateSelection", docView.forceSelection when it is
//                                   called, mustRead, fromPointer] before it runs {internal, callbacks}
//   selection.range {anchor: arg, head: arg}   [EditorSelection.range(anchor, head)]; anchor, head (pos) {api}
//   selection.undirectional {from: arg, to: arg}   [EditorSelection.undirectionalRange(from, to)]; from, to (pos) {api}
//   selection.fields {of: expr}     [{from (pos), to (pos), anchor (pos), head (pos), assoc, empty, undirectional} of
//                                   the selection range] {api}
//   scrollTarget.ofRange {range: expr, y, x, yMargin, xMargin}   [new ScrollTarget(range, y, x, yMargin, xMargin)]
//                                   {internal}
//   dom.spyScrollIntoView {log: expr}   [wraps Element.prototype.scrollIntoView for the rest of the program; undefined]:
//                                   each call pushes ["scrollIntoView", the element's class attribute, its text, the
//                                   argument, [window.scrollY, visualViewport.offsetTop] before the original runs, the
//                                   same pair after it] {harness, callbacks}
//   window.visual {}                [{offsetLeft, offsetTop, width, height} of window.visualViewport, with
//                                   scrollX and scrollY of the window] {harness}
//   view.rangeRects {view: expr, from: arg, to: arg}   [the client rectangles of a DOM Range from view.domAtPos(from)
//                                   to view.domAtPos(to)]; from, to (pos) {api}
// S4 item 4, render part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "render part 2, item 4"; generator
// docs/parity/ferrum-view/oracle/cm6/render/gen-fix-2.ts):
// ext.attrsFn also takes returns "undefined" (f returns undefined), "false" (false), "empty" ("") and "zero" (0).
//   view.update {view: expr}        [view.update([]): an update with no transaction; undefined] {api}
//   obj.set {of: expr, key, value}  [of[key] = value; undefined] {harness}
//   obj.freeze {of: expr}           [Object.freeze(of): the same object] {harness}
//   view.lineBlocks {view: expr}    [for each block of view.viewportLineBlocks: {from (pos), to (pos), top, height,
//                                   type}: type is the name of its BlockType ("Text", "WidgetBefore", "WidgetAfter",
//                                   "WidgetRange"), or, for a block joined from several, the list of its parts in the
//                                   same form] {api}
// S4 survivors, render part 4 (docs/parity/ferrum-view/cards/spec-auditor.md "render part 4, survivors: docview.ts
// lines 61 to 150"; generator docs/parity/ferrum-view/oracle/cm6/render/gen-mut-3.ts):
// widget.make also takes cls "focusing" (class W5, a subclass of W whose toDOM(view) pushes ["toDOM", name] and returns
//   an element whose text is name followed by an <input>; a blur event on that input pushes ["blur", name] and calls
//   view.focus(), as a client's handler may; the browser fires blur synchronously when the sync moves the focused
//   input's element, so the handler runs inside the redraw).
//   dom.focus {of: expr}            [of.focus(); undefined] {harness}
// S4 survivors, render part 5 (docs/parity/ferrum-view/cards/spec-auditor.md "render part 5, survivors: docview.ts
// lines 359 to 559"; generator docs/parity/ferrum-view/oracle/cm6/render/gen-mut-4.ts):
//   window.noVisualViewport {}      [defines window.visualViewport as an own property of value null for the rest of the
//                                   program, as in a browser without the Visual Viewport API; undefined] {harness}
// S4 survivors, render part 7 (docs/parity/ferrum-view/cards/spec-auditor.md "render part 7, survivors: tile.ts lines
// 373 to 562"; generator docs/parity/ferrum-view/oracle/cm6/render/gen-mut-6.ts):
// widget.make also takes coordsSeq: arg (a list of rectangles or nulls, in place of coords): coordsAt returns its
//   members in turn, one per call, and its last member at every call after that, as a client's coordsAt whose answer
//   depends on what it saw before may; each call is logged as with coords.
// S4 second sample, render (docs/parity/ferrum-view/cards/spec-auditor.md "render, second sample"; generator
// docs/parity/ferrum-view/oracle/cm6/render/gen-fix-s2.ts):
// ext.gutter also takes markers: [[cls, from]] (config.markers returns RangeSet.of the markers of class M with that
//   elementClass at each from (pos), in the order given; the set is built once, at the op).
//   ext.gutterLineClass {markers: [[cls, from]]}   [gutterLineClass.of(RangeSet.of the markers of class M with that
//                                   elementClass at each from (pos))] {api}
// widgetTile.make also takes other: a list of names among "Synced", "AttrsDirty" and "Composition" (TileFlag 2, 4 and
//   8, the flags the letters leave out), set in the new tile's flags beside flags.
//   tile.otherFlags {of: expr}      [the names among "Synced", "AttrsDirty" and "Composition" whose TileFlag of.flags
//                                   holds, in that order] {internal}
//   tile.hiddenWalk {of: expr}      [for the tile and each of its descendants, depth first in document order, widget
//                                   buffers and <br> widgets included: [kind (as tile.kind), the widget's name (as in
//                                   the tile tree) for a widget tile, the text for a text tile, else null, isHidden]]
//                                   {internal}
// Row 364 of raw/render-mutants.jsonl (docview.ts:79), the program of input's F1164 (docs/parity/ferrum-view/
// oracle/cm6/input/interp.ts, its ops input.set and internal.applyChange):
//   ext.allowMultiple {}            [EditorState.allowMultipleSelections.of(true)] {api}
//   selection.create {ranges: [[anchor, head]], main?}   [EditorSelection.create(each range, main (0 when absent))];
//                                   anchor, head (pos) {api}
//   view.selectionRanges {view: expr}   [{main: the main index, ranges: [anchor (pos), head (pos)] of each range}]
//                                   {api}
//   input.set {view: expr, field, value}   [view.inputState[field] = value; undefined]: field "composing" only, the
//                                   state a composition sets (-1 none, 0 started) {internal}
//   internal.applyChange {view: expr, from, to, text, sel?}   [applyDOMChangeInner(view, {from, to, insert:
//                                   Text.of(text.split("\n"))}, sel as EditorSelection.single(sel[0], sel[1]) or
//                                   null when absent): the change a DOM change reads, applied as cm6 applies it];
//                                   from, to, sel (pos), on the view's document; text's length {internal}
//   view.domSelection {view: expr}  [view.observer.selectionRange's focus as [the focus node's text (a text node's
//                                   value, an element's textContent), focusOffset (pos), an offset in that node], or
//                                   null without a focus node] {internal}
// S4 combinations rollout, render (docs/parity/ferrum-view/cards/spec-auditor.md "render combination generator";
// generator docs/parity/ferrum-view/oracle/cm6/render/gen-combo.ts): the sets a program's mapped fields hold, read from
// the field the view's state holds (Q188):
//   decoField.read {view: expr, of: expr}   [view.state.field(of's field) as a list of ranges [from (pos), to (pos),
//                                   what], what as in Part 4's ranges] {api}
//   wrapperField.read {view: expr, of: expr}   [[from (pos), to (pos), tagName] of each range of
//                                   view.state.field(of's field) in iteration order] {api}
import {EditorView, Decoration, WidgetType, BlockWrapper, GutterMarker, gutter, layer, showDialog, getDialog,
  drawSelection, tooltips, showTooltip, ViewPlugin, BlockType, gutterLineClass} from "@codemirror/view"
import {EditorState, StateEffect, StateField, Compartment, Prec, RangeSet, EditorSelection, Text} from "@codemirror/state"
import {combineAttrs, attrsEq, noAttrs, updateAttrs as updateAttrsFn} from "../../../../../../.harness/view/cm6/view/src/attributes"
import {theme, darkTheme, buildTheme, baseThemeID, baseLightID, baseDarkID, lightDarkIDs, baseTheme}
  from "../../../../../../.harness/view/cm6/view/src/theme"
import {nativeSelectionHidden, styleModule, contentAttributes, editorAttributes, blockWrappers}
  from "../../../../../../.harness/view/cm6/view/src/extension"
import {Tile, TextTile, WidgetTile, LineTile, MarkTile, BlockWrapperTile, WidgetBufferTile, DocTile, TilePointer}
  from "../../../../../../.harness/view/cm6/view/src/tile"
import browser from "../../../../../../.harness/view/cm6/view/src/browser"
import {BlockGapWidget, TileUpdate} from "../../../../../../.harness/view/cm6/view/src/buildtile"
import {ChangedRange, ScrollTarget, setEditContextFormatting} from "../../../../../../.harness/view/cm6/view/src/extension"
import {StyleModule} from "../../../../../../.harness/view/node_modules/style-mod/src/style-mod.js"
import {applyDOMChangeInner} from "../../../../../../.harness/view/cm6/view/src/domchange"
import {Language, Program, markRead} from "@harness/program"
import {browserOps} from "@harness/page"

export const lang = browserOps(new Language("render", ["engine", "case", "variant", "seed", "note"]))
export const run = lang.run
const o = (name: string, kinds: any[], fn: (a: any, p: Program) => any) => lang.op(name, kinds, fn)

const isExpr = (x: any) => !!x && typeof x == "object" && !Array.isArray(x) && ("$" in x || "op" in x)
/** An `arg`: an expression's value, or the data as it is (read whole). */
const A = (p: Program, x: any) => { if (isExpr(x)) return p.ev(x); markRead(x); return x }
const editorParent = () => document.getElementById("editor")!
const attrsOf = (el: Element) => Object.fromEntries(Array.from(el.attributes).map(x => [x.name, x.value]))

// ---- values
o("lines", ["harness"], a => { const t = a.text ?? "line "; return Array.from({length: a.count}, (_, i) => t + i).join("\n") })
o("num.add", ["harness"], (a, p) => A(p, a.a) + A(p, a.b))
o("obj.withProto", ["harness"], (a, p) => Object.assign(Object.create(A(p, a.proto)), A(p, a.own)))
o("log.take", ["harness"], (a, p) => { const l = p.ev(a.of), c = l.slice(); l.length = 0; return c })
o("dom.make", ["harness"], a => document.createElement(a.tag))

// ---- attributes.ts
o("attrs.combine", ["internal"], (a, p) => combineAttrs(A(p, a.source), A(p, a.target)))
o("attrs.eq", ["internal"], (a, p) => attrsEq(A(p, a.a), A(p, a.b), a.ignore))
o("attrs.noAttrs", ["internal", "identity"], () => noAttrs)
o("attrs.shape", ["internal"], (a, p) => { const v = p.ev(a.of); return {protoIsNull: Object.getPrototypeOf(v) === null, keys: Object.keys(v), frozen: Object.isFrozen(v)} })
o("attrs.update", ["internal"], (a, p) => updateAttrsFn(p.ev(a.el), A(p, a.prev), A(p, a.attrs)))
o("dom.attrs", ["api"], (a, p) => attrsOf(p.ev(a.of)))

// ---- theme.ts
o("theme.ids", ["internal"], () => ({baseThemeID, baseLightID, baseDarkID, lightDarkIDs}))
o("theme.counter", ["internal"], () => (globalThis as any)[Symbol.for("ͼ")])
o("theme.build", ["internal"], (a, p) => {
  const scopes = "scopes" in a ? (a.scopes === "lightDark" ? lightDarkIDs : A(p, a.scopes)) : undefined
  return (buildTheme(A(p, a.main), A(p, a.spec), scopes) as any).rules
})
o("theme.baseRules", ["internal"], () => (baseTheme as any).rules)
o("modules.rules", ["internal"], (a, p) => p.ev(a.of).map((m: any) => m.rules))

// ---- facets and extensions
const internalFacets: Record<string, any> = {styleModule, contentAttributes, editorAttributes, blockWrappers, darkTheme}
const apiFacet = (name: string) => {
  if (!["styleModule", "contentAttributes", "editorAttributes", "blockWrappers", "darkTheme", "decorations"].includes(name)) throw new Error("render: not a facet of ext.facet: " + name)
  return (EditorView as any)[name]
}
const ownFacet = (name: string) => {
  if (name == "theme") return theme
  if (name == "nativeSelectionHidden") return nativeSelectionHidden
  throw new Error("render: not a facet of ext.internalFacet: " + name)
}
o("facet.same", ["internal", "identity"], a => { if (!(a.facet in internalFacets)) throw new Error("render: facet.same: " + a.facet); return (EditorView as any)[a.facet] === internalFacets[a.facet] })
o("ext.facet", ["api"], (a, p) => apiFacet(a.facet).of(A(p, a.value)))
o("ext.internalFacet", ["internal"], (a, p) => ownFacet(a.facet).of(A(p, a.value)))
o("state.create", ["api"], (a, p) => {
  const c: any = {}
  if ("doc" in a) c.doc = A(p, a.doc)
  if ("extensions" in a) c.extensions = a.extensions.map((x: any) => A(p, x))
  return EditorState.create(c)
})
o("state.facet", ["api"], (a, p) => p.ev(a.state).facet(apiFacet(a.facet)))
o("state.internalFacet", ["internal"], (a, p) => p.ev(a.state).facet(ownFacet(a.facet)))
o("ext.prec", ["api"], (a, p) => (Prec as any)[a.level](A(p, a.ext)))
o("ext.theme", ["api"], (a, p) => "options" in a ? EditorView.theme(A(p, a.spec), A(p, a.options)) : EditorView.theme(A(p, a.spec)))
o("ext.baseTheme", ["api"], (a, p) => EditorView.baseTheme(A(p, a.spec)))
o("ext.lineWrapping", ["api"], () => EditorView.lineWrapping)
o("ext.drawSelection", ["api"], () => drawSelection())
o("ext.tooltips", ["api"], () => tooltips())
o("ext.showTooltipNull", ["api"], () => showTooltip.of(null))
o("ext.readOnly", ["api"], () => EditorState.readOnly.of(true))
o("ext.editable", ["api"], a => EditorView.editable.of(a.value))
o("ext.tabSize", ["api"], a => EditorState.tabSize.of(a.size))
o("ext.cspNonce", ["api"], a => EditorView.cspNonce.of(a.value))
o("ext.lineSeparator", ["api"], a => EditorState.lineSeparator.of(a.sep))
o("ext.exceptionSink", ["api", "callbacks"], (a, p) => { const log = p.ev(a.log); return EditorView.exceptionSink.of((e: any) => { log.push(["sink", e?.name, String(e?.message ?? e)]) }) })
o("ext.attrsFn", ["api", "callbacks"], (a, p) => {
  if (a.facet != "contentAttributes" && a.facet != "editorAttributes") throw new Error("render: ext.attrsFn facet " + a.facet)
  const log = p.ev(a.log), name = a.name, returns = a.returns
  const falsy: Record<string, any> = {null: null, undefined: undefined, false: false, empty: "", zero: 0}
  if (!(returns in falsy) && returns != "lines") throw new Error("render: ext.attrsFn returns " + returns)
  return (EditorView as any)[a.facet].of((view: EditorView) => { log.push([name]); return returns in falsy ? falsy[returns] : {"data-lines": String(view.state.doc.lines)} })
})
o("ext.wrappersFn", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, set = p.ev(a.set)
  return EditorView.blockWrappers.of((view: EditorView) => { log.push([name, view instanceof EditorView]); return set })
})
o("compartment.make", ["api"], () => new Compartment)
o("compartment.of", ["api"], (a, p) => p.ev(a.comp).of(A(p, a.ext)))
o("effect.reconfigure", ["api"], (a, p) => p.ev(a.comp).reconfigure(A(p, a.ext)))

// ---- decorations
o("deco.mark", ["api"], (a, p) => Decoration.mark(A(p, a.spec)))
o("deco.line", ["api"], (a, p) => Decoration.line(A(p, a.spec)))
o("deco.widget", ["api"], (a, p) => {
  const spec: any = {widget: p.ev(a.widget)}
  if ("side" in a) spec.side = a.side
  if ("block" in a) spec.block = a.block
  if ("inlineOrder" in a) spec.inlineOrder = a.inlineOrder
  return Decoration.widget(spec)
})
o("deco.replace", ["api"], (a, p) => {
  const spec: any = {}
  if ("widget" in a) spec.widget = p.ev(a.widget)
  if ("block" in a) spec.block = a.block
  for (const k of ["inclusive", "inclusiveStart", "inclusiveEnd"]) if (k in a) spec[k] = a[k]
  return Decoration.replace(spec)
})
o("deco.range", ["api"], (a, p) => "to" in a ? p.ev(a.of).range(A(p, a.from), A(p, a.to)) : p.ev(a.of).range(A(p, a.from)))
o("deco.eq", ["api"], (a, p) => p.ev(a.a).eq(p.ev(a.b)))
o("deco.fields", ["internal"], (a, p) => { const d = p.ev(a.of); return {attrs: d.attrs, tagName: d.tagName} })
o("ext.decorations", ["api"], (a, p) => EditorView.decorations.of(Decoration.set(a.ranges.map((x: any) => p.ev(x)), "sort" in a ? a.sort : true)))
o("decoField.make", ["api"], (a, p) => {
  const init = a.init.map((x: any) => p.ev(x)), effect = StateEffect.define<any>()
  const field = StateField.define<any>({
    create: () => Decoration.set(init, true),
    update(v, tr) { v = v.map(tr.changes); for (const e of tr.effects) if (e.is(effect)) v = e.value; return v },
    provide: f => EditorView.decorations.from(f)
  })
  return {field, effect}
})
o("decoField.ext", ["api"], (a, p) => p.ev(a.of).field)
o("decoField.set", ["api"], (a, p) => p.ev(a.of).effect.of(Decoration.set(a.ranges.map((x: any) => p.ev(x)), true)))

class W extends WidgetType {
  constructor(readonly log: any[], readonly name: string, readonly key: string, readonly accepts: boolean, readonly coords: any,
              readonly tag: string | null = null, readonly css: string | null = null) { super() }
  eq(other: W) { return other.key == this.key }
  /** The element of toDOM: tag (default dflt) and style cssText when given (part 4). */
  el(dflt: string) { const s = document.createElement(this.tag ?? dflt); s.textContent = this.name; if (this.css != null) s.style.cssText = this.css; return s }
  toDOM() { this.log.push(["toDOM", this.name]); return this.el("strong") }
  updateDOM(dom: HTMLElement, _view: EditorView, from: any) {
    this.log.push(["updateDOM", this.name, dom.textContent, from?.name ?? null])
    if (this.accepts) dom.textContent = this.name
    return this.accepts
  }
  destroy(dom: HTMLElement) { this.log.push(["destroy", this.name, dom.textContent]) }
  /** The program that made the widget (widget.make): coordsAt hands the position cm6 passes it through p.passed (M114). */
  prog: Program | null = null
  coordsAt(dom: HTMLElement, pos: number, side: number) {
    this.log.push(["coordsAt", this.name, dom.textContent, this.prog ? this.prog.passed("widget.make", pos) : pos, side])
    if (this.seq) return this.seq.length > 1 ? this.seq.shift() : this.seq[0]
    return this.coords
  }
  /** coordsSeq of widget.make (part 7): the answers coordsAt gives in turn, the last one repeated. */
  seq: any[] | null = null
}
class W2 extends W {}
class B extends W {
  toDOM() { this.log.push(["toDOM", this.name]); return this.el("hr") }
}
o("widget.make", ["api", "callbacks"], (a, p) => {
  const cls = a.cls == "inline" ? W : a.cls == "other" ? W2 : a.cls == "block" ? B : a.cls == "watch" ? W3 : a.cls == "hidden" ? W4 : a.cls == "focusing" ? W5 : null
  if (!cls) throw new Error("render: widget.make cls " + a.cls)
  const w = new cls(p.ev(a.log), a.name, a.key ?? a.name, a.accepts ?? false, "coords" in a ? A(p, a.coords) : null, a.tag ?? null, a.style ?? null)
  w.prog = p
  if ("coordsSeq" in a) w.seq = [...A(p, a.coordsSeq)]
  return w
})

// ---- block wrappers
o("wrapper.create", ["api"], (a, p) => BlockWrapper.create(A(p, a.spec)))
o("wrapper.fields", ["internal"], (a, p) => { const w = p.ev(a.of); return {tagName: w.tagName, attributes: w.attributes, rank: w.rank, startSide: w.startSide, endSide: w.endSide, point: w.point, mapMode: w.mapMode} })
o("wrapper.eq", ["api"], (a, p) => p.ev(a.a).eq(p.ev(a.b)))
o("wrapper.range", ["api"], (a, p) => "to" in a ? p.ev(a.of).range(A(p, a.from), A(p, a.to)) : p.ev(a.of).range(A(p, a.from)))
o("wrapper.set", ["api"], (a, p) => { const r = a.of.map((x: any) => p.ev(x)); return "sort" in a ? BlockWrapper.set(r, a.sort) : BlockWrapper.set(r) })
o("wrapper.list", ["api", "internal"], (a, p) => { const out: any[] = []; for (let c = p.ev(a.of).iter(); c.value; c.next()) out.push([c.from, c.to, c.value.tagName]); return out })
o("wrapperField.make", ["api"], (a, p) => {
  const init = p.ev(a.init), effect = StateEffect.define<any>()
  const field = StateField.define<any>({
    create: () => init,
    update(v, tr) { v = v.map(tr.changes); for (const e of tr.effects) if (e.is(effect)) v = e.value; return v },
    provide: f => EditorView.blockWrappers.from(f)
  })
  return {field, effect}
})
o("wrapperField.ext", ["api"], (a, p) => p.ev(a.of).field)
o("wrapperField.set", ["api"], (a, p) => p.ev(a.of).effect.of(p.ev(a.set)))
o("changes.make", ["api"], (a, p) => EditorState.create({doc: A(p, a.doc)}).update({changes: A(p, a.spec)}).changes)
o("rangeset.map", ["api"], (a, p) => (p.ev(a.of) as RangeSet<any>).map(p.ev(a.changes)))

// ---- views
o("view.mount", ["api"], (a, p) => {
  let state
  if ("state" in a) state = p.ev(a.state)
  else {
    const c: any = {}
    if ("doc" in a) c.doc = A(p, a.doc)
    if ("extensions" in a) c.extensions = a.extensions.map((x: any) => A(p, x))
    state = EditorState.create(c)
  }
  return new EditorView({state, parent: editorParent()})
})
o("view.destroy", ["api"], (a, p) => { p.ev(a.view).destroy(); return undefined })
o("view.dispatch", ["api"], (a, p) => { p.ev(a.view).dispatch(A(p, a.spec)); return undefined })
o("view.focus", ["api"], (a, p) => { p.ev(a.view).focus(); return undefined })
o("view.blur", ["api"], (a, p) => { p.ev(a.view).contentDOM.blur(); return undefined })
o("view.hasFocus", ["api"], (a, p) => p.ev(a.view).hasFocus)
o("view.themeClasses", ["api"], (a, p) => p.ev(a.view).themeClasses)
o("view.attrs", ["api"], (a, p) => {
  const v = p.ev(a.view)
  if (a.which != "editor" && a.which != "content") throw new Error("render: view.attrs which " + a.which)
  return attrsOf(a.which == "editor" ? v.dom : v.contentDOM)
})
o("view.attrsModel", ["internal"], (a, p) => { const v = p.ev(a.view); return {editor: v.editorAttrs, content: v.contentAttrs} })
o("view.measureScheduled", ["internal"], (a, p) => p.ev(a.view).measureScheduled > -1)
o("view.mustMeasure", ["internal"], (a, p) => p.ev(a.view).viewState.mustMeasureContent)
o("view.setState", ["api"], (a, p) => { p.ev(a.view).setState(p.ev(a.state)); return undefined })
o("view.setRoot", ["api"], (a, p) => { p.ev(a.view).setRoot(document); return undefined })
o("view.toShadow", ["api"], (a, p) => {
  const v = p.ev(a.view), host = document.createElement("div")
  document.body.appendChild(host)
  const root = host.attachShadow({mode: "open"})
  root.appendChild(v.dom)
  v.setRoot(root)
  return undefined
})
o("styles.adopted", ["api"], (a, p) => {
  const root: any = p.ev(a.view).root
  const sheets: CSSStyleSheet[] = Array.from(root.adoptedStyleSheets ?? [])
  const text = sheets.map(s => Array.from(s.cssRules).map(r => r.cssText).join("\n")).join("\n")
  return {adopted: sheets.length, styleElements: root.querySelectorAll("style").length, keys: a.keys.map((k: string) => text.includes(k))}
})
o("view.computed", ["api"], (a, p) => {
  const el = p.ev(a.view).dom.querySelectorAll(a.selector)[a.index ?? 0]
  if (!el) throw new Error(`render: view.computed: no element at ${a.index ?? 0} matches ${a.selector}`)
  return ("pseudo" in a ? getComputedStyle(el, a.pseudo) : getComputedStyle(el)).getPropertyValue(a.prop)
})
o("styles.sameAdopted", ["api", "identity"], (a, p) => {
  const x: any = p.ev(a.a).root, y: any = p.ev(a.b).root
  return (x.adoptedStyleSheets ?? [])[0] === (y.adoptedStyleSheets ?? [])[0]
})
o("view.scrollTo", ["api"], (a, p) => { const v = p.ev(a.view); v.scrollDOM.scrollTop = a.top; v.measure(); return undefined })
o("view.viewport", ["api"], (a, p) => { const v = p.ev(a.view); return [v.viewport.from, v.viewport.to] })
o("view.html", ["api"], (a, p) => p.ev(a.view).contentDOM.innerHTML.replace(/<img[^>]*>/g, "").replace(/ contenteditable="false"/g, ""))
o("view.line", ["api"], (a, p) => attrsOf(p.ev(a.view).contentDOM.querySelectorAll(".cm-line")[a.index]))
o("view.lineTileAttrs", ["internal"], (a, p) => (p.ev(a.view).contentDOM.querySelectorAll(".cm-line")[a.index] as any).cmTile.attrs)
o("view.wrappers", ["api", "internal"], (a, p) => Array.from(p.ev(a.view).contentDOM.querySelectorAll(a.tag)).map((el: any) => [el.className, el.cmTile?.domAttrs?.class ?? null]))
o("view.find", ["api", "identity"], (a, p) => p.ev(a.view).contentDOM.querySelector(a.selector))
o("view.widgetEditable", ["api"], (a, p) => (p.ev(a.view).contentDOM.querySelector(a.selector) as HTMLElement).contentEditable)
o("view.coordsAtPos", ["api"], (a, p) => {
  const r = "side" in a ? p.ev(a.view).coordsAtPos(A(p, a.pos), a.side) : p.ev(a.view).coordsAtPos(A(p, a.pos))
  return r ? Object.fromEntries(["left", "right", "top", "bottom"].filter(k => k in r).map(k => [k, (r as any)[k]])) : null
})
o("view.gutters", ["api"], (a, p) => Array.from(p.ev(a.view).dom.querySelectorAll(".cm-gutter")).map((g: any) => [g.className, Array.from(g.children).map((c: any) => c.className)]))
o("view.layers", ["api"], (a, p) => Array.from(p.ev(a.view).scrollDOM.querySelectorAll(".cm-layer")).map((l: any) => l.className))
o("view.dialogs", ["api"], (a, p) => Array.from(p.ev(a.view).dom.querySelectorAll(".cm-dialog")).map((d: any) => d.className))

// ---- styles in the document
o("styles.watch", ["internal", "callbacks"], () => {
  const log: number[] = [], orig = (StyleModule as any).mount
  ;(StyleModule as any).mount = function (root: any, modules: any, options: any) {
    log.push(Array.isArray(modules) ? modules.length : 1)
    return orig.call(this, root, modules, options)
  }
  return log
})
o("styles.rank", ["api"], a => {
  const text = Array.from(document.querySelectorAll("style")).map(s => s.textContent).join("\n")
  const at = a.keys.map((k: string) => text.indexOf(k))
  const present = at.filter((i: number) => i >= 0).sort((x: number, y: number) => x - y)
  return at.map((i: number) => i < 0 ? -1 : present.indexOf(i))
})
o("styles.nonces", ["api"], () => Array.from(document.querySelectorAll("style")).map(s => s.getAttribute("nonce")))

// ---- gutters, layers, dialogs
class M extends GutterMarker { constructor(readonly c: string) { super(); this.elementClass = c } }
class ME extends M { eq(_other: any) { return true } }
o("ext.gutter", ["api"], (a, p) => {
  const config: any = {}
  if ("class" in a) config.class = A(p, a.class)
  if ("first" in a || "others" in a) {
    const first = a.first ?? "", others = a.others ?? "", C = a.eq ? ME : M, byLines = a.byLines
    config.lineMarker = (v: any, line: any) => { const c = p.passed("ext.gutter", line.from) == 0 ? first : others; return new C(byLines ? c + "-" + v.state.doc.lines : c) }
  }
  if ("renderEmpty" in a) config.renderEmptyElements = a.renderEmpty
  if ("markers" in a) { const set = gutterSet(a.markers); config.markers = () => set }
  return gutter(config)
})
function gutterSet(ms: [string, number][]) { return RangeSet.of(ms.map(([c, from]) => new M(c).range(from))) }
o("ext.gutterLineClass", ["api"], a => gutterLineClass.of(gutterSet(a.markers)))
o("ext.layer", ["api"], (a, p) => layer({above: false, class: A(p, a.class), markers: () => [], update: () => false}))
o("dialog.show", ["api"], (a, p) => {
  const c: any = {label: a.label}
  if ("class" in a) c.class = a.class
  showDialog(p.ev(a.view), c); return undefined
})
o("dialog.get", ["api"], (a, p) => getDialog(p.ev(a.view), a.name)?.dom.className ?? null)


// ---- Part 2: the tile builder (buildtile.ts)
const FLAG_LETTERS: [number, string][] = [[1, "#"], [16, "B"], [32, "A"], [64, "S"], [128, "E"], [256, "K"]]
const flagStr = (f: number, withBreak = false) => FLAG_LETTERS.filter(([b, l]) => (withBreak || l != "#") && (f & b)).map(([, l]) => l).join("")
const flagNum = (s: string) => { let f = 0; for (const c of s) { const e = FLAG_LETTERS.find(([, l]) => l == c); if (!e) throw new Error("render: flag letter " + c); f |= e[0] } return f }
const reuseName = (r: any) => r === 1 ? "full" : r === 2 ? "dom" : r === undefined ? null : "?" + r
function widgetName(w: any): string {
  if (w instanceof BlockGapWidget) return "gap"
  if (w instanceof W) return w.name
  if (typeof w.tag == "string" && w.isHidden) return "null:" + w.tag
  return "?"
}
const isBrWidget = (t: any) => t instanceof WidgetTile && t.widget.isHidden && t.widget.editable
/** The children of a composite tile as the tile tree writes them: buffers and <br> widgets left out, adjacent text
 * tiles joined into one run (a list of the text tiles). */
function runs(children: readonly any[]): any[][] {
  const out: any[][] = []
  for (const c of children) {
    if (c instanceof WidgetBufferTile || isBrWidget(c)) continue
    const last = out[out.length - 1]
    if (c instanceof TextTile && last && last[0] instanceof TextTile) last.push(c)
    else out.push([c])
  }
  return out
}
function describeRun(run: any[]): any {
  const t = run[0]
  if (t instanceof TextTile) return {text: run.map(x => x.text).join("")}
  if (t instanceof WidgetTile) return {widget: widgetName(t.widget), length: t.length, flags: flagStr(t.flags), breakAfter: !!(t.flags & 1)}
  const children = runs(t.children).map(describeRun)
  if (t instanceof LineTile) return {line: {...t.attrs}, children, breakAfter: !!(t.flags & 1)}
  if (t instanceof MarkTile) return {mark: t.mark.tagName, attrs: {...t.mark.attrs}, children}
  if (t instanceof BlockWrapperTile) return {wrapper: t.wrapper.tagName, attrs: {...t.domAttrs}, children}
  return {unknown: t.constructor.name}
}
const tileTree = (root: any) => runs(root.children).map(describeRun)
const rootOf = (v: any) => v.docView.tile
o("view.tiles", ["internal"], (a, p) => tileTree(rootOf(p.ev(a.view))))
o("view.tileSnapshot", ["internal", "identity"], (a, p) => {
  const tiles = new Set<any>(), doms = new Set<any>()
  const walk = (t: any) => { tiles.add(t); doms.add(t.dom); for (const c of t.children) walk(c) }
  walk(rootOf(p.ev(a.view)))
  return {tiles, doms}
})
o("view.tilesKept", ["internal", "identity"], (a, p) => {
  const snap = p.ev(a.since)
  const kept = (t: any) => snap.tiles.has(t) ? "tile" : snap.doms.has(t.dom) ? "element" : "new"
  const keptRun = (run: any[]): any => {
    const t = run[0]
    if (t instanceof TextTile) return {kept: run.map(kept)}
    if (t instanceof WidgetTile) return {kept: kept(t)}
    return {kept: kept(t), children: runs(t.children).map(keptRun)}
  }
  return runs(rootOf(p.ev(a.view)).children).map(keptRun)
})
o("view.widgets", ["internal", "identity"], (a, p) => {
  const out: any[] = []
  const walk = (t: any) => { if (t instanceof WidgetTile && !isBrWidget(t)) out.push(t.widget); for (const c of t.children) walk(c) }
  walk(rootOf(p.ev(a.view)))
  return out
})
o("widget.fields", ["api"], (a, p) => {
  const w = p.ev(a.of)
  return {name: widgetName(w), isHidden: w.isHidden, editable: w.editable, estimatedHeight: w.estimatedHeight, ignoreEvent: w.ignoreEvent(new Event("mousedown"))}
})
o("widget.newLike", ["internal"], (a, p) => new (p.ev(a.of).constructor)(A(p, a.arg)))
o("widget.compare", ["api"], (a, p) => p.ev(a.a).compare(p.ev(a.b)))
o("ext.pluginDecorations", ["api"], (a, p) => {
  const ranges = a.ranges.map((x: any) => p.ev(x))
  return ViewPlugin.fromClass(class { deco = Decoration.set(ranges, true) }, {decorations: (v: any) => v.deco})
})
o("ext.decorationsFn", ["api"], (a, p) => { const set = Decoration.set(a.ranges.map((x: any) => p.ev(x)), true); return EditorView.decorations.of(() => set) })
o("ext.outerDecorations", ["api"], (a, p) => {
  const set = Decoration.set(a.ranges.map((x: any) => p.ev(x)), true)
  return a.fn === true ? EditorView.outerDecorations.of(() => set) : (void a.fn, EditorView.outerDecorations.of(set))
})
o("tiles.buckets", ["internal"], () => Object.fromEntries(([["WidgetTile", WidgetTile], ["LineTile", LineTile], ["TextTile", TextTile], ["MarkTile", MarkTile],
  ["WidgetBufferTile", WidgetBufferTile], ["BlockWrapperTile", BlockWrapperTile], ["DocTile", DocTile]] as [string, any][]).map(([n, c]) => [n, c.bucket])))
const newUpdate = (v: any, deco: "view" | "none" = "view") => {
  const dv = v.docView
  return new TileUpdate(v, dv.tile, dv.blockWrappers, deco == "view" ? dv.decorations : [], deco == "view" ? dv.dynamicDecorationMap : [false]) as any
}
const setOrNull = (x: any) => x == null ? null : "set"
o("tileUpdate.fresh", ["internal"], (a, p) => {
  const v = p.ev(a.view), tu = newUpdate(v), b = tu.builder
  return {oldReused: reuseName(tu.cache.reused.get(rootOf(v))), newRoot: b.root !== rootOf(v), rootChildren: b.root.children.length,
    openWidget: tu.openWidget, openMarks: tu.openMarks, dir: tu.cache.dir,
    builder: {pos: b.pos, wrapperPos: b.wrapperPos, lastGapEnd: b.lastGapEnd, curLine: setOrNull(b.curLine), lastBlock: setOrNull(b.lastBlock),
      afterWidget: setOrNull(b.afterWidget), wrappers: b.wrappers.length}}
})
o("tileUpdate.run", ["internal"], (a, p) => {
  if (a.decorations != "view" && a.decorations != "none") throw new Error("render: tileUpdate.run decorations " + a.decorations)
  const v = p.ev(a.view), tu = newUpdate(v, a.decorations)
  let gotos = 0, maxGap = 0
  const cur = tu.builder.blockWrappers, g = cur.goto
  cur.goto = function (...args: any[]) { gotos++; return g.apply(this, args) }
  const ubw = tu.builder.updateBlockWrappers
  tu.builder.updateBlockWrappers = function () { maxGap = Math.max(maxGap, p.passed("tileUpdate.run", this.pos - this.wrapperPos)); return ubw.call(this) }
  const root = tu.run(a.changes.map((c: number[]) => new ChangedRange(c[0], c[1], c[2], c[3])), null)
  return {tiles: tileTree(root), gotos, maxGap}
})
o("textStream.run", ["internal"], (a, p) => {
  const ts = newUpdate(p.ev(a.view)).text, out: any[] = []
  for (const [kind, n] of a.ops) {
    if (kind == "skip") ts.skip(n)
    else if (kind == "next") out.push(ts.next(n))
    else throw new Error("render: textStream.run op " + kind)
  }
  return out
})
o("cache.make", ["internal"], (a, p) => { const v = p.ev(a.view); return new (newUpdate(v).cache.constructor)(v) })
o("cache.textTiles", ["internal"], a => Array.from({length: a.count}, (_, i) => new TextTile(document.createTextNode("t" + (i + 1)), "t" + (i + 1))))
const OTHER_FLAGS: [number, string][] = [[2, "Synced"], [4, "AttrsDirty"], [8, "Composition"]]
const otherNum = (xs: string[] | undefined) => (xs ?? []).reduce((f, x) => { const e = OTHER_FLAGS.find(([, n]) => n == x); if (!e) throw new Error("render: flag name " + x); return f | e[0] }, 0)
o("widgetTile.make", ["internal"], (a, p) => new WidgetTile(document.createElement("b"), a.length, p.ev(a.widget), flagNum(a.flags) | otherNum(a.other)))
o("tile.otherFlags", ["internal"], (a, p) => { const f = p.ev(a.of).flags; return OTHER_FLAGS.filter(([b]) => f & b).map(([, n]) => n) })
o("cache.add", ["internal"], (a, p) => { const c = p.ev(a.cache); for (const t of p.ev(a.tiles)) c.add(t); return undefined })
o("cache.state", ["internal"], (a, p) => {
  const c = p.ev(a.cache)
  return {texts: c.buckets[(TextTile as any).bucket].map((t: any) => t.text), widgets: c.buckets[(WidgetTile as any).bucket].map((t: any) => widgetName(t.widget)),
    index: c.index.slice(), dir: c.dir}
})
o("cache.setDir", ["internal"], (a, p) => { p.ev(a.cache).dir = a.dir; return undefined })
o("cache.findText", ["internal"], (a, p) => {
  const c = p.ev(a.cache), not = a.notText
  return "notText" in a ? c.find(TextTile, (t: any) => t.text != not) : c.find(TextTile)
})
o("cache.findWidget", ["internal", "callbacks"], (a, p) => p.ev(a.cache).findWidget(p.ev(a.widget), a.length, flagNum(a.flags)))
o("cache.reuse", ["internal"], (a, p) => p.ev(a.cache).reuse(p.ev(a.tile)))
o("cache.maybeReuse", ["internal"], (a, p) => p.ev(a.cache).maybeReuse(p.ev(a.tile)))
o("cache.reused", ["internal"], (a, p) => Array.from(p.ev(a.cache).reused.values()).map(reuseName))
o("cache.reusedOf", ["internal"], (a, p) => reuseName(p.ev(a.cache).reused.get(p.ev(a.tile))))
o("tile.describe", ["internal"], (a, p) => { const t = p.ev(a.of); return t ? describeRun([t]) : null })
o("tile.dom", ["internal"], (a, p) => p.ev(a.of).dom)
o("tile.flags", ["internal"], (a, p) => flagStr(p.ev(a.of).flags, true))
o("view.state", ["api"], (a, p) => p.ev(a.view).state)


// ---- Part 3: the tile tree (tile.ts)
const BROWSER_FLAGS = ["chrome", "gecko", "safari"]
class W3 extends W {
  destroy(dom: HTMLElement) { const t = (dom as any).cmTile; this.log.push(["destroy", this.name, dom.textContent, t && t.parent ? tileKind(t.parent) : null]) }
}
class W4 extends W { get isHidden() { return true } }
/** S4 survivors, render part 4: a widget whose toDOM calls view.focus() while the redraw that builds it runs. */
class W5 extends W {
  toDOM(view: EditorView) {
    this.log.push(["toDOM", this.name])
    const el = this.el("strong"), input = document.createElement("input")
    input.addEventListener("blur", () => { this.log.push(["blur", this.name]); view.focus() })
    el.appendChild(input)
    return el
  }
}
o("dom.focus", ["harness"], (a, p) => { p.ev(a.of).focus(); return undefined })
function tileKind(t: any): string {
  if (t instanceof DocTile) return "doc"
  if (t instanceof BlockWrapperTile) return "wrapper"
  if (t instanceof LineTile) return "line"
  if (t instanceof MarkTile) return "mark"
  if (t instanceof TextTile) return "text"
  if (t instanceof WidgetBufferTile) return "buffer"
  if (t instanceof WidgetTile) return isBrWidget(t) ? "br" : "widget"
  return "?"
}
/** One tile as data: as an entry of the tile tree, the document tile as {doc: true}, a widget buffer as {buffer:
 * flags}, the line-end <br> widget as {br: flags} (both DROP nodes, written only where cm6 hands one back). */
function showTile(t: any): any {
  if (t == null) return null
  if (t instanceof DocTile) return {doc: true}
  if (t instanceof WidgetBufferTile) return {buffer: flagStr(t.flags)}
  if (isBrWidget(t)) return {br: flagStr(t.flags)}
  return describeRun([t])
}
/** The child of a composite at index i of its written children (runs(): buffers and <br> widgets left out). */
function writtenChild(t: any, i: number): any {
  const r = runs(t.children)[i]
  if (!r) throw new Error("render: tile.at: no child " + i)
  if (r.length > 1) throw new Error("render: tile.at: a text run of several tiles")
  return r[0]
}
const rectOf = (r: any) => r ? Object.fromEntries(["left", "right", "top", "bottom"].filter(k => k in r).map(k => [k, r[k]])) : null
o("tile.at", ["internal"], (a, p) => { let t = rootOf(p.ev(a.view)); for (const i of a.path) t = writtenChild(t, i); return t })
o("tile.show", ["internal"], (a, p) => showTile(p.ev(a.of)))
o("tile.kind", ["internal"], (a, p) => tileKind(p.ev(a.of)))
o("tile.hiddenWalk", ["internal"], (a, p) => {
  const out: any[] = []
  const walk = (t: any) => {
    const k = tileKind(t)
    out.push([k, k == "widget" ? widgetName(t.widget) : k == "text" ? t.text : null, t.isHidden])
    if (t.children) for (const c of t.children) walk(c)
  }
  walk(p.ev(a.of))
  return out
})
o("tile.list", ["internal"], (a, p) => {
  const out: any[] = []
  const walk = (t: any) => {
    out.push(t)
    for (const r of runs(t.children)) { if (r.length > 1) throw new Error("render: tile.list: a text run of several tiles"); walk(r[0]) }
  }
  walk(p.ev(a.of))
  return out
})
o("tile.pos", ["internal"], (a, p) => { const t = p.ev(a.of); return {length: t.length, breakAfter: t.breakAfter, posAtStart: t.posAtStart, posAtEnd: t.posAtEnd} })
o("tile.preds", ["internal"], (a, p) => {
  const t = p.ev(a.of)
  return {isWidget: t.isWidget(), isHidden: t.isHidden, isComposite: t.isComposite(), isLine: t.isLine(), isText: t.isText(), isBlock: t.isBlock(),
    covers: [t.covers(-1), t.covers(1)]}
})
o("tile.posBefore", ["internal"], (a, p) => { const t = p.ev(a.of), c = p.ev(a.child); return "start" in a ? t.posBefore(c, A(p, a.start)) : t.posBefore(c) })
o("tile.posAfter", ["internal"], (a, p) => p.ev(a.of).posAfter(p.ev(a.child)))
o("tile.parent", ["internal", "identity"], (a, p) => p.ev(a.of).parent)
o("tile.root", ["internal", "identity"], (a, p) => p.ev(a.of).root)
o("tile.children", ["internal", "identity"], (a, p) => p.ev(a.of).children)
o("tile.lastChild", ["internal", "identity"], (a, p) => p.ev(a.of).lastChild)
o("tile.domAttrs", ["internal", "identity"], (a, p) => p.ev(a.of).domAttrs)
o("tile.append", ["internal"], (a, p) => { p.ev(a.of).append(p.ev(a.child)); return undefined })
o("tile.destroy", ["internal", "callbacks"], (a, p) => { p.ev(a.of).destroy(); return undefined })
o("tile.coordsIn", ["internal"], (a, p) => {
  const t = p.ev(a.of), pos = A(p, a.pos)
  return rectOf("rtl" in a ? t.coordsIn(pos, a.side, a.rtl) : t.coordsIn(pos, a.side))
})
o("textTile.of", ["internal"], a => "node" in a ? TextTile.of(a.text, document.createTextNode(a.node)) : TextTile.of(a.text))
o("lineTile.start", ["internal"], (a, p) => {
  const attrs = A(p, a.attrs)
  if (!("dom" in a)) { void a.keepAttrs; return LineTile.start(attrs) }
  return "keepAttrs" in a ? LineTile.start(attrs, document.createElement(a.dom), a.keepAttrs) : LineTile.start(attrs, document.createElement(a.dom))
})
o("markTile.of", ["internal"], (a, p) => "dom" in a ? MarkTile.of(p.ev(a.mark), document.createElement(a.dom)) : MarkTile.of(p.ev(a.mark)))
o("wrapperTile.of", ["internal"], (a, p) => "dom" in a ? BlockWrapperTile.of(p.ev(a.wrapper), a.partial, document.createElement(a.dom)) : BlockWrapperTile.of(p.ev(a.wrapper), a.partial))
o("doc.blockTiles", ["internal", "callbacks"], (a, p) => {
  const log = p.ev(a.log), returns = a.returns ?? "undefined", stopAt = a.stopAt ?? 0
  if (!["undefined", "null", "pos"].includes(returns)) throw new Error("render: doc.blockTiles returns " + returns)
  const r = rootOf(p.ev(a.view)).blockTiles((t: any, pos: number) => {
    log.push(["block", showTile(t), p.passed("doc.blockTiles", pos)])
    if (pos < stopAt) return undefined
    return returns == "null" ? null : returns == "pos" ? {at: pos} : undefined
  })
  return r
})
o("doc.resolveBlock", ["internal"], (a, p) => { const r = rootOf(p.ev(a.view)).resolveBlock(A(p, a.pos), a.side); return {tile: showTile(r.tile), offset: r.offset} })
o("docView.lineAt", ["internal"], (a, p) => showTile(p.ev(a.view).docView.lineAt(A(p, a.pos), a.side)))
o("line.resolveInline", ["internal"], (a, p) => {
  const t = p.ev(a.of), pos = A(p, a.pos)
  const r = "forCoords" in a ? t.resolveInline(pos, a.side, a.forCoords) : t.resolveInline(pos, a.side)
  return r ? {tile: showTile(r.tile), offset: r.offset} : null
})
o("line.dropBuffers", ["internal"], (a, p) => { const t = p.ev(a.of); t._children = t._children.filter((c: any) => !(c instanceof WidgetBufferTile)); return undefined })
const pointerIndex = (t: any, i: number) => t.isComposite() ? runs(t.children.slice(0, i)).length : i
o("pointer.make", ["internal"], (a, p) => new TilePointer(p.ev(a.of)))
o("pointer.advance", ["internal", "callbacks"], (a, p) => {
  const ptr = p.ev(a.of), skip = a.skip ?? "none"
  if (!["none", "composite", "all"].includes(skip)) throw new Error("render: pointer.advance skip " + skip)
  let walker: any = undefined
  if ("log" in a) {
    const log = p.ev(a.log)
    walker = {
      skip: (t: any, from: number, to: number) => { log.push(["skip", showTile(t), ...p.passed("pointer.advance", [from, to])]); return skip == "all" || (skip == "composite" && t.isComposite()) ? false : undefined },
      enter: (t: any) => { log.push(["enter", showTile(t)]) },
      leave: (t: any) => { log.push(["leave", showTile(t)]) },
      break: () => { log.push(["break"]) }
    }
  }
  return ptr.advance(A(p, a.dist), a.side, walker)
})
o("pointer.state", ["internal"], (a, p) => { const ptr = p.ev(a.of); return {tile: showTile(ptr.tile), index: pointerIndex(ptr.tile, ptr.index), beforeBreak: ptr.beforeBreak, depth: ptr.parents.length} })
o("pointer.root", ["internal", "identity"], (a, p) => p.ev(a.of).root)
o("browser.set", ["internal"], a => {
  for (const k of Object.keys(a)) if (k != "op" && k != "as" && k != "if" && !BROWSER_FLAGS.includes(k)) throw new Error("render: browser.set " + k)
  for (const k of BROWSER_FLAGS) if (k in a) (browser as any)[k] = a[k]
  return undefined
})
o("view.contentDOM", ["api"], (a, p) => p.ev(a.view).contentDOM)
o("dom.append", ["harness"], (a, p) => { p.ev(a.parent).appendChild(p.ev(a.child)); return undefined })
o("dom.textNode", ["harness"], a => document.createTextNode(a.text))
o("dom.rects", ["harness"], (a, p) => Array.from(p.ev(a.of).getClientRects()).map(rectOf))
o("dom.rect", ["harness"], (a, p) => rectOf(p.ev(a.of).getBoundingClientRect()))
o("dom.nodeName", ["harness"], (a, p) => p.ev(a.of).nodeName)
o("dom.text", ["harness"], (a, p) => { const n = p.ev(a.of); return n.nodeType == 3 ? n.nodeValue : n.textContent })


// ---- Part 4: the document view (docview.ts)
const dvOf = (v: any) => v.docView
/** One range of a decoration set as data: [from, to, what]; what is {gap: height} for a block gap, the mark's class,
 * {line: class} for a line decoration, the widget's name, or "replace" for a replacement without widget. */
function decoWhat(val: any): any {
  if (val.widget instanceof BlockGapWidget) return {gap: val.widget.height}
  if (val.widget) return widgetName(val.widget)
  if (val.spec?.class != null) return val.isLine ? {line: val.spec.class} : val.spec.class
  if (val.isLine) return {line: null}
  return val.point ? "replace" : (val.spec?.tagName ?? "mark")
}
const setRanges = (set: any) => { const r: any[] = []; set.between(0, 1e9, (f: number, t: number, val: any) => { r.push([f, t, decoWhat(val)]) }); return r }
o("docView.decorations", ["internal"], (a, p) => dvOf(p.ev(a.view)).decorations.map(setRanges))
o("docView.decoIdentity", ["internal", "identity"], (a, p) => {
  const v = p.ev(a.view), d = dvOf(v)
  return {firstIsFormatting: d.decorations[0] === d.editContextFormatting, lastIsLineGaps: d.decorations[d.decorations.length - 1] === v.viewState.lineGapDeco}
})
o("docView.dynamicMap", ["internal"], (a, p) => dvOf(p.ev(a.view)).dynamicDecorationMap.slice())
o("docView.wrapperSets", ["internal"], (a, p) => dvOf(p.ev(a.view)).blockWrappers.map((set: any) => {
  const out: any[] = []; for (let c = set.iter(); c.value; c.next()) out.push([c.from, c.to, c.value.tagName]); return out
}))
o("docView.blockGaps", ["internal"], (a, p) => {
  const out: any[] = []
  dvOf(p.ev(a.view)).computeBlockGapDeco().between(0, 1e9, (f: number, t: number, val: any) => {
    out.push({from: f, to: t, height: val.widget.height, startSide: val.startSide, endSide: val.endSide, block: val.block, point: val.point,
      inclusive: val.spec.inclusive, isBlockGap: val.spec.isBlockGap})
  })
  return out
})
o("view.viewports", ["internal"], (a, p) => p.ev(a.view).viewState.viewports.map((x: any) => [x.from, x.to]))
o("view.scaleY", ["api"], (a, p) => p.ev(a.view).scaleY)
o("view.lineBlockAt", ["api"], (a, p) => { const b = p.ev(a.view).lineBlockAt(A(p, a.pos)); return {from: b.from, to: b.to, top: b.top, bottom: b.bottom} })
o("docView.editContextFormatting", ["internal", "identity"], (a, p) => {
  const f = dvOf(p.ev(a.view)).editContextFormatting
  return {ranges: setRanges(f), isNone: f === Decoration.none}
})
o("effect.editContextFormatting", ["internal"], (a, p) => setEditContextFormatting.of(Decoration.set(a.ranges.map((x: any) => p.ev(x)), true)))
o("ext.decorationsFnLog", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, set = Decoration.set(a.ranges.map((x: any) => p.ev(x)), true), fresh = a.fresh === true
  const ranges = fresh ? a.ranges : null
  return EditorView.decorations.of((_v: any) => { log.push([name]); return fresh ? Decoration.set(ranges.map((x: any) => p.ev(x)), true) : set })
})
o("docView.spy", ["internal", "callbacks"], (a, p) => {
  const d = dvOf(p.ev(a.view)), log = p.ev(a.log)
  const up = d.update.bind(d), inner = d.updateInner.bind(d)
  d.updateInner = (changes: any[], comp: any) => {
    log.push(["redraw", p.passed("docView.spy", changes.map((c: any) => [c.fromA, c.toA, c.fromB, c.toB]))])
    return inner(changes, comp)
  }
  d.update = (u: any) => { const r = up(u); log.push(["update", r, u.transactions.length]); return r }
  return undefined
})
o("docView.minWidth", ["internal"], (a, p) => {
  const d = dvOf(p.ev(a.view))
  return {minWidth: d.minWidth, from: d.minWidthFrom, to: d.minWidthTo, flexBasis: d.tile.dom.style.flexBasis}
})
o("docView.setMinWidth", ["internal"], (a, p) => {
  const d = dvOf(p.ev(a.view))
  if ("minWidth" in a) d.minWidth = a.minWidth
  if ("from" in a) d.minWidthFrom = A(p, a.from)
  if ("to" in a) d.minWidthTo = A(p, a.to)
  return undefined
})
o("view.requestMeasure", ["api"], (a, p) => { p.ev(a.view).requestMeasure(); return undefined })
o("view.setScroll", ["api"], (a, p) => { const v = p.ev(a.view); if ("top" in a) v.scrollDOM.scrollTop = a.top; if ("left" in a) v.scrollDOM.scrollLeft = a.left; return undefined })
o("view.scrollPos", ["api"], (a, p) => { const v = p.ev(a.view); return {top: v.scrollDOM.scrollTop, left: v.scrollDOM.scrollLeft} })
o("view.sizes", ["api"], (a, p) => {
  const v = p.ev(a.view)
  return {contentClientWidth: v.contentDOM.clientWidth, scrollClientWidth: v.scrollDOM.clientWidth, offsetWidth: v.scrollDOM.offsetWidth, offsetHeight: v.scrollDOM.offsetHeight}
})
o("editor.style", ["harness"], a => { (editorParent().style as any)[a.prop] = a.value; return undefined })
o("docView.coordsAt", ["internal"], (a, p) => {
  const d = dvOf(p.ev(a.view)), pos = A(p, a.pos)
  return rectOf("rtl" in a ? d.coordsAt(pos, a.side, a.rtl) : d.coordsAt(pos, a.side))
})
o("docView.coordsForChar", ["internal"], (a, p) => rectOf(dvOf(p.ev(a.view)).coordsForChar(A(p, a.pos))))
o("view.coordsForChar", ["api"], (a, p) => rectOf(p.ev(a.view).coordsForChar(A(p, a.pos))))
o("docView.textDirectionAt", ["internal"], (a, p) => dvOf(p.ev(a.view)).textDirectionAt(A(p, a.pos)))
o("view.textDirectionAt", ["api"], (a, p) => p.ev(a.view).textDirectionAt(A(p, a.pos)))
o("view.textDirection", ["api"], (a, p) => p.ev(a.view).textDirection)
o("ext.perLineTextDirection", ["api"], () => EditorView.perLineTextDirection.of(true))
o("docView.measureLines", ["internal"], (a, p) => dvOf(p.ev(a.view)).measureVisibleLineHeights({from: A(p, a.from), to: A(p, a.to)}))
o("docView.measureTextSize", ["internal"], (a, p) => dvOf(p.ev(a.view)).measureTextSize())
o("scrollTarget.make", ["internal"], (a, p) => {
  const head = A(p, a.head)
  const range = "anchor" in a ? EditorSelection.range(A(p, a.anchor), head) : EditorSelection.cursor(head, a.assoc ?? 0)
  return new ScrollTarget(range, a.y, a.x, a.yMargin, a.xMargin, a.isSnapshot ?? false)
})
o("view.scrollSnapshot", ["api"], (a, p) => p.ev(a.view).scrollSnapshot().value)
o("scrollTarget.fields", ["internal"], (a, p) => {
  const t = p.ev(a.of)
  return {head: t.range.head, anchor: t.range.anchor, y: t.y, x: t.x, yMargin: t.yMargin, xMargin: t.xMargin, isSnapshot: t.isSnapshot}
})
o("docView.scrollIntoView", ["internal"], (a, p) => dvOf(p.ev(a.view)).scrollIntoView(p.ev(a.target)))
o("ext.scrollHandler", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, returns = a.returns
  if (!["true", "false", "throw"].includes(returns)) throw new Error("render: ext.scrollHandler returns " + returns)
  return EditorView.scrollHandler.of((_view: any, range: any, opts: any) => {
    log.push([name, ...p.passed("ext.scrollHandler", [range.head, range.anchor]), opts.y, opts.x, opts.yMargin, opts.xMargin, opts instanceof ScrollTarget])
    if (returns == "throw") throw new Error("boom")
    return returns == "true"
  })
})
o("window.noVisualViewport", ["harness"], () => { Object.defineProperty(window, "visualViewport", {value: null, configurable: true}); return undefined })
o("window.viewport", ["harness"], () => {
  const vv = (window as any).visualViewport
  return {exists: !!vv, innerHeight: window.innerHeight, height: vv ? vv.height : null, offsetTop: vv ? vv.offsetTop : null}
})
o("str.repeat", ["harness"], (a, p) => String(A(p, a.text)).repeat(a.count))
o("view.docLength", ["api"], (a, p) => p.ev(a.view).state.doc.length)

// ---- S4, render matcher part 2 (buildtile.ts; generator gen-s4-2.ts)
o("tileUpdate.spy", ["internal", "callbacks"], (a, p) => {
  const log = p.ev(a.log), proto = TileUpdate.prototype as any, run0 = proto.run
  proto.run = function (changes: any[], composition: any) {
    const cache = this.cache, clear0 = cache.clear
    cache.clear = function () { log.push(["clear", this.buckets.reduce((n: number, b: any[]) => n + b.length, 0)]); return clear0.call(this) }
    const r = composition && composition.range
    log.push(["run", p.passed("tileUpdate.spy", changes.map((c: any) => [c.fromA, c.toA, c.fromB, c.toB])),
      r ? p.passed("tileUpdate.spy", [r.fromA, r.toA, r.fromB, r.toB]) : null])
    return run0.call(this, changes, composition)
  }
  return undefined
})
o("cache.clear", ["internal"], (a, p) => { p.ev(a.cache).clear(); return undefined })

// ---- S4, render matcher part 3 (tile.ts; generator gen-s4-3.ts)
o("tile.domFlags", ["internal"], (a, p) => { const f = p.ev(a.of).flags; return {synced: !!(f & 2), attrsDirty: !!(f & 4)} })
o("tile.sync", ["internal"], (a, p) => { p.ev(a.of).sync(); return undefined })
o("tile.addBreak", ["internal"], (a, p) => { p.ev(a.of).flags |= 1; return undefined })
o("dom.setAttr", ["harness"], (a, p) => { p.ev(a.of).setAttribute(a.name, a.value); return undefined })

// ---- S4, render matcher part 4 (docview.ts; generator gen-s4-4.ts)
o("observer.pending", ["internal"], (a, p) => p.ev(a.view).observer.pendingRecords().length)
o("observer.flush", ["internal"], (a, p) => p.ev(a.view).observer.flush())
o("observer.gaps", ["internal"], (a, p) => {
  const obs = p.ev(a.view).observer
  return {observing: !!obs.gapIntersection, gaps: obs.gaps.map((el: HTMLElement) => {
    const t: any = Tile.get(el), parent = t && t.parent
    return {gap: !!t && t instanceof WidgetTile && t.widget instanceof BlockGapWidget,
      parent: !parent ? null : parent instanceof DocTile ? "doc" : parent instanceof BlockWrapperTile ? "wrapper" : parent.constructor.name,
      height: el.style.height}
  })}
})
o("dom.watchStyle", ["harness"], (a, p) => {
  const el = p.ev(a.of), mo = new MutationObserver(() => {})
  mo.observe(el, {attributes: true, attributeFilter: ["style"], attributeOldValue: true})
  return {mo, el}
})
o("dom.styleLog", ["harness"], (a, p) => {
  const w = p.ev(a.of)
  return [...w.mo.takeRecords().map((r: MutationRecord) => r.oldValue), w.el.getAttribute("style")]
})
o("view.contentHeight", ["api"], (a, p) => p.ev(a.view).contentHeight)
o("view.docText", ["api"], (a, p) => p.ev(a.view).state.doc.toString())
o("view.mainSelection", ["api"], (a, p) => { const m = p.ev(a.view).state.selection.main; return {anchor: m.anchor, head: m.head} })
o("docView.state", ["internal"], (a, p) => {
  const d = dvOf(p.ev(a.view)), c = d.hasComposition
  return {forceSelection: d.forceSelection, hasComposition: c ? [c.from, c.to] : null}
})
o("docView.spySelection", ["internal", "callbacks"], (a, p) => {
  const d = dvOf(p.ev(a.view)), log = p.ev(a.log), orig = d.updateSelection.bind(d)
  d.updateSelection = (mustRead = false, fromPointer = false) => {
    log.push(["updateSelection", d.forceSelection, mustRead, fromPointer])
    return orig(mustRead, fromPointer)
  }
  return undefined
})
o("selection.range", ["api"], (a, p) => EditorSelection.range(A(p, a.anchor), A(p, a.head)))
o("selection.undirectional", ["api"], (a, p) => EditorSelection.undirectionalRange(A(p, a.from), A(p, a.to)))
o("selection.fields", ["api"], (a, p) => {
  const r = p.ev(a.of)
  return {from: r.from, to: r.to, anchor: r.anchor, head: r.head, assoc: r.assoc, empty: r.empty, undirectional: r.undirectional}
})
o("scrollTarget.ofRange", ["internal"], (a, p) => new ScrollTarget(p.ev(a.range), a.y, a.x, a.yMargin, a.xMargin))
o("dom.spyScrollIntoView", ["harness", "callbacks"], (a, p) => {
  const log = p.ev(a.log), proto = Element.prototype as any, orig = proto.scrollIntoView
  proto.scrollIntoView = function (arg: any) {
    const vv = (window as any).visualViewport, before = [window.scrollY, vv.offsetTop]
    const r = orig.call(this, arg)
    log.push(["scrollIntoView", this.getAttribute("class"), this.textContent, arg === undefined ? null : arg, before, [window.scrollY, vv.offsetTop]])
    return r
  }
  return undefined
})
o("window.visual", ["harness"], () => {
  const vv = (window as any).visualViewport
  return {offsetLeft: vv.offsetLeft, offsetTop: vv.offsetTop, width: vv.width, height: vv.height, scrollX: window.scrollX, scrollY: window.scrollY}
})
o("view.rangeRects", ["api"], (a, p) => {
  const v = p.ev(a.view), f = v.domAtPos(A(p, a.from)), t = v.domAtPos(A(p, a.to)), r = document.createRange()
  r.setStart(f.node, f.offset); r.setEnd(t.node, t.offset)
  return Array.from(r.getClientRects()).map(rectOf)
})
// ---- S4 item 4, render part 2
o("view.update", ["api"], (a, p) => { p.ev(a.view).update([]); return undefined })
o("obj.set", ["harness"], (a, p) => { p.ev(a.of)[a.key] = a.value; return undefined })
o("obj.freeze", ["harness"], (a, p) => Object.freeze(p.ev(a.of)))
const blockOf = (b: any): any => ({from: b.from, to: b.to, top: b.top, height: b.height,
  type: Array.isArray(b.type) ? b.type.map(blockOf) : (BlockType as any)[b.type]})
o("view.lineBlocks", ["api"], (a, p) => p.ev(a.view).viewportLineBlocks.map(blockOf))
// ---- S4 second sample: row 364's case
o("ext.allowMultiple", ["api"], () => EditorState.allowMultipleSelections.of(true))
o("selection.create", ["api"], a => EditorSelection.create(a.ranges.map(([x, y]: number[]) => EditorSelection.range(x, y)), a.main ?? 0))
o("view.selectionRanges", ["api"], (a, p) => { const s = p.ev(a.view).state.selection; return {main: s.mainIndex, ranges: s.ranges.map((r: any) => [r.anchor, r.head])} })
o("input.set", ["internal"], (a, p) => {
  if (a.field != "composing") throw new Error("input.set: field " + a.field)
  ;(p.ev(a.view) as any).inputState.composing = a.value; return undefined
})
o("internal.applyChange", ["internal"], (a, p) => {
  const v = p.ev(a.view), s = a.sel
  return applyDOMChangeInner(v, {from: a.from, to: a.to, insert: Text.of(a.text.split("\n"))}, s ? EditorSelection.single(s[0], s[1]) : null)
})
o("view.domSelection", ["internal"], (a, p) => {
  const r = (p.ev(a.view) as any).observer.selectionRange, n = r.focusNode
  return n ? [n.nodeType == 3 ? n.nodeValue : n.textContent, r.focusOffset] : null
})
// ---- S4 combinations rollout, render (gen-combo.ts)
o("decoField.read", ["api"], (a, p) => setRanges(p.ev(a.view).state.field(p.ev(a.of).field)))
o("wrapperField.read", ["api"], (a, p) => {
  const out: any[] = []
  for (let c = p.ev(a.view).state.field(p.ev(a.of).field).iter(); c.value; c.next()) out.push([c.from, c.to, c.value.tagName])
  return out
})
