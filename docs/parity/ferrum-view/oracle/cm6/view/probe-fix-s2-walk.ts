// Page probe of the second sample's fix run of view (docs/parity/ferrum-view/cards/spec-auditor.md "view and
// extension, second sample"): the steps behind two `equivalent` rows of raw/view-mutants.jsonl that rest on
// scrollRectIntoView's walk (mirrors/cm6/view/src/dom.ts:134).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/view/probe-fix-s2-walk.ts
// Cases:
//   detachedCoords: a mounted view whose view.dom is then removed from the document: DocView.coordsAt(0, 1) and
//     coordsAt(2, 1) (the rectangle DocView.scrollIntoView passes to scrollRectIntoView, docview.ts:541-543), null or
//     a rectangle, and view.dom.parentNode (null: the walk from scrollDOM would end at view.dom with a null `cur`);
//   detachedInRead: a mounted view with a scroll target pending (EditorView.scrollIntoView(2)) and a measure request
//     whose read removes view.dom from the document: whether the scroll handler ran (DocView.scrollIntoView reached,
//     docview.ts:533-536), the exceptions the sink and window.onerror received, and the editor height the view keeps;
//   scrollByZero: the window scrolled to 500 over a 3000 px body, then window.scrollBy(0, 0), as row 77's forced side
//     calls it for the body with both moves 0 (dom.ts:208): scrollY before and after, and the scroll events seen after
//     the clock moves.
import {EditorView} from "@codemirror/view"

const clock = (globalThis as any).__ferrumClock
const host = () => document.getElementById("editor")!
const rect = (r: any) => r ? [r.left, r.top, r.right, r.bottom] : null

;(globalThis as any).__probe = () => {
  const out: any = {}
  {
    host().textContent = ""
    const v = new EditorView({doc: "abc\ndef", parent: host()})
    clock.advance(50)
    v.dom.remove()
    out.detachedCoords = {at0: rect((v as any).docView.coordsAt(0, 1)), at2: rect((v as any).docView.coordsAt(2, 1)), parentNode: v.dom.parentNode}
    v.destroy()
  }
  {
    host().textContent = ""
    const log: any[] = []
    ;(window as any).onerror = (msg: any) => { log.push(["onerror", String(msg)]); return true }
    const v = new EditorView({doc: "abc\ndef", parent: host(), extensions: [
      EditorView.exceptionSink.of(e => log.push(["sink", String(e)])),
      EditorView.scrollHandler.of((view, range) => { log.push(["handler", range.head]); return false })]})
    clock.advance(50)
    v.requestMeasure({read: view => { log.push(["read"]); view.dom.remove(); return 0 }})
    v.dispatch({effects: EditorView.scrollIntoView(2)})
    let thrown: any = null
    try { clock.advance(50) } catch (e) { thrown = String(e) }
    out.detachedInRead = {log, thrown, editorHeight: (v as any).viewState.editorHeight, scrollTarget: (v as any).viewState.scrollTarget != null}
    ;(window as any).onerror = null
    v.destroy()
  }
  {
    host().textContent = ""
    const tall = document.createElement("div"); tall.style.cssText = "width: 10px; height: 3000px"
    document.body.appendChild(tall)
    let events = 0
    window.addEventListener("scroll", () => events++)
    window.scrollTo(0, 500); clock.advance(50)
    const before = window.scrollY, eventsBefore = events
    window.scrollBy(0, 0); clock.advance(50)
    out.scrollByZero = {before, after: window.scrollY, eventsAfterScrollTo: eventsBefore, eventsAfterScrollBy: events - eventsBefore}
    tall.remove()
  }
  return out
}
