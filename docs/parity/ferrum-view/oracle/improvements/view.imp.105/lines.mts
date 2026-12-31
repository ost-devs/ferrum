// view.imp.105 (ferrum-view, Q225): the line blocks the view holds after a change of decorations against the ones its
// height map gives, under cm6 and under this directory's `patch`. In Node, no page: ViewState is built on a stand-in
// view, and only its constructor and `update` run (no measure). Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/improvements/view.imp.105/lines.mts
// Prints, per named case, whether the held blocks are stale, whether the update's Height flag is set, and the stale
// blocks' [from, to, top, height, widget] beside the fresh ones; then the counts over 40,000 random pairs of decorations
// on one document (a tenth of them of 80 to 119 lines): stale, stale with another top or height, flagged by the patch
// alone, flagged by it though no block differed, and any other difference between the two.
import {EditorState} from "@codemirror/state"
import {cpSync, mkdirSync, mkdtempSync, symlinkSync, rmSync} from "node:fs"
import {execFileSync} from "node:child_process"
import {dirname, join, resolve} from "node:path"
import {fileURLToPath} from "node:url"

;(globalThis as any).window = globalThis; (globalThis as any).innerWidth = 1000
const HERE = dirname(fileURLToPath(import.meta.url)), HARNESS = resolve(".harness/view")
mkdirSync(".scratch", {recursive: true})
const copy = mkdtempSync(resolve(".scratch/imp105-"))
cpSync(join(HARNESS, "cm6/view/src"), join(copy, "cm6/view/src"), {recursive: true})
symlinkSync(join(HARNESS, "node_modules"), join(copy, "node_modules"))
execFileSync("patch", ["-s", "-p0", "-d", copy, "-i", join(HERE, "patch")])

type Spec = {kind: "block" | "inline" | "mark" | "line" | "widget", from: number, to: number, px: number, key: string}
async function load(dir: string) {
  const {ViewState} = await import(dir + "/viewstate.ts"), {decorations, ViewUpdate} = await import(dir + "/extension.ts")
  const {Decoration, WidgetType} = await import(dir + "/decoration.ts")
  class W extends WidgetType {
    constructor(readonly key: string, readonly px: number) { super() }
    eq(o: any) { return o.key == this.key && o.px == this.px }
    get estimatedHeight() { return this.px }
  }
  const range = (s: Spec) => {
    const widget = new (W as any)(s.key, s.px)
    return s.kind == "block" ? Decoration.replace({widget, block: true}).range(s.from, s.to)
      : s.kind == "inline" ? Decoration.replace({widget}).range(s.from, s.to)
      : s.kind == "mark" ? Decoration.mark({class: s.key}).range(s.from, s.to)
      : s.kind == "widget" ? Decoration.widget({widget, block: true, side: -1}).range(s.from)
      : Decoration.line({class: s.key}).range(s.from)
  }
  const state = (doc: string, s: Spec[]) => EditorState.create({doc, extensions: decorations.of(Decoration.set(s.map(range), true))})
  const flat = (bs: readonly any[]): any[] => bs.flatMap(b => Array.isArray(b.type) ? flat(b.type) : [[b.from, b.to, b.top, b.height, b.widget && b.widget.key]])
  return (doc: string, a: Spec[], b: Spec[]) => {
    const start = state(doc, a), view: any = {state: start, scrollDOM: {}, contentDOM: {}, lineWrapping: false}
    const v = new ViewState(view, start), u = (ViewUpdate as any).create(view, state(doc, b), [])
    v.update(u)
    const held = flat(v.viewportLines)
    v.updateViewportLines()
    return {held, fresh: flat(v.viewportLines), flags: u.flags as number}
  }
}
const cm6 = await load(join(HARNESS, "cm6/view/src")), patched = await load(join(copy, "cm6/view/src"))
rmSync(copy, {recursive: true})
const J = JSON.stringify, HEIGHT = 2 // UpdateFlag.Height, mirrors/cm6/view/src/extension.ts:384

const doc = "one\ntwo\nthree\nfour" // lines at 0-3, 4-7, 8-13, 14-18
const B = (from: number, to: number, px: number, key: string): Spec => ({kind: "block", from, to, px, key})
const one = (kind: Spec["kind"], from: number, to: number, key: string): Spec[] => [{kind, from, to, px: 40, key}]
const cases: Record<string, [Spec[], Spec[]]> = {
  "another widget": [[B(0, 3, 60, "a")], [B(0, 3, 60, "b")]],
  "heights of two lines exchanged": [[B(0, 3, 30, "a"), B(4, 7, 90, "b")], [B(0, 3, 90, "b"), B(4, 7, 30, "a")]],
  "the same, a text line between": [[B(0, 3, 30, "a"), B(8, 13, 90, "b")], [B(0, 3, 90, "b"), B(8, 13, 30, "a")]],
  "two blocks for one": [[B(0, 7, 60, "a")], [B(0, 3, 30, "b"), B(4, 7, 30, "c")]],
  "one block for two": [[B(0, 3, 30, "b"), B(4, 7, 30, "c")], [B(0, 7, 60, "a")]],
  "made again, equal": [[B(0, 3, 60, "a")], [B(0, 3, 60, "a")]],
  "mark": [one("mark", 0, 3, "a"), one("mark", 0, 3, "b")],
  "line class": [one("line", 0, 0, "a"), one("line", 0, 0, "b")],
  "inline replace": [one("inline", 0, 2, "a"), one("inline", 0, 2, "b")],
  "block widget beside text": [one("widget", 4, 4, "a"), one("widget", 4, 4, "b")],
}
for (const [name, [a, b]] of Object.entries(cases)) {
  const x = cm6(doc, a, b), y = patched(doc, a, b), stale = J(x.held) != J(x.fresh)
  console.log(`${name}: cm6 ${stale ? "stale" : "fresh"}, height ${!!(x.flags & HEIGHT)}; patched ${J(y.held) != J(y.fresh) ? "stale" : "fresh"}, height ${!!(y.flags & HEIGHT)}`)
  if (stale) console.log(`  held  ${J(x.held)}\n  fresh ${J(x.fresh)}`)
}

let seed = 7
const rnd = (n: number) => { // mulberry32
  seed = (seed + 0x6D2B79F5) | 0
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
  return ((t ^ t >>> 14) >>> 0) % n
}
const count = {pairs: 0, stale: 0, staleTopOrHeight: 0, stalePatched: 0, flaggedByPatchAlone: 0, ofThoseNoBlockDiffered: 0, anyOtherDifference: 0}
for (let i = 0; i < 40000; i++) {
  const lines = Array.from({length: i % 10 == 0 ? 80 + rnd(40) : 2 + rnd(5)}, () => "x".repeat(rnd(6))), text = lines.join("\n"), at = [0]
  for (const l of lines) at.push(at[at.length - 1] + l.length + 1)
  const gen = () => {
    const out: Spec[] = []
    for (let k = 0; k < lines.length; k++) {
      const r = rnd(8), from = at[k], to = from + lines[k].length, px = 20 * (1 + rnd(3)), key = "k" + rnd(3)
      if (r < 4) { if (rnd(4) == 0 && k + 1 < lines.length) k++; out.push(B(from, at[k] + lines[k].length, px, key)) }
      else if (r == 4 && to > from) out.push({kind: "inline", from, to, px, key})
      else if (r == 5) out.push({kind: "widget", from, to: from, px, key})
      else if (r == 6 && to > from) out.push({kind: "mark", from, to, px, key})
    }
    return out
  }
  const a = gen(), b = rnd(3) ? gen() : a.map(s => rnd(2) ? {...s, key: "k" + rnd(3)} : s)
  const x = cm6(text, a, b), y = patched(text, a, b), stale = J(x.held) != J(x.fresh)
  const heights = (bs: any[]) => J(bs.map(q => [q[2], q[3]]))
  count.pairs++
  if (stale) { count.stale++; if (heights(x.held) != heights(x.fresh)) count.staleTopOrHeight++ }
  if (J(y.held) != J(y.fresh)) count.stalePatched++
  if (y.flags == (x.flags | HEIGHT) && y.flags != x.flags) { count.flaggedByPatchAlone++; if (!stale) count.ofThoseNoBlockDiffered++ }
  else if (y.flags != x.flags) count.anyOtherDifference++
  if (J(x.fresh) != J(y.fresh)) count.anyOtherDifference++
}
console.log(J(count))
