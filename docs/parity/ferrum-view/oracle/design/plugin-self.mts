// What cm6 gives when a plugin's `create` asks the view for that plugin (docs/parity/ferrum-view/design.md §9.2;
// raw/decisions.jsonl view.cm6.018.d1). `EditorView.plugin` ends in `known.update(this).value`
// (mirrors/cm6/view/src/editorview.ts:617-620), which this stands in for. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/design/plugin-self.mts
import {EditorState} from "@codemirror/state"
import {EditorView} from "@codemirror/view"
import {pathToFileURL} from "node:url"
const {PluginInstance} = await import(new URL(".harness/view/cm6/view/src/extension.ts", pathToFileURL(process.cwd() + "/")).href)

let logged: string[] = [], creates = 0
const state = EditorState.create({extensions: EditorView.exceptionSink.of((e: any) => logged.push(`${e.name}: ${e.message}`))})
const view: any = {state, plugin: () => inst.update(view).value}
const inst = new PluginInstance({arg: undefined, plugin: {create: (v: any) => { creates++; const got = v.plugin(); return {got: got === null ? "null" : "value"} }}})
inst.update(view)
console.log(JSON.stringify({createsOver1000: creates > 1000, logged: logged.slice(0, 2), value: inst.value && (inst.value as any).got}))
