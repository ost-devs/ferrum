// Facts of a cm6 package that the TypeScript checker gives before any agent reads (docs/workflow/specification.md
// §9 S1; docs/parity/ferrum-view/plan.md, step T1).
//   node tools/cm6/used_by.cjs --harness <harness dir> --package <name> --inventory <inventory.jsonl> \
//        [--functions <functions.jsonl> [--untyped <untyped.jsonl>]] [--cm6 <dir>] > used_by.jsonl
// --cm6 reads the cm6 packages from <dir> (one directory per package, each with src/) instead of mirrors/cm6, and
// still writes their paths as mirrors/cm6/...: a trial against an earlier copy of the sources.
//
// used_by (stdout), the reference list S1 starts from: one line per inventory row, {id, item, used_by: ["<package>:
// <file>:<line> (<enclosing item>), ...", ...], found}, every place in mirrors/cm6/*/src that the checker resolves to
// the row's declaration. The declaration is the node named as the item's last segment (or its computed name,
// `[Symbol.iterator]`) on the row's `line` of its `file`; `found: false` means no such node there (the row's
// references are then not listed: read it by hand). The defining package is listed first, then the others by name.
// An import or re-export names an item and is not listed; a reference inside a type (an annotation, an interface,
// `implements`) is marked `, type` after its enclosing item, and the name of another declaration (an override or an
// implementation of the item) `, declaration`. A static property whose initializer is a bare name (`static readOnly =
// readOnly`) gets that name's references too: its own module reads the value under that name.
//
// --functions: one line per unit of mirrors/cm6/<package>/src: every function, method, constructor and accessor,
// top-level or in a class, and every function value that no other function holds (a top-level `const f = () => ...`,
// `handlers.keydown = (view, event) => ...`, a callback in a top-level `Facet.define({...})`); a function written
// inside a unit is part of that unit, with its own lines. Code that runs outside any function is a unit too: each
// top-level variable's initializer and `export default` (kind VariableDeclaration, ExportAssignment) and each class
// property's initializer (PropertyDeclaration; an instance one runs in its class's constructor). Fields:
//   file, symbol (outer names joined by "."), line, end, kind (the node's syntax kind);
//   dom: [{name, line, decl}] each identifier of an expression (never a type annotation) whose declaration is in
//     TypeScript's lib.dom.d.ts or lib.dom.iterable.d.ts, with the line of its use and of its declaration there:
//     a read or call of the DOM or the browser (window, navigator, requestAnimationFrame, setTimeout,
//     performance.now, an event's fields, an element's geometry), and `Date` in `Date.now()` or `new Date`, the
//     platform's clock (declared in lib.es5.d.ts);
//   untyped: [{name, line}] each member read through a receiver the checker types `any` (`(event as any).synthetic`,
//     `nav.userAgent` in browser.ts), where `dom` cannot tell what is read: the members S1's grep covers (with
//     `--untyped <untyped.jsonl>`, the same reads in every package of mirrors/cm6/*/src, one line each: file, line,
//     name, receiver, in);
//   calls: ["<file>:<line> <symbol>", ...] the function units of the package this unit names (a call, `new C` or
//     `super(...)` for C's constructor, a getter or setter, a function passed as a value), and also:
//     - for a member that a class of the package overrides or implements (`extends`, `implements`), its own or
//       another package's (`RangeValue.range`), every such override (the abstract `Text.replace` lists
//       `TextLeaf.replace` and `TextNode.replace`);
//     - for code outside functions, every unit written inside it (`ViewPlugin.fromClass(class ...)`, the
//       `combine` of a `Facet.define`, `buckets.map(() => [])` in a class property): it runs with that code;
//     - for a read by a computed key of a top-level object (`handlers[type]`), every function stored in it, in its
//       initializer or by `handlers.x = ...`;
//     - for an instance of a class of the package passed where the parameter's type is an interface the class
//       matches without `implements` (`isTypeAssignableTo`: a NodeBuilder given to RangeSet.spans), the class's
//       members the interface names;
//     a key of an object destructuring (`let {scrollTop} = this.scrollDOM`) reads that property: a DOM read, a call of
//     a getter;
//     a call through a callback parameter, or through an interface on an instance returned from a callback
//     (`ViewPlugin.define(v => new LayerView(v))`, whose `update` the view calls), is not listed;
//   values: the units of code outside functions whose value this unit reads: a top-level variable's initializer or
//     `export default` (run at module load: `browser`'s fields read `navigator`), a class property's initializer;
//   dom_reach: true when the unit or a unit it reaches through `calls` and `values` has a `dom` entry; dom_via: the
//     units of `calls` and `values` that reach one;
//   reached_from: the ids of the inventory rows whose declaration holds a unit that reaches this one through `calls`
//     and `values`
//     (a class, interface, type, enum or config field row holds none of its own);
//   held_by: the ids of the rows whose declaration holds this unit (or its overloads, or what implements it): where
//     each row's reach starts;
//   branches: [{kind, line}] the skeleton: `if` (with `else: true` when it has an else), `?:`, `&&`, `||`, `??`
//     (with `cond: true` inside the condition of an if, loop or `?:`), `&&=`, `||=`, `??=`, `?.`, `case`, `default`
//     (a switch's), `for`, `for-of`, `for-in`, `while`, `do`, `return` (an early one: not the last statement of its
//     function's body), `throw`, `catch`, and `param-default` (a parameter's default value).
// --resolve <queries.jsonl> instead: one line {file, line, name, ...} each, and for each the same line with `found`:
// every identifier `name` on that line, with its declaration's file:line and enclosing item (null when the checker
// has none), its receiver's type when it is a member read, and whether it names a declaration of its own.
// What the checker cannot see: a read through an untyped receiver (`(x as any).m`, a value typed `any`, a package
// whose types are not in mirrors/) and a name built at run time, so the S1 worker greps each member name on such
// receivers (the S1 row of the brief). The harness gives only the TypeScript compiler; the sources read are the
// mirrors', never the harness copies (patched for the oracle).
const args = Object.fromEntries(process.argv.slice(2).join(" ").split("--").filter(Boolean).map(s => { const [k, ...v] = s.trim().split(/\s+/); return [k, v]; }));
const fs = require("fs"), path = require("path");
const ts = require(path.resolve(args.harness[0], "node_modules/typescript"));
const ROOT = path.resolve(__dirname, "../.."), CM6 = args.cm6 ? path.resolve(args.cm6[0]) : path.join(ROOT, "mirrors/cm6");
const pkg = args.package[0];
const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".ts") ? [path.join(d, e.name)] : []);
const paths = {}, files = [];
for (const p of fs.readdirSync(CM6)) {
  const src = path.join(CM6, p, "src");
  if (!fs.existsSync(src)) continue;
  const own = walk(src);
  if (!own.some(f => !f.endsWith(".d.ts"))) continue;
  files.push(...own);
  // the package's entry: src/index.ts, or else the one source file no sibling imports (commands.ts, search.ts,
  // codemirror.ts of basic-setup), or else the file named as the package without its `lang-` prefix
  let entry = path.join(src, "index.ts");
  if (!fs.existsSync(entry)) {
    const ts_ = own.filter(f => !f.endsWith(".d.ts")), imported = new Set();
    for (const f of ts_) for (const m of fs.readFileSync(f, "utf8").matchAll(/from\s+"(\.\/[^"]+)"/g)) imported.add(path.resolve(path.dirname(f), m[1]).replace(/(\.ts)?$/, ".ts"));
    const tops = ts_.filter(f => !imported.has(f)), named = path.join(src, p.replace(/^lang-/, "") + ".ts");
    entry = tops.length === 1 ? tops[0] : fs.existsSync(named) ? named : tops[0];
  }
  paths[`@codemirror/${p}`] = [entry];
  try { const n = JSON.parse(fs.readFileSync(path.join(CM6, p, "package.json"), "utf8")).name; if (n) paths[n] = [entry]; } catch (e) {}
}
for (const set of ["lezer", "marijn"]) {
  const top = path.join(ROOT, "mirrors", set);
  if (!fs.existsSync(top)) continue;
  for (const p of fs.readdirSync(top)) {
    const idx = path.join(top, p, "src", "index.ts");
    if (fs.existsSync(idx)) paths[`@${set}/${p}`] = [idx];
  }
}
const options = {target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, paths, baseUrl: ROOT, allowJs: false, noEmit: true, skipLibCheck: true, lib: ["lib.es2022.d.ts", "lib.dom.d.ts"]};
const texts = {};
const host = {
  getScriptFileNames: () => files, getScriptVersion: () => "1",
  getScriptSnapshot: f => { if (!fs.existsSync(f)) return undefined; texts[f] ??= fs.readFileSync(f, "utf8"); return ts.ScriptSnapshot.fromString(texts[f]); },
  getCurrentDirectory: () => ROOT, getCompilationSettings: () => options,
  getDefaultLibFileName: o => ts.getDefaultLibFilePath(o), fileExists: ts.sys.fileExists, readFile: ts.sys.readFile,
  readDirectory: ts.sys.readDirectory, directoryExists: ts.sys.directoryExists, getDirectories: ts.sys.getDirectories,
};
const ls = ts.createLanguageService(host, ts.createDocumentRegistry());
const program = ls.getProgram();
const rel = f => f.startsWith(CM6 + path.sep) ? "mirrors/cm6/" + path.relative(CM6, f) : path.relative(ROOT, f);
const nameOf = n => n && n.name && (ts.isIdentifier(n.name) || ts.isPrivateIdentifier(n.name) || ts.isStringLiteral(n.name)) ? n.name.text : undefined;
function enclosing(sf, pos) {
  let node = (function find(n) { for (const c of n.getChildren(sf)) if (c.getStart(sf) <= pos && pos < c.getEnd()) return find(c) || c; })(sf);
  let inner, outer;
  for (let n = node; n && n !== sf; n = n.parent) {
    let name;
    if (ts.isConstructorDeclaration(n)) name = "constructor";
    else if (ts.isMethodDeclaration(n) || ts.isGetAccessor(n) || ts.isSetAccessor(n) || ts.isFunctionDeclaration(n) || ts.isPropertyAssignment(n) || ts.isPropertyDeclaration(n) || ts.isVariableDeclaration(n) || ts.isClassDeclaration(n) || ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n) || ts.isPropertySignature(n) || ts.isMethodSignature(n)) name = nameOf(n);
    if (!name) continue;
    const container = ts.isClassDeclaration(n) || ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n) || (ts.isVariableDeclaration(n) && n.parent.parent.parent === sf) || (ts.isFunctionDeclaration(n) && n.parent === sf);
    if (!inner) { inner = name; if (container) break; continue; }
    if (container) { outer = name; break; }
  }
  return inner ? (outer ? `${outer}.${inner}` : inner) : "(top level)";
}
function inImport(sf, pos) {  // an import or re-export names the item; it does not use it
  for (const st of sf.statements) if ((ts.isImportDeclaration(st) || ts.isExportDeclaration(st)) && st.getStart(sf) <= pos && pos < st.getEnd()) return true;
  return false;
}
function typeOnly(sf, pos) {  // a reference inside a type annotation: it names the item and runs nothing
  let node = (function find(n) { for (const c of n.getChildren(sf)) if (c.getStart(sf) <= pos && pos < c.getEnd()) return find(c) || c; })(sf);
  for (let n = node; n && n !== sf; n = n.parent) {
    if (ts.isTypeNode(n) && !ts.isExpressionWithTypeArguments(n) || ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) return true;
    if (ts.isExpressionWithTypeArguments(n) && n.parent && ts.isHeritageClause(n.parent) && n.parent.token === ts.SyntaxKind.ImplementsKeyword) return true;
    if (ts.isExpression(n) && !ts.isIdentifier(n) && !ts.isPropertyAccessExpression(n) && !ts.isQualifiedName(n)) return false;
  }
  return false;
}
function declares(sf, pos) {  // the name of another declaration: an override, an implementation, a namesake member
  let node = (function find(n) { for (const c of n.getChildren(sf)) if (c.getStart(sf) <= pos && pos < c.getEnd()) return find(c) || c; })(sf);
  return !!(node && node.parent && node.parent.name === node && ts.isDeclaration(node.parent) && !ts.isBindingElement(node.parent) && !ts.isShorthandPropertyAssignment(node.parent));
}
function declAt(file, line, name) {
  const sf = program.getSourceFile(path.join(CM6, file.replace(/^mirrors\/cm6\//, "")));
  if (!sf) return;
  let hit;
  (function visit(n) {
    if (hit) return;
    const l = sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
    if (l === line) {
      if (name === "constructor" && ts.isConstructorDeclaration(n)) { hit = [sf, n.getStart(sf), n]; return; }
      if (n.name && (ts.isIdentifier(n.name) || ts.isStringLiteral(n.name)) && n.name.text === name) { hit = [sf, n.name.getStart(sf), n]; return; }
      if (n.name && ts.isComputedPropertyName(n.name) && n.name.getText(sf) === name) { hit = [sf, n.name.expression.getStart(sf), n]; return; }
    }
    ts.forEachChild(n, visit);
  })(sf);
  return hit;
}
const itemName = item => { const m = item.match(/(\[[^\]]+\])$/); return m ? m[1] : item.split(/[.^ ]/).pop(); };
// --resolve: what each name on a given line resolves to (the trial against a hand-made reference list reads it)
if (args.resolve) {
  const checker = program.getTypeChecker();
  for (const l of fs.readFileSync(args.resolve[0], "utf8").split("\n").filter(x => x.trim())) {
    const q = JSON.parse(l), sf = program.getSourceFile(path.join(CM6, q.file.replace(/^mirrors\/cm6\//, "")));
    const out = [];
    if (sf) (function visit(n) {
      if ((ts.isIdentifier(n) || ts.isPrivateIdentifier(n)) && n.text === q.name && sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1 === q.line) {
        const sym = checker.getSymbolAtLocation(n), d = sym && sym.declarations && sym.declarations[0];
        let recv;
        if (ts.isPropertyAccessExpression(n.parent) && n.parent.name === n) recv = checker.typeToString(checker.getTypeAtLocation(n.parent.expression)).slice(0, 80);
        out.push({decl: d ? `${rel(d.getSourceFile().fileName)}:${d.getSourceFile().getLineAndCharacterOfPosition(d.getStart()).line + 1}` : null,
          symbol: d ? enclosing(d.getSourceFile(), (d.name || d).getStart()) : null, receiver: recv, declaration: n.parent.name === n && ts.isDeclaration(n.parent)});
      }
      ts.forEachChild(n, visit);
    })(sf);
    console.log(JSON.stringify({...q, found: out}));
  }
  process.exit(0);
}
// Structural flows: a member of a class of the package reached through an object type the class matches without
// naming it. An instance flows where such a type is expected (`isTypeAssignableTo` against the contextual type), or a
// function over such a type flows where a function over the class is expected (a StateCommand, whose target is
// {state, dispatch}, put in a keymap whose commands take an EditorView: the view is passed at keymap.ts:235). Then each
// property of that type stands for the class's member of the same name, and its references are the member's too,
// tagged `, structural`. Key: "<file>:<position of the member's name>"; value: the type's property declarations.
const structural = new Map();
// And the other way: a value from any package flows where an interface or object type of the package is expected (a
// class instance a `ViewPlugin.define` callback returns, where a PluginValue is expected; an object literal given as a
// MeasureRequest): each member of the value that the type names implements the type's member, and its declaration is a
// reference of that member, tagged `, implementation`. Key as above; value: the implementing declarations.
const implementers = new Map();
{
  const checker = program.getTypeChecker(), PKG = path.join(CM6, pkg, "src") + path.sep;
  const classOf = t => { const sym = t && (t.getSymbol() || t.aliasSymbol), d = sym && sym.declarations && sym.declarations.find(x => ts.isClassLike(x)); return d && d.getSourceFile().fileName.startsWith(PKG) ? d : undefined; };
  const link = (cls, clsType, want) => {
    if (!want || !(want.flags & ts.TypeFlags.Object) || classOf(want) || want.getCallSignatures().length || !checker.isTypeAssignableTo(clsType, want)) return;
    for (const prop of want.getProperties()) {
      const mine = clsType.getProperty(prop.name), md = mine && mine.declarations && mine.declarations.find(d => d.getSourceFile().fileName.startsWith(PKG));
      if (!md || !md.name || !prop.declarations) continue;
      const key = `${md.getSourceFile().fileName}:${md.name.getStart()}`;
      const set = structural.get(key) || new Map(); structural.set(key, set);
      for (const d of prop.declarations) if (d.name && !(d.getSourceFile().fileName === md.getSourceFile().fileName && d.pos === md.pos)) set.set(`${d.getSourceFile().fileName}:${d.name.getStart()}`, [d.getSourceFile().fileName, d.name.getStart()]);
    }
  };
  // a type parameter stands for its constraint (`ViewPlugin.define<V extends PluginValue>`); a function or a class
  // given where one is expected gives its result or its instances where the expected one's result is; an instance of a
  // generic type given where an instance of the same type is expected gives each type argument, each member of a union
  // apart, where the expected one's is (`hoverRequest(...).then(result => ({..., above: true}))`, a
  // `Promise<{above: true, ...}>` where a `Promise<Tooltip | null>` is expected: the literal's own contextual type is
  // `.then`'s type parameter inferred from the literal, never the Tooltip, lsp-client/src/hover.ts:34)
  const sameRef = (a, b) => a && b && (a.objectFlags & ts.ObjectFlags.Reference) && (b.objectFlags & ts.ObjectFlags.Reference) && a.target === b.target;
  const implPair = (at, want0) => {
    const pairs = [[at, want0]];
    for (const [g1, g2] of [["getCallSignatures", "getCallSignatures"], ["getConstructSignatures", "getConstructSignatures"]]) {
      const s1 = at[g1]()[0], s2 = want0[g2]()[0];
      if (s1 && s2) pairs.push([s1.getReturnType(), s2.getReturnType()]);
    }
    const args = (a, b, depth) => {
      if (depth > 3 || !sameRef(a, b)) return;
      const xa = checker.getTypeArguments(a), xb = checker.getTypeArguments(b);
      xa.forEach((t, i) => {
        if (!xb[i]) return;
        for (const ta of t.isUnion() ? t.types : [t]) {
          pairs.push([ta, xb[i]]);
          for (const tb of xb[i].isUnion() ? xb[i].types : [xb[i]]) args(ta, tb, depth + 1);
        }
      });
    };
    for (const [a, b] of pairs.slice()) for (const bb of b.isUnion() ? b.types : [b]) args(a, bb, 0);
    for (const [at, wantP] of pairs) for (const w0 of wantP.isUnion() ? wantP.types : [wantP]) {
      const w = w0.flags & ts.TypeFlags.TypeParameter ? checker.getBaseConstraintOfType(w0) : w0;
      if (!w) continue;
      const wsym = w.aliasSymbol || w.getSymbol(), wd = wsym && wsym.declarations && wsym.declarations.find(d => ts.isInterfaceDeclaration(d) || ts.isTypeAliasDeclaration(d) || ts.isTypeLiteralNode(d));
      if (!wd || !wd.getSourceFile().fileName.startsWith(PKG) || !(w.flags & ts.TypeFlags.Object) || at === w || (at.getSymbol() && at.getSymbol() === wsym)) continue;
      for (const prop of w.getProperties()) {
        const pd = prop.declarations && prop.declarations.find(d => d.getSourceFile().fileName.startsWith(PKG) && d.name), impl = at.getProperty(prop.name);
        if (!pd || !impl || !impl.declarations) continue;
        const key = `${pd.getSourceFile().fileName}:${pd.name.getStart()}`, set = implementers.get(key) || new Map(); implementers.set(key, set);
        for (const d of impl.declarations) if (d.name && d !== pd && d.getSourceFile().fileName.startsWith(CM6 + path.sep) && !(prop.declarations || []).includes(d)) set.set(`${d.getSourceFile().fileName}:${d.name.getStart()}`, d);
      }
    }
  };
  for (const f of files) {
    if (!f.startsWith(CM6 + path.sep) || f.endsWith(".d.ts")) continue;
    const sf = program.getSourceFile(f);
    (function visit(n) {
      if ((ts.isIdentifier(n) || ts.isPropertyAccessExpression(n) || ts.isArrowFunction(n) || ts.isFunctionExpression(n) || ts.isCallExpression(n) || ts.isNewExpression(n) || ts.isObjectLiteralExpression(n) || ts.isClassExpression(n) || n.kind === ts.SyntaxKind.ThisKeyword) && !(n.parent && ts.isPropertyAccessExpression(n.parent) && n.parent.name === n)) {
        const want = ts.isExpression(n) && checker.getContextualType(n);
        if (want) {
          const at = checker.getTypeAtLocation(n), cls = classOf(at);
          if (cls) link(cls, at, want);
          implPair(at, want);
        }
      }
      if ((ts.isCallExpression(n) || ts.isNewExpression(n)) && n.arguments) {
        const sig = checker.getResolvedSignature(n), decl = sig && sig.getDeclaration();
        if (decl && decl.parameters) n.arguments.forEach((arg, i) => {
          const pdecl = decl.parameters[i]; if (!pdecl || pdecl.dotDotDotToken) return;
          implPair(checker.getTypeAtLocation(arg), checker.getTypeAtLocation(pdecl));
        });
      }
      ts.forEachChild(n, visit);
    })(sf);
  }
}
const rows = fs.readFileSync(args.inventory[0], "utf8").split("\n").filter(l => l.trim()).map(l => JSON.parse(l));
for (const r of rows) {
  const name = itemName(r.item);
  const at = declAt(r.file, r.line, name);
  if (!at) { console.log(JSON.stringify({id: r.id, item: r.item, used_by: [], found: false})); continue; }
  const [sf, pos, decl] = at, byPkg = {};
  // a static property that holds a module's value under another name (`static allowMultipleSelections =
  // allowMultipleSelections`): the code of its own module names the value, so its references are the item's too
  const starts = [[sf.fileName, pos]];
  if (ts.isPropertyDeclaration(decl) && decl.initializer && ts.isIdentifier(decl.initializer)) starts.push([sf.fileName, decl.initializer.getStart(sf)]);
  const refs = starts.flatMap(([f, p]) => (ls.findReferences(f, p) || []).flatMap(sym => sym.references));
  const viaType = [...(structural.get(`${sf.fileName}:${pos}`) || new Map()).values()];
  const seen = new Set(refs.map(x => `${x.fileName}:${x.textSpan.start}`));
  for (const [f, p] of viaType) for (const x of (ls.findReferences(f, p) || []).flatMap(sym => sym.references))
    if (!seen.has(`${x.fileName}:${x.textSpan.start}`)) { seen.add(`${x.fileName}:${x.textSpan.start}`); refs.push({...x, structural: true}); }
  for (const d of (implementers.get(`${sf.fileName}:${pos}`) || new Map()).values()) {
    const k = `${d.getSourceFile().fileName}:${d.name.getStart()}`;
    if (!seen.has(k)) { seen.add(k); refs.push({fileName: d.getSourceFile().fileName, textSpan: {start: d.name.getStart()}, implementation: true}); }
  }
  for (const ref of refs) {
    if (ref.isDefinition) continue;
    const f = ref.fileName; if (!f.startsWith(CM6 + path.sep)) continue;
    const p = path.relative(CM6, f).split(path.sep)[0];
    const rsf = program.getSourceFile(f);
    if (inImport(rsf, ref.textSpan.start)) continue;
    const l = rsf.getLineAndCharacterOfPosition(ref.textSpan.start).line + 1;
    if (rsf === sf && ref.textSpan.start >= decl.pos && ref.textSpan.start < decl.end && starts.length > 1) continue;  // the alias's own initializer
    const e = `${rel(f)}:${l} (${enclosing(rsf, ref.textSpan.start)}${ref.implementation ? "" : typeOnly(rsf, ref.textSpan.start) ? ", type" : declares(rsf, ref.textSpan.start) ? ", declaration" : ""}${ref.structural ? ", structural" : ref.implementation ? ", implementation" : ""})`;
    (byPkg[p] ??= new Set()).add(e);
  }
  const order = Object.keys(byPkg).sort((a, b) => (a === pkg ? -1 : b === pkg ? 1 : a.localeCompare(b)));
  const key = e => { const m = e.match(/^(.*):(\d+) /); return [m[1], +m[2]]; };
  const used_by = order.map(p => `${p}: ` + [...byPkg[p]].sort((a, b) => { const [fa, la] = key(a), [fb, lb] = key(b); return fa === fb ? la - lb : fa.localeCompare(fb); }).join(", "));
  console.log(JSON.stringify({id: r.id, item: r.item, used_by, found: true}));
}

// --functions: the units of the package, their DOM reads, calls, reach and branch skeleton (the header).
if (args.functions) {
  const checker = program.getTypeChecker();
  const SRC = path.join(CM6, pkg, "src");
  const own = files.filter(f => f.startsWith(SRC + path.sep) && !f.endsWith(".d.ts")).sort();
  const isFn = n => (ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n) || ts.isConstructorDeclaration(n) || ts.isGetAccessor(n) || ts.isSetAccessor(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n)) && !!n.body;
  const lineOf = (sf, pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;
  const isDom = f => /[\\/]lib\.dom(\.iterable)?\.d\.ts$/.test(f);
  function label(n, sf) {  // the outer names of a unit, outermost first
    const names = [];
    for (let p = n; p && p !== sf; p = p.parent) {
      let nm;
      if (ts.isConstructorDeclaration(p)) nm = "constructor";
      else if (p.name && (ts.isFunctionDeclaration(p) || ts.isMethodDeclaration(p) || ts.isGetAccessor(p) || ts.isSetAccessor(p) || ts.isPropertyDeclaration(p) || ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p) || ts.isVariableDeclaration(p) || ts.isClassDeclaration(p) || ts.isClassExpression(p) || ts.isFunctionExpression(p)))
        nm = ts.isComputedPropertyName(p.name) ? p.name.getText(sf) : ts.isIdentifier(p.name) || ts.isPrivateIdentifier(p.name) || ts.isStringLiteral(p.name) || ts.isNumericLiteral(p.name) ? p.name.text : undefined;
      else if (ts.isBinaryExpression(p) && p.operatorToken.kind === ts.SyntaxKind.EqualsToken && p.right.pos <= n.pos && n.end <= p.right.end) nm = p.left.getText(sf).replace(/\s+/g, "");
      if (nm && names[0] !== nm) names.unshift(nm);
    }
    return names.join(".") || "(top level)";
  }
  const units = [], unitOf = new Map(), roots = new Set(), ctorOf = new Map();  // ctorOf: a class -> what `new` runs  // a declaration node -> its units; the nodes units start at
  const link = (n, u) => { if (!unitOf.has(n)) unitOf.set(n, []); unitOf.get(n).push(u); };
  const unit = (n, sf, f, kind) => {
    const u = {file: rel(f), symbol: label(n, sf), line: lineOf(sf, n.getStart(sf)), end: lineOf(sf, n.getEnd()), kind, node: n, sf, dom: [], untyped: [], calls: new Set(), branches: []};
    units.push(u); roots.add(n); link(n, u); return u;
  };
  const peel = e => { while (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.EqualsToken) e = ts.isBinaryExpression(e) ? e.right : e.expression; return e; };
  const isTop = n => ts.isVariableDeclaration(n) && n.parent.parent && n.parent.parent.parent && ts.isSourceFile(n.parent.parent.parent);
  for (const f of own) {
    const sf = program.getSourceFile(f);
    (function find(n) {
      if (isFn(n)) {
        const u = unit(n, sf, f, ts.SyntaxKind[n.kind]);
        // the declaration that holds it, through parentheses, `as` and chained assignments (`const f = o.g = () => ...`)
        let c = n, p = n.parent;
        while (p && (ts.isParenthesizedExpression(p) || ts.isAsExpression(p) || ts.isBinaryExpression(p) && p.operatorToken.kind === ts.SyntaxKind.EqualsToken && p.right === c)) { c = p; p = p.parent; }
        if (p && (ts.isVariableDeclaration(p) || ts.isPropertyDeclaration(p) || ts.isPropertyAssignment(p)) && p.initializer === c) link(p, u);
        if (ts.isConstructorDeclaration(n)) ctorOf.set(n.parent, [u]);
        return;  // a function inside is part of this unit
      }
      // code that runs outside any function: a top-level variable's initializer and `export default`, at module load;
      // a class property's initializer, at construction (instance) or at class definition (static)
      if ((isTop(n) || ts.isPropertyDeclaration(n)) && n.initializer && !isFn(peel(n.initializer)) || ts.isExportAssignment(n)) unit(n, sf, f, ts.SyntaxKind[n.kind]);
      ts.forEachChild(n, find);
    })(sf);
  }
  for (const u of units) if (ts.isPropertyDeclaration(u.node) && !(ts.getCombinedModifierFlags(u.node) & ts.ModifierFlags.Static)) {
    const cls = u.node.parent, ctor = cls.members.find(m => ts.isConstructorDeclaration(m) && m.body);
    if (ctor) unitOf.get(ctor)[0].calls.add(u); else { if (!ctorOf.has(cls)) ctorOf.set(cls, []); ctorOf.get(cls).push(u); }  // `new C` runs them
  }
  // a constructor's parameter property is a field: reading it runs no code (its declaration sits in the constructor)
  const owner = d => { if (ts.isParameter(d)) return []; for (let p = d; p && !ts.isSourceFile(p); p = p.parent) if (unitOf.has(p)) return unitOf.get(p); return []; };
  // a call resolved to a member that a subclass overrides or a class implements (an abstract `Text.replace`, an
  // interface's `TextIterator.next`) may run each override: base member declaration -> the overriding declarations
  const overrides = new Map();
  for (const f of own) (function find(n) {
    if (ts.isClassLike(n)) {
      const t = checker.getTypeAtLocation(n), bases = [...(t.isClassOrInterface() ? checker.getBaseTypes(t) : [])];
      for (const h of n.heritageClauses || []) if (h.token === ts.SyntaxKind.ImplementsKeyword) for (const e of h.types) bases.push(checker.getTypeFromTypeNode(e));
      for (const m of n.members) {
        if (!m.name || ts.getCombinedModifierFlags(m) & ts.ModifierFlags.Static) continue;
        const sym = checker.getSymbolAtLocation(m.name);
        if (!sym) continue;
        for (const b of bases) { const bp = b.getProperty(sym.name); for (const d of (bp && bp.declarations) || []) if (d !== m) { if (!overrides.has(d)) overrides.set(d, []); overrides.get(d).push(m); } }
      }
    }
    ts.forEachChild(n, find);
  })(program.getSourceFile(f));
  // a top-level object whose functions are read by a computed key (`handlers[type]`): its declaration -> those units
  const tables = new Map();
  const topVar = e => { const sym = e && ts.isIdentifier(e) && checker.getSymbolAtLocation(e), d = sym && sym.declarations && sym.declarations[0]; return d && isTop(d) ? d : undefined; };
  for (const u of units) if (isFn(u.node)) {
    let c = u.node, p = c.parent;
    while (p && (ts.isParenthesizedExpression(p) || ts.isAsExpression(p))) { c = p; p = p.parent; }
    let table;
    if (p && ts.isPropertyAssignment(p) && p.initializer === c && ts.isObjectLiteralExpression(p.parent) && isTop(p.parent.parent) && p.parent.parent.initializer === p.parent) table = p.parent.parent;
    else if (p && ts.isBinaryExpression(p) && p.operatorToken.kind === ts.SyntaxKind.EqualsToken && p.right === c && (ts.isPropertyAccessExpression(p.left) || ts.isElementAccessExpression(p.left))) table = topVar(p.left.expression);
    if (table) { if (!tables.has(table)) tables.set(table, []); tables.get(table).push(u); }
  }
  const ownClass = t => { const sym = t && (t.getSymbol() || t.aliasSymbol), d = sym && sym.declarations && sym.declarations.find(x => ts.isClassLike(x)); return d && d.getSourceFile().fileName.startsWith(SRC + path.sep) ? d : undefined; };
  const dispatch = d => { const out = [], seen = new Set([d]), todo = [d]; while (todo.length) for (const m of overrides.get(todo.pop()) || []) if (!seen.has(m)) { seen.add(m); todo.push(m); out.push(...owner(m)); } return out; };
  const uid = u => `${u.file}:${u.line} ${u.symbol}`;
  const inType = (n, top) => { for (let p = n.parent; p && p !== top; p = p.parent) if (ts.isTypeNode(p) && !ts.isExpressionWithTypeArguments(p)) return true; return false; };
  const isDeclName = n => n.parent && n.parent.name === n && (ts.isDeclaration(n.parent) || ts.isPropertyAssignment(n.parent));
  const condOf = n => { // inside the condition of an if, a loop or ?:
    for (let c = n, p = n.parent; p; c = p, p = p.parent) {
      if ((ts.isIfStatement(p) || ts.isWhileStatement(p) || ts.isDoStatement(p)) && p.expression === c) return true;
      if (ts.isForStatement(p) && p.condition === c) return true;
      if (ts.isConditionalExpression(p) && p.condition === c) return true;
      if (!(ts.isParenthesizedExpression(p) || ts.isPrefixUnaryExpression(p) || ts.isBinaryExpression(p) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(p.operatorToken.kind))) return false;
    }
    return false;
  };
  const OPS = {[ts.SyntaxKind.AmpersandAmpersandToken]: "&&", [ts.SyntaxKind.BarBarToken]: "||", [ts.SyntaxKind.QuestionQuestionToken]: "??",
    [ts.SyntaxKind.AmpersandAmpersandEqualsToken]: "&&=", [ts.SyntaxKind.BarBarEqualsToken]: "||=", [ts.SyntaxKind.QuestionQuestionEqualsToken]: "??="};
  const LOOPS = {[ts.SyntaxKind.ForStatement]: "for", [ts.SyntaxKind.ForOfStatement]: "for-of", [ts.SyntaxKind.ForInStatement]: "for-in", [ts.SyntaxKind.WhileStatement]: "while", [ts.SyntaxKind.DoStatement]: "do"};
  for (const u of units) {
    const {sf} = u, seenDom = new Set();
    const add = (kind, n, extra) => u.branches.push({kind, line: lineOf(sf, n.getStart(sf)), ...extra});
    (function visit(n) {
      if (n !== u.node && roots.has(n)) {  // another unit; one written inside code outside functions (a top-level or class property's initializer) runs with it
        if (!isFn(u.node)) for (const t of unitOf.get(n) || []) if (t !== u && t.node === n) u.calls.add(t);
        return;
      }
      if (ts.isElementAccessExpression(n) && !ts.isStringLiteralLike(n.argumentExpression) && !ts.isNumericLiteral(n.argumentExpression)) {
        const tv = topVar(n.expression);
        for (const t of (tv && tables.get(tv)) || []) if (t !== u) u.calls.add(t);
      }
      if ((ts.isCallExpression(n) || ts.isNewExpression(n)) && n.arguments) for (const a of n.arguments) {
        // an instance of a class here passed where the parameter's type is an interface the class matches without
        // `implements` (a NodeBuilder given to RangeSet.spans): the interface's methods run the class's
        const at = checker.getTypeAtLocation(a), cls = ownClass(at), want = cls && checker.getContextualType(a);
        if (!want || ownClass(want) === cls || !(want.flags & ts.TypeFlags.Object) || !checker.isTypeAssignableTo(at, want)) continue;
        for (const prop of want.getProperties()) for (const m of cls.members) if (m.name && checker.getSymbolAtLocation(m.name) && checker.getSymbolAtLocation(m.name).name === prop.name) for (const t of owner(m)) if (t !== u) u.calls.add(t);
      }
      // `let {scrollTop} = dom` or `{scrollTop: t}`: the key reads the property of the destructured value
      const be = n.parent, bindKey = ts.isIdentifier(n) && be && ts.isBindingElement(be) && ts.isObjectBindingPattern(be.parent) && (be.propertyName ? be.propertyName === n : be.name === n);
      if (ts.isIdentifier(n) && (bindKey || !isDeclName(n)) && !inType(n, u.node)) {
        let sym = checker.getSymbolAtLocation(n);
        if (bindKey) sym = checker.getTypeAtLocation(be.parent).getProperty(n.text);
        if (sym && sym.flags & ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym);
        for (const d of (sym && sym.declarations) || []) {
          const df = d.getSourceFile().fileName;
          // the platform's clock: `Date.now()`, `new Date` (declared in lib.es5, outside lib.dom)
          const clock = n.text === "Date" && /lib\.es5\.d\.ts$/.test(df) && (ts.isNewExpression(n.parent) || ts.isPropertyAccessExpression(n.parent) && n.parent.expression === n);
          if (isDom(df) || clock) {
            const k = `${n.text}:${lineOf(sf, n.getStart(sf))}`;
            if (!seenDom.has(k)) { seenDom.add(k); u.dom.push({name: n.text, line: lineOf(sf, n.getStart(sf)), decl: `${path.basename(df)}:${lineOf(d.getSourceFile(), d.getStart())}`}); }
            break;
          }
          if (!df.startsWith(SRC + path.sep)) { for (const t of dispatch(d)) if (t !== u) u.calls.add(t); continue; }  // another package's member a class here overrides
          // a class's name runs its constructor only where it is constructed: `new C`, never `C.staticMember`
          const targets = ts.isClassLike(d) ? (ts.isNewExpression(n.parent) && n.parent.expression === n ? ctorOf.get(d) || [] : []) : [...owner(d), ...dispatch(d)];
          for (const t of targets) if (t !== u) u.calls.add(t);
        }
      }
      if ((ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n)) && !inType(n, u.node) && checker.getTypeAtLocation(n.expression).flags & ts.TypeFlags.Any)
        u.untyped.push({name: ts.isPropertyAccessExpression(n) ? n.name.text : n.argumentExpression.getText(sf), line: lineOf(sf, n.getStart(sf))});
      if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.SuperKeyword) {
        const base = checker.getTypeAtLocation(n.expression).getSymbol();
        for (const d of (base && base.declarations) || []) if (ts.isClassLike(d)) for (const t of ctorOf.get(d) || []) if (t !== u) u.calls.add(t);
      }
      if (ts.isIfStatement(n)) add("if", n, n.elseStatement ? {else: true} : undefined);
      else if (ts.isConditionalExpression(n)) add("?:", n);
      else if (ts.isBinaryExpression(n) && OPS[n.operatorToken.kind]) add(OPS[n.operatorToken.kind], n.operatorToken, n.operatorToken.kind <= ts.SyntaxKind.QuestionQuestionToken && condOf(n) ? {cond: true} : undefined);
      else if ((ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n) || ts.isCallExpression(n)) && n.questionDotToken) add("?.", n.questionDotToken);
      else if (ts.isCaseClause(n)) add("case", n);
      else if (ts.isDefaultClause(n)) add("default", n);
      else if (LOOPS[n.kind]) add(LOOPS[n.kind], n);
      else if (ts.isThrowStatement(n)) add("throw", n);
      else if (ts.isCatchClause(n)) add("catch", n);
      else if (ts.isParameter(n) && n.initializer) add("param-default", n);
      else if (ts.isReturnStatement(n)) {
        let f = n.parent; while (f && !isFn(f)) f = f.parent;
        const body = f && f.body, last = body && ts.isBlock(body) && body.statements[body.statements.length - 1];
        if (last !== n) add("return", n);
      }
      ts.forEachChild(n, visit);
    })(u.node);
    u.branches.sort((a, b) => a.line - b.line);
  }
  // reach to the DOM through calls (a fixpoint over the call graph)
  const reach = new Map(units.map(u => [u, u.dom.length > 0]));
  for (let changed = true; changed;) { changed = false; for (const u of units) if (!reach.get(u) && [...u.calls].some(t => reach.get(t))) { reach.set(u, true); changed = true; } }
  // the inventory rows that reach each unit
  const from = new Map(units.map(u => [u, new Set()])), held = new Map(units.map(u => [u, new Set()]));
  const HOLDS_NONE = new Set(["class", "interface", "type", "enum", "config field"]);
  for (const r of rows) {
    if (HOLDS_NONE.has(r.kind)) continue;
    const at = declAt(r.file, r.line, itemName(r.item));
    if (!at) continue;
    // the row's declaration, its overloads (`Facet.from`'s signatures precede the body), and what overrides or
    // implements it (an interface's `TextIterator.next` runs `LineCursor.next`)
    const sym = at[2].name && checker.getSymbolAtLocation(at[2].name), decls = new Set([at[2], ...((sym && sym.declarations) || [])]);
    const start = [...new Set([...units.filter(u => [...decls].some(d => u.sf === d.getSourceFile() && d.pos <= u.node.pos && u.node.end <= d.end)), ...[...decls].flatMap(dispatch)])];
    for (const u of start) held.get(u).add(r.id);
    const seen = new Set(start), todo = [...start];
    while (todo.length) { const u = todo.pop(); from.get(u).add(r.id); for (const t of u.calls) if (!seen.has(t)) { seen.add(t); todo.push(t); } }
  }
  const out = units.map(u => JSON.stringify({file: u.file, symbol: u.symbol, line: u.line, end: u.end, kind: u.kind, dom: u.dom, untyped: u.untyped,
    calls: [...u.calls].filter(t => isFn(t.node)).map(uid).sort(), values: [...u.calls].filter(t => !isFn(t.node)).map(uid).sort(), dom_reach: reach.get(u), dom_via: [...u.calls].filter(t => reach.get(t)).map(uid).sort(),
    reached_from: [...from.get(u)].sort(), held_by: [...held.get(u)].sort(), branches: u.branches}));
  fs.writeFileSync(args.functions[0], out.join("\n") + "\n");
  if (args.untyped) {  // every member read through a receiver typed any, in every package of mirrors/cm6/*/src
    const rows = [];
    for (const f of files) {
      if (f.endsWith(".d.ts")) continue;
      const sf = program.getSourceFile(f);
      (function visit(n) {
        if ((ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n)) && !inType(n, sf) && checker.getTypeAtLocation(n.expression).flags & ts.TypeFlags.Any)
          rows.push(JSON.stringify({file: rel(f), line: lineOf(sf, n.getStart(sf)), name: ts.isPropertyAccessExpression(n) ? n.name.text : n.argumentExpression.getText(sf), receiver: n.expression.getText(sf).slice(0, 60), in: enclosing(sf, n.getStart(sf))}));
        ts.forEachChild(n, visit);
      })(sf);
    }
    fs.writeFileSync(args.untyped[0], rows.join("\n") + "\n");
    process.stderr.write(`untyped: ${rows.length} member reads through any in ${files.filter(f => !f.endsWith(".d.ts")).length} files\n`);
  }
  const n = units.length, direct = units.filter(u => u.dom.length).length, trans = units.filter(u => reach.get(u)).length;
  process.stderr.write(`functions: ${n} units in ${own.length} files, ${direct} with a direct DOM read, ${trans} reaching one, ${units.reduce((a, u) => a + u.branches.length, 0)} skeleton entries, ${units.filter(u => !from.get(u).size).length} reached from no row\n`);
}
