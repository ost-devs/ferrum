// S4 second sample fix generator of chunk `motion` (ferrum-view): the fixtures the second sample fix run
// (docs/parity/ferrum-view/cards/spec-auditor.md "decoration, layer and motion, second sample") wrote for the claims
// the second sample's verifiers found crossed by no fixture (raw/verify-drawn-2.jsonl:81 on
// view.EditorView.visualLineSide.B1) and for mutant row 589 of raw/motion-mutants.jsonl when a case tells its sides
// apart. It appends to docs/parity/ferrum-view/fixtures/motion.jsonl after F0317 (fixtureWriter(path, false), ids
// from F0318); oracle/cm6/order.json runs it last for the chunk. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/motion/gen-fix-s2.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux), each program in a fresh document and realm. Case names start with "fix2.".
//
// The cases (the claim each crosses):
// - visualLineSide.wrapped (built from the verifier's page probe case claim_visualLineSide,
//   .scratch/verifier/a6190374ea9f5c523/pg.ts): visualLineSide on a 240-character line wrapped in a 200 px editor and
//   on a short Hebrew line holding an astral character, in an editor whose direction is right to left (variant rtl)
//   and in one left to right (variant ltr).
//
// Count: 2 fixtures (one case times its two variants). Seed: none drawn (rng is not used).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not reached here: F0182 holds the empty last line;
//   single element, many: a one-row line and a line of many rows;
//   equal and duplicate elements, the same object reused: not applicable (one line per call);
//   adjacent, overlapping, nested: not applicable (no ranges);
//   boundaries: each line's start and end; the wrapped line's ends lie on its first and last visual rows;
//   consumer and extreme values: no consumer package calls visualLineSide (deprecated);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII (lines 1, 2), Hebrew with an astral letter (line 3);
//     the result is line.from or line.to whatever the text, so line breaks other than \n turn nothing;
//   100 times the typical size: not applicable (the call reads the line's two ends).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/motion.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 318
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "motion") ITEM[r.id] = r.item_id }

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const adv = (ms: number) => op("clock.advance", {ms})
const rp = (e: any) => op("range.props", {of: e})
const theme = (spec: any) => op("ext.theme", {spec})
const WRAP = op("ext.lineWrapping")
const V = $("v")

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "motion"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = FIRST_ID
  const nextId = () => "F" + String(n++).padStart(4, "0")
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen: unknown behavior " + x)
    const input = encode({steps, out, case: name, ...extra, engine})
    write(ITEM[behaviors[0]], behaviors, input, b.run(input), nextId())
  }

  // ===== visualLineSide (editorview.ts:711): line 2 is "abc def " 30 times (240 characters) in a 200 px editor.
  for (const dir of ["rtl", "ltr"]) {
    const doc = op("concat", {of: ["ab\n", op("repeat", {text: "abc def ", count: 30}), "\n\u05d0\u{1D400}\u05d1"]})
    const steps: any[] = [
      st("v", op("view.mount", {doc, extensions: [WRAP, theme({"&": {width: "200px", direction: dir}})]})), adv(100),
      st("dir", op("view.textDirection", {view: V})),
      st("block2", op("view.lineBlockAt", {view: V, pos: 3})),
    ]
    const out: any = {dir: $("dir"), block2: $("block2")}
    for (const line of [1, 2, 3]) for (const end of [true, false]) {
      const k = `line${line}${end ? "End" : "Start"}`
      steps.push(st(k, rp(op("view.visualLineSide", {view: V, line, end}))))
      out[k] = $(k)
    }
    F(["view.EditorView.visualLineSide.B1"], "fix2.visualLineSide.wrapped", steps, out,
      {variant: dir, note: `an editor whose direction is ${dir}, 200 px wide, line 2 wrapped on many rows; line 3 Hebrew with U+1D400`})
  }

  await b.close()
}

main().catch(e => { console.error(e); process.exit(1) })
