// Page probe of the decoration chunk's (a) run: MatchDecorator's createDeco, updateDeco and updateRange on real views
// (visibleRanges, viewport and ViewUpdate as the view computes them). Run with probe-run.mts.
import {EditorView, Decoration, MatchDecorator, ViewPlugin, ViewUpdate, DecorationSet} from "@codemirror/view"
import {EditorState, StateEffect} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const tall = EditorView.theme({"&": {height: "400px"}, ".cm-scroller": {overflow: "auto"}})
const list = (s: DecorationSet) => { const r: any[] = []; for (let c = s.iter(); c.value; c.next()) r.push([c.from, c.to, c.value.spec.class ?? c.value.spec.tag ?? null]); return r }
const cap = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }

/** A view whose plugin holds a MatchDecorator, recording each decoration call and each update's path. */
function harness(doc: string, conf: any, extra: any[] = [], state?: any) {
  const calls: any[] = [], updates: any[] = []
  const deco = (m: RegExpExecArray, _v: EditorView, pos: number) => { calls.push({pos, text: m[0], index: m.index, input: m.input.length > 40 ? m.input.length : m.input}); return "deco" in conf ? conf.deco : mark }
  const mark = Decoration.mark({class: "m"})
  const md = new MatchDecorator({regexp: conf.regexp, decoration: conf.decorate ? undefined : deco, decorate: conf.decorate, boundary: conf.boundary, maxLength: conf.maxLength})
  let plugin = ViewPlugin.define(view => ({
    decorations: md.createDeco(view),
    update(u: ViewUpdate) {
      const before = this.decorations
      this.decorations = md.updateDeco(u, this.decorations)
      updates.push({docChanged: u.docChanged, viewportMoved: u.viewportMoved, viewport: {...u.view.viewport}, visible: u.view.visibleRanges.map(r => [r.from, r.to]),
        same: this.decorations === before})
    }
  }), {decorations: v => v.decorations})
  const view = new EditorView({state: state ?? EditorState.create({doc, extensions: [plugin, ...extra]}), parent: parent()})
  clock().advance(100)
  const get = () => list(view.plugin(plugin)!.decorations)
  return {view, calls, updates, get, md, plugin}
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // constructor
  out.ctor = {
    noG: cap(() => new MatchDecorator({regexp: /a/, decoration: Decoration.mark({})})),
    noDeco: cap(() => new MatchDecorator({regexp: /a/g})),
    nullFn: (() => { const h = harness("a1a", {regexp: /a/g, deco: null}); const r = {calls: h.calls.length, deco: h.get()}; h.view.destroy(); return r })(),
  }
  // createDeco, plain
  {
    const h = harness("a1 b22\nc333\n\nd4", {regexp: /\d+/g})
    out.create = {deco: h.get(), calls: h.calls.slice(), visible: h.view.visibleRanges, viewport: h.view.viewport}
    // single-line insertion, no boundary: the whole line is re-matched
    h.calls.splice(0)
    h.view.dispatch({changes: {from: 4, insert: "5"}})
    out.updateOneLine = {deco: h.get(), calls: h.calls.slice(), update: h.updates.at(-1)}
    // a change across lines: iterMatches over the lines
    h.calls.splice(0)
    h.view.dispatch({changes: {from: 2, to: 9, insert: "7\n8"}})
    out.updateTwoLines = {doc: h.view.state.doc.toString(), deco: h.get(), calls: h.calls.slice(), update: h.updates.at(-1)}
    // a deletion that splits nothing
    h.calls.splice(0)
    h.view.dispatch({changes: {from: 0, to: 1}})
    out.updateDelete = {doc: h.view.state.doc.toString(), deco: h.get(), calls: h.calls.slice(), update: h.updates.at(-1)}
    // a selection-only update: deco returned as is
    h.calls.splice(0)
    h.view.dispatch({selection: {anchor: 1}})
    out.updateSelection = {calls: h.calls.length, update: h.updates.at(-1)}
    // a change longer than 1000: rebuilt by createDeco
    h.calls.splice(0)
    h.view.dispatch({changes: {from: 0, insert: "9".repeat(1001)}})
    out.updateLong = {calls: h.calls.map(c => [c.pos, c.text.length]), update: h.updates.at(-1)}
    h.view.destroy()
  }
  // boundary
  {
    const h = harness("ab12cd 34ef 56", {regexp: /\d+/g, boundary: /\s/})
    h.calls.splice(0)
    h.view.dispatch({changes: {from: 9, insert: "0"}})
    out.boundary = {doc: h.view.state.doc.toString(), deco: h.get(), calls: h.calls.slice(), update: h.updates.at(-1)}
    h.calls.splice(0)
    h.view.dispatch({changes: {from: 1, insert: "9"}})
    out.boundaryNoneBefore = {doc: h.view.state.doc.toString(), deco: h.get(), calls: h.calls.slice()}
    h.view.destroy()
  }
  // boundary with a match that the re-match region cuts (a boundary that can occur in the regexp)
  {
    const h = harness("aa bb aa", {regexp: /a+ b/g, boundary: /\s/})
    const before = h.get()
    h.calls.splice(0)
    h.view.dispatch({changes: {from: 4, insert: "x"}})
    out.boundaryViolated = {before, doc: h.view.state.doc.toString(), deco: h.get(), calls: h.calls.slice()}
    h.view.destroy()
  }
  // a tall document: the viewport, a change before it (Q11), scrolling
  {
    const lines = Array.from({length: 600}, (_, i) => "line " + i).join("\n")
    const h = harness(lines, {regexp: /\d+/g}, [tall])
    const vp0 = {...h.view.viewport}, deco0 = h.get()
    h.view.scrollDOM.scrollTop = 6000
    await new Promise(r => clock().real.setTimeout.call(window, r, 10))  // the scroll event is delivered in a real task
    clock().advance(100)
    const afterScroll = {viewport: {...h.view.viewport}, updates: h.updates.slice(), first: h.get().slice(0, 2), count: h.get().length}
    h.updates.length = 0; h.calls.splice(0)
    const vp = h.view.viewport
    const decoBefore = h.get().slice(0, 3)
    h.view.dispatch({changes: {from: 0, insert: "XYZ"}})
    out.tall = {vp0, count0: deco0.length, last0: deco0.at(-1), afterScroll, decoBefore,
      changeBefore: {update: h.updates.at(-1), calls: h.calls.length, decoAfter: h.get().slice(0, 3), viewportAfter: {...h.view.viewport},
        textAt: h.get().slice(0, 3).map(([f, t]: any) => h.view.state.sliceDoc(f, t))}}
    // a change before the viewport that adds a line: does the viewport move?
    h.updates.length = 0; h.calls.splice(0)
    h.view.dispatch({changes: {from: 0, insert: "new\n"}})
    out.tall.changeBeforeNewline = {update: h.updates.at(-1), calls: h.calls.length, decoAfter: h.get().slice(0, 2),
      textAt: h.get().slice(0, 2).map(([f, t]: any) => h.view.state.sliceDoc(f, t))}
    h.view.destroy()
  }
  // visibleRanges split by a replaced range: matchRanges extends by maxLength, and the decoration's match.index
  {
    // a replaced range splits the visible ranges only when it covers 20 or more (viewstate.ts:566-569)
    const line = "1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5"
    const fold = EditorView.decorations.of(Decoration.set(Decoration.replace({}).range(10, 32)))
    const h = harness(line + "\nx 1 2", {regexp: /\d/g, maxLength: 3}, [fold])
    out.split = {visible: h.view.visibleRanges, viewport: h.view.viewport, deco: h.get(), calls: h.calls.map(c => [c.pos, c.index, c.input])}
    h.calls.splice(0)
    h.view.dispatch({changes: {from: 0, insert: "9"}})
    out.splitUpdate = {deco: h.get(), calls: h.calls.map(c => [c.pos, c.index, c.input.length]), update: h.updates.at(-1)}
    h.view.destroy()
    const h2 = harness(line, {regexp: /\d/g}, [fold])
    out.splitDefault = {deco: h2.get().map((x: any) => x[0]), calls: h2.calls.length}
    h2.view.destroy()
  }
  // anchors: $ and ^ in a piece vs in a line
  {
    const fold = EditorView.decorations.of(Decoration.set(Decoration.replace({}).range(4, 26)))
    const h = harness("ab  cd" + "x".repeat(20) + "  ef  ", {regexp: /\s+$/g, maxLength: 0}, [fold])
    out.anchorPiece = {visible: h.view.visibleRanges, deco: h.get(), calls: h.calls.map(c => [c.pos, c.text, c.input])}
    h.calls.splice(0)
    h.view.dispatch({changes: {from: 31, insert: " "}})
    out.anchorPieceUpdate = {deco: h.get(), calls: h.calls.map(c => [c.pos, c.text, c.input])}
    h.view.destroy()
  }
  // decorate: out of order adds, empty marks
  {
    const empty = Decoration.mark({class: "e"})
    const conf = {regexp: /b/g, decorate: (add: any, from: number, to: number) => { add(from, from, empty) }}
    const md = new MatchDecorator(conf as any)
    const view = new EditorView({doc: "abcb", parent: parent()}); clock().advance(100)
    out.decorateEmptyCreate = cap(() => list(md.createDeco(view)))
    const md2 = new MatchDecorator({regexp: /b/g, decorate: (add, from, to) => { add(to, to + 1, Decoration.mark({class: "late"})); add(from, to, Decoration.mark({class: "early"})) }})
    out.decorateUnorderedCreate = cap(() => list(md2.createDeco(view)))
    view.destroy()
    // the same decorators in an update (updateRange: deco.range and RangeSet.update)
    for (const [name, m] of [["decorateEmptyUpdate", conf], ["decorateUnorderedUpdate", {regexp: /b/g, decorate: (add: any, from: number, to: number) => { add(to, to + 1, Decoration.mark({class: "late"})); add(from, to, Decoration.mark({class: "early"})) }}]] as [string, any][]) {
      for (const startName of ["fromEmpty", "fromNonEmpty"]) {
      const md3 = new MatchDecorator(m)
      const v2 = new EditorView({doc: "axcx", parent: parent()}); clock().advance(100)
      const start = startName == "fromEmpty" ? Decoration.none : Decoration.set(Decoration.mark({class: "o"}).range(3, 4))
      const tr = v2.state.update({changes: {from: 1, to: 2, insert: "b"}})
      let res: any
      const p = ViewPlugin.define(() => ({update(u: ViewUpdate) { res = cap(() => list(md3.updateDeco(u, start))) }}))
      v2.dispatch({effects: StateEffect.appendConfig.of(p)})
      v2.dispatch(tr.startState === v2.state ? tr : {changes: {from: 1, to: 2, insert: "b"}})
      out[name + "." + startName] = res
      v2.destroy()
    }}
  }
  // an empty match: exec does not advance lastIndex
  {
    let n = 0
    const md = new MatchDecorator({regexp: /x*/g, decoration: (m, v, pos) => { if (++n > 5) throw new Error("stopped after 5 calls at " + pos); return null }})
    const view = new EditorView({doc: "ab", parent: parent()}); clock().advance(100)
    out.emptyMatch = cap(() => list(md.createDeco(view)))
    view.destroy()
  }
  // text classes: astral, CRLF, lone CR, U+2028, cluster
  for (const [k, doc, extra] of [["astral", "\u{1D400}1\u{1D400}22", []], ["crlf", "a1\r\nb2\rc3", []], ["crlfSep", "a1\r\nb2", [EditorState.lineSeparator.of("\n")]],
       ["u2028", "a1 b2", []], ["cluster", "é1x́2", []]] as [string, string, any[]][]) {
    const h = harness(doc, {regexp: /\d+/g}, extra)
    out["text." + k] = {lines: h.view.state.doc.lines, length: h.view.state.doc.length, deco: h.get(), calls: h.calls.map(c => [c.pos, c.index])}
    h.calls.splice(0)
    h.view.dispatch({changes: {from: h.view.state.doc.length, insert: "7"}})
    out["text." + k].update = {deco: h.get(), calls: h.calls.map(c => [c.pos, c.index])}
    h.view.destroy()
  }
  // the regexp's lastIndex after createDeco and after a single-line update that stops at `end`
  {
    const re = /\d/g
    const h = harness("1a2b3", {regexp: re})
    const afterCreate = re.lastIndex
    h.view.dispatch({changes: {from: 1, to: 2, insert: "c"}})
    out.lastIndex = {afterCreate, afterUpdate: re.lastIndex}
    h.view.destroy()
  }
  return out
}
