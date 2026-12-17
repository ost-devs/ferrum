// Probe (docs/showcase/bench/ferrum-state/method.md, "G8"): which files of @codemirror/state and
// @marijn/find-cluster-break a process loaded, printed when it exits. Preloaded into G8's cm6 run:
//   NODE_OPTIONS="--require <this file>" node node_modules/tsx/dist/cli.mjs --tsconfig tsconfig.json \
//     <tree>/docs/parity/ferrum-state/bench/g8.ts --entry <prefix>
process.on("exit", () => {
  const files = Object.keys(require.cache).filter(f => /@codemirror|@marijn/.test(f))
  console.error("loaded: " + (files.map(f => f.slice(f.indexOf("node_modules/"))).join(", ") || "none through require"))
})
