// Page probe of the extension chunk's (a) run: keymap.ts (keymap, runScopeHandlers, and through them buildKeymap,
// normalizeKeyName, modifiers, runHandlers, the stored multi-stroke prefix) and w3c-keyname's keyName and tables, on
// real views. Run once per platform with tools/cm6/page_probe.ts:
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/extension/probe-page-keymap.ts linux|mac|windows
// Key events are plain objects with the fields runHandlers and keyName read (key, keyCode, altKey, ctrlKey, metaKey,
// shiftKey) and a stopPropagation that counts its calls; runScopeHandlers takes them as they are. The case `dom.*`
// dispatches real KeyboardEvents on contentDOM (the keymap facet's own handler, handleKeyEvents).
import {EditorView, keymap, runScopeHandlers} from "@codemirror/view"
import {EditorState, Compartment, Prec} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const mount = (extensions: any[], doc = "") => { const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(100); return v }

type Mods = string  // letters: a alt, c ctrl, m meta, s shift
let stopped = 0
const ev = (key: string, keyCode: number, mods: Mods = "") => ({
  key, keyCode, altKey: mods.includes("a"), ctrlKey: mods.includes("c"), metaKey: mods.includes("m"), shiftKey: mods.includes("s"),
  stopPropagation() { stopped++ }
})
let calls: string[] = []
const cmd = (label: string, result: any = true) => (view: EditorView, ...rest: any[]) => { calls.push(label + (rest.length ? "+args" + rest.length : "")); return result }
const cap = (f: () => any) => { try { return f() } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
// runs one key event, returns {handled, calls, stopped}
const press = (view: EditorView, e: any, scope = "editor") => {
  calls = []; stopped = 0
  const handled = cap(() => runScopeHandlers(view, e as any, scope))
  return {handled, calls, stopped}
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {platform: navigator.platform}

  // --- normalizeKeyName: which event reaches each binding
  {
    const bindings = [
      {key: "Mod-a", run: cmd("Mod-a")},
      {key: "cmd-b", run: cmd("cmd-b")}, {key: "m-c", run: cmd("m-c")}, {key: "META-d", run: cmd("META-d")},
      {key: "a-e", run: cmd("a-e")}, {key: "alt-f", run: cmd("alt-f")}, {key: "ALT-g", run: cmd("ALT-g")},
      {key: "c-h", run: cmd("c-h")}, {key: "Control-i", run: cmd("Control-i")}, {key: "ctrl-j", run: cmd("ctrl-j")},
      {key: "s-Enter", run: cmd("s-Enter")}, {key: "SHIFT-Tab", run: cmd("SHIFT-Tab")},
      {key: "Space", run: cmd("Space")}, {key: "Ctrl-Space", run: cmd("Ctrl-Space")},
      {key: "Ctrl--", run: cmd("Ctrl--")}, {key: "-", run: cmd("-")},
      {key: "Alt-Shift-Ctrl-Meta-k", run: cmd("Alt-Shift-Ctrl-Meta-k")},
      {key: "Ctrl-Ctrl-l", run: cmd("Ctrl-Ctrl-l")},
      {key: "Shift-a", run: cmd("Shift-a")}, {key: "A", run: cmd("A")},
      {key: "F5", run: cmd("F5")},
      {key: "mod-q", run: cmd("mod-q")},
    ]
    const v = mount([keymap.of(bindings)])
    out.normalize = {
      "a ctrl": press(v, ev("a", 65, "c")), "a meta": press(v, ev("a", 65, "m")),
      "b meta": press(v, ev("b", 66, "m")), "c meta": press(v, ev("c", 67, "m")), "d meta": press(v, ev("d", 68, "m")),
      "e alt": press(v, ev("e", 69, "a")), "f alt": press(v, ev("f", 70, "a")), "g alt": press(v, ev("g", 71, "a")),
      "h ctrl": press(v, ev("h", 72, "c")), "i ctrl": press(v, ev("i", 73, "c")), "j ctrl": press(v, ev("j", 74, "c")),
      "Enter shift": press(v, ev("Enter", 13, "s")), "Tab shift": press(v, ev("Tab", 9, "s")),
      "space": press(v, ev(" ", 32)), "space ctrl": press(v, ev(" ", 32, "c")),
      "minus ctrl": press(v, ev("-", 189, "c")), "minus": press(v, ev("-", 189)),
      "k all four": press(v, ev("k", 75, "acms")),
      "l ctrl": press(v, ev("l", 76, "c")),
      "A shift": press(v, ev("A", 65, "s")),
      "F5": press(v, ev("F5", 116)),
      "q ctrl": press(v, ev("q", 81, "c")), "q meta": press(v, ev("q", 81, "m")),
    }
    v.destroy()
  }
  // unknown modifier names throw when the keymap is built, at every key
  {
    const mk = (key: string) => { const v = mount([keymap.of([{key, run: cmd(key)}])]); const r = [press(v, ev("x", 88, "c")), press(v, ev("x", 88, "c"))]; v.destroy(); return r }
    out.unknownModifier = {"Hyper-x": mk("Hyper-x"), "Space-x": mk("Space-x"), "Cmd-Ctrl-": mk("Cmd-Ctrl-"), "-x": mk("-x"), "x-": mk("x-")}
  }
  // empty and absent names, trailing space, the platform-specific names
  {
    const v = mount([keymap.of([
      {key: "", run: cmd("empty")},
      {run: cmd("no key")},
      {key: "z ", run: cmd("z-space")},
      {key: "Ctrl-p", mac: "Cmd-p", run: cmd("p generic or mac")},
      {mac: "Cmd-y", run: cmd("y mac only")}, {win: "Ctrl-y", run: cmd("y win only")}, {linux: "Ctrl-y", run: cmd("y linux only")},
      {key: "Ctrl-u", win: "Alt-u", linux: "", run: cmd("u key, win Alt, linux empty")},
    ])])
    out.names = {
      "z": press(v, ev("z", 90)), "z-space": press(v, ev("z ", 0)),
      "p ctrl": press(v, ev("p", 80, "c")), "p meta": press(v, ev("p", 80, "m")),
      "y ctrl": press(v, ev("y", 89, "c")), "y meta": press(v, ev("y", 89, "m")),
      "u ctrl": press(v, ev("u", 85, "c")), "u alt": press(v, ev("u", 85, "a")),
    }
    v.destroy()
  }
  // --- runHandlers lookups: shift for characters and non-characters, base and shift key-code tables
  {
    const v = mount([keymap.of([
      {key: "Shift-A", run: cmd("Shift-A")},
      {key: "Shift-Enter", run: cmd("Shift-Enter")}, {key: "Enter", run: cmd("Enter")},
      {key: "Mod-Shift-a", run: cmd("Mod-Shift-a")}, {key: "Ctrl-A", run: cmd("Ctrl-A", false)},
      {key: "Ctrl-a", run: cmd("Ctrl-a")}, {key: "Alt-a", run: cmd("Alt-a")}, {key: "Ctrl-Alt-a", run: cmd("Ctrl-Alt-a")},
      {key: "Meta-Alt-a", run: cmd("Meta-Alt-a")},
      {key: "Shift-Ctrl-1", run: cmd("Shift-Ctrl-1")}, {key: "Ctrl-@", run: cmd("Ctrl-@")},
      {key: "Shift-Space", run: cmd("Shift-Space")},
      {key: "Ctrl-😀", run: cmd("Ctrl-😀")}, {key: "Shift-😀", run: cmd("Shift-😀")},
      {key: "Escape", run: cmd("Escape")}, {key: "ArrowLeft", run: cmd("ArrowLeft")}, {key: "Delete", run: cmd("Delete")},
      {key: "Shift-b", run: cmd("Shift-b")},
    ])])
    out.lookups = {
      "A shift (Shift-A)": press(v, ev("A", 65, "s")),
      "Enter shift": press(v, ev("Enter", 13, "s")), "Enter": press(v, ev("Enter", 13)),
      "A ctrl shift": press(v, ev("A", 65, "cs")),
      "cyrillic ef ctrl (keyCode 65)": press(v, ev("ф", 65, "c")),
      "cyrillic ef alt": press(v, ev("ф", 65, "a")),
      "cyrillic ef ctrl alt": press(v, ev("ф", 65, "ac")),
      "cyrillic ef meta alt": press(v, ev("ф", 65, "am")),
      "a ctrl alt": press(v, ev("a", 65, "ac")),
      "a alt": press(v, ev("a", 65, "a")),
      "! ctrl shift (keyCode 49)": press(v, ev("!", 49, "cs")),
      "e-acute ctrl shift (keyCode 50)": press(v, ev("é", 50, "cs")),
      "space shift": press(v, ev(" ", 32, "s")),
      "astral ctrl": press(v, ev("😀", 0, "c")), "astral shift": press(v, ev("😀", 0, "s")),
      "Unidentified keyCode 27": press(v, ev("Unidentified", 27)),
      "Esc": press(v, ev("Esc", 27)), "Left": press(v, ev("Left", 37)), "Del": press(v, ev("Del", 46)),
      "empty key keyCode 37": press(v, ev("", 37)),
      "B shift (no Shift-B)": press(v, ev("B", 66, "s")),
      "b meta shift": press(v, ev("b", 66, "ms")),
      "two-char key Ctrl": press(v, ev("ab", 65, "c")),
    }
    v.destroy()
  }
  // --- order, return values, preventDefault, stopPropagation, the ran set
  {
    const shared = cmd("shared", false)
    const v = mount([keymap.of([{key: "x", run: cmd("x-high-false", false)}]),
                     keymap.of([{key: "x", run: cmd("x-low-true")}, {key: "x", run: cmd("x-lowest")}]),
                     Prec.high(keymap.of([{key: "y", run: cmd("y-prec-high", 0)}])), keymap.of([{key: "y", run: cmd("y-default", "str")}]),
                     keymap.of([{key: "w", run: cmd("w-false", false)}, {key: "w", preventDefault: true}]),
                     keymap.of([{key: "v", run: cmd("v-false", false), stopPropagation: true}]),
                     keymap.of([{key: "u", run: cmd("u-true"), stopPropagation: true}]),
                     keymap.of([{key: "t", run: cmd("t-false", false), preventDefault: true, stopPropagation: true}]),
                     keymap.of([{key: "Ctrl-A", run: shared}, {key: "Shift-Ctrl-a", run: shared}, {key: "Shift-Ctrl-a", run: cmd("after-shared")}]),
                     keymap.of([{key: "s", run: cmd("s-pd-false", false), preventDefault: true}, {any: (view: any, e: any) => { calls.push("any:" + e.key); return false }}]),
    ])
    out.order = {
      "x": press(v, ev("x", 88)), "y": press(v, ev("y", 89)), "w": press(v, ev("w", 87)), "v": press(v, ev("v", 86)),
      "u": press(v, ev("u", 85)), "t": press(v, ev("t", 84)), "A ctrl shift (shared once)": press(v, ev("A", 65, "cs")),
      "s": press(v, ev("s", 83)), "r (no binding)": press(v, ev("r", 82)),
      "commandArgs": calls,
    }
    v.destroy()
  }
  // --- scopes
  {
    const v = mount([keymap.of([{key: "a", run: cmd("a-editor")}, {key: "a", scope: "panel", run: cmd("a-panel")},
                                {key: "b", scope: "editor panel", run: cmd("b-both")}, {key: "c", scope: "panel", run: cmd("c-panel")}])])
    out.scopes = {
      "a editor": press(v, ev("a", 65)), "a panel": press(v, ev("a", 65), "panel"), "b editor": press(v, ev("b", 66)),
      "b panel": press(v, ev("b", 66), "panel"), "c editor": press(v, ev("c", 67)), "a other": press(v, ev("a", 65), "other"),
    }
    v.destroy()
  }
  // --- any
  {
    const anyF = (label: string, result = false) => (view: any, e: any) => { calls.push(label + ":" + e.key + (view instanceof EditorView ? "" : ":noview")); return result }
    const v1 = mount([keymap.of([{key: "x", run: cmd("x-false", false)}, {any: anyF("any")}])])
    const v2 = mount([keymap.of([{any: anyF("any")}, {key: "x", run: cmd("x-false", false)}])])
    const v3 = mount([keymap.of([{any: anyF("anyTrue", true)}, {key: "x", run: cmd("x")}])])
    const v4 = mount([keymap.of([{key: "Ctrl-k Ctrl-u", run: cmd("chord")}, {any: anyF("any")}, {key: "Ctrl-j Ctrl-u", run: cmd("chord2")}])])
    const v5 = mount([keymap.of([{any: anyF("anyPanel"), scope: "panel"}, {key: "x", run: cmd("x-false", false)}])])
    out.any = {
      "any after x: x": press(v1, ev("x", 88)), "any after x: q": press(v1, ev("q", 81)),
      "any before x: x": press(v2, ev("x", 88)), "any before x: q": press(v2, ev("q", 81)),
      "anyTrue before x: x": press(v3, ev("x", 88)),
      "prefix before any: Ctrl-k": press(v4, ev("k", 75, "c")), "then u ctrl": press(v4, ev("u", 85, "c")),
      "prefix after any: Ctrl-j": press(v4, ev("j", 74, "c")), "then u ctrl (2)": press(v4, ev("u", 85, "c")),
      "any panel scope, editor x": press(v5, ev("x", 88)), "any panel scope, panel x": press(v5, ev("x", 88), "panel"),
    }
    for (const v of [v1, v2, v3, v4, v5]) v.destroy()
  }
  // --- multi-stroke bindings and the stored prefix
  {
    const comp = new Compartment
    const km = [{key: "Ctrl-x Ctrl-s", run: cmd("save")}, {key: "Ctrl-x a", run: cmd("x-a", false)}, {key: "a b c", run: cmd("abc")},
                {key: "Ctrl-x", scope: "panel", run: cmd("panel-ctrl-x")}]
    const conflict = cap(() => { const v = mount([keymap.of(km)]); const r = press(v, ev("x", 88, "c")); v.destroy(); return r })
    const km2 = km.slice(0, 3)
    const v = mount([comp.of(keymap.of(km2))]), w = mount([keymap.of(km2)])
    const seq: any[] = []
    const step = (label: string, view: EditorView, e: any, scope?: string) => seq.push([label, press(view, e, scope)])
    step("Ctrl-x", v, ev("x", 88, "c")); step("Ctrl-s", v, ev("s", 83, "c"))
    step("Ctrl-x", v, ev("x", 88, "c")); step("Control (modifier, keyCode 17)", v, ev("Control", 17, "c")); step("Shift (keyCode 16)", v, ev("Shift", 16, "s"))
    step("s ctrl after modifiers", v, ev("s", 83, "c"))
    step("Ctrl-x", v, ev("x", 88, "c")); step("q (unbound second stroke)", v, ev("q", 81)); step("Ctrl-s after swallow", v, ev("s", 83, "c"))
    step("Ctrl-x", v, ev("x", 88, "c")); step("a (x-a returns false)", v, ev("a", 65))
    step("a", v, ev("a", 65)); step("b", v, ev("b", 66)); step("c", v, ev("c", 67))
    step("a", v, ev("a", 65)); step("b", v, ev("b", 66)); step("d", v, ev("d", 68))
    // another view, another scope
    step("Ctrl-x in v", v, ev("x", 88, "c")); step("Ctrl-s in w", w, ev("s", 83, "c")); step("Ctrl-s in v (prefix kept)", v, ev("s", 83, "c"))
    step("Ctrl-x in v", v, ev("x", 88, "c")); step("Ctrl-s in v, scope panel", v, ev("s", 83, "c"), "panel"); step("Ctrl-s in v", v, ev("s", 83, "c"))
    // a prefix in w replaces v's
    step("Ctrl-x in v", v, ev("x", 88, "c")); step("Ctrl-x in w", w, ev("x", 88, "c")); step("Ctrl-s in v", v, ev("s", 83, "c")); step("Ctrl-s in w", w, ev("s", 83, "c"))
    // the timeout
    step("Ctrl-x", v, ev("x", 88, "c")); clock().advance(3999); step("Ctrl-s after 3999 ms", v, ev("s", 83, "c"))
    step("Ctrl-x", v, ev("x", 88, "c")); clock().advance(4000); step("Ctrl-s after 4000 ms", v, ev("s", 83, "c"))
    step("Ctrl-x", v, ev("x", 88, "c")); clock().advance(3000); step("Ctrl-x again", v, ev("x", 88, "c")); clock().advance(1500)
    step("Ctrl-s 4500 ms after the first, 1500 after the second", v, ev("s", 83, "c"))
    // the keymap reconfigured away while a prefix is pending
    step("Ctrl-x", v, ev("x", 88, "c")); v.dispatch({effects: comp.reconfigure([])}); step("q with no keymap", v, ev("q", 81))
    out.prefix = {conflict, seq}
    v.destroy(); w.destroy()
  }
  // shift: and the Shift- variant of a multi-stroke key
  {
    const v = mount([keymap.of([{key: "Mod-z", run: cmd("undo"), shift: cmd("redo")}, {key: "Ctrl-k a", run: cmd("k-a"), shift: cmd("shift-k-a")},
                                {key: "Shift-Mod-y", shift: cmd("shift-shift-y")}, {key: "n", run: cmd("n", false), shift: cmd("N"), preventDefault: true}])])
    out.shift = {
      "z ctrl": press(v, ev("z", 90, "c")), "Z ctrl shift": press(v, ev("Z", 90, "cs")),
      "K ctrl shift": press(v, ev("K", 75, "cs")), "a after it": press(v, ev("a", 65)),
      "Y ctrl shift": press(v, ev("Y", 89, "cs")),
      "n": press(v, ev("n", 78)), "N shift": press(v, ev("N", 78, "s")),
    }
    v.destroy()
  }
  // a command that throws, through runScopeHandlers
  {
    const v = mount([keymap.of([{key: "x", run: () => { throw new Error("boom") }}, {key: "y", run: cmd("y")}])])
    out.commandThrows = {x: press(v, ev("x", 88)), "y after": press(v, ev("y", 89))}
    v.destroy()
  }
  // mutating a binding array after the keymap was compiled
  {
    const arr: any[] = [{key: "x", run: cmd("x")}]
    const v = mount([keymap.of(arr)])
    const before = press(v, ev("y", 89))
    arr.push({key: "y", run: cmd("y-added")})
    const after = press(v, ev("y", 89))
    v.dispatch({changes: {from: 0, insert: "a"}})
    const afterTr = press(v, ev("y", 89))
    out.mutation = {before, after, afterTr}
    v.destroy()
  }
  // --- real keydown events on contentDOM: the facet's handler, and how a throw is reported
  {
    const errors: any[] = []
    const sink = EditorView.exceptionSink.of(e => { errors.push(String(e && e.message)) })
    const v = mount([sink, keymap.of([{key: "Ctrl-b", run: cmd("dom-b")}, {key: "Ctrl-e", run: () => { throw new Error("cmd boom") }}])])
    const fire = (init: any) => { calls = []; const e = new KeyboardEvent("keydown", {bubbles: true, cancelable: true, ...init}); v.contentDOM.dispatchEvent(e); return {calls: calls.slice(), defaultPrevented: e.defaultPrevented, keyCode: e.keyCode} }
    const b = fire({key: "b", keyCode: 66, ctrlKey: true})
    const e = fire({key: "e", keyCode: 69, ctrlKey: true})
    v.destroy()
    const w = mount([sink, keymap.of([{key: "Hyper-b", run: cmd("bad")}])])
    const bad1 = (() => { const k = new KeyboardEvent("keydown", {bubbles: true, cancelable: true, key: "b", keyCode: 66}); w.contentDOM.dispatchEvent(k); return k.defaultPrevented })()
    const bad2 = (() => { const k = new KeyboardEvent("keydown", {bubbles: true, cancelable: true, key: "c", keyCode: 67}); w.contentDOM.dispatchEvent(k); return k.defaultPrevented })()
    w.destroy()
    out.dom = {b, e, bad: {defaultPrevented: [bad1, bad2]}, errors}
  }
  return out
}
