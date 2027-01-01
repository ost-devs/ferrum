# verifier card: ferrum-view specification, the design's facts (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment is the section your session names, one set of sections of `design.md`, read whole
(`docs/parity/ferrum-view/plan.md` "The design, read whole", whose rule "How a set is read" the orchestrator puts in
the section; none is ordered now). You wrote none of the texts you check; if you did,
stop and say so. The mechanical checks (`docs/workflow/specification.md` §8 item 1) are the orchestrator's: do not
repeat them or write scripts for them.

Run probes from the repository root: `npx tsx --tsconfig .harness/view/tsconfig.json <file>.ts` (a `.mts` file for
top-level `await`). Import cm6 as `"@codemirror/view"` and `"@codemirror/state"`, helpers as `"@harness/lib"`
(`tools/cm6/oracle-lib.ts`). A probe that needs a document runs in the page with
`npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts <probe file> [linux|mac|windows]` (its header
says what a page probe is; the platforms the runner sets: `tools/cm6/browser.ts`, its header); write no runner of your
own. The page runs a fake clock (`tools/cm6/browser.ts`, `CLOCK`): a probe that waits on real time uses
`__ferrumClock.real.setTimeout`. Keep probes and working files in the directory the
session names to you at your start.
