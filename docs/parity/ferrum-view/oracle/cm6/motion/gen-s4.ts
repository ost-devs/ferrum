// S4 generator of chunk `motion` (ferrum-view), part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "motion matcher,
// part 1"): the fixtures that settle the entries of docs/parity/ferrum-view/raw/motion-blind.jsonl whose `cm6` is in
// mirrors/cm6/view/src/bidi.ts, and that reach the coverage sites bidi.ts:356, :360 and :361. It appends to
// docs/parity/ferrum-view/fixtures/motion.jsonl after gen-2.ts's F0246 (fixtureWriter(path, false), ids from F0247);
// oracle/cm6/order.json runs it after gen-1.ts and gen-2.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/motion/gen-s4.ts
// Each fixture is a program of interp.ts (its header documents every op; this file adds none), run in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm.
//
// The cases:
// - nested.*: lines of isolates nested `depth` deep, each isolate's direction the opposite of its parent's and its text
//   in its own direction, so that each level of nesting raises the span level by one (view.BidiSpan.B36): spans up to
//   level 11. moveVisually returns cursors whose bidiLevel EditorSelection.cursor stores as at most 6
//   (mirrors/cm6/state/src/selection.ts:203); the walks show what that does once a span's level is 7 or more
//   (view.EditorView.moveByChar.B21). The outer text's level is 0, 1 or 2 (LTR text in an LTR
//   editor, RTL text, LTR text in an RTL editor), so depths 5, 6 and 7 put the maximum level on either side of 7. The astral variant writes each left-to-right letter as an astral letter (U+1D400 + k, two code units) and
//   puts the line second in its document, after a line "\u{1D400}" (line.from 3): bidi.ts:430's startIndex.
// - clamp.*: the clamp itself: cursor.parts of cursors made with bidi levels 5 to 9, BidiSpan.find with level 6 and 7
//   at a boundary of a level-6 and a level-7 span, and moveVisually from that boundary with bidi level 6, 7 and none.
// - view.nested: the same nesting as decorations of a mounted view (ext.isolates, one mark per level), stepped with
//   EditorView.moveByChar (cursor.ts:79 calls moveVisually), in a left-to-right and a right-to-left editor.
// - reverse.adjacentIsolates: a right-to-left line holding a left-to-right isolate whose text has a right-to-left run
//   holding two adjacent isolates, after an isolate in the left-to-right text: emitSpans scans the isolate backwards
//   (bidi.ts:340, its level's parity differs from the base level's), the run of the other kind collects both inner
//   isolates for its recursion (bidi.ts:360-361), and the lookahead past the later one jumps over the earlier, adjacent
//   one (bidi.ts:356) and not over the first, which is not adjacent.
//
// Count: 14 fixtures, F0247 to F0260.
// Seed: 20261225 (rng of @harness/lib): 4 seeded fixtures (seeded.nested.<i>), each a line of nested isolates of a
// depth drawn from 1 to 9, the outer text's direction and the editor's drawn, its letters drawn per level from Latin,
// astral (U+1D400 + k), Hebrew and Arabic letters of that level's direction, walked both ways.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty line is part 1's mv.emptyLine (F0108); the smallest nesting here is one isolate (seeded);
//   single element / many: one isolate (seeded), nested isolates 5 to 9 deep, three isolates in one section (reverse);
//   equal and duplicate elements: two adjacent isolates of the same direction and of different directions (reverse);
//   adjacent, overlapping, nested: adjacent isolates (reverse), nested isolates (nested, view.nested);
//   boundaries: the line's start with assoc -1 and end with assoc 1 (walk starts), span boundaries between levels 5,
//     6, 7 (clamp), bidi levels 5 to 9 given to EditorSelection.cursor, the maximum level 6 against 7 (nested depth 5
//     and 6);
//   consumer and extreme values: the bidi levels a cursor carries are what moveVisually returns (the one mirrored
//     consumer that passes one, @codemirror/commands' extendSel at mirrors/cm6/commands/src/commands.ts:317, passes on
//     a level the view returned); depth 9 (level 10 or 11);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: Latin, Hebrew and Arabic letters, astral letters (astral
//     variant, seeded); line breaks are not in a bidi line (the state splits lines on them; the astral variant's line
//     is the second of its document);
//   100 times the typical size: not applicable (the cases turn on nesting depth, not length; a walk holds up to
//     4 * length + 8 steps).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/motion.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 247
const SEED = 20261225
const R = rng(SEED)
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "motion") ITEM[r.id] = r.item_id }

const MB = (...ns: number[]) => ns.map(n => `view.EditorView.moveByChar.B${n}`)
const BS = (...ns: number[]) => ns.map(n => `view.BidiSpan.B${n}`)
const LEVEL = ["view.BidiSpan.level.B1"]

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const list = (...of: any[]) => op("list", {of})
const rec = (of: Record<string, any>) => op("record", {of})
const cur = (head: number, assoc = 0, bidiLevel?: number) => op("cursor", {head, assoc, ...(bidiLevel !== undefined ? {bidiLevel} : {})})
const capture = (e: any) => op("capture", {do: e})

type Iso = [number, number, string, Iso[]?]
const LAT = "abcdefghijk", HEB = "\u05d0\u05d1\u05d2\u05d3\u05d4\u05d5\u05d6\u05d7\u05d8\u05d9\u05db"
const ARA = "\u0627\u0628\u062a\u062b\u062c\u062d\u062e\u062f\u0630\u0631\u0632"
const astral = (k: number) => String.fromCodePoint(0x1D400 + k)
/** A line of `depth` nested isolates: level k (0 the line's own text, of direction `first`) is `rtl` when (k odd) differs
 * from (first == "rtl"); one
 * letter of level k before the isolate of level k + 1 and one after it; `letter(k, isR)` gives level k's letter. */
function nested(depth: number, first: string, letter: (k: number, isR: boolean) => string) {
  const isR = (k: number) => (k % 2 == 1) != (first == "rtl")
  let left = "", right = ""
  const offs: number[] = []
  for (let k = 0; k <= depth; k++) { offs.push(left.length); left += letter(k, isR(k)) }
  for (let k = depth; k >= 0; k--) right += letter(k, isR(k))
  const text = left + right
  const build = (k: number): Iso[] => k > depth ? [] : [[offs[k], text.length - offs[k], isR(k) ? "rtl" : "ltr", build(k + 1)]]
  return {text, isolates: build(1), offs}
}
const plainLetter = (k: number, isR: boolean) => isR ? HEB[k] : LAT[k]
const astralLetter = (k: number, isR: boolean) => isR ? HEB[k] : astral(k)
/** Flatten nested isolates into [from, to, kind] marks for ext.isolates. */
const flat = (isos: Iso[]): [number, number, string][] => isos.flatMap(([f, t, d, inner]) => [[f, t, d] as [number, number, string], ...flat(inner || [])])

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "motion"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = FIRST_ID
  const check = (behaviors: string[]) => { for (const x of behaviors) if (!ITEM[x]) throw new Error("gen: unknown behavior " + x) }
  const nextId = () => "F" + String(n++).padStart(4, "0")
  const plain = (t: any): boolean => Array.isArray(t) ? t.every(plain) : t && typeof t == "object" ? !("op" in t) && Object.values(t).every(plain) : true
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    check(behaviors)
    if (!plain(out)) throw new Error("gen: an op in the out template of " + name)
    const input = {steps, out, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(encode(input)), nextId())
  }

  /** spans of the line, then walks from (from, -1) forward and (to, 1) backward. `lines` is the document; the line is
   * number `number`; `from` the line's start in the document. */
  const walks = (lines: string[], number: number, text: string, dir: string, isolates: Iso[]) => {
    const from = lines.slice(0, number - 1).reduce((s, l) => s + l.length + 1, 0)
    const max = 4 * text.length + 8
    const line = op("doc.line", {lines, number})
    const order = op("bidi.order", {text, dir, isolates})
    return rec({
      spans: op("spans", {of: order}),
      forward: op("bidi.walk", {line, order, dir, start: cur(from, -1), forward: true, max}),
      backward: op("bidi.walk", {line, order, dir, start: cur(from + text.length, 1), forward: false, max}),
    })
  }

  // ---------------------------------------------------------------------------------------------------------------
  // nested.*: depths 5 to 9, editor LTR and RTL, outer text of each direction (bidi.ts:462, selection.ts:203)
  // ---------------------------------------------------------------------------------------------------------------
  for (const variant of ["ascii", "astral"]) {
    for (const dir of ["ltr", "rtl"]) {
      const cases: Record<string, any> = {}
      for (const first of ["ltr", "rtl"]) for (const depth of [5, 6, 7, 9]) {
        const {text, isolates} = nested(depth, first, variant == "ascii" ? plainLetter : astralLetter)
        const lines = variant == "ascii" ? [text] : ["\u{1D400}", text]
        cases[`outer_${first}_depth${depth}`] = walks(lines, lines.length, text, dir, isolates)
      }
      F(MB(21, 4, 5, 9, 10, 8).concat(LEVEL, BS(36)), `nested.${dir}Editor`, [st("r", rec(cases))], $("r"), {
        variant: variant == "ascii" ? "Latin, Hebrew" : "astral, Hebrew",
        note: "per case: the line's spans [from, to, level], and bidi.walk from the line start (assoc -1) forward and the line end (assoc 1) backward, at most 4 * length + 8 steps; each isolate's text runs in its own direction" +
          (variant == "astral" ? "; the line is the document's second, after \"\\u{1D400}\" (line.from 3); left-to-right letters are U+1D400 + level" : "")})
    }
  }

  // ---------------------------------------------------------------------------------------------------------------
  // clamp.*: EditorSelection.cursor's bidi level and BidiSpan.find at a level-6/level-7 boundary
  // ---------------------------------------------------------------------------------------------------------------
  for (const variant of ["ascii", "astral"]) {
    // LTR editor, outer text LTR, depth 7: spans ... 6-7:6 10-11:7 (ascii offsets; see the fixture's spans)
    const {text, isolates, offs} = nested(7, "ltr", variant == "ascii" ? plainLetter : astralLetter)
    const lines = variant == "ascii" ? [text] : ["\u{1D400}", text]
    const from = variant == "ascii" ? 0 : 3
    const line = op("doc.line", {lines, number: lines.length})
    // offs[7] is the start of the level-7 isolate's text: the boundary of the level-6 letter before it and the level-7
    // letter at it, in line offsets
    const bnd = offs[7]
    const mvAt = (bidiLevel: number | undefined, assoc: number, forward: boolean) => list(
      op("bidi.moveVisually", {line, order: $("o"), dir: "ltr", start: cur(from + bnd, assoc, bidiLevel), forward}), op("bidi.movedOver"))
    F(MB(21, 4).concat(BS(41), LEVEL), `clamp.boundary`, [
      st("o", op("bidi.order", {text, dir: "ltr", isolates})),
      st("r", rec({
        spans: op("spans", {of: $("o")}),
        boundary: op("let", {value: bnd}),
        cursorLevels: list(...[5, 6, 7, 8, 9].map(l => op("cursor.parts", {of: cur(from + bnd, 1, l)}))),
        findLevel6: list(...[-1, 0, 1].map(a => capture(op("span.find", {order: $("o"), index: bnd, level: 6, assoc: a})))),
        findLevel7: list(...[-1, 0, 1].map(a => capture(op("span.find", {order: $("o"), index: bnd, level: 7, assoc: a})))),
        findNoLevel: list(...[-1, 0, 1].map(a => capture(op("span.find", {order: $("o"), index: bnd, level: -1, assoc: a})))),
        moveForward: rec({level6: mvAt(6, 1, true), level7: mvAt(7, 1, true), none: mvAt(undefined, 1, true)}),
        moveBackward: rec({level6: mvAt(6, -1, false), level7: mvAt(7, -1, false), none: mvAt(undefined, -1, false)}),
      }))], $("r"), {
      variant: variant == "ascii" ? "Latin, Hebrew" : "astral, Hebrew",
      note: "LTR editor, outer text LTR, 7 nested isolates; `boundary` is the line offset where the level-7 isolate's text starts; cursorLevels: cursor.parts of cursors made with bidi level 5 to 9; find*: BidiSpan.find at the boundary with assoc -1, 0, 1; move*: moveVisually from the boundary with bidi level 6, 7 and none, and the text moved over" +
        (variant == "astral" ? "; the line is the document's second (line.from 3)" : "")})
  }

  // ---------------------------------------------------------------------------------------------------------------
  // view.nested: the nesting as decorations of a mounted view, stepped by EditorView.moveByChar
  // ---------------------------------------------------------------------------------------------------------------
  for (const dir of ["ltr", "rtl"]) {
    const res: Record<string, any> = {}
    const steps: any[] = []
    let i = 0
    for (const depth of [5, 6, 7]) {
      const {text, isolates} = nested(depth, dir, plainLetter)
      const v = "v" + i++
      const ext: any[] = [op("ext.isolates", {ranges: flat(isolates)})]
      if (dir == "rtl") ext.push(op("ext.theme", {spec: {".cm-content": {direction: "rtl"}}}))
      steps.push(st(v, op("view.mount", {doc: text, extensions: ext})), op("clock.advance", {ms: 100}))
      steps.push(st(v + "r", rec({
        textDirection: op("view.textDirection", {view: $(v)}),
        spans: op("spans", {of: op("view.bidiSpans", {view: $(v), line: 1})}),
        forward: op("view.moveByCharSteps", {view: $(v), start: cur(0), forward: true, count: 2 * text.length + 4}),
        backward: op("view.moveByCharSteps", {view: $(v), start: cur(text.length), forward: false, count: 2 * text.length + 4}),
      })))
      steps.push(op("view.destroy", {view: $(v)}))
      res[`depth${depth}`] = $(v + "r")
    }
    F(MB(21, 9, 10).concat(LEVEL), `view.nested.${dir}Editor`, steps, res, {
      variant: "Latin, Hebrew",
      note: "a one-line document of isolates nested 5, 6 and 7 deep (outer text in the editor's direction), each level one ext.isolates mark; moveByCharSteps from cursor(0) forward and cursor(length) backward, 2 * length + 4 calls each; the document's first and last positions repeat once the motion has nowhere to go"})
  }

  // ---------------------------------------------------------------------------------------------------------------
  // reverse.adjacentIsolates: bidi.ts:340, :354-358 (:356), :360-361
  // ---------------------------------------------------------------------------------------------------------------
  for (const variant of ["ascii", "astral"]) {
    const L = variant == "ascii" ? "ab" : "\u{1D400}\u{1D401}"
    const pre = "\u05e9 ", inner = L + " \u05d0\u05d1", i2 = "y", i3 = "z", post = "\u05d2\u05d3 cd"
    const s1 = pre.length, text = pre + inner + i2 + i3 + post + " \u05ea"
    const a2 = s1 + inner.length, a3 = a2 + 1, e1 = a3 + 1 + post.length
    const lw = L.length / 2 // the first letter's length: 1 or 2
    // I0 over the second left-to-right letter (not adjacent to I2), I2 and I3 adjacent inside the right-to-left run
    const isolates: Iso[] = [[s1, e1, "ltr", [[s1 + lw, s1 + 2 * lw, "rtl"], [a2, a2 + 1, "rtl"], [a3, a3 + 1, "ltr"]]]]
    const isolatesSameDir: Iso[] = [[s1, e1, "ltr", [[s1 + lw, s1 + 2 * lw, "rtl"], [a2, a2 + 1, "rtl"], [a3, a3 + 1, "rtl"]]]]
    const isolatesThree: Iso[] = [[s1, e1, "ltr", [[a2, a2 + 1, "rtl"], [a3, a3 + 1, "ltr"]]]]
    const one = (isos: Iso[], dir: string) => rec({spans: op("spans", {of: op("bidi.order", {text, dir, isolates: isos})}),
      visual: op("spans.order", {of: op("bidi.order", {text, dir, isolates: isos}), dir})})
    F(BS(31, 33, 35, 36), `reverse.adjacentIsolates`, [st("r", rec({
      text: op("let", {value: text}),
      rtl: one(isolates, "rtl"), rtlSameDir: one(isolatesSameDir, "rtl"), rtlNoFirst: one(isolatesThree, "rtl"),
      ltr: one(isolates, "ltr"),
      walks: walks([text], 1, text, "rtl", isolates),
    }))], $("r"), {
      variant: variant == "ascii" ? "Latin, Hebrew" : "astral, Hebrew",
      note: "a right-to-left line \"\\u05e9 \" + LTR isolate (" + L.length + " units of Latin letters, a space, two Hebrew letters, two one-letter isolates, two Hebrew letters, \" cd\") + \" \\u05ea\"; the LTR isolate holds an RTL isolate over its second Latin letter and the two adjacent isolates (RTL then LTR; rtlSameDir: both RTL; rtlNoFirst: without the first); ltr: the same isolates in an LTR editor; walks: spans and moveVisually walks of the rtl case"})
  }

  // ---------------------------------------------------------------------------------------------------------------
  // seeded.nested.<i>
  // ---------------------------------------------------------------------------------------------------------------
  for (let s = 0; s < 4; s++) {
    const depth = 1 + R.int(9)
    const first = R.chance(0.5) ? "ltr" : "rtl", dir = R.chance(0.5) ? "ltr" : "rtl"
    const kinds: boolean[] = []
    for (let k = 0; k <= depth; k++) kinds.push(R.chance(0.5))
    const letter = (k: number, isR: boolean) => isR ? (kinds[k] ? HEB[k] : ARA[k]) : (kinds[k] ? LAT[k] : astral(k))
    const {text, isolates} = nested(depth, first, letter)
    F(MB(21, 4, 5, 9, 10, 8).concat(LEVEL), `seeded.nested.${s}`, [st("r", walks([text], 1, text, dir, isolates))], $("r"), {
      variant: "seeded: Latin, astral, Hebrew, Arabic", seed: SEED,
      note: `depth ${depth}, outer text ${first}, editor ${dir}; isolates: ${JSON.stringify(isolates)}`})
  }

  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
