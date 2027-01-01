# Ferrum: purpose, architecture and foundation

The reference document for anyone (human or AI) working on Ferrum: what Ferrum is and aims at, how it relates to CodeMirror 6 (cm6), how the four foundation crates relate to each other, which decisions come before implementation, and what comes after. Rules for changes: `.claude/rules/` (code: `rust-crates.md`; writing: `writing.md`; outside sources: `mirrors.md`).

Anything marked *preliminary* comes from a first reading of cm6, not from a specification; the specification of each crate decides.

---

## 1. What Ferrum is, and what it is not

**Ferrum is a native, embeddable text editor engine in Rust whose core reproduces the architecture and the observable behavior of CodeMirror 6, without a browser.**

- **Engine, not application.** Ferrum gives an application a document model, a transactional state with an extension system, a view model (viewport, decorations, heights, cursor motion), language infrastructure (syntax tree, indentation, folding, highlighting) and editing commands. The application provides the window, the menus and the rest of its UI.
- **Headless core, pluggable surfaces.** The core never draws, never measures text and never talks to the OS. Drawing, text shaping, input (keyboard, mouse, touch, IME) and accessibility live in *surface* crates (GPUI on the desktop first; a `wgpu` surface and the phone's come later). The core asks the surface for geometry through a Rust trait.
- **cm6 is the specification of behavior, not a template for code.** Ferrum ports what cm6 *does* (its algorithms, invariants, observable results and tests), not how cm6 talks to the DOM.

Ferrum is **not**:

- a line-by-line translation of cm6 to Rust. Everything in cm6 that exists because of the DOM, CSS or browser quirks is out of scope (section 2, "Not ported");
- a DOM or WebView editor. If an editor will run inside a WebView, cm6 itself is the right tool. A future DOM surface would be a separate, decoupled crate, and is not a short- or medium-term goal;
- a UI toolkit (no tabs, dialogs, file trees);
- a PKM application. A note-taking app is a *consumer* of Ferrum, not part of the engine.

### Goals

These are what Ferrum is for: the person editing text, and the application that embeds Ferrum, get natively what cm6 already solved for an editor. Code that does not reach them yet is unfinished, not a reason to lower them.

- **1:1 behavioral parity with cm6** for every item that is behavioral or contract parity (section 2), judged by what a user or an embedding application can observe: same results, same invariants, the same tests passing with the same expected values, and the same outputs as cm6 on the same inputs. That parity is the floor, never the ceiling (`docs/foundation/maintainer-intent.md`): the user gets cm6's quality, capability and stability or better, and where Ferrum can be better than cm6 it is, as a recorded improvement with evidence of its own (section 2). Names stay recognizable to a developer who knows cm6, in idiomatic Rust (the **Names** rule under Architecture in `.claude/rules/rust-crates.md`).
- **Native performance**: large documents without whole-document work, fast startup, low input latency, smooth rendering at high refresh rates. The maintainer's targets: the core (state update, viewport and decoration work) handles a typical keystroke in under 1 ms; the surface renders at the display's refresh rate, up to 120 FPS (8.3 ms per frame); an input is visible in the next frame the display shows. Each target becomes a reproducible benchmark.
- **A stable public API** for applications, reached through the facade crate `ferrum` (section 4.1) once the foundation is complete.

A goal is stated as a goal. It is stated as *reached* only with the evidence that proves it (`.claude/rules/writing.md`).

### The idea behind it

Applications that need serious text editing (IDEs, Markdown and note-taking apps, consoles, configuration editors) today choose between:

- embedding cm6 or Monaco in Electron or a WebView, which brings a browser runtime, memory overhead, startup cost and input latency; or
- native text widgets, which lack cm6's transactional state, extension model, multi-cursor invariants, decoration system and language tooling.

Ferrum aims to close that gap for Rust: cm6's proven model (immutable state, transactions, facets, decorations, viewport virtualization, language infrastructure, commands) available natively, with native rendering. The first concrete consumer in mind is a native Markdown/PKM editor (Obsidian-like), which shapes the short-term priorities: Markdown, large documents, fast startup, desktop first.

Desktop first is an order, not a boundary. Ferrum will run on phones and tablets, Android and iOS: their surface is not a short-term goal, and it is of extreme importance (the maintainer, 2026-12-31). What that asks of the foundation today is section 4.4.

---

## 2. Three kinds of fidelity to cm6

Every cm6 item falls into one of three kinds of fidelity. This is the filter that keeps Ferrum from becoming "cm6 converted to Rust, DOM included".

| Kind | Meaning | How parity is measured | Examples |
|---|---|---|---|
| **Behavioral parity** | The logic is platform-independent. Ferrum reproduces it exactly. | Values recorded by running cm6 are replayed against Ferrum; cm6 tests are ported with identical scenarios and expected values; cm6 and Ferrum are run on the same generated inputs and compared. | `Text`, `ChangeSet`, `EditorSelection`, `RangeSet`, facets, transactions, history, comment toggling, heightmap, bidi ordering, keymap resolution logic |
| **Contract parity** | In cm6 the logic asks the DOM (geometry) or Lezer (syntax). Ferrum defines a Rust trait for that question and reproduces the logic on top of it. | Tests run against a fake implementation of the trait (fixed-width layout, hand-built trees) and reproduce cm6's expected results where the scenario permits. | `moveVertically`, `moveToLineBoundary` (visual lines), `posAtCoords`, `coordsAtPos`, syntax-driven indentation, folding, bracket matching |
| **Not ported** | Exists only because of the DOM, CSS or browsers. | One-line reason; note whether a surface crate must offer a native equivalent. | creating and reconciling DOM nodes, reading text back from the DOM (`domreader`), `MutationObserver` handling, style sheets written through `style-mod`, browser workarounds. A file can hold both kinds: what `docview`, `tile`, `buildtile`, `domobserver`, `domchange` and `theme` compute for the editor is ported, unit by unit |

**cm6's stack is not the target.** cm6 is shaped by where it runs: one JavaScript thread, a garbage collector, UTF-16 strings, a browser that owns layout and input. That shows in some of its behavior (positions in UTF-16 code units) and in many of its mechanisms (parsing in time slices so the only thread stays responsive). Ferrum ports what cm6 does for the editor, not what its stack forced on it. For each behavior or mechanism, ask what problem it solves and whether Rust has the same problem. If it does not (Rust can run work on other threads), Ferrum may solve it another way when that serves a goal of section 1; a capability is never used only because Rust has it. If the problem exists natively too (measuring text is costly in any toolkit), cm6's solution is the starting point. A different mechanism with the same observable behavior is an implementation choice, shown by the ported tests; a change in observable behavior or public API is a decision (section 6) that names the limitation as cm6's code shows it and records the consequences of each option.

**cm6 is the floor, not the ceiling.** A limitation or an inferior behavior of cm6 is not kept for the sake of imitation. Every way in which Ferrum can serve the person editing or the embedding application better than cm6 (correctness, capability, ergonomics) is recorded in the crate's improvement register (`docs/parity/<crate>/raw/improvements.jsonl`) and is adopted, scheduled or declined there by the consultant, who weighs its cost and risk and chooses its moment: a drastic change made in a hurry is not wanted. An improvement is held to the same standard as parity: its expected values come from a reference that runs (cm6 with the improvement applied, or the test data of a standard), and everything it does not touch stays equal to cm6 (`.claude/rules/decisions.md` D11, D16; `docs/workflow/README.md` §1).

---

## 3. cm6 packages and their real dependencies

The four foundation packages of cm6 depend on each other like this (verified in each `package.json` and in the imports of the sources):

```
@codemirror/state      (no cm6 deps; uses @marijn/find-cluster-break)
      ▲
@codemirror/view       → state        (+ DOM helpers: crelt, style-mod, w3c-keyname)
      ▲
@codemirror/language   → state, view  (+ @lezer/common, @lezer/highlight, @lezer/lr)
      ▲
@codemirror/commands   → state, view, language  (+ @lezer/common)
```

`commands` is the **top** of the foundation, not part of the base:

- many cm6 commands have type `Command` (they receive an `EditorView`), not `StateCommand`. Cursor motion goes through `view.moveByChar`, `view.moveByGroup`, `view.moveVertically`, `view.moveToLineBoundary`, `view.lineBlockAt`, `view.textDirectionAt`, atomic ranges and `EditorView.scrollIntoView`;
- `KeyBinding` and the keymap machinery live in `view`;
- indentation, `syntaxTree`, `matchBrackets` and the syntax-node commands come from `language`;
- `history` uses `view` for its keymap only; `comment` uses only `state` (comment tokens come through `EditorState.languageDataAt`).

`language` depends on `view` because folding, bracket matching and highlighting produce decorations and view plugins.

### Size, to calibrate effort

| cm6 package | Source (TS lines) | Unit tests (`it`) | Browser tests (`webtest-*`) |
|---|---|---|---|
| state | ~3,900 | 172 | none |
| view | ~12,900 (most of it DOM) | 24 (`test-heightmap.ts`) | ~250 across 11 files |
| language | ~2,700 (+ `@lezer/common`) | 13 | none |
| commands | ~1,750 | 125 | 57 |

`language` is thinly tested in its own package. Much of its behavior is exercised in `lang-*` packages (`mirrors/cm6/lang-javascript/test/test-indent.ts`, `mirrors/cm6/lang-markdown/test/test-commands.ts`) and in `commands` tests that load `@lezer/javascript` or `lang-html`.

---

## 4. Ferrum's architecture

### 4.1 Target crate graph

```
                         ┌───────────────────────────────┐
                         │ applications (PKM app, IDE …) │
                         └──────────────┬────────────────┘
                                        │
              ┌─────────────────────────┼──────────────────────────┐
              │                         │                          │
   ┌──────────▼─────────┐    ┌──────────▼──────────┐    ┌──────────▼──────────┐
   │ ferrum-view-gpui   │    │ ferrum-view-wgpu    │    │ other surfaces      │
   │ (surface, desktop) │    │ (surface, planned)  │    │ (TUI, test surface) │
   └──────────┬─────────┘    └──────────┬──────────┘    └──────────┬──────────┘
              │ implements the layout / input contracts of ferrum-view
              └─────────────────────────┼──────────────────────────┘
                                        │
   feature crates (later): search, autocomplete, lint, collab, merge, lang-*, markdown
                                        │
 ─────────────────────── foundation (headless, no UI deps) ─────────────────────
                                        │
                              ┌─────────▼─────────┐
                              │ ferrum-commands   │  → state, view, language
                              └─────────┬─────────┘
                              ┌─────────▼─────────┐
                              │ ferrum-language   │  → state, view (+ syntax backend, D3)
                              └─────────┬─────────┘
                              ┌─────────▼─────────┐
                              │ ferrum-view       │  → state (layout via a trait, input via entry points)
                              └─────────┬─────────┘
                              ┌─────────▼─────────┐
                              │ ferrum-state      │  → no Ferrum deps
                              └───────────────────┘
```

Arrows point to dependencies. No foundation crate may depend on a crate above it, and none may depend on a UI framework, a windowing library, a text shaper (`cosmic-text`, HarfBuzz bindings) or a GPU library.

The facade crate `ferrum` re-exports the foundation behind feature flags, so applications depend on one crate whose API can stay stable while the crates behind it evolve. Feature flags follow the dependency graph (enabling `commands` implies `view` and `language`). It is built after the foundation (section 5).

### 4.2 What each foundation crate owns

**`ferrum-state`** ⇔ `@codemirror/state`. It has no DOM dependency.
`Text`, `Line`, `ChangeSet`/`ChangeDesc`/`MapMode`, `EditorSelection`/`SelectionRange`, `EditorState`, `Transaction`, `Annotation`/`AnnotationType`, `StateEffect`/`StateEffectType`, `Facet`, `StateField`, `Compartment`, `Prec`, extension resolution, `RangeSet`/`RangeValue`/`RangeSetBuilder`, `findClusterBreak`, `countColumn`/`findColumn`, `CharCategory`, plus the built-in facets (`allowMultipleSelections`, `tabSize`, `lineSeparator`, `readOnly`, `phrases`, `languageData`, `changeFilter`, `transactionFilter`, `transactionExtender`) and `toJSON`/`fromJSON`.

**`ferrum-view`** ⇔ the platform-independent part of `@codemirror/view`. The package mixes platform-independent logic, logic that asks the DOM for geometry, and DOM machinery. What each file holds; what of it Ferrum ports is decided per export and per unit (`docs/parity/ferrum-view/raw/`: `files.jsonl`, `inventory.jsonl`, `units.jsonl`):

| cm6 `view/src` file | What it holds |
|---|---|
| `decoration.ts` | the decoration model: `Decoration`, `WidgetType`, `DecorationSet` |
| `heightmap.ts`, `viewstate.ts` | height estimation, viewport, line gaps, scaling |
| `extension.ts` | `ViewPlugin`, `ViewUpdate`, view facets such as `decorations`, `atomicRanges`, `editable`, `scrollMargins` |
| `keymap.ts` | key normalization, scopes, multi-stroke bindings, platform modifiers; key names come from the browser's events |
| `bidi.ts` | bidi ordering, computed by cm6 itself |
| `cursor.ts`, parts of `editorview.ts` | cursor motion logic that asks the DOM for geometry |
| `matchdecorator.ts`, `special-chars.ts`, `highlight-space.ts`, `active-line.ts`, `placeholder.ts` | logic that produces decorations, and the widgets it draws |
| `gutter.ts`, `panel.ts`, `tooltip.ts`, `dialog.ts`, `layer.ts`, `draw-selection.ts`, `rectangular-selection.ts`, `dropcursor.ts`, `scrollpastend.ts` | each mixes a model (state, facets, effects) with DOM drawing |
| `theme.ts`, `attributes.ts` | CSS themes and DOM attributes (D7) |
| `docview.ts`, `tile.ts`, `buildtile.ts`, `dom.ts`, `domchange.ts`, `domobserver.ts`, `domreader.ts`, `browser.ts`, `editcontext.d.ts`, `input.ts` | DOM reconciliation and reading, mutation observation, browser detection, `EditContext`; `input.ts` also holds what a key press, paste, drop or composition does to the state (D8) |

**`ferrum-language`** ⇔ `@codemirror/language`. cm6's language package is built on `@lezer/common` (`Tree`, `SyntaxNode`, `NodeType`, `NodeProp`, incremental parsing with fragments, mixed-language parsing) and on `@lezer/highlight` tags, which Ferrum does not have; what replaces them is D3 (tree-sitter is the backend considered so far). Scope: `Language`/`LanguageSupport`/`LanguageDescription`, the `language` facet, `syntaxTree`/`ensureSyntaxTree`/`forceParsing`, parse scheduling, language data, indentation (`indentService`, `indentUnit`, `IndentContext`, `getIndentation`, `indentRange`, node-based indentation strategies, `indentOnInput`), folding (`foldService`, `foldState`, fold effects and commands, fold gutter model), bracket matching, highlighting (style model), bidi isolates (`isolate.ts`). `StreamLanguage` is a separate decision (D3).

**`ferrum-commands`** ⇔ `@codemirror/commands` (`commands.ts`, `history.ts`, `comment.ts`). Behavioral parity for state-only commands, contract parity for view- and syntax-dependent ones. It must depend on `ferrum-view` and `ferrum-language`, and must expose cm6's two command kinds (`StateCommand` and a view-receiving `Command`, decision D5).

### 4.3 Where text layout lives

cm6 never lays out text; the browser does. In Ferrum:

- `ferrum-view` declares what it needs to know (line heights, visual line breaks, position ↔ coordinates, visual line boundaries) as a trait;
- a surface implements that trait using its text system: GPUI's text system for `ferrum-view-gpui`, `cosmic-text` (font discovery, shaping, bidi, wrapping, hit-testing) for `ferrum-view-wgpu`;
- tests implement it with a deterministic fake (for example, fixed-width cells and fixed line heights), which is how cm6's `webtest-*` scenarios that need layout can be reproduced headlessly.

`cosmic-text` therefore belongs to a surface (or a shared `ferrum-text-layout` helper crate used by surfaces), never to the foundation.

### 4.4 Phones and tablets

A surface for Android and iOS will be built (section 1). No work on it starts before the foundation is complete (section 5), and what is decided now can still make it impossible, or poor, without anyone noticing: no surface of today would show it. So the foundation is held to the following:

- **A phone counts as a consumer now.** A decision about input, layout, selection, drawing or accessibility is checked against a person editing on Android and on iOS (a software keyboard that replaces text the core did not ask to replace, touch, selection handles, a keyboard that covers half the editor) as it is against one on the desktop. "Only on Android" is never a reason by itself: a behavior cm6 has for a phone is left out only for a reason that would leave it out on any platform (the browser made it), and what it did for the person editing is then given by something the decision names.
- **The foundation is not shaped by the phone.** No crate knows which device it runs on, depends on a mobile library or holds a type that only a phone uses when a general one serves. What a phone needs of the core enters by the contracts every surface uses (D4, D8), where another surface has the need too, or as a value the surface gives (the operating system, a touch's kind). What no other platform needs, and a surface can do from the public API, is the surface's.
- **Each crate builds for both.** The gates of conformance check it (`docs/workflow/conformance.md` G9), and no code branches on the platform it is compiled for (`.claude/rules/decisions.md` D18).

What the surface has to give, and what it asks of the core, is in the design of `ferrum-view` (`docs/parity/ferrum-view/design.md` §4.12).

---

## 5. Status and scope

- **Scope: the four foundation crates only** (`ferrum-state`, `ferrum-view`, `ferrum-language`, `ferrum-commands`), built in dependency order. Nothing else (facade, surfaces, feature crates, applications) is started until those four are complete and stable.
- **Status**: which crates exist, with their conformance verdicts, is the table of the repository's `README.md`, its one home; `ferrum-state` is the first.
- **The workflow**: how a crate is specified, implemented and checked, by which agents, how decisions are taken and recorded, and how the work measures and improves itself: `docs/workflow/README.md`. The maintainer's intent, which binds it: `docs/foundation/maintainer-intent.md`. Where the work is: `docs/progress/`. Every decision with its reasoning: `docs/decisions/`.

---

## 6. Foundational decisions (before any implementation)

These decisions shape the whole foundation; implementing before taking them risks doing the work twice. The `consultant` agent (`docs/workflow/README.md` §2) takes each when its evidence exists and before the work that needs it; their first iteration is drafted for the maintainer to confirm (`docs/foundation/maintainer-intent.md`). A decision taken is written in `.claude/rules/decisions.md` under its id, its record with the reasoning in `docs/decisions/` (the entry names the file), and its entry below then points there instead of repeating it (`docs/workflow/README.md` §3). An open entry states the question and, where a first reading found them, facts that bear on it, preliminary until verified; it never states an answer.

**D1. Position unit. Decided 2026-11-13 (consultant, confirmed by the maintainer): UTF-8 bytes.** `.claude/rules/decisions.md` D1; record: `docs/decisions/foundation.md`.

**D2. Line breaks and the `Text` model. Decided 2026-11-13 (consultant, confirmed by the maintainer; the cluster rule delegated to the consultant): cm6's line tree ported on no library; cm6's cluster rule first, then the Unicode rule as an improvement.** `.claude/rules/decisions.md` D2; record: `docs/decisions/foundation.md`.

**D3. Syntax backend and tree abstraction.** Which backend parses, and which Ferrum types replace `Tree`, `SyntaxNode`, `NodeType`, `NodeProp`? How are cm6's node-prop-based strategies (indentation, folding, bracket matching, language data) expressed? What replaces `@lezer/highlight` tags? What becomes of `StreamLanguage` (cm6's `legacy-modes` use it heavily)? When does a syntax tree become available after an edit (cm6 parses in time slices on its one thread)? Preliminary facts: tree-sitter, the backend considered so far, is written in C, which complicates `wasm32-unknown-unknown`, and ships its own query files (`indents.scm`, `folds.scm`, `highlights.scm`). Whatever parses has to run on Android and iOS as it does on a desktop (section 4.4), its grammars included: how an application on each may load them is to be verified when this is decided.

**D4. Layout contract. Decided 2026-12-30 (consultant, confirmed by the maintainer): the core computes everything cm6 computes from geometry, bidi order included; a surface answers, synchronously and in logical pixels, what cm6 asks the browser, and orders the text it displays.** `.claude/rules/decisions.md` D4; the contract: `docs/parity/ferrum-view/design.md` §3; record: `docs/decisions/ferrum-view.md` "2026-12-30 · D4 confirmed".

**D5. Command type. Decided: `StateCommand`, 2026-11-13 (consultant, confirmed by the maintainer); the view-receiving `Command`, 2026-12-30 (consultant).** `.claude/rules/decisions.md` D5; records: `docs/decisions/foundation.md`.

**D6. Ownership and threading. Decided 2026-11-13 (consultant, confirmed by the maintainer): immutable values, `Send + Sync`.** `.claude/rules/decisions.md` D6; record: `docs/decisions/foundation.md`. Whether parsing or indexing runs on other threads is decided with the crate that would do it (D3 for parsing).

**D7. Style model. Decided 2026-12-19 (consultant, confirmed by the maintainer): classes and attributes as in cm6; themes as typed, surface-neutral extension values; the look applied by the surface.** `.claude/rules/decisions.md` D7; record: `docs/decisions/foundation.md`. A CSS engine (stylesheets written as CSS) was not adopted and is kept as a possibility for later (section 7); which of two typed rules wins follows CSS's order, as cm6's own themes need (`docs/parity/ferrum-view/design.md` §5.4).

**D8. Input, IME and accessibility. Decided 2026-12-19 (consultant, confirmed by the maintainer): `ferrum-view` owns input semantics; surfaces deliver through entry points and an `EditContext`-shaped text-input protocol; the DOM path is not ported.** `.claude/rules/decisions.md` D8; record: `docs/decisions/foundation.md`.

**D9. Licensing. Decided by the maintainer, 2026-11-04.** The license is chosen per crate: MIT whenever possible. A crate is Apache-2.0 only when it ports or incorporates Apache-2.0 code, or another legal consequence of Apache-2.0 material requires it. The four foundation crates port cm6 (MIT) and are MIT unless one of them ports or incorporates Apache-2.0 code (the maintainer, 2026-12-12, 7a1313c). `THIRD-PARTY-NOTICES.md` keeps cm6's copyright and permission notice (a Rust port of cm6 is a derived work of MIT-licensed code), and the notice of every other work the repository ports or copies (`@marijn/find-cluster-break`, the Unicode data); `LICENSE-APACHE` stays at the root for crates that will need it. Outside code under a copyleft license (GPL, AGPL, for example Zed's `editor` crate) is never read, copied or used as a dependency.

**D10. Short-term scope. Decided 2026-11-09 (consultant, confirmed by the maintainer): nothing is deferred.** Each foundation crate covers every item of its cm6 package; an item is left out only by its own disposition, with its reason, and is listed in every verdict (`docs/workflow/specification.md` §3).

---

## 7. Beyond the foundation

Not started before the four foundation crates are complete and stable (section 5). Order is roughly by dependency and by what the first consumer (a native Markdown/PKM editor) needs.

| Area | Crate(s) | cm6 counterpart | Notes |
|---|---|---|---|
| Surfaces | `ferrum-view-gpui`, `ferrum-view-wgpu` | DOM | GPUI: for the desktop, the fastest path to a real window. `wgpu` + `winit` + `cosmic-text`: portable surface (desktop; a candidate for the phone, next row; possibly a web canvas). Both implement the same contracts. A cheap **TUI surface** (monospace) or a **test surface** is a good way to validate the layout contract early. |
| Surface for phones and tablets | to be named | the browsers of Android and iOS, and cm6's code for them | Will be built, after the desktop's (section 1); what it asks of the foundation until then is section 4.4. Its route is open: the portable `wgpu` surface, or a view of the platform's own toolkit that draws what Ferrum computes and speaks the platform's text-input interface. Which one is chosen when it is planned, on what the person editing gets from each: the platform's keyboard, selection handles, menus and accessibility first. As of 2026-12-31, read and type-checked but run on no device: Rust can implement the text-input interfaces of both platforms, and AccessKit reaches both; `winit` carries no composition on either, `cosmic-text` finds no system font on either, and GPUI has an experimental iOS port and none for Android. |
| Search | `ferrum-search` | `@codemirror/search` | Query model, matching, replace, highlight decorations; panel UI is surface. |
| Autocomplete | `ferrum-autocomplete` | `@codemirror/autocomplete` | Sources, matching, ranking, snippets, close brackets; tooltip drawing is surface. |
| Lint | `ferrum-lint` | `@codemirror/lint` | Diagnostics model and decorations. |
| Languages | `ferrum-lang-*`, `ferrum-markdown` | `lang-*` | Grammar + language data + indentation/folding/highlight configuration. Markdown first. The first consumer will offer Obsidian's three modes (the maintainer, 2026-12-19): reading, live preview and source. cm6 ships none of them (`@codemirror/lang-markdown` holds no decoration); live preview (syntax hidden until the cursor enters it, rendered widgets) and ranges hidden even in source mode (a note's id) are built from replace decorations, widgets and atomic ranges, all in the foundation's scope; reading can be the same view, not editable, or a renderer of the application's. Where each mode lives (this crate or the application) is decided when the crate is planned. |
| Collaboration | `ferrum-collab` | `@codemirror/collab` | cm6 collab is central-authority OT via `ChangeSet` mapping. CRDT integration (Yjs, Automerge) is a different model and a separate decision, not part of a cm6 port. |
| Merge/diff | `ferrum-merge` | `@codemirror/merge` | Diff algorithm is portable; side-by-side view is mostly surface. |
| LSP | `ferrum-lsp-client` | `@codemirror/lsp-client` | Completion, hover, diagnostics, formatting through LSP; converts between Ferrum's byte positions and the LSP position encoding (D1). |
| PKM | outside the engine | none | Vault indexing, wikilinks, backlinks, tags, frontmatter. It does not need the editor engine and should not depend on it: a sibling library or part of the application. `markdown-oxide` (Apache-2.0) is a reference; whether Ferrum depends on it or ports it the way it ports cm6 is undecided (a port would be an Apache-2.0 crate, D9). |
| Facade | `ferrum` | `codemirror` | Re-exports and presets (a `basic_setup` equivalent) behind feature flags. Its documentation says what ends the process though the engine catches panics (D13; `docs/parity/ferrum-view/design.md` §1.4): an application built with `panic = "abort"`, a panic in a destructor while another unwinds, a failed allocation, an exhausted stack; against these the person editing keeps only what the application saves on its own. |

Other possibilities, none of them short-term goals:

- **Stylesheets written as CSS.** Themes are typed values (D7). A CSS front end (a reader of stylesheet text, written for Ferrum or taken from an existing library) that produces those values, or styles beside them, is kept as a possibility for when the foundation is done and an application needs it, such as one that loads themes and snippets written as CSS (the maintainer, 2026-12-19). D7's typed properties take CSS's property names, with values onto which CSS's values for the property map, so that such a front end needs no change to the theme API (`docs/decisions/foundation.md`, D7).
- **Web.** A canvas surface through `wgpu`/WebGPU is possible; tree-sitter on `wasm32-unknown-unknown` is a known difficulty. A DOM surface would be a separate project.
- **Other GUI toolkits.** Any toolkit (iced, egui, Slint) can host Ferrum by implementing the surface contracts.
- **Headless uses.** Server-side collaboration authority, scripted refactoring, formatting, testing other editors' behavior.

---
