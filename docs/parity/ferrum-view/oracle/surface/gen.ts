// What the browser answers about an editor cm6 has drawn: the numbers Ferrum's fake surface is compared with
// (design.md 11.1, "What keeps it honest"). Writes answers.jsonl beside this file (docs/parity/ferrum-view/plan.md,
// "Beside the fixtures"). No fixture: nothing replays it, and spec_check does not see it.
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/surface/gen.ts
//   ... gen.ts --scan    chooses the programs again and writes programs.json (a quarter of an hour)
// It prints the count of each property below, and fails, writing nothing, when a chosen program has no answers, when
// a rule has fewer than 30 programs, when the file reaches 5 MB, or when a count is not the one this header states.
//
// The programs are inputs of the committed fixtures of every chunk that mounts a view (all but `heights`), linux, by
// id in programs.json, each run through its chunk's interpreter in a document of its own (tools/cm6/browser.ts:
// Chromium, a window of 800 by 600, the test font of tools/cm6/browser/, whose characters are 0, 8 or 16 px wide at
// 16 px, the slot #editor 600 by 400). One step is added after the last, the op `surface.answers` of answers.ts. Its
// output is the program's own too, and must be the fixture's.
//
// The state read is the same for all: what is drawn when the last step has returned, the program's clock not moved
// since. A measure the last step asked for has not run, a frame or a timer it set has not fired. After trusted input,
// a resize or a zoom (page.ts, "between"), the browser has settled first: its own events and two of its frames, none
// of them on the program's clock. The numbers are the browser's (getBoundingClientRect, getClientRects,
// getComputedStyle, offsetWidth, clientWidth, scrollWidth); cm6's tiles say only what each is of: the kind, the
// place, the document positions.
//
// A row, one JSON object to a line: `chunk` and `id`, the fixture; `unit`, "px", CSS pixels, of every length;
// `encoding`, "utf16", the unit of every document position (Ferrum's are bytes); `holds`, the properties below it
// has; then the answers. A rectangle is [left, top, right, bottom] in the window, not rounded. `rect` is the border
// box; `rects`, one for each box or fragment, in the order the browser gives them. A padding is [top, right, bottom,
// left].
// - `window`: `layout` [width, height]; `visual` and `visualTop`, the visual viewport's size and top; `scroll` [x,
//   y].
// - `containers`, from the content's parent outward: `name` ("scroller", "editor", "slot", "outside", "body",
//   "html"), `rect`, `layout` (offsetWidth, offsetHeight), `client` (clientWidth, clientHeight), `scroll`
//   (scrollLeft, scrollTop), `scrollSize` (scrollWidth, scrollHeight), `overflow` [x, y], `position`.
// - `content`: `rect`, `layout`, `client`, `padding`, `direction`, `whiteSpace`, `wraps`, `fontSize`.
// - `blocks`, every drawn block in document order, a wrapper before its own: `kind` ("line", "wrapper", "gap",
//   "widget", "replacement", a block that hides text and draws nothing); `path`, the index among its parent's
//   children at each depth from the content; `from`, `to`; `breakAfter`, whether a line break follows it; `rect`.
//   A wrapper has `name`, the element's, `classes` and `padding`. A widget and a replacement have `side`: "before",
//   "after", or null.
//   A line has `padding`, `textIndent`, `fontSize`, `lineHeight`, `direction`; `end`, the rects of the <br> that cm6
//   puts at the end of a line, null when it has none; and `pieces`, in document order, the marks around them left
//   out:
//   - a text: `from`, `to`, `text`, `fontSize`, and `clusters`, one for each grapheme cluster of that text
//     (Intl.Segmenter): `from`, `to`, `rects`. A cluster that two texts share is cut where they meet.
//   - a "widget", or a "replacement" that draws nothing: `from`, `to`, `side`, `inclusive` [start, end], `rect`,
//     `rects`, and `edgeBefore` and `edgeAfter`, the rect of the image cm6 puts at that edge for the cursor, null
//     when there is none.
// - `around`, every element of the editor outside the content (gutters, panels, tooltips, layers, an application's),
//   but the scroller and the live region: `path`, the index among the children at each depth from the editor's
//   element; `name`; `classes`, without the generated ones of style-mod; `rect`; `fontSize`; `hidden`, true when its
//   visibility is hidden. An SVG's children are left out.
//
// Left out by the scan: an input that is one expression; a program that ends in an error, runs under another
// platform's flags, draws no editor or several, draws a lone surrogate, or changed the drawn document from outside;
// one whose row is over 40,000 bytes; one with an op Ferrum's replayer stops at (`how` "skip" in raw/replay.jsonl);
// one of docs/parity/ferrum-view/oracle/ferrum-page/fixtures.jsonl, which Ferrum's replay compares with another output
// (design.md 4.7). The plain run fails when a chosen program is in that file. The scan behind programs.json, of
// 2026-12-31, also left out the fixtures of eight lists that commit 9fc403f3 took out of the tree for that one.
// Of the rest it takes, for each property below, the rarest first, up to 60 programs, the chunks in turn, in the
// order of a hash of their names, and then others in the same order while the file has room.
//
// How many programs have each property. The first nine are the rows of design.md 11.1's first table but the
// platform's:
//   looks 95; blocks stack 223; text in a line 809; order in a row 103; another size 64; empty lines 196; widget
//   edges 152; scrolling 133; around the content 269;
// and of the rest:
//   wrapping lines 60; right-to-left text 108; wide characters 130; combining characters 70; tabs 78; another font
//   size 64; block wrappers 60; a set width 84; block widgets 100; gaps 81; inline widgets 115; replacements 71;
//   gutters 109; panels 60; tooltips 62; layers 78; a scrolled container 77; a right-to-left editor 72;
// "looks" and "another size": a size, padding or indent that is not the base theme's; a size other than 16 px. "text
// in a line": a text with a cluster; "order in a row": a Hebrew or Arabic text of two clusters or more. "empty
// lines": a line with an `end` and no piece. "scrolling": a container inside the body with content larger than
// itself, or a scroll that is not 0; "a scrolled container", the second alone. "wrapping lines": the lines wrap and
// one has two rows. "a set width": the editor is not as wide as the slot.
// By chunk: decoration 82; extension 71; gutter 141; input 92; layer 97; motion 72; render 143; tooltip 95; view 78.
// In all 871 programs.
import {mkdirSync, readFileSync, writeFileSync} from "node:fs"
import {dirname, join, relative, resolve} from "node:path"
import {fileURLToPath} from "node:url"
import {createHash} from "node:crypto"
import {openBrowser} from "@harness/browser"

const HERE = dirname(fileURLToPath(import.meta.url)), VIEW = resolve(HERE, "..", ".."), REPO = resolve(VIEW, "..", "..", "..")
const COPY = join(REPO, ".scratch", "surface", "oracle", "cm6"), CHOSEN = join(HERE, "programs.json"), OUT = join(HERE, "answers.jsonl")
const CHUNKS = ["decoration", "extension", "gutter", "input", "layer", "motion", "render", "tooltip", "view"]
const LIMIT = 5_000_000
type Fixture = {id: string, input: any, output: any}

/** The chunk's interpreter with the op `surface.answers` of answers.ts: a module that imports both. */
function interpreter(chunk: string) {
  const dir = join(COPY, chunk), to = (f: string) => JSON.stringify(relative(dir, f))
  mkdirSync(dir, {recursive: true})
  writeFileSync(join(dir, "interp.ts"), `import {lang as chunk} from ${to(join(VIEW, "oracle", "cm6", chunk, "interp.ts"))}\n` +
    `import {register} from ${to(join(HERE, "answers.ts"))}\nexport const lang = register(chunk)\n`)
}
function fixtures(chunk: string, keep: (id: string) => boolean): Fixture[] {
  return readFileSync(join(VIEW, "fixtures", chunk + ".jsonl"), "utf8").split("\n").filter(l => l && keep(/^\{"id":"([^"]+)"/.exec(l)![1])).map(l => JSON.parse(l))
}
/** The fixture's program with the answers read as its last step; its own output stays beside them. */
const asked = (input: any) => ({...input, steps: [...input.steps, {op: "surface.answers", as: "surface answers"}], out: {own: input.out, answers: {$: "surface answers"}}})
const same = (a: any, b: any) => JSON.stringify(a) == JSON.stringify(b)

// ---- what a row of answers holds, read from the answers alone
const RULES = ["looks", "blocks stack", "text in a line", "order in a row", "another size", "empty lines", "widget edges", "scrolling", "around the content"] as const
const HOLDS = ["wrapping lines", "right-to-left text", "wide characters", "combining characters", "tabs", "another font size", "block wrappers", "a set width",
  "block widgets", "gaps", "inline widgets", "replacements", "gutters", "panels", "tooltips", "layers", "a scrolled container", "a right-to-left editor"] as const
function holds(a: any): string[] {
  const has = new Set<string>(), lines = a.blocks.filter((b: any) => b.kind == "line"), texts: any[] = [], pieces: any[] = []
  for (const l of lines) for (const p of l.pieces) { pieces.push(p); if (p.kind == "text") texts.push(p) }
  const editor = a.containers.find((c: any) => c.name == "editor"), kinds = new Set(a.blocks.map((b: any) => b.kind))
  const rtl = (s: string) => /[\p{Script=Hebrew}\p{Script=Arabic}]/u.test(s)
  const cls = (c: string) => a.around.some((e: any) => e.classes.includes(c))
  if (a.content.wraps && lines.some((l: any) => { const ys = l.pieces.flatMap((p: any) => p.kind == "text" ? p.clusters.flatMap((c: any) => c.rects) : p.rects); return ys.some((r: any) => ys.some((q: any) => q[1] >= r[3])) })) has.add("wrapping lines")
  if (texts.some(t => rtl(t.text))) has.add("right-to-left text")
  if (texts.some(t => t.clusters.some((c: any) => c.rects.length && c.rects[0][2] - c.rects[0][0] == t.fontSize && !/\t/.test(t.text.slice(c.from - t.from, c.to - t.from))))) has.add("wide characters")
  if (texts.some(t => /\p{M}/u.test(t.text))) has.add("combining characters")
  if (texts.some(t => t.text.includes("\t"))) has.add("tabs")
  if (texts.some(t => t.fontSize != 16)) has.add("another font size"), has.add("another size")
  if (kinds.has("wrapper")) has.add("block wrappers")
  if (editor.rect[2] - editor.rect[0] != 600 && editor.rect[2] > editor.rect[0]) has.add("a set width")
  if (kinds.has("widget")) has.add("block widgets")
  if (kinds.has("gap")) has.add("gaps")
  if (pieces.some(p => p.kind == "widget")) has.add("inline widgets")
  if (pieces.some(p => p.kind == "replacement") || kinds.has("replacement")) has.add("replacements")
  if (cls("cm-gutters")) has.add("gutters")
  if (cls("cm-panels")) has.add("panels")
  if (cls("cm-tooltip")) has.add("tooltips")
  if (cls("cm-layer")) has.add("layers")
  if (a.containers.some((c: any) => c.scroll[0] || c.scroll[1]) || a.window.scroll[0] || a.window.scroll[1]) has.add("a scrolled container"), has.add("scrolling")
  if (a.content.direction == "rtl") has.add("a right-to-left editor")
  if (a.containers.some((c: any) => c.name != "html" && c.name != "body" && /auto|scroll/.test(c.overflow.join()) && (c.scrollSize[0] > c.client[0] || c.scrollSize[1] > c.client[1]))) has.add("scrolling")
  if (lines.some((l: any) => !same(l.padding, [0, 2, 0, 6]) || l.textIndent || l.fontSize != 16) || !same(a.content.padding, [4, 0, 4, 0]) || has.has("another font size")) has.add("looks")
  if (has.has("block widgets") || has.has("gaps") || has.has("block wrappers")) has.add("blocks stack")
  if (texts.some(t => t.clusters.length)) has.add("text in a line")
  if (texts.some(t => rtl(t.text) && t.clusters.length > 1)) has.add("order in a row")
  if (lines.some((l: any) => l.end && !l.pieces.length)) has.add("empty lines")
  if (pieces.some(p => p.edgeBefore || p.edgeAfter)) has.add("widget edges")
  if (a.around.length) has.add("around the content")
  return [...RULES, ...HOLDS].filter(h => has.has(h))
}

const row = (chunk: string, f: Fixture, a: any) => JSON.stringify({chunk, id: f.id, unit: "px", encoding: "utf16", holds: holds(a), ...a})

/** Run fixtures of a chunk; for each, its answers, or why it has none. */
async function run(chunk: string, fs: Fixture[], each: (f: Fixture, a: any, skip: string | null) => void) {
  interpreter(chunk)
  process.env.REPLAY_ORACLE = COPY
  const b = await openBrowser({crate: "ferrum-view", chunk})
  try {
    const outs = await Promise.all(fs.map(f => b.run(asked(f.input), 20000)))
    fs.forEach((f, i) => {
      const o = outs[i], a = o?.ok?.answers
      if (!o?.ok) each(f, null, "the program ends in an error")
      else if (!same({ok: o.ok.own}, f.output)) each(f, null, "the program gave another output than its fixture")
      else each(f, a, a.skip ?? (JSON.stringify(a).includes('{"utf16":') ? "a lone surrogate is drawn, no text of Ferrum's" : null))
    })
  } finally { await b.close() }
}

/** The fixtures of a chunk Ferrum's replay compares with another output than the recorded one (design.md 4.7). */
function elsewhere(chunk: string): Set<string> {
  return new Set(readFileSync(join(VIEW, "oracle", "ferrum-page", "fixtures.jsonl"), "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk == chunk).map(r => r.id))
}

async function scan() {
  const skips = new Map<string, Set<string>>()
  for (const l of readFileSync(join(VIEW, "raw", "replay.jsonl"), "utf8").split("\n")) if (l) { const r = JSON.parse(l); if (r.how == "skip") { if (!skips.has(r.chunk)) skips.set(r.chunk, new Set()); skips.get(r.chunk)!.add(r.op) } }
  const why: Record<string, number> = {}, all: {chunk: string, id: string, size: number, holds: string[], key: string}[] = []
  const no = (w: string) => { why[w] = (why[w] ?? 0) + 1 }
  for (const chunk of CHUNKS) {
    const other = elsewhere(chunk), skip = skips.get(chunk) ?? new Set(), fs: Fixture[] = []
    for (const f of fixtures(chunk, () => true)) {
      const text = JSON.stringify(f.input), ops = new Set(Array.from(text.matchAll(/"op":"([^"]+)"/g), m => m[1]))
      if (!Array.isArray(f.input.steps)) no("one expression, no view")
      else if (!f.output.ok) no("the program ends in an error")
      else if ((f.input.platform ?? "linux") != "linux") no("another platform's flags")
      else if (other.has(f.id)) no("compared with its output under cm6.patch (design.md 4.7)")
      else if ([...ops].some(o => skip.has(o))) no("an op the replayer stops at (raw/replay.jsonl, skip)")
      else fs.push(f)
    }
    await run(chunk, fs, (f, a, w) => {
      if (w) { no(w); return }
      const r = row(chunk, f, a), h = holds(a)
      if (!a.blocks.length) no("nothing drawn"); else all.push({chunk, id: f.id, size: r.length, holds: h, key: createHash("sha256").update(chunk + f.id).digest("hex")})
    })
    console.error(chunk, fs.length, "run;", all.length, "with answers so far")
  }
  // choose: the rarest property first, each until it has QUOTA programs, chunks in turn, in an order no property of a
  // program enters (a hash of its name); then more of the rest while the file has room
  const QUOTA = 60, taken = new Set<any>(), count = (h: string) => [...taken].filter(x => x.holds.includes(h)).length
  let size = 0
  const take = (x: any) => { taken.add(x); size += x.size + 1 }
  const inTurn = (xs: any[]) => { const by = CHUNKS.map(c => xs.filter(x => x.chunk == c).sort((a, b) => a.key < b.key ? -1 : 1)), out: any[] = []; for (let i = 0; by.some(l => i < l.length); i++) for (const l of by) if (i < l.length) out.push(l[i]); return out }
  const small = all.filter(x => x.size <= 40000), props = [...RULES, ...HOLDS].map(h => ({h, xs: small.filter(x => x.holds.includes(h))})).sort((a, b) => a.xs.length - b.xs.length)
  for (const {h, xs} of props) for (const x of inTurn(xs)) { if (count(h) >= QUOTA) break; if (!taken.has(x)) take(x) }
  for (const x of inTurn(small)) if (!taken.has(x) && size + x.size + 1 < LIMIT * 0.9) take(x)
  const chosen: Record<string, string[]> = {}
  for (const c of CHUNKS) chosen[c] = [...taken].filter(x => x.chunk == c).map(x => x.id).sort()
  writeFileSync(CHOSEN, "{\n" + CHUNKS.map(c => ` ${JSON.stringify(c)}: ${JSON.stringify(chosen[c])}`).join(",\n") + "\n}\n")
  console.log("left out:", why, "\nwith answers:", all.length, "chosen:", taken.size, "bytes:", size)
  console.log("available:", Object.fromEntries(props.map(({h, xs}) => [h, xs.length])))
}

async function main() {
  const chosen = JSON.parse(readFileSync(CHOSEN, "utf8")), rows: string[] = [], counts: Record<string, number> = {}, per: Record<string, number> = {}, bad: string[] = []
  for (const h of [...RULES, ...HOLDS]) counts[h] = 0
  for (const chunk of CHUNKS) {
    const want = new Set<string>(chosen[chunk]), other = elsewhere(chunk)
    for (const id of want) if (other.has(id)) bad.push(`${chunk} ${id}: compared with its output under cm6.patch (design.md 4.7); choose again with --scan`)
    await run(chunk, fixtures(chunk, id => want.has(id)), (f, a, w) => {
      if (w) { bad.push(`${chunk} ${f.id}: ${w}`); return }
      rows.push(row(chunk, f, a)); per[chunk] = (per[chunk] ?? 0) + 1
      for (const h of holds(a)) counts[h]++
    })
  }
  const text = rows.join("\n") + "\n"
  console.log(`${rows.length} programs, ${Buffer.byteLength(text)} bytes`, per, counts)
  if (bad.length) throw new Error("programs with no answers:\n" + bad.join("\n"))
  if (Buffer.byteLength(text) >= LIMIT) throw new Error("the file is over 5 MB")
  for (const h of RULES) if (counts[h] < 30) throw new Error(`fewer than 30 programs: ${h}`)
  const head = readFileSync(fileURLToPath(import.meta.url), "utf8").split("\nimport ")[0].replace(/\n\/\/ */g, " ")
  const stated = [...[...RULES, ...HOLDS].map(h => `${h} ${counts[h]};`), ...CHUNKS.map(c => `${c} ${per[c]}`), `${rows.length} programs`]
  for (const t of stated) if (!head.includes(t)) throw new Error(`the header does not state "${t}"`)
  writeFileSync(OUT, text)
}
;(process.argv.includes("--scan") ? scan() : main()).catch(e => { console.error(e); process.exit(1) })
