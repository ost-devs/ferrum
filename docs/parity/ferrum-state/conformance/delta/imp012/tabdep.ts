// Ferrum improvement delta step 4 item 4 (b), run IQ233 (Q233): the cases the `cm6 deviation:` line of
// `EditorState::facet` for `state.imp.012` (crates/ferrum-state/src/state.rs, under `cm6: EditorState.facet`) is
// read from. Run from the repository root, on cm6 under the row's patch and on plain cm6:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.012 docs/parity/ferrum-state/conformance/delta/imp012/tabdep.ts > docs/parity/ferrum-state/conformance/delta/imp012/tabdep-patched.out
//   python3 tools/oracle_patch.py ferrum-state run state.imp.012 --plain docs/parity/ferrum-state/conformance/delta/imp012/tabdep.ts > docs/parity/ferrum-state/conformance/delta/imp012/tabdep-plain.out
//
// Every case but those of zero=later has a first input of `tabSize` of 0 reached while a state is built, and every
// case reads `x`, one of:
//   tab       EditorState.tabSize
//   F[deps]   a facet whose one input is `F.compute(deps, () => 1)` (output [1]); deps among
//             tab (EditorState.tabSize), doc, sel ("selection"), H (a facet given `H.of(1)` in compartment hc),
//             K (a field, 1, given in compartment kc), K0 (a field no configuration holds)
//   N[deps]   the same with `N.computeN(deps, () => [1])`
//   G(F[deps]) a facet whose one input is `G.compute([F], () => 2)` (output [2]), F as above
// from `site`, one of:
//   field      a field whose `create` and `update` read `x` (update: on `tr.state`)
//   compute    a facet R whose input `R.compute([trigger], s => s.facet(x))` reads it; nothing else reads R
//   field>compute  the same input of a facet R2, R2 read by a field's `create` and `update`
// (`trigger` is a field counting transactions, so the input's function runs on every state a transaction builds.)
//
// Builds: `create` on doc "0", and a transaction (`tx`) on a state created on doc "a", with
//   zero   how the tab size of 0 comes: doc = `Prec.highest(tabSize.compute(["doc"], s => doc has "0" ? 0 : 4))`;
//          field = `Prec.highest(tabSize.from(Z, z => z ? 0 : 4))`, Z a field true on a doc with "0" or after an
//          effect `setZero`; static = `tabSize.of(0)` alone; static-prec = `Prec.highest(tabSize.of(0))` beside a
//          dynamic input 4; reconf = the transaction puts `Prec.highest(tabSize.compute([], () => 0))` in compartment
//          zc, beside a dynamic input 4 in the base; reconf-static = it puts `Prec.highest(tabSize.of(0))` there,
//          beside the dynamic 4; reconf-static-only = it puts `tabSize.of(0)` there, with no other tabSize input;
//          later (added by run IQ233b, the limit "first input") = `Prec.highest(tabSize.compute(["doc"], () => 4))`
//          beside `tabSize.of(0)`: an input of 0 that is not the first, the first a dynamic 4
//   dc     the transaction changes the document (inserts "0" for zero=doc, "x" otherwise at 0)
//   sel    the transaction sets the selection (anchor 1)
//   reconf none, deps (hc reconfigured to `H.of(2)` and kc to `K.init(() => 2)`), zero (zc as `zero` says),
//          zero+deps (both)
//   reader base (the reader's extensions in the base configuration), new (the reader put in zc by the
//          reconfigure, `x`'s inputs in the base) or new+x (the reader and `x`'s inputs put in zc)
//
// Each line: `n` the case's name, `reads` each read of `x` the site made while the state was built, in order, as
// [state, where, outcome] (state: create, start, intermediate = the state a reconfigure builds in the new
// configuration from the old doc, new = the transaction's state; where: create, update, get), and `state` the
// outcome of `EditorState.create` or `tr.state`; when it builds, `{tab, x}` read on the built state. An outcome is
// {"ok": value} or {"err": [class, message]}. A read that throws is recorded and thrown again.
import {EditorState, Facet, StateField, StateEffect, Compartment, Prec, Extension} from "@codemirror/state"

function outcome(f: () => any): any {
  try { return {ok: f()} } catch (e: any) { return {err: [e.constructor.name, e.message]} }
}

let reads: any[] = []
let curTr: any = null
let curStart: any = null
let building = "create"

function where(s: any) {
  if (building == "create") return "create"
  if (s === curStart) return "start"
  if (curTr && curTr._state === s) return "new"
  return "intermediate"
}

function recordRead(s: any, at: string, x: any) {
  try {
    const v = s.facet(x)
    reads.push([where(s), at, {ok: v}])
    return v
  } catch (e: any) {
    reads.push([where(s), at, {err: [e.constructor.name, e.message]}])
    throw e
  }
}

const tab = EditorState.tabSize
const H = Facet.define<number>()
const setZero = StateEffect.define<null>()
const Z = StateField.define<boolean>({
  create: s => s.doc.toString().includes("0"),
  update: (v, tr) => v || tr.effects.some(e => e.is(setZero))
})
const K = StateField.define<number>({create: () => 1, update: v => v})
const K0 = StateField.define<number>({create: () => 1, update: v => v})
const trigger = StateField.define<number>({create: () => 0, update: v => v + 1})

const depNames = ["tab", "doc,tab", "tab,doc", "sel,tab", "H,tab", "tab,H", "K,tab", "K0,tab"]
const F: {[k: string]: Facet<number>} = {}
const N: {[k: string]: Facet<number>} = {}
const G: {[k: string]: Facet<number>} = {}
for (const k of depNames) { F[k] = Facet.define<number>(); N[k] = Facet.define<number>(); G[k] = Facet.define<number>() }
function deps(k: string): any[] {
  return k.split(",").map(d => d == "tab" ? tab : d == "doc" ? "doc" : d == "sel" ? "selection" : d == "H" ? H
                               : d == "K" ? K : K0)
}

// The value read and the extensions it needs
function target(read: string): {x: any, ext: Extension} {
  if (read == "tab") return {x: tab, ext: []}
  let m = /^F\[(.*)\]$/.exec(read)
  if (m) return {x: F[m[1]], ext: F[m[1]].compute(deps(m[1]), () => 1)}
  m = /^N\[(.*)\]$/.exec(read)
  if (m) return {x: N[m[1]], ext: N[m[1]].computeN(deps(m[1]), () => [1])}
  m = /^G\(F\[(.*)\]\)$/.exec(read)!
  return {x: G[m[1]], ext: [F[m[1]].compute(deps(m[1]), () => 1), G[m[1]].compute([F[m[1]]], () => 2)]}
}

function reader(site: string, x: any): Extension {
  if (site == "field") {
    return StateField.define<any>({
      create: s => recordRead(s, "create", x),
      update: (_v, tr) => recordRead(tr.state, "update", x),
      compare: () => false
    })
  }
  const R = Facet.define<any>()
  const input = R.compute([trigger], s => recordRead(s, "get", x))
  if (site == "compute") return input
  const W = StateField.define<any>({
    create: s => s.facet(R),
    update: (_v, tr) => tr.state.facet(R),
    compare: () => false
  })
  return [W, input]
}

function zeroCreate(zero: string): Extension {
  if (zero == "doc") return Prec.highest(tab.compute(["doc"], s => s.doc.toString().includes("0") ? 0 : 4))
  if (zero == "field") return [Z, Prec.highest(tab.from(Z, z => z ? 0 : 4))]
  if (zero == "static") return tab.of(0)
  if (zero == "static-prec") return [Prec.highest(tab.of(0)), tab.compute([], () => 4)]
  if (zero == "reconf" || zero == "reconf-static") return tab.compute([], () => 4)
  if (zero == "later") return [Prec.highest(tab.compute(["doc"], () => 4)), tab.of(0)]
  return []
}

function zeroReconf(zero: string): Extension {
  if (zero == "reconf") return Prec.highest(tab.compute([], () => 0))
  if (zero == "reconf-static") return Prec.highest(tab.of(0))
  return tab.of(0)
}

function builtState(s: EditorState, x: any) {
  return {ok: {tab: s.facet(tab), x: s.facet(x)}}
}

function run(n: string, build: string, zero: string, dc: boolean, sel: boolean, reconf: string, place: string,
             read: string, site: string) {
  const {x, ext} = target(read)
  const hc = new Compartment, kc = new Compartment, zc = new Compartment
  const rd = reader(site, x)
  const base = [trigger, hc.of(H.of(1)), kc.of(K), zeroCreate(zero), place == "new+x" ? [] : ext, zc.of([]),
                place == "base" ? rd : []]
  reads = []; curTr = null; curStart = null
  let st: any
  if (build == "create") {
    building = "create"
    st = outcome(() => builtState(EditorState.create({doc: "0", extensions: base}), x).ok)
  } else {
    building = "create"
    const start = EditorState.create({doc: "a", extensions: base})
    if (start.facet(tab) == 0) throw new Error("start state with tab size 0: " + n)
    reads = []
    building = "tx"
    curStart = start
    const effects: StateEffect<any>[] = []
    if (zero == "field") effects.push(setZero.of(null))
    if (reconf == "deps" || reconf == "zero+deps") effects.push(hc.reconfigure(H.of(2)), kc.reconfigure(K.init(() => 2)))
    if (reconf == "zero" || reconf == "zero+deps")
      effects.push(zc.reconfigure([zeroReconf(zero), place == "new+x" ? ext : [], place == "base" ? [] : rd]))
    const spec: any = {effects}
    if (dc) spec.changes = {from: 0, insert: zero == "doc" ? "0" : "x"}
    if (sel) spec.selection = {anchor: 1}
    const tr = start.update(spec)
    curTr = tr
    st = outcome(() => builtState(tr.state, x).ok)
  }
  console.log(JSON.stringify({n, reads, state: st}))
}

const readsAll: string[] = ["tab", ...depNames.map(k => `F[${k}]`), ...["tab", "doc,tab"].map(k => `N[${k}]`),
                             ...["tab", "doc,tab", "H,tab", "K,tab"].map(k => `G(F[${k}])`)]
const sites = ["field", "compute", "field>compute"]

function each(build: string, zero: string, dc: boolean, sel: boolean, reconf: string, place: string) {
  for (const read of readsAll) for (const site of sites) {
    const n = build == "create" ? `create zero=${zero} read=${read} site=${site}`
      : `tx zero=${zero} dc=${dc} sel=${sel} reconf=${reconf} reader=${place} read=${read} site=${site}`
    run(n, build, zero, dc, sel, reconf, place, read, site)
  }
}

// A state `create` builds
for (const zero of ["doc", "field", "static", "static-prec"]) each("create", zero, false, false, "none", "base")
// A state a transaction builds: the tab size of 0 from the new document or a field's new value
for (const reconf of ["none", "deps"]) {
  each("tx", "doc", true, false, reconf, "base")
  for (const dc of [false, true]) for (const sel of [false, true]) each("tx", "field", dc, sel, reconf, "base")
}
// ... and from the new configuration
for (const reconf of ["zero", "zero+deps"]) for (const place of ["base", "new", "new+x"]) for (const dc of [false, true])
  each("tx", "reconf", dc, false, reconf, place)
for (const zero of ["reconf-static", "reconf-static-only"]) for (const place of ["base", "new", "new+x"])
  each("tx", zero, false, false, "zero", place)
// An input of 0 that is not the first (the limit of "first input"), on a state `create` builds and on one a
// transaction that changes the document builds
each("create", "later", false, false, "none", "base")
each("tx", "later", true, false, "none", "base")
