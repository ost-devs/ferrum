// Probe (docs/showcase/bench/ferrum-state/method.md, "G8"): whether the package's two builds hold the same code.
// The scenario runners import @codemirror/state as Node resolves an import (dist/index.js); G8's g8.ts, run by tsx
// with ../tsconfig.json, loads dist/index.cjs. For every export, its source text (a class's, with its methods)
// in each build, and the count that differ: as written, and once the two ways a build names a module binding are
// made one (the CommonJS build reads its own exported enums as `exports.<name>` and find-cluster-break's function as
// `findClusterBreak$1.findClusterBreak`, where the ES build names them directly).
//   node probes/builds.mjs
import {createRequire} from "node:module"
import * as esm from "@codemirror/state"
const cjs = createRequire(import.meta.url)("@codemirror/state")
const names = Object.keys(esm).sort()
const differ = names.filter(n => String(esm[n]) != String(cjs[n]))
const binding = s => s.replace(/exports\./g, "").replace(/findClusterBreak\$1\.findClusterBreak/g, "findClusterBreak$$1")
const differOtherwise = names.filter(n => binding(String(esm[n])) != binding(String(cjs[n])))
console.log(`resolved: import ${import.meta.resolve("@codemirror/state")}, require ${createRequire(import.meta.url).resolve("@codemirror/state")}`)
console.log(`exports: ${names.length} in the ES build, ${Object.keys(cjs).length} in the CommonJS build; source text differs for ${differ.length}${differ.length ? ": " + differ.join(", ") : ""}; ` +
            `once module bindings are named alike, for ${differOtherwise.length}${differOtherwise.length ? ": " + differOtherwise.join(", ") : ""}`)
