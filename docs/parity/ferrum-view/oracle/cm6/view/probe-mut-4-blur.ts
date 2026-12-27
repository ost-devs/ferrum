// Page probe of the view part 4 survivor run (docs/parity/ferrum-view/cards/spec-auditor.md "view part 4, survivors:
// editorview.ts lines 423 to 913"): what `contentDOM.blur()` does when the view's content element is not its root's
// active element, as the mutant of raw/view-mutants.jsonl id 359 (editorview.ts:905 if T) calls it in destroy.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/view/probe-mut-4-blur.ts
// Cases:
//   scroller: the view's scrollDOM focused; contentDOM.blur(); which element is active before and after;
//   otherView: the content of a second view focused; the first view's contentDOM.blur();
//   none: nothing focused (body active);
//   shadowRootDocument: a view in a shadow root created with root: document (the root the view does not live in), its
//     content focused, so document.activeElement is the shadow host and root.activeElement is not contentDOM;
//     contentDOM.blur(); the shadow root's activeElement before and after.
import {EditorView} from "@codemirror/view"

const name = (e: Element | null, v: EditorView[]) => e == null ? "null" : e === document.body ? "body"
  : v.map((x, i) => e === x.contentDOM ? `content${i}` : e === x.scrollDOM ? `scroller${i}` : null).find(Boolean) ?? e.tagName

;(globalThis as any).__probe = () => {
  const out: any = {}
  const host = document.getElementById("editor")!
  {
    host.textContent = ""
    const a = new EditorView({doc: "abc", parent: host}), b = new EditorView({doc: "def", parent: host})
    a.scrollDOM.focus()
    const before = name(document.activeElement, [a, b]); a.contentDOM.blur()
    out.scroller = [before, name(document.activeElement, [a, b])]
    b.contentDOM.focus()
    const before2 = name(document.activeElement, [a, b]); a.contentDOM.blur()
    out.otherView = [before2, name(document.activeElement, [a, b])]
    b.contentDOM.blur()
    const before3 = name(document.activeElement, [a, b]); a.contentDOM.blur()
    out.none = [before3, name(document.activeElement, [a, b])]
    a.destroy(); b.destroy()
  }
  {
    host.textContent = ""
    const h = document.createElement("div"); host.appendChild(h)
    const sr = h.attachShadow({mode: "open"}), d = document.createElement("div"); sr.appendChild(d)
    const v = new EditorView({doc: "abc", parent: d, root: document})
    v.contentDOM.focus()
    const before = [document.activeElement === h ? "host" : name(document.activeElement, [v]), name(sr.activeElement, [v]), v.root.activeElement === v.contentDOM]
    v.contentDOM.blur()
    out.shadowRootDocument = {before, after: [document.activeElement === h ? "host" : name(document.activeElement, [v]), name(sr.activeElement, [v])]}
  }
  return out
}
