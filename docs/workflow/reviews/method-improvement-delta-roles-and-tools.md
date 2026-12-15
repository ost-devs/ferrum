# Coherence review: `ferrum-state`'s improvement delta, part `roles and tools`

- **Line numbers refer to:** 1a88cc9. HEAD is now ae947b2, which adds one row to `docs/progress/ledger.jsonl` and nothing else (`git diff --stat 1a88cc9 ae947b2`), so the line numbers hold at ae947b2 too.
- **Stage:** the improvement delta of `ferrum-state`. It starts at 619f903 (release 0.1.0) and ends with the review that follows its step 5. Release 0.2.0 is made: the tag `ferrum-state-v0.2.0` is on origin.
- **Part:** roles and tools.
- **Reference read first:**
  - `docs/progress/ferrum-state.md`;
  - `docs/parity/ferrum-state/conformance.md`;
  - `.claude/rules/decisions.md` and `rust-naming-decisions.md`, with their diffs since 619f903;
  - every entry of `docs/decisions/method.md` and `docs/decisions/ferrum-state.md` written since 619f903 (M67 to M95, Q195 to Q233, the restated verdict's acceptance, and part (a)'s entries), each with its binding text.

The quotes below are cut with `…` where a line runs long.

## Findings

### R1 (b): the stop-loss for a continuation, in the skill, against M95
- **Text.** `.claude/skills/ferrum-run/SKILL.md:26` (item 7): "Stop a step … when a run written from a stopped run's account reaches its report line too (its card says `**Continues:**`, and `card_check` holds the next one to the stop-loss, M81)".
- **Other side.**
  - `docs/workflow/README.md:118` ("Stop-loss"): "when a run written from a stopped run's account ends with items of its card not committed (a continuation that passes its line with every item committed and its checks passing is merged as any other, its overrun in its row: M95)".
  - The decision is `docs/decisions/method.md`, "M95". Under the skill's text, a continuation that only reached its report line stops the step. Under M95, it is merged when every item is committed.
- **Status.** Verified.

### R2 (b)/(c): when the release mark is made
- **Text.** `.claude/skills/ferrum-run/SKILL.md:29` (item 10): after the review's three parts (a), (b) and (c), "Then the release mark (`docs/workflow/conformance.md` §4) where a verdict was accepted or restated. After the review, write the stage report …".
- **Other side.**
  - `docs/workflow/conformance.md:150`: the version and the entry are written "in one commit … before the next step of the crate starts".
  - `docs/parity/ferrum-state/plan.md:82`: "Then the release mark: the crate's version becomes 0.2.0 … ; then the end-of-stage review".
  - `docs/progress/ferrum-state.md` "Stage": the review comes "after the restated verdict (… accepted; release 0.2.0)".
  - The tree: `git ls-remote --tags origin` lists `refs/tags/ferrum-state-v0.2.0` (1ce07b1). The mark was made before the review, as the plan and the brief say, and not after part (c), as the skill says.
- **Status.** Verified.

### R3 (a): the size of the ledger's full report
- **Text.** `.claude/skills/ferrum-run/SKILL.md:50`: "The full report (`python3 tools/ledger.py report`, about 60,000 characters) is read by a step that needs one entry in full".
- **Other side.** `python3 tools/ledger.py report | wc -c` prints `95012` at HEAD.
- **Status.** Verified.

### R4 (b): a practice that is now method, kept in the notes
- **Text.** `.claude/skills/ferrum-run/notes.md:24`: "A gates run writes its outputs inside the repository (`.scratch/` for what is not committed), never only in the session's scratch directory, and each part's outputs are committed with their README row as soon as that part ends … (M84) (2026-12-14)".
- **Other side.**
  - `notes.md:3`: "A practice that becomes method moves to the workflow document it belongs to and is removed here."
  - M84 and M85 (`docs/decisions/method.md`, "M84 and M85") made it method. It is in `docs/workflow/README.md` §5 "Gates runs" (line 143) and in `tools/gates.py` (its docstring, lines 7–12).
- **Status.** Verified.

### R5 (b)/(a): `tools/at_commit.py`'s docstring describes per-script use, which M94 replaced
- **Text.** `python3 tools/at_commit.py --help` (its docstring):
  - "The tools take the repository root from their own path, so a gate run at a commit that is not HEAD needs a tree of that commit …";
  - "A gate script calls it once per commit, `w=$(python3 tools/at_commit.py <c> <dir> ... | tail -1)`, and removes the tree with `git worktree remove --force <dir>` at its end."
- **Other side.**
  - `docs/workflow/README.md` §5 "Gates runs" (line 143): a run of gates is a call of `tools/gates.py`, never a new script, always in a tree of `at_commit` (HEAD's when there is no `--at`). This is M94 (`docs/decisions/method.md`, "M94, E180 and the acceptance of ferrum-state's restated verdict").
  - `tools/gates.py:7`: "always in a tree of `tools/at_commit.py` at the commit the outputs name (M94): --at's, or else HEAD's".
  - `tools/gates.py:93`: "always a tree of its own (M94)".
  - `tools/gates.py:381` calls `at_commit.py` for every run.
- **Status.** Verified.

### R6 (a)/(c): `at_commit`'s row in `tools/README.md`
- **Text.** `tools/README.md:26`, Used in: "every gate run at a commit other than HEAD (a row's code commit, a rerun at an old commit), called by the gate's script".
- **Other side.** The same as R5: M94, `tools/gates.py:7`, `:93` and `:381`. Every gate run goes through `gates.py`, which calls `at_commit` at HEAD too, and no gate script calls it.
- **Status.** Verified.

### R7 (b)/(c): the `conf_check` row says `panics --reach` refuses a site in a foreign-trait impl
- **Text.** `tools/README.md:30` (the `panics --reach` part): "it fails on a public function or a site with no MIR body …, a site inside an impl of a trait the crate does not define, an `open` pair not listed …".
- **Other side.**
  - The decision is `docs/decisions/method.md`, "M78", whose last part reads "The refusal of a site inside such an impl goes".
  - `tools/README.md:25` (the `mir_graph` row): "a panic site inside such an impl is a site like any other".
  - The code of `panics --reach` (`tools/conf_check.py` around 3375–3440) holds no such refusal.
- **Status.** Verified.

### R8 (b)/(c): the `conf_check` row on `items` has no `IMPROVED`
- **Text.** `tools/README.md:30` (the `items` part) derives `DECIDED DEVIATION` "from a deviation row of the item or a `cm6 deviation:` line citing one, or sitting in the doc comment of the item's `cm6:` line", and names no `IMPROVED`.
- **Other side.**
  - The decision is `docs/decisions/ferrum-state.md`, "The restated verdict accepted, with Q233 and the label `IMPROVED`"; its binding text names `tools/conf_check.py` `items`.
  - `python3 tools/conf_check.py --help`, lines 105–109: "IMPROVED (a cm6 deviation line in its doc comment citing an adopted row of raw/improvements.jsonl; both: DECIDED DEVIATION + IMPROVED)".
  - The code derives it (`tools/conf_check.py` around 2165 and 2222).
- **Status.** Verified.

### R9 (c)/(b): the `conf_check` docstring says `round --close` fails where Q226 makes a row
- **Text.** `python3 tools/conf_check.py --help`, lines 183–186, on `round --close`: "fails on a CLOSED mutant line the runs did not catch, … and on a CLOSED branch or line the coverage lists as missed (M53)".
- **Other side.**
  - The decision is `docs/decisions/method.md`, the Q225/Q226 entry: a CLOSED branch or line that a complete coverage still lists is a row `closed:reopened`.
  - `tools/README.md:30` says the same ("instead of failing").
  - `tools/conf_check.py:2937–2942` adds the `closed:reopened` row. `tools/README.md:5` makes the docstring "the reference where the two differ", so the two give the one behavior two rules.
- **Status.** Verified.

### R10 (c): docstrings that leave out what a decision put in the tool
`tools/README.md:5`: "each tool's docstring, which `--help` prints, lists them all and is the reference where the two differ". The following are missing from what `--help` prints, while the code and the README row hold them:
- **`conf_check mutants-missed --timeouts <path>` (M86).**
  - Missing from the usage at `conf_check --help` lines 61–67.
  - It is in the function's docstring and code (`tools/conf_check.py:2440`, `:2443`, `:2455`) and in the README row (`tools/README.md:30`: "`… mutants-missed <dir> … [--rerun <dir>] … [--timeouts <path>]`").
- **`conf_check coverage` (Q226).**
  - `--help` lines 52–54 do not say that the coverage must come from a run whose `#[ignore]`d tests ran.
  - The code says it at `tools/conf_check.py:2889`.
- **`conf_check recheck --results` (M91/E180, M94).**
  - `--help` lines 114–125 do not say that each agreement names in `settled` every check its line cites.
  - The code fails on it (`tools/conf_check.py:1332–1335` and `:1757`: "each agreement names in `settled` every check its line cites, read for what it is cited for (M91, E180)").
- **`impl_check tree`, the `.scratch/` check of M68.**
  - `python3 tools/impl_check.py --help`, lines 8–14, gives `tree` without the check of a `.scratch/` path that a clone lacks.
  - `tools/README.md:16` has it.
- **`impl_check code` and ignored tests (M69).** `impl_check --help` does not give the rule for an ignored test. `tools/README.md:16` does: "`handoff` no longer fails on an ignored test that gives its reason …".
- **`impl_check row-gate`'s options.**
  - `impl_check --help`, line 26, gives `--later` and `--floor` as required in the usage.
  - The README row (`tools/README.md:16`) and the card rule (`docs/workflow/README.md:134`, "with no row … within a delta's batch, with `--later` and `--floor`") make them optional.

**Status.** Verified. Each item was read in the saved `--help` output, in the code at the lines cited and in the README row.

### R11 (c)/(a): `tools/mir_graph.py`'s docstring
- **Text.** The docstring of `tools/mir_graph.py`. Its rules of the walk cite only "ferrum-state's conformance plan, step 5 (a)" and M77. It says "Used by `tools/conf_check.py <crate> panics --reach`; not run on its own".
- **Other side.**
  - M78 (`docs/decisions/method.md`, "M78") added the edges of static reads and the entries through impls of foreign traits. They are in the code at `tools/mir_graph.py` 82–99, 173–181 and 237–238, and M78's binding text names `mir_graph.py`. The docstring names none of them.
  - `tools/README.md:25` gives a second user, `conf_check g6 --row`.
- **Status.** Verified.

### R12 (d): rows of `tools/README.md` keep trial histories and replaced behaviour beside their rules
- **Text.**
  - `tools/README.md:16` (`impl_check`): "`handoff` no longer fails on an ignored test that gives its reason (`#[ignore = "…"]`)". This is the old rule kept with its correction.
  - `tools/README.md:24` (`ledger`): "(`--all` prints them: 52,690 bytes against 41,789 on 2026-11-27)".
  - `tools/README.md:25` (`mir_graph`): "`.016` gains `TextIntoIter::next`, an entry the old graph missed; the pilot's, batch A's, `.002`'s and `.021`'s lists are unchanged".
  - `tools/README.md:26` (`at_commit`): "(M75: `run4.sh` failed four times on what such a tree lacked; …".
  - `tools/README.md:28` (`bench_report`): "Tried 2026-12-14 on `docs/parity/ferrum-state/conformance/f/g8/` …: 242 entries each in one group (157 `nativo`, 41 `parecido`, 44 `lento`)". This trial was run under the `melhoria` rule before part (a) changed it.
  - `tools/README.md:29` (`check_refs`): "tried 2026-12-15: a seeded plan …" and "tried 2026-12-15 on a seeded file …".
  - `tools/README.md:30` (`conf_check`): "before the fixes, records of two threads written at once broke a log line …", "before the fixes, a stale `…", and "earlier tries 2026-12-05 in a worktree at 8be659c: …".
- **Other side.**
  - `tools/README.md` is the table an orchestrator and its workers act on (`.claude/skills/ferrum-run/SKILL.md` item 3; `docs/progress/ferrum-state.md` "Read before acting" names its rows of `conf_check` and `ledger`).
  - `bench_report --help` lines 16–19 give the `melhoria` rule as it is now: an entry an improvement made slower is never `melhoria`.
  - Whether a trial record belongs in a row is for the consultant to classify.
- **Status.** Verified as present.

### R13 (d): agent definitions keep run histories inside their rules
- **Text.**
  - `.claude/agents/implementer.md:33`: "Four of five lines of the first improvement stated cases it does not make or left out its limit (M69)." and "A clause of batch B said cm6 "ignores" a skip its author's own run showed it moving (M69, 2026-12-14)".
  - `.claude/agents/consultant.md:45`: "three decisions of `ferrum-state`'s delta step 2 would have failed its gates for a reason the tools' code showed (M67)" and "five calls of that delta read `guard.…`".
  - `.claude/agents/consultant.md:101`: "Six escapes wrote such a fact from memory (Q161, Q165, Q176, Q180, Q181, Q223: …)".
  - `.claude/agents/consultant.md:146`: "`ferrum-state`'s delta step 2 decided seventeen rows and five questions in one call, wrote nothing, and needed two more calls (576,181 tokens, M67)".
  - `.claude/agents/verifier.md:20`: "A batch's verifier wrote that a kind was equal on both while its own two outputs differed on the case it cited, and generalized from one call (Q224)."
- **Other side.**
  - `docs/workflow/README.md:133` ("Context") allows a rule to give its reason with the instruction (W28). Whether a reason given as a run's outcome is a reason or a history is the consultant's to classify.
  - Each of these is a run's outcome written into a definition that runs at every spawn.
- **Status.** Verified as present.

### R14 (f): `--help` does not print the docstring for several tools
- **Text.** `tools/README.md:5`: "each tool's docstring, which `--help` prints, lists them all".
- **Other side.** The outputs at HEAD:
  - `python3 tools/check_refs.py --help` prints `files 0 findings 0`: it takes `--help` as a path.
  - `python3 tools/ferrum_pub.py --help`, `tools/src_readme.py --help` and `tools/spec_synth.py --help` end in an `IndexError` or a `ValueError` traceback.
  - `python3 tools/spec_facts.py --help` and `tools/oracle_fresh.py --help` end in a `FileNotFoundError` on `/ferrum/docs/parity/--help/…`.
  - `python3 tools/mir_graph.py --help` prints nothing.
  - `tools/card_check.py` reads the usage lines of a tool's docstring "(what `--help` prints)" to check a card's commands (`card_check --help`, lines 28–31). That works on the docstring, not on `--help`, so it does not depend on this.
- **Status.** Verified. Every output was saved and read.

### R15 (c): `bench_report`'s `--label` in its row and in its docstring
- **Text.** `tools/README.md:28`: "`[--label before=…,after=…]`".
- **Other side.** `python3 tools/bench_report.py --help`, line 5: "`[--label before=..,after=..,cm6=..]`".
- **Status.** Verified. The difference is small: the row leaves out one key.

### R16 (f): references to "plan step 5 (a)…(i)" of the closed conformance lead to the delta's step 5
- **Text.**
  - `tools/README.md:16`: "it printed what plan step 5 (g) R says and nothing else".
  - `tools/README.md:30`: "plan step 5 (g)'s input by the runs of "The runs of (g)", Q182", "plan step 5 (g′) item 3", "a C run's estimate is 50,000 plus 1.27 times its figures (plan step 5 (g) "After the pilot")", "plan step 5 (f)", "plan step 5 (b)", "plan step 5 (b) and (g)", and "(plan step 5 (a))".
  - The docstrings and comments of `tools/conf_check.py` say the same, at 174, 967, 1018, 1035, 1347–1379, 2553–2567, 2646–2753, 2833, 2937 and 3375. Examples:
    - `:2567`: "`ROUND_FACTOR = {"C": 1.27,  # … (plan step 5 (g) "After the pilot", M47)`";
    - `:3375`: "`panics --reach` (plan step 5 (a) "after (b)", Q151, E73)".
  - `tools/check_refs.py:165` reads "ferrum-state's plan step 5 (e) had grown to one line …".
- **Other side.**
  - `docs/parity/ferrum-state/plan.md:73` is now "**Step 5. The release mark, the benchmark page and the review.**", the delta's step 5, with no sub-steps (a) to (i).
  - `grep -c "After the pilot" docs/parity/ferrum-state/plan.md` prints `0`.
  - The conformance's step 5 is in the closed summary (`plan.md:201`: "(g) to (g‴), a re-check (h), and the verdict (i)"). Its text is only at `git show a512703:docs/parity/ferrum-state/plan.md` (`plan.md:203`), where "After the pilot" occurs twice.
  - The README rows and the tools do not name that commit. The references predate the delta: the section was reduced at 0a2827b, an ancestor of 619f903. Since the delta added its own Step 5 to the plan, "plan step 5" leads to that step.
- **Status.** Verified.

### R17 (a)/(c): the "Used in" column of `conf_check` and `oracle_patch` against the roles that run them
- **Text.**
  - `tools/README.md:30` (`conf_check`), Used in: "conformance step 1, run by the orchestrator".
  - `tools/README.md:32` (`oracle_patch`): "run by the orchestrator, `run` by a worker".
- **Other side.**
  - `.claude/agents/implementer.md:33` has the implementer run `python3 tools/conf_check.py <crate> g6 --row <row id> --changed <base>`, and also `run`, `run --plain` and then `python3 tools/oracle_patch.py <crate> join <patched…>` and `clauses` (M95).
  - `.claude/agents/rechecker.md:17–19` has the rechecker run `conf_check recheck-derive`, `recheck-reveal` and `recheck-settle`.
  - `tools/README.md:30` itself gives `line`, `round-check` and `mutant-probe` as run by verifiers.
- **Status.** Verified.

### R18 (c), suspected: where cm6 probes live
- **Text.** `tools/README.md:38`: probes "live in `docs/parity/<crate>/oracle/cm6/<chunk>/`".
- **Other side.** `.claude/agents/cm6-researcher.md:22` writes its probes under `.scratch/cm6-researcher/`.
- **Status.** Suspected. The two may describe different probes: committed probes of the specification, and a researcher's throwaway runs. I did not find a text that says which probes go where. The difference also predates the delta.

## Checked and not findings
- `consultant.md`'s five call points against `docs/workflow/README.md` §7.
- `commit_refs`'s scope (`.claude/hooks/commit_refs.py:11`, `:57`).
- M90's note removed from the notes.
- The M89 push rule in the skill.
- The `lang-cases` count.
- `part.py`'s limits; `--brief` (6,710 bytes).
- The `ferrum` skill's agent list.
- `guard.py`'s RECHECK_HIDDEN against `recheck-delta.jsonl`.
- `card_check`, `ledger`, `release` and `gates`: their help against M68, M71, M76, M80, M81, M82, M70 and M84/M85/M94.
- `oracle_patch`'s `join` and `clauses` against M95.
- `spec_check`'s help.
- The references to the plan's "Improvement delta" step 0 items 1–4 and step 3 items 1, 3 and 4 in `card_check`, `oracle_fresh`, `impl_check`, `conf_check` and `oracle_patch`. They exist at `plan.md` 17–21 and 28–40 and say what is cited.
- `python3 tools/check_refs.py .claude tools` prints `files 56 findings 0`.

## Files read
- **Read whole:**
  - `.claude/agents/`: `consultant.md`, `coherence-reviewer.md`, `implementer.md`, `rechecker.md`, `verifier.md`, `test-writer.md`, `spec-auditor.md`, `cm6-researcher.md`, `rust-researcher.md`, `translator.md`;
  - `.claude/skills/ferrum-run/SKILL.md` and `notes.md`;
  - `.claude/skills/ferrum/SKILL.md`;
  - `.claude/skills/consultant-context/SKILL.md` and `part.py`;
  - `.claude/skills/mirrors/SKILL.md` and `package.json`;
  - `.claude/settings.json`;
  - the docstrings of `.claude/hooks/commit_refs.py`, `guard.py`, `no_wait_loop.py`, `ptbr_sync.py`, `session_refresh.py` and `stop_line.py`;
  - `tools/README.md`;
  - the docstring or `--help` of each tool under `tools/`: `at_commit`, `bench_report`, `card_check`, `check_refs`, `conf_check`, `ferrum_pub`, `gates`, `impl_check`, `ledger`, `mir_graph`, `oracle_fresh`, `oracle_patch`, `release`, `render`, `spec_check`, `spec_facts`, `spec_synth`, `src_readme`, `trace_diff`, `cm6/setup_harness`.
- **Read only in part:**
  - `.claude/skills/mirrors/fetch_mirrors.py`, `fetch_pages.py` and `fetch_web.py`: their docstrings and argparse help, not every line of code;
  - `.claude/skills/mirrors/package-lock.json`: its structure only.
  - These parts hold no statement a reader acts on beyond their docstrings.
