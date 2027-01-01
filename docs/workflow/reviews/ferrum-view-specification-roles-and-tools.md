# Coherence review: `ferrum-view`'s specification, part `roles and tools`

- **Line numbers refer to:** 25dc2849.
- **Stage:** the specification of `ferrum-view` (S0 to S5; approval 8e94b515). Start commit f7e910a6.
- **Part:** roles and tools.

Quotes are cut with `…` where a line runs long.

## Findings

### R1 (a): the working map lists decided foundational decisions as open
- **Text.** `.claude/skills/ferrum/SKILL.md:37`: "Foundational decisions D3 (syntax backend), D4 (layout contract), D7 (style model), D8 (input, IME, accessibility) and the rest of D5 are open; D1, D2, D6, D9, D10 and D5's `StateCommand` are decided".
- **Other side.** `.claude/rules/decisions.md:15` (D4), `:16` (D5, with the view-receiving `Command`), `:18` (D7), `:19` (D8) hold all four. `docs/foundation/ferrum-foundation.md:203` ("D4 … Decided 2026-12-30"), `:205` ("the view-receiving `Command`, 2026-12-30"), `:209` and `:211` ("Decided 2026-12-19"). Of the list, only D3 is open (`ferrum-foundation.md:201`).
- **Status.** Verified.

### R2 (c): the working map's list of agents lacks two
- **Text.** `.claude/skills/ferrum/SKILL.md:53` lists ten agents of `.claude/agents/`, `consultant` to `translator`.
- **Other side.** `ls .claude/agents/` has twelve: `showcase-writer.md` and `showcase-reviewer.md` are not in the list.
- **Status.** Verified.

### R3 (a): the hook after a compaction no longer prints all the orchestrator's rules
- **Text.** `.claude/skills/ferrum-run/SKILL.md:14`: "After a compaction a hook prints this skill's rules, the progress files and the maintainer's intent as they stand then". `.claude/hooks/session_refresh.py:2` and `:9-14` say the same.
- **Other side.** The rules part of the skill is 10,186 characters and the hook cuts at `CAP = 9500` (`.claude/hooks/session_refresh.py:30`, `:81`). Calling the hook's own `rules()` on the tree gives 9,367 characters that end inside item 8 ("… after the pilot unit, when a stop-loss fires,") with "[cut at the hook's limit: Read .claude/skills/ferrum-run/SKILL.md]". The rest of item 8 and items 9, 10 (the end-of-stage review) and 11 are not printed. The printed text does tell the session to read the file.
- **Status.** Verified.

### R4 (b): which estimate the watcher takes when a card's estimate differs from the plan's figure
- **Text.** `.claude/skills/ferrum-run/notes.md:13`: "A plan's figure for a step is the estimate the watcher takes (`--estimate`, or the card's own estimate where lower)" (M101, 2026-12-17).
- **Other side.** `docs/workflow/README.md:117` ("Budgets", written with M111 in 399d6558, 2026-12-21): "A plan's figure is the price the orchestrator checks a card's estimate against, and a card whose estimate exceeds it says so and takes the estimate; the watcher's report line is 1.5 times that estimate, never the figure itself". For a card estimated above its figure the two give different lines.
- **Status.** Verified.

### R5 (c): whether a worker can be resumed from another session
- **Text.** `.claude/skills/ferrum-run/notes.md:15`: "A worker cut by the usage limit can be resumed with `SendMessage` only from the session that launched it … then its undone part goes to a fresh run" (2026-11-27).
- **Other side.** `docs/workflow/README.md:205`: four `verifier` runs "cut by a usage limit under 2.1.339 and resumed with `SendMessage` from a new session under 2.1.358". `tools/README.md:44` and `tools/ledger.py --help` (`watch`) handle "a worker resumed from another session". `docs/workflow/README.md:188` and `:196` still say "only from the session that launched it", and `:188` cites this note.
- **Status.** Verified that the texts disagree. Whether it works at the installed version was not tried.

### R6 (a): the size at which a consultant call compacts
- **Text.** `.claude/agents/consultant.md:148`: "a call that compacts (every call past about 270,000 tokens of context here)" (written in ddfd620d, 2026-12-20, before M110).
- **Other side.** `.claude/hooks/compact_brief.py` (`SOFT` 250,000, `HARD` 400,000) and `docs/workflow/README.md:126`: a compaction comes at the first safe point from 250,000, and at 400,000 whatever the point (`docs/decisions/method.md` "2026-12-24 · M113").
- **Status.** Verified.

### R7 (c): "every definition sets `high`"
- **Text.** `.claude/agents/showcase-writer.md:7` and `.claude/agents/showcase-reviewer.md:7`: `effort: medium`. `.claude/skills/ferrum-run/notes.md:26` says the two definitions hold it, by the maintainer's instruction.
- **Other side.** `docs/workflow/README.md:129`: "Every definition sets `high` (`.claude/agents/*.md`; the `translator` `medium`)".
- **Status.** Verified. The text that differs from the tree is on the `method` part's side.

### R8 (a): the Node version
- **Text.** `tools/README.md:3`: "Node 22, `tsx`, Python 3." `tools/showcase.py --help`, `shots`: "Needs Node 22".
- **Other side.** `node --version` prints `v24.24.0` here, and `docs/workflow/README.md:109` says "Node is not pinned".
- **Status.** Verified for this machine. "Needs Node 22" may be meant as a minimum: suspected.

### R9 (d): rows of `tools/README.md` that hold trial records, timings and replaced behavior
- **Rule.** `tools/README.md:5`: "A row states what the tool does now: the trial that showed it … is in the record of the decision that adopted it …, and a behavior a change replaced leaves the row (`tools/check_refs.py` `TRIAL`)". `python3 tools/check_refs.py .claude tools --quiet` prints 0 findings on these rows.
- **Text.**
  - `tools/README.md:37` (`spec_mutants.py`): "Trials on 2026-12-25 (`.scratch/t8/`): (1) 20 mutants of `heights` drawn with seed 20261226 … (2) of item 3's six high cases … (E280 refuted …) … the trials found and fixed: …", and "(seen on two rows made false on purpose)".
  - `tools/README.md:29` (`browser.ts`): "`spec_check --chunk heights` 88 s against 297 s with one page, T5 on 2026-12-19", "about 40 ms a program against 0.4 ms in a shared realm on 2026-12-19", "`heights`' 281 programs merged 567 calls of `heightMetrics` into 2", "Property 3, on 2026-12-19: …".
  - `tools/README.md:53` (`oracle_patch.py`): "and none before the fix (2026-12-25, T8)", "where the replay failed on the import before (2026-12-30)".
  - `tools/README.md:33` (`page_probe.ts`): "Generalized on 2026-12-19 from the runner … the same output, byte for byte".
  - `tools/README.md:23` (`stage_chunk.py`): "Trial at the first merge after it …: what it stages equals the chunk's lines in `git diff`".
  - `tools/README.md:40` (`spec_check.py`): "84 seconds for `ferrum-state` on 2026-11-13, 172 seconds in a cloud session on 2026-11-14".
- **Status.** Verified.

### R10 (e): scratch files named as the source of a statement
- **Text.** `tools/README.md:37`: "per case in `.scratch/t8/trial2-reading.md`". `.claude/skills/ferrum-run/notes.md:12`: "(`.scratch/showcase/step4-timelines.md`, 2026-12-17)".
- **Other side.** `.scratch` is gitignored (`git check-ignore .scratch`), so a clone has neither file, and no command that rebuilds them is given. Neither text asks the reader to open the file; each names it as the place the cases or the measurement are.
- **Status.** Verified.

### R11 (c): `tools/README.md:30` leaves an op out of the page's ops
- **Text.** The row of `tools/cm6/page.ts` lists "the ops of the page (`clock.advance`, … `page.resize` …, `page.visualViewport` …)" and no `page.media`.
- **Other side.** The header of `tools/cm6/page.ts` documents `page.media {media}`, and `tools/cm6/browser.ts:283` performs it.
- **Status.** Verified.

### R12 (c): the platforms of `tools/cm6/page_probe.ts`
- **Text.** `tools/README.md:33`, the tool's header and its usage line give `[linux|mac|windows]`.
- **Other side.** The code hands the argument to the runner's `page(platform)` with no check of its own, and `tools/cm6/browser.ts:56` `PLATFORMS` holds seven: linux, mac, windows, android, ios, safari, gecko.
- **Status.** Verified by reading; no page was opened.

### R13 (c): what `conf_check g9` and `recheck --class` do, in the row and in the docstring
- **Text.** `tools/README.md:51`: "the dependency tree and licenses (G9)"; its `recheck` classes are H, I and C1 to C3.
- **Other side.** `python3 tools/conf_check.py --help`: `g9` also builds "the phone targets' build (D18)" (`tools/conf_check.py:779` `PHONES`, `:799`), and `recheck --class D` is the improvement delta's draw, rows `raw/recheck-delta.jsonl`.
- **Status.** Verified.

### R14 (c): `--help` does not print every tool's docstring
- **Text.** `tools/README.md:5`: "each tool's docstring, which `--help` prints …, lists them all and is the reference where the two differ".
- **Other side.** `python3 tools/cm6/setup_harness.py --help` prints argparse's usage alone, with no word on what `--patches`, `--npm` or `--dir` do, which its docstring explains. `python3 tools/render.py --help` prints its usage alone. `python3 tools/cm6/make_font.py --help` ends in `ModuleNotFoundError: No module named 'fontTools'` outside the venv its docstring builds.
- **Status.** Verified.

### R18 (c): the `verifier`'s definition does not name the design sample among its outputs
- **Text.** `.claude/agents/verifier.md:25`: "Write where your card says: your outcome rows of a specification's sample (`raw/verify-<part>.jsonl`), your section of `verification.md`, or your verdict rows." Its description (`:3`) lists rows, tests and verdicts as what it checks.
- **Other side.** `docs/workflow/specification.md:266` (item 7 of its "Verification") gives a `verifier` the units of `design.md` and `raw/decisions.jsonl`, whose rows go to `raw/verify-design/outcomes.jsonl` or `raw/verify-design/<name>/outcomes.jsonl` (`tools/spec_verify.py --help`, `design-check`). The guard's pattern admits that path: `python3 .claude/hooks/guard.py paths verifier docs/parity/ferrum-view/raw/verify-design/outcomes.jsonl` gives 0 outside.
- **Status.** Verified.

### R19 (c): a `spec-auditor`'s report and its own size
- **Text.** `.claude/agents/spec-auditor.md:27`: the report gives counts, unfinished ids, questions and findings "(the ledger measures your size; you cannot read it)".
- **Other side.** `docs/workflow/specification.md` Appendix A, "Final report": "… the five most important findings with ids, tokens if known."
- **Status.** Verified.

### R20 (a): `tools/gates.py` signs its commits with the earlier model
- **Text.** `tools/gates.py:193`: every gate's commit carries "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" (written in c4f53632, 2026-12-15).
- **Other side.** The work runs on Opus 5.6 (`docs/decisions/method.md` "2026-12-30 · The interval review before S5 call 8", point 1), and the session's commits since carry "Claude Opus 5.6" (`git log -3 --format='%(trailers:key=Co-Authored-By)'`). The line is in the code, not in the docstring or `--help`.
- **Status.** Verified.

## For E194: rows and docstrings that state a behavior the code no longer has

### R15 (a)/(c): `tools/spec_check.py`'s docstring says an unreached branch does not fail
- **Text.** `tools/spec_check.py:109-110`: "Exit status 1 when a check fails; an unreached branch is a fact to judge, not a failure."
- **Other side.** The same docstring: "Every site still unreached must have its reason, and the run fails on each that has none" (M119). The code does so (`coverage_missing`, `:503`, called at `:877`). `tools/README.md:40` agrees with the code: "a failure for each unreached site that …".
- **Status.** Verified.

### R16 (a)/(c): `tools/chunk_checks.py`'s docstring refuses a contracts unit of another chunk's scope
- **Text.** The docstring, check 5: "Fails on … a `units` entry that is no unit of the chunk's scope".
- **Other side.** The code fails only on a unit in no chunk's scope: `bad_unit` is the named units not in `every`, and the comment above it says "Q38: a row of this chunk's item may name the unit of another chunk's scope". `tools/README.md:41` agrees with the code.
- **Status.** Verified.

### R17 (a)/(c): `tools/chunk_checks.py`'s docstring has neither meaning of `kept`
- **Text.** The docstring, "The scope": a unit is in scope "… unless its line in raw/units.jsonl is disposed DROP". Check 5 gives the contracts rows as `item_id, units, question, logic, fake` and names `kept: false` only in the paragraph on `via`.
- **Other side.** `scope()` and `kept()`: a unit disposed DROP whose line has `kept` is in the scope with the branch entries of those lines. `contracts_check()` fails on a `kept` other than `false` and on `kept: false` with an `item_id` (Q39). `tools/README.md:41` states both; line 5 of that file makes the docstring the reference.
- **Status.** Verified.

### R21 (a)/(c): "the two checks" of a chunk are five
- **Text.** `tools/spec_check.py:12-13`: with `--chunk` "it also runs the skeleton join and the text classes of tools/chunk_checks.py on each chunk named (with --no-run, the join alone)". `tools/README.md:40`: "the two checks of `tools/chunk_checks.py` on each chunk named (the join alone with `--no-run`)". `tools/chunk_checks.py:3-4` speaks of "the two checks of T3" and says "tools/spec_check.py runs both"; the docstring of its `check` says "Prints both checks".
- **Other side.** `tools/chunk_checks.py` `check` runs the join, the behavior ids (check 3), the rows (4) and the contracts (5) in every call, and the text classes unless `text` is false. `tools/spec_check.py:919` calls it with `text=run`, so `--no-run` leaves out the text classes alone. The same docstring of `chunk_checks.py` lists the five further down.
- **Status.** Verified.

### R22 (c): failures of `tools/spec_check.py` that its row states and its docstring does not
- **Text.** `tools/README.md:40` states a failure for a registered test case with no row and a row no case matches (M104), for a generator `order.json` names twice or a list that does not start with its list at `HEAD` (M129), and for a generator that draws from `Math.random` or from a PRNG that does not read `ORACLE_SEED_SALT` (Q156).
- **Other side.** The code does each (`tools/spec_check.py:619`, `:639`, `:678`). The docstring names none: a search of its text for `M104`, `M129`, `Math.random` and `ORACLE_SEED_SALT` finds nothing. `tools/README.md:5` makes the docstring the reference where the two differ.
- **Status.** Verified. The docstring lacks these behaviors; it states none of them wrongly.

## For E248: a merged run's card section still standing

- **In the cards of `ferrum-view` and `ferrum-state`: none met.** `grep -n Redoes` finds no run's section in `docs/parity/*/cards/*.md`, and `python3 tools/check_refs.py` on both directories and on `docs/showcase/cards` prints 0 findings. The cards' content is the `crate` part's.

### R23 (a): one in a card of the showcase
- **Text.** `docs/showcase/cards/showcase-reviewer.md:13`: "## Step 10, run R10c: the last reading (M102)", with `**Redoes:** 9`. It asks its reader to check the list in `.scratch/showcase/s10b-sentences.md`, which a clone lacks.
- **Other side.** That run is the ledger's step `10c` of crate `showcase` (`docs/progress/ledger.jsonl:1199`, 2026-12-17). `docs/workflow/README.md:141`: "A run's section leaves the card in the commit that merges the run". `check_refs`' `CARD` reads "a run's section of a crate's card", so it does not report this one. E248's measure counts the cards of `ferrum-view` alone.
- **Status.** Verified. The file is in no reader's part.

## The figures 9c43f772 replaced in `docs/workflow/README.md` §5 "Budgets"

None stands in the files of this part. Searched over `.claude/agents/`, `.claude/skills/`, `.claude/hooks/`, `.claude/settings.json`, `tools/README.md`, `tools/*.py` and the sources of `tools/cm6/`: the factors 1.4 and 1.3, 140,000, 200,000, 430,000, "times 1.3", "times 1.8". The one figure met is 200,000 in `tools/conf_check.py:1345`, `:1789`, `:1790` and `:1873`, and in its row (`tools/README.md:51`): a stratum of `ferrum-state`'s re-check, by the size its runs had, not a cut.

## Files read whole

- `.claude/agents/`: the twelve definitions.
- `.claude/skills/`: `ferrum-run/SKILL.md` and `notes.md`, `ferrum/SKILL.md`, `mirrors/SKILL.md` and its `package.json`, `consultant-context/SKILL.md` and `part.py`.
- `.claude/settings.json`; the docstrings of every hook.
- `tools/README.md`; the docstring and `--help` of every `tools/*.py`; the docstring or header of the tools under `tools/cm6/`.

**Not read whole.** The `mirrors` scripts `fetch_mirrors.py`, `fetch_pages.py` and `fetch_web.py` (docstrings only) and its `package-lock.json` (not read). `.claude/hooks/ptbr_sync.py` past its first 60 lines. `tools/cm6/used_by-trial/README.md` past its first 3,000 bytes. A tool's code was read only where a finding cites it.

**References not read.** `.claude/rules/rust-naming-decisions.md`; `docs/parity/ferrum-state/conformance.md`.

## Decision entries since the start commit

`docs/decisions/method.md`, read whole (34):
- "2026-12-18 · M103 · The effort of a ledger row is read from the transcript"
- "2026-12-18 · Proportion; the showcase paused"
- "2026-12-19 · The method review at S1 dispositions"
- "2026-12-19 · The method review at the S2 pilot review; M105; browser chunks in specification.md §5 item 3"
- "2026-12-20 · M107 · No run stops for its size; a worker's line checks that it progresses"
- "2026-12-20 · The interval review of the method is printed by the ledger when it is due"
- "2026-12-20 · What a run's compaction keeps: instructions to its summary, and no orchestrator text in a worker"
- "2026-12-20 · The second interval review of `ferrum-view`'s S2"
- "2026-12-21 · M110 · A run's context is compacted at a safe point, from 250,000, and at 300,000 whatever the point"
- "2026-12-21 · M111 · A worker reports at 1.5 times its estimate and is resumed in its own context"
- "2026-12-24 · A flaw on the maintainer's side is pointed out; M110 rested on one"
- "2026-12-24 · M113 · Compaction is set off by a safe point; the ceiling is the method's, at 400,000"
- "2026-12-24 · The fifth interval review of `ferrum-view`'s S2; M114"
- "2026-12-25 · M116 · A resumed worker's lines are set by the watcher from its own measure"
- "2026-12-25 · M117 · A file that every chunk's rows share is written only by the run of every chunk"
- "2026-12-25 · The sixth interval review of `ferrum-view`'s S4; M119"
- "2026-12-25 · M122 · What the whole `spec_check` prints about branches"
- "2026-12-25 · M120 · A coverage reason that becomes untrue fails the whole `spec_check`"
- "2026-12-25 · The interval review during `ferrum-view`'s S4 item 4"
- "2026-12-27 · The interval review after `render` part 4; M125"
- "2026-12-27 · The interval review after `input` part 2; M127"
- "2026-12-27 · The review at the survivors' last merge"
- "2026-12-27 · M129 and M130 · Two defects only the whole check saw"
- "2026-12-29 · The interval review at the second sample's `drawn-2` merge"
- "2026-12-30 · M132 · The model that serves the work"
- "2026-12-30 · The interval review at the combinations rollout's `heights` merge"
- "2026-12-30 · Opus 5.6 and mathematics"
- "2026-12-30 · No level above `high`; the Opus 5.6 trial without its `xhigh` arm"
- "2026-12-30 · The interval review before S5 call 8: the Opus 5.6 trial, the checks that did not run, M134, M133, M109"
- "2026-12-31 · The interval review before S5 call 15: what a run on Opus 5.6 costs, the design read against cm6, and the defects since the last review"
- "2026-12-31 · M135: an input could reach the page before what the browser still had to deliver"
- "2026-12-31 · The interval review before *Design facts*: rules written from one case, and commands that open a page beside another"
- "2026-12-31 · The interval review at the approval of `ferrum-view`'s specification: the design is read whole, set by set, before code is written from it"
- "2027-01-01 · The end-of-stage review of `ferrum-view`'s specification, part (a)"

Read in part, the decision without all of its alternatives and checks (8):
- "2026-12-24 · The first interval review of `ferrum-view`'s S4"
- "2026-12-25 · M123 · What the measured sample of a specification reads, how it is drawn and split"
- "2026-12-25 · M121 · Pairs of the call graph that are no call at the unit"
- "2026-12-25 · The interval review during `ferrum-view`'s S4 item 3"
- "2026-12-26 · The interval review after four survivor runs"
- "2026-12-27 · M126 · Coverage that counts a never-run part of a line as run"
- "2026-12-27 · The interval review after `input` part 8"
- "2026-12-27 · The interval review after `heights` part 5"

Read by title and "Binding text" line only (20):
- "2026-12-20 · M108 · A (b) run writes its questions to its chunk's questions file, and corrects a text its fixtures show incomplete"
- "2026-12-20 · M104 · Generated test cases are listed by cm6's runner, and a check joins them to the catalog"
- "2026-12-20 · The interval review of `ferrum-view`'s S2"
- "2026-12-21 · M112 · A test row's `behaviors` is the one record of which cm6 test covers which behavior"
- "2026-12-21 · The third interval review of `ferrum-view`'s S2"
- "2026-12-24 · The fourth interval review of `ferrum-view`'s S2"
- "2026-12-24 · Q40 and M115: a page state cm6 reads is set by the runner, and a partly reached behavior names what it leaves"
- "2026-12-24 · The sixth interval review of `ferrum-view`'s S2, at the end of S2"
- "2026-12-25 · The second interval review of `ferrum-view`'s S4"
- "2026-12-25 · The third interval review of `ferrum-view`'s S4; M118"
- "2026-12-25 · The fourth interval review of `ferrum-view`'s S4"
- "2026-12-25 · The fifth interval review of `ferrum-view`'s S4"
- "2026-12-25 · The seventh interval review of `ferrum-view`'s S4"
- "2026-12-25 · The method review before `ferrum-view`'s S4 item 3"
- "2026-12-26 · The interval review at the survivors' pilot of `ferrum-view`'s S4"
- "2026-12-26 · The interval review after `view` part 3; M124"
- "2026-12-30 · M131 · Pairs of inputs no fixture crosses together"
- "2026-12-30 · The interval review after the second sample's `heights` fix"
- "2026-12-30 · The interval review at the combinations rollout's `render` merge"
- "2026-12-30 · M96's trial: half of it run, the other half ordered"

`docs/decisions/foundation.md` (9 entries) and `docs/decisions/ferrum-view.md` (100): none read whole, at most titles and binding lines. A rule of this part's files that one of them changed, with no title or binding line that shows it, would not be in this review.

## Counts

23 findings: (a) 6, (a)/(c) 4, (b) 1, (c) 10, (d) 1, (e) 1.
