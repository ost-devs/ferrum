// motion (a), S4 part 2: page probe for the zero-width rectangle arm of InlineCoordsScan.scan
// (mirrors/cm6/view/src/cursor.ts:307, `if (rect.width == 0 && rects.length > 1) continue`), in the browser runner's page
// (tools/cm6/page_probe.ts; linux by default: the test font, 8 px per ASCII character; Chromium layout under every
// platform flag). Each document is mounted with lineWrapping in an editor 10em wide, so that the line wraps.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/motion/probe-page-rects.ts
// Case "rects": per document, every single-character text range whose client rectangles are not exactly one rectangle
// of positive width ("c<offset>": [[left, right, round(top), round(bottom)], ...]), and the client rectangles of each
// span of the line ("span<i>"). A piece with several rectangles one of which has zero width would show here as a
// "c" or "span" entry holding a rectangle with left == right beside others.
import {EditorView, Decoration} from "@codemirror/view"
import {EditorState, Range} from "@codemirror/state"
const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
let current: EditorView | null = null
function mount(doc: string, extensions: any[] = []) {
  if (current) current.destroy()
  current = new EditorView({state: EditorState.create({doc, extensions}), parent: parent()})
  clock().advance(100)
  return current
}
const narrow = EditorView.theme({"&": {width: "10em"}})
const deco = (...d: Range<Decoration>[]) => EditorView.decorations.of(Decoration.set(d, true))
const rr = (l: DOMRectList) => Array.from(l).map(r => [r.left, r.right, Math.round(r.top), Math.round(r.bottom)])
;(globalThis as any).__probe = async () => {
  const rects: Record<string, any> = {}

  const docs: [string, string, any[]][] = [
    ["plain", "aaaa bbbb cccc dddd eeee ffff", []],
    ["spaces", "aaaa bbbb cccc    dddd eeee ffff", []],
    ["mark10", "aaaa bbbb cccc dddd eeee ffff", [deco(Decoration.mark({attributes: {style: "color: red"}}).range(10, 20))]],
    ["mark15", "aaaa bbbb cccc dddd eeee ffff", [deco(Decoration.mark({attributes: {style: "color: red"}}).range(15, 20))]],
    ["mark14", "aaaa bbbb cccc dddd eeee ffff", [deco(Decoration.mark({attributes: {style: "color: red"}}).range(14, 20))]],
    ["mark5_15", "aaaa bbbb cccc dddd eeee ffff", [deco(Decoration.mark({attributes: {style: "color: red"}}).range(5, 15))]],
    ["longword", "aaaa bbbbbbbbbbbbbbbbbbbbbbbbb cc", []],
    ["markHanging", "aaaa bbbb cccc    dddd eeee ffff", [deco(Decoration.mark({attributes: {style: "color: red"}}).range(14, 18))]],
    ["markInWord", "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", [deco(Decoration.mark({attributes: {style: "color: red"}}).range(17, 22))]],
    ["markInWord2", "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb", [deco(Decoration.mark({attributes: {style: "color: red"}}).range(10, 18))]],
    ["markPadded", "aaaa bbbb cccc dddd eeee ffff", [deco(Decoration.mark({attributes: {style: "padding: 0 4px"}}).range(10, 20))]],
    ["tabWrap", "aaaa bbbb cccc\tdddd eeee ffff", []],
    ["rtlMix", "aaaa bbbb אבגד dddd eeee ffff", [deco(Decoration.mark({attributes: {style: "color: red"}}).range(8, 17))]],
  ]
  for (const [name, doc, ext] of docs) {
    const v = mount(doc, [EditorView.lineWrapping, narrow, ...ext])
    const res: any = {}
    // every element and text range per cluster
    const line = v.contentDOM.querySelector(".cm-line")!
    const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT)
    let n: Node | null, base = 0
    while ((n = walker.nextNode())) {
      const t = n.nodeValue!
      for (let i = 0; i < t.length; i++) {
        const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1)
        const rs = rr(r.getClientRects())
        if (rs.length != 1 || rs.some(x => x[1] - x[0] == 0)) res["c" + (base + i)] = rs
      }
      base += t.length
    }
    line.querySelectorAll("span").forEach((s, i) => { res["span" + i] = rr(s.getClientRects()) })
    rects[name] = res
  }
  return {rects}
}
