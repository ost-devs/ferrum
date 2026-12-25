// extension, S4 matcher (docs/parity/ferrum-view/cards/spec-auditor.md "extension matcher"): the platform flags and the
// keymap when no global navigator exists, a state no page of tools/cm6/browser.ts gives (every page has a navigator,
// and navigator.platform is read once when browser.ts loads, before any op runs). Node 22 defines navigator, so the
// probe replaces it with undefined before it imports cm6; browser.ts:1 then uses its stub {userAgent: "", vendor: "",
// platform: ""}, and w3c-keyname (mirrors/marijn/w3c-keyname/index.js:83-84) its own `typeof navigator` test.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/extension/probe-s4-noplatform.mts
// Prints one JSON line per labelled case: {case, value}.
//   noPlatform.flags: every member of browser.ts's default export (mac, windows and linux all false).
//   noPlatform.keymap: runScopeHandlers (keymap.ts:148) on an object standing for the view (runHandlers reads only
//     view.state through getKeymap and compares the view by identity for the stored prefix) with bindings that
//     show the platform buildKeymap compiled for: currentPlatform "key" (keymap.ts:79) reads only `key`, and Mod- is Ctrl.
Object.defineProperty(globalThis, "navigator", {value: undefined, configurable: true, writable: true})

const {runScopeHandlers, keymap} = await import("@codemirror/view")
const {EditorState} = await import("@codemirror/state")
const browser = (await import("../../../../../../.harness/view/cm6/view/src/browser")).default

function out(c: string, value: any) { process.stdout.write(JSON.stringify({case: c, value}) + "\n") }

out("noPlatform.flags", {typeofNavigator: typeof navigator, ...browser})

{
  const log: string[] = []
  const cmd = (name: string) => () => { log.push(name); return true }
  const bindings = [
    {mac: "Cmd-y", run: cmd("y mac")}, {win: "Ctrl-y", run: cmd("y win")}, {linux: "Ctrl-y", run: cmd("y linux")},
    {key: "Alt-y", mac: "Cmd-Alt-y", win: "Ctrl-Alt-y", linux: "Ctrl-Alt-y", run: cmd("Alt-y key")},
    {key: "Mod-q", run: cmd("Mod-q")},
  ]
  const state = EditorState.create({extensions: [keymap.of(bindings)]})
  const view: any = {state}
  const press = (label: string, key: string, keyCode: number, mods: string) => {
    log.push(label)
    const e: any = {key, keyCode, altKey: mods.includes("a"), ctrlKey: mods.includes("c"), metaKey: mods.includes("m"),
      shiftKey: mods.includes("s"), stopPropagation() {}}
    return [label, runScopeHandlers(view, e, "editor")]
  }
  const results = [
    press("y meta", "y", 89, "m"), press("y ctrl", "y", 89, "c"), press("y alt", "y", 89, "a"),
    press("y ctrl alt", "y", 89, "ac"), press("q ctrl", "q", 81, "c"), press("q meta", "q", 81, "m"),
  ]
  out("noPlatform.keymap", {results, log})
}
