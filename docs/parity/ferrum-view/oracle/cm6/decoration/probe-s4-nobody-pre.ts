// Imported first by probe-s4-nobody.ts: hides document.body while cm6's modules load, so the first call of
// supportsTabSize (Facet.define's combine([]) for the facet's default, when special-chars.ts loads) finds no body.
Object.defineProperty(document, "body", {get: () => null, configurable: true})
export {}
