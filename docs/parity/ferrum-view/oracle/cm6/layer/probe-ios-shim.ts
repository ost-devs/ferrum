// Imported first by probe-page-ios.ts, so that it runs before cm6's mirrors/cm6/view/src/browser.ts reads `navigator`
// at module load: makes the page's navigator look like Safari on a touch device (vendor "Apple Computer, Inc.",
// maxTouchPoints 5), which browser.ts:11-12 classes as `safari` and `ios`. The engine stays Chromium: only the flags
// cm6 derives change, not layout.
Object.defineProperty(navigator, "vendor", {get: () => "Apple Computer, Inc.", configurable: true})
Object.defineProperty(navigator, "maxTouchPoints", {get: () => 5, configurable: true})
export {}
