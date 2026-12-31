# Decisions: foundation

Decisions that reach beyond one crate: the foundational decisions D1–D10 (`docs/foundation/ferrum-foundation.md` §6), the rules for code and names (`.claude/rules/`). Each entry holds the question, the decision, the reasons, the alternatives that lost, the confidence and what would reopen it; the binding text itself is where the entry says (`docs/decisions/README.md`). Oldest first; a decision that replaces an earlier one says so, and the earlier entry stays.

## 2026-11-08 · parity is stated against a published cm6 release (Q4)

*decided by consultant; recorded in commit `b9f1dbe`.*

Question (Q4, docs/parity/ferrum-state/questions.md): once a crate conforms
at one cm6 pin and cm6 keeps changing, what is the reference, when does it
move, and how is a verdict dated so that "1:1 parity" stays true?

Decision: the reference is a published npm release, never an unreleased
commit of main. Core packages are pinned at release tags; specifications and
verdicts name @codemirror/<package>@<version>. A crate's pins are fixed from
its S0 to its verdict. At each crate's S0 the package and the core packages
it reads are moved to their latest release, and every crate already
conforming whose package moved gets a release delta (CHANGELOG plus source
diff between tags, each change classified by the consultant, touched rows,
tests and code redone, gates rerun, verdict restated). Text in
docs/workflow/README.md §1, specification.md S0, conformance.md §1.

Reasons:
- Whom parity serves: applications run npm releases and a cm6 developer
  knows release behavior. main can carry unreleased API: on 2026-11-08 the
  view pin (7b7882d) was 7 commits past tag 6.43.15 (da63d53), among them
  "Move from scrollMargins to coveredMargins". state, language and commands
  pins equal their tags 6.7.6, 6.13.1, 6.11.1 (git ls-remote).
- Cadence: cm6 releases often (view 41, state 10, language 6, commands 6
  releases from 2025-11 to 2026-10, mostly bug fixes). Small deltas at each
  crate boundary cost less than one late re-sync, and the crate above needs
  what its npm ranges ask for (view 6.43.15 requires state ^6.7.0).
- Fixing pins inside a crate's stages avoids specifying a moving target.

Alternatives and why they lost:
- Follow main: specifies API no release has; parity with nothing a user runs.
- Freeze the whole foundation, re-sync once at the end: by then view is
  dozens of releases behind, and the late delta is large and mixes crates.
- Re-sync at every release: interrupts stages for mostly irrelevant fixes.
- Leave it until the first verdict: the view pin already holds unreleased
  API; deciding later lets the specification of state read wrong consumer
  values.

Confidence: high on published releases; medium-high on the cadence. Reopen
if a release delta costs more than a stage step (tokens per step in
docs/progress/), or if cm6 stops tagging releases.

## 2026-11-09 · D10, nothing in the foundation is deferred (Q1)

*decided by consultant, confirmed by maintainer; recorded in commit `2b6f964`.*

Question (Q1; ferrum-foundation.md §6 D10): which cm6 features may the
foundation leave out until the first surface is rebuilt (tooltips, panels,
dialogs, StreamLanguage were the examples)?

Decision: nothing is deferred. Each foundation crate covers every item of its
cm6 package; an item is left out only by its own disposition (DROP and the
other dispositions of specification.md §3), with an item-specific reason, and
is listed in every verdict. D10's entry in ferrum-foundation.md §6 now states
this and points to specification.md §3, which holds the rule.

Reasons:
- The premise is gone: ferrum-foundation.md §5 starts nothing outside the four
  crates before they are complete and stable, so there is no period "before
  the first surface" in which a deferral would buy anything.
- A deferral in bulk is what the maintainer's intent rules out: each crate
  ends with real 1:1 parity, and skipping a cm6 item is never silent. On the
  earlier attempt, deferred items were approved one by one and then left out
  of the verdict (docs/workflow/learnings.md W10).
- What can legitimately stay out (exists only because of the DOM, CSS, the
  browser) is already decided per item, with evidence, by the dispositions.

Alternatives and why they lost:
- Keep D10 for items no foundation crate and no first surface needs: there is
  no first surface before the foundation is complete; the per-item DROP
  already covers what is truly not needed.
- Reformulate D10 for a later point (first surface): that belongs to the
  scope of the surfaces, decided when the scope reaches them.

Confidence: high. Reopen if the maintainer changes the scope of
ferrum-foundation.md §5 (for example a surface started before the foundation
is complete).

First iteration of a foundational decision: explained to the maintainer and
confirmed in a consultant session, 2026-11-09.

## 2026-11-09 · names and their annotations; one file for code decisions (Q2)

*decided by consultant; recorded in commit `2595de0`.*

Questions:
- Q2 (docs/parity/ferrum-state/questions.md): does a naming entry count as
  the decision that .claude/rules/rust-crates.md Architecture 6 requires for
  a public item cm6 does not export (is_empty beside len), and how is an item
  whose Rust name departs from cm6 annotated?
- Raised by the maintainer, 2026-11-09: is one file for decisions effective,
  and is "naming decisions" a clear concept? Where do decisions that touch
  one crate only live?

Decisions:
1. A naming entry is a decision. An item it adds carries
   `/// ferrum-only: <reason>, see N<n>`. An item whose Rust name is not the
   mechanical conversion of its cm6 name carries the new qualifier
   `/// name: see N<n>` beside its mapping line. It is not a
   `cm6 deviation`: behavior and API shape are unchanged. Conformance G1 now
   checks that every such item carries the qualifier.
2. The naming registry moves into .claude/rules/decisions.md as its section
   "Names" (N1-N3 unchanged), stated as what it is: how a cm6 name becomes a
   Rust name where the mechanical conversion does not settle it.
   rust-naming-decisions.md is deleted; every reference is repointed.
3. Where decisions live, made explicit in docs/workflow/README.md §3: one
   item -> its specification row (annotations cite its inventory id); one
   crate's design -> its implementation-plan.md; several crates ->
   decisions.md "Cross-cutting decisions". A design choice that changes
   observable behavior or public API is a deviation and goes to the row or
   to decisions.md, where annotations can cite it.
4. rust-crates.md Code 8 no longer asks for "options" with a question and
   names what stays the implementer's: a private choice that changes
   nothing observable, shown by the tests. Its Names rule no longer asks the
   asking agent to add the registry entry itself.
5. Q3 restated in the shape of CLAUDE.md "Raising a question" (I raised it
   in the 2026-11-07 test; restating it is not deciding it).

Reasons:
- A silent rename is the hidden kind of error: without a qualifier, a name
  that departs from cm6 cannot be told from a mistake by G1. The qualifier
  makes each departure point at the entry that allows it.
- Both files loaded for exactly the same paths (crates/**, Cargo.toml), for
  exactly the same readers; two files bought nothing but a second place to
  look and an unclear concept. Locality already exists one level down:
  item rows and per-crate design. A decision that applies to one crate only
  is design (implementation-plan.md) unless it is an observable deviation,
  which needs a citeable id.
- Splitting decisions.md per crate now would save a few lines of context per
  agent; reconsider when it grows past what one read costs.

Alternatives and why they lost:
- Renamed items carry only the mapping line: departures become invisible.
- Renamed items carry `cm6 deviation`: conflates a decided naming convention
  with a behavior difference, and G6 would treat N1 as a deviation.
- Each addition gets its own decision outside the registry: repeats one
  category decision per occurrence (W12: obvious additions came as ~30
  separate approvals).
- Keep two files: no reader benefits.

Confidence: high on the qualifier; medium-high on the merge. Reopen if G1
cannot compute the mechanical conversion reliably, or if decisions.md grows
large enough that per-crate scoping saves real context.

## 2026-11-09 · names keep their own file; every mention states the concept

*decided by consultant; recorded in commit `45f4110`.*

Question (the maintainer, 2026-11-09, clarifying the review): the problem was
not the naming file but the mentions that said only "a name" without the
concept. Is a separate naming file better, and is "one place per decision"
being read as "every decision in one place"?

Decision: undo the merge of 2595de0. .claude/rules/rust-naming-decisions.md
is restored, now opening with what it decides: how cm6 names become Rust
names where the mechanical conversion of rust-crates.md Architecture 4 does
not settle it. Every mention (README §3, the consultant definition, the map
skill, CLAUDE.md, the specification inputs) states that concept instead of
"a name". README §3 now says decisions are placed by who acts on them: a
decision that only some crates act on goes in a rule scoped to their paths.
Unchanged from 2595de0: the `/// name: see N<n>` qualifier and its G1 check
(Q2), and the per-item, per-crate places.

Premise that changed: I read the question as being about the file and
merged on the argument that both files load for the same readers. That
argument holds for loading, but not for what the maintainer's principle
asks: one place per decision, chosen by its use, not one place for all.
The naming file will grow (Q3 alone covers every cm6 static member, and
ferrum-view repeats the category at scale) and stays a single concept that
an agent or a person finds without reading cross-cutting decisions; and
when cross-cutting decisions are later scoped per crate, names (used by
every crate) would have to be split out again.

Alternatives and why they lost:
- Keep the merge: one fewer file, but a mixed file against the principle,
  to be split again later.
- Split decisions.md per crate now: only D9 exists; scope when entries for
  a subset of crates appear (rule added to README §3).

Confidence: high. Reopen if the naming file stays at a few entries after
ferrum-view's design, where the merge would cost nothing.

## 2026-11-09 · the naming entries N1-N5, re-derived from cm6 and clippy facts

*decided by consultant; recorded in commit `7aae14b`.*

Question (the maintainer, 2026-11-09): are the entries already in the naming
file well decided? N1-N3 came in with 47e3df4, which carries no Decided-by
trailer, and traced back to the earlier attempt: decisions without an owner
(docs/workflow/README.md §3), so re-derived here from facts.

Facts (cm6-researcher, mirrors at state 651084c, view 7b7882d; rust-researcher,
rustc 1.99.1 / clippy 0.1.99, probes under .scratch/rust-researcher/):
- public `length`: Text, Line, BlockInfo measure the value itself;
  ChangeDesc.length is the document length before the change, beside
  newLength, and ChangeDesc.empty means "no changes" even when length > 0
  (change.ts:51; relied on at rangeset.ts:384). SelectionRange.empty means
  anchor == head.
- public `toString`: only Text (whole document); ChangeDesc.toString is
  @internal but tests compare it with literals (test-change.ts:184).
- public `eq`: Text.eq(other) content equality; SelectionRange.eq and
  EditorSelection.eq take includeAssoc = false; RangeValue, WidgetType,
  GutterMarker, LayerMarker, Decoration have overridable eq with identity or
  false defaults; RangeSet.eq is static with four parameters.
- clippy: len_without_is_empty (style, warn) fires only for a method named
  `len`, checks only is_empty's signature; inherent_to_string (warn) and
  inherent_to_string_shadow_display (deny); should_implement_trait (warn)
  fires for eq(&self, &Self); PartialEq::eq cannot take a third parameter
  (E0050); an inherent eq(&self, &Self, bool) shadows PartialEq::eq in method
  calls.

Decisions:
- N1 narrowed: len() + is_empty() only for a `length` that measures the
  value itself. ChangeDesc.length keeps length() beside new_length().
  Before, N1 applied to every `length`: on ChangeDesc it would have made
  len() read as a count of changes and added an is_empty() that contradicts
  cm6's `empty`. That was a hidden-error case.
- N2 kept (Display), with its real reason: ported tests compare toString()
  with literals; clippy makes the inherent form a warning or an error.
- N3 narrowed to a non-overridable one-parameter eq.
- N4 new: boolean getter `empty` -> is_empty() with cm6's meaning.
- N5 new: eq(other, includeAssoc) -> PartialEq for the default plus
  eq_including_assoc(&other); PartialEq compares exactly what cm6 compares.
- Each entry now lists the members it covers today, and the file says a
  member outside every category follows the mechanical conversion or is a
  question.
- Raised: Q5 (ported tests use @internal members: ChangeDesc.toString, view's
  __test HeightMap) and Q6 (overridable eq protocols), both blocking the S5
  design of ferrum-state.

Alternatives and why they lost:
- N1 as before (every length -> len): the ChangeDesc clash.
- N1 for nothing (keep length() everywhere): fails Rust idiom for Text and
  Line, where len() is what a Rust reader looks for; no clash there.
- N5 as an inherent eq(&self, &Self, bool): closest to cm6's call shape, but
  `a.eq(&b)` stops compiling on a type that implements PartialEq, which a
  Rust reader does not expect. N5 as eq_with(&other, bool): keeps a runtime
  flag, but cm6's callers pass literals; a boolean parameter reads worse.
- N3 for every eq: PartialEq with a `false` default makes a value unequal to
  itself, and trait objects cannot do cm6's constructor check: Q6.

Confidence: high on N1-N4; medium on the name eq_including_assoc. Reopen if
ferrum-view callers of includeAssoc pass a runtime flag often, or if another
public `length` or `empty` turns up whose meaning the categories misread.

## 2026-11-09 · naming entries grow from the inventory at S5, not ahead of it

*decided by consultant; recorded in commit `fdf6f67`.*

Question (the maintainer, 2026-11-09): can the naming file be extended now
with little work, or is it a good starting point extended on demand?

Decision: neither speculative extension now nor "on demand" left to chance.
S3 writes names.md, a fact list of every inventory row whose name the
mechanical conversion may not settle (static members, std trait method
names from clippy's should_implement_trait table, std conventions such as
len, iter, from, to_string, serialization, and the members existing entries
claim). At S5 the consultant decides an entry for every case no entry
settles, before writing the crate's design. specification.md §4, §7, §9.

Reasons:
- A grep of @codemirror/state shows many candidate cases (next on
  TextIterator and RangeCursor, which clippy's should_implement_trait flags;
  iter/iterRange/iterLines returning cursors, not Rust iterators; static
  of/from/compare/iter; toJSON/fromJSON; RangeSetBuilder.add). Most are
  coupled to the design (does Text.iter return a Rust Iterator? is
  serialization serde?) and to Q3 (the form of static members).
- Deciding categories without the full member list is how N1 went wrong
  (7aae14b): the inventory is that list, available at S0.
- On demand alone would surface cases only when an implementer stops on
  one, mid-module, after the design is written.

Alternatives and why they lost:
- Extend now from a reading: decides design-coupled names before the design
  and without the complete member list.
- On demand only: late, scattered decisions; the S5 design would be written
  with names still open.

Confidence: high. Reopen if names.md proves too coarse (many rows that the
mechanical conversion settles anyway) or misses cases implementers hit.

## 2026-11-13 · D11–D15: quirks are reproduced, untyped input is excluded by type, the error contract, Rust forms of JavaScript shapes, `@internal` members for tests

*Decided by the consultant at S5 of `ferrum-state` (D11, D12, D13, D14, D15; with Q5, Q47 and the general part of Q9, Q12, Q29, Q38, Q57 of `docs/parity/ferrum-state/questions.md`). Binding text: `.claude/rules/decisions.md`.*

**Question.** The 52 questions of `ferrum-state` are mostly four questions asked many times: does Ferrum reproduce a cm6 result that looks like a mistake; what happens to input only an untyped language can pass; what does a Rust caller see where cm6 throws; and how does a ported test reach what cm6 marks internal. `ferrum-view` will ask each of them several times more, so they are decided once.

**What I verified.** The cm6 code behind a sample of the questions (`state.ts:96-125`, `rangeset.ts:300-330`, `change.ts:125-155`, `selection.ts`, `charcategory.ts`, `find-cluster-break/src/index.js`); the 74 rows of `raw/throws.jsonl` (27 explicit throws, each marked checkable in advance except five that concern how extensions are defined; 47 engine `TypeError`s); with rustc and clippy 1.97, the names and forms the entries rely on. The facts recorded by fixtures I took as runs of cm6.

**D11, quirks.** Reproduce, with three classes of exception. Reasons: the goal is parity of what cm6 does; a differential oracle on fresh inputs meets every quirk that typed input reaches (chunk-dependent mapping, tie order), and each exception costs a filter in it; nobody found a stated intent for any of these results, so "bug" would be my invention; upstream fixes arrive through release deltas. The exceptions are what cannot be reproduced or asserted: a call that never returns, results that need object identity or mutation after hand-over, and arithmetic on `NaN`. *Lost:* fixing what looks wrong (each fix is an unrecorded divergence a cm6 developer would trip on, and no goal asks for it); reproducing everything (a hang cannot be a test; aliasing would need shared mutable state in immutable values).

**D12, untyped input.** Excluded by type, never accepted through a wider API. *Lost:* signed or floating positions to replay those fixtures (every caller pays, for inputs no mirrored consumer passes); a checked-conversion layer (API beyond the specification).

**D13, errors.** Panic where cm6 throws, `Result` only for readers of serialized data. The deciding facts: every explicit throw guards a condition its caller can test; the code above this crate computes positions from the state it holds and its commands return `bool`, so a `Result` there is unwrapped at every one of hundreds of calls; and the choice is one-directional: fallible variants can be added later without breaking anyone, panicking functions cannot become fallible. *Lost:* `Result` everywhere (noise where failure is a bug, and still a panic at each unwrap); `Result` on `update` alone (an arbitrary line: the same stale position reaches `line_at` and `map_pos`). What it gives up: an application that passes unchecked positions from outside (a late LSP answer) crashes instead of catching an error, unless it checks first. That is the case to watch.

**D14, forms.** Required parameters, structs with `Default`, `PartialEq` for `===`. *Lost:* a second short form of each function with defaults (twice the API, a name to decide for each); builders (not recognizable to a cm6 developer).

**D15, internals.** `Debug` for debug formats, a `__test` feature for the rest. *Lost:* making them `pub` (they become API); moving the ported tests inside `src/` (the implementer could then edit them).

**Confidence.** High on D11, D12, D15. Medium-high on D13 and D14: both are right for the code I can see (`@codemirror/state` and its callers) and both are cheap to extend; the evidence that would test them is the first crate above and the first consumer.

**Reopens.** D13: a consumer that must survive invalid positions from outside and cannot check them first. D14: the port of `@codemirror/commands` showing a call pattern so frequent that the required parameters hide the code's meaning. D11: a reproduced quirk that harms the person editing in a case that occurs in practice.

## 2026-11-13 · N6–N10: static members, cursors, JSON, an overridable `eq`

*Decided by the consultant (N6, N7, N8, N9, N10; Q3 and Q6 of `ferrum-state`). Binding text: `.claude/rules/rust-naming-decisions.md`. Every row of `docs/parity/ferrum-state/raw/names.jsonl` is now settled by an entry or by the mechanical conversion.*

**Decisions and reasons.** N6: a facet, effect type or annotation type held in a static property is an associated constant pointing at a lazily built `static`. It must be one object for the process and is built at run time, and cm6 has an instance getter of the same name beside two of them (`tabSize`, `readOnly`), which an associated function would collide with. I compiled and ran the form. N7: every other static member is an associated function with cm6's name. N8: cursors keep `next` and do not implement `Iterator`: what they return after the end, and `next(skip)`, are specified behavior. N9: `to_json` and `from_json` on `serde_json::Value`, no serde traits. N10: `RangeValue: PartialEq`. The 77 rows: the `from`, `to`, `size`, `iter`, `add`, `default` members keep the mechanical name; I ran clippy on each shape and it is silent.

**Alternatives.** N6 as an associated function (`tab_size_facet()`): an invented suffix on every facet of `ferrum-view`. N6 as module-level statics: loses `EditorState.` and shows `LazyLock` just the same. N8 as `Iterator`: cannot take `skip`, and hides the end state. N9 as `Serialize`/`Deserialize`: a second serialized form cm6 does not have. N10 as a method `eq`: ambiguous beside `PartialEq`.

**Confidence.** High on N7, N8, N10; medium-high on N6 (the type `&'static LazyLock<T>` shows in signatures) and N9.

**Reopens.** N6 if `ferrum-view`'s facets need a form it cannot give; N9 if the first consumer persists state with serde throughout.

## 2026-11-13 · D1, D2, D5 and D6 confirmed: byte positions, cm6's `Text`, `StateCommand`, immutable shared values

*Decided by the consultant, confirmed by the maintainer (D1, D5, D6, and the `Text` structure of D2). The cluster rule of D2 was delegated back to the consultant by the maintainer and is decided in `docs/decisions/ferrum-state.md`, same date. The confirmation was given in the orchestrator's session and reached the consultant through it; the maintainer's words are kept in `dev/maintainer/instructions/2026-11-13-piso-e-teto.md`. Binding text: `.claude/rules/decisions.md` D1, D2, D5, D6; `docs/parity/ferrum-state/design.md` §2, §4, §6, §7. Closes Q8, Q41, Q42, Q43, Q44 and Q54 of `ferrum-state`. The four drafts are deleted.*

**D1. What a position counts.** UTF-8 bytes, on a character boundary, every line break one. cm6 counts UTF-16 units because that is how JavaScript indexes a string; what the editor needs is that a position indexes text and syntax trees directly, and in Rust that index is the byte (`str`, regular expressions, tree-sitter, the text systems of the surfaces). The person editing sees no difference. The application sees other numbers than cm6's for non-ASCII text. Parity stays shown: every recorded case stores its text, and the replayer converts each position through it; the cases whose position falls inside a character have no counterpart and are listed in every verdict. *Lost:* UTF-16 as in cm6 (a conversion at every boundary with Rust libraries, thousands per frame in highlighting, and it still cannot hold cm6's half characters); code points (a line can no longer be indexed without walking it). *What it gives up:* position constants cannot be copied from cm6 code; `pos + 1` in cm6 becomes "advance one character" in the crates above; the JSON of changes is not interchangeable with a cm6 client for non-ASCII text, so LSP and collaboration with cm6 clients convert. *Confidence:* medium-high. *Reopens:* a first consumer whose central case is exchanging changes with cm6 clients; a measurement showing that the conversion of recorded cases hides differences. *Hard to undo* once code exists: the unit crosses the four crates.

**D2, the document structure.** cm6's tree of lines, ported with its shape, on no library. The shape is observable in cm6 (its tests read it, autocomplete walks it), a line's text is ready to hand to the crates above, and the reason cm6 has it (find a line fast, reuse what an edit did not touch) holds in Rust as well. *Lost:* `ropey` (it stores byte chunks, not lines, breaks lines where cm6 does not, and the recorded cases about the shape would stop applying). Nothing measured shows the tree missing a performance target; a structure for very long lines is the candidate `state.imp.010`, evaluated on a benchmark. *Confidence:* high. *Hard to undo:* medium.

**D5, the state command.** cm6's contract with Rust's means: a command receives the state and a dispatch function and returns whether it applied. A function and a closure are both commands, and a test builds the target by hand as cm6's tests do. *Lost:* a command that returns its transaction (in cm6 a command may dispatch and still return false, or dispatch twice; 33 commands would be rewritten, not ported); a target trait implemented by the view (the tests use the literal). *Confidence:* medium-high; `ferrum-commands` is what will exercise it. The view-receiving command is decided with `ferrum-view`.

**D6, sharing.** Every value the foundation hands out is immutable, cheap to clone and readable from any thread; what an application supplies (a facet function, a field value) must be usable from any thread too. cm6's state is already immutable, so sharing costs an atomic counter per clone; without it, parsing, search and indexing in the background are closed from the base, and opening them later breaks the API. Three behaviors of cm6 that depend on changing an object after handing it over are not reproduced, each in its row. *Lost:* one thread as in cm6 (an application may store anything in its extensions, but nothing can read the state in the background); only the document shareable (syntax needs facets and fields). *Confidence:* high on immutability, medium-high on the bound on what applications supply. *Reopens:* a first consumer on GPUI whose essential values cannot meet the bound. *Hard to undo* in both directions.

## 2026-11-13 · cm6 is the floor, never the ceiling: the intent, D11 revised, D16

*Decided by the maintainer: what parity means, the standing rule on improvements, and who does what (their words: `dev/maintainer/instructions/2026-11-13-piso-e-teto.md`; given in the orchestrator's session and passed on by it). Integrated by the consultant, at the maintainer's request, into `docs/foundation/maintainer-intent.md` ("The result", "Improvements over cm6", "Who does what", one line of "How it is decided") and `docs/foundation/ferrum-foundation.md` §1 "Goals" and §2. Decided by the consultant: D11 as revised and D16 (`.claude/rules/decisions.md`), the register (`docs/parity/<crate>/raw/improvements.jsonl`), and how the proof carries improvements (`docs/decisions/method.md`, same date). It replaces, in the entry on D11–D15 of this file, the reason given there for not fixing what looks wrong ("no goal asks for it").*

**What the maintainer corrected.** In the draft of D2 I wrote that the Unicode rule for grouping characters would be better than cm6's in some scripts, and then set it aside because "no goal asks for the difference" and "parity asks for the same behavior". That reads parity as imitation. The maintainer's intent is that parity means the user gets cm6's quality, capability and stability, or better. The same reading is in D11 as I wrote it, and it shaped rows of `ferrum-state` that keep a result of cm6 I had not shown to be good.

**What stays of D11.** cm6's result remains what Ferrum does unless a decision says otherwise, and "it looks unintended" remains no evidence. That is not imitation: the floor has to be shown, the oracle compares every input, and a difference nobody decided is still an error. What changes is that keeping cm6's result no longer ends the question.

**D16.** Every way to be better is a row of the crate's register and has one of four states: adopted, scheduled with its moment, candidate with the point at which it is evaluated, declined with a reason that is not fidelity to cm6. Code goes above cm6 only under an adopted row whose reference runs. Workers do not improve on their own: they report what they see, and implement cm6.

**When.** The rule I derived: an improvement that could not be made later without breaking the public API or stored data belongs to the crate's design (D1 and D6 are of this kind and were decided so); every other is made after the crate is shown equal to cm6, as a delta. Reasons: (1) the difference between the code before and after the delta is then exactly the improvement, so a regression introduced with it shows; (2) the first implementation stage is also the first run of the implementation method, and a second novelty in it would confound both measurements; (3) nothing is released before the foundation is complete, so the person editing loses nothing by the order; (4) made crate by crate, right after each verdict, improvements stay small and the crate above is specified on what Ferrum will ship, where one late pass over four crates would be the drastic change in a hurry that the maintainer does not want.

**Alternatives and why each lost.**
- *Adopt each improvement when it is found, during the port.* The floor is then never shown for those inputs, and an error in the improved code has only the improvement's own evidence to catch it.
- *One improvement phase after the whole foundation.* Large, late, and the crates above would be specified and tested on behavior Ferrum will not ship.
- *Keep D11 as it was and list improvements in a document of ideas.* That is the pruning the maintainer forbade: a list nothing acts on.
- *Let implementers improve where a standard is clear.* A decision taken silently by an agent, with expected values from its own code.

**What I did about decisions already taken.** I read the 38 rows of `docs/parity/ferrum-state/raw/decisions.jsonl` and the general decisions again, asking of each kept result whether Ferrum could be better. Ten rows of the register came out of it (`docs/decisions/ferrum-state.md`, same date). None of those decisions is reversed now; each kept result is the floor of its row.

**Confidence.** High on the reading of the intent (it is the maintainer's statement). Medium-high on the timing rule: it is reasoned, and no delta has run. The ledger's E10 says what will confirm it.

**Reopens.** The first improvement delta costing more than making the improvement during the port would have (measured in the ledger); an improvement that turns out to need an API change after its crate's design was implemented; the maintainer finding the register does not show them what was passed over.

## 2026-11-15 · D12: a `null` cm6 treats as absent is the absent value

*Decided by the consultant (Q91 of `ferrum-state`; the crate's part: `docs/decisions/ferrum-state.md`, "Q86 to Q91"). Binding text: `.claude/rules/decisions.md` D12.*

**Question.** D12 excludes by type "`null` for an object". cm6 sometimes gives `null` the meaning of "absent" on purpose: `EditorSelection.cursor` tests `bidiLevel == null` (`mirrors/cm6/state/src/selection.ts:203`) and `SelectionRange.bidiLevel` returns `null` for "no level" (`selection.ts:66`); `ChangeSet.of` tests `!insert` (`mirrors/cm6/state/src/change.ts:335`). Is such a `null` excluded?

**Decision.** No. A `null` that cm6's code treats exactly as an absent value (`x == null`, or a falsy test whose result is the absent one) is the absent value: `None` of an `Option` parameter (D14). The replayer gives it to Ferrum as `None` and cites cm6's line. A `null` cm6 reads as an object, or compares with `===`, stays excluded.

**Why.** D12's reason is that untyped input gives engine artifacts no caller relies on. A `null` cm6 tests on purpose is not an artifact, and cm6's own getters return it, so a caller passes it back without thinking of it as a different value. In Rust the caller writes `None`. The public API does not change; only which recorded cases are compared does.

**Lost.** Keeping them excluded: cases compared nowhere, and the same question at every `null` option of `@codemirror/view`.

**Confidence.** High for `ferrum-state`. **Reopens:** an argument cm6 tests with `== null` in one place and reads as an object in another.

## 2026-11-19 · D12: a value cm6 handles only by a rule of the language is what that rule makes of it

*Decided by the consultant (Q109 of `ferrum-state`; the crate's part: `docs/decisions/ferrum-state.md`, "Q105 to Q110"). Binding text: `.claude/rules/decisions.md` D12. It widens the entry of 2026-11-15 on Q91.*

**Question.** D12 excludes "a value of the wrong type", and Q91 took out of that only a `null` cm6 treats as absent. cm6 reads other values only through truthiness (what a `compare` returns, `static`, `require`) or treats them exactly as absent (a falsy `combine`, a `toJSON` that is not a function). Are they excluded?

**Decision.** No. A value cm6's code at that place treats exactly as the absent value (a `null` tested with `== null`, a falsy value whose falsy branch is the absent one, a non-function whose call throws the same error as the absent value's) is `None`. A value it reads only for truthiness, as an argument, a member of an object it is given or what a callback returns, is the `bool` of that test. A parameter's default applies first, to `undefined` only. Any other read keeps the value excluded.

**Why.** D12's reason is that untyped input gives engine artifacts no caller relies on. Truthiness and absence are rules of the language, the same for every value, and JavaScript callers rely on them (`compare: (a, b) => a && b && …`, `static: flag`). A Rust caller writes the result of the rule. The public API does not change; only which recorded cases are compared does, and each such case is compared against cm6's own output, so a misread site fails visibly.

**Lost.** Keeping the truthy values excluded while the falsy ones were already given as absent: an inconsistent rule, and cases compared nowhere, at every boolean option of `@codemirror/view` too.

**Confidence.** High for `ferrum-state`, where every site was read. **Reopens:** a site where cm6 reads a value for truthiness and otherwise on the same path.

## 2026-11-19 · D12: a primitive cm6 reads only through conversion to a string is that string

*Decided by the consultant at the end of the implementation of `ferrum-state` (the crate's part: `docs/decisions/ferrum-state.md`, "The end of the implementation stage"). Binding text: `.claude/rules/decisions.md` D12. It widens the entry of 2026-11-19 on Q109.*

**Question.** D12 as widened at Q109 gives a value cm6 handles only by truthiness or as absent the form that rule makes of it, and excludes every other read. cm6's `phrase` inserts its arguments through a `replace` callback, which converts them to strings (`mirrors/cm6/state/src/state.ts:327-331`), and every mirrored caller that passes an argument passes a number (`mirrors/cm6/search/src/search.ts:546`, `mirrors/cm6/merge/src/deco.ts:252`). Is such a number excluded?

**Decision.** No. A primitive (number, boolean, `null`, `undefined`) cm6 reads only through JavaScript's conversion to a string (`String(x)`, a template, `+` with a string, what a `replace` callback returns) is the string that conversion gives. An object stays excluded: its conversion calls its own methods.

**Why.** Q109's reason, one rule further: the language defines the conversion, JavaScript callers rely on it, and a Rust caller writes its result (`n.to_string()`, which for an integer is JavaScript's string). Ferrum's signatures do not change; only which recorded cases are compared does, each against cm6's own output.

**Lost.** Keeping such values excluded: the call every real caller makes is compared nowhere, here and in `@codemirror/view`.

**Confidence.** High. **Reopens:** a site where cm6 converts a primitive and also reads it otherwise on the same path.

## 2026-11-24 · Q128: who protects the person editing from a panic of the engine

*Decided by the consultant (Q128 of `ferrum-state`, raised by the maintainer on 2026-11-20). Binding text: `.claude/rules/decisions.md` D13 (amended); `docs/parity/ferrum-view/questions.md` Q3, where the design of `ferrum-view` takes it up.*

**Question.** D13 makes Ferrum panic where cm6 throws on a broken precondition. An application embeds Ferrum: who can cause such a panic, and how are the application's author and the person editing protected from losing their session?

**What I found.** cm6 throws, but nothing it throws ends the editor. `@codemirror/view` catches every exception of code an application supplies (plugins, update listeners, measure callbacks, input handlers, tooltips) and routes it to `logException` and `EditorView.exceptionSink` (`mirrors/cm6/view/src/extension.ts:91`, with ten callers, among them `extension.ts:238`, `input.ts:235`, `editorview.ts:336`); a crashed plugin is switched off. What it does not catch, a command that throws during a key press, is contained by the browser: the handler's exception is reported and the page goes on. In Rust a panic unwinds to the top of the thread; a panic that reaches a callback of the operating system (the surface's event handler, an `extern "C"` function) aborts the process since Rust 1.81, and the person editing loses whatever was not saved. So D13 as written was below cm6's floor of stability for the layers above, though right for `ferrum-state`.

**Who can cause the panic.** Code that passes the engine a value it did not take from the state it holds: an application's or a plugin's own code (a bug, as in cm6); and data from outside the program, which no caller can check first: serialized state (already a `Result`, D13), a peer's changes in collaboration (they arrive serialized), a position an input method gives in UTF-16 units, an LSP position. Commands and the view derive their positions from the state, as cm6's do.

**Decision.** D13 keeps the panic for a broken precondition and adds three rules for the layers above. (1) Data from outside the program enters through a reader that returns `Result`, and the conversion of a platform's or a protocol's position to D1's unit is such a reader. (2) Where cm6 catches an exception of an application's code, Ferrum catches the unwinding panic at the same place, with the same consequence, and reports it the same way. (3) A panic that escapes an entry point through which a surface hands the engine an event does not end the application; the engine goes on as cm6 goes on after an uncaught exception in a handler, and `ferrum-view`'s design derives what that leaves. Immutable states (D6) are what makes this safe: the state before the call is intact.

**Why.** It is the maintainer's floor read literally: the same stability as cm6 or better. (2) is parity of behavior `ferrum-view` must port anyway; (1) and (3) are what makes the same experience reach the person editing on a native stack. The panic stays for a caller's bug because the alternative, a `Result` at every call, is what D13 already weighed and rejected, and the fallible variants that would serve a caller with outside positions are the candidate `state.imp.009`, evaluated at `ferrum-view`'s specification.

**What the application's author must know, for the facade's documentation.** The protection of (2) and (3) needs panics to unwind, which is Rust's default; an application built with `panic = "abort"` gives it up. That sentence belongs in the facade's documentation when it is written (`docs/parity/ferrum-view/questions.md` Q3 carries it until then).

**Lost.** *Change D13 to `Result` everywhere*: every caller unwraps values it took from the state, and a bug hides as a quiet `Err`. *Leave protection to each surface*: each surface would reinvent where cm6 catches, and differently. *Decide now how `ferrum-view` catches* (`catch_unwind` at which functions, what its plugins become): that is its design, made with its specification.

**Confidence.** High on the rules: they follow from cm6's code and from what an abort costs the person editing. Medium on (3) until `ferrum-view`'s design shows what state the view keeps after a panic mid-update (cm6 has the same question, `editorview.ts:303`). **Reopens.** A surface whose toolkit cannot unwind through its event loop; a case where cm6 catches and the state before the call is not the right one to keep.

## 2026-11-24 · Q129: the public API during the foundation

*Decided by the consultant (Q129 of `ferrum-state`, asked by the maintainer on 2026-11-20). Binding text: `docs/workflow/README.md` §4, "The public API during the foundation". The goal it reads, unchanged: `ferrum-foundation.md` §1, "A stable public API for applications, reached through the facade crate `ferrum` once the foundation is complete".*

**The maintainer's four questions, answered.**
1. *Are the public APIs of the foundation crates provisional until the foundation is complete and validated?* Yes. The goal places stability at the facade, once the foundation is complete, and nothing is released before. A conforming crate's API is proven to give cm6's behavior; it is not yet proven to be the right shape for the crates above, which are its first real callers.
2. *Are breaking revisions allowed when a clearly better design appears?* Yes, each as a decision of mine with what the caller gains and what it costs, made as a step of its own on that crate, after which its gates run again and its verdict is restated. The best moment is before the crate above writes code against the old form, which is why the skeleton of each crate is approved by reading how the crate above calls it.
3. *When does stability become binding?* At the first release of the facade `ferrum`: from then its API follows semantic versioning, and the crates behind it change only behind it.
4. *What justifies keeping a declared API over a better one now?* Only its cost, never the fact that it is written: the call sites in tests and in the crates above, what a developer who knows cm6 stops recognizing (a goal of its own), and the risk of a change in the middle of a stage. An API improvement that has those costs is a row of the crate's register (D16), weighed and timed like any other (`state.imp.011` is one).

**Why not freeze earlier.** Freezing `ferrum-state`'s API at its verdict would make every awkward form `ferrum-view` finds permanent, with no outside user to protect. *Why not leave it open with no rule.* A change made silently would invalidate the verdict without anyone running its gates again.

**What I assumed about the maintainer's wishes.** That no application, their own Markdown editor included, depends on a foundation crate before the facade is released (`ferrum-foundation.md` §5 says nothing else starts before). If they want one to, the point at which stability binds moves to that day for the crates it uses, and that is their call.

**Confidence.** High. **Reopens.** An outside consumer before the facade; a change under this rule that costs more than its record estimated.

## 2026-11-24 · D6: a type that only carries an argument into one call

*Decided by the consultant (Q130 of `ferrum-state`; the crate's part: `docs/decisions/ferrum-state.md`, "Q130 to Q134"). Binding text: `.claude/rules/decisions.md` D6 (amended).*

**Question.** D6 says every public value of the foundation is `Send + Sync`; D14 leaves a callback called only within its call without those bounds. A public type that holds such a callback (a config `define` consumes, a command's target, an update spec) is then neither `Send` nor `Sync`. Is it a "public value" in D6's sense?

**Decision.** No. Such a type is not shared with any thread: the call consumes it and keeps nothing of it, and D6 is checked through what the call keeps, since every value the crate returns or holds must be `Send + Sync`, and would fail if it held one of these. Each crate's `design.md` names its types of this kind, and its G1 check accepts those and no other.

**Why.** D6's reason is a snapshot read off the main thread (parsing, search, indexing), which needs the values the crate keeps and returns to be shareable. D14's reason for the callback holds for the type that carries it: bounds would forbid what cm6's callers write there (a closure that collects into a local) and buy nothing. `ferrum-view` will meet the same shape (a plugin's spec, a command's target), so the rule is written once for every crate.

**Lost.** Bounds on the callbacks; a G1 check that excuses a type by a general test (whether any function returns it: constructors do).

**Confidence.** High. **Reopens.** A caller that must build such a type on one thread and use it on another.

## 2026-11-26 · D11 (a) widened to an exhausted stack, and D17: the integer domain

*Decided by the consultant (from Q138 to Q140 of `ferrum-state`; the crate's part: `docs/decisions/ferrum-state.md`, "Q137 to Q140"). Binding text: `.claude/rules/decisions.md` D11, D17.*

**Question.** Three units of `ferrum-state` met the same shape: a `usize` at or above 2^63 cast to a signed type wraps, or a sum of in-domain values overflows, and no decision said which values are Ferrum's to handle. The same verification found that cm6 fails with a JavaScript stack overflow on deep layers, where Ferrum aborts its process.

**D17.** A bound a caller passes that cm6 only compares takes every `usize` and gives cm6's result; every length and position Ferrum holds is at most `isize::MAX`, a construction in memory that would exceed it panics at that construction, and a reader of outside data returns `Err` for a total beyond it; a position cm6 checks against the document keeps D13's panic. *Why.* Rust callers write `usize::MAX` for "to the end", as cm6 callers write `1e9`, and cm6 gives a result for it; a wrap gives a wrong answer that no test of an ordinary document shows (a change filter that blocks nothing, two different sets reported equal). The bound on held values costs nothing a document can reach and is what makes every later cast in range, so the rule asks for a check at the few places that build or read lengths and none elsewhere. The panic at a construction follows the precedent that a precondition fails on the argument that breaks it, not where the data first trigger it. *For the crates above:* `ferrum-view`'s viewport bounds, heights and coordinates, and the LSP and input-method readers of D13, meet the same three cases. *Lost:* a precondition at every bound (a panic where cm6 gives a result, on the commonest call); checked arithmetic everywhere (a cost on every path for values no document reaches).

**D11 (a).** cm6 failing because the engine's stack is exhausted is counted with not terminating: the depth is the engine's (it varied between two runs of the same program), and a Rust stack overflow aborts the process, which D13's protection of the person editing cannot contain. Ferrum gives cm6's result with a stack large enough, which is a reference that runs (`node --stack-size` under `ulimit -s unlimited`), and makes iterative the recursion whose depth grows with a document or data made from it. Recursion over structure a program builds (extension nesting) is left as cm6 has it.

**Confidence.** High. **Reopens.** A bound cm6 uses in arithmetic beyond a comparison; a platform whose largest stack cannot run the reference.

## 2026-11-26 · D11 (c): the `undefined` of a missing lookup and the `null` of a value not computed

*Decided by the consultant (from Q141 and Q142 of `ferrum-state`; the crate's part: `docs/decisions/ferrum-state.md`, "Q141 and Q142"). Binding text: `.claude/rules/decisions.md` D11 (c).*

**Question.** Two findings of `ferrum-state` met cm6 using `null` and `undefined` as stand-ins that flow into a result: `==` equating a field's stored `null` with the `undefined` a missing field gives, and the `null` a state holds for each slot it has not computed, handed to a user's `update`. D11 (c) named "computing with `NaN` or `undefined`"; whether a comparison is computing, and whether the placeholder `null` is covered, was for each verifier to guess.

**Decision.** D11 (c) names both: computing with the `null` cm6 holds for a value it has not computed, and comparing a stored value with the `undefined` of a lookup that found nothing, which is computing with `undefined`. Each case still needs its row (`raw/decisions.jsonl`) with a patch of cm6 that writes Ferrum's rule, so that the oracle attributes what it changes.

**Why.** The reason of class (c) holds for both: Ferrum's types have no value to stand where cm6's stand-in stands (a field's value is a `T` of the caller's type, with no `null` of its own), so no Rust value reproduces the result, and giving it would take API that serves no caller. It is not D12: D12's absent value is the `None` of a type that has one; these are values the caller's type does not have.

**Where it reaches.** Every crate that stores user values in typed slots: `ferrum-view`'s plugins and view fields, `ferrum-language`'s language data and parse state. Where cm6 compares such a slot loosely or reads one not yet computed, the row names this class.

**Lost.** Leaving the text as it was (each verifier would raise the same question per crate). Folding these into D12 (D12 maps to a `None` that exists; here none does).

**Confidence.** High. **Reopens.** A case where the caller's type does hold a value cm6's stand-in means, and callers rely on cm6's result.

## 2026-11-27 · D1: a position beyond the document

*Decided by the consultant (from Q155 of `ferrum-state`; the crate's part: `docs/decisions/ferrum-state.md`, "Q155 and Q156"). Binding text: `.claude/rules/decisions.md` D1 (amended).*

**Question.** D1 said that "a position lies on a `char` boundary; one that does not is a violated precondition". Rust's `str::is_char_boundary` is false for an index past the end. So a crate could read D1 as refusing every position beyond the document, with D1's message. `ferrum-state`'s `create` did exactly that for a range that cm6 accepts (`state:F8449`: anchor 4 on a document of length 3, kept by cm6's `checkSelection`, which compares only `to`).

**Decision.** D1's boundary rule applies to a position within the document. A position beyond its end is not D1's question. It is clipped, accepted or refused as cm6's code for that call does, with cm6's message where cm6 throws (D13).

**Why.**
- *What D1's rule is for.* It exists because a UTF-8 byte can fall inside a character, which a UTF-16 position of cm6 never does in the same way. A position past the end falls inside nothing.
- *What cm6 already decides.* cm6 decides per call what a position past the end means. `Text.replace` and `slice` clip it, `lineAt` throws `Invalid position`, `mapPos` throws its range error, and `checkSelection` keeps a range whose `from` is beyond the end. Applying D1 there replaces each of those behaviors with one refusal and a message that names the wrong condition.
- *`ferrum-state` already follows this reading.* Its `Text` functions clip and then check the boundary. The one exception was the case that raised it.

**Where it reaches.** Every crate that takes positions from callers. `ferrum-view`'s viewport bounds, `posAtCoords` results and decoration ranges, and the LSP and input readers, which convert outside positions and keep D13's `Result` for those.

**Lost.**
- *Reading D1 as a range check too.* It would add refusals that cm6 does not make, each one a difference no row records. Where refusing is better than cm6, it is an improvement with its own reference: `state.imp.004` holds the case of `checkSelection`.

**Confidence.** High. **Reopens.** A call where cm6 indexes a string with a position past its end and gives a result that is an engine artifact. That is D11 (c), not D1.

## 2026-11-27 · D17: a position a range set stores, and arithmetic with a sentinel

*Decided by the consultant (from Q158 of `ferrum-state`; the crate's part: `docs/decisions/ferrum-state.md`, "Q157 to Q161"). Binding text: `.claude/rules/decisions.md` D17 (amended).*

**Question.** D17 says every length and position Ferrum holds is at most `isize::MAX`, but its panic named only a text and a change description. A range set stores positions too. In `ferrum-state` a range at 2^63 wrapped when cast to `i64`. A first range at `isize::MAX` overflowed when the builder subtracted cm6's `-1e9`, though that position is inside the bound.

**Decision.**
- *The panic covers a range set too.* A call that would store, in a range set, a range whose position is above `isize::MAX` panics at that call, with a message of Ferrum's own.
- *Arithmetic with a sentinel.* Where cm6 combines a held value with a sentinel of its own (the ±1e9 of a range set) by subtracting in order to compare, the Rust code compares, so that every held value gives cm6's result.

**Why.**
- *The rule's reach is its reason's.* The reason (no held value beyond the bound, so that every later cast is in range) covers a stored range exactly as it covers a text, and the enumeration in its text was narrower than the reason.
- *The sentence about arithmetic assumed something it did not say.* "Inside the bound arithmetic is not checked again" assumed that every operand lies inside the bound. A sentinel added to or subtracted from a held value can leave it. Comparing instead of subtracting gives the same result and needs no check.

**For the crates above.** `ferrum-view`'s decorations are range sets, so they inherit both rules. Its heightmap and viewport will meet the same pattern of a held value and a sentinel.

**Lost.**
- *A clip.* It is silent.
- *A bound at 1e9, cm6's own end sentinel.* It is a refusal cm6 does not make, and `state.imp.006` would raise that bound rather than refuse it.
- *Wider arithmetic everywhere.* It costs every operation, for values no document reaches.

**Confidence.** High. **Reopens.** A crate whose stored positions combine with a sentinel in arithmetic that is not a comparison (a sum that is output).

## 2026-12-05 · D17: a longer value a call builds on the way to its result

*Decided by the consultant (from Q187 of `ferrum-state`, after Q184; the crate's part, with the reasoning: `docs/decisions/ferrum-state.md`, "Q186 and Q187"). Binding text: `.claude/rules/decisions.md` D17 (amended).*

**Question.** D17 panics on "a call that would make a longer text or change description". Twice a verifier found a call whose arguments and result are within `isize::MAX` but which builds a longer value on the way: `ChangeSet::apply`, with a document between two changes (Q184), and `ChangeSet::of`, with a part of its spec or the parts composed up to one (Q187). Both times the function's `# Panics` named only the result, and whether D17 covered the case was left to the reader.

**Decision.** D17 covers it in words. The call panics also when the longer value is one it builds on the way to a result within the bound, and its `# Panics` states that condition. Its reason now names why: cm6 cannot hold a text near the bound and counts inexactly past 2^53, so an intermediate past it has no cm6 result to match.

**Where it reaches.** Every crate that builds a value in steps from caller values. In `ferrum-view`, a heightmap or a decoration set built in parts. A function that would rather not panic there is an improvement with its own row (`state.imp.022`, `.023`, both declined).

**Lost.** Leaving each case to its crate's questions. Two rounds of questions on one reading is the cost of that.

**Confidence.** High. **Reopens.** An intermediate past the bound that a real document reaches, or one where cm6 gives an exact result.

## 2026-12-08 · D17: a step past a held value at the bound

*Decided by the consultant (from Q191 of `ferrum-state`; the crate's part: `docs/decisions/ferrum-state.md`, "Item 4's end: Q190, Q191 and its open lines"). Binding text: `.claude/rules/decisions.md` D17 (amended).*

**Question.** D17 said "arithmetic on held values inside that bound is not checked again". `Tree::decompose` adds 1 after each child, for the line break that would follow it, also after the last child. On a document of exactly `isize::MAX` bytes, a valid one, that step overflows. A release build wraps it and never reads the result. A debug build panics.

**Decision.** No step of the arithmetic on held values may leave its type's range for a value at the bound. A step past a held value is computed only where it is read, or compared rather than computed.

**Why.** The sentence assumed that every intermediate stays inside the bound. A step past the last value does not. Rust treats an overflow as a program error. A debug build is the build applications test in, and there it is a panic no `# Panics` states. This is the reasoning of the sentinel case of 2026-11-27, applied to a step of one.

**Where it reaches.** Every loop over children, lines or chunks that advances a position past each item. In `ferrum-view` that is the heightmap and the viewport, which walk blocks and lines up to the document's end.

**Lost.**
- *Wider or wrapping arithmetic.* It costs every operation, or hides the case.
- *Ignoring debug builds.* That leaves a panic in the build every embedding application runs its tests in.

**Confidence.** High. **Reopens.** A step whose value must exist past the bound in order to be read. It would then need a wider type, and its own decision.

## 2026-12-12 · D9's text after the maintainer's change

**Question.** The maintainer removed "; the foundation crates are MIT" from D9 in `.claude/rules/decisions.md` (7a1313c); `docs/foundation/ferrum-foundation.md` §6 D9 and `.claude/rules/rust-crates.md` Code 6 still said the foundation crates are MIT (Q199 of `ferrum-state`).

**Decision.** Both texts now say what the maintainer's D9 says: a foundation crate is MIT unless it ports or incorporates Apache-2.0 code. `ferrum-foundation.md` D9 also says that `THIRD-PARTY-NOTICES.md` keeps the notice of every work the repository ports or copies, which now includes the Unicode data (the Unicode License V3, added for `ferrum-state`'s UCD-derived table and the test file of `state.imp.001`). Decided by the maintainer (D9); integrated by the consultant. Record of the rest of Q199: `docs/decisions/ferrum-state.md`, "The improvement delta's step 2".

**Confidence.** High: the text follows the maintainer's change word for word. **Reopens.** A further change by the maintainer.

## 2026-12-12 · D2: the cluster rule after `state.imp.001`

**Question.** D2 said grapheme clusters follow `@marijn/find-cluster-break`, ported, "until the improvement `state.imp.001` … replaces that rule". Its code commit is in (6c79c13), with the pilot's gates passing.

**Decision.** D2 now says what holds: clusters are the extended grapheme clusters of UAX #29 (`unicode-segmentation` at the version the committed `Cargo.lock` holds, Unicode 17.0), with `state.imp.001`'s tailoring and `include_extending == false` rule, behind one function; cm6's rule is the floor that row's reference patches. Decided by the consultant. It is the second state the confirmed decision of 2026-11-13 planned (cm6's rule first, then the Unicode rule as an improvement), so no draft. Record: `docs/decisions/ferrum-state.md`, "The pilot of `state.imp.001`".

**Confidence.** High. **Reopens.** A move past Unicode 17.0 (`state.imp.024`), which rewrites the version.

## 2026-12-15 · D13: a value left by a caught panic is used again by no place that catches (Q230 of `ferrum-state`)

*Decided by the consultant (Q230 of `ferrum-state`, raised by verifier `delta/P1`). Binding text: `.claude/rules/decisions.md` D13, its last sentence; for `ferrum-state`, `docs/parity/ferrum-state/design.md` §5. The crate's entry, `docs/decisions/ferrum-state.md` "Q230", holds the reasoning.*

**Question.** D13 has `ferrum-view` and the surfaces catch a panic and go on. Q230 showed that a `TextIterator` whose `next` panicked inside a character, once the panic is caught, is left with its offset moved and its position stale, and that later calls on it panic where no text says they can. What may a place that catches use after the catch?

**Decision.** A place that catches uses again no value the panicking call was mutating (a cursor, a builder, a structure the call was updating). It goes on from values the call did not reach, the state before the call among them (D6).

**Why.** Rust gives such a value no specified state, only memory safety: `&mut T` is not `UnwindSafe`, and reaching it after the catch takes `AssertUnwindSafe`, the catcher's own assertion. cm6's equivalent is a JavaScript object left mid-update by an exception, which cm6 does not promise anything about either. D6's immutable states are untouched by a panic, so the state before the call is always a sound place to go on from. The rule matters most for `ferrum-view`, whose view structures (viewport, height map, caches) are updated in place: its design must say which of them a catch rebuilds or discards.

**Lost.** *Exception safety for every `&mut` type of the foundation.* Every in-place step would have to be ordered so that a panic leaves a consistent value, for no caller cm6 has and with a cost on every cursor and builder; the guarantee would also have to be proved, by a check that reads every mutating path.

**Confidence.** High. **Reopens.** A consumer that must reuse a value after a caught panic, which would make that value's exception safety a decision of its own.

## 2026-12-19 · D7 and D8 confirmed

*Decided by the consultant, confirmed by the maintainer: D8 as drafted, D7 as drafted with two remarks (their words: `dev/maintainer/instructions/2026-12-19-d7-d8-confirmacao.md`). Binding text: `.claude/rules/decisions.md` D7 and D8; `docs/foundation/ferrum-foundation.md` §6 and §7. The reasoning of both answers, their alternatives, confidence and what reopens them: `docs/decisions/ferrum-view.md` "S1 dispositions (2)"; the dispositions they release: the same file, "S1 dispositions (5)".*

**Question.** The first iterations of D7 (what replaces cm6's CSS classes, attributes and themes, and who applies a look) and D8 (who owns what an input does, by which path a surface delivers it, what the core exposes for accessibility), drafted on 2026-12-19 for the maintainer.

**Decision.** The texts of the drafts, unchanged, in `.claude/rules/decisions.md`. The maintainer's two remarks on D7 change neither text; they are kept as follows.
1. *A CSS engine, not adopted, kept as a possibility.* The draft's third alternative (cascade, specificity and computed style in the core) stays out of D7. It is recorded in `ferrum-foundation.md` §7, among the possibilities for after the foundation, as a CSS front end (written for Ferrum or an existing library) that produces D7's typed themes or styles beside them, for an application that loads themes and snippets written as CSS. One constraint keeps that door open now, at no cost: D7's typed properties take CSS's property names, with values onto which CSS's values for the property map (written for S5 in `docs/parity/ferrum-view/plan.md`, "Decisions this stage takes"). cm6's theme specs already use CSS's property names, so the constraint is also what keeps the API familiar to a cm6 developer.
2. *The first consumer's three modes* (reading, live preview, source, as Obsidian has them). They are recorded in `ferrum-foundation.md` §7, in the row of the language crates, as what the first consumer will offer.

**Why the remarks change no text.**
- *The CSS engine.* The reasons it lost hold: it would be large, its behavior would be Ferrum's invention rather than cm6's, and the core would still need a surface to measure text. The maintainer asks only that it not vanish. A register row of `raw/improvements.jsonl` is for a way to be better than cm6's behavior; this is a different layer over D7, with no cm6 result to compare, so its home is the list of later possibilities the maintainer reads. Where it would live (core, a crate of its own, a surface helper) is decided if it is taken up: a front end that compiles CSS into D7's values needs nothing from the core but those values.
- *The three modes.* cm6 ships none of them: `mirrors/cm6/lang-markdown/src` holds no decoration, and the nearest thing in cm6 is folding, which hides a range behind a placeholder widget (`mirrors/cm6/language/src/fold.ts`, `Decoration.replace`). Obsidian built Live Preview on cm6 itself (public knowledge, not verifiable here: Obsidian's code is closed). What it needs from the engine is in cm6's scope and so in the foundation's (D10): replace decorations that hide syntax, inline and block widgets that draw the rendered form, atomic ranges that the cursor skips, the selection of each update (to show syntax where the cursor enters), the `editable` facet and the state's `readOnly` (for a reading mode built on the same view), and line heights that vary with the styles of a line's text (a heading). Hiding a range in source mode, such as a note's id, is the same replace decoration and atomic range; whether the id is in the text at all (where copy, search and undo see it) or kept outside it is the application's choice. A consumer that uses none of this pays nothing for it: the view computes decorations only from the facet values an extension gives (`mirrors/cm6/view/src/docview.ts` `updateDeco`), as cm6 does. The modes themselves are an extension over the foundation, in `ferrum-markdown` or the application, decided when that crate is planned.

**What the remarks did change, in `ferrum-view`.** The units that decide which widgets survive a redraw (`TileCache`, `TileUpdate.preserve`, `forward`, a widget tile's `destroy`) are kept in the render chunk as `CONTRACT`, where the draft's text for `buildtile.ts` had dropped "DOM reuse" whole: a live preview's embeds and images depend on cm6 keeping a widget whose `eq` holds instead of rebuilding it (Q29). The S2 card asks for lines whose height a theme changes; D4's item at S5 names per-line heights.

**Confidence.** As the drafts: D7 high on classes and on the look applied by the surface, medium-high on the typed format; D8 high on ownership and on dropping the DOM path, medium-high on the protocol's shape, medium on accessibility. High that the remarks change neither text.

**Reopens.** As "S1 dispositions (2)". For the CSS possibility: an application that needs stylesheets written as CSS, or a theme of a mirrored package that the typed format cannot express (found at S5), which brings it back to the maintainer.

## 2026-12-27 · D15: an internal's domain is what cm6's own code gives it (Q173 of `ferrum-view`)

*Decided by the consultant, in a call on `ferrum-view`'s survivor questions. Binding text: `.claude/rules/decisions.md` D15.*

**Question.** `HeightMap.applyChanges` (`mirrors/cm6/view/src/heightmap.ts:192`) skips two lookups that give the same line for every list of changed ranges cm6's callers build (in order, disjoint). On a list out of order, a Rust test through `__test` could make the skip change the result. Is such a list a case Ferrum must give?

**Decision.** D15 gains a clause: a member exposed only through `__test` takes the values cm6's own code gives it (its package, a mirrored package that calls it, cm6's tests). A fixture that passes another value is listed and not replayed, a difference only there is no case, and the Rust form may assume the domain.

**Why.** No application can call an internal, and `__test` exists only so that cm6's own tests run outside the crate. A value only a forged call builds is no input a caller meets. D12 does not reach it, since its reason is JavaScript's types; this is the same kind of rule with its own reason, and it holds in every crate.

**Lost.** A domain stated in one item's row, which would leave each crate to ask again. Specifying cm6's result on every value, which would make Ferrum match cm6 outside cm6's own invariants.

**Confidence.** High. **Reopens** if a mirrored package calls an internal with values its own package never gives it: those values join the domain.

## 2026-12-30 · D13: what a place that catches may hand on, and destructors (Q3 of `ferrum-view`)

*Decided by the consultant at S5 call 2 of `ferrum-view`. Binding text: `.claude/rules/decisions.md` D13, its last two sentences and its reason; `docs/foundation/ferrum-foundation.md` §7, the row "Facade". The crate's entry, `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 2 (1)", holds the view's design.*

**Question.** D13's rule of 2026-12-15 says a place that catches uses again no value the panicking call was mutating. `ferrum-view` must port cm6's catches, and two of them do exactly that: a crashed plugin's value is handed to its own `destroy` (`mirrors/cm6/view/src/extension.ts:250`), and the view itself, mid-update, goes on being used. Q3 also found that two failures end the process even where Ferrum catches: a panic in a destructor while another unwinds, and a failed allocation.

**Decision.** Two values are outside the rule: one whose state after a panic its own crate's design specifies (the view: `docs/parity/ferrum-view/design.md` §1.3), and a value of an application's type that cm6 hands to the application's own cleanup. No `Drop` implementation of a foundation crate has a panic site of its own or calls code an application supplies beyond dropping what it holds. The facade's documentation names what ends the process.

**Why.** The rule's reason is that Rust gives a value left mid-mutation no specified state. Where the crate's own code specifies the state (the view's fields follow cm6's statement order, its `finally` blocks become guards, and a rebuild that application code can interrupt is stored only when whole), the reason does not hold. A plugin value is the application's: what state its own panic left it in is the application's to know, and cm6 calls its `destroy` to let it clean up, which is observable (the plugin's log). A panic inside a destructor while unwinding aborts (the 2026-12-16 probe), so a `Drop` that ran an application's code, or could panic, would turn a caught panic into a lost session.

**Lost.** *A `Drop` of the view that calls the plugins' `destroy`*, the idiomatic Rust cleanup: it would run application code during unwinding. cm6 itself never calls `destroy` on a view that is dropped without `destroy` (garbage collection), so nothing of cm6's is missing.

**Confidence.** High. **Reopens.** A design that needs an application's code at a value's drop; a panic in a destructor that a later Rust release no longer turns into an abort.

## 2026-12-30 · D6: a view and what it draws are not shared values

Decided by the consultant, at S5 call 10 of `ferrum-view`'s specification.

**Question.** D6 says that every public value of the foundation is immutable and usable from any thread. `ferrum-view`'s design now gives applications a handle to drawn content that changes in place (`docs/parity/ferrum-view/design.md` §6.3). Is that inside D6?

**Decision.** No, and D6 says so: a view, the values its plugins, panels and tooltips hold, and the elements it draws change in place and stay on the thread that builds the view. Nothing that D6 protects (a state, a decoration, a widget, a marker) can hold one, since such an element is neither `Send` nor `Sync`.

**Why.** D6 exists so that a background thread can read a snapshot of the editor while the person types: the document, the syntax, the decorations. Nobody reads the pixels' source from another thread. A window system draws on one thread, and `EditorView` already changes in place in cm6 and in this design (§1.3, §4.10). The rule's reason does not reach it.

**Lost.** *Locks around drawn content*, so that it could be `Send`: every draw would take them, for a sharing no one asked for.

**Confidence.** High. **Reopens.** A surface that lays out content on several threads and needs to read elements there: it can be given a copy.

**Binding text.** `.claude/rules/decisions.md` D6.

## 2026-12-30 · D1: amounts, which are no positions (Q159 of `ferrum-view`)

Decided by the consultant, at S5 call 11 of `ferrum-view`'s specification.

**Question.** D1 counts positions and lengths in UTF-8 bytes. cm6's code also holds numbers that point at nothing: search 1,000 characters past the visible part, ignore a hidden range shorter than 20. In which unit does Ferrum count those?

**Decision.** They keep cm6's value and count UTF-16 units, as cm6 does. A position computed from one that lands inside a character moves to the boundary beyond it.

**Why.** Bytes serve positions, because a Rust string, a syntax tree and a text shaper are indexed by bytes. An amount indexes nothing. Counted in bytes, 1,000 would cover 1,000 letters of an English note, 500 of a Russian one and 333 of a Chinese one, and the three would behave differently for no one's gain. Four earlier decisions of `ferrum-view` met this case one number at a time and took the same answer (Q5, Q14, Q115, Q116). The rule spares the fifth and the next.

**Lost.** *Bytes everywhere*: simpler to write, and wrong for every script but Latin. *Characters*: nearer to what a person counts, but it differs from cm6 on emoji and gives nobody more, since each of these numbers is a rough limit. *A decision for each number*: what was done so far.

**Confidence.** High. The cost is a count over the text between two ends, and most comparisons need none, since a text of `n` bytes holds between `n / 3` and `n` units.

**Reopens.** An amount whose text is long and must be counted at each key press; the height estimates are the one such case found (`ferrum-view` Q50).

**Binding text.** `.claude/rules/decisions.md` D1; the amounts of `ferrum-view`: `docs/parity/ferrum-view/design.md` §7.2.

## 2026-12-30 · D5, second part: the command that receives a view (`ferrum-view` S5 call 13)
**Question.** cm6 has two kinds of command: one works on a state and a dispatch function, the other receives the view. The first was decided and confirmed on 2026-11-13. What is the second in Rust, and how is such a command tested without a window?

**Decision.** `Command` is `dyn Fn(&EditorView) -> bool + Send + Sync`. A key binding holds one shared. `command_from_state` turns a `StateCommand` into a `Command`. A command that needs a view is tested on a real view over the fake surface.

**Why.** It is cm6's signature. `&EditorView` is enough, since a view changes through `&self` (`docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 13 (1)"). In cm6 a view happens to have the two fields a `StateCommand` asks for, so one passes for the other; Rust needs that step written, once. A key binding lives in a state, and so the command is `Send + Sync` (D6).

**Lost.**
- *A trait `Command` that both kinds implement.* The compiler rejects it for plain functions of two signatures without a marker type, which would show in every error message.
- *`StateCommandTarget` for both, with an optional view.* A command that needs the view would have to handle its absence.

**Confidence.** High: compiled and run (`docs/parity/ferrum-view/oracle/design/forms.rs`, `insert_x`).

**Reopens.** `ferrum-commands`, if `command_from_state` around each entry of a keymap proves noisy (`state.imp.011`).

**Binding text.** `.claude/rules/decisions.md` D5; `docs/parity/ferrum-view/design.md` §9.7. Decided by the consultant: the maintainer's confirmation of D5 left this part to this crate.

## 2026-12-30 · D14: functions only a view holds, and sets compared by identity (`ferrum-view` S5 call 13)
**Question.** D14 asks `Send + Sync` of every function the crates keep. A view, its elements and its panels stay on one thread (D6). Do the functions they hold need it? And how does Rust's `==` compare two range sets, which cm6 compares with `===`?

**Decision.** A function that only a view or what it draws holds is `'static` alone, and `FnOnce` when it is called once. A range set is among the types that compare by pointer.

**Why.** `Send + Sync` exists so that a state can be read from another thread. A button's listener or a request to measure is never in a state, and the bound would forbid what such a function does: hold an element. For sets, cm6's fields and facets ask "is it the same set", and D14 already answers that question by pointer for every type cm6 compares so.

**Lost.** *One bound for all*: simpler to say, and it would shut elements out of their own listeners. *Comparing sets by content*: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 13 (2)".

**Confidence.** High.

**Reopens.** A function that both a state and a view hold: it takes the state's bound.

**Binding text.** `.claude/rules/decisions.md` D14; `docs/parity/ferrum-view/design.md` §9.4. Decided by the consultant.

## 2026-12-31 · D16: a cm6 result that breaks the view is not shown first (`ferrum-view` Q216)
**Question.** An improvement that changes what cm6 does waits for a proven floor, unless waiting would break the public API or stored data. What of a cm6 result that leaves the view itself broken?

**Decision.** It is part of the design too, when cm6's result is a view that fails again at its next frame.

**Why.** The rule wants the floor shown first so that the improvement is seen to change one thing. There is no floor to show here: the error is the JavaScript engine's, with no message Ferrum could give, and D13 promises that after a panic the view goes on. Building the broken result would mean writing code, and tests of that code, for a state the design forbids.

**Lost.** *Widening the rule to every result that looks wrong.* It would undo the rule: most rows of the improvement list are such results, and they wait well. *Leaving the rule and calling this a deviation of D11.* None of its three classes is this one, and the row is better for the person editing, which is what an improvement is.

**Confidence.** High. **Reopens.** A second row that asks for the clause for a result which is only wrong, not broken.

**Binding text.** `.claude/rules/decisions.md` D16; `docs/workflow/README.md` §1. Decided by the consultant.

## 2026-12-31 · Phones are a platform Ferrum will have, and the foundation is held to it now (D18)
**Question.** The maintainer: a surface for phones is not a short-term goal, but it will be built and is of extreme importance; it must not couple or limit the foundation; and the foundation's wording, which reads as a remote possibility, must not lead to laxness in what involves mobile (`dev/maintainer/instructions/2026-12-31-celular.md`). What does the foundation say, and what keeps the work to it?

**Decision.** (1) The foundation names Android and iOS as platforms Ferrum will run on, second to the desktop in order and not in weight (§1); a section of its own says what that asks of every decision taken now and what it does not ask (§4.4); the entry under "Other possibilities" becomes a row of what is built after the foundation (§7). (2) A reason of the form "only on Android" no longer leaves anything out: a disposition says what the code did for the person editing on a phone and who does it in Ferrum. (3) D18: every foundation crate builds and gives the same results on the phone targets, with no branch on the platform it is compiled for, checked by conformance G9.

**Why.** A sentence about importance alone changes nothing an agent does. Laxness has three doors, and each gets what closes it. A *decision* can dismiss a phone's need without anyone seeing it, since no surface would show the lack for years: the rule is where dispositions are written, and where every decision of the consultant starts. *Code* can become impossible on a phone (a dependency, a 64-bit assumption, a branch on the compile target): that is computed, so a gate computes it, in 16 seconds. *The contract* can lack a call a phone's surface needs: that needs facts of the platforms, and is looked at crate by crate; `ferrum-view`'s are in its own record of the same day. The limit the maintainer set is as binding as the importance: what a phone needs enters through contracts every surface uses, or stays with its surface.

**Lost.** *Writing it as a goal of §1.* The goals are the maintainer's; what they said fits as a platform of the engine and needs no new goal. *Bringing a phone's surface, or a trial of one, forward.* They said it is not short-term, and the scope of §5 stands. *Choosing its route now* (portable surface, or the platform's own view). Nothing in the foundation depends on it, and the libraries will have changed by then. *The replay on a 32-bit target as a gate.* `ferrum-state`'s passes whole, and what differs by width shows in a build or in D17's rules; a gate that has nothing to catch is cost.

**Evidence.** Run for this decision on `ferrum-state` 0.2.0: `cargo check` passes for 64-bit and 32-bit Android and iOS (also through the new G9), and on 32-bit Linux (`i686-unknown-linux-musl`) the replay, the ported cm6 tests, the unit tests and two of the five written-test files pass; the other three do not compile there because the tests themselves hold 64-bit literals. No phone was used.

**Confidence.** High on the text and the rule; high on the gate for builds, which says nothing about speed on a phone. **Reopens.** A need of a phone's surface that only a type of its own in the core can serve; a foundation dependency (a parser, D3) that cannot run on one of the targets.

**Binding text.** `docs/foundation/ferrum-foundation.md` §1, §4.4, §6 D3, §7; `.claude/rules/decisions.md` D18; `docs/workflow/specification.md` §3; `docs/workflow/conformance.md` G9; `tools/conf_check.py` `g9`. Decided by the consultant on the maintainer's directive.
