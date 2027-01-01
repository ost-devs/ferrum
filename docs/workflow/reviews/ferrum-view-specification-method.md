# Coherence review: method, `ferrum-view`'s specification

- **Line numbers refer to:** 25dc2849 (HEAD at the assignment).
- **Stage:** the specification of `ferrum-view`, steps S0 to S5, from f7e910a6 (2026-12-17) to its approval 8e94b515.
- **Part:** `method` (`.claude/agents/coherence-reviewer.md`).

## Findings

### R1 (a) `README.md:12`
> "| `ferrum-view`, `ferrum-language`, `ferrum-commands` | `@codemirror/view`, … | not started | |"

**Other side.** `ferrum-view`'s specification is approved (8e94b515) and its `docs/parity/ferrum-view/design.md`, `plan.md`, fixtures and `raw/` exist; `docs/progress/ferrum-view.md` **Stage**: "specification, step S6". `docs/foundation/ferrum-foundation.md:188` names this table as the one home of the status. (`README.md:14` says the table changes at each accepted or restated verdict, so its own rule does not reach this row.) **Verified.**

### R2 (a) `docs/foundation/ferrum-foundation.md:55`
> "**Not ported** | Exists only because of the DOM, CSS or browsers. … | DOM reconciliation (`docview`, `tile`, `buildtile`), `MutationObserver` handling (`domobserver`, `domchange`, `domreader`), `style-mod` theming, `EditContext`, browser workarounds"

**Other side.** `docs/parity/ferrum-view/raw/files.jsonl`: `docview.ts`, `tile.ts`, `buildtile.ts`, `domchange.ts` and `domobserver.ts` are `CORE`, "Kept in part, by unit"; `theme.ts` is `CORE` ("Themes as extension values (D7)"). `.claude/rules/decisions.md` D8 shapes text input "as cm6's `EditContext` path receives them (`EditContextManager`…)". Of the files named, only `domreader.ts` and `editcontext.d.ts` are `DROP`. The table carries no "preliminary" mark. **Verified.**

### R3 (a) `docs/foundation/ferrum-foundation.md:144`, `:156`, `:157`
> "What each file holds, from a first reading of cm6 (dispositions are decided per export when the crate is specified …)"; "(the question of D7)"; "`input.ts` also holds what a key press, paste, drop or composition does to the state (the question of D8)"

**Other side.** The dispositions are decided (`docs/parity/ferrum-view/raw/files.jsonl` and `inventory.jsonl`), and D7 and D8 were decided on 2026-12-19, as the same file says at `:209` and `:211`. **Verified.**

### R4 (f) `docs/foundation/ferrum-foundation.md:19`
> "Everything in cm6 that exists because of the DOM, CSS or browser quirks is out of scope (see section 3)"

**Other side.** Section 3 (`:63-95`) is "cm6 packages and their real dependencies" and says nothing of what is out of scope; the row "Not ported" is in section 2 (`:55`), and the scope of each crate in section 4.2. **Verified.**

### R5 (c) `docs/workflow/evolution.md:51`
> "an estimate is a centre: a hook tells the worker to finish and account at 1.5 times, the ceiling is 2; figures are refitted at a stage's end by the median of their kind (test-writer 1.4, implementer 1.3, later loops of check and fix 1.34)"

**Other side.** The same table's `:61` ("A worker past its estimate … it accounts at 1.5 times and goes on in its own context when it progresses", M111) and `:63` ("Pricing a run … by role the figures missed from 0.63 to 1.48"), both written in 9c43f772; `docs/decisions/method.md` "2027-01-01 · The end-of-stage review of `ferrum-view`'s specification, part (a)", point 4: "The factors by role were wrong in both directions". Line 51 still gives the role factors and the finish-at-the-line rule as the "after". **Verified.** (A figure 9c43f772 replaced.)

### R6 (c) `docs/workflow/README.md:117`
> "A card whose estimate is above about 140,000 is split by the kind of work it asks for … and a part still above 200,000 by item group" beside "**On `claude-opus-5-6`** … There the cuts at 140,000 and 200,000 do not apply"; and "after the refit of `ferrum-state`'s conformance (a `test-writer` 1.4, an `implementer` 1.3, a `spec-auditor` writing fixtures 1.4, a `verifier` and a `rechecker` 1, which a conformance stage keeps)"

**Other side.** Every agent definition names the alias `opus`, which is Opus 5.6 since 2026-12-30 (`docs/workflow/README.md:128`), and every step row with a model dated 2026-12-31 or later in `docs/progress/ledger.jsonl` is `claude-opus-5-6` (35 rows). So the first rule, stated as the general one and followed by its cuts "by member" and "within about 185,000", is the one that reaches no run now, and the exception eleven sentences later reaches them all. The entry of 2027-01-01 (point 4) calls the factors by role wrong in both directions and says nothing of a conformance stage keeping them; the README does. **Verified** (the texts and the rows); whether "which a conformance stage keeps" rests on another record is **suspected** not to.

### R7 (a) `docs/workflow/README.md:207`
> "At 2.1.358 every request of this session and of its agents with `model: opus` (verifiers, the consultant) was served by `claude-opus-5-5`, while the maintainer's settings name `claude-opus-5-6` (M132)."

**Other side.** `docs/workflow/README.md:128`: "Opus 5.6 from 2026-12-30"; `docs/progress/ledger.jsonl`: 14 step rows on `claude-opus-5-6` on 2026-12-30 and every later one; M132 was decided on 2026-12-30 (`docs/decisions/method.md` "M132 · The model that serves the work"). The sentence is dated to its session, but nothing beside it says it ended. **Verified.**

### R8 (c) `docs/workflow/specification.md:244` and `:265`, `:277`
> `:244` "the checks run in this order"; `:265` (item 6) "The mutants run after the combination programs and the fixes of item 4 have merged … The drawn kind of item 3 waits for the survivors' last merge"

**Other side.** Item 6's own text puts part of item 3 after item 6, and its fixes (item 4) after that, so the numbered order of `:244` is not the order; and "the fixes of item 4", which item 4 (`:263`) and item 5 (`:264`) tie to the sample's mismatches, are asked to have merged before the sample is drawn. The S4 row of §9 (`:277`) names item 1, item 2 and item 3 only: neither the combination generators (§5 item 5, "after the chunk's matcher") nor the mutants have a row, a worker or an order there. Decision: `docs/decisions/method.md` "2027-01-01 · …, part (a)", points 2 and 3. **Verified.**

### R9 (b) `docs/workflow/specification.md:252`
> "every line and branch of the package's source that no run reached is written to `raw/coverage.jsonl`. Each gets a fixture, or a reason why no input reaches it or why it is out of scope: in the `golden_note` of the behavior that owns its branch (§5 item 3), else in `verification.md`"

**Other side.** `docs/decisions/method.md` "2026-12-25 · The sixth interval review of `ferrum-view`'s S4; M119": a site that only a unit disposed `DROP` holds "has its reason in that disposition, and is counted, not listed (`dropped_sites`) … 719 entries written by hand would copy it"; `tools/spec_check.py` `dropped_sites`. The brief, which the next crate's stage reads, still asks an entry for each of them. The entry's binding text names the tool, its row and the plan, not the brief. **Verified.**


### R10 (c) `docs/workflow/specification.md:278` and `:266`
> `:278` (S5, "Who": "`consultant`") "… approves the specification"; `:266` (§8 item 7) "once the replay rows are decided and before the approval, a `verifier` checks a drawn sample of the units of `design.md` and `raw/decisions.jsonl` … The approval reads the rates"

**Other side.** The two lines themselves: the row of the step names every reading the approval takes (`spec_facts.py --dropped` among them) but not the `verifier` run nor the `design-draw`, and the row of S4 (`:277`) gives the `verifier` item 3 only. Decisions: `docs/decisions/method.md` "2026-12-31 · The interval review before S5 call 15 …", point 2, and "2026-12-31 · The interval review at the approval of `ferrum-view`'s specification". **Verified.**

### R11 (c) `docs/workflow/README.md:129`
> "Every definition sets `high` (`.claude/agents/*.md`; the `translator` `medium`)"

**Other side.** `.claude/agents/showcase-writer.md:7` and `.claude/agents/showcase-reviewer.md:7`: `effort: medium` (commit 0bb3ded9, 2026-12-17, "decide: the showcase workers at medium effort (the maintainer, 2026-12-18)"; `docs/showcase/plan.md:39`). The other nine definitions are `high`, the `translator` `medium`. **Verified.**

### R12 (c) `docs/workflow/README.md:188` and `:196`
> `:188` "A worker interrupted by a usage limit is resumed with `SendMessage` and keeps its context, only from the session that launched it (`.claude/skills/ferrum-run/notes.md`, 2026-11-27)"; `:196` "`SendMessage` resumes it once the stopped run has exited …, from the session that launched it"

**Other side.** `docs/workflow/README.md:205`: "Seen on 2026-12-29 in four `verifier` transcripts …, cut by a usage limit under 2.1.339 and resumed with `SendMessage` from a new session under 2.1.358"; `docs/decisions/method.md` "2026-12-29 · The interval review at the second sample's `drawn-2` merge", point 3. `.claude/skills/ferrum-run/notes.md:15` still says "only from the session that launched it … then its undone part goes to a fresh run", so an orchestrator that follows it starts a fresh run where a resume has worked. (The notes file is in no part's list.) **Verified** as two texts; whether the resume holds in every case of a new session was not tried here.

### R13 (a) `docs/workflow/README.md:128`
> "a new model for the steps of the first kind below is held to the paired run that a new level is, before the work it serves goes on: for Opus 5.6, `docs/decisions/method.md` "2026-12-30 · Opus 5.6 and mathematics""

**Other side.** That entry orders the trial; it does not hold its outcome, and its last lines say its point 4 is "Replaced in part". The trial is settled: `docs/decisions/method.md` "2026-12-30 · The interval review before S5 call 8: the Opus 5.6 trial …", point 1 ("8 hidden misses against 14 confirms the move. The definition `verifier-opus-5-5` is removed"). The README names neither that entry nor the outcome, so the condition reads as still to be met. **Verified.**

### R14 (c) `docs/workflow/README.md:46`, `:49` and the table of §2
> `:46` "`spec-auditor` | subagent, one per chunk | writes the behaviors, the interpreter and generators, the fixtures and the test rows of one chunk"; `:49` "`verifier` … checks what it did not write: a sample of rows, the reading gates of conformance"

**Other side.** (i) `docs/workflow/README.md:117`: on Opus 5.6 "the items of several chunks go to one run, up to about ten"; `docs/workflow/specification.md` §9 gives a `spec-auditor` the facts of S1 per group of files and item 2's blind lists, and §8 items 4 and 6 the fixes and the survivors. (ii) `docs/workflow/specification.md:266`: a `verifier` also reads the design, by sample or whole, a part of it during the implementation. (iii) `.claude/agents/` holds `showcase-writer.md` and `showcase-reviewer.md`, which have no row, though `:54` says each worker gets its role from its definition there and §5 "Proportion" speaks of the showcase's runs. **Verified.**

### R15 (c) `docs/workflow/README.md:14` and `:17`
> `:14` "a case of cm6 nobody ran | coverage of cm6's source by the recorded runs (a tool), then one independent reading of every item"; `:17` "a decision resting on a false fact | the consultant re-derives the premise of each decision; a sample measures the rest"

**Other side.** `docs/workflow/specification.md` §5 item 5 (one combination generator per chunk) and §8 item 6 (mutants of cm6's code) are what the brief now uses for a case nobody ran, because coverage and a reading did not show it (`docs/decisions/method.md` "2026-12-30 · M131"; `docs/workflow/evolution.md` §1, level 6, and §2, "Which lines of cm6 no fixture pins"). `docs/workflow/specification.md:266`: with two units or more that hold a high mismatch "the design is read whole, by sets of sections", no longer a sample, which is the state of `ferrum-view` (`docs/decisions/method.md` "2026-12-31 · The interval review at the approval …", point 1). **Verified.**

### R16 (c) `docs/workflow/implementation.md:11` and §3
> "Code for a crate starts only when all three hold" (the specification approved; its decisions in force; the crates below conformant)

**Other side.** `docs/workflow/specification.md:266`: where the sample of the design found two units or more with a high mismatch, its sets of sections are read "each before the first step of the implementation that writes code from it". That condition on code stands only in the specification brief: `grep -n "design-draw\|sets of sections" docs/workflow/implementation.md` prints nothing, and neither the preconditions of §1 nor the list of what the plan's section settles (§3) names it. `docs/parity/ferrum-view/plan.md` "Implementation" has it for this crate. **Verified.**

### R17 (b) `docs/workflow/implementation.md:46`
> "They are written in the skeleton." ("They": the contract trait and its deterministic fake, item 1)

**Other side.** `docs/parity/ferrum-view/plan.md:317`: "**F, the fake**, after U2's code. A `test-writer` writes `ferrum-view-fake`", while the skeleton is U0's, by an `implementer`; `docs/parity/ferrum-view/design.md` §11.1: "The test-writer writes it, and the implementer cannot (`.claude/hooks/guard.py`)". Decision: `docs/decisions/ferrum-view.md` "2026-12-31 · S5 call 17: how the implementation runs" ("the fake surface comes after the styles"; "an `implementer` may not write the fake"). **Verified** between brief, plan and design.

### R18 (b) `docs/workflow/implementation.md:43`
> "Items whose disposition is `CONTRACT` need a trait before code: the layout contract (D4) in `ferrum-view`, the syntax abstraction (D3) in `ferrum-language`, the command interface (D5) where commands need the view."

**Other side.** `.claude/rules/decisions.md` D5: "`Command` is `dyn Fn(&EditorView) -> bool + Send + Sync`; `command_from_state` makes one of a `StateCommand`. A command that needs a view is tested on an `EditorView` over the fake surface". So D5 is decided, needs no trait and no fake of its own, and is `ferrum-view`'s. Record: `docs/decisions/foundation.md` "2026-12-30 · D5, second part: the command that receives a view". **Verified.**

### R19 (b) `.claude/rules/rust-crates.md:13` (Architecture 2)
> "Geometry and input reach the foundation only through traits the foundation defines."

**Other side.** `.claude/rules/decisions.md` D8: "A surface delivers its platform's events through entry points the core defines"; `docs/parity/ferrum-view/design.md:823`: "`view.input()` gives a `ViewInput<'_>`, which holds every entry point", methods the surface calls, not a trait it implements. Only geometry and the core's orders go through the trait (`Surface`, `design.md:766`). `docs/foundation/ferrum-foundation.md:128` says the same as the rule: "→ state (layout/input via traits)". **Verified.**

### R20 (b) `.claude/rules/rust-crates.md:32` (Architecture 6)
> "cm6 `@internal` items stay `pub(crate)`."

**Other side.** `.claude/rules/decisions.md` D15: an `@internal` member that cm6's tests or the fixtures read is the type's `Debug` implementation (a debug format), or "is exposed only in a `#[doc(hidden)] pub mod __test`, compiled under the cargo feature `__test`". The sentence has no exception; the one before it ("or an approved decision adds them") can be read as giving it. **Verified** as two texts.

### R21 (b) `docs/foundation/ferrum-foundation.md:195` and `docs/decisions/README.md:8`
> `:195` "A decision taken is written in `.claude/rules/decisions.md` under its id, its record with the reasoning in `docs/decisions/foundation.md`"; `README.md:8` "`docs/decisions/foundation.md` | what reaches beyond one crate: D1–D10"

**Other side.** D4's record is in `docs/decisions/ferrum-view.md` "2026-12-30 · D4 confirmed" (with the four S5 entries it names), as the foundation's own D4 line says; `grep -n "^## .*D4" docs/decisions/*.md` finds no entry of `foundation.md`. **Verified.**

### R22 (a) `docs/workflow/specification.md:58-83` (§4, the list of deliverables)
> "All in `docs/parity/<crate>/`. The JSON Lines files under `raw/` and `fixtures/` are the only copy of each fact", then the list of files

**Other side.** `git ls-files docs/parity/ferrum-view/raw` holds 35 files of kinds the list and the schemas do not name, committed by this stage: `units.jsonl`, `functions.jsonl`, `used_by.jsonl`, `untyped.jsonl` and, per chunk, `<chunk>-skeleton.jsonl`, `<chunk>-blind.jsonl`, `<chunk>-mutants.jsonl`. The same brief has workers write into some of them without naming the file: §8 item 6 (a `survived` row, its `equivalent`), §5 item 9 ("where the crate's S1 wrote unit facts"), §8 item 2 ("the package's branch skeleton"; the blind list). `grep -n "mutants.jsonl\|units.jsonl\|functions.jsonl\|skeleton.jsonl" docs/workflow/specification.md` prints nothing. **Verified.** (The list's line range is that of the block.)

### R23 (c) `docs/workflow/specification.md:327` (Appendix A, the card's write paths)
> "Write only: docs/parity/[crate]/raw/[chunk]-*.jsonl, fixtures/[chunk].jsonl, oracle/cm6/[chunk]/, raw/[chunk].progress."

**Other side.** `docs/workflow/specification.md:98` and `:134` (§4, §5 item 3): `raw/positions.jsonl` is written by "the chunk's `spec-auditor`, with each op it writes", a row per position of every op. The template that the next crate's card is made from leaves that file out of what the worker may write. **Verified.**

### R24 (a) `docs/workflow/evolution.md:53`
> "(M64, M65; E144, E145 measure the new form)"

**Other side.** Both are settled: `docs/progress/ledger.jsonl:1114`, E144 "confirmed" (2026-12-15), and `:2126`, E145 "revised" (2027-01-01). `docs/workflow/evolution.md` §7: the consultant "moves an "expected" line to its measured form". **Verified.**

### R25 (a) `docs/foundation/ferrum-foundation.md:141` (§4.2, the line of `ferrum-state`)
> "A first reading found no DOM dependency in it."

**Other side.** `ferrum-state` is specified, implemented and `CONFORMANT` (`docs/parity/ferrum-state/conformance.md`; `README.md:11`); the sentence still gives a first reading as its ground, and the header of the file calls what comes from one preliminary. Same kind as R3. **Verified** (the verdict's state from `README.md`, not read whole).

### R26 (b) `docs/workflow/README.md:23`, `docs/workflow/conformance.md:80` (G4), `docs/workflow/implementation.md:24`, `.claude/rules/rust-crates.md:37`
> `README.md:23` "An improvement that changes a behavior of cm6 is written once as a patch to cm6 in the harness (`docs/parity/<crate>/oracle/improvements/<row id>/`) … writes, for each one whose result changes, the changed output (`fixtures/improved/<row id>.jsonl`)"; `conformance.md:80` "A fixture listed in `fixtures/improved/<row id>.jsonl` is compared with the output recorded there … where the row has a patch of cm6 (`oracle/patches/<row id>.patch`) …"

**Other side.** `docs/decisions/ferrum-view.md` "2026-12-31 · S5 call 16 (3): one reference for "cm6 as Ferrum is" …": one patch for all of it, `oracle/ferrum-page/cm6.patch`, and "A fixture whose output it changes is compared with the output under the patch". `docs/parity/ferrum-view/design.md:301`: its list, `oracle/ferrum-page/fixtures.jsonl` (868 rows by `wc -l`), holds deviations and the improvements made with the design together; `docs/parity/ferrum-view/plan.md:279`: such a row "is counted from that list, not from `fixtures/improved/`". `docs/parity/ferrum-view/fixtures/improved/` does not exist. `grep -n "ferrum-page" docs/workflow/{README,specification,implementation,conformance,evolution}.md` prints nothing, so G4 as written compares those 868 fixtures with the plain recording; the file list of `specification.md` §4 does not name the directory either. **Verified** (the plan of the crate settles it for the implementation; the conformance brief has no such pointer).

### R27 (c) `docs/foundation/ferrum-foundation.md:225` and `:226`
> `:225` "GPUI: desktop only, fastest path to a real window"; `:226` "GPUI has an experimental iOS port and none for Android"

**Other side.** The two rows stand one above the other; the second was written on 2026-12-31 (`docs/decisions/ferrum-view.md` "Between S5 calls 17 and 18 (3)"). **Verified** as two texts; whether the port makes "desktop only" false in substance was not checked against GPUI.

## Figures that 9c43f772 replaced and that still stand

- *In this part:* `docs/workflow/README.md:117` (R6: the role factors 1.4 and 1.3, the cuts at 140,000 and 200,000 as the general rule; also "1.05 with the browser chunks' 1.3", a factor this document defines nowhere) and `docs/workflow/evolution.md:51` (R5). No 430,000 and no "times 1.3, times 1.8" in the part.
- *Outside it, met while checking, not reviewed (the `crate` reader's file):* `docs/parity/ferrum-view/plan.md`, by search: "times 1.3" at `:60`, `:65`, `:132`, `:174`, `:177`, `:181`; "times 1.8" at `:196`, and `:353` for the implementation's own constants; the cuts at 200,000 or 140,000 at `:64`, `:65`, `:97`, and `:375` ("A run above 200,000 before the factor is not cut further where a cut would only repeat the fixed part"). Most are rows of finished steps; `:353` and `:375` belong to the stage to come.

## For E194 and E248

- E194 (a row of `tools/README.md` or a docstring that states what the tool does not do): none met. Only the rows and docstrings that other findings needed were read, so this says nothing of the rest.
- E248 (a merged run's section still in a card): none met. No card was read whole.

## What was read

**Read whole:** `docs/workflow/README.md`, `specification.md`, `implementation.md`, `conformance.md`, `evolution.md`, the header of `questions.md`; `docs/foundation/ferrum-foundation.md`; `CLAUDE.md`; `README.md`; `docs/decisions/README.md`; every file of `.claude/rules/`. None of the part was left unread.

**Read as the reference:** `docs/progress/*.md`; every entry of `docs/decisions/method.md` and of `docs/decisions/foundation.md` written since f7e910a6, whole. `docs/decisions/ferrum-state.md` has none. Not read whole: the verdict `docs/parity/ferrum-state/conformance.md`.

**Entries of `docs/decisions/ferrum-view.md` since f7e910a6.** Of 100, 18 read whole:
- 2026-12-17 · The specification stage's plan
- 2026-12-19 · The T1 review: what S1, S2 (a) and S4 write by reading now that the checker gives the rest
- 2026-12-19 · S1 dispositions (2): the drafts of D7 and D8
- 2026-12-19 · The S2 pilot review (1): Q34, Q36, M106, decoration-q1; the fix run
- 2026-12-20 · Q37: what a contracts row is keyed by, and the check that joins them
- 2026-12-24 · Q39: a unit that reaches the platform only through code not ported, and whose answer nothing kept reads
- 2026-12-24 · The behaviors of the decision and improvement rows; extension-q1, render-q1, render-q13, render-q14
- 2026-12-24 · Q41: the joins of the chunk files come after S4's matchers, not at S3
- 2026-12-25 · tooltip-q10: a unit's reach through code not ported is given, call by call, in the `via` of a contracts row
- 2026-12-25 · Q154: the text classes of a behavior whose every position is 0
- 2026-12-30 · The combinations pilot review; Q188
- 2026-12-30 · D4 confirmed
- 2026-12-30 · S5 call 9 (1): D7's Rust form: what a theme can say, which rule wins, who works out a look
- 2026-12-31 · S5 call 16 (3): one reference for "cm6 as Ferrum is"; text typed under `\r\n`; two cursors and an input method
- 2026-12-31 · Between S5 calls 16 and 17 (1): an update made while another prepares; Q216
- 2026-12-31 · S5 call 17: how the implementation runs
- 2026-12-31 · Between S5 calls 17 and 18 (3): the contract read against Android and iOS
- 2027-01-01 · S5 call 18 (5): the specification of `ferrum-view` approved, with one producer run before S6

Read in part (the decision, its reasons in list form, its binding text):
- 2026-12-26 · Q158: a `MatchDecorator` `maxLength` below 0 is outside Ferrum's domain, and the `equivalent` of mutants 131 and 136 holds
- 2026-12-27 · Q173, Q175, Q176 and Q180: which inputs a survivor's case may use
- 2026-12-30 · S5 call 8 (2): `input`'s behaviors: the default insert, paste, the rectangle, a drop onto itself; the unit of compared lengths; values a thread shares
- 2026-12-30 · S5 call 10 (1): the render model, and what an application's own content is; Q29
- 2026-12-30 · S5 call 11 (1): what the matchers find, and with which engine; special characters, the active line, a widget's side

Not read, except title; a search of their "Binding text" line found no file of this part named:
- 2026-12-18 · T0 reopened; how far the work of the orchestrator at medium effort holds
- 2026-12-18 · What of S1, S2 (a) and S4 the TypeScript checker gives before any agent reads
- 2026-12-19 · S1 dispositions (1): what of F6 and F7 rests on no draft; Q24 and Q25
- 2026-12-19 · S1 dispositions (3): groups F1 and F2; Q4 to Q10
- 2026-12-19 · S1 dispositions (4): groups F3, F4 and F5; Q11 to Q23; Q31; every row's chunk
- 2026-12-19 · S2 chunks and figures; the runner's property 9; Q30
- 2026-12-19 · S1 dispositions (5): what D7 and D8 release; Q23, Q26 to Q28; the chunks `render` and `input`
- 2026-12-19 · The S2 pilot review (2): Q33; the fixtures of `view.cm6.004.d1`
- 2026-12-19 · The S2 pilot review (3): Q32 and Q35, the runner on real chunks
- 2026-12-19 · The S2 pilot review (4): the refit of the S2 figures, `tooltip` whole
- 2026-12-24 · Q38: a contracts row whose question reaches the platform in another chunk's unit names that unit
- 2026-12-24 · The chunks' questions before S3: which are answered now, and nine of them
- 2026-12-25 · S4 item 3's findings on the consultant's fields: `BlockGapWidget.estimatedHeight`, seven reasons, Q29's reach; Q152
- 2026-12-25 · S4 items 3 and 4: the second sample, the uncrossed claims, item 4
- 2026-12-26 · The T8 review: the survivors, not the fallback
- 2026-12-26 · Q157: the survivors' pilot is two runs, and its verifier reads both
- 2026-12-26 · Q161: `Decoration`'s kinds are closed in Ferrum, and the pilot verifier's two lows do not reopen the step
- 2026-12-26 · Q166, for the survivor runs: a difference only the browser's error report shows is a case
- 2026-12-27 · Q172, Q174, Q177, Q178 and Q179: three cases owed, four improvements recorded
- 2026-12-27 · Q181 and Q182: a text on a branch no input reaches; the missed-compositionend work-around stays not ported
- 2026-12-30 · The second sample's three `reason` mismatches
- 2026-12-30 · The second sample's `DROP` equivalents
- 2026-12-30 · Equivalents resting on a step not run
- 2026-12-30 · S5 (1): how S5 is split into calls
- 2026-12-30 · S5 call 1: S4's outcomes and the combination fixtures; Q189 to Q194
- 2026-12-30 · S5 call 2 (2): the throws D13 for the view settles; Q85, Q104, Q113, Q124, Q129, Q135, Q184, `view.imp.025`
- 2026-12-30 · S5 call 2 (3): a view after `destroy`; Q152, Q196, Q88
- 2026-12-30 · S5 call 3: D4 (1), the view's size, the window, line heights and coordinates; Q49, Q57, Q58, Q59, Q91, Q99, Q171
- 2026-12-30 · S5 call 4 (1): D4 (2), layers, tooltips, panels, dialogs and gutters; Q76, Q153, Q197; Q198 placed
- 2026-12-30 · S5 call 4 (2): where cm6's geometry in layers and gutters is worse than it could be; Q60, Q61, Q62, Q66, Q94, Q163
- 2026-12-30 · S5 call 5 (1): D4 (3), what the contract carries, the walk of `scrollRectIntoView`, character bounds; Q86, Q87, Q123, Q127, Q128
- 2026-12-30 · S5 call 5 (2): coordinates beside widgets, and a block wrapper's spacing; Q136, Q137, Q145, Q146, Q148
- 2026-12-30 · S5 call 5 (3): the figures of calls 6 to 18, and what every call reads of this file
- 2026-12-30 · S5 call 6 (1): D4 (4), where bidi order is computed; Q96, Q100, Q165; `view.imp.013`
- 2026-12-30 · S5 call 6 (2): motion and isolates on mixed-direction lines; Q70, Q90, Q95, Q97, Q101, Q102, Q164, Q195
- 2026-12-30 · S5 call 7 (1): a drag's goal column, click ranges in atoms, the `_any` key name, the tab-focus duration; Q1, Q106, Q118, Q160, Q169
- 2026-12-30 · S5 call 7 (2): composition, the text of an update, `editable`, the focus at a press; Q103, Q109, Q111, Q121, Q122, Q170, Q183
- 2026-12-30 · S5 call 7 (3): what a press cm6 leaves unprevented does; input-q13
- 2026-12-30 · S5 call 7 (4): the flags of `browser.ts`, the Mac rule of key names, the list from the `compositionend` replay; Q89, Q182
- 2026-12-30 · S5 call 7 (5): D8's Rust form: entry points, events, the text-input protocol; `view.imp.002`; §3.6 against the first surfaces
- 2026-12-30 · Q193 reopened: the browser runner waits for two rendering frames after each input
- 2026-12-30 · S5 call 8 (1): the contract rows and mutant rows call 7's `DROP`s left behind; what extensions hear of a composition; Q201
- 2026-12-30 · S5 call 9 (2): the blink period, a layer's classes and stacking, theme names, and whose themes an editor shows
- 2026-12-30 · S5 call 10 (2): widgets that are kept or rebuilt, lines and wrappers that lose their look, and what a client may put in a layer
- 2026-12-30 · S5 call 11 (2): heights that are guessed, very tall documents, and an editor changed while hidden
- 2026-12-30 · S5 call 11 (3): panels that were shown before, a dialog's answer, gutters while scrolling, documents of a billion characters
- 2026-12-30 · S5 call 12 (1): tooltips: arrows, boxes that are shared, stacking, and a hover source that answers later
- 2026-12-30 · S5 call 12 (2): scrolling to new text, a cursor off screen, text that jumps while it is read, and updates that reach no one
- 2026-12-30 · S5 call 12 (3): what a press does when cm6 leaves it to the browser: on the selection, on a widget, after a touch
- 2026-12-30 · S5 call 13 (1): the view, who holds it, and what happens when it closes from inside
- 2026-12-30 · S5 call 13 (2): what an application implements, how things are compared, and names; Q2, Q3
- 2026-12-30 · S5 call 13 (3): commands and events; Q202, D5
- 2026-12-30 · S5 call 13 (4): the surface in Rust
- 2026-12-30 · S5 call 14 (1): what fails, how, and with which message
- 2026-12-30 · S5 call 14 (2): what the view shows about five open rows of `ferrum-state`
- 2026-12-30 · S5 call 14 (3): what stands in for a screen in the tests, and what the fixtures cannot show
- 2026-12-30 · S5 call 14 (4): what cm6 does only because of the browser, and who keeps a resolved look
- 2026-12-31 · S5 call 15 (1): a line break the tests could not see, a double click after a touch, two rows out of date; Q198, Q206, Q207
- 2026-12-31 · S5 call 15 (2): what the tests do with each recorded program; another browser's results
- 2026-12-31 · S5 call 16 (1): eight looks a browser computes in another way than the design said; Q208 to Q215
- 2026-12-31 · S5 call 16 (2): what the tests do with each recorded program of `input` and `render`
- 2026-12-31 · S5 call 16 (4): the programs that kill a survivor (Q200), and thirteen parts of cm6 that nothing specified
- 2026-12-31 · Between S5 calls 16 and 17 (2): a position kept while the application's code runs; Q217
- 2026-12-31 · Between S5 calls 16 and 17 (3): what is drawn after a widget's clean-up fails; Q218
- 2026-12-31 · Between S5 calls 17 and 18: the platform's copy of the text is always the document's; Q219 to Q224, `view.imp.099`
- 2026-12-31 · Between S5 calls 17 and 18 (2): what was let through about phones; a selection the platform makes
- 2026-12-31 · Between S5 calls 17 and 18 (4): line blocks kept past a change of decorations (Q225)
- 2026-12-31 · Between S5 calls 17 and 18 (5): what a surface reports, left out of the specification
- 2026-12-31 · Between S5 calls 17 and 18 (6): where a composed word goes when its text was replaced
- 2026-12-31 · Between S5 calls 17 and 18 (7): text selected in an editor without the focus; "Select all" of a long note; Q226, Q227
- 2026-12-31 · Between S5 calls 17 and 18 (8): what a surface reports, as the runs show it; Q228, Q229, Q230
- 2026-12-31 · Between S5 calls 17 and 18 (9): lines the core keeps of a unit that is left out
- 2026-12-31 · S5 call 18 (1): eight sentences of the design that were wrong or stopped short; Q233
- 2026-12-31 · S5 call 18 (2): what an input handler hears, and the first pixels of a tall note; Q231, Q232
- 2026-12-31 · S5 call 18 (3): the units left out that the design names
- 2026-12-31 · S5 call 18 (4): decisions read again against behaviors corrected since, and which unit writes what call 17 did not know of
- 2027-01-01 · Between S5 and S6 (1): a view that stops being editable, a note that fails to open, what asks for a measure; Q234 to Q238

A rule of these entries that contradicts a file of the part without naming it in its binding text would be missed here.

**Counts by letter:** (a) 8, (b) 7, (c) 11, (d) 0, (e) 0, (f) 1; 27 in all.
