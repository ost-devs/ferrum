// The standard's test data against the reference of the improvement row state.imp.001
// (docs/parity/ferrum-state/raw/improvements.jsonl, its `reference`; docs/parity/ferrum-state/plan.md
// "Improvement delta", step 3 item 1). Run from the repository root, after
// `python3 tools/oracle_patch.py ferrum-state improve state.imp.001` has built the patched copy:
//   npx --yes tsx --tsconfig .scratch/patches/ferrum-state/state.imp.001.improve/tsconfig.json docs/parity/ferrum-state/oracle/improvements/state.imp.001/gbt.ts > docs/parity/ferrum-state/oracle/improvements/state.imp.001/gbt.out
//
// For each test line of GraphemeBreakTest-17.0.0.txt (a byte-for-byte copy of
// mirrors/unicode-ucd/unicodetools/data/ucd/17.0.0/auxiliary/GraphemeBreakTest.txt), it builds the line's string and
// compares, in UTF-16 offsets, the boundaries the patched findClusterBreak gives (walked forward from 0, and
// backward from the end, includeExtending true) with the line's: every `÷` and `×` as published, except a ZWJ
// (U+200D) followed by a code point whose Grapheme_Cluster_Break is not Control, CR or LF, which is asserted joined
// (the row's tailoring). The property of each code point is the one the line's own comment gives, in parentheses
// after its name. A line whose expectation the tailoring changes is printed as `tailored` and counted apart; a line
// whose boundaries disagree is printed as `DISAGREE` with both sets; the last line gives the counts.
import {readFileSync} from "node:fs"
import {findClusterBreak} from "@codemirror/state"

const FILE = "docs/parity/ferrum-state/oracle/improvements/state.imp.001/GraphemeBreakTest-17.0.0.txt"
const ZWJ = 0x200d

function forwardBreaks(s: string): number[] {
  let out = [0]
  for (let pos = 0;;) {
    let next = findClusterBreak(s, pos)
    if (next == pos) break
    out.push(next); pos = next
  }
  return out
}

function backwardBreaks(s: string): number[] {
  let out = [s.length]
  for (let pos = s.length;;) {
    let prev = findClusterBreak(s, pos, false)
    if (prev == pos) break
    out.push(prev); pos = prev
  }
  return out.reverse()
}

const lines = readFileSync(FILE, "utf8").split("\n")
let tests = 0, agree = 0, tailored = 0, tailoredAgree = 0, disagree = 0
for (let n = 0; n < lines.length; n++) {
  let line = lines[n]
  if (!line.trim() || line.startsWith("#")) continue
  tests++
  let data = line.slice(0, line.indexOf("#")), comment = line.slice(line.indexOf("#") + 1)
  let tokens = data.trim().split(/\s+/)
  // tokens: ÷ cp (÷|×) cp ... (÷|×), marks at even indexes
  let cps: number[] = [], marks: string[] = []
  for (let i = 0; i < tokens.length; i++) (i % 2 ? cps.push(parseInt(tokens[i], 16)) : marks.push(tokens[i]))
  // the comment: `÷ [0.2] NAME (Prop) × [9.0] NAME (Prop) ... ÷ [0.3]`; the property is the last parenthesis of each piece
  let pieces = comment.split(/\s[÷×]\s\[[\d.]+\]\s?/).map(p => p.trim()).filter(Boolean)
  let props = pieces.map(p => { let m = /\(([^()]*)\)\s*$/.exec(p); return m ? m[1] : "?" })
  if (props.length != cps.length || marks.length != cps.length + 1) {
    console.log(`UNREAD line ${n + 1}: ${cps.length} code points, ${props.length} properties, ${marks.length} marks`)
    disagree++; continue
  }
  let expected = marks.map(m => m == "÷"), changed = false
  for (let k = 1; k < cps.length; k++) {
    if (cps[k - 1] == ZWJ && !["Control", "CR", "LF"].includes(props[k]) && expected[k]) { expected[k] = false; changed = true }
  }
  let s = String.fromCodePoint(...cps), offsets = [0]
  for (let cp of cps) offsets.push(offsets[offsets.length - 1] + (cp >= 0x10000 ? 2 : 1))
  let want = offsets.filter((_, k) => expected[k])
  let fwd = forwardBreaks(s), bwd = backwardBreaks(s)
  let ok = JSON.stringify(fwd) == JSON.stringify(want) && JSON.stringify(bwd) == JSON.stringify(want)
  if (changed) { tailored++; if (ok) tailoredAgree++; console.log(`tailored line ${n + 1}: ${data.trim()}`) }
  if (ok) agree++
  else { disagree++; console.log(`DISAGREE line ${n + 1}: ${data.trim()} expected ${JSON.stringify(want)} forward ${JSON.stringify(fwd)} backward ${JSON.stringify(bwd)}`) }
}
console.log(`${tests} test lines: ${agree} agree, ${disagree} disagree; ${tailored} lines changed by the tailoring (${tailoredAgree} of them agree)`)
