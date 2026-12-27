// Generator of chunk `input` (ferrum-view), S4 survivors, part 5 (docs/parity/ferrum-view/cards/spec-auditor.md "input
// part 5, survivors: domchange.ts applyDOMChangeInner"): the cases that tell apart the forced outcomes of T8's mutants
// that no earlier fixture killed in the Android key mapping of applyDOMChangeInner (mirrors/cm6/view/src/domchange.ts:
// 193-205; rows of docs/parity/ferrum-view/raw/input-mutants.jsonl named beside each case). It appends to
// docs/parity/ferrum-view/fixtures/input.jsonl after gen-mut-4.ts's F1127 (fixtureWriter(path, false), ids from
// F1128); oracle/cm6/order.json runs it after gen-mut-4.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-mut-5.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this part adds none), run in the android page
// of tools/cm6/browser.ts (the view then has an EditContextManager, mirrors/cm6/view/src/domobserver.ts:87), each
// program in a fresh document and realm. Every case dispatches one text update on the view's EditContext (ec.textupdate)
// whose change, after findDiff, is near one of the shapes the Android mapping turns into a key but not one of them, with
// a keymap entry that takes that key (returns true): cm6 dispatches no key and applies the change (view.applyDOMChangeInner.B2,
// B3, B4); a forced outcome that dispatches the key has the keymap take it and drops the change. Case names start
// with "N." (no key).
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
// Cases: N.enterRangeToCursor (a line break replacing three characters that end at the cursor), N.enterNoSpace (a line
// break replacing the one character before the cursor, not a space), N.enterFromCursorPast (a line break replacing two
// characters from the cursor on), N.oneCharNotBreak (one character typed at the cursor), N.backReplace (the character
// before the cursor replaced by another), N.backPastCursor (a deletion from one before the cursor to one after it),
// N.backTwoBefore (a deletion of the two characters before the cursor), N.deleteReplace (the character after the cursor
// replaced by another), N.deleteBeforeAndAfter (a deletion from the document's start to one after the cursor).
// Variants: "ascii" and "astral" (the document's first character is U+1D400, two UTF-16 units, so every position the
// case names at or after 1 is one more) for every case: every output holds positions (changes, selections).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty insert (the deletions);
//   single element / many: one change, one cursor;
//   equal and duplicate elements: not applicable (one change each);
//   adjacent, overlapping, nested: a change ending at the cursor, starting at it, and spanning it;
//   unsorted input: not applicable (one change);
//   boundaries: a change from position 0 (N.deleteBeforeAndAfter); a change one unit away from each mapped shape (start
//     one before the cursor, end one after it, an insert of one unit that is no line break);
//   consumer and extreme values: Android's Enter, Backspace and Delete key mapping, each key taken by a keymap entry;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII and astral variants; line breaks in inserts are covered
//     by gen-s4-3.ts's E.androidKey and E.lineBreaks; the others not applicable (the mapping reads positions and the
//     insert's length and line count only);
//   100 times the typical size: not applicable (the mapping reads no length of the document).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1128
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-s4-3.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const copy = (log = "log") => op("copy", {of: $(log)})
const listener = (log = "log") => op("ext.updateListener", {log: $(log), name: "L", show: ["changes", "selection", "userEvent"]})
const handler = (act = "pass", log = "log") => op("ext.inputHandler", {log: $(log), name: "H", act})
const keyLog = (log = "log") => op("ext.handlers", {log: $(log), kind: "observers", map: {keydown: {name: "kd", show: ["keyCode", "synthetic"]}}})
const tu = (start: number, end: number, text: string, selStart: number) => op("ec.textupdate", {view: V, start, end, text, selStart})
const ASTRAL = "\u{1D400}"
const VARIANTS: [string, number, (s: string) => string][] = [["ascii", 0, s => s], ["astral", 1, s => ASTRAL + s.slice(1)]]
const COUNT = 18

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("android")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-mut-5: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, platform: "android", engine}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }
  // One case: the document, the cursor, the key a keymap entry takes, the text update [start, end, text, selStart]
  // (positions of the ASCII document; the astral variant adds 1 to each at or after 1)
  const keyCase = (behavior: string, name: string, d0: string, cursor: number, key: string, edit: [number, number, string, number]) => {
    for (const [variant, q, d] of VARIANTS) {
      const sh = (p: number) => p >= 1 ? p + q : p
      F(B(behavior), name,
        [L(), st("v", op("view.create", {doc: d(d0), selection: {anchor: sh(cursor)},
           extensions: [listener(), handler(), keyLog(), op("ext.keymap", {log: $("log"), key, name: "keymap " + key, returns: true})]})),
         adv(100), tu(sh(edit[0]), sh(edit[1]), edit[2], sh(edit[3])), st("doc", op("view.doc", {view: V})), st("calls", copy())],
        {doc: $("doc"), calls: $("calls")}, {variant})
    }
  }

  // ===== Enter (domchange.ts:194-199)
  // "abcdef", cursor 5, "\n" for 2..5: the change ends at the cursor (to == sel.to) but starts neither at it nor one
  // before it: no Enter (rows 10, entry 6 L: the start test skipped)
  keyCase("applyDOMChangeInner.B2", "N.enterRangeToCursor", "abcdef", 5, "Enter", [2, 5, "\n", 3])
  // "abc", cursor 3, "\n" for 2..3: starts one before the cursor, but the character there is "c", not a space: no
  // Enter (row 16, entry 9 L: the space test skipped)
  keyCase("applyDOMChangeInner.B2", "N.enterNoSpace", "abc", 3, "Enter", [2, 3, "\n", 3])
  // "abcd", cursor 1, "\n" for 1..3: starts at the cursor but ends past it (to != sel.to): no Enter (rows 11, entry 6
  // R, and 13, entry 7 R: the end test dropped)
  keyCase("applyDOMChangeInner.B2", "N.enterFromCursorPast", "abcd", 1, "Enter", [1, 3, "\n", 2])
  // "ab", cursor 2, "x" at 2: an insert of length 1 at the cursor that is no line break (one line): no Enter (row 20,
  // entry 11 L: the line-count test skipped)
  keyCase("applyDOMChangeInner.B2", "N.oneCharNotBreak", "ab", 2, "Enter", [2, 2, "x", 3])

  // ===== Backspace (domchange.ts:200-202)
  // "abc", cursor 3, "x" for 2..3: the character before the cursor replaced, the insert not empty: no Backspace (row
  // 26, entry 14 L: the empty-insert test skipped)
  keyCase("applyDOMChangeInner.B3", "N.backReplace", "abc", 3, "Backspace", [2, 3, "x", 3])
  // "abcd", cursor 2, "" for 1..3: starts one before the cursor but ends one after it: no Backspace (row 28, entry 15
  // L: the end test skipped)
  keyCase("applyDOMChangeInner.B3", "N.backPastCursor", "abcd", 2, "Backspace", [1, 3, "", 1])
  // "abcd", cursor 3, "" for 1..3: ends at the cursor but starts two before it: no Backspace (row 29, entry 15 R: the
  // start test dropped)
  keyCase("applyDOMChangeInner.B3", "N.backTwoBefore", "abcd", 3, "Backspace", [1, 3, "", 1])

  // ===== Delete (domchange.ts:203-204)
  // "abc", cursor 1, "x" for 1..2: the character after the cursor replaced, the insert not empty: no Delete (row 40,
  // entry 21 L: the empty-insert test skipped)
  keyCase("applyDOMChangeInner.B4", "N.deleteReplace", "abc", 1, "Delete", [1, 2, "x", 2])
  // "abcd", cursor 2, "" for 0..3: ends one after the cursor but starts before it: no Delete (row 43, entry 22 R: the
  // start test dropped)
  keyCase("applyDOMChangeInner.B4", "N.deleteBeforeAndAfter", "abcd", 2, "Delete", [0, 3, "", 0])

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-mut-5: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
