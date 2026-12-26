// Trial fixtures of the S4 survivor run (docs/parity/ferrum-view/cards/spec-auditor.md "decoration, survivors (the
// pilot's first run)") for question decoration-q10: two programs of interp.ts, a MatchDecorator plugin over "1 2 ... 5"
// (49 characters, one visible range equal to the viewport) with maxLength -3 and 0, written to the file given as the
// argument (never to fixtures/decoration.jsonl), so that T8's mutants 131 and 136 (matchdecorator.ts:16 if F, :17
// return S) can be run on them as a trial. Not in oracle/cm6/order.json. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/decoration/probe-mut-maxlength-trial.ts <out.jsonl>
//   python3 tools/spec_mutants.py ferrum-view decoration --ids 131,136 --fixtures <out.jsonl> --cut 30 --min-ms 60000
// Run on 2026-12-26: cm6 decorates every digit (0, 2, ..., 48) for both; both mutants came back killed, first by the
// maxLength -3 program (F0001 of the trial file).
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "decoration"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(process.argv[2], true)
  for (const ml of [-3, 0]) {
    const input = {steps: [st("re", op("regexp", {source: "\\d", flags: "g"})), st("mark", op("decoration.mark", {spec: op("record", {of: {class: "m"}})})),
      st("m", op("matcher.make", {regexp: $("re"), mode: "fn", deco: $("mark"), maxLength: ml})), st("p", op("matcher.plugin", {matcher: $("m")})),
      st("v", op("view.mount", {doc: "1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5", extensions: [$("p")]})), op("clock.advance", {ms: 100}),
      st("deco", op("set.list", {of: op("plugin.decorations", {view: $("v"), plugin: $("p")})}))], out: {deco: $("deco")}, case: "neg" + ml, engine}
    write("view.cm6.213", ["view.matchRanges.B1"], input, b.run(input))
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
