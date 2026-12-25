// render matcher, part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "render matcher, part 1"): the Firefox 153
// branch of draw-selection.ts:128 (selectionBg), which no page of tools/cm6/browser.ts reaches (its gecko page is
// Firefox 128). Under Node, cm6's browser.ts reads `navigator` once at module load
// (mirrors/cm6/view/src/browser.ts), so this probe replaces it with a Firefox user agent of the version given as its
// argument (153 when absent) before importing the package; one version per process. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/probe-s4-gecko153.mts [153|128]
// Output of 2026-12-25: case gecko153.selectionBg gives "background-color: #ffffff01 !important" on the ::selection rule;
// case gecko128.selectionBg gives "transparent !important" (the other four rules equal in both).
// Prints one JSON line per case: {case, value}: value is the rules of drawSelection()'s hideNativeSelection module.
function out(c: string, value: any) { process.stdout.write(JSON.stringify({case: c, value}) + "\n") }
async function rulesFor(version: number) {
  Object.defineProperty(globalThis, "navigator", {configurable: true, value: {
    userAgent: `Mozilla/5.0 (X11; Linux x86_64; rv:${version}.0) Gecko/20100101 Firefox/${version}.0`,
    vendor: "", platform: "Linux x86_64", maxTouchPoints: 0}})
  const view = await import("@codemirror/view")
  const state = await import("@codemirror/state")
  const s = state.EditorState.create({extensions: [view.drawSelection()]})
  return s.facet(view.EditorView.styleModule).map((m: any) => m.rules)
}
const version = Number(process.argv[2] ?? 153)
if (version == 153) out("gecko153.selectionBg", await rulesFor(153))
else out(`gecko${version}.selectionBg`, await rulesFor(version))
