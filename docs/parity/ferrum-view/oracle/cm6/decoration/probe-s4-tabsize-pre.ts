// Imported first by probe-s4-tabsize.ts: hides CSS tab-size before cm6's modules load. Facet.define computes the
// facet's default with combine([]) when special-chars.ts loads (mirrors/cm6/state/src/facet.ts, Facet constructor),
// which is the first call of supportsTabSize and caches its answer for the module's life.
Object.defineProperty(CSSStyleDeclaration.prototype, "tabSize", {get: () => undefined, configurable: true})
export {}
