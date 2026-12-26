// Type probe of the view part 3 survivor run (docs/parity/ferrum-view/cards/spec-auditor.md "view part 3, survivors:
// editorview.ts lines 241 to 413"): which argument lists of EditorView.dispatch the TypeScript overloads
// (mirrors/cm6/view/src/editorview.ts:237-239) admit. Not run: it is checked with the compiler, each
// `@ts-expect-error` line being a call the overloads reject (the compiler fails on such a line if the call type-checks):
//   .harness/view/node_modules/.bin/tsc -p <tsconfig.json>
// where the tsconfig.json holds {"extends": "<repository>/.harness/view/tsconfig.json", "compilerOptions": {"lib":
// ["es2022", "dom"]}, "include": [<this file>]}; it reports no error.
// Observed (TypeScript of .harness/view): two Transactions as separate arguments type-check (the third overload,
// `...specs: TransactionSpec[]`: a Transaction has every member of TransactionSpec it declares, `changes`, `selection`,
// `effects`, `annotations`, `scrollIntoView`, with compatible types); an array beside another argument does not
// (TS2345 "Argument of type 'Transaction[]' is not assignable to parameter of type 'TransactionSpec'"), first or
// second.
import {EditorView} from "@codemirror/view"

declare const view: EditorView
const tr1 = view.state.update({changes: {from: 0, insert: "a"}})
const tr2 = view.state.update({changes: {from: 1, insert: "b"}})
view.dispatch(tr1, tr2)
// @ts-expect-error an array beside a spec
view.dispatch([tr1], {})
// @ts-expect-error two arrays
view.dispatch([tr1], [tr2])
// @ts-expect-error an array after a spec
view.dispatch({}, [tr1])
export {}
