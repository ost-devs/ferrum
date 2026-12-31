// The mutants of a chunk for tools/spec_mutants.py (docs/parity/ferrum-view/plan.md, step T8), written into a copy
// of the harness as one schema: every mutant of the chunk sits in the copied source at once, switched on by the page
// global `__fm` (a mutant's id; none is on when it is unset), and every branch entry records in the global set `__fh`
// that a program reached it, so that one bundle serves the plain run and every mutant.
//   node tools/cm6/mutate.cjs --harness <harness dir> --spec <spec.json> > mutants.json
// <spec.json>: {"copy": <the copy's directory, holding cm6/<package>/src/>, "package": <name>, "units": [{file, symbol,
// line, end, kind, branches, kept?}] (`kept`: line ranges, of a unit whose other lines get no mutant), "roots": [{file, symbol, line, end, kind}]}: the chunk's units in scope, and every unit
// of their files, as raw/functions.jsonl gives them (`file` mirrors/cm6/..., `kind` the unit node's SyntaxKind name).
// A node belongs to the unit whose node is its nearest ancestor among the roots (a unit node: that kind, starting and
// ending on that unit's lines), as used_by.cjs's skeleton walks a unit and stops at another unit's node; a node whose
// unit is out of scope, or that is in no unit (a top-level loop), gets no mutant. Each branch entry of a unit
// (`branches`: kind and line) is the node of that kind on that line that belongs to it, in source order where a line
// holds several. Operators, per kind:
//   if, ?:            T (the condition forced true), F (forced false); the condition is still evaluated
//   &&, ||, ??        L (the right side never evaluated: the result is the left side), R (both evaluated, the result
//                     the right side: the operator never short-circuits)
//   ?.                N (the chain forced nullish: undefined); the other outcome, a member read on a nullish value,
//                     needs the chain's text twice and is not made
//   return (early), throw   S (the statement skipped)
//   for, for-of, for-in, while, do   Z (the loop run zero times: the statement skipped)
//   param-default, catch     none (no decision a program's input turns)
// The source is changed by insertions and by replacing an operator's token only, never by printing the tree, so every
// line of the copy is the mirror's line: `&&`, `||` and `??` become a call taking each side as a thunk
// (`__fmL(e, L, R, () => (a), () => (b), op)`), which keeps `this` and `arguments` (no `await` or `yield` is in a side:
// the tool fails on one). Output: [{id, file, line, kind, symbol, entry, op}], `entry` the entry's number (hits name
// entries), ids from 1; and on stderr the entries of `branches` found on no node, and the nodes of the supported kinds
// found in no entry.
const args = Object.fromEntries(process.argv.slice(2).join(" ").split("--").filter(Boolean).map(s => { const [k, ...v] = s.trim().split(/\s+/); return [k, v]; }));
const fs = require("fs"), path = require("path");
const ts = require(path.resolve(args.harness[0], "node_modules/typescript"));
const spec = JSON.parse(fs.readFileSync(args.spec[0], "utf8"));
const OPS = {"if": ["T", "F"], "?:": ["T", "F"], "&&": ["L", "R"], "||": ["L", "R"], "??": ["L", "R"], "?.": ["N"],
  "return": ["S"], "throw": ["S"], "for": ["Z"], "for-of": ["Z"], "for-in": ["Z"], "while": ["Z"], "do": ["Z"]};
const HELPERS = "const __fmG: any = globalThis; " +
  "const __fmH = (e: number) => { (__fmG.__fh ??= new Set()).add(e) }; " +
  "const __fmOn = (id: number) => __fmG.__fm === id; " +
  "const __fmC = (e: number, t: number, f: number, v: any) => (__fmH(e), __fmOn(t) ? true : __fmOn(f) ? false : v); " +
  "const __fmL = (e: number, l: number, r: number, a: () => any, b: () => any, op: string) => { __fmH(e); " +
  "if (__fmOn(l)) return a(); if (__fmOn(r)) { a(); return b() } const x = a(); " +
  "return op == '&&' ? x && b() : op == '||' ? x || b() : x ?? b() }; " +
  "const __fmN = (e: number, n: number, v: () => any) => (__fmH(e), __fmOn(n) ? undefined : v()); ";
function kindOf(n, sf) {
  if (ts.isIfStatement(n)) return "if";
  if (ts.isConditionalExpression(n)) return "?:";
  if (ts.isBinaryExpression(n)) {
    const o = n.operatorToken.kind;
    if (o === ts.SyntaxKind.AmpersandAmpersandToken) return "&&";
    if (o === ts.SyntaxKind.BarBarToken) return "||";
    if (o === ts.SyntaxKind.QuestionQuestionToken) return "??";
  }
  if ((ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n) || ts.isCallExpression(n)) && n.questionDotToken) return "?.";
  if (ts.isReturnStatement(n)) {
    // an early return: not the last statement of its function's body (used_by.cjs's skeleton reads it so)
    const p = n.parent;
    if (p && ts.isBlock(p) && p.parent && ts.isFunctionLike(p.parent) && p.statements[p.statements.length - 1] === n) return null;
    return "return";
  }
  if (ts.isThrowStatement(n)) return "throw";
  if (ts.isForStatement(n)) return "for";
  if (ts.isForOfStatement(n)) return "for-of";
  if (ts.isForInStatement(n)) return "for-in";
  if (ts.isWhileStatement(n)) return "while";
  if (ts.isDoStatement(n)) return "do";
  return null;
}
const isFn = n => (ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n) || ts.isConstructorDeclaration(n) || ts.isGetAccessor(n) || ts.isSetAccessor(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n));
const out = [], warn = [];
let nextId = 1, nextEntry = 1;
const byFile = {};
for (const u of spec.units) (byFile[u.file] ??= []).push(u);
for (const [file, units] of Object.entries(byFile)) {
  const name = file.replace(/^mirrors\/cm6\//, "");
  const target = path.join(spec.copy, "cm6", name);
  const text = fs.readFileSync(target, "utf8");
  const sf = ts.createSourceFile(target, text, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
  const lineOf = pos => sf.getLineAndCharacterOfPosition(pos).line + 1;
  // the unit nodes of the file: kind, first and last line; a key two units share is ambiguous and the tool fails on a
  // node it would own
  const inScope = new Set(units.map(u => `${u.kind}:${u.line}:${u.end}`)), roots = new Map();
  for (const r of (spec.roots || spec.units).filter(r => r.file === file)) { const key = `${r.kind}:${r.line}:${r.end}`; roots.set(key, roots.has(key) ? null : r); }
  const own = new Map(units.map(u => [`${u.kind}:${u.line}:${u.end}`, u]));
  const nodes = [];  // [node, kind, line, unit]
  (function visit(n, cur) {
    const key = `${ts.SyntaxKind[n.kind]}:${lineOf(n.getStart(sf))}:${lineOf(n.getEnd())}`;
    if (roots.has(key)) cur = roots.get(key) === null ? {ambiguous: key} : inScope.has(key) ? own.get(key) : null;
    const k = kindOf(n, sf);
    if (k && cur) {
      if (cur.ambiguous) throw new Error(`${file}: two units share ${cur.ambiguous}, and a ${k} is in one of them`);
      // the line the skeleton gives (used_by.cjs): a logical operator's token, a `?.` token, else the node's start
      const at = k === "&&" || k === "||" || k === "??" ? n.operatorToken : k === "?." ? n.questionDotToken : n;
      const l = lineOf(at.getStart(sf));
      if (!cur.kept || cur.kept.some(([a, z]) => a <= l && l <= z)) nodes.push([n, k, l, cur]);
    }
    ts.forEachChild(n, c => visit(c, cur));
  })(sf, null);
  // pair each entry of each unit's `branches` with its node, in source order per (unit, kind, line)
  const pool = new Map();
  for (const x of nodes) { const key = `${x[3].symbol}|${x[3].line}|${x[1]}|${x[2]}`; (pool.get(key) || pool.set(key, []).get(key)).push(x); }
  const chosen = [];
  for (const u of units) for (const b of u.branches || []) {
    if (!OPS[b.kind]) continue;
    const key = `${u.symbol}|${u.line}|${b.kind}|${b.line}`, list = pool.get(key);
    if (!list || !list.length) { warn.push(`no node: ${file}:${b.line} ${b.kind} (${u.symbol})`); continue; }
    chosen.push(list.shift());
  }
  for (const list of pool.values()) for (const x of list) warn.push(`no entry: ${file}:${x[2]} ${x[1]} (${x[3].symbol})`);
  // the edits: insertions at a position and replacements of a token, applied from the end
  // [pos, end, text, rank]: at one position the final text holds the closings first, an inner node's before an outer
  // one's, then the openings, an outer node's before an inner one's (two wraps of one node, `?.` links of one chain,
  // by entry); rank orders them so ([0, size, -entry], [1, -size, entry])
  const edits = [];
  for (const [n, k, line, u] of chosen) {
    const e = nextEntry++, ids = OPS[k].map(op => { const id = nextId++; out.push({id, file, line, kind: k, symbol: u.symbol, entry: e, op}); return id; });
    const s = n.getStart(sf), end = n.getEnd(), size = end - s;
    const ins = (pos, txt, opening) => edits.push([pos, pos, txt, opening ? [1, -size, e] : [0, size, -e]]);
    if (k === "if" || k === "?:") {
      const c = k === "if" ? n.expression : n.condition;
      ins(c.getStart(sf), `__fmC(${e}, ${ids[0]}, ${ids[1]}, (`, true); ins(c.getEnd(), "))", false);
    } else if (k === "&&" || k === "||" || k === "??") {
      for (const side of [n.left, n.right]) (function bad(x) { if (ts.isAwaitExpression(x) || ts.isYieldExpression(x)) throw new Error(`${file}:${line}: await or yield in a side of ${k}`); if (!isFn(x)) ts.forEachChild(x, bad); })(side);
      ins(s, `__fmL(${e}, ${ids[0]}, ${ids[1]}, () => (`, true);
      const t = n.operatorToken;
      edits.push([t.getStart(sf), t.getEnd(), `), () => (`, [0, 0, 0]]);
      ins(end, `), ${JSON.stringify(k)})`, false);
    } else if (k === "?.") {
      // each link is an entry, and its mutant makes the whole chain undefined: the wrap is around the chain's outermost
      // node (a wrap around an inner link would end the chain's short-circuit there, mutant or not)
      let c = n;
      while (c.parent && (ts.isPropertyAccessExpression(c.parent) || ts.isElementAccessExpression(c.parent) || ts.isCallExpression(c.parent) || ts.isNonNullExpression(c.parent)) && c.parent.expression === c && (c.parent.flags & ts.NodeFlags.OptionalChain)) c = c.parent;
      const cs = c.getStart(sf), ce = c.getEnd(), csize = ce - cs;
      edits.push([cs, cs, `__fmN(${e}, ${ids[0]}, () => (`, [1, -csize, e]]); edits.push([ce, ce, "))", [0, csize, -e]]);
    } else {
      // a statement: skipped when its mutant is on; a labeled loop is wrapped with its label, which `continue` needs
      const st = n.parent && ts.isLabeledStatement(n.parent) ? n.parent : n;
      ins(st.getStart(sf), `{ __fmH(${e}); if (!__fmOn(${ids[0]})) `, true); ins(st.getEnd(), " }", false);
    }
  }
  // applied from the end: a later insertion at a position lands before an earlier one, so at one position a token's
  // replacement goes first, then the insertions in the reverse of their final order
  const cmp = (x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
  edits.sort((a, b) => b[0] - a[0] || (b[1] - b[0]) - (a[1] - a[0]) || cmp(b[3], a[3]));
  let t = text;
  for (const [p, q, txt] of edits) t = t.slice(0, p) + txt + t.slice(q);
  // the helpers on the first line, after nothing: an import is hoisted, and line 1's text keeps its line
  fs.writeFileSync(target, HELPERS + t);
}
for (const w of warn) process.stderr.write(w + "\n");
process.stdout.write(JSON.stringify(out) + "\n");
