// The page side of the browser runner (tools/cm6/browser.ts; docs/parity/ferrum-view/plan.md "The browser").
// Imported as "@harness/page". A browser chunk's interpreter calls `browserOps(lang)` to register the ops below,
// which are documented here once for every chunk (tools/cm6/replay.ts reads this header for them); `serve` is called
// only by the bundle browser.ts builds, in the page.
//
// Ops (kind `harness`: they touch no cm6 value; the ones marked between run between steps, tools/cm6/program.ts
// "Ops between steps"). Result in brackets:
//   clock.advance {ms}          [undefined] the page's clock moves ms forward: the timers (setTimeout, setInterval)
//                               and animation frames (requestAnimationFrame, one every 16 ms of the clock) that fall
//                               due run in time order, each with the clock at its time. Nothing else moves the clock
//   input.key {key, code?, text?, modifiers?, type?}   between [undefined] a trusted key event through the DevTools
//                               protocol (Input.dispatchKeyEvent): type "down" then "up" when absent, else that one;
//                               modifiers is the protocol's bit mask (1 Alt, 2 Ctrl, 4 Meta, 8 Shift); a key that
//                               inserts carries what it inserts in text, as the platform delivers it (Enter: "\r";
//                               without text the protocol sends a rawKeyDown and no input follows: "ab" with Z
//                               typed and Enter stayed "Zab", with text "\r" it became "Z\nab")
//   input.text {text}           between [undefined] trusted text insertion (Input.insertText), as an input method
//                               commits it
//   input.compose {text, start, end}   between [undefined] a trusted composition update (Input.imeSetComposition,
//                               selection start and end in the composition text)
//   input.mouse {type, x, y, button?, clickCount?, modifiers?}   between [undefined] a trusted mouse event
//                               (Input.dispatchMouseEvent; type "mousePressed", "mouseReleased", "mouseMoved",
//                               x and y in CSS pixels of the page)
//   input.wheel {x, y, deltaX?, deltaY?, modifiers?}   between [undefined] a trusted wheel event (Input.dispatchMouseEvent
//                               "mouseWheel", deltas in CSS pixels, 0 when absent; the wheel listeners get it
//                               trusted, but the scroller had not moved by the next step: scrollTop stayed 0 after
//                               deltaY 120 in the trial of 2026-12-21, where a touch drag of 40 px moved it 42)
//   input.touch {type, points?, modifiers?}   between [undefined] a trusted touch event (Input.dispatchTouchEvent;
//                               type "start", "move", "end" or "cancel"; points [{x, y}] in CSS pixels, for start and
//                               move; end and cancel lift every point)
//   page.resize {width, height}   between [undefined] the window (layout viewport) becomes width by height CSS pixels
//                               (Emulation.setDeviceMetricsOverride; the browser fires resize); 800 by 600 again at
//                               the next program's document
//   page.visualViewport {scale}   between [undefined] the visual viewport becomes the window divided by scale (>= 1),
//                               as an on-screen keyboard or a pinch zoom leaves it (Emulation.setPageScaleFactor:
//                               scale 2 gave visualViewport.height 300 under innerHeight 600, 2026-12-24); the
//                               layout viewport and client rectangles stay as they were; 1 again at the next
//                               program's document
//   page.media {media}          between [undefined] the page's CSS media becomes media ("print"), and the window's own
//                               again with "" (Emulation.setEmulatedMedia): the queries of matchMedia and their
//                               change events follow, as when the browser prints; beforeprint does not fire; the
//                               window's own again at the next program's document
// Before and after a between op the runner lets the page settle (two of the browser's rendering frames, then two task
// turns of the real clock): what the steps before it left the browser to deliver comes before the input, and
// before the next step, so that the browser's own events (input, selectionchange, mutation records,
// and the scroll and resize events a rendering step delivers) have been delivered. A key that leaves the page (a
// browser accelerator) fails the program with an error that names it.
//
// The top-level input key `platform` ("linux", "mac", "windows", "android", "ios", "safari" or "gecko"; "linux"
// when absent; tools/cm6/browser.ts `UA`) chooses the page the input
// runs in (property 6: cm6 reads `navigator` once, at module load); the page reads it and fails when it is not its own.
import {decode} from "@harness/lib"
import {Language, tracked, unreadPaths} from "@harness/program"
import {EditorView, Decoration} from "@codemirror/view"

type Clock = {advance(ms: number): void}
const clock = (): Clock => {
  const c = (globalThis as any).__ferrumClock
  if (!c) throw new Error("clock.advance: no runner clock in this engine (the op runs in the browser runner only)")
  return c
}

/** Register the browser ops on a chunk's language. */
export function browserOps(lang: Language): Language {
  lang.op("clock.advance", ["harness"], a => { if (typeof a.ms != "number" || !(a.ms >= 0)) throw new Error("clock.advance: ms must be a number >= 0"); clock().advance(a.ms); return undefined })
  for (const name of ["input.key", "input.text", "input.compose", "input.mouse", "input.wheel", "input.touch", "page.resize", "page.visualViewport", "page.media"]) lang.op(name, ["harness"], () => undefined, {between: true})
  return lang
}

/** The number of code points U+0000..U+10FFFF this engine's regular expressions do not class as unassigned (Cn): a
 * fingerprint of its Unicode data, which differs between any two Unicode versions. */
export function assignedCount(): number {
  const re = /\P{Cn}/u
  let n = 0
  for (let c = 0; c < 0x110000; c++) if (re.test(String.fromCodePoint(c))) n++
  return n
}

/** One sample of each text class the generators use (docs/parity/ferrum-view/plan.md, property 2), measured whole:
 * the Arabic sample is two letters that join (a font without Arabic GSUB features got one advance for both, from
 * HarfBuzz's fallback ligatures: tools/cm6/make_font.py), the jamo sample a leading consonant and a vowel that
 * HarfBuzz composes into their syllable when the font maps it. */
export const TEXT_CLASSES: Record<string, string> = {
  ascii: "a", "bmp non-ascii": "\u00e9", astral: "\u{1D400}", cjk: "\u4e2d", arabic: "\u0628\u0628", hebrew: "\u05d0", "hangul jamo": "\u1100\u1161",
  "combining mark": "a\u0301", "combining mark alone": "\u0301", emoji: "\u{1F600}", tab: "\t",
}

let metricsView: EditorView | null = null
/** Mount a view with one line per text class (each line marked data-ferrum-class, for the runner's font query), and
 * measure each sample: the rectangle of a DOM range over it, as cm6's own measuring reads one. */
function metrics(): string {
  metricsView?.destroy()
  const names = Object.keys(TEXT_CLASSES), starts: number[] = []
  let doc = ""
  for (const n of names) { starts.push(doc.length); doc += TEXT_CLASSES[n] + "\n" }
  const deco = Decoration.set(names.map((n, i) => Decoration.line({attributes: {"data-ferrum-class": n}}).range(starts[i])))
  const view = metricsView = new EditorView({doc: doc.slice(0, -1), parent: document.getElementById("editor")!, extensions: EditorView.decorations.of(deco)})
  clock().advance(100)  // the measure cycle cm6 schedules runs only on the runner's clock: before it, the defaults are 7 and 14
  const classes: Record<string, any> = {}
  for (const n of names) {
    const line = view.contentDOM.querySelector(`[data-ferrum-class="${n}"]`)!
    const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT)
    const text = walker.nextNode() as Text
    const range = document.createRange()
    range.setStart(text, 0); range.setEnd(text, TEXT_CLASSES[n].length)
    const r = range.getBoundingClientRect()
    classes[n] = {sample: TEXT_CLASSES[n], advance: r.width, height: r.height, lineHeight: (line as HTMLElement).getBoundingClientRect().height}
  }
  return JSON.stringify({defaultLineHeight: view.defaultLineHeight, defaultCharacterWidth: view.defaultCharacterWidth, classes})
}

/** Install the runner's entry points in the page. `browser` is cm6's platform detection (view/src/browser.ts). */
export function serve(lang: Language, platform: string, browser: Record<string, any>) {
  let gen: Generator<any, any, void> | null = null, raw: any, t: ReturnType<typeof tracked> | null = null
  const step = (r: IteratorResult<any, any>) => {
    if (!r.done) return {request: JSON.parse(JSON.stringify(r.value))}  // reads every key of the step: the runner uses them
    gen = null; lang.tracker = null
    return {done: {output: r.value, unread: t ? unreadPaths(raw, t.read, lang.descriptive) : [], late: t ? t.late() : [], ran: [...lang.ran], numbers: [...lang.numbers], thrownAt: lang.thrownAt, stack: lang.thrownStack}}
  }
  ;(globalThis as any).__ferrum = {
    /** Start one input (its JSON as a generator built it or a fixture holds it); `replay`: record every key read. */
    begin(json: string, replay: boolean, watch: string[] = []): string {
      lang.watched = new Set(watch)
      raw = decode(JSON.parse(json)); t = replay ? tracked(raw) : null; lang.tracker = t
      const inp = t ? t.view : raw
      const want = inp && typeof inp == "object" && "platform" in inp ? inp.platform : "linux"
      if (want != platform) throw new Error(`page: the input asks platform ${want}, this page runs ${platform}`)
      gen = lang.evaluation(inp)
      return JSON.stringify(step(gen.next()))
    },
    resume(): string {
      if (!gen) throw new Error("page: nothing to resume")
      return JSON.stringify(step(gen.next()))
    },
    metrics,
    metricsDone(): void { metricsView?.destroy(); metricsView = null },
    stamp(): string {
      const detected = Object.fromEntries(Object.entries(browser).filter(([, v]) => typeof v != "object" && typeof v != "function"))
      return JSON.stringify({platform: detected, unicode: {assigned: assignedCount()}})
    },
  }
}
