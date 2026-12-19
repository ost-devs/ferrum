// Probe of the decoration chunk's (a) run: the values of decoration.ts's constructors, sides, mapping modes,
// equality, range checks, Decoration.set and addRange, run in Node (no DOM is read by these units).
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/decoration/probe-decoration.ts
import {Decoration, WidgetType} from "@codemirror/view"
import {MapMode, ChangeSet, RangeSet} from "@codemirror/state"
import {addRange, PointDecoration, MarkDecoration} from "../../../../../../.harness/view/cm6/view/src/decoration"
import {capture} from "@harness/lib"

const out: Record<string, any> = {}
const sides = (d: any) => ({startSide: d.startSide, endSide: d.endSide, point: d.point, mapMode: d.mapMode, block: d.block,
  isReplace: d.isReplace, type: d instanceof PointDecoration ? d.type : undefined, heightRelevant: d.heightRelevant,
  hasHeight: d.hasHeight(), widget: d.widget ? d.widget.constructor.name : d.widget})
const cap = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }

class W extends WidgetType { constructor(readonly n: number, readonly h = -1, readonly lb = 0) { super() }
  toDOM(): any { return null } eq(o: W) { return o.n == this.n }
  get estimatedHeight() { return this.h } get lineBreaks() { return this.lb } }
class V extends WidgetType { toDOM(): any { return null } }
out.mapModes = {Simple: MapMode.Simple, TrackDel: MapMode.TrackDel, TrackBefore: MapMode.TrackBefore, TrackAfter: MapMode.TrackAfter}

// marks
for (const [k, spec] of Object.entries<any>({
  plain: {}, inclusive: {inclusive: true}, incStart: {inclusiveStart: true}, incEnd: {inclusiveEnd: true},
  incTrueStartFalse: {inclusive: true, inclusiveStart: false}, incFalseEndTrue: {inclusive: false, inclusiveEnd: true},
  incStartNull: {inclusive: true, inclusiveStart: null}, incUndef: {inclusive: undefined},
  lint: {class: "cm-lintRange", inclusiveEnd: true}, isolate: {class: "cm-iso", inclusive: true, attributes: {dir: "rtl"}},
})) { const d: any = Decoration.mark(spec); out["mark." + k] = {...sides(d), tagName: d.tagName, attrs: {...d.attrs}} }
// mark attrs
{
  const attrs = {title: "t", class: "a"}
  const d1: any = Decoration.mark({class: "c", attributes: attrs})
  const d2: any = Decoration.mark({attributes: attrs})
  const d3: any = Decoration.mark({})
  const d4: any = Decoration.mark({class: ""})
  const d5: any = Decoration.mark({class: "x", attributes: {style: "color: red", class: "y"}})
  out.markAttrs = {classAndAttrs: d1.attrs, classAndAttrsKeys: Object.keys(d1.attrs), sharesSpecAttrs: d2.attrs === attrs,
    combinedIsSpec: d1.attrs === attrs, specAttrsAfter: attrs, emptyIsShared: d3.attrs === (Decoration.mark({}) as any).attrs,
    emptyProto: Object.getPrototypeOf(d3.attrs), emptyClass: d4.attrs === d3.attrs, styleClass: d5.attrs, tag: (Decoration.mark({tagName: "ins"}) as any).tagName,
    tagEmpty: (Decoration.mark({tagName: ""}) as any).tagName, specKept: d1.spec === d1.spec && (Decoration.mark(attrs as any) as any).spec === attrs}
  attrs.title = "changed"
  out.markAttrs.afterMutation = d2.attrs
}
// widgets
for (const [k, spec] of Object.entries<any>({
  s0: {widget: new V}, s1: {widget: new V, side: 1}, sm1: {widget: new V, side: -1}, s10000: {widget: new V, side: 10000},
  s20000: {widget: new V, side: 20000}, sm20000: {widget: new V, side: -20000}, sHalf: {widget: new V, side: 0.5}, sMinusHalf: {widget: new V, side: -0.5},
  sNaN: {widget: new V, side: NaN}, blk0: {widget: new V, block: true}, blk1: {widget: new V, block: true, side: 1},
  blkm1: {widget: new V, block: true, side: -1}, blkIO1: {widget: new V, block: true, side: 1, inlineOrder: true},
  blkIOm1: {widget: new V, block: true, side: -1, inlineOrder: true}, inlIO: {widget: new V, side: 1, inlineOrder: true},
  noWidget: {}, blockTruthy: {widget: new V, block: 1},
  h4: {widget: new W(1, 4)}, h5: {widget: new W(1, 5)}, lb1: {widget: new W(1, -1, 1)}, hm1: {widget: new W(1, -1)}, h0: {widget: new W(1, 0)},
})) out["widget." + k] = sides(Decoration.widget(spec))
// replaces
for (const [k, spec] of Object.entries<any>({
  plain: {}, inclusive: {inclusive: true}, incStart: {inclusiveStart: true}, incEnd: {inclusiveEnd: true},
  block: {block: true}, blockNonInc: {block: true, inclusive: false}, blockIncStartFalse: {block: true, inclusiveStart: false},
  blockIncEndFalse: {block: true, inclusiveEnd: false}, gap: {isBlockGap: true}, gapInclusive: {isBlockGap: true, inclusive: true, block: true},
  widget: {widget: new V}, widgetH: {widget: new W(1, 10)}, widgetLb: {widget: new W(1, -1, 2)},
})) out["replace." + k] = sides(Decoration.replace(spec))
out.line = sides(Decoration.line({class: "x"}))

// range checks
const vw = new V
const rc: Record<string, any> = {}
rc["mark 1-1"] = cap(() => Decoration.mark({}).range(1, 1))
rc["mark 2-1"] = cap(() => Decoration.mark({}).range(2, 1))
rc["mark 1"] = cap(() => Decoration.mark({}).range(1))
rc["mark 1-2"] = cap(() => { const r = Decoration.mark({}).range(1, 2); return [r.from, r.to] })
rc["line 3-4"] = cap(() => Decoration.line({}).range(3, 4))
rc["line 4-3"] = cap(() => Decoration.line({}).range(4, 3))
rc["line 3"] = cap(() => { const r = Decoration.line({}).range(3); return [r.from, r.to] })
rc["widget 1-2"] = cap(() => Decoration.widget({widget: vw}).range(1, 2))
rc["widget 2-1"] = cap(() => Decoration.widget({widget: vw}).range(2, 1))
rc["widget 1"] = cap(() => { const r = Decoration.widget({widget: vw}).range(1); return [r.from, r.to] })
rc["replace 2-1"] = cap(() => Decoration.replace({}).range(2, 1))
rc["replace 1-1"] = cap(() => Decoration.replace({}).range(1, 1))
rc["replace inclusive 1-1"] = cap(() => { const r = Decoration.replace({inclusive: true}).range(1, 1); return [r.from, r.to] })
rc["replace incStart 1-1"] = cap(() => { const r = Decoration.replace({inclusiveStart: true}).range(1, 1); return [r.from, r.to] })
rc["replace incEnd 1-1"] = cap(() => { const r = Decoration.replace({inclusiveEnd: true}).range(1, 1); return [r.from, r.to] })
rc["replace block 1-1"] = cap(() => { const r = Decoration.replace({block: true}).range(1, 1); return [r.from, r.to] })
rc["replace block noninc 1-1"] = cap(() => Decoration.replace({block: true, inclusive: false}).range(1, 1))
rc["replace gap 1-1"] = cap(() => { const r = Decoration.replace({isBlockGap: true}).range(1, 1); return [r.from, r.to] })
rc["replace 1-3"] = cap(() => { const r = Decoration.replace({}).range(1, 3); return [r.from, r.to] })
rc["mark NaN"] = cap(() => { const r = Decoration.mark({}).range(NaN, 2); return [r.from, r.to] })
out.rangeChecks = rc

// equality
const mk = (s: any) => Decoration.mark(s)
const eq: Record<string, any> = {}
eq["mark same class"] = mk({class: "a"}).eq(mk({class: "a"}))
eq["mark diff class"] = mk({class: "a"}).eq(mk({class: "b"}))
eq["mark diff inclusive"] = mk({class: "a", inclusive: true}).eq(mk({class: "a"}))
eq["mark diff tag"] = mk({class: "a", tagName: "ins"}).eq(mk({class: "a"}))
eq["mark class vs attributes class"] = mk({class: "a"}).eq(mk({attributes: {class: "a"}}))
eq["mark diff extra spec"] = mk({class: "a", diagnostics: [1]}).eq(mk({class: "a", diagnostics: [2]}))
eq["mark diff bidiIsolate"] = mk({class: "a", bidiIsolate: 0}).eq(mk({class: "a", bidiIsolate: 1}))
eq["mark attr order"] = mk({attributes: {a: "1", b: "2"}}).eq(mk({attributes: {b: "2", a: "1"}}))
eq["mark vs line"] = mk({class: "a"}).eq(Decoration.line({class: "a"}))
eq["line same"] = Decoration.line({class: "a"}).eq(Decoration.line({class: "a"}))
eq["line class undefined vs null"] = Decoration.line({}).eq(Decoration.line({class: null as any}))
eq["line class empty vs undefined"] = Decoration.line({class: ""}).eq(Decoration.line({}))
eq["line attrs null vs empty"] = Decoration.line({attributes: {}}).eq(Decoration.line({}))
eq["line class vs attributes.class"] = Decoration.line({class: "a"}).eq(Decoration.line({attributes: {class: "a"}}))
eq["line vs mark"] = Decoration.line({class: "a"}).eq(mk({class: "a"}))
const w1 = new W(1), w1b = new W(1), w2 = new W(2), v1 = new V, v2 = new V
eq["widget same object"] = Decoration.widget({widget: v1}).eq(Decoration.widget({widget: v1}))
eq["widget default eq diff objects"] = Decoration.widget({widget: v1}).eq(Decoration.widget({widget: v2}))
eq["widget W eq"] = Decoration.widget({widget: w1}).eq(Decoration.widget({widget: w1b}))
eq["widget W neq"] = Decoration.widget({widget: w1}).eq(Decoration.widget({widget: w2}))
eq["widget diff side"] = Decoration.widget({widget: w1}).eq(Decoration.widget({widget: w1, side: 1}))
eq["widget diff block"] = Decoration.widget({widget: w1}).eq(Decoration.widget({widget: w1, block: true}))
eq["widget null both"] = Decoration.widget({} as any).eq(Decoration.widget({} as any))
eq["widget null vs widget"] = Decoration.widget({} as any).eq(Decoration.widget({widget: w1}))
eq["replace both no widget"] = Decoration.replace({}).eq(Decoration.replace({}))
eq["replace diff inclusive"] = Decoration.replace({}).eq(Decoration.replace({inclusive: true}))
eq["replace widget W eq"] = Decoration.replace({widget: w1}).eq(Decoration.replace({widget: w1b}))
eq["W vs V different class"] = (w1 as any).compare(v1)
eq["W compare self"] = (w1 as any).compare(w1)
eq["V compare self"] = (v1 as any).compare(v1)
eq["V compare other V"] = (v1 as any).compare(v2)
class W2 extends W {}
eq["W vs subclass W2 same n"] = (w1 as any).compare(new W2(1))
out.eq = eq

// WidgetType defaults
out.widgetDefaults = {eq: v1.eq(v2), updateDOM: v1.updateDOM(null as any, null as any, v2), estimatedHeight: v1.estimatedHeight,
  lineBreaks: v1.lineBreaks, coordsAt: v1.coordsAt(null as any, 0, 0), isHidden: (v1 as any).isHidden, editable: (v1 as any).editable,
  destroy: v1.destroy(null as any), ignoreEvent: v1.ignoreEvent(null as any)}

// Decoration.set
const m = mk({class: "a"}), wd = Decoration.widget({widget: v1}), wdA = Decoration.widget({widget: v1, side: 1})
const list = (s: any) => { const r: any[] = []; for (let c = s.iter(); c.value; c.next()) r.push([c.from, c.to, c.value.startSide]); return r }
out.set = {
  sorted: cap(() => list(Decoration.set([m.range(0, 2), wd.range(1), m.range(1, 3)]))),
  unsorted: cap(() => list(Decoration.set([m.range(1, 3), wd.range(1)]))),
  unsortedSorted: cap(() => list(Decoration.set([m.range(1, 3), wd.range(1), wdA.range(0)], true))),
  sameStartSide: cap(() => list(Decoration.set([m.range(1, 3), m.range(1, 2)]))),
  single: cap(() => list(Decoration.set(m.range(0, 1)))),
  empty: cap(() => Decoration.set([]) === Decoration.none),
  noneIsEmpty: Decoration.none === RangeSet.empty, noneSize: Decoration.none.size,
  stable: cap(() => { const a = mk({class: "x"}), b = mk({class: "y"}); const s = Decoration.set([b.range(2, 3), a.range(1, 2), b.range(1, 2)], true)
    const r: any[] = []; for (let c = s.iter(); c.value; c.next()) r.push([c.from, c.to, c.value.spec.class]); return r }),
  overlap: cap(() => { const s = Decoration.set([m.range(0, 5), m.range(1, 2)]); return {size: s.size, layers: (s as any).nextLayer !== RangeSet.empty} }),
}

// mapping of marks and widgets through insertions at their edges (the effect of the sides)
const doc = 10
const ins = (pos: number) => ChangeSet.of({from: pos, insert: "X"}, doc)
const mp = (d: any, from: number, to: number, at: number) => { const s = Decoration.set([d.range(from, to)]).map(ins(at)); const r: any[] = []; for (let c = s.iter(); c.value; c.next()) r.push([c.from, c.to]); return r }
out.mapping = {
  markNonIncAtStart: mp(mk({}), 2, 5, 2), markNonIncAtEnd: mp(mk({}), 2, 5, 5),
  markIncAtStart: mp(mk({inclusive: true}), 2, 5, 2), markIncAtEnd: mp(mk({inclusive: true}), 2, 5, 5),
  widgetSide0At: mp(Decoration.widget({widget: v1}), 3, 3, 3), widgetSide1At: mp(Decoration.widget({widget: v1, side: 1}), 3, 3, 3),
  replaceNonIncAtStart: mp(Decoration.replace({}), 2, 5, 2), replaceNonIncAtEnd: mp(Decoration.replace({}), 2, 5, 5),
  replaceIncAtStart: mp(Decoration.replace({inclusive: true}), 2, 5, 2), replaceIncAtEnd: mp(Decoration.replace({inclusive: true}), 2, 5, 5),
  lineAt: mp(Decoration.line({}), 3, 3, 3),
  blockBeforeAt: mp(Decoration.widget({widget: v1, block: true}), 3, 3, 3), blockAfterAt: mp(Decoration.widget({widget: v1, block: true, side: 1}), 3, 3, 3),
  // deletions, with marks at 0-1 and 8-9 in the same chunk so that no deletion covers the whole chunk (a chunk a
  // deletion covers is dropped whole by state's RangeSet.map, touchesRange "cover", whatever the sides)
  del: Object.fromEntries(Object.entries<[any, number, number]>({
    widgetSide0: [Decoration.widget({widget: v1}), 3, 3], widgetSide1: [Decoration.widget({widget: v1, side: 1}), 3, 3],
    blockBefore: [Decoration.widget({widget: v1, block: true}), 3, 3], blockAfter: [Decoration.widget({widget: v1, block: true, side: 1}), 3, 3],
    line: [Decoration.line({}), 3, 3], replaceNonInc: [Decoration.replace({}), 3, 5], replaceInc: [Decoration.replace({inclusive: true}), 3, 5],
    replaceBlock: [Decoration.replace({block: true}), 3, 5], markInc: [mk({inclusive: true}), 3, 5],
  }).map(([k, [d, f, t]]) => {
    const res: any = {}
    for (const [name, from, to] of [["before", 2, 3], ["after", 3, 4], ["around", 2, 6], ["inside", 3, 5]] as [string, number, number][]) {
      const edge = mk({class: "edge"})
      const s = Decoration.set([edge.range(0, 1), d.range(f, t), edge.range(8, 9)], true).map(ChangeSet.of({from, to}, doc))
      const r: any[] = []; for (let c = s.iter(); c.value; c.next()) if (c.value !== edge) r.push([c.from, c.to])
      res[name] = r
    }
    return [k, res]
  })),
}

// addRange
const ar = (calls: [number, number, number?][]) => { const r: number[] = []; for (const [f, t, mg] of calls) addRange(f, t, r, mg); return r }
out.addRange = {
  first: ar([[3, 5]]), disjoint: ar([[1, 2], [4, 6]]), touching: ar([[1, 2], [2, 6]]), overlap: ar([[1, 5], [3, 4]]),
  overlapLonger: ar([[1, 5], [3, 8]]), margin5Within: ar([[1, 2, 5], [7, 9, 5]]), margin5Outside: ar([[1, 2, 5], [8, 9, 5]]),
  earlierFrom: ar([[5, 8], [1, 3]]), earlierFromOverlap: ar([[5, 8], [1, 6]]), point: ar([[3, 3], [3, 3]]),
}
console.log(JSON.stringify(out, null, 1))
