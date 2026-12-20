// Page probe of the tooltip chunk's (a) run: HoverPlugin.startHover on wide and astral characters
// (mirrors/cm6/view/src/tooltip.ts:679-690): for each pointer x across a line, the position and side the source
// receives (or none), and what view.coordsForChar returns at the position before (`pos - 1`, tooltip.ts:687), which for
// an astral character is the middle of its surrogate pair.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/tooltip/probe-page-wide.ts
import {EditorView, hoverTooltip} from "@codemirror/view"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  for (const [name, doc] of [["astral emoji", "a\u{1F600}b"], ["cjk", "a中b"], ["astral narrow", "a\u{1D400}b"]] as const) {
    const calls: any[] = []
    const ext = hoverTooltip((view, pos, side) => { calls.push([pos, side]); return null }, {hoverTime: 10})
    const v = new EditorView({doc, extensions: [ext], parent: parent()})
    clock().advance(100)
    const R = (r: any) => r && [r.left, r.right]
    const c = [0, 1, 2, 3, 4].filter(p => p <= doc.length).map(p => [p, R(v.coordsAtPos(p)), R(v.coordsForChar(p))])
    const top = v.coordsAtPos(0)!.top + 2
    const hits: any[] = []
    for (let x = 4; x <= 44; x += 2) {
      calls.length = 0
      const t = document.elementFromPoint(x, top) || document.body
      t.dispatchEvent(new MouseEvent("mousemove", {bubbles: true, clientX: x, clientY: top}))
      clock().advance(20)
      hits.push([x, v.posAtCoords({x, y: top}), calls.length ? calls[0] : null])
      t.dispatchEvent(new MouseEvent("mouseleave", {relatedTarget: document.body}))
    }
    out[name] = {coords: c, hits}
    v.destroy(); parent().innerHTML = ""
  }
  return out
}
