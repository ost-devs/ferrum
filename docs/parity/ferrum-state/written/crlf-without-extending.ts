// The values of the written test `find_cluster_break_keeps_cr_lf_without_extending`
// (crates/ferrum-state/tests/written_text.rs) for the improvement row state.imp.001
// (docs/parity/ferrum-state/raw/improvements.jsonl, its `better`: with `include_extending == false` a position is
// joined where the tailored rule joins it and the two sides are CR and LF). Run from the repository root, on cm6 with
// the row's patch, after `python3 tools/oracle_patch.py ferrum-state improve state.imp.001` has built the patched copy:
//   npx --yes tsx --tsconfig .scratch/patches/ferrum-state/state.imp.001.improve/tsconfig.json docs/parity/ferrum-state/written/crlf-without-extending.ts > docs/parity/ferrum-state/written/crlf-without-extending.out
// and on plain cm6, which steps one code point there:
//   npx --yes tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/written/crlf-without-extending.ts > docs/parity/ferrum-state/written/crlf-without-extending-plain.out
//
// For each string, CR LF alone, inside a line, after a CR, before an LF, and LF CR as a control, it prints one line,
// in UTF-16 offsets: the string as JSON, then `[pos, findClusterBreak(s, pos, true, false)]` for every code-point
// position from 0 to the end, then `[pos, findClusterBreak(s, pos, false, false)]` for the same positions.
import {findClusterBreak} from "@codemirror/state"
const cases = ["\r\n", "a\r\nb", "\r\r\n", "\r\n\n", "\n\r"]
for (const s of cases) {
  const positions: number[] = []
  for (let p = 0; p <= s.length; p++) if (p == 0 || p == s.length || !(s.charCodeAt(p) >= 0xdc00 && s.charCodeAt(p) < 0xe000)) positions.push(p)
  const forward = positions.map(p => [p, findClusterBreak(s, p, true, false)])
  const backward = positions.map(p => [p, findClusterBreak(s, p, false, false)])
  console.log(JSON.stringify(s), JSON.stringify(forward), JSON.stringify(backward))
}
