// The browser runner (docs/parity/ferrum-view/plan.md "The browser"): runs a browser chunk's interpreter
// (tools/cm6/program.ts and the chunk's interp.ts, which calls `browserOps` of tools/cm6/page.ts) in headless
// Chromium. Imported as "@harness/browser" by a browser chunk's generators and by tools/cm6/replay.ts.
//
//   const b = await openBrowser({crate, chunk})
//   const output = await b.run(input)          // what lang.run(input) gives in Node, run in the page
//   b.run(input, 2000)                         // {"timeout": 2000} if the program is still running after 2 s
//   const engine = await b.stamp("linux")      // the descriptive key `engine` of each fixture's input
//   await b.close()
//
// The page, the same at every run:
// - Chromium from CHROME_PATH, else /usr/bin/chromium, headless, with the flags of `FLAGS`, and FONTCONFIG_FILE naming
//   a configuration whose only font directory is tools/cm6/browser/: no glyph comes from a font of the machine. The
//   one font there is ferrum-test.ttf (tools/cm6/make_font.py: advances 0, 8 or 16 px at 16px by code point,
//   tools/cm6/browser/font-classes.json), so it renders every family cm6 names (cm6's theme asks for monospace).
// - A viewport of 800 by 600 CSS pixels at device scale 1, the time zone UTC, the locale en-US, focus emulated (the
//   page behaves as focused although no window is), the body at margin 0 and font-size 16px, and
//   <div id="editor"> at the top left, 600 by 400 pixels, where a chunk's setup mounts its view.
// - The runner's clock (property 4), installed before any script of the page: Date (new Date() and Date.now()),
//   performance.now, setTimeout, setInterval, requestAnimationFrame and their clear and cancel functions. The clock
//   starts at 2026-01-01T00:00:00Z (performance.now() 1000) and moves only by the op clock.advance.
// - Pages per platform (property 6): the user agent and navigator.platform of linux, mac, windows, android, ios, safari
//   or gecko (`UA`), and for the last four navigator.vendor and maxTouchPoints, set before cm6's module runs; the
//   Chrome ones with the browser's own major version. The window is 800 by 600 at every document's start, whatever an
//   earlier program's page.resize, page.visualViewport or page.media left. Programs run on up to FERRUM_PAGES pages of a platform at
//   once (default the machine's cores, at most 4), each in a fresh document (property 9), so a program's output does
//   not depend on the page it ran on: `run` and `replayOne` may be called without awaiting the one before.
// - A program that does not end (property 10): every evaluation of a program carries the wall time left of its limit,
//   and a program the page terminates at its limit gives {"timeout": ms}, as tools/cm6/oracle-lib.ts `runIsolated`
//   records it under tsx; with no limit given, a program still running after NO_LIMIT ms fails instead.
// - Between ops (page.ts) through the DevTools protocol's Input domain (property 5).
// - With NODE_V8_COVERAGE set, V8's precise coverage of each page's bundle is written to that directory in Node's
//   format, the bundle and its source map kept under .scratch/browser-runner/, so that c8 maps it to cm6's source as it
//   does a Node run's (property 7).
// - For tools/cm6/mutants.mts (docs/parity/ferrum-view/plan.md, step T8): `runWith(input, {pre, hits, limit})` runs a
//   script before the bundle in the program's fresh document (a mutant's id), returns the branch entries the program
//   reached (`hits`) and its time on its page (`ms`), and gives {"timeout": limit} for a program, or a bundle load,
//   past its limit; `openBrowser({harness: <copy>, deep: true})` bundles a copy of the harness, an interpreter's
//   relative imports of the harness's cm6 modules included.
import {spawn, type ChildProcess} from "node:child_process"
import {createRequire, SourceMap} from "node:module"
import {createHash} from "node:crypto"
import {cpus} from "node:os"
import {mkdirSync, readFileSync, writeFileSync, existsSync, statSync} from "node:fs"
import {basename, dirname, join, resolve} from "node:path"
import {fileURLToPath, pathToFileURL} from "node:url"
import {throwSite} from "@harness/program"
import {flushWrites} from "@harness/lib"

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..")
const FONT_DIR = join(REPO, "tools", "cm6", "browser")
export const FLAGS = ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
  "--font-render-hinting=none", "--no-first-run", "--no-default-browser-check", "--disable-extensions",
  "--disable-background-networking", "--disable-component-update", "--disable-sync", "--mute-audio",
  "--disable-features=Translate,MediaRouter,OptimizationHints", "--remote-debugging-pipe"]
export const PLATFORMS = ["linux", "mac", "windows", "android", "ios", "safari", "gecko"] as const
export type Platform = typeof PLATFORMS[number]
/** Per platform (property 6): the user agent (CHROME: this browser's major version), navigator.platform, and what
 * Emulation.setUserAgentOverride does not set, defined on navigator by a script run before cm6's module (vendor,
 * maxTouchPoints; as docs/parity/ferrum-view/oracle/cm6/layer/probe-ios-shim.ts did). Only the flags cm6 derives in
 * mirrors/cm6/view/src/browser.ts change, never the engine: layout, events and `webkit` stay Chromium's, so a
 * fixture under ios or gecko records what cm6 computes under that flag in this engine. */
const UA: Record<Platform, {ua: string, platform: string, vendor?: string, touch?: number}> = {
  linux: {ua: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/CHROME.0.0.0 Safari/537.36", platform: "Linux x86_64"},
  mac: {ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/CHROME.0.0.0 Safari/537.36", platform: "MacIntel"},
  windows: {ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/CHROME.0.0.0 Safari/537.36", platform: "Win32"},
  android: {ua: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/CHROME.0.0.0 Mobile Safari/537.36", platform: "Linux armv8l", touch: 5},
  ios: {ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1", platform: "iPhone", vendor: "Apple Computer, Inc.", touch: 5},
  safari: {ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15", platform: "MacIntel", vendor: "Apple Computer, Inc."},
  gecko: {ua: "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0", platform: "Linux x86_64", vendor: ""},
}
const shim = (p: Platform) => [UA[p].vendor != null ? `Object.defineProperty(Navigator.prototype, "vendor", {get: () => ${JSON.stringify(UA[p].vendor)}, configurable: true});` : "",
  UA[p].touch != null ? `Object.defineProperty(Navigator.prototype, "maxTouchPoints", {get: () => ${UA[p].touch}, configurable: true});` : ""].join("")
/** The page's window and visual viewport at the start of every document: page.resize, page.visualViewport and page.media
 * (its CSS media; page.ts) change them for the rest of a program only, since the emulation outlives a navigation. */
const WINDOW = {width: 800, height: 600, deviceScaleFactor: 1, mobile: false}
const PAGE = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;font-size:16px}` +
  `#editor{position:absolute;left:0;top:0;width:600px;height:400px}</style></head><body><div id="editor"></div></body></html>`

const CLOCK = `(() => {
  const real = {setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, Date}
  const EPOCH = 1767225600000
  let now = 0, seq = 0
  const timers = new Map(), frames = new Map()
  window.setTimeout = (fn, ms, ...args) => { const id = ++seq; timers.set(id, {at: now + Math.max(0, +ms || 0), fn, args}); return id }
  window.setInterval = (fn, ms, ...args) => { const id = ++seq, every = Math.max(1, +ms || 0); timers.set(id, {at: now + every, fn, args, every}); return id }
  window.clearTimeout = window.clearInterval = id => { timers.delete(id) }
  // two frames of the browser's own, for the runner's settling after a between op (Page.perform)
  window.__ferrumFrames = () => new Promise(r => real.requestAnimationFrame.call(window, () => real.requestAnimationFrame.call(window, r)))
  window.requestAnimationFrame = fn => { const id = ++seq; frames.set(id, fn); return id }
  window.cancelAnimationFrame = id => { frames.delete(id) }
  performance.now = () => 1000 + now
  class FDate extends real.Date { constructor(...a) { if (a.length) super(...a); else super(EPOCH + now) } static now() { return EPOCH + now } }
  window.Date = FDate
  window.__ferrumClock = {real, advance(ms) {
    const end = now + ms
    for (;;) {
      let tid = 0, t = null
      for (const [id, x] of timers) if (!t || x.at < t.at || (x.at == t.at && id < tid)) { t = x; tid = id }
      const f = frames.size ? (Math.floor(now / 16) + 1) * 16 : Infinity, ta = t ? t.at : Infinity
      if (Math.min(f, ta) > end) break
      if (f <= ta) { now = f; const fs = [...frames.values()]; frames.clear(); for (const fn of fs) fn(1000 + now) }
      else { now = ta; if (t.every) t.at += t.every; else timers.delete(tid); if (typeof t.fn == "function") t.fn(...t.args) }
    }
    now = end
  }}
})()`

/** The test globals of a page of cm6's webtest files: describe, it (as __ferrumIt with its file and line), the #workspace
 * element tempview.ts mounts views in, and __ferrumTests(), which runs every case in file and call order
 * (__ferrumTests(true) lists them, {file, line, describe, name}, and runs none). A case that
 * returns a promise is awaited on the runner's clock: a real task, then 10 ms of the clock, until it settles or 30 s of
 * the clock pass ("timeout"). */
const WEBTEST_GLOBALS = `
const g = globalThis as any, cases: any[] = [], stack: string[] = []
g.describe = (name: string, fn: () => void) => { stack.push(name); try { fn() } finally { stack.pop() } }
g.__ferrumIt = (file: string, line: number, name: string, fn: () => any) => { cases.push({file, line, describe: stack.join(" > "), name, fn}) }
g.it = () => { throw new Error("it() without its line: the test file was not loaded through the it-lines plugin") }
// as cm6's test page (@marijn/testtool 0.1.3, testHTML) styles it
const ws = document.createElement("div"); ws.id = "workspace"; ws.setAttribute("style", "opacity: 0; position: fixed; top: 0; left: 0; width: 20em;")
document.body.appendChild(ws)
g.__ferrumTests = async (list = false) => {
  const clock = g.__ferrumClock, out: string[] = []
  if (list) return cases.map(c => JSON.stringify({file: c.file, line: c.line, describe: c.describe, name: c.name})).join("\\n")
  for (const c of cases) {
    let result = "pass", message: string | undefined
    try {
      const r = c.fn()
      if (r && typeof r.then == "function") {
        let settled = false, error: any = null
        r.then(() => { settled = true }, (e: any) => { settled = true; error = e })
        for (let waited = 0; !settled; waited += 10) {
          if (waited >= 30000) throw new Error("timeout: the case did not settle in 30 s of the runner's clock")
          await new Promise(res => clock.real.setTimeout.call(window, res, 0))
          if (!settled) clock.advance(10)
        }
        if (error) throw error
      }
    } catch (e: any) { result = "fail"; message = String(e?.message ?? e).split("\\n")[0].replace(/ at \\S+ \\(.*\\)$/, "").slice(0, 400) }
    out.push(JSON.stringify({file: c.file, line: c.line, describe: c.describe, name: c.name, result, ...(message ? {message} : {})}))
  }
  return out.join("\\n")
}
`

/** @bcoe/v8-coverage's merge, the one c8 runs on its coverage files, from the runner's harness
 * (tools/cm6/setup_harness.py installs it): the coverage of the realms a page leaves is merged as it is taken, so that
 * one file per page is written, as c8 would merge a file per realm (the same counts on the T4 trial). */
const merger = (harness: string) => (covs: any[]): any =>
  createRequire(join(harness, "package.json"))("@bcoe/v8-coverage").mergeProcessCovs(covs)

/** The esbuild that tsx carries (the one that runs every probe), or ESBUILD_PATH. */
function esbuild(): any {
  if (process.env.ESBUILD_PATH) return createRequire(import.meta.url)(process.env.ESBUILD_PATH)
  const loader = [...process.execArgv, ...process.argv].map(a => /^(?:file:\/\/)?(\/.*\/tsx)\/dist\//.exec(a)?.[1]).find(Boolean)
  if (!loader) throw new Error("browser: run under tsx, or set ESBUILD_PATH to an esbuild package")
  return createRequire(join(loader, "package.json"))("esbuild")
}

/** A client of the DevTools protocol over Chromium's pipe (fd 3 to the browser, fd 4 from it, messages ended by NUL). */
class Cdp {
  private id = 0
  private pending = new Map<number, {ok: (v: any) => void, fail: (e: Error) => void, method: string, sessionId?: string}>()
  private buf = ""
  /** Listeners of protocol events, by "<sessionId> <method>" (Debugger.paused, for `Page.one`'s `throws`). */
  readonly events = new Map<string, (params: any) => void>()
  constructor(private out: NodeJS.WritableStream, input: NodeJS.ReadableStream, private stderr: () => string) {
    input.setEncoding?.("utf8")
    input.on("data", (d: string) => {
      this.buf += d
      let i
      while ((i = this.buf.indexOf("\0")) >= 0) {
        const m = JSON.parse(this.buf.slice(0, i)); this.buf = this.buf.slice(i + 1)
        if (m.method == "Inspector.targetCrashed" && m.sessionId) {
          // the page's renderer died (out of memory in a program that does not end, for one): no request of that
          // session will be answered, so each fails now instead of waiting forever
          for (const [k, q] of this.pending) if (q.sessionId == m.sessionId) { this.pending.delete(k); q.fail(new Crashed(`${q.method}: the page crashed`)) }
          continue
        }
        if (m.id == null && m.method) { this.events.get(`${m.sessionId} ${m.method}`)?.(m.params); continue }
        const p = m.id != null && this.pending.get(m.id)
        if (!p) continue
        this.pending.delete(m.id)
        if (m.error) p.fail(new Error(`${p.method}: ${m.error.message}${m.error.data ? " " + m.error.data : ""}`)); else p.ok(m.result)
      }
    })
    input.on("close", () => { for (const p of this.pending.values()) p.fail(new Error(`browser closed during ${p.method}: ${this.stderr()}`)); this.pending.clear() })
  }
  send(method: string, params: any = {}, sessionId?: string): Promise<any> {
    const id = ++this.id
    return new Promise((ok, fail) => {
      this.pending.set(id, {ok, fail, method, sessionId})
      this.out.write(JSON.stringify({id, method, params, ...(sessionId ? {sessionId} : {})}) + "\0")
    })
  }
}

/** What one input gave in the page: as tools/cm6/replay.ts's `replayOne` gives it in Node. */
export type One = {output: any, unread: string[], late?: string[], ran: string[], numbers?: number[], thrownAt: string | null}

/** The page terminated an evaluation at its time limit (Runtime.evaluate `timeout`). */
class Terminated extends Error {}
/** The page's renderer crashed: the page is dropped from its pool. */
class Crashed extends Error {}
/** The page left the document the runner loaded: the page is dropped from its pool. */
class Left extends Error {}
/** The limit of a program run with none given: past it the run fails, it is not recorded. */
const NO_LIMIT = 60000

class Page {
  /** Whether a program ran in the page's current realm: the next one loads a fresh document first (property 9). */
  used = false
  /** Whether a program changed the window, the visual viewport or the media (page.resize, page.visualViewport, page.media): the next
   * document sets them back first. */
  resized = false
  /** The finger and the mouse buttons a program left down (one that throws or is cut off between its press and its release):
   * the browser keeps them past the document, and with a finger left down 24 of 75 fixtures of `input` that ran next on
   * the page gave another output. The next document lifts them first (`release`). A key left down reached none of the 75. */
  private finger = false
  private buttons = new Map<string, {x: number, y: number}>()
  /** The URL the page went to while a program ran or after it, and the last trusted input sent to it (M133). */
  left: string | null = null
  lastInput = "no trusted input"
  /** The V8 coverage of the bundle in the realms this page has left, merged (with NODE_V8_COVERAGE set). */
  coverage: any = null
  constructor(readonly cdp: Cdp, readonly session: string, readonly platform: Platform, readonly bundleUrl: string,
              readonly load: (page: Page, pre?: string, limit?: number) => Promise<void>, readonly merge: (covs: any[]) => any,
              readonly site: (stack: string) => string, readonly frame: (line: number, column: number) => string = () => "") {}
  /** Whether the Debugger domain is on for `one`'s `throws`, and the bundle's scripts it reported (by script id):
   * a call frame's own `url` is empty for a script run by Runtime.evaluate, whose sourceURL comment names the bundle. */
  private debugging = false
  private bundleScripts = new Set<string>()
  send(method: string, params: any = {}) { return this.cdp.send(method, params, this.session) }
  /** Evaluate an expression in the page; its value (by value), or a thrown Error with the page's message. */
  async eval(expression: string, awaitPromise = false, timeout?: number): Promise<any> {
    const r = await this.send("Runtime.evaluate", {expression, returnByValue: true, awaitPromise, ...(timeout != null ? {timeout} : {})})
      .catch((e: any) => { throw /Execution was terminated/.test(String(e?.message)) ? new Terminated(String(e.message)) : e })
    if (r.exceptionDetails) throw new Error("page: " + (r.exceptionDetails.exception?.description ?? r.exceptionDetails.text))
    return r.result.value
  }
  async perform(s: any) {
    this.lastInput = JSON.stringify(s)
    // what the steps before this one left the browser to deliver (the first notifications of the observers of a view
    // just mounted) comes before the input, not beside it: on a loaded machine the input came first, a timer of cm6's
    // that it starts was then older than one of theirs due at the same time, and ran before it (M135)
    await this.settle()
    const m = s.modifiers ?? 0
    switch (s.op) {
      case "input.key": {
        const base = {key: s.key, code: s.code ?? "", modifiers: m, windowsVirtualKeyCode: s.keyCode ?? 0, nativeVirtualKeyCode: s.keyCode ?? 0}
        const text = s.text ?? (s.key.length == 1 && !(m & 6) ? s.key : undefined)
        if (s.type != "up") await this.send("Input.dispatchKeyEvent", {...base, type: text ? "keyDown" : "rawKeyDown", ...(text ? {text, unmodifiedText: text} : {})})
        if (s.type != "down") await this.send("Input.dispatchKeyEvent", {...base, type: "keyUp"})
        break
      }
      case "input.text": await this.send("Input.insertText", {text: s.text}); break
      case "input.compose": await this.send("Input.imeSetComposition", {text: s.text, selectionStart: s.start, selectionEnd: s.end}); break
      case "input.mouse":
        if (s.type == "mousePressed") this.buttons.set(s.button ?? "left", {x: s.x, y: s.y})
        else if (s.type == "mouseReleased") this.buttons.delete(s.button ?? "left")
        await this.send("Input.dispatchMouseEvent", {type: s.type, x: s.x, y: s.y, button: s.button ?? "left", clickCount: s.clickCount ?? 1, modifiers: m}); break
      // Chromium rejects a mouseWheel without deltaX and deltaY, so the wheel is its own op
      case "input.wheel": await this.send("Input.dispatchMouseEvent", {type: "mouseWheel", x: s.x, y: s.y, deltaX: s.deltaX ?? 0, deltaY: s.deltaY ?? 0, modifiers: m}); break
      case "input.touch": {
        const type = ({start: "touchStart", move: "touchMove", end: "touchEnd", cancel: "touchCancel"} as any)[s.type]
        if (!type) throw new Error(`input.touch: type must be start, move, end or cancel, not ${s.type}`)
        this.finger = (s.type == "start" || s.type == "move") && (s.points ?? []).length > 0
        await this.send("Input.dispatchTouchEvent", {type, touchPoints: type == "touchEnd" || type == "touchCancel" ? [] : (s.points ?? []).map((q: any) => ({x: q.x, y: q.y})), modifiers: m})
        break
      }
      case "page.resize": {
        if (!(s.width > 0 && s.height > 0)) throw new Error("page.resize: width and height must be numbers > 0")
        this.resized = true
        await this.send("Emulation.setDeviceMetricsOverride", {...WINDOW, width: s.width, height: s.height})
        break
      }
      case "page.visualViewport": {
        if (!(s.scale >= 1)) throw new Error("page.visualViewport: scale must be a number >= 1")
        this.resized = true
        await this.send("Emulation.setPageScaleFactor", {pageScaleFactor: s.scale})
        break
      }
      case "page.media": {
        if (s.media != "print" && s.media != "") throw new Error('page.media: media must be "print" or ""')
        this.resized = true
        await this.send("Emulation.setEmulatedMedia", {media: s.media})
        break
      }
      default: throw new Error(`browser: no runner action for the between op ${s.op}`)
    }
    await this.settle()
  }
  /** Lift the finger and the mouse buttons the last program left down; called on the blank document between two programs. */
  async release(): Promise<void> {
    if (this.finger) await this.send("Input.dispatchTouchEvent", {type: "touchCancel", touchPoints: []})
    for (const [button, at] of this.buttons) await this.send("Input.dispatchMouseEvent", {type: "mouseReleased", ...at, button, clickCount: 1})
    this.finger = false; this.buttons.clear()
  }
  /** Two rendering frames, then two task turns of the real clock, so that the browser's own events (a resize comes in a
   * rendering step) are delivered before the next step. */
  async settle(): Promise<void> {
    await this.eval(`__ferrumFrames()`, true)
    await this.eval(`new Promise(r => { const c = new MessageChannel(); let n = 0; c.port1.onmessage = () => ++n < 2 ? c.port2.postMessage(0) : r(0); c.port2.postMessage(0) })`, true)
  }
  /** The coverage taken since the last take, merged into `coverage` (takePreciseCoverage resets V8's counters). */
  async takeCoverage(): Promise<void> {
    if (!process.env.NODE_V8_COVERAGE) return
    const {result} = await this.send("Profiler.takePreciseCoverage")
    const mine = {result: result.filter((s: any) => s.url == this.bundleUrl)}
    this.coverage = this.coverage ? this.merge([this.coverage, mine]) : mine
  }
  /** `o.pre`: a script run in the program's new document before cm6's bundle (a fresh document even for the page's
   * first program); `o.hits`: the entries of the global set `__fh` after the program, as `hits` (tools/cm6/mutate.cjs
   * writes both: a mutant's id in `__fm`, the branch entries a program reached in `__fh`), with `ms` the program's time
   * on this page, its load included and the wait for a free page not (tools/cm6/mutants.mts sets each mutant's limit
   * from it). */
  async one(input: any, replay: boolean, watch: string[] = [], limit?: number, o: {pre?: string, hits?: boolean, throws?: boolean} = {}): Promise<One & {hits?: number[], ms?: number, throws?: Thrown[]}> {
    // a trusted key can be a browser accelerator (Alt+Home, Ctrl+Shift+Delete) that takes the page away: the program
    // fails with the input named, not as an error of its script (M133)
    const gone = () => new Left(`browser: the page left the runner's document for ${this.left}; the last input sent to it: ${this.lastInput}`)
    if (this.left != null) throw gone()
    try {
      const r = await this.program(input, replay, watch, limit, o)
      if (this.left != null) throw gone()
      return r
    } catch (e) { throw this.left != null && !(e instanceof Crashed) ? gone() : e }
  }
  private async program(input: any, replay: boolean, watch: string[], limit: number | undefined, o: {pre?: string, hits?: boolean, throws?: boolean}): Promise<One & {hits?: number[], ms?: number, throws?: Thrown[]}> {
    const start = Date.now()
    // property 9: each program in a realm no earlier program ran in, so that cm6's module state starts as a page load
    // leaves it (the bidi analysis' arrays, keymap's pending prefix, module-level facets and plugins)
    if (this.used || o.pre != null) {
      await this.takeCoverage()
      // with `pre` (a mutant on), cm6's module code may loop: the load takes the program's limit too
      try { await this.load(this, o.pre, o.pre != null ? limit : undefined) } catch (e) {
        if (!(e instanceof Terminated) || limit == null) throw e
        return {output: {timeout: limit}, unread: [], ran: [], thrownAt: null}
      }
    }
    this.used = true
    // `o.throws`: every exception thrown while the program runs, caught or not, with its first frames mapped through
    // the bundle's source map (the page pauses at each and is resumed at once: tools/spec_facts.py's error sites)
    const throws: Thrown[] = []
    if (o.throws) {
      if (!this.debugging) {
        this.cdp.events.set(`${this.session} Debugger.scriptParsed`, (q: any) => { if (q.url == this.bundleUrl) this.bundleScripts.add(q.scriptId) })
        await this.send("Debugger.enable"); this.debugging = true
      }
      this.cdp.events.set(`${this.session} Debugger.paused`, (q: any) => {
        if (q.reason == "exception" || q.reason == "promiseRejection")
          throws.push({name: q.data?.className ?? "", description: String(q.data?.description ?? "").split("\n")[0],
            frames: (q.callFrames ?? []).slice(0, 6).map((f: any) => this.bundleScripts.has(f.location.scriptId) ? this.frame(f.location.lineNumber, f.location.columnNumber) : "?")})
        this.send("Debugger.resume").catch(() => {})
      })
      await this.send("Debugger.setPauseOnExceptions", {state: "all"})
    }
    try {
    const deadline = Date.now() + (limit ?? NO_LIMIT)
    const ev = (expression: string) => this.eval(expression, false, Math.max(1, deadline - Date.now()))
    let r
    try {
      r = JSON.parse(await ev(`__ferrum.begin(${JSON.stringify(JSON.stringify(input))}, ${replay}, ${JSON.stringify(watch)})`))
      while (r.request) { await this.perform(r.request); r = JSON.parse(await ev(`__ferrum.resume()`)) }
    } catch (e) {
      if (!(e instanceof Terminated)) throw e
      if (limit == null) throw new Error(`browser: a program ran past ${NO_LIMIT} ms with no limit given (b.run(input, ms) records a timeout)`)
      return {output: {timeout: limit}, unread: [], ran: [], thrownAt: null}
    }
    // the stack of an uncaught throw names the bundle, whose source map Chromium does not apply to Error.stack: its
    // frames are mapped here, so that `thrownAt` is the cm6 site tools/cm6/program.ts `throwSite` gives in Node
    const {stack, ...done} = r.done
    if (done.thrownAt === "" && stack) done.thrownAt = this.site(stack)
    if (o.hits) { done.hits = JSON.parse(await this.eval("JSON.stringify([...(globalThis.__fh ?? [])])")); done.ms = Date.now() - start }
    if (o.throws) done.throws = throws
    return done
    } finally {
      if (o.throws) { await this.send("Debugger.setPauseOnExceptions", {state: "none"}).catch(() => {}); this.cdp.events.delete(`${this.session} Debugger.paused`) }
    }
  }
}

/** An exception the page threw while a program ran (`Page.one`'s `throws`): its class name, its description's first
 * line ("<name>: <message>") and its first frames, each "<file>:<line>" of the source the bundle's map gives, the
 * repository's path for a file under it ("?" where the map has none). */
export type Thrown = {name: string, description: string, frames: string[]}

/** "<file>:<line>" of a position of the bundle (0-based line and column), the file relative to the repository root
 * when it is under it, cm6's copy in the harness written as `throwSite` writes it ("mirrors/cm6/<p>/src/<file>"). */
const frameOf = (map: any) => {
  const sm = new SourceMap(map)
  return (line: number, column: number): string => {
    const e: any = sm.findEntry(line, column)
    if (!e?.originalSource) return "?"
    const src = String(e.originalSource).replace(/^file:\/\//, ""), at = `${src}:${e.originalLine + 1}`
    return throwSite({stack: at}) || (src.startsWith(REPO + "/") ? src.slice(REPO.length + 1) : src) + `:${e.originalLine + 1}`
  }
}

/** The cm6 site of a stack whose frames name the bundle: its first frame the source map puts in a cm6 package's
 * source, as `throwSite` writes it; "" when none is there (a throw of the interpreter or of a callback). */
const siteOf = (map: any) => {
  const sm = new SourceMap(map)
  return (stack: string): string => {
    for (const m of stack.matchAll(/bundle\.js:(\d+):(\d+)/g)) {
      const e: any = sm.findEntry(Number(m[1]) - 1, Number(m[2]) - 1)
      const s = e?.originalSource ? throwSite({stack: `${e.originalSource}:${e.originalLine + 1}`}) : ""
      if (s) return s
    }
    return ""
  }
}

export class Runner {
  private pages = new Map<Platform, Promise<Page>>()
  private realms = 0
  /** The pages programs run on, per platform: the first is `page(platform)`'s; a free page or a waiting run. */
  private pools = new Map<Platform, {all: Promise<Page>[], free: Page[], waiting: ((p: Page) => void)[]}>()
  private size = Math.max(1, Number(process.env.FERRUM_PAGES) || Math.min(4, cpus().length))
  private constructor(private child: ChildProcess, readonly cdp: Cdp, private bundle: {code: string, url: string}, readonly version: string, readonly patches: string[], private harness: string, private site: (stack: string) => string, private frame: (line: number, column: number) => string) {}

  static async open(o: {crate: string, chunk: string | null, tests?: {dir: string, files: string[]}, harness?: string, deep?: boolean}): Promise<Runner> {
    const base = join(REPO, "docs", "parity", o.crate)
    const oracle = process.env.REPLAY_ORACLE ? resolve(process.env.REPLAY_ORACLE) : join(base, "oracle", "cm6")
    // the package: order.json's, else the crate's name without "ferrum-" (a crate with no chunk yet, for metrics)
    const orderFile = join(base, "oracle", "cm6", "order.json")
    const pkg = existsSync(orderFile) ? JSON.parse(readFileSync(orderFile, "utf8")).package : o.crate.replace(/^ferrum-/, "")
    // cm6's tests run in the copy of the harness that holds them (<copy>/cm6/<package>/test, tools/cm6/run_tests.ts)
    // (or the harness named: tools/cm6/patch_probe.ts runs ferrum-state's chunks on the view's patched harness)
    const harness = o.tests ? resolve(o.tests.dir, "..", "..", "..") : o.harness ? resolve(o.harness) : join(REPO, ".harness", pkg)
    const view = join(harness, "cm6", "view", "src", "browser.ts")
    const work = join(REPO, ".scratch", "browser-runner", `${o.crate}-${o.tests ? "webtests" : o.chunk ?? "none"}-${process.pid}`)
    mkdirSync(work, {recursive: true})
    const entry = join(work, "entry.ts")
    if (o.tests) writeFileSync(join(work, "testing.ts"), WEBTEST_GLOBALS)
    writeFileSync(entry, o.tests
      ? `import ${JSON.stringify(join(work, "testing.ts"))}\n` + o.tests.files.map(f => `import ${JSON.stringify(join(o.tests!.dir, f))}\n`).join("")
      : (o.chunk ? `import {lang} from ${JSON.stringify(join(oracle, o.chunk, "interp.ts"))}\n`
      : `import {Language} from "@harness/program"\nimport {browserOps} from ${JSON.stringify(join(REPO, "tools", "cm6", "page.ts"))}\n` +
        `const lang = browserOps(new Language("none", ["engine"], () => null))\n`) +
      `import {serve} from ${JSON.stringify(join(REPO, "tools", "cm6", "page.ts"))}\n` +
      `import browser from ${JSON.stringify(view)}\n` +
      `serve(lang, (globalThis as any).__ferrumPlatform, browser as any)\n`)
    const out = join(work, "bundle.js")
    await esbuild().build({
      entryPoints: [entry], bundle: true, format: "iife", platform: "browser", target: "es2022", outfile: out,
      sourcemap: "external", tsconfig: join(harness, "tsconfig.json"), logLevel: "silent",
      // no tree shaking: code esbuild drops has no range in V8's coverage, and v8-to-istanbul counts a line with no
      // range as reached (special-chars.ts, which no chunk of the trial imports, came out with no line unreached)
      treeShaking: false,
      define: {"process.env.ORACLE_SEED_SALT": JSON.stringify(process.env.ORACLE_SEED_SALT ?? "")},
      plugins: [{name: "deep-imports", setup(b: any) {
        // `deep` (tools/cm6/mutants.mts): an interpreter's relative import of a module of .harness/<package>/cm6/ (an
        // internal: decoration's PointDecoration, heights' heightRelevantDecoChanges) is the copy's module, so that
        // the page holds one instance of it: unredirected, `instanceof PointDecoration` failed on the copy's
        // decorations (37 of decoration's fixtures), and code reached through the import ran unmutated
        const from = join(REPO, ".harness", pkg, "cm6") + "/", to = join(harness, "cm6") + "/"
        if (!o.deep || from == to) return
        b.onResolve({filter: /\.harness\//}, (a: any) => {
          const p = resolve(a.resolveDir, a.path)
          if (!p.startsWith(from)) return undefined
          const q = to + p.slice(from.length)
          for (const c of [q, q + ".ts", join(q, "index.ts")]) if (existsSync(c) && statSync(c).isFile()) return {path: c}
          throw new Error(`browser: ${a.path} has no counterpart in the copy ${harness}`)
        })
      }}, {name: "it-lines", setup(b: any) {
        // each it() call of a test file carries its line, as tools/cm6/run_tests.ts reads it from the stack in Node
        b.onLoad({filter: /\/webtest-[^/]*\.ts$/}, (a: any) => ({loader: "ts", contents: readFileSync(a.path, "utf8").split("\n")
          .map((l: string, i: number) => l.replace(/(^|[^\w.$])it\(/g, `$1__ferrumIt(${JSON.stringify(basename(a.path))}, ${i + 1}, `)).join("\n")}))
      }}, {name: "node-stub", setup(b: any) {
        b.onResolve({filter: /^node:/}, (a: any) => ({path: a.path, namespace: "node-stub"}))
        b.onLoad({filter: /.*/, namespace: "node-stub"}, (a: any) => ({loader: "js",
          contents: `module.exports = new Proxy({}, {get: (t, k) => k == "__esModule" ? false : () => { throw new Error(${JSON.stringify(a.path)} + " is not in the page") }})`}))
      }}],
    })
    const url = pathToFileURL(out).href
    const code = readFileSync(out, "utf8").replace(/\/\/# sourceMappingURL=.*\n?$/, "") + `\n//# sourceMappingURL=bundle.js.map\n//# sourceURL=${url}\n`
    writeFileSync(out, code)
    // absolute sources: v8-to-istanbul passes each source as the map writes it to c8's include filter, which reads a
    // relative one from c8's working directory, so with esbuild's relative sources no function was ever counted
    const map = JSON.parse(readFileSync(out + ".map", "utf8"))
    map.sources = map.sources.map((s: string) => /^[a-z-]+:/.test(s) ? s : resolve(work, s))
    writeFileSync(out + ".map", JSON.stringify(map))
    const fc = join(work, "fonts.conf")
    writeFileSync(fc, `<?xml version="1.0"?>\n<!DOCTYPE fontconfig SYSTEM "fonts.dtd">\n<fontconfig><dir>${FONT_DIR}</dir><cachedir>${join(work, "fc-cache")}</cachedir></fontconfig>\n`)
    const exe = process.env.CHROME_PATH ?? "/usr/bin/chromium"
    const child = spawn(exe, [...FLAGS, `--user-data-dir=${join(work, "profile")}`, "about:blank"], {
      stdio: ["ignore", "ignore", "pipe", "pipe", "pipe"], env: {...process.env, FONTCONFIG_FILE: fc, TZ: "UTC", LANG: "en_US.UTF-8"}})
    let err = ""
    child.stderr!.on("data", d => { err = (err + d).slice(-4000) })
    const cdp = new Cdp(child.stdio[3] as any, child.stdio[4] as any, () => err)
    const v = await cdp.send("Browser.getVersion")
    const patches = existsSync(join(harness, "harness.json")) ? JSON.parse(readFileSync(join(harness, "harness.json"), "utf8")).patches ?? [] : []
    return new Runner(child, cdp, {code, url}, v.product, patches, harness, siteOf(map), frameOf(map))
  }

  /** The page of a platform, opened at its first use. */
  page(platform: Platform = "linux"): Promise<Page> {
    if (!PLATFORMS.includes(platform)) return Promise.reject(new Error(`browser: no platform ${platform}`))
    let p = this.pages.get(platform)
    if (!p) this.pages.set(platform, p = this.newPage(platform))
    return p
  }
  private async newPage(platform: Platform): Promise<Page> {
    // a window of its own: a press brings its page's tab to the front, and Chromium then gave the other tabs of the
    // window one rendering frame a second (input's F0240 to F0290: 37 s in one window, 5.5 s in one each; M135)
    const {targetId} = await this.cdp.send("Target.createTarget", {url: "about:blank", newWindow: true})
    const {sessionId} = await this.cdp.send("Target.attachToTarget", {targetId, flatten: true})
    const page = new Page(this.cdp, sessionId, platform, this.bundle.url, (p, pre, limit) => this.loadDocument(p, pre, limit), merger(this.harness), this.site, this.frame)
    const major = /\/(\d+)\./.exec(this.version)?.[1] ?? "0"
    this.cdp.events.set(`${sessionId} Page.frameNavigated`, ({frame}: any) => { if (!frame.parentId && frame.url != "about:blank") page.left = frame.url })
    await page.send("Page.enable")
    await page.send("Inspector.enable")  // Inspector.targetCrashed
    await page.send("Runtime.enable")
    await page.send("Emulation.setUserAgentOverride", {userAgent: UA[platform].ua.replace("CHROME", major), platform: UA[platform].platform, acceptLanguage: "en-US"})
    await page.send("Emulation.setTimezoneOverride", {timezoneId: "UTC"})
    await page.send("Emulation.setLocaleOverride", {locale: "en-US"})
    await page.send("Emulation.setFocusEmulationEnabled", {enabled: true})
    await page.send("Page.addScriptToEvaluateOnNewDocument", {source: shim(platform) + CLOCK + `;globalThis.__ferrumPlatform = ${JSON.stringify(platform)}`})
    if (process.env.NODE_V8_COVERAGE) {
      await page.send("Profiler.enable")
      await page.send("Profiler.startPreciseCoverage", {callCount: true, detailed: true})
    }
    await this.loadDocument(page)
    return page
  }
  /** A new document in the page, with the clock installed and the bundle run in its realm. */
  private async loadDocument(page: Page, pre?: string, limit?: number): Promise<void> {
    if (page.resized || !page.used) {
      await page.send("Emulation.setDeviceMetricsOverride", WINDOW)
      await page.send("Emulation.setPageScaleFactor", {pageScaleFactor: 1})
      await page.send("Emulation.setEmulatedMedia", {media: ""})
      page.resized = false
    }
    const {frameId} = await page.send("Page.navigate", {url: "about:blank"})
    await page.release()
    await page.send("Page.setDocumentContent", {frameId, html: PAGE})
    // precise coverage is started again in each new document: started once, the realms after the first gave V8's
    // best-effort coverage (function counts, no blocks), which @bcoe/v8-coverage's merge drops beside block coverage
    // (heights' 281 programs: 567 calls of heightMetrics taken, 2 merged)
    if (pre != null) await page.eval(pre)
    await page.eval(this.bundle.code.replace(/\n\/\/# sourceMappingURL=/, `\n// realm ${String(++this.realms).padStart(9, "0")}\n//# sourceMappingURL=`), false, limit)
  }

  /** Run `f` on a page of the platform's pool: a free one, a new one below the pool's size, else the next one freed. */
  private async withPage<T>(platform: Platform, f: (page: Page) => Promise<T>): Promise<T> {
    let pool = this.pools.get(platform)
    if (!pool) this.pools.set(platform, pool = {all: [], free: [], waiting: []})
    let page: Page
    if (pool.free.length) page = pool.free.shift()!
    else if (pool.all.length < this.size) { const p = pool.all.length ? this.newPage(platform) : this.page(platform); pool.all.push(p); page = await p }
    else page = await new Promise<Page>(r => pool!.waiting.push(r))
    try { return await f(page) } catch (e) {
      if (e instanceof Crashed || e instanceof Left) {  // such a page is replaced: the next run that needs one opens a new page
        if (e instanceof Left) page.send("Page.close").catch(() => {})  // else a second press of the key goes to that tab, unseen
        const i = (await Promise.all(pool.all)).indexOf(page); if (i >= 0) pool.all.splice(i, 1)
        if (this.pages.get(platform) && await this.pages.get(platform) === page) this.pages.delete(platform)
        const w = pool.waiting.shift()
        if (w) { const np = this.newPage(platform); pool.all.push(np); np.then(w) }  // the run waiting for a page gets a new one
        page = null as any
      }
      throw e
    } finally { if (page) { const w = pool.waiting.shift(); if (w) w(page); else pool.free.push(page) } }
  }
  /** The output of one input, as `lang.run(input)` gives it in Node; with `limit` (ms), {"timeout": limit} when the
   * program is still running then (property 10). */
  async run(input: any, limit?: number): Promise<any> { return (await this.withPage(platformOf(input), p => p.one(input, false, [], limit))).output }
  /** One fixture input replayed with every key read recorded (tools/cm6/replay.ts); `limit` as in `run`. */
  async replayOne(input: any, watch: string[] = [], limit?: number): Promise<One> { return this.withPage(platformOf(input), p => p.one(input, true, watch, limit)) }
  /** One input run as `run` runs it, with `pre` and `hits` as Page.one takes them (tools/cm6/mutants.mts). */
  async runWith(input: any, o: {limit?: number, pre?: string, hits?: boolean, throws?: boolean}): Promise<One & {hits?: number[], ms?: number, throws?: Thrown[]}> { return this.withPage(platformOf(input), p => p.one(input, false, [], o.limit, o)) }

  /** The descriptive key `engine` of a fixture's input (property 3): the browser build, the font file's hash, the
   * platform cm6 detected in that page, the page's Unicode fingerprint (page.ts `assignedCount`) and the patches of
   * the harness (`harness.json`). */
  /** The layout the page gives each text class (property 2): per class its sample, the fonts that rendered it
   * (CSS.getPlatformFontsForNode), and the advance and height of the sample; and cm6's default line height and
   * character width. */
  async metrics(platform: Platform = "linux"): Promise<any> {
    const page = await this.page(platform)
    const m = JSON.parse(await page.eval("__ferrum.metrics()"))
    await page.send("DOM.enable"); await page.send("CSS.enable")
    const {root} = await page.send("DOM.getDocument", {depth: 0})
    const {nodeIds} = await page.send("DOM.querySelectorAll", {nodeId: root.nodeId, selector: "[data-ferrum-class]"})
    for (const nodeId of nodeIds) {
      const {attributes} = await page.send("DOM.getAttributes", {nodeId})
      const name = attributes[attributes.indexOf("data-ferrum-class") + 1]
      const {fonts} = await page.send("CSS.getPlatformFontsForNode", {nodeId})
      m.classes[name].fonts = fonts.map((f: any) => ({family: f.familyName, postScriptName: f.postScriptName, custom: f.isCustomFont, glyphs: f.glyphCount}))
    }
    await page.eval("__ferrum.metricsDone()")
    return {engine: await this.stamp(platform), ...m}
  }

  async stamp(platform: Platform = "linux"): Promise<any> {
    const page = JSON.parse(await (await this.page(platform)).eval("__ferrum.stamp()"))
    const font = "tools/cm6/browser/ferrum-test.ttf"
    return {browser: this.version, fonts: {[font]: createHash("sha256").update(readFileSync(join(REPO, font))).digest("hex")}, ...page, patches: this.patches}
  }

  /** Waits for the fixtures a generator's writers still hold (outputs given as promises), writes each page's coverage,
   * and closes the browser. */
  async close(): Promise<void> {
    try { await flushWrites() } finally {
      if (process.env.NODE_V8_COVERAGE) {
        let n = 0
        const all = new Set<Page>([...await Promise.all(this.pages.values()), ...(await Promise.all([...this.pools.values()].flatMap(p => p.all)))])
        for (const page of all) {
          await page.takeCoverage()
          mkdirSync(process.env.NODE_V8_COVERAGE, {recursive: true})
          writeFileSync(join(process.env.NODE_V8_COVERAGE, `coverage-browser-${process.pid}-${Date.now()}-${n++}.json`), JSON.stringify(page.coverage))
        }
      }
      try { await this.cdp.send("Browser.close") } catch {}
      this.child.kill("SIGKILL")
    }
  }
}

const platformOf = (input: any): Platform => input && typeof input == "object" && typeof input.platform == "string" ? input.platform : "linux"

export const openBrowser = (o: {crate: string, chunk: string | null, harness?: string, deep?: boolean}) => Runner.open(o)

/** cm6's webtest files of a test directory (<copy>/cm6/<package>/test) run in the page of linux: one JSON line per
 * it() call, in the format of tools/cm6/run_tests.ts. */
export async function runWebtests(dir: string, files: string[], list = false): Promise<string[]> {
  const pkg = basename(resolve(dir, ".."))
  const b = await Runner.open({crate: `ferrum-${pkg}`, chunk: null, tests: {dir, files}})
  try {
    const page = await b.page("linux")
    const out: string = await page.eval(`__ferrumTests(${list})`, true)
    return out ? out.split("\n") : []
  } finally { await b.close() }
}

// npx tsx --tsconfig .harness/<package>/tsconfig.json tools/cm6/browser.ts metrics <crate>
// writes docs/parity/<crate>/oracle/cm6/metrics.json: the layout of each text class in the page of linux (property 2)
if (process.argv[2] == "metrics" && /browser\.ts$/.test(process.argv[1] ?? "")) {
  const crate = process.argv[3]
  if (!crate) { console.error("usage: browser.ts metrics <crate>"); process.exit(2) }
  ;(async () => {
    const b = await openBrowser({crate, chunk: null})
    try {
      const m = await b.metrics("linux")
      const file = join(REPO, "docs", "parity", crate, "oracle", "cm6", "metrics.json")
      mkdirSync(dirname(file), {recursive: true})
      writeFileSync(file, JSON.stringify(m, null, 1) + "\n")
      const foreign = Object.entries(m.classes).filter(([, c]: any) => c.fonts.some((f: any) => f.postScriptName != "FerrumTest-Regular"))
      console.log(`wrote ${file.slice(REPO.length + 1)}: ${Object.keys(m.classes).length} classes; rendered by a font other than ferrum-test.ttf: ${foreign.map(([n]) => n).join(", ") || "none"}`)
      if (foreign.length) process.exitCode = 1
    } finally { await b.close() }
  })().catch(e => { console.error(e); process.exit(1) })
}
