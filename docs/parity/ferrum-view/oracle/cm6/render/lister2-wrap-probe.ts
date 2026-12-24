import {EditorView, BlockWrapper, Decoration} from "@codemirror/view"
import {EditorState, RangeSet} from "@codemirror/state"
;(globalThis as any).__probe = () => {
  const out: any = {}
  for (const to of [5, 6]) {
    const w = BlockWrapper.create({tagName: "section"})
    const view = new EditorView({state: EditorState.create({doc: "abcde\nfgh\nij",
      extensions: [EditorView.blockWrappers.of(BlockWrapper.set([w.range(0, to)]))]}),
      parent: document.getElementById("editor")!})
    out["to" + to] = Array.from(view.contentDOM.children).map(e => e.nodeName + ":" + e.textContent)
    view.destroy()
  }
  // line decoration at a mid-line position
  const ld = Decoration.line({class: "x"})
  const view = new EditorView({state: EditorState.create({doc: "abcde\nfgh",
    extensions: [EditorView.decorations.of(Decoration.set([ld.range(2), ld.range(6)]))]}),
    parent: document.getElementById("editor")!})
  out.lines = Array.from(view.contentDOM.querySelectorAll(".cm-line")).map(e => e.className)
  view.destroy()
  return out
}
