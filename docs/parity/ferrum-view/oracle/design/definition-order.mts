// The order in which cm6's modules of @codemirror/view define their facets and state fields, which is the order of
// their ids (docs/parity/ferrum-view/design.md §9.6). Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/design/definition-order.mts
import {Facet, StateField} from "@codemirror/state"

const seen: string[] = []
for (const cls of [Facet, StateField] as any[]) {
  const define = cls.define
  cls.define = function (config: any) {
    const at = new Error().stack!.split("\n").find(l => /view\/src\//.test(l)) || "?"
    seen.push(`${cls === Facet ? "facet" : "field"} ${at.replace(/^.*view\/src\//, "").replace(/\)$/, "")}`)
    return define.call(cls, config)
  }
}
await import("@codemirror/view")
seen.forEach((s, i) => console.log(i + 1, s))
