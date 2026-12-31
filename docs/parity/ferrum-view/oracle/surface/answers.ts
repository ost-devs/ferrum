// The op gen.ts adds to a chunk's interpreter, `surface.answers {}`: what the page answers about the one editor drawn
// in it. Every number is the browser's (getBoundingClientRect, getClientRects, offsetWidth, clientWidth, scrollWidth,
// getComputedStyle), read at once; cm6's tile tree gives only what each answer is of: the kind of the piece, its place
// among its parent's children and its document positions. The form of the value: gen.ts, header.
type R = [number, number, number, number]
const rect = (r: DOMRect): R => [r.left, r.top, r.right, r.bottom]
const rects = (of: Element | Range): R[] => Array.from(of.getClientRects(), rect)
const px = (s: string): number | string => { const n = parseFloat(s); return Number.isFinite(n) ? n : s }
const paddings = (s: CSSStyleDeclaration) => [px(s.paddingTop), px(s.paddingRight), px(s.paddingBottom), px(s.paddingLeft)]
const classes = (e: Element) => Array.from(e.classList).filter(c => !c.startsWith("\u037c"))  // style-mod's generated names out
const clusters = new Intl.Segmenter("en", {granularity: "grapheme"})
const BEFORE = 16, AFTER = 32, INC_START = 64, INC_END = 128

/** The connected editors of the document, by the document tile cm6 leaves on each content element. */
const editors = (): any[] => Array.from(document.querySelectorAll(".cm-content")).map((e: any) => e.cmTile).filter(t => t?.view && t.view.contentDOM == t.dom)

/** Whether the page holds, under a tile, what cm6 drew there and nothing else. */
function whole(tile: any): boolean {
  if (tile.isText()) return tile.dom.nodeValue == tile.text
  if (!tile.isComposite()) return true
  const kids = tile.dom.childNodes
  return kids.length == tile.children.length && tile.children.every((c: any, i: number) => kids[i] == c.dom && whole(c))
}

function piecesOf(line: any, start: number): {pieces: any[], end: any} {
  const pieces: any[] = []
  let end: any = null
  const walk = (tile: any, pos: number) => {
    const kids = tile.children
    kids.forEach((c: any, i: number) => {
      if (c.isComposite()) walk(c, pos)
      else if (c.isText()) {
        const size = px(getComputedStyle(c.dom.parentElement).fontSize), range = document.createRange()
        pieces.push({kind: "text", from: pos, to: pos + c.length, text: c.text, fontSize: size, clusters: Array.from(clusters.segment(c.text), s => {
          range.setStart(c.dom, s.index); range.setEnd(c.dom, s.index + s.segment.length)
          return {from: pos + s.index, to: pos + s.index + s.segment.length, rects: rects(range)}
        })})
      } else if (c.isWidget() && c.widget.isHidden && c.dom.nodeName == "BR") end = rects(c.dom)
      else if (c.isWidget()) {
        const buffer = (k: any) => k && !k.isWidget() && !k.isText() && !k.isComposite() ? rect(k.dom.getBoundingClientRect()) : null
        pieces.push({kind: c.widget.isHidden ? "replacement" : "widget", from: pos, to: pos + c.length, side: c.flags & BEFORE ? "before" : c.flags & AFTER ? "after" : null,
          inclusive: [!!(c.flags & INC_START), !!(c.flags & INC_END)], rect: rect(c.dom.getBoundingClientRect()), rects: rects(c.dom),
          edgeBefore: buffer(kids[i - 1]), edgeAfter: buffer(kids[i + 1])})
      }
      pos += c.length
    })
  }
  walk(line, start)
  return {pieces, end}
}

function blocksOf(doc: any): any[] {
  const out: any[] = []
  const walk = (tile: any, pos: number, path: number[]) => tile.children.forEach((c: any, i: number) => {
    const place = [...path, i], style = getComputedStyle(c.dom)
    const at = {path: place, from: pos, to: pos + c.length, breakAfter: !!c.breakAfter, rect: rect(c.dom.getBoundingClientRect())}
    if (c.isLine()) {
      const {pieces, end} = piecesOf(c, pos)
      out.push({kind: "line", ...at, padding: paddings(style), textIndent: px(style.textIndent), fontSize: px(style.fontSize), lineHeight: px(style.lineHeight), direction: style.direction, pieces, end})
    } else if (c.isComposite()) {
      out.push({kind: "wrapper", ...at, name: c.dom.nodeName.toLowerCase(), classes: classes(c.dom), padding: paddings(style)})
      walk(c, pos, place)
    } else out.push({kind: c.dom.classList.contains("cm-gap") ? "gap" : c.widget.isHidden ? "replacement" : "widget", ...at, side: c.flags & BEFORE ? "before" : c.flags & AFTER ? "after" : null})
    pos += c.length + (c.breakAfter ? 1 : 0)
  })
  walk(doc, 0, [])
  return out
}

function around(view: any): any[] {
  const out: any[] = []
  const walk = (e: Element, path: number[]) => Array.from(e.children).forEach((c, i) => {
    if (c == view.contentDOM || c.classList.contains("cm-announced")) return
    const place = [...path, i], style = getComputedStyle(c)
    if (c != view.scrollDOM) out.push({path: place, name: c.nodeName.toLowerCase(), classes: classes(c), rect: rect(c.getBoundingClientRect()), fontSize: px(style.fontSize), ...(style.visibility == "hidden" ? {hidden: true} : {})})
    if (c instanceof HTMLElement) walk(c, place)
  })
  walk(view.dom, [])
  return out
}

const box = (e: HTMLElement) => ({rect: rect(e.getBoundingClientRect()), layout: [e.offsetWidth, e.offsetHeight], client: [e.clientWidth, e.clientHeight]})

export function answers(): any {
  const docs = editors()
  if (docs.length != 1) return {skip: docs.length ? "several editors drawn" : "no editor drawn"}
  const doc = docs[0], view = doc.view, content = view.contentDOM as HTMLElement
  if (!whole(doc)) return {skip: "the program changed the drawn document from outside"}
  if (document.querySelectorAll(".cm-editor").length != 1) return {skip: "several editors drawn"}
  const style = getComputedStyle(content), containers: any[] = []
  for (let e = content.parentElement; e; e = e.parentElement) {
    const s = getComputedStyle(e)
    containers.push({name: e == view.scrollDOM ? "scroller" : e == view.dom ? "editor" : e == document.body ? "body" : e == document.documentElement ? "html" : e.id == "editor" ? "slot" : "outside",
      ...box(e), scroll: [e.scrollLeft, e.scrollTop], scrollSize: [e.scrollWidth, e.scrollHeight], overflow: [s.overflowX, s.overflowY], position: s.position})
  }
  const vv = window.visualViewport
  return {
    window: {layout: [window.innerWidth, window.innerHeight], visual: vv ? [vv.width, vv.height] : null, visualTop: vv ? vv.offsetTop : null, scroll: [window.scrollX, window.scrollY]},
    containers,
    content: {...box(content), padding: paddings(style), direction: style.direction, wraps: style.whiteSpace == "break-spaces" || style.whiteSpace == "pre-wrap", whiteSpace: style.whiteSpace, fontSize: px(style.fontSize)},
    blocks: blocksOf(doc), around: around(view),
  }
}

export function register(lang: any): any { lang.op("surface.answers", ["harness"], answers); return lang }
