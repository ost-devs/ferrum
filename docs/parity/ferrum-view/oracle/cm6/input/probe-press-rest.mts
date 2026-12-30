// Probe of chunk `input` (ferrum-view), S5 call 12 (Q203, Q205): what Chrome's default does after presses cm6 leaves
// unprevented that probe-press-default.mts and probe-press-shown.mts leave open: the release and the moves after such a
// press, several clicks after a touch, and presses in a widget whose events the editor ignores, by the element pressed.
// Trusted input on Chrome (linux). The interpreter is this chunk's, copied under .scratch/ with one addition: a spec of
// ext.widgets may give `html`, the widget's content. One line per case: the ranges shown before, whether the press was
// prevented, posAtCoords (precise false) at the press, then the transactions given by each step. It writes no fixture.
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/probe-press-rest.mts
import {mkdirSync, readFileSync, writeFileSync, cpSync} from "node:fs"
const COPY = ".scratch/press-rest/oracle/cm6/input"
mkdirSync(COPY, {recursive: true})
cpSync("docs/parity/ferrum-view/oracle/cm6/input", COPY, {recursive: true})
const I = COPY + "/interp.ts", src = readFileSync(I, "utf8"), at = `    return "to" in s ? Decoration.replace({widget})`
if (src.split(at).length != 2) throw new Error("the interpreter's ext.widgets has changed")
writeFileSync(I, src.replace(/\.\.\/\.\.\/\.\.\/\.\.\/\.\.\/\.\.\/\.harness/g, process.cwd() + "/.harness").replace(at,
  `    if (s.html) { const dom = widget.toDOM.bind(widget); widget.toDOM = (v: any) => { const d = (dom as any)(v); d.innerHTML = s.html; return d } }\n` + at))
process.env.REPLAY_ORACLE = ".scratch/press-rest/oracle/cm6"
const {openBrowser} = await import("@harness/browser")
const b = await openBrowser({crate: "ferrum-view", chunk: "input"}), engine = await b.stamp("linux")
const $ = (n: string) => ({$: n}), V = $("v"), op = (o: string, a: any = {}) => ({op: o, ...a})
const DOC = "hello world\nsecond line\nthird"
type Do = [string, number, any?]                    // press, move or release; x; button, clickCount, modifiers, y
const run = async (name: string, sel: number[], dos: Do[], o: any = {}) => {
  const steps: any[] = [op("list", {of: [], as: "log"}), op("view.create", {doc: DOC, selection: op("selection.make", {ranges: [sel], main: 0}),
    extensions: [op("ext.trLog", {log: $("log"), show: ["sel", "userEvent"]}), op("ext.allowMultiple"), ...(o.ext ?? [])], as: "v"}), op("clock.advance", {ms: 100}),
    op("page.preventCapture", {type: "paste"}), op("page.watchDefault", {type: "mousedown", as: "pd"}), op("page.watchDefault", {type: "dragstart", as: "ds"})]
  if (o.focus !== false) steps.push(op("view.focus", {view: V}), op("clock.advance", {ms: 60}), op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"}), op("view.observerFlush", {view: V}))
  if (o.touch) steps.push(op("event.fire", {view: V, type: "touchstart", define: {targetTouches: []}}), op("event.fire", {view: V, type: "touchend", define: {targetTouches: []}}), op("input.set", {view: V, field: "lastSelectionOrigin", value: null}))
  steps.push(op("page.domRanges", {as: "shown"}), op("view.posAtCoords", {view: V, precise: false, point: op("let", {value: {clientX: dos[0][1], clientY: dos[0][2]?.y ?? 15}}), as: "pos"}))
  const outs: any = {}
  dos.forEach(([kind, x, a = {}], i) => {
    const {y = 15, ...m} = a
    steps.push(op("input.mouse", {type: {press: "mousePressed", move: "mouseMoved", release: "mouseReleased"}[kind], x, y, clickCount: 1, ...m}), op("copy", {of: $("log"), as: "l" + i}))
    outs["l" + i] = $("l" + i)
  })
  steps.push(op("clock.advance", {ms: 100}), op("view.hasFocus", {view: V, as: "f"}), op("view.selectionFull", {view: V, as: "end"}))
  const r: any = await b.run({steps, out: {...outs, shown: $("shown"), pd: $("pd"), ds: $("ds"), pos: $("pos"), f: $("f"), end: $("end")}, engine} as any, 60000)
  if (!r.ok) return console.log(name, JSON.stringify(r))
  const tr = (l: any[]) => l.map(t => (t.sel ? t.sel.ranges.map((q: any) => q.anchor + ".." + q.head).join(",") : "no selection") + " " + t.userEvent).join(" + ") || "none"
  let n = 0
  console.log(`${name} | shown ${r.ok.shown} prevented ${r.ok.pd} pos ${r.ok.pos} | ` + dos.map(([k], i) => { const l = r.ok["l" + i].slice(n); n = r.ok["l" + i].length; return k + ": " + tr(l) }).join(" | ")
    + ` | end ${r.ok.end.ranges.map((q: any) => q.anchor + ".." + q.head)} focus ${r.ok.f}${r.ok.ds.length ? " dragstart" : ""}`)
}
const click = (x: number, a: any = {}): Do[] => [["press", x, a], ["release", x, a]]
const drag = (x: number, to: number, a: any = {}): Do[] => [["press", x, a], ["move", (x + to) >> 1, a], ["move", to, a], ["release", to, a]]
const M = {button: "middle"}, R = {button: "right"}, S = {modifiers: 8}
// character k of line 1 starts at x 6 + 8k
for (const [n, a] of [["primary", {}], ["middle", M], ["secondary", R]] as any) { await run(`on the selection, ${n}`, [2, 9], click(46, a)); await run(`beside the selection, ${n}`, [2, 5], click(86, a)) }
await run("no focus, main 2..9, middle on it", [2, 9], click(46, M), {focus: false})
await run("no focus, main 2..9, secondary on it", [2, 9], click(46, R), {focus: false})
for (const [n, sel] of [["cursor", [0, 0]], ["2..9", [2, 9]]] as any) {
  await run(`after a touch, main ${n}, click at 5`, sel, click(46), {touch: 1})
  await run(`after a touch, main ${n}, double click at 5`, sel, [...click(46), ...click(46, {clickCount: 2})], {touch: 1})
  await run(`after a touch, main ${n}, triple click at 5`, sel, [...click(46), ...click(46, {clickCount: 2}), ...click(46, {clickCount: 3})], {touch: 1})
  await run(`after a touch, main ${n}, drag 5 to 10`, sel, drag(46, 86), {touch: 1})
}
// a widget of 48 px at position 3: x 30 to 78 when its text is "[wwww]"
const w = (html?: string, extra: any = {}) => [op("ext.widgets", {specs: [{from: 3, name: "wwww", ignore: "all", ...(html ? {html} : {}), ...extra}]})]
for (const [n, html] of [["text", undefined], ["a button", "<button>press</button>"], ["a checkbox", "<input type=checkbox>"], ["a text field", "<input size=4>"],
  ["a link", "<a href='#x'>link here</a>"], ["user-select none", "<span style='user-select: none'>[wwww]</span>"], ["an image", "<img style='width: 48px; height: 16px'>"]] as any) {
  await run(`widget with ${n}, click left part`, [0, 0], click(36, {y: 13}), {ext: w(html)})
  await run(`widget with ${n}, click right part`, [0, 0], click(html && /button|check/.test(html) ? 38 : 70, {y: 13}), {ext: w(html)})
}
for (const x of [31, 33, 35, 73, 75, 77]) await run(`widget with text, 30 to 78, click at x ${x}`, [0, 0], click(x), {ext: w()})
await run("widget with text, Shift", [1, 1], click(70, S), {ext: w()})
await run("widget with a button, Shift", [1, 1], click(38, {y: 13, ...S}), {ext: w("<button>press</button>")})
for (const x of [36, 50, 58, 70]) {
  await run(`widget with text over 3 to 6, 30 to 78, Shift at x ${x}`, [1, 1], click(x, S), {ext: w(undefined, {to: 6})})
  await run(`widget with an image over 3 to 6, Shift at x ${x}`, [1, 1], click(x, S), {ext: w("<img style='width: 48px; height: 16px'>", {to: 6})})
}
await run("widget with text, double click", [0, 0], [...click(50), ...click(50, {clickCount: 2})], {ext: w()})
await run("widget with text, drag to the text after it", [0, 0], drag(50, 110), {ext: w()})
await run("widget with text, inside the selection 1..8", [1, 8], click(50), {ext: w()})
await run("widget with text, no focus", [2, 2], click(70), {ext: w(), focus: false})
await run("widget with a button, no focus", [2, 2], click(38, {y: 13}), {ext: w("<button>press</button>"), focus: false})
await run("widget with text, secondary", [0, 0], click(70, R), {ext: w()})
await b.close()
