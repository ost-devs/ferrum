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
// between the program and cm6. raw/heights-positions.jsonl gives, per mark, the text it is measured on. Heights,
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
//   widget {key, estimatedHeight?, lineBreaks?}   [a new WidgetType of the chunk's one class HW: eq(other) is
//                                     key == other.key and estimatedHeight == other.estimatedHeight and lineBreaks ==
//                                     other.lineBreaks; estimatedHeight and lineBreaks are own properties of the
//                                     instance only when given, else WidgetType's getters answer (-1 and 0,
//                                     decoration.ts:135, :141); toDOM builds a <div> (block) or <span> whose height is
//                                     estimatedHeight px when given. `key` is a string read only by eq]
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
//                                     order] from (pos), to (pos), offset (pos)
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
// Browser ops (tools/cm6/page.ts, registered by browserOps): clock.advance, input.key, input.text, input.compose,
// input.mouse; part 1's programs use none of them.
import {Language, markRead} from "@harness/program"
import {browserOps} from "@harness/page"
import {Decoration, WidgetType, BlockType, BlockInfo, __test} from "@codemirror/view"
import {Text, EditorState, ChangeSet} from "@codemirror/state"
// not exported by the package: the same module file the package's index.ts loads (esbuild resolves the path, so this
// is the one module instance, with the one heightChangeFlag)
import {heightRelevantDecoChanges} from "../../../../../../.harness/view/cm6/view/src/heightmap"

const T = __test as any
const {HeightMap, HeightOracle, MeasuredHeights, QueryType, ChangedRange} = T

const isExpr = (x: any) => !!x && typeof x == "object" && !Array.isArray(x) && ("$" in x || "op" in x)
const val = (p: any, x: any) => { if (isExpr(x)) return p.ev(x); markRead(x); return x }

class HW extends WidgetType {
  constructor(readonly key: string, h: number | undefined, br: number | undefined, readonly block: boolean) {
    super()
    if (h !== undefined) Object.defineProperty(this, "estimatedHeight", {value: h, enumerable: true})
    if (br !== undefined) Object.defineProperty(this, "lineBreaks", {value: br, enumerable: true})
  }
  eq(other: HW) { return this.key == other.key && this.estimatedHeight == other.estimatedHeight && this.lineBreaks == other.lineBreaks }
  toDOM() {
    const e = document.createElement(this.block ? "div" : "span")
    const h = Object.getOwnPropertyDescriptor(this, "estimatedHeight")?.value
    if (h !== undefined && h >= 0) { e.style.display = this.block ? "block" : "inline-block"; e.style.height = h + "px" }
    return e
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
o("widget", ["api"], a => new HW(a.key, a.estimatedHeight, a.lineBreaks, !!a.block))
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
  p.ev(a.of).forEachLine(val(p, a.from), val(p, a.to), p.ev(a.oracle), val(p, a.top), val(p, a.offset), (b: any) => { out.push(b) })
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

export const run = lang.run
