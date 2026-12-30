// Probe of chunk `input` (ferrum-view) behind a condition of docs/parity/ferrum-view/oracle/cm6/input/gen-combo-2.ts:
// whether a trusted key with modifiers that Chromium binds to a browser accelerator navigates the runner's page. Each
// key runs three times on a linux, a safari and an android page, each run followed by two plain programs on the same
// page (the second after 300 ms of real time); a line "ok" says no program failed. Run on 2026-12-30: Alt+Home
// (modifiers 1) and Ctrl+Shift+Delete (modifiers 10) failed the program that pressed them with "page: ReferenceError:
// __ferrum is not defined" in 3 of 3 runs on each page (the page left the runner's document); Alt+ArrowLeft,
// Alt+ArrowRight, Alt+End, Alt+Enter, Alt+Ctrl+Shift+Tab, Meta+ArrowDown, Alt+Meta+ArrowLeft, Ctrl+Delete, Ctrl+Tab,
// Ctrl+Shift+Tab, Alt+Ctrl+Tab, Ctrl+Shift+A and Escape with alt, ctrl, shift or ctrl+shift gave "ok". Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/probe-combo2-accelerators.mts
import {openBrowser} from "@harness/browser"
const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
const mk = (key: string, code: string, keyCode: number, modifiers: number, platform: string) => ({platform, steps: [
  {op: "view.create", doc: "ab\ncd", as: "v"}, {op: "clock.advance", ms: 50}, {op: "view.focus", view: {$: "v"}},
  {op: "input.key", key, code, keyCode, modifiers}, {op: "view.doc", view: {$: "v"}, as: "d"}], out: {d: {$: "d"}}})
const plain = (platform: string) => ({platform, steps: [{op: "view.create", doc: "x", as: "v"}, {op: "view.doc", view: {$: "v"}, as: "d"}], out: {d: {$: "d"}}})
for (const platform of ["linux", "safari", "android"]) {
  const eng = await b.stamp(platform as any)
  for (const [key, code, kc, m] of [["ArrowLeft", "ArrowLeft", 37, 1], ["ArrowRight", "ArrowRight", 39, 1], ["Home", "Home", 36, 1], ["End", "End", 35, 1],
      ["Enter", "Enter", 13, 1], ["Tab", "Tab", 9, 11], ["ArrowDown", "ArrowDown", 40, 4], ["ArrowLeft", "ArrowLeft", 37, 5],
      ["Delete", "Delete", 46, 10], ["Delete", "Delete", 46, 2], ["Tab", "Tab", 9, 2], ["Tab", "Tab", 9, 10], ["Tab", "Tab", 9, 3],
      ["a", "KeyA", 65, 10], ["Escape", "Escape", 27, 1], ["Escape", "Escape", 27, 2], ["Escape", "Escape", 27, 8], ["Escape", "Escape", 27, 10]] as any[]) {
    const r: string[] = []
    for (let k = 0; k < 3; k++) {
      try { r.push(JSON.stringify(await b.run({...mk(key, code, kc, m, platform), engine: eng}, 20000))) } catch (e) { r.push("ERR1 " + String(e).slice(0, 80)) }
      try { r.push(JSON.stringify(await b.run({...plain(platform), engine: eng}, 20000))) } catch (e) { r.push("ERR2 " + String(e).slice(0, 80)) }
      await new Promise(res => setTimeout(res, 300))
      try { r.push(JSON.stringify(await b.run({...plain(platform), engine: eng}, 20000))) } catch (e) { r.push("ERR3 " + String(e).slice(0, 80)) }
    }
    console.log(platform, key, m, r.filter(x => x.startsWith("ERR")).length ? r.join(" | ") : "ok")
  }
}
await b.close()
