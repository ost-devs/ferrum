# Decisions: method

Decisions about the method: how the work is specified, implemented, checked, decided and recorded (`docs/workflow/`). Each entry holds the question, the decision, the reasons, the alternatives that lost, the confidence and what would reopen it; the binding text itself is where the entry says (`docs/decisions/README.md`). Oldest first; a decision that replaces an earlier one says so, and the earlier entry stays.

## 2026-11-08 · producers bring facts and questions; the consultant derives decisions

*decided by consultant, confirmed by maintainer; recorded in commit `5b074d1`.*

Questions (raised by the maintainer, 2026-11-08):
1. Do the options attached to every question make the consultant a chooser
   instead of a decider?
2. Why does the orchestrator propose the dispositions (and the sketch) for
   the consultant to approve?
3. Should agent-loaded files keep pointing at branch bad-start once the
   workflow is built from it?
4. Where does the instruction for raising questions live?

Decisions:
1. A question carries what was found, why it is open, the facts and
   consequences that bear on it, what it blocks and who raised it; no options,
   no recommendation. The shape lives in the new CLAUDE.md, which every
   session and subagent loads, since every one of them may raise a question;
   docs/workflow/README.md §3, the spec-auditor card and the orchestrator
   skill point to it. Researchers report several possibilities as facts with
   consequences and never recommend one.
2. Producers (the orchestrator, workers, researchers) never propose an
   answer. S1 gathers the facts of every inventory row (does, platform,
   used_by) and the consultant derives the dispositions, checking the premise
   of every DROP against cm6. The crate's design (implementation-plan.md,
   including contract traits and fakes) is written by the consultant at S5
   from the facts in contracts.md, hazards.md (now with per-throw facts) and
   stack.md. The JS->Rust idiom table keeps only what must hold, not a
   "usual Rust shape" menu. Method changes reach the consultant as learnings
   that call the method into question, not as suggested changes.
3. A prohibition is written only for what an agent would plausibly do in its
   task (new .claude/rules/writing.md "Agent-loaded files" 3). bad-start is
   removed from rules, agent definitions, skills, workflow briefs, tools and
   ferrum-foundation.md §5; docs/foundation/bad-start-quarry.md is deleted
   (its own text said the workflow had taken what held). Kept: the evidence
   citations in docs/workflow/learnings.md (a record, not an instruction) and
   the ferrum-state completeness cross-check in specification.md §1/§8, read
   by the verifier only after the rows exist and ending when the ferrum-state
   specification is approved.
4. Open questions Q1-Q3 are to be rewritten in the new shape (progress file).

Reasons:
- Anchoring: a menu frames the problem and its premises; approving a ready
  answer is weaker than deriving one, and a wrong DROP passes conformance
  silently. Example found: Q4's three options all assumed the reference is a
  commit of main; none asked about published releases, which turned out to
  matter (b9f1dbe).
- What the raiser holds that the consultant cannot cheaply rebuild is the
  facts it read, which the new shape keeps ("Bears on it"); the alternatives
  the consultant builds itself, and every decision commit already lists them.
- Evidence the consultant does not need menus: Q3 came without options and
  three independent consultant runs raised it (2026-11-07 test).
- Naming a branch an agent would never meet points it there.

Alternatives and why they lost:
- Keep options, add "consider options beyond these": the frame stays.
- Options in a separate field read after deciding: an agent reads the whole
  file at once.
- Orchestrator keeps proposing dispositions, consultant samples: sampling is
  weaker on exactly the hidden-error class (DROP).
- Remove the bad-start cross-check too: loses a net against forgotten cm6
  behaviors, at the cost of one mention read after the fact; kept with the
  maintainer's agreement.

Confidence: high. Reopen if questions without options arrive ambiguous enough
that the wrong problem gets decided, or if the consultant's context cannot
hold the S1 facts of a large package (measure on ferrum-view).

The intent bullet and the consultant definition were changed with the
maintainer's approval in a consultant session, 2026-11-08.

## 2026-11-08 · dev/ptbr is closed to agents and kept current by a translator agent

*decided by consultant; recorded in commit `4483420`.*

Question (maintainer, 2026-11-08): translations in dev/ptbr/ are for human
readers only; no work should read them, and they should update themselves,
including new documents, with a Sonnet agent.

Decision:
- Mechanism, not only text: .claude/settings.json denies Read and Edit on
  /dev/ptbr/**. Per the Claude Code docs (permissions.md, settings-reference.md)
  this hides the files from Grep/Glob results and blocks Read, Edit and the
  Bash file commands it recognizes, for every session and subagent. One line in
  CLAUDE.md covers what the deny cannot see (a bare `grep -r .` in Bash).
- A SessionStart hook runs .claude/hooks/ptbr_sync.py: without AI it compares
  each translation's header commit with its original's history; if anything is
  missing, stale or orphaned it starts, detached, `claude -p --agent translator
  --model sonnet --setting-sources user` (the agent definition passed inline
  with --agents, since that flag also hides project agents). Leaving out
  project settings lifts the
  deny for the translator alone and keeps the hook from recursing. The agent
  translates only the diff (whole file when new) from the committed original;
  the script verifies headers, regenerates the index table and commits only the
  translation paths. A lock file prevents parallel runs.
- Scope (the maintainer asked for every new document too): every tracked .md
  plus .claude/settings.json, except mirrors/, dev/, docs/progress/,
  docs/parity/ (work state), crates/*/src/README.md (changes with code), code,
  and legal texts (LICENSE-*, THIRD-PARTY-NOTICES.md: a translation has no
  legal force).
- writing.md no longer says translations are updated only when asked.

Alternatives: text-only instruction (lost: agents meet the files in every
search, as observed in this session); a PreToolUse hook exempting the
translator by agent_type (lost: cannot filter a repo-wide Grep's results,
which the deny does); the model committing (lost: a script commits
deterministically with explicit paths).

Confidence: high on the deny (documented behavior); medium on the background
run until observed in use. Reopen if the translator misses files or the deny
leaks translations into search results.

## 2026-11-08 · crate src/README.md files are translated too

*decided by maintainer; recorded in commit `2ff4f30`.*

Question (maintainer, 2026-11-08): the automatic translation scope left out
crates/*/src/README.md because they change with every code change.
The maintainer's criterion is relevance to a Brazilian developer reading
Ferrum, not change frequency. These files are the living list of what each
crate contains, item by item, which such a reader needs; frequent changes cost
little (diff-only Sonnet runs). They are now included.

Kept out under the same criterion: docs/progress/ and docs/parity/ (work state
and specification data written for agents), mirrors/, code, legal texts.
Reopen if the maintainer finds those relevant to readers.

dev/ptbr/README.md still lists the old exclusion; agents are denied that
folder, so the maintainer edits that line.

## 2026-11-08 · the translator agent runs at medium effort

*decided by consultant, confirmed by maintainer; recorded in commit `9e9849e`.*

Maintainer's question, 2026-11-08: should the translator's effort be set so
it spends no more than needed (medium)?
Yes: the default is not guaranteed. The alias 'sonnet' may resolve to a model
whose default is high (Claude Code docs, model-config.md: only the 5.5 models
default to medium), and a level saved in user settings could raise it.
Translating short diffs under fixed form rules needs no deeper reasoning, so
more effort only spends quota. Set where each launch path reads it: the
frontmatter (effort: medium), the inline --agents definition and --effort on
the claude -p call, and CLAUDE_CODE_EFFORT_LEVEL=medium in its environment,
which outranks every other source.

Confidence: high. Reopen if translations show errors that more effort fixes.

## 2026-11-09 · method review before the first run

*decided by consultant, confirmed by maintainer; recorded in commit `a3b36a9`.*

Questions (the maintainer's review of 2026-11-09, plus what the review found):
1. Agents and documents name "the consultant" without saying it is the
   `consultant` agent.
2. With the consultant writing the crate's design, where does a design
   choice with an observable difference go, what must an error contract
   say, and what happens to a native opportunity with an observable impact?
   Should producers get the consultant's analysis to gather better facts?
3. Does the orchestrator know it must repin the mirrors per the published-
   release decision (b9f1dbe), and do documents still say "the commit
   pinned"?
4. Is a fixed card size (about 120 lines) the right limit?
5. What makes "each agent gets what it needs, no less, no more" observable,
   while the orchestrator keeps a broad view?
7. The open D1-D9 entries of ferrum-foundation.md §6 carried recommendations
   and option menus; §4.2 carried preliminary dispositions for view.
8. Who follows the test rules, and what of unit tests inside src/?
9. The Claude Code documentation mirror is refreshed but nothing points to
   it; nobody re-checks README §8 when Claude Code changes.
10. Running the next crate's S1 during this crate's S2-S5, and the next
    crate's specification during this crate's implementation.

Decisions:
1. CLAUDE.md, ferrum-foundation.md §6 and the intent (clarification approved
   by the maintainer) name the `consultant` agent and its definition.
2. specification.md §7: a design choice that changes observable behavior or
   public API is a deviation, recorded in the item's row or in decisions.md
   (citeable), pointed to by the plan, drafted for the maintainer if it is a
   first iteration of D1-D10; an error contract states what a Rust caller
   observes where cm6 throws and how a test checks it; a native opportunity
   with an observable impact is such a deviation. No separate analysis skill
   for producers: CLAUDE.md "Bears on it" now asks for the facts the
   consultant reasons from (why cm6 does it, with evidence; what is
   observable; who depends, with the values they pass). README §3: Rust
   design is a decision when visible outside a module; private choices that
   change nothing observable are the implementer's (also rust-crates.md
   Code 8).
3. specification.md S0 gives the commands (npm view, /mirrors pin), the
   dependency re-resolution (mirrors.md "Dependency pins") and the commit;
   §1 names the release instead of "the commit pinned". The consultant
   cannot write mirrors/ (hook), so the repin is S0's.
4. The card limit becomes a criterion: what the worker needs to do its
   assignment without the briefs, nothing it cannot act on.
5. Every card-run worker reports what it looked up outside its card and
   what it did not use (CLAUDE.md "Reporting from a card"); the orchestrator
   records both and the retrospective turns them into card changes (README
   §5, §7). The orchestrator reads ferrum-foundation.md §1-§2 at start
   (ferrum-run), for the purpose behind the facts it gathers.
7. Open D entries state the question and preliminary facts only; §4.2 for
   view says what each file holds, not its disposition; "tree-sitter is the
   stated choice" became "the backend considered so far".
8. Test rules stay in rust-crates.md, which loads for everyone touching
   crates/. Unit tests in src/ never carry `// covers:`; a behavior is
   covered only in crates/<crate>/tests/ (rule, implementation.md §3 step 4,
   conformance G2). The duplicate line in implementation.md §5 is removed.
9. CLAUDE.md "Outside sources": mirrored sources are read in mirrors/, not
   on the web. README §8: at each stage start the orchestrator compares
   `claude --version` with the verified version and re-verifies the
   constraints against the mirror when it differs. No dedicated agent.
10. One crate and one stage at a time (README §1; the S1 overlap sentence
    removed from specification.md §9). A capability later found missing in
    a conforming crate goes through that crate's stages again.
Also: learnings.md pointed to the deleted bad-start-quarry.md; the consultant
definition's description is aligned with confirmed decisions (approved);
a check_refs gap with pages mirrors is noted in the progress file.

Reasons:
- 2: the consultant decides, but a deviation must stay citeable by
  annotations and visible to conformance (G1, G6); burying it in a plan
  would make it silent. Facts in CLAUDE.md reach every producer from one
  place; a separate skill would duplicate it and pull producers toward
  judging.
- 4/5: a line count is a proxy that can cut what a worker needs; the
  reports measure the real gap from both sides.
- 7: the recommendations anchored the consultant on exactly the decisions
  of highest impact; facts were kept, labeled preliminary.
- 9: the mirror is local and current; a version trigger makes README §8
  stay true without a new agent to maintain.
- 10: overlapping stages run the later one with an unrefined method, need
  two consultants' worth of decisions at once, and complicate the release
  pins; the maintainer weighs correctness over speed.

Alternatives and why they lost:
- 2.1 analysis skill for producers: duplicates CLAUDE.md, invites
  pre-decided framing.
- 9 dedicated claude-code-researcher agent: occasional need; Explore over the
  mirror serves it. Reopen if Claude Code questions recur.
- 10 keep the overlap: faster, but each overlap is a stage run with a
  method not yet refined by the stage before.

Confidence: high on 1-5, 7, 8; medium-high on 9 and 10. Reopen 10 if waiting
between crates becomes the bottleneck and the retrospectives change little.

The maintainer confirmed two parts in a consultant session, 2026-11-09: the
clarification of the intent (decision 1) and the alignment of the consultant
definition's description. Everything else is the consultant's decision.

## 2026-11-10 · worker effort pinned at high; cost levers for larger crates (M1, M6)

*decided by consultant; recorded in commit `f46a943`.*

Question M1 (maintainer): would Opus at medium in the workers give the same
result at lower cost, quality prevailing?
Question M6 (maintainer): can the method be made more effective for larger
crates such as @codemirror/view?

M1 decision. Every worker and researcher definition sets effort: high
(translator stays medium; consultant already high). The orchestrator passes
no effort parameter. A role moves to another level only on a paired run
(same assignment at both levels, compared by a verifier against verified
rows, tokens recorded); verifier and conformance-checker stay high. The
first paired run is spec-auditor on chunk rangeset at S6, against the high
S2 output of 479aa74.

Reasons. (1) No comparison exists (W23: the two medium runs had different
tasks). (2) An auditor's miss is a hidden error: conformance compares
against the rows, so a missing behavior passes silently; W18 shows chunk
auditors at high still missed throw sites and tags. (3) The Claude Code
docs (model-config.md "Choose an effort level") place high at "work where
verification matters or edge cases are likely" and say lower levels test
fewer edge cases and verify less, which is what S2 exists to do; part of
medium's saving is plausibly fewer checks, not cheaper thinking
(deduction). (4) Unpinned workers ran at the session level, and the
maintainer's user settings set Opus 5.5 to medium, so a new session
without /effort high would have run the S4 verifier and every later worker
at medium silently; the Agent tool's per-spawn effort parameter overrides
the definition the same way. Pinning removes both silent paths.
Alternatives: medium now for all workers (rejected: no evidence, hidden
errors, quality prevails per the maintainer); medium for mechanical roles
only (rejected for now: none of the roles is mechanical enough that its
miss would show itself; the implementer is the closest and is measured at
its stage); leave inheritance (rejected: uncontrolled variable).
Confidence: high for pinning; the medium question is open by design.
Reopens: a paired run where medium misses nothing the high run found and
writes no wrong row.

M6 decision. Corrected premise: inventory.cjs on view 6.43.15 gives 332
rows (state 264); 13 of 35 files have no row (the DOM machinery and
viewstate.ts), so the 12M line-based extrapolation is not the expected
cost; S1 scales with rows (~1.1M, deduction), S2 with in-scope items and
the helpers they reach, known after view's S1 dispositions. No step that
produces or checks evidence is shortened (specification.md §10 stands).
Levers in force: one shared TypeScript-checker tool for used_by (three
chunks each wrote their own; two used grep with known misses: quality and
repetition); the progress file records what each step found in an earlier
step's output, so the retrospective can tell which steps pay for themselves
(also feeds M4). Waits for view's S0: the estimate after S1 dispositions,
and how golden values are produced for items needing an EditorView.
Assumption about the maintainer's wishes: cost is never cut by reducing
coverage or checks ("quality must prevail"); if they would accept sampling,
that would be their call. Confidence: medium-high. Reopens: per-step
finding counts showing a step that finds nothing across a crate.

## 2026-11-10 · criterion for decision tags (deps), re-applied to every behavior (M3)

*decided by consultant; recorded in commit `0cab8fb`.*

Question (M3, docs/progress/ferrum-state.md; learnings W19; verification.md
seed 4101 V5, O1): the spec-auditor card and specification.md §5 gave no
criterion for a behavior's `deps`. S2 auditors tagged D1 only where a
non-ASCII fixture showed an effect; S3 corrected 97 rows under a rule from
the orchestrator's brief ("input or result includes a document position,
length or offset"), which no decision introduced. Seed 4101 found 16 of the
92 behaviors of its 28 items missing D1 under that rule, 7 marginal, and a
missing D2. Blocks: the S4 fix step and the next crate's card.

Decision.
1. specification.md §5 item 2 "Decision tags": a tag says some answer to
   the decision changes what the behavior asserts. Tests per tag: D1 = put
   an astral character in the text the behavior reads or its inputs were
   built from; tag if an asserted number or outcome differs in UTF-8 bytes
   or chars instead of UTF-16 code units; not for numbers only carried
   without relation to text, nor for assertions about identity, order or
   emptiness. D2 = line splitting, break counting, line numbers and
   boundaries, separator reinsertion, grapheme cluster boundaries. D6 =
   observable identity, reuse, sharing, shared mutation or global state.
   D5 = command target or signature; D3/D4/D7/D8 only when the code shows.
   When unsure, tag.
2. §5 item 3: the fixtures each tag requires (astral for D1; each relevant
   separator or multi-code-point cluster for D2).
3. §8 item 1: a mechanical check that every D1/D2 behavior cites such a
   fixture; §8 item 2: the sample checks tags both ways.
4. §8 item 4: a mismatch from a rule applied to every row is fixed on every
   row the rule covers, not on the sampled rows only.
5. Appendix A: the card carries the tag tests verbatim (condensing §5 is
   how the criterion was lost).
6. For ferrum-state: all 885 behaviors are re-tagged before seed 2, one
   fresh spec-auditor per chunk, with change files, the missing fixtures
   added, Q41-Q44 scale counts recomputed (steps in the progress file M3).

Reasons. Who reads `deps`: (a) §5 item 3, which requires a non-ASCII
fixture for each tagged behavior; this is the only guard against a unit
conversion that is wrong but never exercised, an error conformance cannot
see because G4 replays only the fixtures that exist; (b) the implementation
gate (implementation.md §1), coarse in practice since D1 precedes all of
ferrum-state's code; (c) evidence for D1/D2/D6 (Q41-Q44 cite tag counts).
For (a) and (c) what matters is whether the unit changes what the behavior
asserts. A non-ASCII fixture is meaningless for numbers with no text behind
them and for identity or order assertions, and the conversion code lives
where text is measured. Measured at 6ec392d: 67 of 209 D1 rows cite no
astral fixture, 39 of 125 D2 rows none with CR or U+2028, so the coverage
rule was not enforced either; the new §8 check makes that gap visible.
Re-applying to all rows: 16 of 92 sampled behaviors is a systematic rate
(about 17%); fixing the drawn rows would leave on the order of 150 wrong
rows that a later clean seed could pass by luck. Verified: findColumn
returns UTF-16 offsets stepping by findClusterBreak (column.ts:24-32), so
findColumn.B7-B9 are D1 and B8 is D2 too; F0372 inserts "B😀" (toB 4) and
"\r\nC" (inserted text ["", "C"]), so iterChanges.B2 is D1 and D2.

Alternatives. (i) Keep the S3 rule: mechanical, but tags every behavior
whose values hold a position (identity of EditorSelection.map's result,
RangeSet.update returning the same set), demanding pointless fixtures,
inflating the D1 evidence, and its "document position" wording missed
string offsets (findColumn). (ii) Effect shown by an existing fixture (S2
practice): circular, the tag is what requires the fixture; it produced the
gap. (iii) Two D1 tags (carries positions / measures text): a schema change
for a distinction no consumer uses, since position-carrying APIs come from
signatures. (iv) Fix V5/O1 rows only: rejected above.

Confidence: high on re-applying to every row and on the mechanical fixture
check; medium-high on the tag tests. Reopen if seed 2's verifier finds tags
disputed under the tests on more than a few rows (the tests are ambiguous),
or if the D1 decision at S5 needs a per-behavior list of position carriers
that the inventory signatures do not give.

## 2026-11-10 · the D2 tag counts text the behavior reads, not numbers built from text before the call (M7)

*decided by consultant; recorded in commit `61463de`.*

Question (M7, docs/progress/ferrum-state.md): the M3 re-tag workers read
the D2 test of specification.md §5 item 2 three ways. `rangeset` tagged D2
on every position downstream of an insertion that ChangeSet.of split.
`state` tagged D2 wherever a CRLF in split text could precede an asserted
number, flagging about 40 rows as unsettled. `change` left the section walks
(mapPos, touchesRange, composeDesc) untagged. The D1 test says "or that its
inputs were built from"; the D2 test is silent. Seed 2 checks tags both ways
and blocks on one reading.

Decision. A D2 construction parallel to D1's, scoped to text the behavior
reads. That text is a string the behavior splits, measures or steps through
itself, or a document, Text or line it reads, taken as the string cm6 split
to build it. Numbers the behavior receives already measured are not D2: the
section lengths of a change set built before the call, and positions in a
selection, range set or effect mapped through one. D1 is unchanged. Passes
before seed 2 (steps in the progress file, M7):
- `rangeset` and `state` re-derive D2 blind;
- `change` re-derives every tag blind, because its M3 worker printed the
  current tags before deriving;
- rows that gain D2 get their §5 item 3 fixtures;
- `text` and `facet` need no pass, since every D2 reason there rests on
  text the row reads;
- Q42 gains a counted fact for the excluded answer.

Reasons.
- Which D2 answers reach a derived number. Only counting a break of two or
  more code units (CRLF, a configured "\r\n") as more than one position.
  LF, lone CR and U+2028 are one code unit and one position whether
  split or not. Cluster rules reach only code that steps clusters.
  ChangeSet.of measures insLen from Text.of(insert.split(...))
  (mirrors/cm6/state/src/change.ts:335-336). mapPos works on section
  numbers only (change.ts:122).
- Where a wrong implementation could hide. A Ferrum Text that keeps raw
  separators and converts positions converts where text is read. Text
  reads include a document's length and positions in it. That is why
  range checks against doc.length, sliceDoc and wordAt stay D2, and
  Facet.compute.B3 (doc length in a getter) too. A section walk reads no
  text, so a CRLF fixture there re-tests arithmetic that ChangeSet.of's own
  D2 fixtures already check.
- Why D1 keeps "built from". Its live alternative (UTF-8) re-expresses
  every position, so each fixture replay converts the expected positions
  against the right document (old or new). Astral text before them is the
  only test of that conversion. Under cm6's break counting, no conversion
  exists for D2.
- Evidence. The D2 count then shows where the line model and clusters are
  exercised, which is what the D2 decision (library and Text design) needs.
  The excluded answer stays visible as a counted fact in Q42.
- Checkability. "Does the behavior read the text, or only numbers measured
  from it?" can be checked against the code path. Two of three workers
  already drew the line close to there (state's mapped-through-prebuilt
  rows and rangeset's are the exceptions).

Alternatives.
(i) Symmetric with D1, so built-from text counts. Rejected:
- D2 would nearly coincide with D1 in `change`, `state` and `rangeset`;
- it would take passes over `change` and `state` (state itself missed
  sliceDoc.B4 and wordAt.B5 under its own reading) plus one CRLF fixture
  per derived-number row;
- those fixtures test no code path that ChangeSet.of's and Text's D2
  fixtures leave untested;
- it would blur the D2 evidence.
(ii) Narrowest: only when the behavior's own code splits, numbers lines or
steps clusters. Rejected: it drops reads of a document whose positions a
raw-separator Text would have to convert (range checks, sliceDoc), which is
where a hidden error would sit.
(iii) Keep each chunk's reading. Rejected: seed 2 mismatches would then
measure the chunk, not the rows.
(iv) Keep change's D1/D6 tags and rely on seed 2's sample to catch
anchoring. Rejected: a worker runs on that chunk anyway, and blind
derivation costs little at the margin.

Confidence: medium-high. Reopen if:
- S5's D2 weighs counting a break of two or more code units as more than
  one position: re-tag derived-number rows and add CRLF fixtures before
  implementing;
- seed 2's verifier disputes D2 tags on more than a few rows under the new
  bullet.

## 2026-11-13 · method after the ferrum-state specification (M1, M9-M11, M13-M19)

*decided by consultant; recorded in commit `b538d7d`.*

Taken in the maintainer's session with the consultant on the method
(agenda dev/maintainer/sessao-consultor-metodo.md, removed as resolved).
Evidence measured on the specification at 30d5121: learnings W39-W44.

Verification of a specification (M10, M11, M17) - specification.md §8.
Question: the S4 loop "sample until clean" did not converge (six samples,
7.86M tokens against 1.7M for S2) and every verifier rebuilt the same
scripts. Decision: (1) the deterministic checks are one tool the
orchestrator runs, cm6 coverage by the generators included; (2) a fresh
auditor enumerates the behaviors of every item once and the two lists are
matched; (3) one sample by a verifier measures the rate per severity and
is not repeated until clean; fixes are classes tested by script on every
row. Reasons: of the 29 mismatches 13 were about what cm6 does (6 missing,
7 wrong), found in seeds 1, 4 and 6 and not in 2, 3 and 5, so a clean
sample of 28 items says little; the samples read at most 168 of 261 items.
Independence found them, so it is kept and applied to every item instead
of a tenth at a time. Lost: keeping the loop with a severity stop (would
have ended at seed 2 and missed V14-V21); dropping verification because
"the defects were prose" (false: 13 of 29); coverage alone (it would have
shown none of the 6 missing behaviors: they are input classes and
cross-function effects, not untaken branches). Confidence: high on (1),
(3) and the fix rule; medium on (2), whose cost is an estimate (W43).
Reopens: ferrum-view's first chunk, if the completeness pass costs more
per high mismatch found than the ferrum-state seeds did.
The maintainer's close of S4 stands: the rates leave an expected 3-5
missing behaviors in the unsampled items, and another seed costs over 1M.

Fixture inputs and derived rows (M15, M9) - specification.md §5 item 3, §6.
The recorded input is the program the generator runs through the chunk's
interpreter; no row restates a fixture. Reasons: the chunk with an
interpreter needed 0 of about 1,700 input corrections, the others all of
them; 627 of 799 test rows repeat fixtures and 116 went stale. Lost:
a stricter wording of "the input actually used" (still checked after the
fact); keeping derived rows with generated lists (a copy nothing reads).
Confidence: high.

Effort (M1 revised, M13, M16) - README.md §5.
The level follows what shows a step's errors: medium is allowed where a
deterministic check catches every error before the merge (class fixes
tested by script, code under tests its author cannot edit); high where
omissions are silent. spec-auditor stays high at S2: what it leaves is
caught only by the costliest step. The paired run moves to ferrum-view's
S4 completeness pass and is not run on ferrum-state. Lost: all roles
high (pays for depth where a check already guards); effort by role;
lowering the auditor because verification catches its gaps (the catch
cost 4x the audit). Confidence: medium-high; the recorded tokens and
attempts of the medium steps confirm or reverse it.

Implementation brief (M14) - implementation.md, specification.md §7.
The brief keeps what parity cannot be shown without (six lines); the
procedure of each crate is a section of its plan, written by the
consultant after reading the specification, first unit as a measured
pilot. Reason: the advance brief was wrong twice for this crate (one
hand-written test per behavior; one replayer for fixtures of which 3,015
record their call as JavaScript text). Lost: keeping the module-by-module
table as a default (it frames the plan before the evidence); dropping the
brief (the independence of expected values must hold for every crate).
Confidence: high on the split; the procedure itself has no evidence yet.
conformance.md: the same sample rule replaced; coverage by replay admitted.

Recording and sessions (M18) - README.md §5, §7, ferrum-run skill, notes.md.
Progress, learnings and operating practices are written when they happen,
in the commit of the work. A session may end at any step boundary and
must at a stage boundary. Lost: a new session per step (what was lost was
what was unwritten, and forcing sessions needs the maintainer present);
transcript digests as the record (a repair, kept only as that).

Self-improvement, cards, tool limits (M19) - README.md §5 "Context", §7, §8.
Cards give the purpose of each field and the decisions in force; checkers
never get the author's reasoning. Tool limits are read in the mirror and
tried: effort per invocation exists; autoMemoryDirectory is not ignored
from repository settings in general; mirrors, harness and fixture
regeneration work in a cloud session. Lost: preloading the consultant's
whole context into workers (most of it is not actionable to them, and
the defects came from not knowing what a field is for).
The parts that are the maintainer's (the intent; where the work runs) are
drafted in dev/maintainer/drafts/intencao-e-nuvem.md and block nothing.

## 2026-11-13 · The system realigned to the result: evidence that runs, a plan per crate, a ledger, decision records, a loop that checks its own changes

*Decided by the consultant under the maintainer's instruction of 2026-11-13: review and realign everything needed to reach the result, discard what is ineffective, with nothing untouchable, the intent and the foundation included. The intent file was rewritten on that instruction. Binding text: `docs/foundation/maintainer-intent.md`, `docs/workflow/` (README and the three briefs), `.claude/agents/`, `.claude/skills/ferrum-run/`, `.claude/skills/consultant-context/`, `tools/`. It replaces, where they differ, the entries above on effort (M1), on decision tags (M3, M7) and the entry of the same day on M1, M9–M11, M13–M19, whose reasons still stand.*

**Question.** Seen from the result the maintainer wants (Ferrum giving its users what cm6 solved, with parity that is shown, reached almost without the maintainer and without debt), what must the system be, judged without regard for what exists?

**What the evidence says** (`docs/workflow/learnings.md` W33, W39–W47; `python3 tools/ledger.py report`). The specification of the first crate cost 11.4 million tokens and no line of Rust exists. 7.7 million of them went to sampling and fixing. In six samples no value produced by running cm6 was wrong; every defect was in text written beside the runs. A tool written on 2026-11-13 re-ran all 4,950 fixtures and measured cm6's coverage in 84 seconds with no agent. So: what runs is reliable and cheap to check; what is described is neither.

**Decisions.**
1. *Proof is what runs* (`README.md` §1). Fixtures as programs, ported tests, replay, fresh-seed differential runs, coverage on both sides, mutation. Prose serves agents and decisions. The table of §1 assigns each kind of error to the cheapest means that shows it.
2. *A brief holds what is true of every crate; each stage of each crate has a plan* (`docs/parity/<crate>/plan.md`), written by the consultant from the crate and the ledger, with units, checks, effort, a token budget per step and a pilot. The Rust design is `design.md`. This extends the decision on the implementation brief to all three stages.
3. *Stop-loss.* The orchestrator stops a step at 1.5 times its budget, at a third failure of a check on one unit, or at a third round of a fix loop, and calls the consultant. Nothing questioned the verification loop of `ferrum-state` for six rounds.
4. *A ledger* (`docs/progress/ledger.jsonl`, `tools/ledger.py`): each run, each defect a later step finds in an earlier step's output, each method change with the measurement that should confirm it, and its outcome. The progress file shrinks to where the work is (it had grown to 35 KB loaded into every session).
5. *The method loop* (`README.md` §7): measure, review at four fixed points without being asked, change, confirm. A change its measurement refutes is undone.
6. *Decision records are documents* (`docs/decisions/`), not commit messages. A cloud clone had 52 of 202 commits and showed 8 of 21 decisions; commit messages are not translated for the maintainer and cannot be cited or corrected. The `Decided-by` trailers are dropped; the 19 earlier decisions were moved here.
7. *Decision tags (`deps`) are dropped* for the crates that follow. Their three uses each have a cheaper means: which fixtures a behavior needs (the text classes of `specification.md` §5 item 3, whatever was decided), when an item can be implemented (all of a crate's decisions precede its implementation; a draft names what waits), evidence for a decision (its question lists the items). They cost about 1.5 million tokens of tagging passes and three of the sampled mismatches. M8 falls with them.
8. *No committed view repeats the rows* (M2): the schemas of `specification.md` §4 now name every file the stage writes; views are printed on demand.
9. *The checks that sweeps did by hand are the tool and the completeness reading* (M4): no separate sweep step at S3.
10. *Write limits* (M5, M12): a guard sees the Write and Edit tools only, so the orchestrator checks `git status --short` against the card's paths before merging; a check that the consultant's fields are unchanged is added to `tools/spec_check.py` when the next specification starts.
11. *One checking role.* `conformance-checker` did what `verifier` does (an independent reading with verdicts); the definitions are merged. Conformance gains coverage of Ferrum's code by the checks and mutation as gates, and its oracle runs on seeds the implementation never saw.
12. *Where the work runs*: the maintainer's machine or a cloud session (the three reasons for the machine alone were checked and do not hold, W44). The session-start hook fetches every mirror.
13. *Removed as ineffective*: the `consolidate` skill (recording as the work happens replaces it, and it pointed to the maintainer's auto memory); `tools/transcript_digest.py` (a repair for records not written in time); the agenda and the draft of the same day (applied).

**Alternatives and why each lost.**
- *Keep the stages as they were and only tune them*: the cost sat in verifying descriptions; tuning the sampling keeps paying for the wrong object.
- *Drop the behavior rows altogether and keep only runs*: a run does not say which case of cm6 it shows, the consultant's decisions and the completeness reading need the cases named, and `ferrum-state`'s questions cite them. The rows stay, slimmer, each tied to fixtures.
- *Decide every crate's foundational questions before its audit*: the evidence for D1, D2 and D6 came from the audit; for later crates the plan says which decisions precede which step, per crate.
- *Rename the stages and move every file to a new layout*: churn with no effect on the result; names and paths stay where the content could be made right in place.
- *Keep reasoning in commit messages and add an index*: two places for one record, and the index is the part that goes stale.

**Confidence.** High that proof must be what runs, on the records, the ledger and the stop-loss: each answers a measured failure. Medium on the per-stage plan and the loop as written: they are reasoned from one crate's one stage, and no implementation or conformance has run. The expectations E1–E6 in the ledger say what will confirm or refute each.

**Reopens.** An expectation refuted at its checking point; a stage whose plan had to be abandoned mid-way; the maintainer finding that what reaches them (reports, drafts, records in Portuguese) does not let them follow the work.

## 2026-11-13 · Fixture programs in one language, replay with read tracking as the check of completeness, op kinds; unmeasured steps recorded as such

*Decided by the consultant at the review after the pilot of `ferrum-state` step A. Binding text: `docs/workflow/specification.md` §4 (`raw/fixture-ops.jsonl`), §5 item 3, §8 item 1; `tools/ledger.py`. The reasoning, with the measurements: `docs/decisions/ferrum-state.md`, "Step A after the pilot". Ledger: E7, E8.*

**Decisions.**
1. Fixture inputs of every crate are programs in the one language of `tools/cm6/program.ts`; a chunk's interpreter adds its ops. A crate's replayer is one evaluator, not one per chunk.
2. `tools/spec_check.py` replays every fixture from its recorded input with every key read recorded, and fails on an output that differs, a non-descriptive key never read, a literal in an `out` template, a fixture that calls no cm6 op, an op without kinds. A list of keys that may hold text is not a check of completeness: it missed 27 fixtures in the pilot.
3. Each op states what it observes (`api`, `internal`, `identity`, `callbacks`, `harness`), so that a crate's design decides per op what its replayer does with fixtures that observe more than cm6's documented API.
4. A step whose tokens were not measured is recorded with `tokens=none`, never `0`, and the report says how many runs are not measured. The orchestrator's own steps are not measured today: the transcript holds usage per message, but its format is internal to Claude Code and changes between versions (`mirrors/claude-code-docs/en/sessions.md` "Where transcripts are stored").

**Alternatives.** Per-chunk interpreters with no shared language: one dialect per chunk for the replayer to implement. Widening the key list: the next chunk's prose can sit under yet another key. Recording unmeasured steps as `0`: the report then reads them as free.

**Confidence.** High on 2 and 4; high on 1 for `ferrum-state`, medium for the crates that follow, whose calls (`view`'s geometry questions) may need forms the language lacks; they extend it in the tool, not per chunk.

**Reopens.** E7 or E8 refuted.

## 2026-11-13 · How the proof carries a difference that is on purpose: a floor, a register, and a reference that runs for every improvement

*Decided by the consultant, on the question the maintainer left to it on 2026-11-13 (`dev/maintainer/instructions/2026-11-13-piso-e-teto.md`): how validation and the test suite handle places where Ferrum is better than cm6 on purpose, without false errors. Binding text: `docs/workflow/README.md` §1 ("The floor and what goes above it", "When an improvement is made"), §2, §3; `docs/workflow/specification.md` §4 (`raw/improvements.jsonl`), §7; `docs/workflow/implementation.md` §2 items 2 and 4, §5; `docs/workflow/conformance.md` §0, G4, G5, G6, §4; `.claude/rules/decisions.md` D16; `.claude/rules/rust-crates.md` Tests 2, Annotations, Code 7. The principle it serves: `docs/decisions/foundation.md`, same date. Ledger: E10.*

**The problem.** Every check compares Ferrum with values produced by running cm6. If Ferrum is better somewhere, those checks fail there. The two easy ways out are both wrong: marking the failing cases as expected leaves Ferrum's behavior there checked by nothing (an error hides as an improvement), and changing the expected values by hand puts values from a person or from Ferrum's own code where values from a run used to be.

**The decision.** Three things, kept apart.
1. *The floor is never edited.* Fixtures and ported tests stay as cm6 produced them.
2. *A register* per crate (`raw/improvements.jsonl`) holds every way to be better, with its state, its moment and the behaviors an adoption may change.
3. *An adopted improvement has a reference of its own that runs.* It is written once as a patch to cm6 in the harness. A tool replays every fixture and runs cm6's tests on the patched cm6; the cases whose result changes get their new expected value from that run, and the tool fails if a case changes whose behaviors the row does not name. Ferrum is compared with cm6 where the two references agree and with the patched cm6 where they differ; reports count the two apart, per improvement. Where a standard defines the better behavior, its published test data runs against both the patched cm6 and Ferrum, so the patch is itself checked. An improvement that only adds has written tests.

So a difference on purpose is never a failure (the reference expects it), an error is never excused (outside the changed cases Ferrum must still equal cm6, inside them it must equal the patched cm6), and the list of what differs from cm6 is computed, not declared.

**What I tried before relying on it.** With the existing replay tool I replaced `findClusterBreak` in the harness by one built on Node's `Intl.Segmenter` (UAX #29, Unicode 17.0) for calls inside its domain, and replayed the four chunks that are programs today: 126 of 3,823 fixtures changed, all in chunk `text`, none in `change`, `rangeset` or `facet`; every changed fixture names a behavior of the row `state.imp.001`; 71 of the 181 fixtures of `state.findClusterBreak.B9` changed, the other 110 record cases where the two rules agree or calls outside the patch's domain. The run took the time of a normal replay. The harness file was restored afterwards and nothing of the trial is committed: the patch and the tool are written when the improvement is made. A fact found on the way, for the orchestrator: the harness loads the package's built file (`dist/index.cjs`), not `src/index.js`.

**Alternatives and why each lost.**
- *A list of fixtures to skip per improvement.* Ferrum's behavior on them is then unchecked, and the list is written by hand.
- *Expected values for the changed cases written by the test-writer from the improvement's description.* Prose as the source of values is what the specification stage showed to be the unreliable part (`docs/workflow/learnings.md` W39–W42).
- *A switch in Ferrum (a feature that restores cm6's behavior) so that the unchanged suite still runs.* Two behaviors to maintain forever, and the shipped one is the one not compared with cm6.
- *Compare only on inputs outside a predicate that describes the improvement's domain.* The predicate is a second description that can be wrong; the patched run computes the domain.

**Cost.** One patch per improvement that replaces a behavior, one tool written once (`tools/`), one more run of cm6 per oracle case. The patches of adopted improvements of a lower crate are loaded when the crates above record their fixtures, so their changed cases are found the same way.

**Confidence.** High that values must come from a run and that the floor stays untouched; medium-high on the patch as the general form: it fits an improvement that is local in cm6's code, and an improvement that would need a different structure in cm6 has no small patch. Such a one is decided with its own reference when it appears.

**Reopens.** E10 refuted; an improvement whose patch cannot be written in cm6; a changed case that the tool attributes to no row.

## 2026-11-14 · What a replayer leaves out is decided before it is written; a deviation's fixtures are computed on a patched cm6; outcome of E7

*Decided by the consultant at the end of step A of `ferrum-state`. Binding text: `docs/workflow/specification.md` §4 (`raw/decisions.jsonl` field `fixtures`, `raw/replay.jsonl`); `docs/workflow/implementation.md` §5; `tools/spec_check.py`; `tools/spec_facts.py`. The crate's side, with the measurements: `docs/decisions/ferrum-state.md`, "S5, second part". Ledger: E7 revised, E9 replaced by E12.*

**Decisions.**
1. *A fixture is not the unit of what Ferrum cannot reproduce; a call is.* The replayer leaves out the calls that have no counterpart and compares the rest of the fixture. A whole fixture is left out only when nothing remains.
2. *The fixtures of a deviation are computed.* The deviation is written into the harness copy of cm6, every fixture is replayed, and the fixtures whose output changes are the row's list. It is the mechanism already decided for improvements, used for the cases where Ferrum differs without being better. The replayer finds the same condition from its side, and the two lists must be equal.
3. *One row per op that observes more than the documented API* (`raw/replay.jsonl`), written by the consultant at S5. `tools/spec_check.py` counts the ops that have none; the count is not a failure, so that a worker who adds an op is not blocked by a file it may not write, and the specification is approved at zero.
4. *What only the signatures decide is frozen after the first run.* Inputs that Rust's types exclude cannot be listed before the skeleton exists. The replayer writes each one with its argument and value, the consultant approves the file, and the replayer then fails on any difference.
5. *`fixtures_to_list` and the part of `tools/spec_facts.py` that served it are removed*: no row owes a list, and a row's list is now computed by the run of item 2.

**E7** (step A after its pilot: budgets and runs of the check). Cost is confirmed: each of A2 to A5 stayed under 1.5 times its budget (1.37, 0.69, 1.17, 0.74) and the four cost 1,055,718 tokens against 1,250,000. Runs: A2 two, A3 three, A5 two; A4 four, of which two failed only because the check compared the form of an output and not its value (Q58), a defect of the tool that the worker could not fix. Recorded as revised, not confirmed: the expectation counted every run, and what measures a worker is the runs that fail on its own output. A later plan states it that way. Where the tokens went, per fixture: `change` 109, `text` 168, `state` 361, `facet` 446; `state` wrote its extensions in the vocabulary `facet` had built and cost less per fixture than `facet` did. Each chunk still wrote harness ops of its own (`list` twice, the arithmetic ops in `text` and in `state`); whether the language of `tools/cm6/program.ts` takes them is decided at the end-of-stage review (S6), before another crate writes fixtures.

**Alternatives.** A failing check for an op without a row: it blocks step B's worker on a file only the consultant writes. Hand-written lists: 170 fixtures for one row, found by a run in two minutes and by reading not at all. Recording E7 as confirmed: the fourth run happened.

**Confidence.** High on 1, 2 and 5. Medium-high on 4: it rests on a reading of a file by reason, which the first full run of the replayer will size.

**Reopens.** E12 refuted.

## 2026-11-14 · End of the specification stage of `ferrum-state`: the review, M20, harness ops into the language, positions written with the op, planned paths

*Decided by the consultant (M20; the question the second part of S5 left for S6; the end-of-stage review of `docs/workflow/README.md` §7), in the same call as the approval of the specification (`docs/decisions/ferrum-state.md`, "S5, third part"). Binding text: `docs/parity/ferrum-state/plan.md` step D; `docs/workflow/specification.md` §4 (`raw/positions.jsonl`), §5 item 3; `tools/check_refs.py`, `tools/README.md`; `.claude/agents/test-writer.md`, `.claude/agents/implementer.md`. Learnings: W48, W49, W50. Ledger: E13, E14, E15, E16.*

**The review, from the ledger.** The stage cost 14.4 million measured tokens before this call. More than half (7.66 million) went to six samples and their fixes, the loop already replaced for the next crate (E1, E2, open until `ferrum-view`). S2 made 22 of the 29 mismatches the samples found. Steps A and B, run to a plan with a pilot and a check that shows every error, stayed within 1.5 times their budgets and passed at the worker's own run; that is the shape the implementation plan keeps. Work an agent did that a tool could do: the 13 coverage artifacts (M20), and the reading of header marks against code. No expectation's checking point is reached at this point: E1, E2 and E11 wait for `ferrum-view`, E3 to E6, E8, E10 and E12 for the implementation and conformance of `ferrum-state`.

**Decisions.**
1. *M20: the tool drops the module-end artifact and says how many it dropped.* The zero-count range of each compiled module's last statement is a fact about the build, the same in every file of every crate, and an agent settled it 13 times by reading raw V8 ranges. The tool is changed once, by the orchestrator, and accepted on ground truth we already have: after the change `raw/coverage.jsonl` of `ferrum-state` holds exactly the 13 sites that are not artifacts, and the count of dropped ranges is 13. Dropping is printed, never silent. *Lost:* a per-file list of known artifact lines (written by hand, wrong at the next release); ignoring every site on a declaration line (`mirrors/cm6/state/src/char.ts:37` holds the artifact and a real conditional); leaving it to each coverage step (13 readings per crate, 36 in `view`, one per file of `mirrors/cm6/view/src`). If V8's data does not identify the range without such a list, the question comes back with that fact. Step B's cost per site (223,199 tokens for 33 sites, about 6,800) is the basis of the next coverage budget, counted on the sites left after the drop.
2. *Harness ops that several chunks wrote move into the language, now.* About twenty names (`let`, `map`, `record`, `list`, `item`, `ints`, `count`, the arithmetic) are registered by two or more chunks. Moving one into `tools/cm6/program.ts` is proven by the check itself: if one implementation replays every fixture of every chunk that uses the name, the ops were the same. The Rust replayer then writes each once, and `ferrum-view` starts from a fuller language. A name whose chunks need different implementations stays apart and says so. No fixture input changes (E8 holds). Ops that call cm6 stay per chunk: the replayer identifies an op by chunk and name. *Lost:* deciding it at the S0 of `ferrum-view` (the replayer of `ferrum-state` would by then have read two implementations of each and guessed which are equal); renaming to one vocabulary (it re-records inputs).
3. *Positions are written with the op, by its author.* In `ferrum-state` the marks were prose without the text, read afterwards for 272,809 tokens, and the reading found 32 numbers unmarked. From the next crate each op's positions, results and callback arguments included, get their row of `raw/positions.jsonl` when the op is written. Whether the rows become declarations the tool can check during replay is decided in the plan of `ferrum-view`'s specification, from what the replayer of `ferrum-state` needed.
4. *A document may name paths the work will create.* `tools/check_refs.py` reported the two paths of `design.md` that the implementation creates, and the implementation plan names more. A line `<!-- refs:planned … -->` declares them; they are counted while missing, and the line is reported as stale once a path exists, so it cannot outlive its reason. *Lost:* `refs:ignore` on each line (it also hides a wrong path on the same line); not naming the paths (the plan must say where the replayer lives).
5. *The definitions of `test-writer` and `implementer` no longer ask for scaling probes*, and point to the card for what the plan now defines (written tests, the unit's part of `implementation.md`). Cost is measured against cm6 at conformance (G8); a probe timed by the code's author is read by nobody.

**What I checked before relying on it.** The check after my rows: "ops … without a row of raw/replay.jsonl: 0", "checks passed". `tools/check_refs.py` after the change: 0 findings, the planned paths counted, and a stale marker reported when I named an existing path. The figures of the review are recomputed from `docs/progress/ledger.jsonl`.

**Confidence.** High on 1, 4 and 5. Medium-high on 2: the proof of sameness is mechanical, the number of names that turn out to differ is unknown. Medium-high on 3: it moves the work to the worker who knows the op, and a mechanical check of the marks does not exist yet.

**Reopens.** E13 to E16 refuted.


## 2026-11-14 · Each kind of work goes to what does it best: the intent, the record of the method's evolution, and the fixture runner of `ferrum-state`

*The principle was decided by the maintainer (their words: `dev/maintainer/instructions/2026-11-14-ferramenta-e-evolucao-do-metodo.md`, given in the orchestrator's session and passed on by it) and integrated by the consultant at their request. The rest was decided by the consultant; the maintainer offered the runner as a line of reasoning to evaluate, not as an order. Binding text: `docs/foundation/maintainer-intent.md` "How it is reached"; `docs/workflow/README.md` §5 "Tools before agents", §7; `docs/workflow/evolution.md`; `docs/parity/ferrum-state/plan.md` "Implementation"; `.claude/agents/consultant.md`, `.claude/agents/test-writer.md`, `.claude/agents/implementer.md`; `.claude/skills/ferrum-run/SKILL.md`; `tools/cm6/lang-cases.ts`, `tools/cm6/replay.ts` (`--trace`), `tools/trace_diff.py`, `tools/spec_check.py`, `tools/README.md`. Ledger: E18, E19, E20.*

**1. The intent.** One line was added to "How it is reached": where code does a step with more precision and at lower cost than an agent, the orchestrator and the consultant look for that automation, and the reasoning of a model is kept for judgment, research, critical review and synthesis; it is weighed case by case, is not a rule to replace agents, and often the best result is both. I added one sentence the maintainer did not write and that their intent already implies ("each change says what measurement will confirm it"): a tool is tried on real data before it is relied on and says what will confirm it. A tool nobody has seen fail is as much a belief as an agent's summary.

**2. The record of the method's evolution: a document of its own, `docs/workflow/evolution.md`.** Its readers are the orchestrator and the consultant at the moments they change the method, so it is built for that use: the levels the work went through (named by what does the work and how an error is found), the milestones as before, after and why with the measurement of each, the signs of a friction, the order of questions that says whether the answer is a tool, a fact the producer writes, a small language, or work kept in an agent, and the rules for building the tool. It holds no evidence of its own: it points to the learnings, the records and the ledger. The maintainer's ladder is kept; the rungs are named by function and not by the species of the metaphor, because a later agent must recognize its own situation in a rung, and "agents check agents" can be recognized where "Neanderthal" cannot.
- *Lost:* growing `learnings.md` (it is a dated log of observations, 96 long rows, read to revise one point; a training text needs an order and a conclusion); growing `docs/decisions/method.md` (records are not rewritten, and a pattern spread over fifteen entries is what the reader lacks); a section of `README.md` (loaded whole by every session, and this is needed at four moments).
- It is read at the four review points and before a card for a step no crate has run; `README.md` §5 and §7, the consultant's definition and `/ferrum-run` point to it. It is not injected into every session.

**3. The practical case: should a data-driven runner in Rust, or a generator, consume `fixtures/*.jsonl` directly?** Yes to the runner, and it was already the centre of the implementation plan: the replayer reads the fixture files, and none of the 4,965 fixtures becomes a written test. What the maintainer's question made me do is ask it of every other piece of the stage. What I found, and decided:

- *The bindings stay with an agent.* A generator would need a declaration of each op. There is none: an op is a function in `interp.ts`, 255 of them touch cm6, and its Rust form needs the crate's signatures (D12, D14), the text each position is measured on (`raw/positions.jsonl` words it in 126 different ways) and what `raw/replay.jsonl` leaves out. Counted today from `raw/fixture-ops.jsonl`: 28 ops of the language, 36 harness ops of chunks, 255 that touch cm6. What a tool can do there is the join: the ops the replayer registers against the ops the fixtures run.
- *The evaluator of the language gets a reference that runs* (step R, `tools/cm6/lang-cases.jsonl`). The plan had the evaluator, the ops of chunk `text` and 32 ported tests in one step of 700,000 tokens, with the evaluator tested on literals its author would type, and unable to show a single fixture `equal` until the code existed. So the first failures would have mixed three possible causes. Now 47 programs that touch no cm6 value are recorded with the outputs `program.ts` gave, and the core must reproduce them before any op of a chunk exists. It is the rule "expected values come from a run" applied to the one part of the proof that had escaped it.
- *A failing fixture is located by a tool* (`tools/cm6/replay.ts --trace`, `tools/trace_diff.py`). The specification's unbounded cost was agents settling by argument what a run could settle (7.66 million tokens). The same shape was waiting in "A check that is wrong": an implementer and a test-writer, each seeing half. The trace gives the first evaluation at which cm6 and Ferrum differ and whether that op touches the crate at all.
- *Every check of a step is one tool* (`tools/impl_check.py`), run by the worker on its own output. The plan left the checks of every step to commands the orchestrator would compose. Steps A and B showed that a worker who can run its whole check is merged clean. The literal comparison of ported tests, which conformance G3 asks for, runs when the tests are written, not after their code.
- *The replayer writes facts per fixture and the tool counts.* Aggregation per behavior and per decision row moves out of the Rust the test-writer writes and into the tool, where the next crate has it for nothing.
- *The directory of fixtures is a parameter*, so the same replayer serves the fresh seeds of conformance and the improved fixtures of the delta.

**What I tried before relying on it.** The trace was run on fixtures of chunks `text` and `state` (a program with nested `map`, an uncaught throw, values of cm6 classes) and on a language case. `tools/trace_diff.py` was run on an equal trace (exit 0) and on two altered ones: a changed result of an `api` op inside a `map`, with its consequences up the chain, was reported at the inner op and not at the outer ones; a changed harness op was reported as the replayer's. The 47 language cases were generated, read one by one, and one sub-case was removed because its output was an error message of V8 (`over.map is not a function`), which a Rust evaluator should not have to imitate. `python3 tools/spec_check.py ferrum-state` passes with the cases wired in (172 seconds in this session). `tools/impl_check.py` is not written: its inputs do not exist yet; the plan fixes its subcommands, the formats it reads and how each check is accepted.

**Alternatives and why each lost.**
- *Generate one Rust test per fixture.* 4,965 tests that copy data into source: the copy goes stale, and a new fixture needs a new generation. The runner reads the data.
- *Generate the op bindings from `interp.ts` or from the headers.* Generation from code or prose is an agent's reading under another name; where it guessed wrong, a non-ASCII fixture would fail and an agent would repair generated code it did not write.
- *Run cm6's own tests and the TypeScript interpreters against Ferrum through a JavaScript binding*, porting nothing. It needs a cm6-shaped JavaScript facade over every public item, with callbacks crossing the boundary and positions converted inside it: the same number of bindings as the ops, in a form no user of Ferrum will ever call, plus a dependency of its own. The ported tests also show that the Rust API can express what cm6's users write, which a facade would hide.
- *Replay each fixture with cm6's recorded results in place of Ferrum* to prove the evaluator on all 4,965 programs before any code. It needs a model of the order in which every op evaluates its arguments, for a gain the 47 cases and the trace already give at a fraction of the work. Taken up again if E18 is refuted.
- *A shared crate for the replayer's core now.* `ferrum-view` will read the same language, but what it shares beyond the evaluator is not known. The core's language module imports nothing of `ferrum_state`, which a tool checks, so lifting it later is a move.
- *Leave the plan as it was.* It was sound on what proves parity; it left to agents four things a run or a join decides.

**Cost.** Step R adds a context: R 250,000 and U1 checks 500,000 against 700,000 before. The tool of the stage is the orchestrator's work before U0. In exchange the reusable part of the replayer is measured apart from the per-chunk part, which is what the budgets of U2 to U4 and of `ferrum-view` need.

**Confidence.** High on the intent text and on keeping the bindings with an agent. High that the language cases and the trace are right in kind; medium-high on their size (47 cases cover every op of the language, not every interaction). Medium on the budgets of R and U1: no implementation step has been measured. Medium-high on the form of the evolution document: its test is whether a later review uses its questions.

**Reopens.** E18, E19 or E20 refuted; an op vocabulary in `ferrum-view` regular enough to declare (then a generator of bindings is asked again, with that fact); a review of the method that does not use `docs/workflow/evolution.md`.

**Raised by me, not asked.** (1) G3's literal comparison was a conformance step for a defect made at the checks step; it now runs where the defect is made. (2) The replayer of `ferrum-state` is also the driver of the differential oracle (G5) and of the improvement delta, so its fixture directory must be a parameter from the first version. (3) The maintainer's question assumed the fixtures are "100% structured"; the inputs are, the ops' bindings are not, and that boundary is where the agent's work lies.

## 2026-11-15 · M21: a ledger row names the model that served the run

**Question (M21).** A `step` row of `docs/progress/ledger.jsonl` said at which effort a run was made but not which model made it, so a run of the consultant on Fable 5.2 at `medium` read as an Opus run at `medium`.

**Decision, by the maintainer** (their words: `dev/maintainer/instructions/2026-11-15-modelo-no-ledger.md`; carried out by the orchestrator on their instruction, with no consultant call). Every `step` row has a field `model`, the id of the model that served the run (`claude-opus-5-5`, `claude-fable-5-2`), never an alias. The rows already written are filled from the fact the maintainer gave: from 2026-11-13 the orchestrator and the consultant ran on Fable 5.2 at `medium`; every other row is Opus 5.5.

**What was changed.** `tools/ledger.py`: `model` is a required key of `step`, a value that is not a model id is refused, and the report prints the runs by role, model and effort (seen: a row without `model` and a row with `model=opus` are both refused). `docs/progress/ledger.jsonl`: the 78 `step` rows carry `model`; the four orchestrator rows from 2026-11-13, recorded with effort `none`, now say `medium`. `docs/workflow/README.md` §5 "State", `tools/README.md` and `.claude/skills/ferrum-run/SKILL.md` say so.

**Left as recorded, not verified.** One consultant row of 2026-11-13 ("A pilot review") says effort `high`, where the maintainer's fact says `medium` from that day; its model is set to Fable 5.2 and its effort is unchanged, because nothing here shows which of the two is right for that run.

**Bears on later reviews.** E3 and the budgets of the pilot review compare rows by effort; they now read the model beside it. The model of a worker's row is the one its definition names (`.claude/agents/*.md`), which the orchestrator does not see confirmed in a finished run's notification; a failed run's notice did name it (`claude-opus-5-5`, step R, 2026-11-15).

**Binding text.** `tools/ledger.py` (docstring and `KEYS`); `docs/workflow/README.md` §5 "State".

## 2026-11-15 · The pilot review of the implementation of ferrum-state: what changes in the method

*Decided by the consultant at the review of the pilot of `ferrum-state`'s implementation (`docs/workflow/README.md` §7). The crate's part (Q84, Q85, the left-out entries, the budgets): `docs/decisions/ferrum-state.md`, "The pilot review of the implementation". Binding text: `rustfmt.toml`; `.claude/rules/rust-crates.md` Code 5; `tools/impl_check.py`; `tools/ledger.py`; `tools/README.md`; `docs/parity/ferrum-state/plan.md` "Ported tests and written tests" and the paragraph on one worker at a time. Ledger: E25 to E29, and the results of the pilot's expectations.*

**1. The code is formatted, and every step's tool checks it.** Step R reported that `cargo fmt --check` differed in the tests and in `charcategory.rs`, with no configuration and no check. Unformatted code is debt that every later diff carries, and checking it is a tool's work at no tokens. The configuration is the one the crate was already written at: with `max_width = 120` and `use_small_heuristics = "Max"`, 28 hunks in 14 files differ; with rustfmt's defaults, 311 hunks in 29 files. So the change reformats least of what exists. `cargo fmt --all -- --check` runs in every subcommand of `tools/impl_check.py` (seen to fail on the 14 files); the workers run `cargo fmt --all` before their checks. The orchestrator formats the tree once, in a commit of its own, and lists the test files as changed for `rustfmt.toml` only, so that the "checks unchanged since their commit" check stays exact. *Lost:* rustfmt's defaults (ten times the churn, for a width nobody here reads at); no check (the debt grows with every unit).

**2. A model of a unit written by its `test-writer`.** U1's test-writer, unasked, wrote a flat model of `Text` in scratch to run its ops before the code existed: 697 fixtures `equal` and the control run at zero against it, and the first replay of the real code gave no mismatch. A model cannot make a false pass: expected values come from cm6 whatever runs them, and the control run catches a replayer that compares less. Its risks are cost and contamination. So it is the worker's own means inside its budget, never committed nor shown to an implementer, reported as counts against a model, and written only where it drops structure and keeps values; where the values are the algorithm (change sets, range-set layers, state slots), it is the unit written twice by the worker who must not write it. No budget counts on one, and rounds of a wrong check are budgeted instead. *Lost:* forbidding it (it bought U1's clean first replay for a part of one budget); requiring it (for U2 and U4 it is the code); a model shared with the implementer (the checks would then be written against the code they check). Reopens: three rounds of a wrong check in one unit.

**3. One worker at a time**, through the stage: the reasons are in the crate's record. What generalizes: a lesson of a code step reaches the next unit's checks only if they are written after it, and an isolated worktree lacks every untracked input (`mirrors/`, `.harness/`, `target/`).

**4. What has no compared fixture is sorted by the tool.** `code` and `handoff` print the behaviors a row of class `form` names and those whose every fixture needs input the signatures exclude, and fail on the rest. A list of such behaviors is never written by hand; the printed list is read by the consultant with the left-out file.

**5. An expectation with several checking points gets a `partial` result** (`tools/ledger.py`): the report shows it open with the date of the partial result. Five expectations of this stage name both the pilot and the end of the stage; closing them at the pilot would drop the second measurement, and re-issuing each under a new id would scatter one expectation over two. A value other than the four outcomes is refused (seen).

**Confidence.** High on 1, 4 and 5. Medium-high on 2: one unit measured, and the evidence that it helped is one clean replay. Medium-high on 3.

**Reopens.** E27 or E28 refuted; a stage that runs without a usage-limit cut (3).

## 2026-11-19 · The end-of-stage review of the implementation of ferrum-state

*Decided by the consultant at the end of the implementation of `ferrum-state` (`docs/workflow/README.md` §7). The crate's part: `docs/decisions/ferrum-state.md`, "The end of the implementation stage". Binding text: `tools/ledger.py` (what `tokens` counts), `tools/impl_check.py` (two messages), `docs/workflow/evolution.md` §2; ledger: the results of E4 to E36 whose point was this stage, E38 to E40.*

**Where the tokens went.** The stage counts 8,221,508 in the ledger's unit, against about 6 million planned (E6, refuted). The workers' steps came to about 5.0 million, within what the plan's table and rounds allowed; the consultant's sixteen calls came to about 3.2 million, 39 percent of the stage. Rounds that changed checks after their code: nine of the `test-writer`, 325,774, 4.0 percent (E19). The steps that made what a later step found: the U4b checks (7, found at the U4 code step), and my own decisions of this stage (four low escapes, from Q75 to Q78, Q92 and Q93, Q96 to Q99, Q100 to Q104; four more found in this call: the two sites Q109 missed, a row's list computed without D12, and the rule of E26 accepting behaviors with a half Ferrum can express). So the overrun is the consultant's, and it is the price of each step's questions being decided by reading cm6 again rather than argued; I make no change to it now, because the ledger cannot tell a call's fixed context from its reading (next point), and a change without that number would be a guess.

**What the ledger's `tokens` counts.** The number is the `total_tokens` of a run's completion notice. Claude Code's documentation says the Agent tool's `totalTokens` covers the run's final request only, input, output and cache together, and is "not a total across the whole run" (`mirrors/claude-code-docs/en/hooks.md`, the table of the Agent tool's `tool_response`); a total across a run of a hundred requests would be tens of millions, not the 200,000 to 560,000 recorded, so the ledger has been counting the context each run ended with. That is a consistent measure of how much a run had to hold, and every budget and expectation here is in that unit, so their comparisons stand. It is not what the work consumed, and a run that compacted under-counts. `tools/ledger.py` now says so, and the orchestrator confirms the source. A true count needs the usage counters `mirrors/claude-code-docs/en/monitoring-usage.md` describes, which need the environment's setup; asked when a decision depends on consumption rather than size. *Lost:* relabelling every row (the unit did not change, only its name was imprecise).

**Two tool messages that were read wrongly.** `handoff` printed "99 of 143" for 99 holding and 44 not, and the first five fixtures of a list of 34; both were carried to me as the reverse and as five. Each line now prints both counts and the whole list. A message a reader can take two ways is a defect of the tool, as a silent exception is.

**A rule widened is applied by a run over the file, not by recalling its sites.** Q109 said every site was read and missed two (rangeset.ts:290, facet.ts:547); this approval found them by grouping every left-out entry by chunk, op and argument with its values. `handoff` prints that grouping from now on; the next widening of D12, and the approval of `ferrum-view`'s left-out file, read it.

**For the plan of `ferrum-view`'s implementation, not changed now.** Five questions of this stage were a signature that could not take what a fixture passes (Q87, Q97, Q100, Q110, Q115; E21 expected at most three). `raw/fixture-ops.jsonl` holds the kinds each op passes, so a join of those kinds against the skeleton's signatures can run before the skeleton is approved. It is weighed when that plan is written.

**Confidence.** High on the reading of `tokens` (the documentation and the size of the numbers agree); the orchestrator's confirmation closes it. High on the two messages. Medium on the grouping as a guard: it showed both misses here, and E40 measures it.

## 2026-11-24 · M22: the checks of a finished stage mean the same at every session

*Decided by the consultant (M22, raised by the orchestrator). Binding text: `rust-toolchain.toml`; `docs/workflow/README.md` §5 "Versions"; `docs/parity/ferrum-state/plan.md` "Conformance" step 1 (the dated nightly); `dev/maintainer/ambiente.md`. Ledger: E44.*

**Question.** In a fresh container (node 22.23.5, rustc 1.100.0) `spec_check ferrum-state` failed on 215 fixtures whose only difference was the stamp `engine.node` (22.23.4 recorded), and `handoff` failed on 8 warnings of a clippy lint new since 1.97.0 (`chunks_exact` with a constant size, `crates/ferrum-state/src/change.rs`). Nothing pinned either version.

**What a check is for decides which version it must run on.** The two failures are of different kinds.
- *Rust* runs Ferrum's own checks: build, lints, rustfmt, rustdoc's JSON format (which `tools/ferrum_pub.py` reads, format 57 at 1.97), and Ferrum's Unicode data (Q7: word categories come from Rust's `char`). A newer toolchain changes what those checks say about code that did not change, so the same commit passes at one session and fails at the next, and no failure can be told from drift without a diff by hand. That is a check whose meaning moves; it is pinned. *Tried:* `rustup toolchain install 1.97.0` took 18 seconds here; `rustup` installs a toolchain file's version by itself at the first `cargo` call (tried with 1.96.0 in a scratch directory); with 1.97.0, `python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2` ends "checks passed" in this container on node 22.23.5. `Cargo.toml` already declares `rust-version = "1.97"`. The nightly the coverage needs is pinned by date in the plan's command (`nightly-2026-11-23`, installed here in about 20 seconds with `llvm-tools-preview`).
- *Node* runs cm6, and its output is the reference. If a Node changed a result, that would be a fact about the reference, and the regeneration check failing is the right alarm. The patch version changed no result here: the 215 lines differed only in the stamp. The stamp's other two members, `unicode` and `icu`, are the engine data results depend on (Q7); `node` is a description no reader of a fixture uses (the interpreter and the replayer leave `engine` out). So the stamp keeps `unicode` and `icu` and drops `node`, and the Node version of each verdict is recorded where `conformance.md` §1 already asks. Pinning Node instead would make the alarm silent: a session would have to install the old Node, and a result that changes on today's engines would never be seen.

**Decision.**
1. `rust-toolchain.toml` pins 1.97.0 (minimal profile, clippy and rustfmt); the coverage nightly is `nightly-2026-11-23`. A toolchain change is a commit of its own, between stages, that runs every finished crate's checks again, fixes what new lints find, and compares `char::UNICODE_VERSION` with the fixtures' `engine.unicode`. The 8 warnings of 1.100.0 are fixed then, not now: the code was approved at 1.97.0, and conformance is about to read it.
2. The writers of `engine` in chunk `text` (`docs/parity/ferrum-state/oracle/cm6/text/gen-category.ts:26`, `probe-category.ts:9`, `s4-tags.ts:237`, and the comments at `gen-category.ts:8` and `interp.ts:8`) stop writing `node`; the 215 fixtures of `fixtures/text.jsonl` are regenerated, differing in that member only. The orchestrator makes the change, since the generators are the specification's, and checks that the diff is exactly the 215 `node` members and that `spec_check` then passes on the container's Node.

**Lost.** *Pin Node* (an `.nvmrc` or a Node downloaded by the harness): it keeps the check passing by hiding the one change it exists to show. *Compare fixtures ignoring `engine.node` in `spec_check`*: an exception in the tool for a field nobody reads, where the data can simply not hold it. *Fix the lints now*: it changes approved code at the start of conformance for a tool's opinion, and the next toolchain would bring the next lints anyway. *Track the newest stable*: every session could find new failures in finished work.

**Confidence.** High on Rust: tried. High on the Node part: the diff showed only the stamp; what I did not verify is that no Node of another minor version changes a result, which is what the check now reports if it happens. **Reopens.** A Node that changes a fixture's result; a reason to raise `rust-version` (a library, a feature), which is then the toolchain step of item 1.

## 2026-11-24 · M23 and M24: budgets as context, a stop-loss that can stop, and where G8 is written

*Decided by the consultant (M23 and M24, raised by the orchestrator on 2026-11-24 at step 1 of the conformance of `ferrum-state`). Binding text: `docs/workflow/README.md` §5 "Budgets" and "Stop-loss", §8 (the transcript); `.claude/agents/test-writer.md` (write guard); `docs/parity/ferrum-state/plan.md` "Conformance" step 2. Ledger: E43 (partial), E48, E49.*

**M23. Step 0 used 55,034 tokens of a budget of 30,000.** *What the number is.* The ledger counts the size of a run's last request (2026-11-19, "What the ledger's `tokens` counts"): the context the worker ended with, not what it consumed. So a budget is a context size, and mine for step 0 was below what the card required it to hold: the smallest runs of a `test-writer` or an `implementer` in this crate end at about 15,000 tokens (14,427, 15,771, 16,198 in the ledger), which is the definition, the rules a crate file loads and a card; step 0's card asked for `driver.rs` (about 740 lines), `rules.rs`, the docstring and `control()` of `tools/impl_check.py`, and a tool run of 1,123 seconds whose output it kept. That is 50,000 to 60,000 by the same arithmetic, which is what it used. The overrun is the estimate's, not the worker's: it finished in one attempt and every check passed. *Decision.* A budget is estimated when the card is written, as the role's smallest run plus the files the card asks to read whole plus the tool output it keeps plus a third (`README.md` §5 "Budgets"); the plan's figure is a ceiling the estimate is checked against, and a card whose estimate exceeds it says so. The budgets of steps 2 to 4 are estimated that way when their cards are written. *The stop line that could not stop.* The orchestrator wrote that a worker returns only at its end (`learnings.md` W51). That holds for the notice, not for the run: a running subagent's transcript holds every request's `usage`, and I read my own while it ran (`README.md` §8). The orchestrator watches it from the spawn and stops the worker at the line with `TaskStop`, after trying both on its next worker. The same transcript gives what a run consumed (the sum over its requests), which the ledger has lacked since 2026-11-19: `tools/ledger.py` gains an optional `consumed` key beside `tokens`, filled from the transcript by the orchestrator, so that a later decision about cost can rest on consumption. *Lost:* raising the plan's figures by a factor (it repeats the error at another scale); dropping the stop line for workers that return at the end (the line is now enforceable). *Confidence:* high on the reading of the number; medium on the estimate, which E48 measures on steps 2 to 4.

**M24. G8 is a `test-writer`'s, and its guard refused the paths.** *Who writes it.* Benchmarks are written from the `cost` rows, and their inputs are chosen to show the cost class; an author who has read the code could choose inputs that flatter it, so the role that has not seen the implementation stays. *Where.* `crates/ferrum-state/benches/g8.rs`, one target with `harness = false`, whose `[[bench]]` entry in the crate's manifest the orchestrator adds (three lines, before the card); the cm6 script and both sides' results in `docs/parity/ferrum-state/bench/`. The `test-writer`'s guard now allows `crates/*/benches/**` and `docs/parity/*/bench/**`; `oracle/` stays closed to it, since its generators are the specification's. *With what.* `std::time::Instant` and `std::hint::black_box`, the median of repeated runs, on both sides by the same method: a growth class across a factor of 100 is visible without the statistics a harness crate adds, and `design.md` §1 says "No other" dependency for a reason that holds for dev-dependencies too (every dependency is reviewed and licensed). *When.* The worker runs each entry at size n to see it work; the timed run is the orchestrator's, when mutation and replays are not sharing the machine. *Scope.* One entry per item that has a local or logarithmic behavior (236 items), not per behavior; the 173 behaviors no pattern of `conf_check costs` settles are sorted by the worker first, and I read that sort at the acceptance. *Lost:* tests under `tests/` with `#[ignore]` (built in debug by `cargo test`, and a file `impl_check` would count as a test file of a unit); an `examples/` binary (no manifest entry, but examples are what an application reads as usage); criterion (a dependency tree for statistics the class does not need). *Confidence:* high.

## 2026-11-24 · M25 and M26: how a conformance verifier's work is split, and how a mutant that times out counts

*Decided by the consultant (M25 and M26, raised by the orchestrator at step 3 of the conformance of `ferrum-state`). Binding text: `docs/workflow/README.md` §5 "Budgets"; `docs/workflow/conformance.md` §2, G2 "Mutation"; `docs/parity/ferrum-state/plan.md` "Conformance" steps 1 and 3. Ledger: E50, E51.*

**M25. The verifier of U1 did not fit its card's budget.** *What the numbers say.* It ended at 189,546 tokens against an estimate of 140,000 (1.35 times, below the stop line of 1.5) after 67 requests that consumed 6,966,849, with 140 verdicts written and three parts left: U1's coverage lines and branch outcomes, the read of the replayer's core, and the hazards traced one by one. Its largest cost was what made its mutant verdicts worth having: it built each of the 26 surviving mutants into a copy of the crate and ran a probe against it, which turned 20 into confirmed findings with inputs and 6 into shown equivalents (W52), where a reading gives guesses. The card's estimate counted files to read and verdicts to write, not runs. The other units are larger: 50, 36, 33 and 66 sampled items against U1's 35, and 13, 29 and 16 survivors, with the timeouts still to sort (M26). One card per unit would then overrun everywhere, and a run near 200,000 tokens is where parts get dropped for budget, as here.

*Decision.*
1. A budget counts every run the card asks for, beside the files and tool output (`README.md` §5); a card whose estimate is above about 140,000 is split by the kind of work, so that no run holds what another part needs.
2. For this stage, each unit's verification is two runs: *readings* (written tests, sampled cases, hazards, G9's list, the G7 lists, the replayer reads) and *gaps* (surviving mutants by running them, missed branch outcomes and unsorted lines, the unit's G5 mismatches). A unit whose two estimates add up to less than 140,000 runs as one. The rest of U1 is one run, which also writes again the three verdicts Q136 settles.
3. Two parts of the work are determined by data, and go to tools of the orchestrator before the next run: which checks name the behavior a hazard sits on (`conf_check hazards <unit>`, from what `handoff` writes), and applying a mutant, building a probe against it and diffing the probe's output with the unmutated one (`conf_check mutant-probe`, the U1 verifier's 23-line script made general). The verifier keeps what needs judgment: whether a check exercises the hazard, which inputs a probe must contain to reach a mutant, and which behavior a difference breaks. The probe tool is tried on U1's 26 mutants and must give the verifier's 20 and 6 before a gaps run relies on it.

*Lost.* A larger budget for one run per unit (the context would pass 200,000 on U2 and U4b, and the parts most likely dropped are the ones no later step reads); judging mutants by reading only (cheaper, and what W52 shows would have missed the confirmation of all 20); a split by items (each run then reads the same sources and lists, and both halves need the probe). *Confidence:* medium-high; E50 measures it on the next runs. *Reopens:* a split run that ends far below its estimate (the split was not needed), or a gaps run whose probe tool does not reproduce U1's verdicts.

**M26. A mutant that times out.** *What the rerun shows so far.* At 17:13 UTC, 10 of the 86 mutants run again with `--timeout 300` (33 times the 9-second baseline) had all timed out again, and every log names tests that ran for more than a minute: ported cm6 cases such as `test_cm6_state_21_can_split_changes` and `test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace`, whose test binaries finish in 0.05 seconds unmutated (`mutants.out/log/baseline.log`). Those are loops that do not end, not slow code. *Decision.* A timeout is not a survivor by default, nor caught by default; the logs decide. One that times out again at about thirty times the baseline while its log shows a test of a sub-second binary still running after a minute is caught by a hang, and the verdict counts it apart from the caught ones. Any other (expected only where the long-running test is the replay test, which runs for seconds) is run once more at ten times that limit and counts by its outcome there, or as a hang. One that ends at the longer limit counts by its outcome, and a survivor goes to its unit's verifier like any other. `conf_check mutants-missed` prints the sorting from the logs, so nobody reads 86 logs. *Why a hang counts as caught.* A check that never ends never passes, and a loop the person editing would see as a frozen editor is what the tests forbid: they expect a result. *Lost:* counting every timeout as caught (a mutant that only makes the code slower would then pass unread; the second limit separates it); counting every timeout as a survivor (72 verifier verdicts on mutants the logs already settle). *Confidence:* high on the rule; the share of timeouts that need the second limit is E51's measurement. *Reopens:* a timeout sorted as a hang that ends at a longer limit.

## 2026-11-24 · M27: what fills a verifier's context, and how the rest of step 3 runs

*Decided by the consultant (M27, raised by the orchestrator when the stop-loss fired on the second run of U1's verification). Binding text: `docs/workflow/README.md` §5 "Budgets" and "Stop-loss"; `docs/parity/ferrum-state/plan.md` "Conformance" step 3 and "Expected cost"; `docs/parity/ferrum-state/cards/verifier.md` (run kinds, the `hazard` lines, the budget paragraph); `docs/workflow/learnings.md` W53 (corrected). Ledger: E48 and E50 refuted, E54, E55.*

**Question.** The rest of U1 was estimated at 115,000 by the rule M25 amended and was stopped at 178,008 with two of its four parts done. The question read the overrun as the rule's figures for runs (10,000) and for the worker's own work (a third) being too low.

**What the transcripts show.** I measured both runs of U1 from their transcripts with a script (per request: the four usage counts, the tool results by tool and by what the command read, the attachments, the worker's own output), and attributed each request's growth in context to what arrived before it.
- *Runs were not the cost.* Of the second run's 59 shell results, those that ran a tool, a build or a probe gave about 700 tokens; the rest read files (`sed` over `driver.rs`, `lang/`, `src/`) or data (`python3` over `raw/*.jsonl`). In the first run, the one that judged 26 mutants by running them, tool and probe output was about 8,500 tokens. So M25's premise, that running the mutants filled the first run, was wrong too: in both runs reading filled the context, and the split M25 made still holds for a different reason (below).
- *A byte costs about 0.43 tokens, not 0.25.* On the seven largest single results with nothing else arriving in the same step, the context grew by one token per 2.1 to 2.7 characters (one result of 14,301 characters added 6,855 tokens; one of 18,366 added 6,852). What these agents read is code with line numbers, JSON rows and Markdown full of ids, which tokenizes far below the four characters per token the rule assumed. The card's list of what to read was about right in bytes and 1.7 times short in tokens.
- *The base was short.* The first request was 10,494 tokens. The first read under `crates/` attaches the rules scoped there (`decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`: 34,700 bytes), about 12,000 tokens, which the rule's base of 15,000 (measured on roles that had them) did not give the verifier; with its card, about 27,000.
- *Lookups outside the card are a constant of the role.* Both runs spent about 30,000 tokens reading what no card listed and every verification needs (`design.md` §10, decision rows, behavior rows extracted with `python3`, the unit's own verdict file).
- *Own work is about 0.45 of what it reads.* The output tokens (reasoning, which stays in the context, and the tool calls) were 48,123 against 119,383 tokens of input added in the second run (0.40), 54,417 against 121,449 in the first (0.45). "A third" was close; the error was in what it multiplied.
- *What the question's other figures were.* The extract of hazards was read once, in three parts of one file (three `Read` calls), not six times. The run stopped after holding the hazards list (about 18,000 tokens) and before tracing any hazard, so no run has yet measured what tracing a hazard costs.

With the corrected terms, the card of the second run comes to about 180,000 tokens for its four parts: the stop line was crossed because the estimate was wrong, not because the worker strayed.

**Decision.**
1. *The budget rule* (`README.md` §5): the estimate is the role's base (first request, the rules its paths load, its card), plus 1.45 times what it reads or keeps, at about 2.3 bytes per token, with the role's lookups outside its card counted (about 30,000 for a conformance verifier). A card above about 140,000 is split by kind of work, then by item group; two parts that fit together run together.
2. *A run stopped at its line is not resumed.* It holds what its line allows; resuming it adds the remaining work on top. Its appended verdicts stand and the next run starts from the unit's file. The stopped run of U1 is not resumed.
3. *Each unit's verification is split into three kinds* (`plan.md` step 3): *tests* (G2, G3), *hazards* (G7 hazards one by one, G9 and the G7 lists, the U4b replayer read, the `item` lines), *gaps* (mutants by probe, branch outcomes and lines, G5 mismatches, survivors of the timeout rerun). The M25 split into readings and gaps put the hazards and the tests in one run; with reading costed correctly the readings of none of U2 to U4b fit in 140,000. The cut is by kind because each kind reads different sources: the tests run reads test files and cm6's tests, the hazards run reads the unit's source and the hazards, the gaps run reads mutated lines and writes probes. Where a kind is still above 140,000, it is cut by item group (cm6 class or function), which keeps one module per run where the unit has two.
4. *Hazard verdicts get their own lines.* The card had no kind for a hazard, so a run could trace every hazard and leave no line showing it did, and the completeness E50 asked for could not be counted. Each hazard gets a line of kind `hazard`, id `<behavior id>:h<n>`, verdict `EXERCISED` with the check or `FINDING`; the run's check counts them against the tool's list.
5. *Two tools first, because their output is data the verifiers now gather by hand.* `conf_check hazards` prints, per behavior, its text, its item's decision rows, its compared fixtures by text class and the ops they run, and the hazard ids, restricted to item groups; the verifiers' `python3` lookups over `raw/behaviors.jsonl` and `raw/decisions.jsonl` were nearly half of their lookups (about 13,400 and 14,100 tokens), and whether a compared fixture holds text outside ASCII settles the first half of every D1 hazard. `ledger.py usage` gains the breakdown I made here, so that each pilot recalibrates the rule from its own transcript by a tool, not by my reading.
6. *U1's rest is the pilot of hazard tracing*, in two runs: `Text` and `Line` (84 hazards, about 140,000), then the other groups (67 hazards) with the three lines Q136 settles (about 120,000). The verdicts the two earlier runs wrote stay. After them the orchestrator takes the tokens per hazard from the breakdown and estimates the hazard runs of U2 to U4b from that number. Then U2, U3, U4a, U4b, each tests, hazards, gaps, with the estimates the plan lists. U1's gaps run again only if the timeout rerun leaves survivors in `char.rs` or `column.rs`.

**What it costs.** Step 3 comes to about 2.3 million in the ledger's unit (367,554 already spent on U1), against the 1.05 million planned. That figure sums each run's final context. What the runs consume (the sum over their requests) does not grow with the split: a run's fixed part (base and lookups) sits in every request whichever run makes it, and the part that grows with the work is quadratic in a run's length, so shorter runs consume less for the same reading. The ledger's figure goes up because each run's base is counted again; the consumption, which is what the plan pays, goes down. *I did not measure this on these runs*; E54's results, with `consumed` recorded per run, will show it.

**Lost.**
- *Raise the runs' figure and the third*, as the question read it: it would have fitted the second run by correcting the wrong terms, and failed on the next run that reads more and runs less.
- *Resume the stopped run*: it would trace 151 hazards on top of 178,000 tokens.
- *One larger budget per unit, no split*: a unit near 300,000 tokens, where the first run showed parts dropped.
- *Trace a sample of hazards*: G7 asks that every hazard have a check, every item with a hazard is in the sample by design (all 707 hazards are on sampled items), and a hazard with no check is exactly the silent divergence nothing later finds. Thinner evidence is not the saving.
- *Leave the rules of `crates/**` out of a verifier's context*: the verifier checks code against `decisions.md`; the naming file is the only one it barely uses, about 4,000 tokens a run, not worth a change to what loads where.

**Confidence.** High on the diagnosis: two transcripts agree on every term, and the corrected rule reproduces the second run. Medium on the estimates in the plan: the per-byte figure was measured on these roles' material and may differ on cm6's TypeScript; the cost of tracing a hazard is unmeasured, which is why U1's two runs are its pilot. **Reopens.** A run of the rest of step 3 that ends outside 0.75 to 1.25 times its estimate (E54); hazard runs whose lookups stay near 30,000 after the tool change (E55).

## 2026-11-26 · M28: estimating a run by its kind, and the rules that a shell read does not load

*Decided by the consultant (M28, raised by the orchestrator at step 3 of the conformance of `ferrum-state`; observation W54). Binding text: `docs/workflow/README.md` §5 "Budgets"; `docs/parity/ferrum-state/plan.md` "Conformance" step 3 ("Estimates after M28") and step 4; `docs/parity/ferrum-state/cards/verifier.md` ("Sources", "Budget"). Ledger: E54 settled, E56.*

**Question.** By M27's rule, U2's two *gaps* runs ended at 0.73 and 0.59 of their estimates and U3's *tests* run at 0.73, while every *hazards* run ended inside 0.75 to 1.25. The question read it as the rule overestimating gaps and tests runs.

**What the transcripts show.** I ran `tools/ledger.py usage --breakdown` on the three runs and on the four hazards runs of U2 and U3. A run's final size is exactly its first request plus the input that arrived plus its own output (the three sum to the last request in every one), so each term can be checked.
- *The base was 12,000 to 15,000 too high in most of them, by accident.* The rules of `crates/**` attach only when the Read, Write or Edit tool touches a path under `crates/`; the verifiers read code with `sed` and `grep`, so whether a run got the rules depended on whether it happened to use Read once. Over the thirteen verifier runs of this step, six had no rule of `crates/**` in context: U1's hazards of the other groups, U2's hazards of `EditorSelection`, both U2 gaps runs, U3's tests, U3's hazards of `RangeSet`. Those runs judged D11 to D15 from rows they grepped (a row of the table is one line, so the grep gave its whole text, but only of the rules they thought to look up). That is a defect of the card, not of the estimate: a verifier must judge against all the rules, so the card now names a file to Read first, and the base is then always the one the rule assumes.
- *Gaps runs read little and think much.* The `change.rs` gaps run added 41,450 tokens of input and wrote 50,020 of its own (1.21 times); the `selection.rs` run 29,484 and 16,574 (0.56). They read code by the lines a mutant or an outcome names, never the test files the estimate had counted whole. So their cost follows the number of mutants and outcomes, not the bytes of the files those sit in: fitted on the two runs, about 27,000 of fixed reading beyond the base, about 4,000 per mutant and 3,000 per branch outcome, which reproduces both runs within 2,000. Two runs fit three numbers loosely; the fit is a starting point for U3's first part, which is its pilot.
- *Tests runs were right but for the base and their own factor.* Their own work was 0.38 and 0.36 of what they read, not 0.45; with the rules counted and that factor, the rule gives 1.07 and 1.15 for the two tests runs.
- *Hazards runs were estimated per hazard already* (the orchestrator's figure from U1's two pilots) and ended between 0.98 and 1.22; their own factor ranged 0.30 to 0.65.

**Decision.**
1. *The base is made true, not lowered:* every verifier assignment's first Read is `crates/ferrum-state/src/lib.rs`, so the rules load once in every run (`cards/verifier.md` "Sources"); `README.md` §5 says that path rules load only through those tools.
2. *The rule is calibrated by kind* (`README.md` §5): the own-work factor is the kind's, and a run whose work is a count of like units read in parts is a fixed part plus a figure per unit, both from finished runs of that kind, the first such run being the pilot. For this stage: tests 1.37 times what they read; hazards as before; gaps 25,000 of base, 27,000 fixed, 4,000 per mutant, 3,000 per outcome or line, 15,000 per G5 mismatch (not yet measured).
3. *U3's gaps*, about 240,000 by that rule, run as three parts by region of `rangeset.rs` (about 107,000, 110,000 and 126,000), so that a mutant and the outcomes on the same lines are read in the same run; part A is the pilot of the other two. U4a's and U4b's gaps run as one, about 136,000. The plan's figure for U3's gaps, 130,000, came from M27's byte rule; scaling it down by the factor the question saw would have put U3's gaps near 90,000 against a likely 240,000: the error was the term, not a scale.
4. *The runs without the rules:* their verdicts stand as written; the sixth verifier draws its sample per run, each run's lines at least in their share, so that those six runs are re-checked by a context that has the rules (`plan.md` step 4).

**Lost.** Scaling the estimate of gaps and tests runs by 0.7 (it fits the three runs and fails on U3, whose mutants are two and a half times U2's); lowering the base to what the runs got (it would make an accident the rule); dropping the 140,000 split for gaps because U3's two hazards runs above it finished whole (they did, at 1.0 and 1.2 of good estimates; the split's reason was runs that drop parts when their estimate is wrong, and the gaps estimate is the least measured one now).

**Confidence.** High on the diagnosis: every term is read from the transcripts and sums exactly. Medium on the per-unit figures: two runs, and `rangeset.rs`'s cursors may cost more per mutant than `change.rs`. **Reopens.** U3's part A outside 0.75 to 1.25 of 107,000 (its breakdown then gives the figures for B and C), or a verifier run whose breakdown shows no rule of `crates/**` loaded.

## 2026-11-26 · M29: what a hazards run's own work follows, and how U4b's hazards runs are cut

*Decided by the consultant (M29, raised by the orchestrator at step 3 of the conformance of `ferrum-state`; observation W55, corrected). Binding text: `docs/workflow/README.md` §5 "Budgets"; `docs/parity/ferrum-state/plan.md` "Conformance" step 3 ("Hazards runs after M29"); `docs/parity/ferrum-state/cards/verifier.md` ("Budget"); `tools/ledger.py` (`breakdown`). Ledger: E56 (its hazards part refuted), E57, E58.*

**Question.** U4a's two hazards runs ended at 1.32 times their estimates (227,016 against 172,000; 242,302 against 183,000), where the six before ended at 0.98 to 1.22. The question asked what the rule's base is now that every run loads the rules of `crates/**`, and whether a run's cost per hazard grows with the number of hazards it holds.

**What the eight transcripts show.** I ran `tools/ledger.py usage --breakdown` on all eight hazards runs (U1 `a5caab05dbf52b41a`, `a79ba54ecec17f6e0`; U2 `a3d0d74ef05219df2`, `a95b2cb1f6324dc80`; U3 `a56dabdc32dbaa825`, `a17c6facdceec27d7`; U4a `afa5fbf2b46c1d66e`, `acae4faaa02241732`), read each assignment's budget, and sorted every tool result by what it read.
- *The rule used was not the one the plan names.* The plan said hazards runs are "a fixed part plus the tokens per hazard"; every assignment computed M27's byte rule instead (base 27,000 plus 1.45 times the named files at 2.3 bytes per token and 30,000 of lookups), and quoted the per-hazard figure beside it. So no rule tied the estimate to the number of lines a run writes.
- *Own work follows the lines written, not the reading.* Own output was 39,547 to 88,716 tokens; against the verdict lines each run wrote (59 to 185: hazard, panic, shared, sentinel, item), a line fits it at about 28,000 plus 324 a line, within 10% on six runs and 16,000 on the other two. Against reading it does not fit (U4a's two runs read about the same and wrote 81 and 150 lines; their own output was 59,354 and 79,252). This is why the error showed now: a factor of reading is right only for runs whose lines are proportional to their reading, which the earlier runs roughly were.
- *Reading beyond the named files was about 50,000, not 30,000:* what remains of each run's input after its first request, its rules and the named files ranges from 30,000 to 74,000 (the `Facet` run's lookups into decision records, fixtures and the tool's own code were the largest).
- *No growth per hazard.* The run with the most lines (U3's other groups, 185) sits on the same line as the rest; nothing in the eight shows a cost per line that rises with their number.
- *The rules question.* The base is first request (about 11,000) plus the rules (40,973 bytes, about 17,600 tokens at the measured 0.43): about 28,600, where M28's text said 25,000. W55 said four of the six earlier runs lacked the rules; the breakdowns show three (U1's other groups, U2's `EditorSelection`, U3's `RangeSet`), corrected in `learnings.md`.
- *A defect of the breakdown tool:* a transcript can log a tool result twice (3 or 4 results of a run; the U1 `Text` run's 61,000 characters counted double), which inflated `results_chars_by_tool`; the size figures, read from usage, were right. Fixed: a result is counted once per `tool_use_id`, tried on two transcripts (258,421 and 299,723 characters, the distinct totals).

**Decision.**
1. *A hazards run's estimate* is 57,000 (first request, rules, the fixed part of own work) plus its named files at 2.3 bytes per token, plus 50,000 for card and lookups, plus 330 per verdict line it will write. On the eight runs, with the rules counted in every one, it gives 0.90 to 1.12 of what they ended at. The README states the principle (a verdict-writing run's own work is a fixed part plus a figure per line); the plan holds the figures.
2. *Cutting a hazards run.* M27's 140,000 line cannot be met by a hazards run, whose fixed part (base, module, hazards, lookups) is about 180,000 before its first line; a further cut only repeats that part. Such a run is cut so that its estimate stays within the largest run of its kind that finished whole (242,302), by item group, then by member (the second segment of a behavior id whole). Eight runs above 140,000 finished whole, with every line counted by the check, so the line's own reason (runs that drop parts) is met by the count; what is not measured is whether verdicts late in a long context are thinner, which E58 measures from the sixth verifier's sample.
3. *U4b's hazards*, 237 hazards on 66 sampled items with 81 list entries and the replayer read, about 1.6 times U4a, run as three: (H1) the member `EditorState` and the group `EditorStateConfig`, 129 lines, about 227,000; (H2) the members `EditorState^…`, `Transaction` and `TransactionSpec`, 138 lines, about 228,000; (H3) the small groups, every list entry of U4b's three modules and the replayer read, about 120 lines, about 206,000. The lists go to H3 rather than to the run that reads each module, because with them H1 would come to about 238,000, at the edge of what has been measured. `conf_check hazards` gains `--members` for the cut.

**Lost.** *Scale the old rule by 1.32* (it fits U4a and over-budgets the runs that write few lines by a quarter or more: U1's `Text` run by 1.25, U3's `RangeSet` run by 1.35). *Keep two U4b runs* (each near 330,000, past anything measured, and a stopped run is not resumed). *Four or more U4b runs to stay near 140,000* (impossible: the fixed part alone is above it; each run adds about 180,000 of reading for no gain in evidence). *A per-hazard figure without lines* (list entries and item lines cost the same as hazard lines, and the U4a run with 55 list entries is the one the per-hazard figure missed most).

**Confidence.** High on the diagnosis (each term from transcripts, the fit tried on all eight). Medium on the figures for U4b: `state.rs` and `transaction.rs` are new material, and the member cut is new. **Reopens.** A U4b hazards run outside 0.8 to 1.2 of its estimate (E57), or the sixth verifier overturning more verdicts in the runs that ended above 200,000 than in the others (E58).

## 2026-11-26 · M30: what the re-check of conformance verdicts samples, and what it costs

*Decided by the consultant (M30, raised by the orchestrator before step 4 of the conformance of `ferrum-state`; observation W56). Binding text: `docs/workflow/conformance.md` §3; `docs/workflow/README.md` §5 "Budgets"; `docs/parity/ferrum-state/plan.md` "Conformance" step 4; `docs/parity/ferrum-state/cards/verifier.md` "Step 4". The crate's part (the items tool, Q143): `docs/decisions/ferrum-state.md`, "Q143, and the item verdicts". Ledger: E56 settled, E59, E60.*

**Question.** Step 4's sixth verifier had 150,000 tokens, set on 2026-11-19, for re-checking a tenth of step 3's verdicts drawn per run; step 3 wrote 1,627 lines in 24 runs, and every cost rule measured since (M27 to M29) puts 171 re-checks at four to five times that.

**What the sample is for.** I started from what a wrong verdict of step 3 does. A wrong *finding* shows: I read every finding before the verdict (plan step 5), and the round that fixes it runs the gates again. A wrong *pass* (a hazard called exercised by a check that does not reach its case, a mutant called equivalent, a test called equivalent that asserts less, an outcome called unreachable) shows nowhere: every later gate compares against it. So the re-check is a measurement of how often the passes are wrong, by kind and by run, and its consequence is `conformance.md` §3's: one overturned pass starts the correction of its class on every line of that kind. The tenth of the brief is a proxy; what the sample needs is enough lines per kind for a class of error to show. Three things follow from that, and each changes the draw.
- *Findings leave the pool* (187 lines). Re-checking them repeats my reading at step 5.
- *Item lines leave the pool* (186 that pass). An item's verdict is defined by its behaviors' lines, its rows and the gates (`conformance.md` §0); that is data, so a tool derives every item's verdict and prints where a recorded `item` line disagrees, instead of an agent re-reading 25 of them. Q143 showed why it matters: two verifiers synthesized the same rule two ways.
- *`replayer:core` leaves the pool*: the exhaustive control run of step 1 (207,929 altered paths, none still passing) shows mechanically what that reading asserted.

That leaves 1,253 lines. Per run, 10% (the M28 reason for drawing per run stands); 20% of the six runs that judged without the rules of `crates/**`; 30% of the hazard, panic, shared and sentinel lines of the other runs that ended below 200,000, because at 10% E58 would compare 74 lines from long runs with 13 from short ones; then every kind topped up to 10 lines. A trial of the rule on the files at 658d643 gives about 200 lines: hazard 107, test 29, sentinel 22, shared 12, mutant, branch and panic 10 each. A class of error that is 5% of its kind is then found with probability above 0.99 among hazards, about 0.77 among tests and 0.40 to 0.68 in the small kinds; the verdict states those figures rather than a single rate.

**How a re-check reads.** The re-checker derives each verdict from the sources step 3's verifier had (the tool puts them beside each drawn line) before it reads the recorded line, and only then compares and re-runs what settles a difference. A checking worker gets the purpose and the sources, never the reasoning it checks (`README.md` §5 "Context"); a re-check that reads "exercised by F0345" first tends to confirm F0345. It costs more per line than a confirmation and gives a measurement that means something. What each kind's re-check re-runs is in the plan: a test, a probe through `mutant-probe`, a probe on cm6, an input for an outcome. Most lines have no `repro` to re-run (the field is for findings), which is why the brief's "re-runs their reproductions" could not be followed literally.

**What a tool does first.** I tried, on all 1,627 lines, whether the citations resolve: 2,050 fixture citations, none to a fixture that does not exist; every test name exists but one cited by a truncated prefix. The mechanical half finds almost nothing here; what remains is judgment, which is why the sample is not made smaller by a tool. The citation check is kept in the tool anyway, since it costs nothing and protects later crates; and the counting of results (by kind, by run, for the M28 runs, above and below 200,000) is the tool's, from rows the re-checker writes, not prose in `verification.md`.

**What it costs.** No new principle was missing: `README.md` §5 already says a run whose work is a count of like units read in parts is a fixed part plus a figure per unit, the first run of a kind its pilot. The figures are the gaps runs' (about 50,000 fixed; 3,000 a hazard or outcome, 3,500 a test, 4,000 a mutant with its probe, 2,500 a list entry) until U2's run, the pilot, measures this kind. One run per unit, so that lines on one module share their reading; U1, whose draw is the largest (61 lines, mostly from its short hazards runs), in two by kind. Each run stays within about 185,000: a re-check's fixed part is small, so the 140,000 line would only add fixed parts, while staying under 200,000 keeps the re-check out of the regime E58 is measuring. In all about 0.9 million, six runs.

**E56.** Settled as *revised*. Every verifier run after M28 had the rules of `crates/**` in its breakdown; the tests rule held (U4a 0.80, U4b 0.88); the gaps rule held per mutant and per outcome (parts B 1.03 and C 0.97, the U4 gaps run 0.86). Its hazards part was refuted earlier and replaced by M29 (E57, confirmed). Part A's 1.29 is its one G5 mismatch: the rule gave it 15,000, unmeasured, and the run ended 30,818 above an estimate whose other terms parts B and C bear out, so a G5 mismatch cost about 46,000, measured once; the plan says so.

**Two facts in the question, corrected.** 60726ac and 1d41c6e are two runs, not one resumed: the ledger records the first as stopped at the usage limit and not resumed, the second as a fresh run from the unit's file; the tool's 24 runs are right. And the six runs of M28 were cited by name in the plan but not by commit; the plan now names their commits.

**Lost.**
- *Keep 150,000 and re-check what fits* (about 30 lines): two to four lines a kind, which finds a class of error only if it is common, and a pass nobody re-reads is the silent case.
- *One run of 171 lines*: about 0.6 million in one context, past anything measured.
- *Sample findings as well*: it repeats step 5's reading, where every finding is read and a wrong one shows.
- *Sample item lines*: 25 agent readings of what a tool derives for all 220.
- *Let the re-checker read the recorded line first*: cheaper, and a measurement of agreement with the line rather than of the line's correctness.
- *Weight E58 no further*: E58 decides how long ferrum-view's hazards runs may be, whose modules are several times larger; 13 lines in the comparison group answer nothing.

**Confidence.** High on what the pool holds and why. Medium on the figures per line, which are the gaps runs' until the pilot. Low on what E58 can resolve: about 77 lines against 41, so only a difference of about three times or more shows, and the record of the result will say so. **Reopens.** The pilot outside 0.8 to 1.2 of its estimate (E59); an overturned pass in a kind the sample drew 10 times (its class is then read whole, and the size of the small kinds is reconsidered for `ferrum-view`).

## 2026-11-27 · M32 and M31: the re-check's blind order held by tools, and what `CHANGED` means

*Decided by the consultant (M32 and M31, raised by the orchestrator during step 4 of the conformance of `ferrum-state`; learning W57). Binding text: `.claude/agents/rechecker.md` (new); `.claude/hooks/guard.py` (`blind=recheck`); `tools/conf_check.py` (`recheck-derive`, `recheck-reveal`, `recheck-settle`, `recheck-audit` rewritten, `recheck --results`); `tools/README.md`; `docs/parity/ferrum-state/cards/verifier.md` "Step 4"; `docs/parity/ferrum-state/plan.md` "Conformance" step 4; `docs/workflow/conformance.md` §0 (`CHANGED`); `.claude/agents/verifier.md` (description). Rows: `docs/parity/ferrum-state/raw/recheck.jsonl`, `raw/recheck-not-blind.jsonl`. Ledger: E62; E59 partial.*

**Question (M32).** M30 made step 4's derivation blind, so that an `agree` measures whether a step-3 pass is right rather than whether a re-checker agrees with it, and left the order to each run's care. The orchestrator's new `recheck-audit` reported that in all but one of 75 rows the recorded line reached the run before a tool call held the row's own evidence. The question was how the five remaining runs keep the order, and what the rows already written weigh.

**What the transcripts show, re-derived.** I read the four transcripts call by call (`aaf134b9aabf0d703` U2, `a685e10c76cc9a80d` U3 part a, `a5c524e7e8eb0db40` U3 part b, `ae51f4bbbcfbb2e81` U1 part a) rather than take the audit's count.
- *The audit's criterion missed derivations written in another form.* It looked for the row's final `evidence` text in a tool call. U3 part b wrote a short verdict and reason per line to a scratch file, then read the batch's recorded lines, then wrote fuller rows: the order was kept and is visible, in 21 of its 22 rows (the tests at transcript lines 87 and 120, the sentinels at 169 and 203, the mutants at 285, each before the read that showed the line). U1 part a did the same in a notes file for both its rows. Its one miss is `:210`, seen in a grep of neighbouring lines before its line was written, as the run itself said.
- *U2 and U3 part a did not write a derivation before reading.* U2 read each batch's recorded lines after reading the sources and before writing anything, and for its mutants before the probe's result; U3 part a read each line alone, often in the same command as its last look at the code. The thinking blocks of the transcripts are empty, so nothing shows what was concluded before the read.
- So 23 of the 77 rows (not 79: U2 32, U3 a 21, U3 b 22, U1 a 2) have their order shown; 4 disagree with their recorded line (U2's three overturns and its later decision); 50 are agreements whose order is not shown (U2 28, U3 a 21, U3 b 1). U2 has 28 agreements, not 27.
- One shown row is the mechanism working: U1 part a derived `EXCLUDED` for `state.Text.B1:h1`, saw `EXERCISED`, re-ran F0885 and found the recorded verdict right. A re-checker that reads first could not have produced that row.

**Decision 1: the order is held by tools, not by care.**
- The re-check runs as a new agent, `rechecker`, whose hook blocks every read that would show it what it checks: the verdict files, the re-check rows, the documents that summarize outcomes (`verification.md`, `docs/progress/`, `docs/workflow/learnings.md`, this file), recursive searches of `docs/`, and history (`git show`, `git log -p`). It is a separate agent because the step-3 `verifier` writes those files; a hook keyed on the role, which Claude Code passes to hooks as `agent_type` (`mirrors/claude-code-docs/en/hooks.md`), is the per-agent form of a permission deny, which would apply to the whole session.
- A recorded line reaches the re-checker only through `recheck-reveal`, which refuses a line whose derivation (`recheck-derive`) is not written, fills `recorded` from the line, and freezes `derived` and `evidence` by a digest; `recheck-settle` completes the row, with a `settled` text that says what was re-run after the reveal. The check fails on a changed derivation and on an `agree` whose order is not shown.
- After each run `recheck-audit` reads the transcript with an exact criterion: the first tool result that holds the recorded line must be the reveal that names it. A row that fails is moved out and its line re-done by the next run.
- What this gives: the blindness of each `agree` is a fact of the data and of the transcript, and the re-checker no longer writes its own row helper (each of the four runs wrote one).

**Decision 2: what the earlier rows weigh.** The 23 shown rows stay, their `revealed` naming the transcript lines I read. The 4 disagreements stay and count: reading the recorded line first can hide a disagreement, never make one, and each stands on its re-run. The 50 others move to `raw/recheck-not-blind.jsonl`, kept and not counted, and their lines are checked again by the new tools as parts `U2-r` and `U3-r`, about 298,000 tokens. Why redo rather than weigh them less: M30 already judged that a re-check that reads first measures agreement, and nothing since shows otherwise; there is no way to say how much less they weigh; and 22 of them are rows of the six M28 runs (of 34 drawn so far), so without them the M28 comparison would rest on 12 rows, 10 of them tests. Why the same lines rather than a new draw: the draw's strata (per run, M28, E58's groups) are kept exactly, and the redo is blind to the earlier rows because they are hidden.

**M31.** Two texts defined `CHANGED` differently: `conformance.md` §0 as "an expected value differs for a decided cause", the card as any difference a `// literal` comment gives a decided cause for. The card is right, and so is G3 in the same brief, which diffs "literal inputs and expected values". What the verdict tells its reader is whether a ported test is cm6's test as written; a test whose scenario changed under a decided cause called `EQUIVALENT` would claim more sameness than there is, and a verdict reports less than is checked, never more. §0 now says it. No line changes: step 3 applied the card.

**Lost.**
- *Keep the order by care, with the audit after each run:* it failed in two of three runs before the audit existed, and an audit only finds the loss after the run is paid for.
- *Keep the 50 rows at a lower weight:* the weight cannot be stated, and the M28 comparison would be lost.
- *Redo the 4 disagreements too:* a blind redo can only confirm a disagreement already shown by a re-run.
- *A permission deny in the settings:* it would bind the orchestrator and every verifier of step 3.
- *A worktree with the verdict files removed:* the rows would have to be merged back from a copy, for what the hook does in place.
- *Give the re-checker only the sources and let a tool compare verdicts, with no reveal:* `agree, evidence wrong` and every re-run that settles a difference need the recorded reason in the same context that derived.

**Confidence.** High on the diagnosis: every count is from the transcripts, call by call, and the tools give the same counts. High that the tools hold the order. Medium on the hook's reach: it was tried on 41 calls, including the reads, searches and commands the four runs made, but a read through a path it does not name (a Python `open` of a computed path) passes, which is why the audit runs after every run. Not tried live: whether Claude Code loads the new agent's hook. So the first spawn is a trial that only checks the hook blocks (plan step 4).

**Reopens.** A run under the tools with a row the audit finds seen early (E62); a run's cost per line outside 0.85 to 1.15 of the pilot's rule (1.29 times the per-line figures); a hook block that stops a source a derivation needs.

## 2026-11-27 · M33: what step 4's measurements changed, and how a class is corrected for less than a reading

*Decided by the consultant at the end of `ferrum-state`'s conformance step 4 (a point of `docs/workflow/README.md` §7). Binding text: `docs/parity/ferrum-state/plan.md` "Conformance" step 5; `docs/workflow/conformance.md` §0 and G8; `docs/parity/ferrum-state/cards/verifier.md`. Record of the crate's side: `docs/decisions/ferrum-state.md`, "Step 4 classified, Q144, Q145, E60 and the round of step 5". Ledger: E58, E60, E62 (results), E63 to E66.*

**What step 4 measured.** 203 lines re-checked blind. After my classification, 9 overturns (1 high, already a finding of step 3, so no failing item passed), 11 later decisions, 183 agreements. The kinds differ. Hazards: 2 of 110 overturned. Tests: 1 of 28. Panic, shared and sentinel lines: 2 of 43. Branch lines and mutant lines: 2 of 10 each.

**Decision 1: the class correction, by the kind of evidence a class can have.** `conformance.md` §3 corrects a wrong verdict as a class, by a tool where data decide it. Each class here was weighed on that rule:
- *Branch outcomes `UNREACHABLE` and mutants `EQUIVALENT MUTANT`.* A tool cannot decide them: whether any input reaches a line, or whether a mutant changes anything observable, is the judgment the verdict records. They are read whole: 57 lines in three blind `rechecker` runs, about 430,000 tokens, with the step-4 tools in a class mode, counted apart from the rates. E63 states the range of overturns that would confirm the sample's rate.
- *Panics.* Whether a `# Panics` states the condition that fires is a fact a run shows. A panic hook records, for every panic raised in the replay and the tests, its message and the outermost public function on the backtrace, and a tool compares them with that function's `# Panics` text. It replaces a reading of 36 lines, and it is tried on the four misses known before it is relied on.
- *Test labels.* `EQUIVALENT` against `CHANGED` follows from the `// literal` comments in the test body, so a tool derives it for every test line.
- *Shared state.* The one wrong pass shares its root with 14 undrawn lines, and their evidence says so in one phrase. They are relabelled together and judged again after the code that removes the root, with no reading now.
- *What a tool cannot tie.* The items tool missed findings in private helpers (E60). It now ties them by the mutation selector's call rule, the verifier writes the items where that rule cannot, and an untied finding fails the commit. A rule that lets a failing item pass is the gap a sample cannot close, because nobody reads every item.

*Why not read every class.* A reading of 197 tests and 36 panics would cost about 970,000 tokens at Decision 3's figures to answer what a run or a comment count already answers for every line, with no thinner evidence. *Why not trust the sample for the small kinds.* At 2 of 10, the rate's 95% interval (Wilson) is 6% to 51%. Below 20 lines a sample does not tell a sound class from a weak one, and the silent kind of error, a missing check, is exactly what these two kinds hide.

**Decision 2: E58.** 3 of 78 overturned above 200,000 against 0 of 42 below: not resolvable (p 0.55), as the plan said beforehand. M29's allowance stays. The 30% stratum of short runs bought a comparison that could resolve only a threefold difference, while the class correction of Decision 1 catches a length effect in any case. `ferrum-view`'s step 4 draws no such stratum; it draws at least 20 lines of any kind whose class it may read whole (E63 tests that rule).

**Decision 3: E62's figures.** The rule of 50,000 plus 1.29 times the pilot's figures was right in sum (694,403 against 675,960) and wrong per run (3 of 8 runs inside 0.85 to 1.15), because the kinds cost differently. Runs heavy in panic, shared and sentinel lines ended at 0.71 and 0.80, and one hazard that compared every Unicode code point ended at 1.57. Re-check runs and class reads are now estimated at 50,000 plus about 4,300 a hazard, branch or line, 5,200 a mutant, 4,500 a test, and 2,300 a panic, shared or sentinel line. These figures are fitted on the eight runs, so the round's runs test them (E66).

**Decision 4: G8 reads what the caller waits for.** cm6's flat time on two entries came from work cm6 hands to the caller's next step: its internal array, and (by deduction) V8's deferred string copy. Judged on the call alone, G8 would call Ferrum's class worse when it may not be worse for any caller. Judged on the pair, the call plus that step on both sides, it measures what a caller waits for. The call alone is still reported beside the pair, so the copy a decision requires stays visible (`conformance.md` G8; E65).

**Decision 5: fixtures of a round come from a `spec-auditor`.** The orchestrator wrote Q135's one generator. About forty inputs across five interpreters is reading of sources the orchestrator should not hold (`docs/workflow/README.md` §5 "Context"). The role that owns the generators writes them, with a pilot run measured first (E66).

**Lost.** *A second sample* (a sample measures and is not repeated until clean, and the one high overturn passed no failing item). *Reading every class whole* (Decision 1). *Keeping the short-run stratum for ferrum-view* (Decision 2). *Keeping 1.29 times the pilot figures* (right only in sum).

**Confidence.** High on Decisions 1, 2 and 4, each from counts in the data. Medium on Decision 3's figures (eight runs, kinds mixed in each) and on Decision 5 (no run of the kind yet). **Reopens.** E63 outside its range; a panic the tool misses that a reading finds; a round run outside 0.85 to 1.15 of its estimate.

## 2026-11-27 · What a tool that replaces a reading must show, and what a patch writes

*Decided by the consultant (from Q148 and Q149 of `ferrum-state`; the crate's part: `docs/decisions/ferrum-state.md`, "Q146 to Q149"). Binding text: `docs/parity/ferrum-state/plan.md` "Conformance" step 5 (b); `docs/parity/ferrum-state/cards/verifier.md` item 6; `tools/oracle_patch.py` (docstring). Ledger: E67.*

**M33 corrected.** M33 Decision 1 replaced the reading of the panic lines by `conf_check panics` because "whether a `# Panics` states the condition that fires is a fact a run shows". A run shows the message raised and the function it passes through, not which condition of the text it met. So the tool replaces half of the verdict, and the half it does not cover was the half step 4 had found wrong. The panic class is read whole for its conditions (plan step 5 (b)). *What generalizes.* Before a tool replaces a reading, write the verdict's assertion out in full and check that the run's output decides each part of it. Trying the tool on known misses is how this was seen (the plan's fourth case). That is why every such tool is tried on the misses of the sample before anyone relies on it.

**A patch writes only what Ferrum holds.** A row's patch is the reference that tells G5 which cases a deviation covers. If it writes Ferrum's mechanism, and not Ferrum's observable result, it changes records the replayer leaves out (an object's identity), and G5 then attributes cases to the deviation that it does not touch. The patch keeps cm6's behavior in what Ferrum does not hold, and `check` failing on such records means the patch writes too much (`tools/oracle_patch.py`).

**Confidence.** High. **Reopens.** A record the replayer leaves out that a later decision gives a Ferrum counterpart.

## 2026-11-27 · M34 to M38: the living files every session loads, where each fact lives, and what a reopened crate needs

*Decided by the consultant (M34 to M38, raised by the maintainer on 2026-11-27, 787dc56). Binding text: `docs/workflow/README.md` §5 "Where", "State" and "Record as it happens", §7 item 2; `.claude/skills/ferrum-run/SKILL.md` item 6; `docs/workflow/conformance.md` §1 "Record"; `tools/check_refs.py` (`COUNTER`, `PROGRESS`); `tools/ledger.py` (`report`, `add expect`); `docs/progress/ferrum-state.md`, rewritten. Moved facts: `tools/README.md` (the rows of `tools/cm6/setup_harness.py`, `tools/impl_check.py`, `tools/conf_check.py`), `tools/impl_check.py` (docstring), `.claude/skills/ferrum-run/notes.md` (last line). Ledger: E69 to E71.*

**What I checked, beyond what the questions read.** `docs/workflow/README.md` §5 to §7, `docs/workflow/evolution.md`, `.claude/skills/ferrum-run/SKILL.md` and `notes.md`, `tools/README.md`, `tools/ledger.py`, `tools/check_refs.py`, `docs/parity/ferrum-state/plan.md` "Conformance" step 5 and "Improvement delta", `docs/parity/ferrum-state/conformance/README.md`, the headings of `verification.md`, the ledger rows, `.gitignore`, the harness's `package.json` of `@marijn/find-cluster-break`, and my own memory files.

**Why the rule lost (M34).** The rule was already written: §5 said the progress file is "short enough to load in every session, and holds the current state only: a finished item is removed, not marked", and the skill repeated "current state only". The file still grew from the size the 2026-11-13 decision left to 40,388 bytes in 28 lines, one of them 25,997 bytes. Three causes, each a fact of the method, not of care:
1. *The instruction after every run was "update the progress file".* The cheapest update is a sentence appended to the open item, and nothing said where a run's outcome goes instead. It already had a home, the `note` of the run's ledger row, which holds the cost, the ratio to the estimate, the counts and the cuts of every run I sampled (step 0, U1-a, the G5 run, the exhaustive control run, both timeout reruns, C1, C2). So the file restated the ledger, run by run.
2. *Nothing showed the drift.* Both skills load the file with `head -n 200`, a line count that a file of very long lines never reaches, and no tool reports its size. E4 measured that state is written as it happens, and it is; nobody measured what that writing did to the file.
3. *Fields that duplicate a value held elsewhere go stale by construction.* The id counters of two questions files were copied into "Decisions in force" and were eight and nine ids behind (they named Q143 and M30).

**Decision 1 (M34): fixed fields, a home for each fact, and a check at every write.** The progress file has six fields, each with one job: **Stage**, **Now** (what is running, cut or uncommitted, and its exact next action), **Next, in order** (the plan's step ids and the conditions between them, never their description: the plan holds that), **Waiting on** (which question, draft or known failing check blocks which step; "Blocked: nothing" could not say that step 5 (c) waits on a classification), **Read before acting**, **Set up a session**. Each fact is written once, where its reader looks, and the progress file points to it. A run's outcome goes in its ledger row's `note` and its evidence file. `tools/check_refs.py`, which the orchestrator already runs after every write, now fails on a field outside the list (`PROGRESS`), on a file above 8,000 bytes, and on a questions file whose next id is already used in it or in its decision record (`COUNTER`). Seen to fail on the file as it stood at 939d78d and on the header of `docs/workflow/questions.md` set back to M33. The rewritten file is 3,249 bytes and keeps what was current and nowhere else: C3's uncut state, the attribution of `state.cm6.225.d2` and `.d3` not yet written in `tools/oracle_patch.py`, and the `items` failures that Q147 and Q150 explain.
- *Cold-start continuity is verified by a run, not assumed.* A fresh read-only agent was given only the rewritten file and asked the next action, what not to touch, what gates (c), which checks fail and why, and what to do if the launching session is gone. Its answers are in E69's first `result`.
- *Why a size limit, given my own rule against proxies for instruction limits.* The cost the size measures is real: every session pays it. The limit cannot push a needed fact out, because the needed facts take under half of it. When it fires, it says that something which is not current state has crept in, and the finding names where such content goes. A proxy is wrong when it stands for a judgment. Here it stands for the one thing the drift changes.

**Decision 2 (M35): no separate execution log.** Every category the question names already has a home, and I sampled each:
- cost, attempts, interruptions and counts: the `step` row and its `note`;
- verdicts and their evidence: `raw/conformance-*.jsonl`, `raw/recheck*.jsonl`, `verification.md` for the re-checks, and `conformance/` with its README naming the command that writes each output;
- decisions and the evolution of findings across rounds: `docs/decisions/` (each round's classification is an entry);
- intermediate commits: `git log`, and where a later step needs one (the `--since` commits of `handoff`), the plan and `conformance/README.md`.

Four facts existed only in the progress file, and each moved to the file of what it is about. The harness loads `@marijn/find-cluster-break` from `dist/index.cjs` (verified in its `package.json`: `require` resolves there), and the patch of `state.imp.001` must edit that file: it went to `tools/README.md`. One replay of a crate at a time went to `tools/impl_check.py` and `tools/README.md`. `cargo mutants` runs struct-field mutants that no config lists: `tools/README.md`. A new agent definition may not be spawnable in the session that wrote it: `notes.md`, citing W58. Everything removed from the file is still in git. Nothing anyone needs to find later lived only in the progress file. A separate log would be a fourth copy of the ledger's notes.

**Decision 3 (M36): the boundary is who reads the fact next, and when.**
- *A session of the current step reads it:* the progress file.
- *A later step of this crate reads it:* the plan (sequence, conditions), the crate's `questions.md` (open questions), `raw/improvements.jsonl` (each candidate's `when`). The progress file names only the position in them. Q144, `state.imp.001` and `state.imp.012` are already in plan step 5 (d) and (i) and in "Improvement delta".
- *Any crate reads it:* the file of what it is about. A tool's behavior goes in `tools/README.md` or the tool's docstring. A practice of running goes in the orchestrator's notes. What Claude Code does goes in `docs/workflow/README.md` §8 when the design relies on it, and in `learnings.md` when it calls the method into question.
- *Nobody reads it again:* removed, because what outlived it is already in a decision, the code or a card. This covers the U3 and U4 card instructions, the usage-limit logs of 2026-11-13 to 2026-11-15, and the maintainer's 2026-11-19 pending item, which the decision on Q120 closed and whose binding part is a line of `notes.md`.

**Decision 4 (M37): the same discipline for every living file, by a check where data show the drift and by a reading at the end of each stage for the rest.** What data show is now checked: the counters, the progress fields and size, and a duplicate expectation id, which `tools/ledger.py add expect` now refuses. The ledger report, also loaded by every session, printed the 25 settled expectations in full. It now prints the open ones and a count of the settled ones (`report --all` prints everything): 52,690 bytes become 41,789. What only a reading shows, a superseded precedent or a closed instruction left in a card, is read at the end-of-stage review I already hold (§7 item 2 now names it). That is the point where the stage's own changes are known.
- *My memory had the drift the question names.* Twelve pointers were commit hashes. Two lines were superseded by the 2026-11-13 effort rule, and one budget line by M27. All are fixed in this commit. The two `deps` precedents went: one generalizes, and is kept in its general form; the other binds only `ferrum-state`'s rows, and its record is M7's entry.
- *What I did not read whole now, and why.* `.claude/rules/`, `.claude/agents/`, the stage briefs, the plan's finished sections and the cards of finished stages. Each is either binding text that every decision edits in place, or read only when its step runs again. The conformance end-of-stage review reads them, with the stage's changes known.

**Decision 5 (M38): dormant re-entry knowledge lives in the crate's directory and in the append-only records, never in a file every session loads.** Reopening a crate rests on three things. First, its `docs/parity/<crate>/`: `design.md`, the plan, whose section for each finished stage stays as the record of how that stage ran, the rows, and `conformance/README.md`. Second, `docs/decisions/`, whose "Lost" paragraphs say why a rejected approach was rejected. Third, the ledger's figures for estimating runs again. I write a new plan section for the reopened stage from those, as for any stage, so nothing needs to be preloaded.
- When a crate's last stage ends, its progress file keeps two fields, **Stage** (done, with the verdict's commit) and **Reopen** (where to start), because `docs/progress/*.md` loads in every session of every crate.
- Memory keeps only what applies to the next crate. A precedent that binds only a finished crate's artifacts is dropped from memory, since its record is a file found from the crate's own records.
- *One gap this found:* the commands of the conformance record must run from a fresh clone. `conformance/README.md` gives mutation's command with a config under `.scratch/`, which is not committed, and plan step 5 (c) takes sizes from `.scratch/verify-text/mprobe`. §5 "Where" now says that an input a later step reads is committed or rebuilt by a listed command. `conformance.md` §1 "Record" requires every gate command to run from committed inputs, so a toolchain change (M22) or a reopened crate runs them as written.

**Lost.**
- *A separate execution or checkpoint log* (Decision 2). It would be a fourth copy, and nothing is missing that it would hold.
- *Pruning by hand again, with no check.* That was the 2026-11-13 decision, and it held for two stages.
- *A fixed line count in place of the byte limit.* `head -n 200` is exactly the limit that hid this.
- *A periodic cold-start agent run at every stage.* One trial now tests the rewrite. Afterwards each new session is a cold start, and a stale field that misleads one is an escape row.
- *Keeping finished crates' context in memory or in the progress file for re-entry* (Decision 5).
- *Auditing every living file now.* The files that would mislead a session at start are fixed and checked. The rest are read at the review where their stage's changes are known.

**Confidence.** High on the diagnosis: every cause is a fact of the files and tools named. High that the checks catch the drift data show: each was seen to fail on the real defect. Medium that fixed fields and a size limit keep the file current between reviews: they stop growth and wrong fields, not a stale sentence inside a right field. E69 measures that.

**Reopens.** A session that acts on a stale progress field (E69). The limit firing at a commit whose content is all current state. A reopened crate or a toolchain change that needs a fact none of the homes of Decision 5 held (E71).

## 2026-11-27 · A refuted premise is carried by search; a function's panics listed by a tool

*Decided by the consultant (from the classification of `ferrum-state`'s step 5 (b); the crate's part: `docs/decisions/ferrum-state.md`, "Step 5 (b) classified, Q150, E63 and E67"). Binding text: `docs/workflow/conformance.md` §3; `docs/parity/ferrum-state/design.md` §5 "Which functions document a panic"; `docs/parity/ferrum-state/plan.md` "Conformance" step 5 (a). Ledger: E63, E67 (results), E72.*

**A refuted premise.** Step 4 refuted the premise that `text_bit` is never called past the end of `inserted`. Three lines rested on it: the two step 4 drew and overturned, and a third, the mutant `conformance-change.jsonl:262`. The re-checker had even probed that third line and noted DIFFERS. My classification did not carry it over, and the blind class read then re-derived the same premise from the same code. Blindness is there so that a reader does not adopt the recorded verdict. It does not protect against a misreading of the code that the reader shares with the first verifier. So `conformance.md` §3 now says that an overturn which refutes a premise is carried to every line whose evidence cites the overturned line's id or place, found by a search, and those lines are judged with the counterexample in hand. Run on the 8 overturns of step 5 (b), the search finds five lines. One is `:262`; the others stand on second reasons or are replaced by tools. *Lost:* relying on the class read to catch them (it did not); a tool for the search (a `grep` over one field is enough; a tool if a crate's lines make it long).

**A function's panics.** All 7 panic overturns of step 5 (b) were a public function, reached by the code, whose `# Panics` omits a site. Which function reaches which site is a fact of the call graph. The class reads enumerated it by hand at about 5,800 tokens a line, against 2,300 for a branch or mutant line. The dynamic `panics` tool saw only the functions a run passes through (`Transaction::new_doc` was missing from it). So the enumeration becomes a static list, `conf_check panics --reach`, built on the mutation selector's call rule. The judgment stays with an agent: whether a function's own inputs can meet the condition, and how the condition is worded. *What generalizes.* Where a reading's errors all fall in one part of its assertion, ask whether that part is data. Here it was, and the reading keeps the part that is not (Q148 is the converse case).

**Confidence.** High on the search (it found the known miss and nothing spurious). Medium on `--reach` until its try (E72). **Reopens.** `--reach` over-tying beyond reading (more than 60 open pairs no reader named); an omitted pair found after (f) passes.

## 2026-11-27 · A call graph of Rust code is the compiler's

*Decided by the consultant (from Q151 of `ferrum-state`; the crate's part: `docs/decisions/ferrum-state.md`, "Q151"). Binding text: `docs/parity/ferrum-state/plan.md` "Conformance" step 5 (a). Ledger: E72 (refuted), E73.*

**What generalizes.** Three tools of `ferrum-state`'s conformance walk calls: the mutation selector, the items tie and `panics --reach`. Each walked by name, and each met the same limit: a method call into another file was dropped, or was tied to every function of that name. The patches were per tool: a stated limit in the verdict, the hand-derived keys of Q150, and a try that failed. The cause is one. Rust resolves a method by its receiver's type, and a walk without types cannot. The compiler has resolved every call already. The MIR that the pinned toolchain emits for the library names each callee, in 5 seconds and with no nightly. On it, `--reach` reached all 13 pairs of its trial and 72 of the 73 pairs that recorded runs raised a panic through (the one left is user code). Where it disagreed with the name rule, the ties I read were not calls.

**The rule.** A tool that needs which function calls which, in a Ferrum crate, reads the compiler's MIR, never names. `dyn` and generic `Fn` calls are matched to the crate's closures and functions used as values by argument types. Code outside the crate is not walked, and the tool fails on a site the standard library could call unseen. Each such tool checks itself against what recorded runs observed. `ferrum-view`'s conformance plan builds its selectors on it from the start, where `dyn` callbacks (plugins, widgets) make a walk by name worse still. In `ferrum-state` the two older tools take the union with their old rule from step 5 (f), so that nothing already selected is dropped mid-stage.

**Lost.** A fix per tool (three answers to one question); rust-analyzer's index (not pinned with the toolchain; not tried); the run-based list alone (it sees only what a run passes through).

**Confidence.** High. **Reopens.** A toolchain whose MIR the self-checks cannot read; a pair that recorded runs observe and the graph misses.

## 2026-11-27 · M39: a pilot that passed its line at its report, and where a pilot's split comes from

*Decided by the consultant (M39, the stop-loss of `ferrum-state`'s conformance step 5 (c); learning W59; the crate's part, the cut of F2: `docs/decisions/ferrum-state.md`, "Step 5 (c) after F1"). Binding text: `docs/workflow/README.md` §5 "Budgets" and "Stop-loss"; `tools/ledger.py` `usage --timeline`; `tools/README.md`. Ledger: E66 (partial result), E74.*

**Question.** F1, the first fixtures run of the conformance round, was estimated at 100,000 against a stop line of 150,000. It ended at 157,998, in one attempt, with its work whole. Its size was 147,121 when it committed and 157,998 when it handed back, so the report alone crossed the line. The question asked what the stop-loss means here, and how F2 is to be estimated from F1.

**Decision 1: F1 stands, and the stop-loss had nothing to stop.** A stop line exists so that a run does not hold more than its line allows before its work is done. F1's work was done and committed below the line. `spec_check` passed at its run and again at the orchestrator's run, and the replay gave no mismatch. Nothing in its output is thinner for the overrun. What failed was the estimate (1.58 of it), which E66 records.

**Decision 2: a worker that has committed its card's checked output is left to write its report** (§5 "Stop-loss"). The report is a few thousand tokens. It is also the only place where the worker says where each input line went: F1 sent five of them elsewhere, with its reasons. A `TaskStop` at that point would save almost nothing and lose that routing. The condition is one the orchestrator can see, namely the card's commit in `git log`. A worker that commits and then keeps working past its line is stopped as before, and that would reopen this decision.

**Decision 3: a pilot's cost is split from its transcript, never from the worker's own count** (§5 "Budgets"; `tools/ledger.py usage --timeline`).
- *What the worker counted.* Its own split was 50,000, 10,000 and 35,000, about 95,000 in all. That was 0.60 of the run, and it gave no fixed part.
- *What the transcript shows.*
  - A fixed part of about 38,000: the first request 9,671; the card, the plan and the listings about 13,700; the closing check, the commit and the report about 14,800.
  - Chunk `text` about 78,000, of which the generator was about 70,000.
  - Chunk `change` about 42,000, for 17 lines and one new op.
- *Why the difference matters.* Scaling the worker's split put about 3,600 on each line and predicted 215,000 for F2. The transcript gives about 700 to read a line, about 1,500 per group of cases and about 10,000 per new op. It also gives a fixed part per run, which is what makes each extra cut cost something.
- *Self-counts are low every time.* W52 was low too.
- *The tool.* What splits the transcript is data. `--timeline` prints, for each request, the context it sent, its own output and what its calls touched. I tried it on F1: 56 requests, and its last line reproduces the 157,998. The orchestrator marks where the card's parts begin, which is a reading of a short list, not an estimate.
- *Cards.* They no longer ask the worker what each part cost. F1's card was the only one that did.

**Decision 4: F2 becomes three runs, one chunk each,** estimated from these figures. The reasons and the routing are in the crate's entry.

**Lost.**
- *Re-running F1:* its output is whole and checked.
- *Raising the cap so that F2 runs as one:* at about 230,000 it would hold three interpreters' reading that no other part needs.
- *Scaling the worker's split:* it misses the fixed part, so it would misplace the cut.
- *Stopping at the line whatever has been committed:* this loses the report and saves nothing.

**Confidence.** High on Decisions 1 to 3. Medium on the figures, which come from one run of the kind, until F2 measures them again (E74).

**Reopens.**
- F2 ending outside 0.85 to 1.15 of its estimate.
- A worker that commits and then works on past its line.
- A pilot whose parts the timeline cannot separate, because they interleave.

## 2026-11-27 · M40: what a fixtures run costs, and a decided deviation compared with its patch

*Decided by the consultant (M40, from F2 and F3 of `ferrum-state`'s conformance step 5 (c); with Q154, whose crate part is in `docs/decisions/ferrum-state.md`, same date). Binding text: `docs/parity/ferrum-state/plan.md` "Conformance" step 5 (c) *Runs.* and (f); `docs/workflow/conformance.md` G4. Ledger: E74 (result), E75, E76.*

**Question.** M39's figures, taken from F1, gave F2 115,000 and F3 110,000. The runs ended at 131,295 (1.14) and 152,020 (1.38). F4 then held two chunks' work. Which figure is wrong, and how F4 runs.

**Which figure was wrong.** I split both transcripts myself with `usage --timeline`.
- *The fixed part.* About 30,000: the first request about 9,600, the card and the plan about 12,000 to 14,000, the close and the report about 6,000 to 8,000. F1's 38,000 included the reading of a 10,000-token plan paragraph that the cards asked for whole.
- *A chunk.* About 30,000, against 16,000 in the figures: about 20,000 to read its interpreter, helpers and program language cold, and about 10,000 to write and run its generator. F2 spent 28,700 reading `rangeset`'s. F3 spent about 15,000 on `facet`'s and 21,000 on `state`'s.
- *The rows.* About 10,000 a run, against 4,000. A row corrected or written from cm6's code and a run costs about 6,000, against 2,000. F2's six came to about 37,000.
- *A line.* About 800, against 700, so the line figure held.

With these figures F2 comes to 129,000 and F3 to 148,000, both within 3% of the measured runs. Two causes made F3 1.38:
- F3 wrote in a second chunk that its card did not count. Two cases that chunk `facet` could not express cost it about 30,000 there; F4a would have taken them for about 3,000.
- F3 looked up about 19,000 outside its card: a decision entry, and the rule `tools/spec_check.py` uses to tie a fixture to its chunk.

**Decision 1.** The plan's figures are replaced by the fitted ones. A line whose case the run's chunk cannot express goes in the report, with the chunk that can express it. It is written in that chunk's run, never in a second chunk the estimate does not count. A card holds its run's list of inputs, and the facts earlier runs looked up outside theirs, so that the worker does not read the plan's paragraph. *What generalizes.* A program-writing run costs per chunk it writes in, and the chunk is the unit to cut by. `ferrum-view`'s fixtures runs start from these figures and are refitted on their pilot.

**Decision 2: F4 is two runs.** F4a, chunk `state`, about 134,000. F4b, chunk `text`, about 85,000. Both are within the line, and F4b follows F4a. If F4a ends outside the band, the figures are fitted again before F4b's card.

**Decision 3: a deviation row with a patch is compared with its patch** (G4). A fixture that a row without a condition lists is `none` whatever the crate gives. Neither the replay nor any gate asserted that the crate gives the row's value. Only a written test, where one existed, did. A patch of cm6 already writes the crate's observable result (Q149), so replaying the crate against the patched output makes the decided value an assertion, at no reading cost.

I prototyped it on the 13 listed fixtures of the three such rows. It gives 11 `equal`, and on 2 it found that Ferrum calls a user's `update` before it fails, where the row's rule fails first. No check had named that difference. The same prototype found that the replayer does not read the copy of `raw/decisions.jsonl` that G5's attribution writes, although the attribution tool and the plan say it does. (d) fixes that.

**Lost.**
- *Keeping M39's figures with a margin.* A margin would not have moved the cut where the cost is, which is per chunk.
- *Asking the worker to stay in one chunk with no route for the other cases.* The cases would have been lost, or written blind in a chunk no one estimated.
- *A gate on every deviation row.* Rows with no patch have no reference that runs. They stay `none`, listed in every verdict.

**Confidence.** High on Decisions 1 and 3, which come from transcripts and a run. Medium on the figures out of sample, which E75 measures on F4a and F4b.

**Reopens.**
- F4a or F4b ending outside 0.85 to 1.15 of its estimate.
- `against` giving a difference that the row's patch, and not the crate, causes (E76).

## 2026-11-27 · A generator G5 cannot reseed

*Decided by the consultant (from Q156 of `ferrum-state`; the crate's part: `docs/decisions/ferrum-state.md`, "Q155 and Q156"). Binding text: `docs/workflow/specification.md` §5 item 5; `docs/parity/ferrum-state/plan.md` "Conformance" step 1 G5 and step 5 (f). Ledger: E77.*

**Question.** `oracle/cm6/text/round-c.ts` drew its chains from a PRNG of its own, ported from a probe, at seed 7, and ignored `ORACLE_SEED_SALT` from F1 (5290354) until F4b salted it (6d42d39; ledger escape row of 2026-11-27). G5 runs every generator with fresh salts and counts new cases per chunk. A generator that ignores the salt therefore goes unnoticed whenever its chunk's other generators bring the count to 5,000. The chunk passes G5 while one generator's cases are never drawn fresh.

**Decision.**
- *The rule.* Generators draw through `rng` of `tools/cm6/oracle-lib.ts`, which the salt reseeds. A generator that must port another stream of draws exactly reads `ORACLE_SEED_SALT` itself. Unset, its seed is the one it states. Set, the seed is a one-to-one function of the salt that is never the default, and the seed used is written in its fixtures' notes.
- *The check.* Before G5, the orchestrator adds a check to `tools/spec_check.py`: a generator under `oracle/cm6/` that draws otherwise fails it. That covers `Math.random`, and a PRNG of its own in a file that does not read `ORACLE_SEED_SALT`. The check is tried before it is relied on: it must fail on `round-c.ts` at da29a40 and pass on every generator at 6d42d39.

**Why a check and not a sentence.** The error is silent by construction, since G5's count hides it. Only one generator of the crate had its own PRNG, and the tree shows that in seconds with a search. A tool applies it to every generator of every later crate, at no reading cost.

**Lost.**
- *A check in `oracle_fresh.py` that each generator's output changes under a salt.* The generators of a chunk write one file, so the tool cannot attribute a fixture to its generator without a mapping that does not exist.
- *Only the sentence in the brief.* F1's worker had the rule "seeded" and still wrote a generator G5 could not reseed.

**Confidence.** High that the class is closed for the cases the search names. Medium for a PRNG written in a shape the search does not know, which G5's per-chunk counts still would not show.

**Reopens.** A generator that G5 does not reseed, found after the check passes.

## 2026-11-27 · M41: what becomes of a stopped run's work, and how the rest of (d) runs

*Decided by the consultant (M41, from `ferrum-state`'s conformance step 5 (d) W1, W60). Binding text: `docs/parity/ferrum-state/plan.md` "Conformance" step 5 (d) *Runs*, (e) I1 and (f); `docs/workflow/README.md` §5 "Budgets" and "Stop-loss". Ledger: E78, E79.*

**Question.** W1 of (d) had nine items at most 160,000 and was stopped at 240,877 with nothing committed. Its changes to the replayer and the benches are in the working tree. Three things were open: what becomes of that work, how the rest of (d) is cut, and whether `change:F8018`, which mismatches on that tree, belongs in the replay test's expected failing set.

**What I checked myself.** I read the whole diff (12 files, 382 lines added) against items 6 to 9 of the card. I ran the checks on a copy of the tree in a separate worktree:
- clippy at zero warnings;
- `conf_check tests` passing;
- the replay of chunk `change` with a trace of `F8018`.

I also timed chunk `text` with the new op's walk stubbed out, and with its 48 fixtures `F7700` to `F7747` apart from the rest.

**Decision 1: W1's work is kept and committed on its own (W1a).** Items 6 to 9 do what the card asks.
- *Item 6.* `text.sharedNodes` walks as the header of `oracle/cm6/text/interp.ts` states and compares each node by `__test::same_text`. The 45 pending fixtures now compare with no mismatch. `set.invertMapCompose` catches the panic `design.md` §5 decides, compares it as an engine `TypeError`, and compares every other panic, so nothing is absorbed.
- *Item 7.* `encode` walks a value of Ferrum's encoding. The literal test of `conformance-text.jsonl:162` asserts what `design.md` §10 says: a program that stopped before the condition is not judged. The two predicates of Q136 follow the sentences of `state.cm6.225.d2` and `.d3`, and reach the partial cursor inside a line cursor.
- *Item 8.* The driver reads the `decisions.jsonl` beside the fixtures when there is one.
- *Item 9.* Both pairs of Q144 are written on both sides with equal names.

Two defects, both mechanical, are fixed before the commit:
- `cargo fmt` reformats `rules.rs`.
- In `tests/replay/change/set_ops.rs` the two doc lines of `map_mode_values` now sit above the new `NO_TEXT`, so one item carries the other's documentation.

The `implementation.md` entry W1 did not write records these files and changes:
- `driver.rs`: `decisions_file`, Q154.
- `lang/json.rs`: the walk of a host's encoding, `conformance-text.jsonl:163`.
- `text.rs`, `text/cursor.rs`, `text/checks.rs`, `text/host.rs`: `cursor_row` with `state.cm6.225.d3`'s predicate, the model checks' `steps` applying both rows, Q136.
- `text/doc.rs`: op `text.sharedNodes`, F4b.
- `change/set_ops.rs`, `change/values.rs`: op `set.invertMapCompose`, F1 and Q152.
- `rules.rs`: the literal tests.
- `benches/g8.rs`, `bench/g8.ts`: the two entries of Q144.

*Why commit it and not run it again.* Discarding it would pay again the roughly 190,000 that W1 spent to make it. A fresh run that only verifies it would have to read the replayer cold, which is the very cost that stopped W1. The checks that show its errors are deterministic and pass (clippy, the replay's classes, `conf_check tests`). The one thing no tool shows, whether each change does what its item says, I read. The workflow already said that a stopped run's work goes to fresh runs. It did not say who checks that work before others build on it, or when it is committed. The stop-loss rule now says both.

**Decision 2: `change:F8018` is in the expected failing set until (e) I1.** The trace shows why it fails:
- Ferrum panics `index out of bounds: the len is 0 but the index is 1` in `to_json` and in `compose`.
- `design.md` §5 decides that it panics `The change set holds no text for one of its insertions` there (Q152).
- The replayer compares a panic it does not know, so the fixture mismatches.

This is a defect of the crate that (e) I1 fixes, not a defect of the replayer. By the rule of Q155 and Q156, a known defect's fixture stays failing and every card in between names the exact set. The plan's sentence naming only Q155's three was mine. It contradicted the plan's own text on the op, which said the op compares only once (e) writes the message. The set is now `change:F8018` and Q155's three until I1, the three until I2, and none after.

**Decision 3: the rest of (d) is cut by kind of work, one run after another.**
- *W1b.* A `test-writer`, items 1 to 5 of W1's card, about 110,000.
- *W2a.* The replayer's finding `conformance-state.jsonl:409`, about 85,000. Its card names the places the line cites as the reading, not the modules.
- *W2b.* The written tests of units `facet` and `state`, about 120,000.

A run that changes the replayer never gets written tests in the same card, nor the reverse. *Why.*
- W60's timeline puts about 120,000 into reading five replayer modules before and while making items 6 to 8. The replayer is 773 KB, and written tests of the API never need it. Items 1 to 5 got almost nothing of W1's line.
- The 160,000 was a ceiling the plan gave with no derivation, and the card took it as its budget. The rule of `docs/workflow/README.md` §5 already asked for an estimate and a split by kind above 140,000. My plan text made it easy to skip.

W1b's estimate:
- the base and the rules of `crates/**`, about 27,000;
- 1.45 times about 52,000 of reading: the 48 lines of item 2, of which 37 hold a finding (32 KB); the values scripts and their outputs; the parts of the three written test files and of `design.md` §5; the decision rows; the signatures.

*The parts that are data, given to W1b as data.*
- Item 2's list loses its 11 `SAFE` lines.
- W1's values scripts already hold cm6's values for items 1 to 4, from runs. W1b reads, re-runs and extends them, and does not re-derive them.

**Decision 4: the values of written tests come from committed scripts.** W1's card had the worker cite a script under `.scratch/`, which git ignores. A later verifier could then not re-run the value a test asserts. The scripts and their outputs go to `docs/parity/ferrum-state/written/`, and each test's comment names the script and the label of the output line.

W1 wrote the reference of `state.cm6.189.d2` and `.190.d2` as a scratch copy of cm6. It becomes the rows' patch in `oracle/patches/`, with two conditions:
- `oracle_patch.py check` gives no changed fixture on either row, since their rows list none;
- a `run` subcommand runs a script under a row's patch, and it must reproduce W1's output.

The patch then serves G4 and G5 as every other patch does.

**Decision 5: the bench escape is closed by the tool.** W1's card had the worker time its new entries. That rewrote `bench/rust.jsonl` and `bench/cm6.jsonl` whole (escape row, 2026-11-27). Both bench sides will write a run given `--entry`, or fewer than the three sizes, to `target/g8/<side>-partial.jsonl`, never to the committed records. W1b's check is the trial: it runs the two entries, then `git diff --exit-code` on the two files. A card sentence alone would leave the next card free to repeat the error.

**Found, not asked: the replay test's time.** The replay test now takes 39 s where it took 9 s.
- *The cause is not the new op.* With its walk stubbed out, chunk `text` still takes 36 s.
- *The cause is F4b's fixtures.* The 48 fixtures `F7700` to `F7747` used to be `pending`, and now they run. They take 29 s in the `test` profile, and the whole replay takes about 6 s in release.

This costs wall time on every check and, at (f), on every mutant. (f) now times the baseline first. Above 20 s it tries a profile with `opt-level = 1` on 50 mutants of the earlier pass, and keeps that profile only if every one of them ends as it did before (E79).

**Lost.**
- *Discard W1's tree and run W1 again whole.* That pays again for work that holds, with the same mixed card.
- *A fresh test-writer to finish W1 as it stands.* It would read the replayer again to verify items 6 to 9, and still mix two kinds of work.
- *The orchestrator committing the tree unread.* No tool shows whether a change does what its item says.
- *Keeping W2 as one run of 140,000.* It holds a replayer finding and written tests, which is W1's shape.
- *Leaving `F8018` out of the named set.* Either the fixture would be called a regression, or someone would edit the replayer to make it pass.

**Confidence.**
- High on Decisions 1, 2 and 5, which rest on the runs above.
- Medium on the estimates, which E78 measures.
- Medium on how fully I read items 6 to 9. I checked each against its item's sentence, not every line of every function. (g) judges the replayer's finding lines again on the round's checks (`conformance-text.jsonl:162`, `:163`), but no one reads `text.sharedNodes`, `set.invertMapCompose` or the benches again. Those are shown only by their fixtures comparing and by G8's run.

**Reopens.**
- W1b, W2a or W2b ending outside 0.85 to 1.15 of its estimate.
- A defect in items 6 to 9 found later, which would mean my reading at a stop-loss is not enough to commit on.
- `change:F8018` mismatching after (e) I1.

## 2026-11-27 · M42: a worker's write paths, the guard that sees two tools of three, and W2b's script

*Decided by the consultant (M42, raised by the orchestrator from W61, 2026-11-27; the maintainer asked that it be decided before anything moved). Binding text: `.claude/agents/test-writer.md` (its hook's rules and one line of its body); `.claude/hooks/guard.py` (`paths`); `docs/workflow/README.md` §5 "Commits" and §8; `docs/parity/ferrum-state/plan.md` step 5 (d) W2b and W2c. Ledger: E81.*

**Question.** M41 put the cm6 scripts of written tests under `docs/parity/<crate>/written/`, and the cards of (d) W1b and W2b named that directory and `implementation.md`. The `test-writer`'s definition allows neither. W1b wrote both through Bash, which the guard does not see, and committed them. W2b used Write, was blocked, and left its script, its output and its entry outside the repository. Three things were open: who puts W2b's files in place, whether the definition, the guard or the cards change, and what W2c's card names.

**What I checked myself.**
- *The guard.* `guard.py` is a `PreToolUse` hook on `Write|Edit|NotebookEdit`. A Bash command is not checked.
- *What Claude Code offers for Bash.* The sandbox's write rules are the session's, and a subagent shares them (`mirrors/claude-code-docs/en/sandboxing.md`, "Subagents"), so they cannot give one agent its own paths. A frontmatter hook may take any event (`sub-agents.md`, "Hooks in subagent frontmatter"). A Bash hook could only guess at what a command writes, though: `cp`, a redirect, `python3 -c`, a build.
- *W2b's output.* I ran `.scratch/conformance/ferrum-state/w2b/state.ts` under the harness with the command its header names, with `/usr/lib/node_modules/tsx/dist/loader.mjs` where it says `<tsx>`. The output is `cmp`-equal to `state.out`. Every label that `written_state.rs` cites is a line of `state.out`.
- *The new check, tried before relying on it.* With the old rules, `guard.py paths test-writer --commit aaa3960` reports W1b's 7 paths under `written/` and `implementation.md`, which is W61's escape, and W2b's card paths give the same 2. With the new rules, aaa3960, c74a0bd and d3bb89b pass. `src/`, `fixtures/`, `raw/behaviors.jsonl` and `design.md` stay outside. The implementer's `deny-write` on `tests/` is reported. Every commit path of the four cards of `ferrum-state` passes after one fix: a directory path (`crates/ferrum-state/tests`) did not match its glob `crates/*/tests/**`, since `match` compared the base literally. The hook's blocks are unchanged on Write and Edit.

**Decision 1: the definition follows the decision that made the paths.** The `test-writer` may write `docs/parity/*/written/**` and `docs/parity/*/implementation.md`. Its body says that its scripts go in `written/` with their outputs, and that in `implementation.md` it writes only its entry under "Changes to checks after their code". *Why.*
- The test-writer is the only producer of those scripts. M41 made them committed inputs so that a later verifier can run again the value a test asserts. The definition predated M41, and I did not change it when I decided M41. That omission is the defect W61 shows.
- The entry is the test-writer's own account of what it changed in a check after the code existed. `impl_check.py` reads that section to see that every changed file under `tests/` is listed. W1b and W2a both wrote their entries there. Moving the entry to the orchestrator would add a hand-off and gain nothing: the orchestrator would copy text it did not write.
- A glob cannot hold a writer to one section of `implementation.md`. The merge check below shows the diff, and I read the section whole at the end of the stage.

**Decision 2: the boundary of record is what a run leaves, checked by a tool.** `python3 .claude/hooks/guard.py paths <agent> …` checks paths against the write rules of the agent's own definition, so the rules have one source. The orchestrator runs it twice for every worker:
- on the card's commit paths, before the run. A path outside goes to me as a method question;
- on the run's commit with `--commit <rev> --tree`, before the merge. `--tree` adds what `git status` lists, which may include another session's work, for the orchestrator to tell apart.

`docs/workflow/README.md` §5 "Commits" already asked for a check of `git status` against the card's paths. That check caught nothing in W1b, because the card was the thing that was wrong. *Why not a Bash hook.* It would guess at a command's targets and could miss any of them. A check of the commit and the tree sees every write, whatever tool made it, and it runs at the point that matters: before anything is merged.

**Decision 3: the orchestrator finishes W2b, now.** It does so in one commit:
- it copies `.scratch/conformance/ferrum-state/w2b/state.ts` and `state.out` unchanged to `docs/parity/ferrum-state/written/`;
- it runs the script again from there and checks the output with `cmp`;
- it appends the entry below, verbatim, at the end of `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code";
- it runs `guard.py paths test-writer` on the three paths.

This is the move the worker asked for. It is mechanical: the card decided the content and the place, the worker made the content, and I checked it above. No one has to judge anything that has not already been judged. The entry, as W2b wrote it:

> Conformance step 5 (d) W2b (`docs/parity/ferrum-state/plan.md` "Conformance", step 5 (d); `cards/test-writer.md` "Conformance step 5 (d), run W2b"). Written tests of unit `state`: `state.cm6.100.d2` in both of its cases (a field's `create` and a facet's computed input calling `update` on the state under construction; a state kept after its build panicked, the inputs of `state:F8400`, `F8401`); the thread guard of `design.md` sections 5 and 6; `state.cm6.126.d1` (the inputs of `state:F8434`, `F8435`); `state.cm6.017.d1` (`state.EditorState^fromJSON.B7`); D1's message on `"aé"` at 2 through `slice_doc`, `language_data_at`, `char_categorizer`, `word_at` and `Transaction::new_doc`; 3000 `appendConfig` transactions on a 96 KiB thread, in a child process (`conformance-state.jsonl:436`). The three `WEAKER` tests (`conformance-state.jsonl:5`, `:6`, `:7`) now have the missing cases: the B9 cases of F1410, F1411, F1412, and goal column, bidi level and assoc on the given ranges. Expected values from the cm6 script `docs/parity/ferrum-state/written/state.ts`, with its output. Files:
> - `crates/ferrum-state/tests/written_state.rs`

*W1b.* Its paths are inside the new rules, so nothing is undone.

**Decision 4: W2c's card.** It names the following:
- its paths: `written_facet.rs`, `written_rangeset.rs`, `written_change.rs`, the ported files it rewrites, `docs/parity/ferrum-state/written` and `implementation.md`, its entry only;
- the cm6 values of Q158 and Q160, added to `written/values.ts` under labels of their own, with the earlier lines of `values.out` unchanged when it is run again;
- the values of unit `facet` that a run gives, in a new `written/facet.ts`;
- the two `guard.py paths` checks;
- Q162's sentence on what the replay does not compare.

The binding text is in `plan.md` W2c.

**Lost.**
- *The orchestrator writes every script and entry.* It would copy text it did not author. It would also need a hand-off in every run.
- *Scripts under `docs/parity/*/bench/**`, which is already allowed.* That directory holds G8's records, and mixing in the scripts would blur what each reader opens.
- *A Bash `PreToolUse` hook that parses commands.* It guesses. Its misses would be silent, and its false blocks would stall runs as W2b's did.
- *The sandbox.* It is session-wide, so it cannot hold one agent to its own paths.
- *Leaving W2b's files for a new test-writer run.* That pays a cold start to copy two files.

**Confidence.** High on Decisions 1, 3 and 4, which rest on the run and the checks above. Medium-high on Decision 2. The tool sees every path a run leaves. Whether the orchestrator runs it at both points is shown only by E81.

**Reopens.**
- A worker blocked on a path its card names after this.
- A path outside a definition that reaches a merge.
- A writer of `implementation.md` changing a section other than its entry.

## 2026-12-03 · M43: the own work of a run that writes code, the rules a shell never loads, and the budgets of (e) I1

*Decided by the consultant (M43, raised by the orchestrator from W62, 2026-11-27). Binding text: `docs/workflow/README.md` §5 "Budgets" (the factor, and the run kept whole) and "Commits" (the rules check); `.claude/agents/implementer.md` and `test-writer.md` (one sentence each); `docs/parity/ferrum-state/plan.md` step 5 (d) W2e and (e) I1. Ledger: E80 (result), E82.*

**Question.** The estimates of step 5 (d) took a run's own output as 0.48 of its input. W2d's was 0.82, and two runs crossed their stop line after their commit. Three things were open: what factor the estimates of (e) should use, whether the stop line should change, and what I1's budget is.

**What I measured.** I took each run's transcript through `tools/ledger.py usage --breakdown`. The columns are the run's size, then the estimate it was given in brackets, then the first request, the input added, its own output, and own output divided by input:

| Run | Size (estimate) | First request | Input added | Own output | Own / input |
|---|---|---|---|---|---|
| W1b | 170,292 (110,000) | 8,366 | 106,909 | 51,048 | 0.48 |
| W2a | 105,022 (85,000) | 8,334 | 65,089 | 28,624 | 0.44 |
| W2b | 124,018 (110,000) | 8,310 | 69,573 | 42,140 | 0.61 |
| W2c | 140,582 (110,000) | 8,495 | 77,853 | 50,898 | 0.65 |
| W2d | 162,547 (105,000) | 8,467 | 82,857 | 68,004 | 0.82 |

- *The input term held.* W2b's estimate implied about 69,000 of input, and the run added 69,573. W2c added 13% more than its estimate.
- *The own-output factor is what failed.* With 0.65 in place of 0.48, and each run's real input, all five runs fall within 0.91 to 1.10 of their size.
- *Own output does not follow the lines a run writes.* W2a wrote 47 lines for 28,624 tokens of its own, W2d 310 lines for 68,004, and W2c 724 lines for 50,898.
- *What it follows is the judgment the card leaves to the run.* W2d's timeline shows its largest outputs (4,800 to 7,200 a request) where it worked out how the replayer really converts G. Q164 shows that my record of Q161 described that conversion wrongly, so part of W2d's overrun was my error.
- *W2d never held the rules of `crates/**`.* It read and wrote only through Bash heredocs and Python, so the breakdown shows `writing.md` and `mirrors.md` loaded, and no rule of the crates. Its card named no file to Read first, though M28 asks for one. W2a to W2c touched a crate file with Read or Write, and their breakdowns show the rules. A shell edit also passes outside the write guard. M42 catches that at the merge, but nothing had caught the missing rules.

**Decision.**
1. *A run that writes code, a test-writer's or an implementer's, is estimated with 0.65 of its input for its own work.* The figure goes in `README.md` §5 "Budgets", with the spread beside it, and it is refitted on (e)'s runs. *Why 0.65 and not a model per line or per item.* The data show no predictor better than the input, and 0.65 fits all five runs to within 10%. The stop line, at 1.5 times the estimate, covers the spread: W2d, at 0.82, would have been 1.10 of an estimate made with 0.65.
2. *The stop line and the stop-loss do not change.* Both crossings came after the card's commit, and the precedent of M39 holds: a line crossed only by the report after the commit is a failed estimate, not a failed run.
3. *The rules of `crates/**` reach every worker that writes code.* The `implementer`'s and the `test-writer`'s definitions say why: the rules load, and the write guard sees, only through Read, Write and Edit on a crate file. So the worker opens its first crate file with Read and changes files with Edit or Write. Before the merge, the orchestrator checks the breakdown for `.claude/rules/decisions.md`, and a run without it comes to me. *Why the definition and not each card.* M28 put it in the cards, and the W2d card missed it. A sentence in the definition reaches every card, and the breakdown check shows the miss as data.
4. *I1 becomes three runs by module.* I1a is `change` and `selection`, estimated at 160,000. I1b is `text`, `column` and `char`, at 125,000. I1c is `rangeset`, at 185,000. Each stop line is 1.5 times its estimate. Each card names the exact set of tests and fixtures that still fail after its run. The estimates follow the rule: the files each card names, about 49,000 tokens for I1a, 36,000 for I1b and 61,000 for I1c, times 1.5, plus the rules, times 1.65, plus the first request.
5. *I1a and I1c stay whole above the 140,000 line.* The line exists so that no run holds what another part needs. Here every item group of a run edits the same module and needs its code, so a cut by group would only repeat the module and the rules: about 55,000 for `change.rs` and 60,000 for `rangeset.rs`. The hazards runs met the same case (M29), and the rule there is now written for any such run: keep it whole within the largest run of its kind that finished whole, 316,828 for an implementer here (U3 code). An implementer's errors show in checks it cannot edit, and that is the same reason the implementation stage let its code runs reach 230,000 to 320,000.

**Lost.**
- *Keeping 0.48.* It is refuted by four runs of five.
- *A factor per role (0.48 for written tests, 0.82 for replayer changes).* W2a, a replayer run, measured 0.44, so the role does not predict the factor.
- *One I1 at 200,000.* Its modules and items come to about 400,000 on the rule as one run, so the run would be stopped by its line.
- *Cutting I1a and I1c further by item group.* Each cut repeats 55,000 to 60,000 of reading, and the parts share the functions they edit.
- *A hook that injects the rules into every worker.* Claude Code has no frontmatter field that preloads path rules (`mirrors/claude-code-docs/en/sub-agents.md`, the table of fields). The definition plus the breakdown check covers it with no new mechanism.

**Confidence.** Medium on 0.65: five runs, in sample. High on the rules check, which is data. Medium on I1's figures, whose reading sizes come from file sizes and the items, not from a pilot.

**Reopens.** E82 outside its range on W2e or I1a. After I1a, I refit the factor on its transcript before I1b's card is written. Another run whose breakdown lacks the rules.

## 2026-12-03 · M43 refitted on W2e and I1a, and the links a `# Panics` hands its caller through

*Decided by the consultant (the refit M43 asked for before I1b's card; the tool from Q167 of `ferrum-state`, whose record is `docs/decisions/ferrum-state.md` "Q165 to Q167, and three readings after I1a"). Binding text: `docs/workflow/README.md` §5 "Budgets"; `docs/parity/ferrum-state/plan.md` step 5 (e); `tools/conf_check.py` `panic_links` and its row in `tools/README.md`. Ledger: E82 (result), E83, E84.*

**The refit.** These are the two runs measured under M43, taken from their transcripts (`tools/ledger.py usage --breakdown`, `--timeline`):

| Run | Size (estimate) | First request | Input added | Own output | Own / input |
|---|---|---|---|---|---|
| W2e | 112,028 (80,000) | 8,509 | 77,717 | 23,044 | 0.30 |
| I1a | 197,679 (160,000) | 9,586 | 125,421 | 58,329 | 0.47 |

- *Own output.* Across all seven runs that wrote code in steps 5 (d) and (e), own output totals 322,087 against 605,419 of input, which is 0.53. With 0.55 and each run's real input, all seven fall within 0.84 to 1.15 of their size. With 0.65, W2e is at 1.22. So the factor is 0.55, and the spread stays where M43 put it: own output follows the judgment a card leaves to the run.
- *Input was the term that failed this time.* It came in at 1.38 of its term in I1a and 1.79 in W2e.
  - *I1a.* I estimated it from its two modules and its tests, about 49,000. Its card also named as binding the design's §1, §2 and §5, the records of Q152 and Q157 to Q161, two decision rows and the 19 rows of `raw/throws.jsonl` its conditions come from. Counting every source the card names at its size (0.43 tokens a byte), its predicted input is about 123,700 against the 125,421 measured, 0.99. So the rule of §5 held. My estimate had left out what the card called binding.
  - *W2e.* Its largest single read was `git show e1f8ef0`, W2d's whole diff, at 26,047 tokens. Its card pointed to "the rule W2d applied in `change/shared.rs` `units` and `facet/values.rs` `thrown`" by run, not by line.

**Decision.**
1. *A run that writes code is estimated with 0.55 of its input for its own work* (`README.md` §5).
2. *The input term counts every source the card names, at its size, the binding ones as much as the code.* A model to follow is given by its file and lines, never by the run that wrote it. Both go in the same paragraph of §5.
3. *The estimates of (e).*
   - *W3*, the new test-writer run of Q166 and Q167, is 100,000. Its sources are about 65,000 bytes: the card, `written_change.rs`, `written/values.ts`, three throws rows and the decided cases.
   - *I1b* is 165,000. Its sources are about 127,000 bytes: `text.rs`, `char.rs`, `column.rs`, `written_text.rs`, the design's §1, §2 and §5, eight throws rows, the rows of `state.cm6.216`, and the lines of `change.rs` that Q166 needs. It is kept whole by M43's rule 5, because its groups share `text.rs`. A cut would repeat about 30,000 of base and rules for a part of about 40,000.
   - *I1c* comes to about 187,000 by the rule, so its 185,000 stands.
   - *I2* comes to about 310,000. That leaves no margin below the largest implementer run that finished whole (316,828), and its five modules do not share one reading. So before its card I cut it from a list of its items by module.
4. *The tool that checks `# Panics` texts follows the links a text uses to hand its caller on.* A link counts when it sits inside a clause from `where` to `panic` or `panics`, in the inline form or rustdoc's shortcut form, and the check follows it through the callee's own such links. A `Type::name` link picks that type's function. `design.md` §5 of `ferrum-state` says the same for writers.

**How the tool was tried.** On the panics log of e083034:
- `panics` lists 24 functions in place of 27. `EditorState::update`, `changes` and `from_json` drop out, and each hands its caller on by a shortcut link (`[`ChangeSet::of`]`, `[`EditorState::create`]`) that the old pattern missed.
- `panics --reach` moves 22 pairs from `open` to `stated`. I checked each one: every path runs through a `where … panics` clause.
- `--reach` also moves 2 pairs from `stated` to `open`: `ChangeSet::compose` and `ChangeSet::iter_changes`, on D1's message. The old one-level reading had counted them as stated through a link to `invert` that sits in a sentence about which sets fire Q152's panic, not in a `where … panics` clause.
- A first version that followed every link was tried and dropped. Chained through `compose` → `invert`, it counted `ChangeSet::of` as stating D1's message.

**Why.**
- *The factor.* Seven runs, pooled, are better evidence than five, and the two new runs both fell below 0.65.
- *The input rule is not new, but my estimates had not applied it.* I1a's figure, recomputed with it, lands at 0.99. A rule that holds when it is applied is fixed by applying it, and by saying so where the next estimate is made.
- *The links.* The check exists for D13's purpose: a caller can learn from a function's entry what to test first. A rustdoc shortcut link is a link the reader follows, and so is a chain of them. A link in a sentence that is not about the function's panics hands the reader nothing, and counting it hid two open pairs.

**Lost.**
- *Keeping 0.65.* Both new runs refute it.
- *Raising the 1.5 multiplier to 2.0, which would fit both runs without changing what is counted.* It would inflate every card that names its sources fully, and it would leave the cause in place.
- *Following every link.* It counts a function as stated through a link the text does not hand on, which is the hidden error this check exists to show.
- *Asking writers to quote every message instead of linking.* It would duplicate conditions in many texts. A link to the callee is what §5 already asks for.

**Confidence.** Medium on 0.55 (seven runs, in sample) and on 165,000, which no pilot measured. High on the link rule, which was tried on the real log and every changed pair checked.

**Reopens.**
- I1b or W3 outside 0.85 to 1.15 of its estimate (E83).
- A pair that (g)'s verifiers find `stated` through a chain whose texts do not state its condition for that function (E84).

## 2026-12-03 · M44: records keyed by a source line, and the shape of I3

*Decided by the consultant (M44 of `docs/workflow/questions.md`, raised by the orchestrator with W65; I3 from plan step 5 (e)). Binding text: `tools/conf_check.py` `line_now`, `record_line`, `panic_reach`, `item_tie`, and their row in `tools/README.md`; the header of `docs/parity/ferrum-state/conformance/panics-unreached.txt`; `docs/parity/ferrum-state/cards/verifier.md` "What you write"; `docs/parity/ferrum-state/plan.md` step 5 (e) (I3) and (g). Ledger: E85 and E86 (results), E87, E88.*

**Question.** M44 asked what keys a line of `panics-unreached.txt`, since 10 of its 20 lines stopped matching their pairs after I2b moved lines by adding doc comments. I3 will write many such lines and edit doc comments between them, so every batch would make the earlier lines stale.

**What the question did not ask.** The same cause reaches two more readers, and both matter more than the listed file.
- *The standing panic lines.* `panics --reach` looks up each site's panic line by `src/<file>:<line>`. Every panic line was written at the source of dbc4530, which stayed unchanged until 117b3c9. After (e)'s edits, 30 of the 45 sites found no line and were read as `PRECONDITION`. Among them were the seven sites judged `UNREACHABLE` whose lines had only moved: `line_inner`, the two of `decompose`, `map_pos`'s, `ChangeSet::of`'s `flush(true)`, and `facet.rs`'s `build` and `resolve`. Together they hold 101 pairs. These are the "internal invariant marked PRECONDITION" sites the orchestrator noticed. Reading them would have cost I3 about 150,000 tokens to list pairs no input reaches. The opposite case is a hidden error: an old line number that lands on another site would give that site a verdict that is not its own.
- *`items`, the verdict tool of (i).* It ties each code-line finding to an item through the function that holds the line now. At a8488b1, 33 of the 84 finding lines whose code line is unchanged were tied to different items by the old reading. A finding tied to the wrong item lets the right item pass, and nothing would have shown it. A further 43 finding lines sit on a code line (e) changed.

**Decision.**
1. *A record about a code line carries `at`, the commit whose source its line number refers to.* The tool carries the line to the working tree through `git diff -U0 <at>` (`line_now`). A line unchanged since `at` keeps its record. A line that was changed or deleted has none, and so goes back to be judged. All 647 existing code-line records, in `raw/conformance-*.jsonl` and `raw/recheck*.jsonl`, got `"at": "dbc4530"`; their source is unchanged from 7efee43 through 36cd774. A code-line record without `at` makes the tool exit. Verifiers write `at` from now on (the card).
   - In `panics --reach`, a site whose panic line changed since `at` has no standing line, and the tool prints those lines (11 at a8488b1).
   - In `items`, a finding or `UNVERIFIED` line whose code line changed fails a check that lists it. (g) judges each of these again and replaces the line with the current line and `at`.
2. *`panics-unreached.txt` is keyed by names, not lines.* The site is `src/<file> <holder>`, the qualified name of the innermost fn that holds it, with `#<k>` when that fn holds several sites of G9's list. The function is its qualified name (`ChangeDesc::map_desc`). `panics --reach` prints both keys for each open pair, and fails on a line in another form or on two sites or functions that share a key (none at a8488b1). The 20 lines were converted.
3. *I3's unit is the public function.* One `# Panics` text covers each of its open pairs. The batches go up the modules in call order, with `panics --reach` run between them: I3a (`text`, `char`, `column`, `selection`, `rangeset`, `config`: 12 functions, 19 pairs) is the measured pilot, I3b is `change` (15 functions, 30 pairs), and then `state`, `facet` and `transaction` (24 functions, 164 pairs) are cut from I3a's measurement. Those last cards name each repeated site, together with the crate closure the path enters it through, as an item judged once. The checks add `cargo doc` with warnings denied, because the texts are links (it passes at a8488b1). The estimates use 0.40 for own work. Plan step 5 (e) has the detail.

**How it was tried.** At a8488b1, with the tree's code:
- *`panics --reach`, before:* 328 open, 117 stated, 6 discharged, 34 site-unreachable, and 10 listed lines that were not open.
- *After:* 233 open (20 listed, all `open`, so the stale check passes), 117 stated, 135 site-unreachable, and 0 discharged. The 6 pairs once discharged are now listed directly, because the listing that gated them is read again.
- *The counts orchestrator asked about (68 and 66).* Both are right. `direct` means that some path avoids the other public functions. For two pairs, `EditorState::to_json` and `Transaction::state` at `src/char.rs:116`, the one shortest path that is printed passes through one.
- *Rewriting the records.* Every one of the 647 rewritten lines differs from its original only by the `at` key (checked by script).

**Why.**
- *Anchored lines for the records, names for the list.* A record is history and is cited by id in other files: `lists.md`, `coverage.txt`, the re-checks. Its id cannot change, so it needs the commit its id means. "The line unchanged since" is also the right condition for a verdict to carry over: a verdict about a line that was edited is a verdict about other code.
- *Why not anchor the listed file too.* It is a living list that each I3 batch edits before it commits, so its lines would be written against a working tree that no commit names. Names survive the edits, and both keys are unique at a8488b1.
- *`at` in the data, not found in git history.* The precedent stands: a record that must be found later cannot depend on how deep a clone's history goes.
- *The function as I3's unit.* A function's text is one edit, whatever number of pairs it covers. The repeated classes (the slot readers) are many pairs with one judgment each.

**Lost.**
- *Keys by function name with line numbers refreshed by a tool.* That repairs the symptom, and it misses both the standing lookup and `items`.
- *Re-keying the records by name.* Their ids are cited across files.
- *Finding each record's commit from `git log`.* It is implicit, and it is wrong in a shallow clone.
- *A message in the site key.* It is longer, it holds backticks, and order within the holder is enough to keep keys unique.
- *Mapping a changed line to its nearest unchanged neighbour.* It would tie edited findings to a guessed function, which is the error this decision removes.
- *Leaving `src/facet.rs:1311` and `:1351` (40 pairs) for (g).* That would leave known open pairs through (f), and a reachable site would then need another text run after (g). I3 judges them once per site and (g) checks the result.

**Confidence.** High on the mapping: it is data, it was tried on the real tree, and every rewritten line was checked. Medium on I3's figures, because no run of this kind has been measured.

**Reopens.**
- A listed line or panic line that the tool fails to carry although its code is unchanged (E87).
- I3a outside 0.85 to 1.15 of 145,000 (E88).

## 2026-12-03 · I3a and the 3-in-4 rule: a fact about an inner function is judged once

*Decided by the consultant (plan step 5 (e): I3a's 3-in-4 rule fired, E73, E88; and the escape the I3a run found in `raw/throws.jsonl`). Binding text: `tools/conf_check.py` `panic_reach` and its row in `tools/README.md`; the header of `docs/parity/ferrum-state/conformance/panics-unreached.txt`; `docs/parity/ferrum-state/plan.md` step 5 (e) (I3) and (g). Ledger: E88 revised, E73 partial, E89.*

**Question.** I3a (d4a952c) closed 18 open panic pairs: it stated 1 and listed 17 as unreachable. The plan sends a batch back to me when more than 3 in 4 of its pairs are listed rather than stated, because that would mean "the graph ties more than a reading should carry". What comes before I3b?

**What I read and checked.**
- *Every listed line, and the code each one rests on.* `Text::replace`, `slice`, `slice_string`, `append` and `iter_lines`; `Text`'s `eq` together with `scan_identical` and `RawCursor::next_inner`; every builder of `EditorSelection` (`new`, `normalized`, `from_json`, `single`, `as_single`); and `RangeSet::eq`'s call of `find_shared_chunks` (`src/rangeset.rs:922`, `None`).
- *A probe.* 20,000 random documents of multibyte lines, from 1 to 2,000 lines so that tree nodes occur, at random boundary positions: `replace`, `slice`, `slice_string`, `append`, `iter_lines` and 60,000 `eq` calls on texts that share structure. None panicked.
- *cm6 on the stated pair.* `RangeSet.compare([s], [s, t], ChangeSet.of({from: 2, insert: "x"}, 10), …)`, with `s` holding 15..20, throws `Position 15 is out of range for changeset of length 10`. With `s` only in the old group it does not throw. Ferrum's text is right.

**What the 17 lines are** (my classing; the worker's count of 7 in its class A is 6 by the lines):
- *13 rest on an invariant the function establishes on a real path.* Six `Text` functions check D1 before they cut. Six methods of `EditorSelection` rely on its invariant. One case is `RangeSet::eq`, which gives `find_shared_chunks` `None`. The graph is right that each of these paths exists. What it cannot see is the value on the path, and that is a reading's work.
- *4 rest on one fact, that `Text`'s `eq` never slices a line inside a character.* Three of them (`RangeSet::map`, `compare`, `eq`) reach that function through a generic call to `T == T` that no `RangeValue` bound admits. `RangeSet::map` also reaches it through a closure that is matched by its type. Those edges are the graph's over-tying. But the orphan-rule half of their reasons is not a universal reason: a caller's own `RangeValue` type whose `eq` compares a `Text` does reach `Text`'s `eq`. The lines hold by their other half.

So the rule's premise held for 4 of 17 lines. It fired because of where the batch sits. The bottom of the call order holds the crate's internal assertions, and their callers establish the condition. Listing those pairs there is what discharges the pairs above them: 0 were discharged before I3a and 23 after.

**What the firing did show.** The costly pattern is a fact about an inner function that gets written again for each public caller. `Text`'s `eq` was written into 4 lines. The plan expected it to come back in I3c as about 23 more lines, through `EditorState::facet`, the slot machinery and `from_json`. The tool could already discharge a pair only through a listed public function, so a fact about a private function or a trait impl had no single place to live.

**Decision.**
1. *Inner gates.* A line of `panics-unreached.txt` may name any fn of the crate by its qualified name. Its reason must hold for every input that fn's types allow, closures included. It is then a gate for its site, like a listed public function: every pair all of whose paths reach the site through gates is `discharged`. The tool fails in four cases: an inner gate that closes no pair, an inner gate that holds its own site (that claim belongs to a panic line's `UNREACHABLE`), a name that is not exactly one fn's, and a listed public pair that the other gates already discharge (one reason per judgment). It prints each inner gate together with the pairs it closes.
2. *The listing converted* (I applied this with the tool, as with M44). The 4 lines on `Text`'s `eq` became one line, `src/char.rs assert_char_boundary Text::eq`, which closes 27 pairs. The new check found 8 older lines that other lines already discharged: `Text::append` through `Text::replace`, `RangeSet::compare`'s `add_inner` pair through `ChangeDesc::iter_gaps`, and 6 of Q159's 17 through `ChangeSet` functions. They were removed. At d4a952c: listed 37 → 25, open and not listed 172 → 149 (state 107, change 16, transaction 14, facet 12), discharged 23 → 58. Every check passes except the one I3 exists to close.
3. *The 3-in-4 rule is replaced by a check of what it was meant to catch.* At each merge, the orchestrator classes each new listed line by its reason:
   - (i) an invariant the function or a callee establishes;
   - (ii) a value that no input type holds;
   - (iii) a graph edge the code cannot take.
   
   A batch comes back to me when more than 1 in 4 of its new lines are (iii), or when an inner fact is written in more than one line instead of as a gate. (g) judges every inner gate first, weighted by the count of pairs it closes. A gate that (g) overturns reopens each of those pairs.
4. *Estimates.* From I3b on, the run's own work is counted at 0.30 (I3a measured 0.26). I3b (`change`, now 16 pairs) goes ahead as planned.
5. *The throws row.* `raw/throws.jsonl`'s row of `change.ts:140` gains `RangeSet.compare (findSharedChunks with a textDiff, rangeset.ts:577)` in `public_entry`. The orchestrator adds it with I3b's card, since rows are not mine to write. The two cases of the cm6 run above go into `written_rangeset.rs`, with their values from `written/values.ts`, in the next `test-writer` run of the stage, or in one of their own before (i). Today no fixture or test records compare's throw.
   - *No sweep of the other rows.* The functions a site reaches in Ferrum are now `panics --reach`'s output, which is complete over the crate's graph, and (g)'s card takes them from there. A miss left in `public_entry` therefore changes no verdict.
   - *For later crates.* `public_entry` written by reading misses transitive reach. `ferrum-view`'s specification plan decides whether to derive it from a call graph of cm6 or from runs.

**Why.**
- *Which pairs a judged fact closes is data.* The graph knows it exactly. The plan's alternative was a card that names a repeated site "as an item judged once" whose reason a worker then copies to each caller. That costs a line per caller, and each line is one more place where the copy can drift.
- *Soundness matches the public gate.* The reason must be universal over the gate's inputs, so a pair closed through it is closed for any caller. A false inner gate is a hidden error that weighs more, which is why (g) reads it first and weighted by its count.
- *Removing the redundant lines* follows the same rule: a line that a gate carries is a second judgment of the same thing, and if the gate's reason falls, the lines that depend on it should reopen with it.

**Lost.**
- *Keeping the 3-in-4 bound and judging each batch by hand.* It measures the batch's place in the call order, not over-tying, so it would fire again in every batch whose sites are internal assertions.
- *Making the graph precise:* dispatch on generic calls restricted by trait bounds, and data flow for closures. That covers 4 of 17 lines, and the gate covers them anyway. Bounds would also not remove the real path through a caller's own types.
- *Letting public lines stand when another line carries them.* Harmless to soundness, but (g) would judge 8 lines for nothing.
- *A sweep of `public_entry` across all rows.* Nothing that decides a verdict reads it for Ferrum's reach.

**Confidence.** High on the classing and on the tool: every line was read against its code, the reach facts were probed and cm6 was run, and the tool was tried on the real tree and on seeded wrong lines (an unknown name, an idle gate). Medium on the 0.30 figure, which rests on one run.

**Reopens.**
- A batch whose lines are (iii) in more than 1 in 4 cases (E89).
- An inner gate that (g) overturns.
- A pair that (h) or later work finds open behind a gate.

## 2026-12-03 · I3b's merge: a fact about a returned value, and a statement carried by a link

*Decided by the consultant (plan step 5 (e): I3b's merge rule fired, E89; the crate's part, Q172 and Q173, in `docs/decisions/ferrum-state.md`, same date). Binding text: `docs/parity/ferrum-state/plan.md` step 5 (e) (the merge rule, I3c's estimate and cards) and (g); `tools/conf_check.py` `panic_reach` (`by`) and its row in `tools/README.md`. Ledger: E89 partial, E90.*

**Question.** I3b (373aa4e) added 14 listed lines. The orchestrator classed 3 of them (iii) and 11 (i). The batch came back to me because one fact, the bound that `compose_sets` puts on the totals of its result, is written in two lines (`ChangeDesc::compose_desc` and `ChangeSet::compose` at `change_too_long`), and because the "`mk_set` false" fact of `compose_desc` sits in two lines at two sites.

**What I checked.**
- *Every one of the 14 lines, against the code.* My classing agrees with the orchestrator's: 11 are (i), and 3 are (iii). All three (iii) lines have one cause. The graph matches `ChangeSet::apply`'s closure to the `dyn FnMut` call of the inner `iter_changes` by its argument types, while only `apply` passes that closure.
- *The tool's rule for gates.* A gate must lie on every path from the public function to the site. `compose_sets` returns sections, and then `compose_desc` or `compose` passes them to `create`, which panics. `compose_sets` is not on that path, so no gate on it can discharge the pair. The worker said so, and the graph agrees.
- *The two lines at two sites.* They are one function at two sites. The tool keys a line by its pair, so one line per pair is the form, not a repetition. Nor could the fact be a gate on `compose_sets`, because with `mk_set` true, from `compose`, it does reach both sites.

**Decision.**
1. *The rule fires only where a gate could carry the fact.* It now reads: "when one fact about a fn that lies on every path of the pairs is written in more than one line instead of as that fn's gate". A fact about a value that a fn returns to the line's function cannot be a gate. Examples are `compose_sets`'s bound, and `map_set` keeping the other set's insertions whole, which I3c will need for `of` and `change_by_range`. Such a fact is written once, in the first line that needs it, and every other line names that line, as I3b did. If (g) overturns the first line, the lines that name it fall with it.
2. *A statement carried by a link is found when the linked text changes.* `panics --reach` marks a pair `stated` when the message appears in the function's text or in any text it links. So the new condition I3b wrote in `compose` made `of`, `changes`, `change_by_range` and `update` stated at the D1 site, without anyone reading them. For `update` this hid a path, the `sequential` composition, that no text describes (Q172). `reach.jsonl` now records `by` for each `stated` pair: the texts that quote the message. (g) judges again every pair stated only through a link to a text the round changed. At 373aa4e there are 33 such pairs.
3. *I3c's estimate and cards.* I3b measured 145,090 of 120,000, with own/input 0.34. By its timeline, the input beyond the card was:
   - the plan's (e) item, read whole for its I3 sentence (14,886);
   - I3a's decision (7,886);
   - for Q172, `conf_check`'s source (12,921) and a probe.

   I3c is estimated with 0.34. Its cards quote what the run needs of (e) rather than sending the run to the item.

**Why.**
- *What the rule was for.* It stops a fact from being judged once per caller where the tool could carry it once. Where the tool cannot carry it, the next cheapest form is one line that holds the reason and short lines that point to it. That is what the run did. A rule that sends that batch back costs a consultant run and finds nothing.
- *Why record `by` rather than restrict links in the tool.* The silent error is a callee's new condition that changes what its linkers state. The tool can see which text quotes the message, and it cannot judge the condition. So it records the first and leaves the second to the reading it selects.

**Lost.**
- *A value gate in the tool* (a fn whose returned value cannot meet the site's condition). It needs data flow from a return to a later call, for two facts so far.
- *Moving the call to `create` into `compose_sets`.* That changes the code to suit a tool.
- *Making the graph match closures by where they were created.* It is unsound here: the facet and slot machinery store closures that later run from other paths.
- *Leaving the (g) selection as it was* ("functions whose text the round changed"). It misses each function whose statement changed through a link.

**Confidence.**
- High on the classing and on the rule's scope. Each line was read against its code, and the gate condition is the tool's own.
- High on `by`. It ran on the real tree, and the counts were unchanged.
- Medium on 0.34 as I3c's figure. It rests on two runs, and I3b's overrun had a cause particular to it.

**Reopens.**
- A batch in which the pointing lines grow past a few per fact. A value gate would then pay for itself.
- (g) overturning a line that others point to.
- I3c outside 0.85 to 1.15 of its estimate (E89).

## 2026-12-03 · I3c's merge: a graph edge the code cannot take is counted once

*Decided by the consultant (plan step 5 (e): I3c's merge rule fired, E89; the crate's part in `docs/decisions/ferrum-state.md`, same date, "I3c's merge, Q174 and the `from_json` escape"). Binding text: `docs/parity/ferrum-state/plan.md` step 5 (e) (the merge rule). Ledger: E89 partial, E91.*

**Question.** 8 of I3c's 15 new lines of `panics-unreached.txt` were class (iii), against a bound of 1 in 4. All eight rest on one edge of `tools/mir_graph.py`, a body's naming of a closure. Two constructors, `Facet::from` and `StateField::define`, build closures and return them uncalled, and a line is written for each of the four sites the graph reaches through them.

**Decision.** (iii) lines are counted by the edge they rest on, not by pair. A batch comes back to me when one such edge also lies on the path of an `open` pair that a later batch will judge. The orchestrator finds this by searching the paths of `reach-open.txt` for the edge's two ends. The second trigger, one fact about a fn on every path written in more than one line, is unchanged.

**Why.**
- *What the bound was for.* It was meant to show when the graph's imprecision costs more lines than a change to the tool would. A change pays only for the pairs it would still close. Lines already written and judged right cost (g) a reading whether the tool changes or not.
- *The line count measured composition again, which is the error of the 3-in-4 rule.* One edge kind gave one line per site, because lines are keyed by pair. Searching the paths measures the premise directly. Here no open pair rests on the edge.

**Lost.**
- *Changing the graph so that a closure coerced to `dyn` and stored is not reached from where it is named.* It needs data flow through `Box` and `Arc`, which the MIR reader does not do. It closes nothing still to come. It is unsound for a closure handed to code outside the crate, which only the naming edge reaches.
- *Keeping the line bound and judging each firing by hand.* It would fire on every batch whose public functions are constructors.

**Confidence.** High that the rule measures its premise. For this crate it matters only for I3d, the last batch. It carries to the crates above, whose constructors (`ViewPlugin`, decorations) build closures the same way.

**Reopens.**
- A pair that (g) finds open behind an edge counted once.
- A crate in which one edge kind recurs across batches without lying on an open path, if (g)'s cost for those lines then exceeds a change to the tool.

## 2026-12-04 · I3d's merge: a panic's message is named at its site, and the figure for a run that changes code

*Decided by the consultant (plan step 5 (e): I3d merged at 9e3a97b, 197,364 tokens of 140,000; the crate's part, Q175 and the escapes, in `docs/decisions/ferrum-state.md`, same date). Binding text: `docs/parity/ferrum-state/plan.md` step 5 (e) ((O), the figures of W7 and I3e); `tools/conf_check.py` `panic_reach` and its row in `tools/README.md`, written by the orchestrator. Ledger: E89, E91 partial; E92.*

**Question.** There are three questions. First, Q175 showed that a panic whose message is formatted from a value the site does not name cannot be stated, so `panics --reach` leaves it open. Second, I3d ran at 1.41 times its estimate. Third, a fact about a value, `LINE_SEPARATOR` is static, is named by 11 lines. I3b's "Reopens" said that once pointing lines grow past a few per fact, a value gate pays for itself.

**Decision.**
1. *`panics --reach` fails on a site of G9's list whose message template holds no literal text.* The failure names the site. It is tried at 9e3a97b, where it must name exactly the two sites of Q175. This makes `design.md` §5's form, `panic!("{}", Error::…)` with the variant at the site, a check at the write, in this crate and in the crates above.
2. *The own-work figure is set by the kind of run, not by the batch.* A run that writes doc lines only is estimated at 0.30 (I3a 0.26, I3b 0.34). A run that changes code is estimated at 0.55, M43's refit (I3c 0.53, I3d 0.56). I3d had a code item in two functions and was estimated at 0.40. That accounts for most of its overrun. The rest is input it added beyond the card: 117,511 tokens against about 66,000 of its own work.
3. *No argument gate in `tools/mir_graph.py` for now.* I3b's reopen condition, pointing lines past a few per fact, is met: there are 11. But the premise of that condition was that a tool change closes pairs still to come, and in this crate none remain. For a crate above, the orchestrator counts, before its first panic batch, the open pairs whose path enters the slot machinery through a read of a static facet. If they are more than one batch's handful, a gate on a call of `facet` whose argument is a static facet's reader is written and tried first.

**Why.**
- *Why the check sits at the write.* A text can quote a message only if the site names it. The crates above will wrap fallible variants in functions that panic (D13), and the convenient `panic!("{e}")` would come back each time. Nothing would show it until a batch found its pairs unstatable, which is what happened here, at the end of the crate's last batch.
- *Why the kind of run.* The four I3 runs fall into two clusters, and the clusters split by whether the run changed code, not by module or by size of batch.

**Lost.**
- *Teaching the tool to read `{e}`*, through data flow, observed runs or a template per site. The crate's part gives the reasons: each trusts something that drifts unseen.
- *A figure averaged over all four runs, about 0.42.* It would be wrong by a third for both kinds.

**Confidence.** High on 1: the form is already the design's and every other site's. Medium on the two figures, which rest on two runs each.

**Reopens.**
- W7 or I3e outside 0.85 to 1.15 of its estimate.
- A crate above whose sites must choose their message at run time.

## 2026-12-04 · M45: a check that holds from the hand-off on runs at every merge from then on

*Decided by the consultant (M45, from W66; the crate's part, Q177 and Q178: `docs/decisions/ferrum-state.md`, same date). Binding text: `tools/impl_check.py` (`tree`, and the annotation scan in `code`) with its row in `tools/README.md`; `.claude/agents/implementer.md` and `.claude/agents/test-writer.md` ("Run the check of your step yourself"); `docs/workflow/README.md` §2 ("Tools before agents"). Ledger: E94.*

**Question.** Two checks of `impl_check handoff` failed at conformance step 5 (f). The causes were written one day and seven days before, in step (d) W1b and step (e) I1b and W5. No card of (d) or (e) named those checks. Each card named the checks of its own outcome. The plan ran `handoff` only at (f). Nothing in the method says which checks of the hand-off a later step re-runs.

**Decision.**
1. *`impl_check <crate> tree`.* It is the part of `handoff` that reads the tree: the annotation scan, the ported cases and their literals, the `// covers:` ids, no `todo!()`, no allow, and `cargo fmt --check`. It does not build or run the tests or the replay. At 8d02908 it ran in 2 s with the rustdoc JSON built.
2. *Who runs it.* After a crate's hand-off, every implementer and test-writer run runs it before it reports. This is in their definitions, not in each card, because the cards of (d) and (e) are where it was missed. The orchestrator runs it before each merge that changes `crates/<crate>/`. `handoff` stays a gate of (f), as the whole of what held at the hand-off.
3. *`code` also runs the annotation scan.* The mapping lines hold from the skeleton on, and before this only `skeleton` and `handoff` checked them. So during implementation a unit's broken mapping line also waited for the hand-off.
4. *The general rule* (`docs/workflow/README.md` §2): a check that holds at every commit from some step on runs at every worker run and merge from that step on, not only at the gates.

**Why.**
- *Where the defect was cheapest to fix.* W5's worker had the card text that caused its line, and I1b's had Q166 open. Each could have fixed or raised it in its own context. The gate found it a week later, and it cost two questions and a consultant run.
- *Why a subcommand and not "run `handoff`".* `handoff` takes 308 s and fails in the middle of a round for reasons that are not the worker's: a test written before its code fails `cargo test`. The tree checks do not depend on the round's order. They hold or they do not.
- *Why in the definitions.* A card names the checks of its own outcome. It was exactly the card's selection that missed these. A definition holds for every card.

**Lost.**
- *Naming the checks in each card.* That is the selection that failed.
- *Running the whole `handoff` at each merge.* It costs five minutes, and it fails on known, intended states during a round, so its failures would have to be read every time.
- *Leaving it to the gates and fixing there.* That makes each defect cost a round trip through questions.

**Confidence.** High. The rule is cheap and deterministic. Its premise, that these checks hold at every commit after the hand-off, is what the hand-off itself asserts.

**Reopens.**
- A tree check that a round must break on purpose in the middle. Then the card names the failing set, as Q155 and Q156 decided for fixtures.
- A gate finding a failure that `tree` would have shown at an earlier merge.

## 2026-12-04 · M46: a rule reaches a running session through what runs then, and the progress file holds what remains

*Decided by the consultant (M46, raised by the orchestrator on the maintainer's instruction of 2026-12-04: "a rewrite does not solve it for good"). Binding text: `tools/check_refs.py` (`PROGRESS` content checks, `RECORD`, `MEMORY`) and its row in `tools/README.md`; `.claude/hooks/session_refresh.py` and `.claude/settings.json` (`SessionStart`, matcher `compact`); `.claude/skills/ferrum-run/SKILL.md` items 1, 4 and 6; `docs/workflow/README.md` §5 "Context", "State", "Record as it happens", §8; `.claude/agents/consultant.md` (the report); `docs/progress/ferrum-state.md`, rewritten. My memory, split into topic files. Ledger: E69 refuted; three `living-file-drift` escapes; E95.*

**Question.** The progress file of `ferrum-state` drifted again after M34 to M38 had fixed its fields, set a size limit and written the rule "the finished item leaves it" into the orchestrator's skill. The maintainer asked for a fix that holds in later sessions, for the orchestrator, for me and for any other part with the same drift.

**What I checked.** Every version of `docs/progress/ferrum-state.md` since 2026-11-27, with a prototype of the checks below run on each. The transcript of the orchestrator session that wrote them (2026-11-26 to 2026-12-04): its compaction boundaries and what Claude Code re-attached after each. `mirrors/claude-code-docs/en/skills.md` "Skill content lifecycle" and `hooks.md` (`SessionStart`, `PreCompact`, `PostCompact`, `FileChanged`, the output caps). A hook tried through a real `/compact` in a `-p` session. Then the other living files: `docs/parity/ferrum-state/plan.md` step 5, the four cards and how workers read them (their transcripts), `.claude/skills/ferrum-run/notes.md`, both questions files, `docs/parity/ferrum-state/conformance/README.md` against its directory and its git history, the ledger report, and the three agent memories.

**Why the rule lost, again.**
1. *The rule never reached the session that wrote the file.* A skill's text enters a session once, rendered when the session invokes it, and Claude Code never reads the file again. At each compaction it re-attaches that same rendering. The orchestrator session invoked `/ferrum-run` before M34 was committed (2026-11-27 11:39). All twelve of its re-attachments, the last on 2026-12-04, hold item 6 as "update `docs/progress/<crate>.md` (… current state only)", and they also hold the progress file as it stood then. The compaction summary's shorter rule, which M46 noticed, copies that stale text. It did not lose anything itself.
2. *The session obeyed exactly what ran.* `check_refs` is run fresh at every write, so the session did get M34's fields and size limit. It kept the fields, and when the file reached 7,859 bytes it cut it to 3,286 (ae67c50). Then it grew again. Text in force but not in context bound nothing. A tool bound at once.
3. *The checks measured form, not content.* M34 itself expected this: fields and size "stop growth and wrong fields, not a stale sentence inside a right field". The prototype shows how the content drifted. Every version holds words that report finished work. The commits named in **Now** go from 4 to 25, one per commit: the file was a log of merges. My own rewrite of 2026-11-27 already listed finished runs in **Stage** and **Now**, so the form I left invited the log.

**Decision.**
1. *The progress file holds what runs and what remains, never what finished.* A to-do list that goes stale fails visibly: someone tries a step and finds it done. A log of what finished grows silently. `check_refs` now fails, in an open progress file, on:
   - a word that reports finished work (`done`, `merged`, `decided`, `confirmed`, `settled`, …) in **Stage**, **Now** or **Next**;
   - a token count in any field;
   - more than three commits named in **Stage**, **Now** and **Next**;
   - a **Stage** that names no `step <id>`;
   - when **Stage** names `step <n> (<x>)`, a sub-step before `(<x>)` named in **Now**, **Next** or **Read before acting**;
   - a file above 6,000 bytes (was 8,000).

   Each finding says where the fact goes instead. That makes the check carry the rule at the moment of the write, whatever text the session holds. The orchestrator writes **Stage**, **Now** and **Next** again whole at each write rather than inserting a sentence (skill item 6).
2. *After a compaction, a hook prints the current rules and state.* `.claude/hooks/session_refresh.py`, registered on `SessionStart` with matcher `compact`, prints two parts in an orchestrator session, each under the 10,000-character cap. The first is the skill's "How you work" as the file holds it now, with the commits since the session's invocation that changed the method it acts on. The second is the progress files and the orchestrator's notes. It says that where the re-attached copy differs, this text holds. Any other session gets nothing.
3. *Between compactions, the consultant's report names what changed.* My report lists each change to text the orchestrator holds unchanged (its skill and notes, the workflow, the stage briefs), and skill item 4 tells the orchestrator to Read the changed part before its next step.
4. *The same drift elsewhere, checked where data show it:*
   - `conformance/README.md` (`RECORD`): every file of the directory is named by a row; a row names `at <commit>`, the commit its command ran at; an output written again after its row fails. At 297d704 this gives 47 findings. Twenty-one outputs have no row, including the whole of `g5/` but one file, `g5-trial/`, the coverage files, `control-all.txt`, `costs.jsonl` and `sample.jsonl`. `handoff.txt` and the five `hazards-*.md` were written after their rows, and the header claims one recorded commit for all. This is the record step 5 (i) cites (`conformance.md` §1 "Record", E71), so it goes now, while the commands are known.
   - my memory index (`MEMORY`, above 10,000 bytes). It had grown from 10,051 to 17,404 bytes in a week, with 42 of 69 lines over 200 characters and one class repeated four times in one line. Its precedents moved verbatim to `precedents-method.md` and `precedents-design.md`, and the index points to the file of each class.

**What I found holds, and why it stays as it is.**
- *The cards* append a section per run. Every worker transcript I read opens only its own section by line range (`sed -n`, `Read` with `offset`), so the old sections are the record of what each run was told, and the escape analysis cites them.
- *The plan's step paragraphs* are the binding procedure. Their parentheticals of what happened are the reasons for it, and the finished sub-steps are a record (M38).
- *The questions files* hold only open questions, and `COUNTER` checks them.
- *`notes.md`* has one line per practice, none superseded.
- *The ledger report* is generated, so it cannot be stale. Its growth is one line per step.
- *The memories of `cm6-researcher` and `rust-researcher`* hold dated facts at a pinned mirror and stay under the limit.

**Lost.**
- *Rewriting the file and repeating the rule.* That was the 2026-11-13 decision and M34. Twice the text was right and did not reach the writer.
- *A `PreCompact` hook that instructs the summary.* It shapes a paraphrase. The `SessionStart` hook delivers the text itself.
- *Removing `disable-model-invocation` so that the orchestrator re-invokes `/ferrum-run` after a compaction.* It relies on the model acting right after a compaction, the very step that failed, and it re-renders about 40,000 characters each time.
- *A `FileChanged` hook on the skill for changes between compactions.* Its output does not reach the model (`hooks.md`, plain stdout reaches it on four events, not this one).
- *A line-age check through `git blame`.* It needs one fact per line and catches nothing the commit count and the sub-step check do not.
- *A check on every agent's memory lines.* The researchers' indexes are dated facts by design, and the size limit catches growth there too.

**Confidence.** High on the cause: the transcript shows it at each compaction. High that the checks fire on the drift seen: each version of the file fails, and the rewrite passes. Medium on false positives of the word check in **Next**: a condition written as "after X is decided" fails, and must be written "after X". E95 counts any finding the orchestrator judges false.

**Reopens.**
- A finding of the progress checks that the orchestrator raises as false.
- An orchestrator compaction whose transcript lacks the hook's two parts.
- The file above 4,000 bytes at a commit, or a `living-file-drift` escape in any of the three files (E95).

## 2026-12-04 · From Q182 and Q183: a step over its figure, and a change to the replayer after its reading

*Decided by the consultant (from Q182 and Q183 of `ferrum-state`; the crate's part, with the reasoning: `docs/decisions/ferrum-state.md`, "Q182 and Q183"). Binding text: `docs/workflow/README.md` §5 "Budgets"; `docs/workflow/conformance.md` G2. Ledger: E98, E99.*

**Decision.**
1. *A step whose cards add up to more than 1.5 times its figure comes to me before its first card.* The rule already covered one card over the plan's figure: the card takes its estimate. It said nothing about a whole step over its figure. Such a step would otherwise run as cut and trip the stop-loss run after run. 1.5 is the stop-loss ratio, so the question comes up at the point where a stop would have raised it anyway, only earlier, before any tokens are spent.
2. *A listed change to the replayer made after its reading is read before the verdict.* The reading is scoped by data: the `left_out` delta between a replay before the change and one after it lists every comparison the change stops making. The exhaustive control run alters only what is still compared, so it cannot show what a change stopped comparing.

**Lost.** Raising the plan's figures by a margin instead (it does not fix a figure guessed before the input existed). A reading of every replayer change whole without the delta (it reads the right code, but it cannot list the exclusions a change makes on data it never sees).

**Confidence.** High. **Reopens.** A step that comes back under rule 1 although its plan figure was computed from listed input (then the figures, not the timing, are wrong).

## 2026-12-05 · M47 and M48: a run of (g) stopped at its line, and a finding a check now closes

*Decided by the consultant (M47 and M48, raised by the orchestrator on 2026-12-04, at the review after the pilot P1 of `ferrum-state`'s step 5 (g)). Binding text: `docs/parity/ferrum-state/plan.md` "Conformance" step 5, "The runs of (g)" ("After the pilot"), (h) and (i); `cards/verifier.md` "Step 5 (g)" (verdicts by kind); `tools/conf_check.py` `ROUND_VERDICTS`. Ledger: E100, E101, E103.*

**M47. What I measured.** I read the transcripts of C2, C3, C4 and P1 (`ledger.py usage --breakdown`, `--timeline`).
- *C2's 45,452 tokens at request 6 are the fixed part, not a diff of every unit.* They are the base (9,932), the card (4,341), `lib.rs` with the rows (9,951), the standing lines (16,018) and request 6 itself (5,210). Request 6 was `git diff --stat` of `src/` plus the diff of `change.rs` and `selection.rs` only.
- *What made C2 cost 7,500 a line.* Its 13 sentinel lines are D17's bounds, and C2 rebuilt each one's evidence by a probe crate run at the bound (requests 31 to 39). It also spent about 10,000 reading `tools/conf_check.py` to learn what `moved`, `again` and the verdicts of a kind mean (requests 13 to 15 and 40 to 44).
- *C3 read the same tool code* (requests 20 to 27, 46 and 59).
- *The fixed 50,000 holds.* With it, C3's per-line part came in at 1.26 of the figures and C4's at 1.27.

**M47. Decision.**
1. *C2's six rows go to a fresh run `C2r`* of the same kind and module, starting from the four mutants' outputs C2 left. Its estimate is about 76,000. A stopped run of (g) always ends so (`docs/workflow/README.md` §5 "Stop-loss" already says it; the plan now applies it).
2. *A C run is estimated at 50,000 plus 1.27 times the per-line figures.* So C1 is about 163,000 and stays whole. P2 to P4 keep their figures. T1 and T4 keep theirs unless T2 ends outside 0.85 to 1.15, and T3 ended at 0.98.
3. *The addition "read the diff one file at a time" is dropped from later assignments.* It answered a cause the transcript does not show.
4. *The tool code the runs read is now in the card.* The card lists the verdicts of each kind, with M48's.

**M48. What I found beyond the question.** `round` sorts as `closed`, and does not list, every finding line that (f)'s run closes: 56 lines at the run of 2026-12-05 (C1 21, C2 11, C3 13, C4 11). Nothing rewrites them, so they keep `FINDING`. `items` counts every `FINDING` line as open. At (i), then, every item tied to one of them would derive `NONCONFORMANT`. C3's four lines are the visible part of this.

**M48. Decision.**
1. *A new verdict, `CLOSED`,* for `mutant`, `branch` and `line`: a finding that a check of the round now closes, with the check named in its evidence. `items` and `round` already treat any verdict outside the finding set as closed. That is tried: `round-check C3` passes with the widened set.
2. *`conf_check round --close`* (the orchestrator writes it, and tries it before relying on it) rewrites in place each line `round` sorts `closed`:
   - verdict `CLOSED`;
   - evidence naming the run's outcome (the caught mutant's log, the coverage file);
   - `round` `f`;
   - the current id and `at`.

   It runs once every run of (g) has merged, because it rewrites the files the runs write. Data decide these lines, so (h) does not draw them (M30).
3. *A run writes `CLOSED` on a line it judges so.* For a mutant that no run generates any more (C3's `src/rangeset.rs:1642`), `repro` holds the old mutant's emulation. `round` (the orchestrator adds the check) fails on a `CLOSED` mutant line that names a mutant the run did not catch, and on a mutant line whose id no run generates and whose `repro` is empty. C3's line 335 becomes `CLOSED` with its emulation. Lines 314, 315 and 339 are closed by data, and `--close` writes them.

**My own escape, and the guard it asks for.** To count the closed lines I ran `conf_check round` while T2, P3 and R were running. It rewrites every run's rows file, so T2's, P3's, T3's, C2's, C3's, C4's and P1's changed under them:
- *What changed.* T2 got 33 rows instead of 30, and P3's site `src/facet.rs:1228` got a different standing verdict.
- *What I restored.* Each of those files, from the copy each worker printed in its transcript, compared after the restore. R's 88 rows were unchanged, compared against its transcript.
- *What I could not restore.* C1, P2, P4, T1 and T4 have no earlier copy. They are now `round`'s output at be935e2, and T4 went from 36 to 30 rows.

So `round` writes a rows file only for the runs named in `--write <run>[,<run>]`, and only prints otherwise (the orchestrator adds this before the next card). A lister whose output is the input of running workers must not overwrite it by default.

**Lost.**
- *For M47:* adding C2's rows to C1 or P2. It saves one fixed part, but mixes kinds, puts a second writer on `-change`, and takes P2 above 185,000. Scaling every figure by C2's 1.52 would give the D17 probes of one run to all runs.
- *For M48:* writing `FINDING` with closed evidence. `items` reads the verdict, not the prose. Re-reading the 56 lines in (g) would be a reading of what data already decide. And `items` could consult the mutation run itself, but that is a second source of the same fact, one the files would contradict.

**Confidence.** High on the cause of C2's overrun, from the transcript. Medium on 1.27, fitted on two runs that agree. High on M48. **Reopens.** C1 or C2r outside 0.85 to 1.15 (E100). An item that (i) derives `NONCONFORMANT` through a line that (f)'s run closed (E101). A running worker's rows file changed by a lister (E103).

## 2026-12-05 · M49: a run of (g) writes each line as it judges it, through a tool

*Decided by the consultant (M49, raised by the orchestrator on 2026-12-05, with C2r's run added). Binding text: `docs/parity/ferrum-state/plan.md` "Conformance" step 5 (g), "The runs of (g)". The orchestrator writes `conf_check line`, its row in `tools/README.md`, and the card's sentence once the tool is tried. Ledger: E105.*

**What I found.** The card already asks for it: "Judge one row or one function's rows at a time, append or replace its line" (`cards/verifier.md` "Step 5 (g)", "Budget"). Of the four runs whose writing I know, none wrote each line as it judged it:
- C3 wrote its 43 lines at request 65 of 68.
- P3, cut by the usage limit, had written none, and judged its rows again after the reset.
- C2 had written 14 of 20 at its stop line.
- C2r wrote none before the usage limit and resumed from its probe outputs.

Writing a line by hand is costly: a replace at `ref` in a shared JSONL file, keys and verdicts that only `round-check` validates, at the end. So a worker saves it for one script at the end. The card's sentence is text that a running session weighs against that cost, and it loses. What it costs: every row judged and not written is judged again by the fresh run, whenever a run is stopped or cut, which has happened to three runs of (g) so far (C2, P3, C2r).

**Decision.**
1. *A tool makes the write one checked call.* `conf_check <crate> line <run>` reads lines on stdin and checks each as `round-check` checks a line: its keys, a verdict of its kind, `round` the run, `at`, a row of the run. It writes the line at its row's `ref`, or appends it to its unit's file, under a lock on the file. It prints how many of the run's rows have their line. A line that fails is refused at the write, where its author still holds the reason, not at the end.
2. *It is tried before a card names it.* Two processes writing interleaved lines to copies of the files must give the files written one after the other. C3's lines, written through the tool into copies of the files as they were before C3's merge (7765fd0), must give the files after it.
3. *Every run started after that writes only through it.* That means any fresh run of a stopped run's rows, and (g′)'s verifier. T1, which started before this decision, keeps its card.
4. *One writer per file lapses between runs that all write it only through the tool.* A replace is one for one and an append goes at the end, so under the lock neither moves another run's `ref`. Later runs can then start beside a run that writes one of their files, instead of waiting for it.

**Why a tool and not a sharper sentence.** A rule that must bind a running session is a check at the write, not more text (M46). The tool also makes the right way the cheap one, and the orchestrator can see a run's progress in the files while it runs.

**Lost.**
- *A hook that refuses direct writes to `raw/conformance-*.jsonl`.* It would have to recognise every shell form of a write. The tool alone takes away the reason to batch. If a run still batches through it, the hook is the next step (E105).
- *A partial write at fixed fractions of the budget.* It still loses up to a fraction of the rows, and leaves the validation at the end.
- *Writing to a per-run scratch file merged at the end.* That is safe against a cut too, but it adds a merge step, and the lines do not reach the files the checks read until it runs.

**Confidence.** High on the cause: the card's sentence was there, and the runs did otherwise. Medium that the tool alone changes the behaviour, which E105 measures. **Reopens.** A run that writes through the tool but still in one batch at its end, or a lock or a `ref` error in the tool's trial.

## 2026-12-05 · M50: what (g′) costs, and what closes (g)'s open lines

*Decided by the consultant (M50, raised by the orchestrator on 2026-12-05). Binding text: `docs/parity/ferrum-state/plan.md` "Conformance" step 5 (g′), items 1 to 4 and "Its figure", and (i); `docs/workflow/implementation.md` §2 item 5. The crate's part (the clock before the epoch, the facet window): `docs/decisions/ferrum-state.md`, "From M50". Ledger: E106, E107.*

**The question.** The plan gave (g′) about 350,000 in four runs. The orchestrator recounted it from the 72 lines open after (g) at about 555,000 in five runs, above the 1.5 times that sends cards to me first.

**What I found.** I read the evidence of every open line, not a summary of it.
- *The figure was a guess.* I wrote 350,000 before (g) had produced its findings. My own precedent says such a figure is wrong, not the scope, once the input is listed (Q182 and Q183).
- *The recount priced the verifier low.* It kept 120,000 for one verifier, though (g)'s runs cost 3,000 to 7,500 tokens a line judged. (g′) changes about 30 tests, 13 panic sites and 3 functions' reach pairs, the race and the replayer.
- *Of the 29 `WEAKER` lines, 18 need no new assertion.* Their evidence says what the test leaves out, and names the compared fixtures or the other test that asserts it whole. The test is right; its `// covers:` line names a behavior it asserts in one case only.
- *That came from the cards.* Several cards of (d) prescribed `// covers:` with the whole behavior beside the decision of a single case, for example `state.ChangeSet.compose.B3, D1` for Q173's D1 cases. The test-writer's definition already asks for a check that "asserts its whole observable result". The card overrode it.
- *The other 11 `WEAKER` lines fall on the same inputs as open mutant lines.* So one assertion closes both: `check_stored`'s three mutants with `:364` to `:366`, the two iterative drops with `:363`, `totals`' mutant with `:288`.
- *25 lines are decided by data.* The mutant, branch and line findings close once a new check catches the mutant or covers the line. A mutation and coverage run decides that, as M48 already does for (f).

**Decision.**
1. *The recount stands, corrected upward to about 800,000.* That is two test-writer runs of about 140,000 by unit group, the implementer at about 170,000 whole, and verifier runs priced by `round`, expected about 350,000 in three. Every part is work some open line needs.
2. *A `WEAKER` test whose left-out part another check asserts whole is closed by narrowing its `// covers:` line,* with no new assertion. The card lists the ids to drop for each test, from its line's evidence.
3. *The rule that made them is written where the cards are written from.* `implementation.md` §2 item 5 now says that a behavior id goes on a `// covers:` line only where the test asserts that behavior whole. A test of one case names the decision of that case. A card follows the same rule.
4. *Gate 3 decides what data decide.* It mutates every function an open mutant line names, not only the changed ones, and `checked_text_length`'s with the ignored tests run. Then `round` and `--close` write `CLOSED` on what the run catches or covers.
5. *The verifier is `round`'s cut by kind of what remains (T, C, P)*, as (g) was, each run at `round`'s estimate, writing through `conf_check line`. A single verifier of 120,000 cannot hold it.

**Why the method, and not a smaller scope.** Every open line is a missing check, a text wider or narrower than its panic, or a defect. (i) derives `NONCONFORMANT` for an item with any of them, and the maintainer wants what is found wrong fixed, not carried. Thinner evidence is never the saving. The savings here are real ones:
- 18 tests narrowed instead of extended;
- 11 assertions that each close two lines;
- 25 lines a tool closes instead of an agent.

**Lost.**
- *Adding assertions to all 29 `WEAKER` tests.* It would duplicate what fixtures already compare against cm6, and cost a reading of each test file whole.
- *Keeping one verifier and raising its budget.* It would mix three kinds of reading in one context, the pattern M25 and Q182 split.
- *Leaving the low findings to the verdict's residual list.* That is the debt the maintainer's intent rules out. It would also make `items` derive about 70 items `NONCONFORMANT`.

**Confidence.** High that the scope is right and the figure was the error. Medium on 800,000: the test-writer's figure is the orchestrator's deduction from M43's ratio, and the verifier's comes from (g)'s rates on a mix of lines (g) did not have. **Reopens.** A test-writer run outside 0.85 to 1.15 of 140,000. Fewer than 20 of the 25 mutant, branch and line findings closed by `--close` (E106). A new `WEAKER` from a `// covers:` line (E107).

**Settled with it.**
- *E98, refuted in part.* P1 came in at 1.00. But T1 was 1.28, C3 1.19, C4 1.18 and C2 stopped at its line. (g) totalled about 2.42 million, against the 1.8 to 2.4 expected.
- *E100, in part.* C1 came in at 0.96; C2r at 1.41, under its stop line.
- *E102, the recount clause refuted.* Its other clauses wait for (i).

## 2026-12-05 · M51: a run stopped at its line with its card's work written

*Decided by the consultant (M51, raised by the orchestrator on 2026-12-05). Binding text: `docs/workflow/README.md` §5 "Stop-loss"; `.claude/skills/ferrum-run/notes.md`, the two entries of 2026-12-05; `docs/parity/ferrum-state/plan.md` "Conformance" step 5 (g′), "Its figure"; `tools/impl_check.py` and `tools/conf_check.py`, where they read a `// covers:` line. Ledger: E106 (result), E108, E109.*

**The question.** Run W9b of step 5 (g′) reached its stop line at 224,340 tokens, against 140,000 priced (1.60). It had written items 1 to 5 of its card, all compiling, and committed nothing. Three things were left: tracing the one left-out entry its replayer change added (`rangeset:F5020`, a second `char` `maxPoint` of 16), the entry for `implementation.md` "Changes to checks after their code", and the commit. The card's commit paths left out `fixtures/no-counterpart.jsonl`, which the change needs. The orchestrator wrote that entry by its notes.

**What I found.**
- *The output holds.* I read the diff against the card's five items:
  - item 1: rule 11's scope for a chunk of a map-built set, and three literal tests against `gprime.out`;
  - item 2: Q185's `Err` test;
  - items 3 and 4: the assertions and checks the card names, line by line;
  - item 5: the five `// covers:` lines narrowed to the ids the card keeps.
  On the tree with I4's commit, the orchestrator's runs pass `written_state` 52/52, `written_rangeset` 21/21 and `replay` 94/94, and `conf_check tests`.
- *F5020's entry is what rule 11 gives.* I replayed the case with `FERRUM_REPLAY_TRACE=rangeset:F5020`. Both new `char`s are on layer 0 of the mapped set: its layer `maxPoint` (already `char` before the change) and its one chunk. Under Q186 a mapped chunk's first scope is the chunk with the layers below it. With one chunk in the layer, that is the layer's own scope. In it, the point of 16 bytes (`[21, 35]`, 14 units) is not the longest in cm6's unit among the points of at most 16 bytes: `[30, 45]` of layers 1 and 5 has 15 bytes and 15 units. So the one-answer condition fails for the chunk as it already failed for the layer. The entry's class (rangeset, `char`, `set.dump`, `maxPoint`) is in the approved file.
- *`impl_check tree` failed after W9a's commit, on three comments.* Its `// covers:` check read the ids `` ` ``, `line` and `(M50).` from three of W9b's comments that say "no `// covers:` line (M50)". All three tools that read the marker matched it anywhere in a line. Every real marker in the crate opens its comment line.
- *Where the tokens went.* By the transcript's timeline, the run's context was at 107,000 at request 20, before its first edit. The 140,000 had no room for that. It came from:
  - the card's shared section;
  - the open lines;
  - the replayer's rule 11 and its callers;
  - S57's case.
  The replays before and after on three directories added more, with a worktree of the old replayer built for the "before". W9a ended at 1.41 and I4 at 1.33. The figure M50 took from M43's ratio was low for every producing run of (g′), not for W9b alone.

**Decision.**
1. *W9b's output is committed as it stands, with no fresh run.* The orchestrator writes its entry for "Changes to checks after their code" from W9b's report and the trace above. It commits that entry with W9b's files, `gprime.ts` and `gprime.out`, and F5020's entry in one commit, by explicit paths. Item 3's gates run the mutants its items name. Item 4's verifier reads its checks and the left-out delta again, as G2 asks.
2. *A stopped run whose checks pass and whose items are all written is committed by the orchestrator.* This holds when a reading by another context in the same step reads every check the run changed before any code or verdict rests on them. The method question then asks only about the figure. The consultant's reading before the commit stays for any other case: an item not written, a failing check, or output that code is built on next. The rule is in `README.md` §5 "Stop-loss".
3. *A replayer change that moves the committed `left_out`* comes with the trace of each entry it adds, and the orchestrator writes the entries in the change's commit when their class is held. A card that asks for counts before and after a change of checks comes with the "before" reports, which the orchestrator runs. Both rules are in the orchestrator's notes.
4. *A `// covers:` marker opens its comment line.* `impl_check` and `conf_check` now read it only there, so that a comment that mentions the marker names nothing. Tried: `tree` passes 84 of 84 on W9b's edits, where it failed on 84 of 87, and an id at the start of a line is still read and checked.

**Why.** The stop line is there so that no run keeps going past its budget. It is not there to throw away sound work or to read it twice. W9b's work is read again by an independent verifier before (i) rests on it. My reading before the commit is worth its cost only where nothing after it would catch a defect before code is built on it. The cost of the redundancy is real: this question cost a consultant run for what was a commit and one trace.

**Lost.**
- *A fresh test-writer run for the remainder.* It would read the card and the replayer again, about 100,000 tokens of context, for one entry of text and one trace.
- *Rewording the three comments instead of anchoring the marker.* That removes the case but not the trap. M50's narrowing writes such comments by design.
- *Letting the test-writer write `no-counterpart.jsonl`.* The approved file of what is left out stays outside the hands of the one who changes the comparison.

**Confidence.** High that the output holds and that F5020's entry follows from rule 11. Medium that skipping my reading before such a commit loses nothing, which E108 measures. **Reopens.** A defect that item 4 finds in W9b's or W9a's checks that the card's checks could not show and that changes a verdict.

**Settled with it.** E106, its first clause refuted: W9a 1.41, W9b at least 1.60 (stopped), I4 1.33, against 0.85 to 1.15. Its clauses on `--close` and the verifiers wait for item 4.

## 2026-12-08 · M52: a behavior left unnamed is seen only at the gates, and `handoff` fails on tests the plan asks to ignore

*Decided by the consultant (M52, raised by the orchestrator on 2026-12-08; learning W70). Binding text: `tools/impl_check.py` (`tree`, `handoff`) and its row in `tools/README.md`; `.claude/agents/test-writer.md` and `implementer.md`, the check after the hand-off; `docs/workflow/implementation.md` §2 item 5. The crate's part: `docs/decisions/ferrum-state.md`, "Q188". Ledger: E110, E111.*

**The question.** Two failures of `handoff` at step 5 (g′) item 3 of `ferrum-state`:
- *A dropped id seen late.* Four behaviors were left with no check by `// covers:` ids that W9a and W9b dropped (Q188). The runs checked `cargo test` and `conf_check tests`, and the orchestrator ran `impl_check tree` at each merge (M45). None of them counts the behaviors no check names, so the drop showed only at the gates, after both runs had ended.
- *Ignored tests.* `handoff` failed on the three `#[ignore]`d tests that the plan asks for. Each needs about 7 GB and is named for it. Its rule counted an ignored test as a failure, from before any plan asked for one.

**What I found.**
- *The count needs no replay after the hand-off.* `handoff` holds `fixtures/no-counterpart.jsonl` equal to what the replay leaves out. A fixture the file does not list is compared whole, since the hand-off allows no mismatch and nothing pending. So the replay's results can be read from the committed file. I made `tree` count that way and tried it on real trees:
  - at d2e80a1, before W9a, it finds no behavior unnamed, with the counts of (f)'s `handoff` (968 behaviors, 734 whole, 152 in part, 66 `// covers:`);
  - at dbbf1b0, W9a's commit, it finds the three behaviors W9a left unnamed;
  - at bc13751 it finds the gate's four, with the gate's counts.
  It takes 6 s.
- *The test-writer and the implementer already run `tree`* after the hand-off, by their definitions. With the count in `tree`, the run that drops an id sees what it leaves unnamed before it commits, and the orchestrator sees it again at the merge.
- *The ignored tests can run at the gate.* `cargo test --workspace --release --tests -- --ignored --test-threads=1` runs all three, one at a time, at about 6.4 GiB each. Here it took 209 s with the release build, while a `cargo mutants` ran; the machine has 15 GB. libtest prints the reason of an ignore after `ignored, `.

**Decision.**
1. *`tree` counts the behaviors no check names* as `handoff` does, from the committed left-out file, and lists the accepted ones by count only. The agent definitions say so.
2. *`handoff` runs the ignored tests.* An ignored test must give its reason (`#[ignore = "…"]`): one without a reason fails. Every ignored test then runs in a release build, one at a time. One that does not pass fails the gate.
3. *The rule that made the drop is fixed at its source:* `implementation.md` §2 item 5 (Q188).

**Why.**
- *The fault was the card's, and the tool is what shows it.* The orchestrator wrote the card from evidence that was wrong in one place, about the three readers, and that named a check outside the suite in another, about B10. A worker cannot see that from the card. A count that data decide can, at the step that drops the id.
- *Why the gate runs the ignored tests.* An ignored test that no gate runs is a check that does not run: a later change to `checked_text_length` would pass every gate. The reason for ignoring them is memory and time in the debug suite, not that they cannot run. The gate is the place to pay that once. The mutation of item 3 already runs them, but only on the functions it mutates.

**Lost.**
- *Running `handoff` at each test-writer run.* It takes 343 s and builds and replays everything, to compute what the committed file already gives.
- *Accepting ignored tests by name pattern.* A name is not evidence that the test passes.
- *Keeping the tests un-ignored.* Three tests of 6.4 GiB in the parallel debug suite would need about 20 GB, at every `cargo test` of every worker.

**Confidence.** High on `tree`'s count: it reproduced the gate's at three commits. High on the ignored run here. Medium on how it carries to a smaller machine: 6.4 GiB at the gate is a real requirement, and a gate run where the memory is not there fails openly rather than silently. **Reopens.** A `tree` count that disagrees with the next `handoff` (E110). A machine that runs the gates and cannot hold 7 GB.

## 2026-12-08 · M53: a closed mutant finding rests on a run of the round's last checks

*Decided by the consultant (M53, raised by the orchestrator on 2026-12-08, at step 5 (g′) item 3 of `ferrum-state`). Binding text: `tools/conf_check.py` (`mutants --closed-mutants`, `round`'s checks on `CLOSED` lines) and its row in `tools/README.md`; `docs/parity/ferrum-state/plan.md` step 5 (g′) item 3. Ledger: E113.*

**The question.** `round` over (g′)'s gate outputs failed on three `CLOSED` mutant lines: `conformance-rangeset.jsonl:314` and `:315` (`RangeSet::compare`) and `conformance-text.jsonl:26` (`Text::replace_inner`). (f)'s run had caught their mutants at e39d410. (g′)'s run mutates only the functions changed since e39d410 and those an open line names, so it does not generate them. Neither M48 nor the plan said which runs `round` is given after (f).

**What I found.**
- *The three are not the whole case.* I classified all 45 `CLOSED` mutant lines against (g′)'s three runs and `cargo mutants --list` at 1213865:
  - 18 are generated and caught by (g′)'s runs;
  - one, `conformance-rangeset.jsonl:335`, names a mutant that no longer exists, and its `repro` holds the emulation, as M48 meant;
  - 26 name mutants that `cargo mutants` still generates and no run of (g′) generated.
  The check passed 23 of those 26 only because each kept the `repro` of its old `FINDING`, the reproduction of the survivor. That is not evidence that anything now catches the mutant. The check's stand-in for "no run can generate it any more" was "no run given generates it". That was exact only while the run given mutated the whole of the round's code, as (f)'s did.
- *The checks those 26 were caught by have changed since (f).* W9a and W9b narrowed `// covers:` lines and changed the replayer (Q186, which stops comparing some values in cm6's unit). W9c and W9d moved cases between tests. None was meant to weaken a check. But (i) reads a `CLOSED` line as a closed finding, and a test change that let one of these mutants live again would pass every gate silently.
- *Running them again costs minutes, not tokens.* The 26 are one config of exact names. At the pass's pace, about 9 s a mutant with `-j 2`, that is the baseline and about 4 minutes.
- *Every `CLOSED` branch line is reached by (g′)'s coverage.* There are 14 such lines, and no `CLOSED` line of kind `line`. Coverage is of the whole crate at every round, so this check costs nothing. Until now nothing checked it.

**Decision.**
1. *What a `CLOSED` mutant line rests on.* It rests on a run given to `round` that generates and catches its mutant on the round's last checks. A `repro` stands in only when `cargo mutants --list` no longer gives that mutant at the line's current place. `round` now checks exactly that, with the list, which takes 2 s. It also fails on a `CLOSED` branch or line whose unchanged line the coverage lists as missed.
2. *How a later mutation run of a round covers them.* `conf_check mutants --closed-mutants` adds the mutant of every `CLOSED` mutant line to the pick, by its exact name. It fails on a `CLOSED` line whose mutant no longer exists and that has no `repro`. A mutation run of a round after its first adds the flag, so the next crate meets none of this.
3. *For this round.* The 26 run as the pass ran, into `gprime/mutation-closed`. The orchestrator gives that directory to `round` as a first pass, then runs `--close gprime`. A mutant of the 26 that the run leaves alive is reopened by data: its line goes back to `FINDING`, its evidence naming the outcome, and item 4's C run reads it (plan step 5 (g′) item 3, "M53").

I wrote the tool changes and tried them at 1213865:
- `round` on (g′)'s three directories fails on exactly the 26 lines, including the three of M53, and passes `:335` on its emulation.
- The 14 `CLOSED` branch lines pass on (g′)'s coverage.
- `mutants - --changed e39d410 --open-mutants --closed-mutants` gives (g′)'s pick plus 30 names: the 26, and four `delete field` mutants that (g′)'s control run already generated.
- `.scratch/conformance/ferrum-state/gprime/mutants-closed.toml` holds the 26. It is the pick less every name in the outcomes of (g′)'s three runs.

**Why.** M48's check exists so that (i) never counts as closed a finding that no check closes. A closed finding is a claim about the checks at the verdict, not at the run that first closed it. When the checks change between the two, only a run on the later checks shows the claim still holds. Here that run is the cheapest evidence there is: a few minutes of machine and no tokens. Relaxing the check would trade it for a belief that the test changes weakened nothing.

**Lost.**
- *Giving `round` (f)'s directories as well.* (f)'s names carry e39d410's line numbers, while `round` keys every outcome by today's line. Mixed passes would compare names of two commits, and the outcomes would still be those of the checks before (g′).
- *Letting a `CLOSED` line in a function no run mutated stand on its round's evidence.* It is the same claim on older checks. It is the silent case this check exists for.
- *Writing an emulation into the three lines' `repro`.* Their mutants still exist, and an emulation would stand in for a run that costs less.
- *Re-mutating the whole functions of the `CLOSED` lines, with the private functions they call.* It would give more evidence about mutants no finding names. That is the scope the verdict already states as its own limit ("mutation only on the named functions and those the round changed"), at a cost of hours.

**Confidence.** High that the check and the selection are right; they are tried on the real lines. High that the 26 are caught again (E113). Their functions (`Chunker::add`, `node_from`, `Text::decompose`, `Text::replace_inner`, `map_set`, `StateField::define`, `EditorState::apply_transaction`, `RangeSet::compare`) are far from the values Q186 stopped comparing. **Reopens.** One of the 26 left alive. That would mean a change to checks after their code weakened a check that no gate read, and the gates on such a change would need a mutation of what they touch.

## 2026-12-08 · M54: what the round lists after its fix, from which base, and what it costs

*Decided by the consultant (M54, raised by the orchestrator on 2026-12-08, at step 5 (g′) item 4 of `ferrum-state`). Binding text: `docs/parity/ferrum-state/plan.md` step 5 (g′) item 4 and its figure; `tools/conf_check.py` (`round`: `why`, `change`, `--as`, `--join`, `panic:open`, the figures; `panics --reach`'s copy `reach-<commit>.jsonl`; `--close` under `line`'s lock) and its row in `tools/README.md`; `docs/workflow/conformance.md` G2, coverage. Ledger: E114, E115.*

**The question.** Item 4 asks for verifier runs "on what `round` then lists". From dbc4530, the base of (g), `round` listed about 1.6 million of reading. From 92507f8, the commit of (g′)'s cards, it listed about 1.3 million. The plan had said about 350,000. Nothing said from which commit (g′)'s round counts, nor whether a panic site that (g′) did not touch is read again.

**What I found.**
- *92507f8 is exactly the tree (g) read.* No commit touches `crates/ferrum-state/` between 1eef705 (W8) and 92507f8. `src/` at 92507f8 is e39d410's, the `at` of (g)'s `meta.json`. (g)'s rows were written after 1eef705. So whatever `round` lists from 92507f8, a test, a `# Panics` text, a gate or a replayer function, is something (g′) changed. Every line still open is listed whatever the base.
- *From either base, `round` listed all 44 sites.* It listed every site of `panics --reach`, priced at 5,800 each, whether anything under it had changed or not. That was right for (g): every text and gate was new since dbc4530, and the plan chose to read them all rather than work out which call paths had changed. After a fix, it re-reads what (g) already judged. From 92507f8, 23 of the 45 sites have nothing changed and no open line. 56 gate lines are as (g) read them.
- *What a site's verdict rests on can be told by data.* It rests on its standing line, the texts and links marked `stated` for it, its gate lines, its holder's body, and the pairs `panics --reach` gives it. I ran `panics --reach` in a worktree at 92507f8 to get the base's pairs. Against 3b642bf, the pairs differ only at sites whose line is open: 14 `open` became `stated`, 6 became `discharged`, 3 `discharged` became `stated`, and `EditorState::from_json` left `src/text.rs:504`. I4's body changes (`EditorState::create`, `create_checked`, `from_json`, `first_inside_a_character`, `StateCells::find`, the clock) reach `src/state.rs:519`, `:562` and the gate lines of `src/text.rs:467` and `src/state.rs:952`.
- *`round` had a hole.* It lists panic lines only as the standing line of a site. `conformance-rangeset.jsonl:153` is the open finding on `RangeSet::map`'s text, and M50 names it among the 13. Its id is a call site, not a panic site, so no row of (g) carried it, and none of item 4 would have. It was not silent: `items` lists it, and (i) would have derived its item `NONCONFORMANT`.
- *The test rows count some readings twice and price some that need none.* Five changed tests are also finding rows of their own run. Six helpers are priced as tests. Seven WEAKER lines are on tests that changed only in `// covers:` (W9a's narrowing) or not at all. Their new verdict follows from the old line's evidence, which says what the test leaves out, and from the checks the round added. The test itself does not need reading again.
- *Two kinds of rows are decided by data that the coverage gate did not collect.* `src/text.rs:112:8`, `:113` and `src/change.rs:916` are reached only by the `#[ignore]`d tests. `handoff` runs those tests (M52), but G2's coverage does not. So they come back to a verifier at every round. `cargo-llvm-cov` 0.9.4 here has `--no-report` and `report`, which merge two runs.
- *Where my 350,000 came from.* I wrote it at M50 from the open lines, before item 1 and item 2 existed. It counted neither the 35 tests W9a to W9d would add nor the 22 sites whose texts I4 would change. My own precedent says a figure written before its input exists is a guess. I wrote one anyway.

**Decision.**
1. *Base 92507f8.* Item 4's round counts from the commit of (g′)'s cards. The general rule: a later loop of a round counts from the commit at which the earlier loop's readers read.
2. *`round` lists only what has something to read since its base.* Each site row names why it is listed (`why`). A gate line that stands as read is counted, not listed. The new line's evidence carries the old line's account of it. `panics --reach` now writes `reach-<commit of src/>.jsonl` beside `reach.jsonl`, so the next round has its base pairs. Without that file, every pair counts as new, as before. Open panic lines that are no site are listed (`panic:open`).
3. *Test rows say what changed* (`change`). A finding on a test that changed only in `// covers:`, or not at all, is judged from its evidence and the round's new checks, at 2,300. A helper, and a changed test that is also a finding row, are counted once. A T run's per-line part is 1.09, from (g)'s four T runs pooled. R's reading is priced at 1.55 tokens a byte of the replayer's diff since the base, from (g)'s R.
4. *Named rounds, joined runs.* `--as gprime` writes the rows to `round/gprime/`, leaving (g)'s files. The runs are named `gprime/<run>`, which `line` and `round-check` take. `--join` gives one run's rows to another, with one fixed part. `--close` writes under `line`'s lock, so it can run while verifiers write.
5. *Six runs, about 735,000:* T1 (text and change, 165,000), T2 with R (rangeset and Q186's replayer change, 110,000), T3 (facet and state, 84,000), C1 (every unit's code lines, 92,000), P1 (text to selection, with `panic:open`, 154,000), P3 (facet to transaction, 129,000). Each has a stop at 1.5 times. The T and P runs can start at once.
6. *Coverage runs the ignored tests.* G2 now says so. The orchestrator tries it before C1's rows are written, with a 45-minute limit. If the merged report reaches the three lines, `round --close gprime` closes them.

I wrote and tried the tool changes at ddcdd32, out of `.scratch` through a copy of `out_dir`; the figures above are that run's.

**Why.**
- *A loop after a fix reads what the fix changed and what is still open.* Re-reading what the earlier loop judged, on code and checks that did not change, is the same evidence bought twice. Narrowing P is what (g)'s plan already said, in its own words: "the UNREACHABLE panic lines whose holder the round's diff changes, or which a public function reaches at the round's commit and did not reach at dbc4530". `round` had made that unnecessary by listing everything.
- *Each condition is data, so a tool should check it.* The gate lines, the bodies, the texts and the pairs are all files at two commits. A reader asked to "read only what changed" would be doing by hand what a diff does exactly. Here the 23 sites left out are about 133,000 at (g)'s figures.
- *The coverage change follows M52's reasoning.* An ignored test is a check the gate runs. A coverage report that leaves it out reports code as unreached when it is reached. That error is visible, not silent, but it is paid at every round.

**Lost.**
- *Base dbc4530 with everything listed (1.6 million).* It re-reads 88 test rows and 22 sites that (g) judged on the same code and checks.
- *Base 92507f8 with `round` unchanged (1.3 million).* It still lists the 23 sites with nothing changed, and it misses `conformance-rangeset.jsonl:153`.
- *Keeping 350,000 and cutting rows to fit it.* That would trade evidence for a figure I wrote before its input existed.
- *A verifier deciding per site whether to read it.* That is judgment spent on data, and a wrong skip would be silent.
- *A figure for a panic site that scales with the number of texts.* (g)'s P runs came in at 1.03 pooled on the flat 5,800, so I have no data that says the flat figure is wrong.

**Confidence.** High on the base and on the listing conditions. The pair comparison at 92507f8 shows that none of the conditions misses a site at this round. Medium on the 2,300 for evidence-only test findings and on the R figure, each fitted on one run or guessed: E114 measures them. Medium on the merged coverage: the ignored tests need about 6.4 GiB each, and their time in an instrumented debug build is not known (E115).

**Reopens.**
- (h) overturning a verdict on a site this round left out.
- A run of item 4 ending outside 0.85 to 1.15 of its estimate in a way the `change` or R figures explain.

## 2026-12-08 · M55: item 4's end, a stopped run's rows, and the round's third loop

*Decided by the consultant (M55, raised by the orchestrator on 2026-12-08, at step 5 (g′) item 4 of `ferrum-state`). Binding text: `docs/parity/ferrum-state/plan.md` step 5 (g′) item 5 and the sentence on the loops after item 4; `tools/conf_check.py` (`round`'s T factor and `site` figure, `--join`, the probe-closed lines, `--help`) and its row in `tools/README.md`; `docs/workflow/conformance.md` G2, the coverage build. The crate's part: `docs/decisions/ferrum-state.md`, "Item 4's end: Q190, Q191 and its open lines". Ledger: E111, E112, E114, E115 settled; E117 to E119.*

**The question.** `gprime/T2` stopped at its line with two rows unwritten: the G5 line `g5:rangeset:S57.F5063` and the reading of Q186's replayer change, `replayer:round:79b15c2`. Nothing said where they go. Item 4 also ended with ten low finding lines open, and the plan said a third loop of check and fix starts only through the stop-loss.

**What I found.**
- *T2 had begun the reading.* Its timeline shows requests 46 to 68 (about 46,000 tokens) on the replayer: both `left_out` deltas, 79b15c2's diff, the literal tests, `S57.F5063` replayed alone at the round's tree and `S101.F5017` traced. It stopped before writing. Its first 45 requests went to the 28 test rows, against an estimate of 110,000 for all 30.
- *The G5 case matches my Q186 prediction.* I replayed `S57.F5063` alone at 92507f8's tree: one `mismatch` and six `char` `maxPoint`s of 6. T2's run at the round's tree gave `part` and eight. So two chunk `maxPoint`s of 6 became `char`, the mismatch went, and nothing else moved, as I predicted by enumerating the whole scope.
- *The deltas match W9b's report.* On `fresh/` there are 57 entries added and one removed (`S101.F5017`), with no result changed. On the committed fixtures there is one added, `F5020`, which I traced at M51. The fresh replay at the round's tree fails only because the fresh directory's `no-counterpart.jsonl` predates the change.
- *Every run passed its estimate.* T1 came in at 1.26, T2 at 1.51 (stopped), T3 at 1.52, C4 at 1.45, P1 at 1.16 and P3 at 1.10. With 50,000 fixed, T1's and T3's per-line parts came in at 1.57 of `round`'s. C4's excess is the race probes its card added to its rows.
- *Two tool faults surfaced.* `round --join` failed once a joined run had no rows left, because coverage had closed them. `conf_check panics --help` ran `panics`. Trying `round` again, I found a third: it rejects `conformance-facet.jsonl:268` and `:269`. Those lines are `CLOSED` by the committed `late-read` probe, as item 4 decided, and coverage cannot reach them.
- *The ten open lines all come from the second loop's own output.* Four are on tests W9b and W9c added. Three are on I4's code: its clock tests miss an input, and `create` no longer calls `check_boundaries`. One is on I4's `# Panics` text. Two are `// covers:` lines W9a left on unchanged tests. Each is a missing assertion or a stale text; Ferrum gives the decided result in every probe.

**Decision.**
1. *T2's two rows go to a fresh run of the same kind, `gprime/T2r`, at about 110,000 (stop 165,000).* Its card hands over, as data, what T2 and I ran. It judges the replayer change against the rule's text, the literal tests, and three traces (the removed entry and two seeded draws). It judges the G5 line on that reading. Afterwards the orchestrator rewrites the fresh directories' `no-counterpart.jsonl`.
2. *A third loop, (g″), closes the ten lines.* It is one `implementer` run I5 for `src/` (Q191, Q190, one text, two clock inputs) and one `test-writer` run W10. Then come item 3's gates, and `round` from d382827 under the name `g2prime`, which closes the three data-decided lines. Then a verifier on what `round` lists. A fourth loop starts only through the stop-loss.
3. *`round`'s figures are refit on item 4.* The T factor goes from 1.09 to 1.72, and `site` from 5,800 to 6,550. C stays at 1.27. Its one run of item 4 did work beyond its rows.
4. *Three tool changes.* `--join` skips a known run with no rows, and fails only on an unknown name. A `CLOSED` branch or line whose `repro` runs a git-tracked probe under `conformance/` passes the coverage check, and is printed. `--help` prints usage and runs nothing. I tried each on item 4's real data: the `round` command of item 4 now passes and leaves the rows files unchanged.

**Why.**
- *A stopped run's rows go to a fresh run of the same kind.* Plan step 5 (g) already says so, and nothing here argues otherwise. The G5 line does rest on data: an independent enumeration and two replays. But its closure also needs the replayer to apply the rule as written, which is judgment, and the verifier makes that judgment anyway. Handing over the established outputs saves reruns without handing over a conclusion.
- *Leaving the lows open would only move the work.* (i) derives their items `NONCONFORMANT`. Each fix is small, and each is something known to be wrong (the maintainer's intent: fixed when found). The second loop found 10 lines in about 111 rows, all on its own output. A third loop that changes about ten small things should find about one.
- *The figures are wrong in one direction on six runs.* My precedent keeps the fixed part, since the first requests confirm it, and scales the per-line part. A seventh underpriced run would stop again at its line, and a stopped verifier's work is partly lost.

**Lost.**
- *Closing the G5 line by data alone, through the orchestrator.* Its closure depends on R's judgment, and R runs anyway.
- *Folding R into (g″)'s verifier to save one fixed part.* A replayer finding would then come after W10, and cost a fourth loop.
- *Carrying the ten lows into (i) as known limits.* That makes ten items `NONCONFORMANT` for defects that cost less to fix than to describe.
- *Scaling C too.* That would rest on one run whose excess the card caused.

**Confidence.** High on the routing and on the third loop. Medium on the refit: two T runs, two P runs (E117). **Reopens.** (g″)'s verifier finding more than three lines on (g″)'s own output. That would mean the loops do not converge, and the verify step needs another shape: a tool or a narrower reading.

## 2026-12-09 · M56 and M57: an isolated worker's base, and what follows a loop that leaves lines open

*Decided by the consultant (M56 and M57, raised by the orchestrator on 2026-12-08 and 2026-12-09, at plan step 5 (g′) item 5 of `ferrum-state`; M57 is the stop-loss of `.claude/skills/ferrum-run/SKILL.md` item 7). Binding text: `.claude/settings.json` (`worktree.baseRef`); `docs/workflow/README.md` §8, the line on `isolation: worktree`; `.claude/agents/implementer.md`, the `# Panics` bullet; `docs/parity/ferrum-state/plan.md` step 5 (g′) item 6. The crate's part: `docs/decisions/ferrum-state.md`, "(g″)'s end: three open lines, and Q192". Ledger: E117 refuted, E118 partial; E120 to E123.*

**M56. The question.** I5, spawned with `isolation: "worktree"`, found its worktree at the remote's `main`, 31 commits behind local `main`. Its own card section was among the missing commits. Nothing said where an isolated worker starts.

**M56. Decision.** `.claude/settings.json` sets `worktree.baseRef` to `"head"`. An isolated worker then starts from the session's local `HEAD` at its spawn. Its card is there once committed, which the orchestrator already does before a spawn. I tried it at Claude Code 2.1.339. I set the key in the running session and spawned an `Explore` run with `isolation: "worktree"`. Its worktree was at f3e8d73, the main checkout's `HEAD`, while `origin/main` was at 31d667c. The worktree was removed when the run ended unchanged. `settings.md` "When edits take effect" lists no start-only key that covers it, and the trial agrees.

**M56. Why.** In the sandbox nothing is pushed, so `"fresh"` gives every isolated worker the remote's state, which is stale for a whole session. A worker that did not notice would work from old cards and old code, and its diff would not apply. That would be a silent error until the merge. `"head"` removes the cause rather than asking each worker to check its base.

**M56. Lost.** *A card line telling the worker to merge `main` first.* That is a rule a worker can miss, and it leaves a merge commit on its branch. *Not using isolation.* Then two workers that run at once share one tree, and isolation exists to prevent that.

**M57. The question.** The round's third loop (g″) ended with three low finding lines open: `conformance-text.jsonl:66`, and `conformance-rangeset.jsonl:371` and `:372`. A fourth loop starts only through the stop-loss, and nothing said what follows.

**M57. What I found.**
- *Each line is a known wrong text or a missing assertion.* I classed them myself from their evidence, and re-ran the text line's repros with one more case. Ferrum gives the decided result in every case.
- *The loops converge, more slowly than I predicted.* Item 4 left 10 lines, (g″) left 3. At M55 I expected about one. One of the three predates (g″): the second throw site of `state.cm6.190.d3`, which W9b's test never reached and item 4's reading did not see.
- *The text line's cause was mine.* The row `state.cm6.225.d2` stated the walk without a clip. My plan text for I5 copied it, and I5 wrote it into its text. Nobody ran the stated condition before the verifier did. The omitted d3 clip was in no card.
- *The figures are wrong again, in the same direction.* T2r came in at 1.23, T1 at 1.40, C1 at 1.52 and P1 at 1.28 of their estimates. The timelines give the fixed part: about 31,600 once the card is read, and about 44,000 once the run has read its rows. So the excess is in the per-row parts, 1.66 times for T1's tests and about 2.1 times for P1's sites. A later loop's rows are the residue of earlier findings. Each is read again with probes, emulated mutants and cm6 scripts, so it costs more than (g)'s average row. One refit factor cannot follow that, and the refit of M55 already failed once.

**M57. Decision.**
1. *What follows a loop that leaves lines open is decided at the stop-loss, line by line, as now.* A line that is a known wrong goes to one more loop. Its cards fix the cause the previous loop showed, and its gates are only those its change can move. For `ferrum-state` that is (g‴), plan step 5 (g′) item 6.
2. *A `# Panics` text is probed by its writer.* The implementer states every condition from the code and the decision rows, never from a card's example. It runs one input on each side of each condition and lists them in its report. This catches an overstated condition before a verifier is paid to find it. An omitted condition is caught by deriving from the code, which the same bullet asks.
3. *A later loop is priced by hand,* from the previous loop's measured cost per row, about 45,000 before the first row, 15,000 a site and 9,500 a test row at (g″). It is not priced by `round`'s figures. `ROUND_FIGURE` is refit at `ferrum-state`'s end-of-stage review on all four loops' runs, with the loop as a variable. `ferrum-view`'s first loop is the next to use it, and it should not inherit a factor fitted on a third loop's residue.

**M57. Why.**
- *Leaving lows open only moves them.* (i) derives their items `NONCONFORMANT`, as M55 said. The fourth loop costs about 230,000, with no mutation or control run since no function's code changes.
- *A writer's probe of its own text is cheap, and the text is data a run can check.* A verifier reading costs a fixed part of about 44,000 before it starts.
- *Refitting a single factor a second time on runs of another kind repeats what the measurement refuted.*

**M57. Lost.**
- *Carrying the three lines into (i) as known limits.* That makes two items `NONCONFORMANT` for defects that cost less to fix than to describe.
- *Closing the test lines by a probe alone.* A probe shows that a test reaches the site. It does not show that the test's values are cm6's.
- *Folding the fourth loop's reading into (h).* The rechecker re-derives a sample blind. It does not read new work.
- *A fourth refit of `ROUND_FIGURE` now.* It would rest on three runs, each of a different kind.

**Confidence.** High on M56 (tried) and on the routing. Medium on the figures of (g‴) and on the probe bullet (E120, E121).

**Reopens.**
- (g‴)'s verifier finding a line on the same site's text. Then a reading does not converge there, and the condition becomes a check that runs.
- An isolated worker found at a base other than the spawn's `HEAD`.

## 2026-12-09 · M58: a panic condition that depends on held state is written from a model that runs

*Decided by the consultant (M58, raised by the orchestrator on 2026-12-09 at the stop-loss of `.claude/skills/ferrum-run/SKILL.md` item 7, plan step 5 (g′) item 6 of `ferrum-state`). Binding text: `.claude/agents/implementer.md`, the `# Panics` bullet; `docs/parity/ferrum-state/plan.md` step 5 (g′) item 6; `docs/parity/ferrum-state/cards/implementer.md`, run I6r. The crate's part: `docs/decisions/ferrum-state.md`, "M58: the text of `TextIterator::next` from a model that runs". Ledger: E120 partial; E124, E125.*

**The question.** I6, priced at 60,000 for a doc-only change, stopped at 95,877 with no text. It had spent its budget on a model of the arithmetic and an exhaustive comparison with the crate. M57's rule asks for one input on each side of each condition. Nothing said whether the run was wrong to build the model, nor what follows.

**What I found.** The run's timeline puts about 50,000 into reading (its card, the plan's item, the record, the line, and `src/text.rs` whole) and the rest into the probe. The probe found a part of the arithmetic that the corrected rows still did not state (the crate's record). So the model was the work the text needed. The price was wrong, not the run. A pair of inputs per condition tests only the conditions the writer already has in mind. Where the condition depends on what earlier calls left in the value, the conditions nobody stated are where the three wrong texts came from.

**Decision.**
1. *The implementer bullet says when pairs are not enough.* Where a condition depends on held state, the writer models the arithmetic on small values. It compares the model with the crate on every input of a small domain, commits the model with a script under the crate's `conformance/`, and writes the text from it.
2. *Such a text is priced as a probe and a text, not as a doc edit.* For `ferrum-state` the probe exists now. I6r is priced at 55,000: a card that hands it the model and reads 50 lines of `src/text.rs`, not the file.
3. *The verifier reads the text against the model, and the model against the code.* It does not derive the condition again. The model's agreement with the crate is data.

**Why.**
- *Comparing a model with the crate on every small input is the part a tool does better than a reader.* Three readings missed three parts. One run of the model found the fourth part in seconds.
- *The judgment that is left is the model's fidelity to the code, and the text's to the model.* Both are local readings, and each costs less than a derivation.

**Lost.**
- *Raising I6's budget and resuming.* A stopped run goes to a fresh one, and its model is handed over as data.
- *Asking for more pairs of inputs.* More pairs find more of what the writer already thought of.
- *A model for every `# Panics`.* Most conditions depend only on the call's arguments, and a pair per condition settles them.

**Confidence.** High on the routing. Medium on the bullet's reach (E125): it rests on one function.

**Reopens.** A `# Panics` finding at `ferrum-view`'s conformance on a condition that depends on held state, where the writer built no model. Or a model that agreed with the crate but whose text was still found wrong.

## 2026-12-09 · M59 and M60: a worktree's gitignored inputs, and the size of a run that compacted

*Decided by the consultant (M59 and M60, raised by the orchestrator on 2026-12-09 from I6r's report and from the step 5 (h) rechecker's transcript, `docs/workflow/learnings.md` W75 and W76). Binding text: `.worktreeinclude`; `docs/workflow/README.md`, the bullet on `isolation: worktree`; `tools/ledger.py` `sizes` and its usage text; `tools/README.md`, the row of `tools/ledger.py`. Ledger: E127, E129.*

**M59. The question.** A worker isolated in a worktree finds no `.harness/` and no `mirrors/`, both gitignored. Its card's checks fail, and I6r linked the main checkout's copies by hand.

**M59. What I found.** `.worktreeinclude` names gitignored files that Claude Code copies into every worktree it creates (`mirrors/claude-code-docs/en/worktrees.md`, "Copy gitignored files into worktrees"). I wrote one for the harness and the cm6, lezer and marijn mirrors, and tried it with an isolated `Explore` run. Its worktree held `mirrors/cm6/state/test/test-change.ts`, the harness's 265 files and 847 mirror files, and `typescript` loaded from `.harness/state/node_modules`. The two links of `node_modules/.bin` (`tsc`, `tsserver`) were not copied, and no tool uses them. Copying the harness took 0.06 s here.

**M59. Decision.** `.worktreeinclude` lists `.harness/**`, `mirrors/cm6/**`, `mirrors/lezer/**` and `mirrors/marijn/**`. The Claude Code documentation is not copied, since no worker of a crate reads it.

**M59. Why.** The copy is what Claude Code does by design. It costs 11 MB and well under a second for each spawn. Both inputs are pinned (`mirrors/mirrors.json`, `tools/cm6/setup_harness.py`), so a copy cannot differ from the main checkout's in a way that matters.

**M59. Lost.**
- *A fallback in each tool to the main checkout's path.* It covers the tools but not a worker who reads `mirrors/...` with `Read`.
- *A `WorktreeCreate` hook that links them.* It replaces Claude Code's own creation of the worktree, for a saving of a few megabytes.
- *Running such workers in the main checkout,* as W11 was. That gives up the isolation M56 relies on.

**M60. The question.** The ledger's `tokens` is the context of a run's last request. After a compaction it falls, so the stop line and the ledger read less than the run took in. The (h) rechecker's last request held 177,861. The orchestrator wrote its peak, 265,952, by hand.

**M60. What I found.** Of 213 worker and consultant transcripts, two show a fall between two requests. Both are compactions, of 204,290 and 197,410. No transcript shows a smaller fall, so no threshold is needed to tell a compaction from noise. What the ledger's unit measures is the context a run built, read in once. For a run that never compacts, that is its last request. For one that compacts, it is its last request plus everything each compaction dropped.

**M60. Decision.** `sizes` (and so `usage` and `watch --stop`) adds to the last request every fall of the context sent from one request to the next. A run with no compaction reads as before. The (h) rechecker reads 382,151, which is 1.66 times its estimate and past its stop line. Its ledger row is corrected to that figure before the end-of-stage refit reads it.

**M60. Why.**
- *A figure that cannot fall is what a stop line needs.* With the peak alone, a run that compacts twice could spend several times its line while the watcher stays silent.
- *The sum keeps the unit the estimates were fitted in.* For every past row without a compaction it is unchanged. The peak would undercount a run that compacted, by what it read after the compaction.

**M60. Lost.**
- *The peak context.* It does not grow after a compaction, so a run could compact past its stop line indefinitely.
- *`consumed`.* It counts the cache re-read at every request. It is a different unit from the one the estimates and stop lines are written in, and changing units would refit every figure.

**Confidence.** High on both: each was tried on real data.

**Reopens.** M59: a tool that needs a link of `node_modules/.bin`, or a worktree whose copy differs from the main checkout's. M60: a fall in a transcript that is not a compaction.

## 2026-12-09 · M61: a stopped run whose work is written but not committed, with no report

*Decided by the consultant (M61, raised by the orchestrator on 2026-12-09 at the stop-loss of `.claude/skills/ferrum-run/SKILL.md` item 7, plan step 5 (i) "First call" item 1 of `ferrum-state`). Binding text: `docs/parity/ferrum-state/plan.md` step 5 (i), "First call", item 1; `docs/workflow/README.md` §5, the base of a role's estimate. Ledger: E130.*

**The question.** `i/I7`, a doc-only `implementer` run priced at 50,000, was stopped at 77,734. Its worktree held the 16 `cm6 deviation:` lines its card asked for and step 7 of `TextIterator::next`'s `# Panics` rewritten, uncommitted, with no report. The orchestrator's run of the card's checks on that tree passed. The question asked what becomes of such work.

**What I found.**
- *The method already answers it.* `docs/workflow/README.md` §5 "Stop-loss" lets the orchestrator commit a stopped run's work on its own only when the run reported every item written and a later reading in the same step reads it again. Otherwise the consultant reads it against the card's items when deciding the stop-loss. Here there is no report. Nothing later reads the lines' wording: `items` and (i)'s second call read only whether the lines are there. So the reading is mine, and the question was right to come.
- *What I read.* Each line against its row in `raw/decisions.jsonl` and against cm6's code:
  - `state.cm6.059.d1` against `mirrors/cm6/state/src/state.ts:96-112` (`applyTransaction`) and `transaction.ts:220` (the state built on first read);
  - `state.cm6.229.d1` against `change.ts:167` (`toJSON`), `:171-174` (`fromJSON`), `:266` (`desc`), `selection.ts:188-194` (`create`), and `rangeset.ts:427-434` (`spans`), `:850-858` (`activeForPoint`) and `:888` (`compareRange`);
  - `state.cm6.188.d2` against `rangeset.ts:889`;
  - `state.cm6.225.d2` and `.d3` against the rows' own conditions.

  I read the new step 7 against `PartialCursor::next_inner` (`crates/ferrum-state/src/text.rs`, the cut), `Value::slice` and the model's cut (`conformance/g3prime/text-next/probe.rs`, `Model::next`). A line break is one position. It is cut only when step 4 kept nothing, and the cut gives an empty value in both directions, in the code and in the model alike.
- *One line is wrong.* The line on `EditorSelection::create` said cm6 keeps the caller's array "when it is already sorted and does not overlap". cm6's test at `selection.ts:190-192` copies in two further cases. One is an empty range at the end of the one before it, which "overlap" does not name and `normalized` merges. The other is a first range that is empty at 0, since `pos` starts at 0. In both cases the line claims a sharing that cm6 does not do. The other 15 lines and step 7 hold.
- *The price was wrong, not the run.* From the run's timeline (`tools/ledger.py usage --timeline`), before it edited a line it had used 10,422 for its first request, about 18,300 for its card and the rows, and about 14,000 for the rules of `crates/**`, which loaded on its first `Read` of `src/`. Those rules are now 42,211 bytes. §5 still said "about 12,000". I wrote 50,000 without a split, so nothing showed that the base alone was over half of it. The run stopped while starting its checks. Of the stage's three doc-only implementer runs, two stopped at their line on a price too low (I6 for its model, M58; I7 here), and I6r ended at 1.33 times its estimate.

**Decision.**
1. *No fresh run.* The orchestrator commits I7's work in its worktree, with the line on `create` replaced by my exact text: `/// cm6 deviation: the ranges are copied, where cm6 keeps the caller's array as the selection's own when they need no sorting or merging and the first is not an empty range at 0, see state.cm6.229.d1`. It runs the card's checks again first. It then runs `run.sh` at that commit and commits `probe.out`. I ran it at c2105d4: it exits 0, and `probe.out` differs from the committed one only in its first line, the commit. Every changed line is a `///` line, so the same holds at I7's commit. Then the orchestrator merges.
2. *The rules' term of an estimate is their current size.* `docs/workflow/README.md` §5 now says to count the rules of `crates/**` from their current bytes, at about 3 a token, never from a remembered figure. Every decision makes them grow.

**Why.**
- *Applying a line whose text is decided is mechanical.* I derived the text from cm6's code and checked it against `normalized` (`selection.ts:223-236`): a sorted array needs no merge exactly when `create`'s test passes, apart from the first range. A fresh implementer would pay about 40,000 of base to paste one line. This is the reasoning of the W2b move (`docs/decisions/method.md`, "M42", decision 3).
- *The checks do not move.* A `///` line changes no compiled code, and `cargo doc` and `g6` read the line's form. So the orchestrator's run on I7's tree holds for the replaced line, and it runs them again anyway.
- *The stop line did its job.* It caught an estimate that was too low. The work it cut short was complete, and §5's existing route recovered it for the cost of one reading. A softer line for a run "near its end" would need the orchestrator to judge the run's state, and would weaken the line for runs that are not near their end.

**Lost.**
- *A fresh run that reads the diff and commits.* It costs a base of about 40,000 to do what my reading and one replaced line do.
- *The orchestrator committing I7's tree as it was.* The line on `create` is wrong in a way no check sees. A reader embedding Ferrum would believe cm6 shares the array where it copies.
- *Raising the doc-only factor.* The own work was 10,670, 0.19 of its input, under the factor. What was missing was the base.

**Confidence.** High on the reading and on the route. Medium on "about 3 bytes a token" for the rules: it is one measurement (E130).

**Reopens.** A doc-only run priced with the rules at their current size that still stops at its line. Or a line I passed found wrong at the verdict.

## 2026-12-09 · M62: a run's line brings an account, not a kill; one run outside its estimate reopens nothing

*Decided by the consultant (M62, raised by the orchestrator from the maintainer's observations of 2026-12-05 and 2026-12-09, in their words in the question). Binding text: `docs/workflow/README.md` §5 "Budgets" (the paragraph on the spread) and "Stop-loss", §7 item 2; `.claude/hooks/stop_line.py` and its entry in `.claude/settings.json`; `tools/ledger.py` `watch`; `.claude/skills/ferrum-run/SKILL.md` items 7 and 8 and `notes.md`; `.claude/agents/consultant.md` (its review points); `tools/README.md`. Ledger: E132, E133, E134.*

**The question.** At a run's stop line the watcher killed the worker with `TaskStop`, and every stop went to a consultant call, whatever the run had left. Several runs lacked only a commit. And more than ten calls refitted the constants of the estimates because runs came in near 1.3 times them.

**What I found.**
- *What a stop is for.* W33 is the reason for the rule: a loop of check and fix that did not converge ran six rounds and four times its audit's cost before anyone questioned it. That danger is a loop, and the rule's two other triggers catch it: a check failing a third time on one unit, a loop starting its third round. A run passing 1.5 times its estimate is a different signal. It says the price was wrong. It does not say the work is failing.
- *What the stops cost and found.* Seven stop-loss calls cost 1,260,273 tokens of my context. The runs they closed lost no written work. W1, W9b and I7 had every item written or nearly. What those calls changed in the method, they changed because I was reading the run, not because the run had stopped. The maintainer is right that the stop gave the improvements their occasion and did not cause them.
- *The card's instruction could not be acted on.* 70 card sections say "At <line>, stop and report". A worker cannot read its own size: the mirrored documentation names only `/context`, which the user runs. So the line was always a kill, and the account the maintainer asks for never came.
- *A worker can be told.* A `PostToolUse` hook fires inside subagents and carries their `agent_id` (`mirrors/claude-code-docs/en/hooks.md:256`, `:766`). Its `additionalContext` reaches the model on its next request (`hooks.md:1173`). I built it and tried it. The watcher writes a flag file at the line. The hook turns it into a message after each tool call of that agent. An `Explore` run got the message after its first tool call. It stopped, and ended with the account the message asks for: each step done or not started, the checks, where its tokens went. The flag file was gone after the watcher ended on `SIGTERM`. The worker holds this account at the least cost and with the most precision, as the maintainer supposed: it is one more turn of a context already built.
- *The estimates.* I read the 86 conformance runs of `ferrum-state` whose ledger note records an estimate. Their size against it: median 1.14, mean 1.16, standard deviation 0.26 (0.23 in the log). 35 fell within 0.85 to 1.15, 9 below, 28 between 1.15 and 1.5, and 14 at 1.5 or above. The last 25 have a median of 1.28. A band of plus or minus 15% is about two thirds of one standard deviation, so about half of all runs fall outside it even with a perfect centre. The clause "outside 0.85 to 1.15 reopens the figure", written 13 times in records and 3 in the plan, was bound to fire on noise. Each firing became a refit in a call. The spread comes from what a run has to find out, such as I6's model, I7's rules or `U1-b`'s Unicode comparison. A constant cannot absorb it.
- *Not settled by the data.* The tail above 1.5 is censored, because the line cut those runs. So I cannot say from data where a run that is allowed to finish would end.

**Decision.**
1. *Two lines per run, neither in the card.* The watcher is started with `--estimate <e> --report <1.5 e> --stop <2 e>`.
   - At the report line, the hook tells the worker to start nothing new. If only its checks and commit remain, it does them. Then it reports, opening with its account.
   - The orchestrator acts on the account with no consultant call. A run whose items are all committed is merged. Written work is checked and committed by the existing route. The rest goes to a fresh run priced again from the account.
   - At the ceiling, the watcher wakes the session, the worker is stopped, and the stop-loss goes to me. So does the second fresh run of one card that reaches its report line: then the work, not the price, is in doubt.
2. *An estimate is a centre.* One run outside it reopens no figure. Figures are refitted at a stage's end review, from the median ratio of the runs they priced, when that median leaves 0.9 to 1.1. Earlier records' reopening clauses are read that way.
3. *A planned review of the method within a stage.* It comes at the first step boundary after 1,000,000 tokens of worker runs since my last review. A call for questions at that boundary holds it. The review the stops used to bring by accident now comes at a point the work plans.

**Why.**
- *The account is the cheapest true fact about a run.* The worker already holds it. Reconstructing it costs the orchestrator a diff and a judgement, and costs me a call. The maintainer's balance, "not the extreme of not finishing a run only because a commit was missing", is what the first branch of the message does.
- *The ceiling keeps W33's protection.* A run that ignores the message, or keeps going while it writes its report, is still stopped at twice its price. The third-failure and third-round rules still catch a loop that does not converge. They are what caught W33's kind.
- *2 times the estimate* is the maintainer's example of a further half of the limit. It gives a compliant run the room for its checks and commit, which runs of this stage measured at 10,000 to 30,000.
- *The 0.9 to 1.1 test on a median* is what a figure can answer for. With 86 runs the median's error is about 3%, so a centre that has really drifted shows, and one run's luck does not.

**Lost.**
- *The kill at 1.5 as it was.* It cost a call per stop for runs that had lost nothing, and it never produced the account.
- *`TaskStop` then `SendMessage` to ask for the account.* The documentation says a stopped subagent resumes with its context (`sub-agents.md:1177`), but it needs the orchestrator to wake and act at each line. The hook needs nothing from the session. It stays the route if a worker ever ignores the message.
- *Dropping the line and the watcher.* Nothing would then bound a run whose report never comes.
- *Letting the orchestrator judge whether a run is "near its end"* (M61 lost this too). The account replaces that judgement with the worker's own statement, and the merge checks still read the work.
- *Refitting per kind at each run, with a wider band.* Any per-run band fires on a spread this wide. The median at the stage's end is the test that matches what a figure is.

**Confidence.** High on the hook's mechanism (tried). Medium on workers' compliance under a real card with a long context. One `Explore` run complied, and E132 measures the rest. High on the reading of the estimates. Medium on 1,000,000 as the review interval: E134.

**Reopens.** A worker that gets the message and keeps editing. A ceiling reached by a run whose account would have shown it finished. A review at the interval that finds nothing to change twice in a row.

## 2026-12-09 · M63: a defect is fixed where it is produced, and a repetition reopens the earlier fix

*Decided by the consultant (M63, raised by the orchestrator from the maintainer's observation of 2026-12-09). Binding text: `docs/workflow/README.md` §7 item 1; `tools/ledger.py` `add escape`; `tools/impl_check.py` `handoff` (`save_full`, `full_report`) and the two readers in `tools/conf_check.py` (`items`, `recheck --class I`); `tools/README.md`. A proposal to the maintainer for their intent: `dev/maintainer/drafts/erro-que-se-repete.md`. Ledger: E135, E136.*

**The question.** At step 5 (i)'s first call I made `items` refuse a partial replay report, and wrote that the report came from "a worker's later run of one chunk". The next step's gates met the same report. Its cause was in `impl_check handoff` itself, whose control and trace replays rewrote the file after the full one. The maintainer calls a repetition inadmissible: an error exists to teach.

**What I found.**
- *My error was in the record, not only in the fix.* I wrote a cause I had not traced, as a fact. A guard in the reader was a good defence, but with a supposed cause nobody looked further. The rule that I never invent a reason applies to a defect's cause as much as to cm6's.
- *The orchestrator's fix (756ad68) removed one producer, not the cause.* After it, `handoff` restores the full report. But `report.jsonl` is still rewritten by every replay: a worker's run of one chunk, the trace runs, `oracle_fresh.py --replay-only`, which removes it first (`tools/oracle_fresh.py:92`). And two readers that give a verdict still read it. `recheck --class I` has only a chunk check. The cause is a verdict reading a file that partial runs share. It is not one tool writing it.
- *Nothing in the method asked either question.* The ledger's escape row has `made_in` and `found_in`, never "is the cause gone" or "has this happened before".

**Decision.**
1. *The cause of W77, removed.* `handoff` saves its full replay apart, as `target/replay/<crate>/full.jsonl`, with a stamp `full.json`. The stamp holds the git objects of everything a replay reads (the crate's `src` and replayer, `Cargo.toml`, `Cargo.lock`, the fixtures, `raw/decisions.jsonl` and `raw/replay.jsonl`) and whether any had changes not committed. `items` and `recheck --class I` read only that file. They refuse it when the stamp is not the current one. `--report` stays for an explicit file. The write-back of 756ad68 is removed, since nothing gives a verdict from `report.jsonl` any more. Tried: without a saved replay, `items` fails on it. `handoff` at d2bf466 passed and saved 5,168 fixtures, the same set as the gates' copy, while `report.jsonl` was left holding 2,079 rows of its own trace runs, which is the cause shown. `items` then passed on the saved file, and failed when one input of its stamp was changed. `recheck --class I` passed on it.
2. *Every escape states its cause and its fix.* `tools/ledger.py add escape` requires:
   - `cause`: traced to a `path:line`, a commit or a run, or `untraced`;
   - `fix`: `cause`, `guard`, `both` or `open`;
   - `recurs`: `none`, or the earlier escape it repeats.

   Without `recurs`, it prints the earlier escapes of the same crate and class. A guard alone, an open fix or an untraced cause needs `question=<id>`: the question that will remove the cause. Tried on a copy of the ledger. Each refusal shows, and the ledger was left unchanged.
3. *The method says so* (§7 item 1). The tool is where it binds, because a running session reads the method once and runs the tool every time (M46).

**Why.**
- *A defect that is only guarded comes back as a different defect.* The guard caught the second occurrence, so no wrong verdict was given. But the gates failed twice, and the next reader without the guard (`recheck`) would have passed. The cause is the shared path, and only removing it closes the class.
- *A required field is cheaper than a reminder.* The orchestrator adds an escape at every merge where one is found. A field it must fill asks the question at the moment the answer is known.
- *Listing earlier escapes by class* is a deterministic search. Deciding whether one repeats another is a reading, and the row records that reading.

**Lost.**
- *A text rule only.* M46 showed that text a session read at its start does not bind it later.
- *A similarity search over the defect texts.* It would be fuzzy, and would decide for the reader what a class list lets the reader decide.
- *Making the replayer write a report per run* (a path the caller names). That is a change to the crate's test code, which only a `test-writer` makes, for the same effect the stamp gives from the tools.

**For the maintainer.** They wrote that this may be missing from their intent. Their intent says what is known to be wrong is fixed when it is found. It does not say "at its cause" or "never twice". The method now does. Whether they want it in their own words is theirs: the draft proposes a sentence and blocks nothing.

**Confidence.** High on both tools (tried). Medium on whether the `recurs` field will be read rather than filled with `none` by habit. E136 measures it at the end-of-stage review of `ferrum-view`'s first stage.

**Reopens.** A recurrence recorded with `recurs=none`. A verdict tool that reads `report.jsonl` again.

## 2026-12-09 · The end-of-stage review of `ferrum-state`'s conformance

*Decided by the consultant (`docs/workflow/README.md` §7 item 2, called by the orchestrator after the verdict was accepted). Binding text: `docs/workflow/README.md` §5 "Budgets" (the stage-end factors) and §7 item 2 (every call settles what its point reached); `tools/conf_check.py` `ROUND_LATER_LOOP`; `tools/ledger.py` (`expect` needs `measure`; `report --brief`); `.claude/skills/consultant-context/SKILL.md` and `part.py`; `docs/parity/ferrum-state/plan.md` "Improvement delta" step 0 item 4 (the planned `card_check.py`); `tools/README.md`; `docs/workflow/evolution.md` §2. The delta's procedure: `docs/decisions/ferrum-state.md`, "The improvement delta's procedure". Ledger: 61 results (E5 to E131), E70; E137 to E142.*

**The question.** What the stage cost and missed, which expectations its points reached, what the living files hold that a later decision superseded, and what changes.

**What I found.**
- *Where the tokens went.* The conformance stage ran 183 runs and summed 25,791,849 in the ledger's unit, more than the specification (15.1 M) and the implementation (8.8 M) together. Step 5, the round of findings and its loops, holds most of it. Across the crate the consultant is the largest role: 15.2 M in 82 calls, against 10.6 M for verifiers. There were 48 consultant calls in this stage, about 190,000 each.
- *My skill did not give me what it says.* `consultant-context` prints the workflow (48.8 KB), the rules (43.7 KB) and the ledger report (88 KB) with `!` commands. Claude Code reads back at most 30,000 characters of a command (`mirrors/claude-code-docs/en/tools-reference.md`, `BASH_MAX_OUTPUT_LENGTH`). So all three reached each call as a 2 KB preview of a persisted file. I saw it in this call. A call that did not then read them decided without the rules in force in its context. A call that did paid for a second read.
- *Expectations.* 84 were open, and 61 had reached their point, many weeks ago. 55 of the 61 bundled several clauses, so one refuted estimate refuted the change it carried and said nothing of the rest. Two had lapsed with nothing measured (E41, E105). Six I could settle only on the absence of an escape. Outcomes: 25 confirmed, 25 refuted, 6 revised, 5 partial. Eight of the 25 were refuted on an estimate clause alone. The others refuted on substance teach the most. E5: a fixture asserts what its op records, not what its row states. E47: fresh seeds of the committed generators reached none of G2's 53 missed outcomes. E60 and E73: the items tool and the call graph were each wrong in a way only a later reader found. E102: the round took four loops where one was planned.
- *The estimates.* Read as M62 says, by the median of each kind: a step 3 verifier 1.06 (27 runs), a rechecker 0.99 (13), a test-writer 1.38 (17), an implementer about 1.3 (11), a spec-auditor writing fixtures 1.38 (5). The loops of check and fix: (g)'s 12 first-loop runs 1.08, the 11 runs of the later loops 1.34. E122 asked for this refit with the loop as a variable. With 1.34 on later loops, 18 of 23 fall within 0.85 to 1.15.
- *Escapes.* 147 in this stage, 21 high. The largest classes are check gaps (45), verdicts (18) and cards (15). All 15 card escapes were the orchestrator's: an id a check does not accept, a path outside the role's rules, a command or option a tool lacks, an outcome the card predicted that could not occur. Most of that is data a tool can read before the spawn.
- *Living files.* In my memory, two lines were superseded by M62 (a per-run refit, a later loop priced per row). The plan's "Improvement delta" was written before the verdict and is now replaced. I left the progress file and the orchestrator's notes as they are: the first holds current state only, and I found no superseded line in the second.

**Decision.**
1. *Refit.* A role's estimate by the rule of §5 is multiplied by its median here: test-writer 1.4, implementer 1.3, spec-auditor writing fixtures 1.4. A verifier and a rechecker stay at 1. `conf_check round` multiplies a later loop's estimates by `ROUND_LATER_LOOP` = 1.34. The first loop stays as fitted.
2. *An expectation is one measurement, with its measure.* `ledger.py add expect` requires `measure`: the command whose output decides it, or `reading: <what, where>`. It is written when the change is. Every one of the five review calls settles the expectations its point reached (§7 item 2), not only the stage's end.
3. *The skill gives its text whole.* The workflow and the rules are printed in parts of at most 28,000 characters (`part.py`). The ledger comes as `report --brief` (5.7 KB): tokens per stage and role, escapes by class, open expectations by id and checking point. A review reads the full `report` itself.
4. *Cards are checked before the spawn.* A new tool, `card_check.py` under `tools/`, checks a card's ids, paths, commands and options. The orchestrator writes it at the improvement delta's step 0, tries it on the 15 escaped cards, and runs it on every card from then on. What a card predicts about an outcome stays a reading: it is my rule (a run now plus the change), not a tool's.

**Why.**
- *A figure is a centre, and its correction is the median.* M62 already said so. These are the first medians with enough runs. The loop variable matters because a later loop reads rows a fix moved, and their sources are already half-read. The tool can tell a later loop by `--as`.
- *A bundle settles nothing.* The ledger exists to say which premise held. One clause per expectation, and the command that measures it, make the outcome mean something. They also let whoever reaches the point run it without me.
- *A preview is worse than nothing,* because it looks like the context was given. The fix keeps the skill's purpose and costs about 30,000 tokens a call more in the first request, which the reads it replaces already cost.
- *Cards:* the classes are mechanical, the source is one role, and the cost of a check is one tool. What is judgment stays judgment.

**Lost.**
- *Settling only what bears on the next crate.* The other expectations would stay open with no one to close them. A record nobody can read as settled is the debt the intent forbids.
- *Refitting each role's term (base, reading, own work) apart.* The notes hold only the whole estimate. A per-term refit needs every run's breakdown, for no better centre.
- *Trimming the skill to the intent and the progress file.* The rules in force are what a decision must not contradict. Reading them in every call is the job.
- *A hook that validates cards at write time.* The orchestrator writes cards with Write and Bash alike. A tool it runs before the spawn sees the card as the worker will.

**Confidence.** High on the skill's defect (seen in this call, and in the documentation) and on the ledger change (tried: it refuses an expectation without `measure`, and the ledger was left unchanged). Medium on the factors: E137 and E138 measure them. Medium on `card_check`: E139 measures it on real cards first. `part.py` was tried on the current files (README in two parts of 27,862 and 22,733 bytes, the rules in two). The skill itself is tried at the next call (E142).

**Reopens.** A refitted kind whose median leaves 0.9 to 1.1 again at the next stage's end. A skill section that arrives as a preview. A card escape of a kind `card_check` checks.

## 2026-12-09 · The maintainer confirms the sentence on a defect that comes back, the hook `stop_line.py` and `.worktreeinclude`

*Confirmed by the maintainer (their words: `dev/maintainer/instructions/2026-12-09-erro-que-se-repete.md`), given in the orchestrator's session; the orchestrator wrote the binding text the draft named, at the maintainer's instruction to add it. Binding text: `docs/foundation/maintainer-intent.md` "The result", its last item.*

- **The sentence.** The draft `dev/maintainer/drafts/erro-que-se-repete.md` (the consultant's, from M63) is confirmed without change, and removed. Its text is in the intent, as the draft gave it: "A defect is fixed where it is produced, not only where it shows, and a defect that comes back reopens the fix that let it through: the work learns from each error once." The rule M63 put in the method now rests on the maintainer's intent as well.
- **The hook.** `.claude/hooks/stop_line.py` and its `PostToolUse` entry in `.claude/settings.json` (M62, commit b84c591) stay as the consultant wrote them. Watchers use the report line (`ledger.py watch … --report`) from the improvement delta on.
- **`.worktreeinclude`** (M59, commit 1f7bbae) stays as the consultant wrote it.

## 2026-12-12 · M64 to M66: the plan and the cards hold what is in force, the end-of-stage review in three parts, and the consultant's context by kind of call

*Decided by the consultant (M64, M65, M66, raised by the maintainer on 2026-12-12 and recorded by the orchestrator at a512703; learnings W78 to W80; the three `living-file-drift` escapes of 2026-12-12). Binding text: `docs/workflow/README.md` §1 (what a plan holds), §2 (roles), §5 "Context" (a card's life) and §7 item 2 (the end-of-stage review); `docs/workflow/conformance.md` (its opening, G3, G9, §3, §4 with the release marks, §5); `.claude/agents/coherence-reviewer.md` (new); `docs/workflow/reviews/README.md` (new); `.claude/agents/consultant.md` "What to read for the call"; `.claude/skills/consultant-context/SKILL.md`; `.claude/skills/ferrum-run/SKILL.md` items 2, 4 and 10; `tools/check_refs.py` (`PLAN`, `CARD`) and its row in `tools/README.md`; `docs/parity/ferrum-state/plan.md` and its four cards, rewritten; the repository's `README.md`. Ledger: E70, E95, E142 (results), E143 to E147.*

**What the maintainer saw.** The plan of `ferrum-state` had grown to 231,104 bytes. In it, superseded figures stood beside current ones, corrected rules were kept with their corrections, and closed runs were logged inline. It also named 20 `.scratch/` paths that a clone lacks. The test-writer's card had reached 209,169 bytes, one section appended per run. The repository's `README.md` still said no Rust code existed. `conformance.md` §5 forbade the fixes that the stage's own step 5 made. The review of 2026-12-09 missed all of it, did not review the method as a whole, and E70 was recorded there as confirmed. Each of these repeats the class of the 2026-12-04 escape, so by M63 they reopen M37 (E70) and M46 (E95).

**Where the defect was produced (traced).**
- *The plan.* M38 and M46 made `plan.md` both the binding procedure and the record of what ran. My calls from 2026-11-27 to 2026-12-09 appended each decision to step 5 instead of rewriting the text it changed, and the orchestrator logged run outcomes there. One line of step 5 (e) reached 31,095 bytes. Nothing said what the plan holds, so nothing could fail on it.
- *The cards.* No text said when a run's section leaves its card. The orchestrator appended a section per run (42 in the test-writer's card), and each later run of the role read them all.
- *The review's reach.* README §7 item 2 bounded the end-of-stage reading to "each living file the stage wrote". The stage made `README.md` and `conformance.md` §5 false without writing them. The bound was the defect, not the reader's care.
- *The review's load.* One consultant call (262,868 tokens) held 61 expectations, the refits, the tools and the delta's procedure. The coherence reading came last, and it was done by the agent that wrote most of the text being read. Such a reader reads what was meant, not what is said.
- *The consultant's context.* The 2026-12-09 fix chose the skill's content by what fits inline (`part.py`), not by what a call needs. A crate's question carried the whole workflow, while a method review lacked `evolution.md` and the full ledger.

**Decision 1 (M64): a plan holds the procedure in force, the standing rules and closed summaries; a card holds what its runs share and the runs not yet merged.**
- The plan's three readers are the stage that runs, the later stages of the crate that follow its standing rules, and the next crate's planner. None of them is served by a log: the running stage needs the procedure as it now is, and the later readers need the rules and where to find the history. So a decision rewrites the text it changes. Its reasons go to its record, and a run's outcome goes to its ledger row. At the stage's end its section becomes a summary that names what the stage produced, its decisions and `git show <commit>:<plan>` for its full text.
- A log is not forbidden as such. It belongs where the reader is the one who wants history: the ledger, the decision records, `implementation.md`'s list of changes to checks, and git.
- `ferrum-state`'s plan is rewritten this way, from 231,104 to 45,558 bytes. The full text is at a512703. The standing rules were read against the code and the design while I rewrote them, and seven were stale: the `serde_json` feature rule against Q160, "three" implicit throws against six, steps of U1 and U4 written as future, the trace bullet holding the no-counterpart behavior, the per-behavior count against `design.md` §10, the control run "at each unit's code step", and the improved fixtures given as a fixture directory. `impl_check.units` reads the new table exactly as it read the old one (compared as JSON).
- The four cards are reduced to their headers. The old ones are at a512703.
- `check_refs` gains `PLAN` and `CARD`, which fire on what data can show: a line above 6,000 bytes, a closed section above 5,000, a `.scratch/` path outside the section in force, and a card above 40,000 bytes. They were seen to fail on the plan and cards at a512703 (17 and 4 findings) and to pass on the new ones. The reading of what is stale stays with Decision 2; the check only catches a log's growth.

**Decision 2 (M65): the end-of-stage review is three parts, and the coherence reading is a fresh reader's, over every document a session acts on.**
- *(a) the method*: a consultant call of kind `method`.
- *(b) the coherence sweep*: three `coherence-reviewer` runs in fresh context, one per part (method; roles and tools; crate). Each reads its files whole against the progress files, the verdicts, the rules and every decision since the stage's start, and lists findings with both sides in `docs/workflow/reviews/`.
- *(c) coherence*: a consultant call of kind `coherence`. It classifies the findings, fixes the text it owns or gives it to its producer, reduces the plan and the cards, and checks the release mark.
- *Why an agent, not only a tool.* This is the maintainer's view, and the evidence agrees with it. Of the 13 verified findings of the method sweep below, `check_refs` could catch at most two: a wrong section number and a missing path. The rest are statements whose truth only a reading against the decisions shows. A tool keeps what data decide; the reading is the reviewer's.
- *Why a new agent and not the consultant.* The consultant wrote most of the text and reads what it meant. Its call is also the most expensive context of the work (48 calls of about 190,000 tokens at conformance). A fresh reader with a narrow assignment costs less per file read. The three read-only sweeps of this call cost 42,234, 241,754 and 222,249 tokens. A stage costs tens of millions, so about 500,000 at its end is small against a stale rule acted on for a whole stage.
- *Why three parts.* One reader of about 60 files would cross its budget or read by excerpt. That is the failure W79 names.

**Decision 3: release marks** (raised by the maintainer: no tag, no changelog, version 0.0.0). This is a technical choice and mine. It rests on one assumption about their wishes, stated here: nothing is published to crates.io until the maintainer decides it, so `publish = false` stays.
- A crate gets `0.1.0` at its first accepted verdict. While it is `0.x`, the minor number grows at each restated verdict that changes a behavior or the public API, and the patch number grows at one that changes neither.
- Each crate has a `CHANGELOG.md`, one entry per version: the cm6 release, the verdict's commit and record, and what changed for the person editing and for the calling code.
- The tag is annotated, `<crate>-v<version>`.
- The orchestrator sets the mark from the accepted verdict (`conformance.md` §4). For `ferrum-state` that is `0.1.0` on the floor before the delta's step 0, and `0.2.0` at its restated verdict.
- *Why per crate and 0.x.* The crates are versioned and verified one at a time against different cm6 packages. A workspace-wide number would say nothing about which verdict it marks. 1.0 is the stable-API goal, which the facade carries, so no crate claims it before then.
- *What the maintainer does.* They push tags from their machine (`git push --tags`), since this environment has no credentials.

**Decision 4 (M66): the consultant's context is chosen by kind of call.**
- The skill now loads what every call needs: the intent, the foundation, the decisions in force for code, progress, the ledger's brief, the method questions and the drafts. That is 69,802 characters, against 164,000 before.
- The definition lists what each kind reads whole (`question <crate>`, `plan <crate> <stage>`, `method`, `coherence`, the maintainer). The orchestrator names the kind as the prompt's first word.
- Each report ends with what was read outside the list, so the lists are corrected from use, as the cards are.
- The 2026-12-09 entry rejected "trimming the skill to the intent and the progress file" because the rules in force are what a decision must not contradict. That premise still holds, and this decision keeps it: `decisions.md` stays in every call. The naming and code rules, the crate's design and its standing rules are read whole by the kinds that decide code. Today the design and the standing rules reach no call at all.
- The workflow document now reaches the calls that change the method, together with `evolution.md` and the full ledger, which the old skill did not give them.

**What the sweep found beyond the named cases**, three read-only `Explore` runs over the method documents, the agents, skills and tools, and `ferrum-state`'s documents. Each finding was classified here.
- *Fixed:*
  - the rules loaded through a shell (README §5 and §8 said opposite things; the documentation, `tools-reference.md` "Edit tool behavior", says that a single-file `cat` counts, untried here, while M28 saw scripts and heredocs load none);
  - `#[ignore]` (G3 against M52);
  - the roles table, which lacked `rechecker` and `translator`, and the re-check given to "a verifier";
  - E58 cited as if still open;
  - the conformance outputs, which named files that are not written;
  - `raw/contracts.jsonl` missing from `specification.md` §4;
  - two section pointers (`specification.md` S1's, `rust-crates.md` Tests 6);
  - `TaskStop` called untried;
  - resuming a worker (a usage limit against a stop line);
  - `evolution.md`'s review points;
  - the root `README.md` and the foundation's status;
  - the multiplier 1.09 against the tool's 1.72 (M55);
  - a cell outside the `spec_check` row;
  - `cargo fmt` and the ignored tests missing from the hand-off and G9;
  - the PROGRESS check's description;
  - the verification loop's cost, given as 7.9 million in one file and 7.66 million in another;
  - `/ferrum-run` item 2, which still had the merge check M42 replaced;
  - the `ferrum` skill, which still said there was no code and that D1 to D8 were open;
  - the rechecker's hook, which let Bash read `recheck-round.jsonl` and `recheck-i.jsonl` (run before the fix: allowed; after: refused);
  - `tools/mir_graph.py` without a row;
  - `ledger.py`'s and `conf_check.py`'s usage lines, which lacked options in use;
  - `setup_harness.py`'s "main session only";
  - the consultant's own wording of the 1,000,000-token point;
  - `spec-auditor`'s "tokens if known";
  - two lines of the orchestrator's notes that the workflow already holds;
  - `/ferrum-run`'s ledger section, which arrived as a 2 KB preview (60,091 characters) and is now `--brief`;
  - in `ferrum-state`: `design.md`'s improvement count, the 47 implicit throws (now 49), the per-behavior count, the stale D list, two missing public items and the G1 pointer.
- *Given to the delta's step 4* (the restated verdict, the orchestrator's): G8's count needs its threshold (9 of 242 above 0.1, 2 above 0.25); G5's evidence cites salts 1 to 62 for 63 to 124; rows of `conformance/README.md` read `.scratch/` inputs written by another row or by no named command; and G8, G9 and G10 ran before the verdict's code 48e7422. They run again there.
- *Rejected, with the reason:*
  - the `.scratch/` outputs of tools that a command rebuilds (README §5 "Where" allows them);
  - a merge's `.scratch/` lines inside one step;
  - dated figures given as dated (the 4,950 fixtures probe, "at 658d643");
  - the decision records' own pointers (records keep the references of their date);
  - the rechecker's "step 4" (suspected only);
  - the re-check minimum per kind (left to `ferrum-view`'s plan, where M33 already sets 20 per class);
  - the foundation's "(before any implementation)" (it says when the decisions must be taken, which stays true);
  - the crate README's `Send + Sync` (D6 classes the five types as not values);
  - the README rows that list fewer options than their tools: one sentence now makes each docstring the reference, rather than copying it again into a second place to drift.
- *Not a defect:* the 2026-12-09 confirmation whose binding text the orchestrator wrote. The maintainer instructed it, and the entry says so.

**Lost.**
- *A tool as the main answer to stale text.* It catches size and paths. It cannot know that a rule contradicts a later decision.
- *The consultant reading everything at the end of a stage.* The writer reads its own meaning, and it is the costliest reader.
- *One reviewer for all documents.* Over budget, or reading by excerpt.
- *Keeping the plan's history in a separate log file beside it.* Git already holds it exactly, and a second log drifts too.
- *A workspace version.*
- *Asking the maintainer to choose the version scheme.* It is a mechanism; their part is publication, which nothing changes.
- *Keeping `part.py` for the workflow.* That keeps transport where the need is per kind. `part.py` stays for the two core files that may grow past the inline limit.

**Confidence.**
- High on Decisions 1 and 2's diagnosis: traced to commits and the README's bound, and seen in the sweep.
- Medium on the sweep's yield per cost. E144 and E145 measure it.
- High on Decision 3. Only the assumption about publication is the maintainer's.
- Medium on Decision 4's lists. E146 and E147 measure them.

**Reopens.**
- A living-file-drift escape in a document a reviewer's part names, found after a sweep that read it.
- A sweep whose kept findings are none at two stage ends in a row.
- A call that decided wrongly for lack of a file its kind's list omits.
- The maintainer wanting crates published, or a single version.

## 2026-12-12 · M67: a consultant call records each decision as it reaches it

**Question (M67, the stop-loss of `ferrum-state`'s delta step 2).** Two `question ferrum-state` calls of step 2 reached their report lines with nothing recorded: the first (386,251 tokens against 250,000) decided every row, Q195 to Q199, step 3's order and figure, and wrote nothing; the second (189,930 against 120,000), a fresh call to record that account, found three of its decisions that the gates' tools would refuse, and wrote nothing either. The decisions existed only in two accounts under `.scratch/`. How does step 2's record get written, by whom, at what price, and what does the case show about the method?

**Decision.**
1. *Step 2 is recorded by this call,* from the two accounts, with corrections A, B and C as the second states them: commit 36e431e (record: `docs/decisions/ferrum-state.md`, "The improvement delta's step 2"). Step 3 starts from `plan.md` "Improvement delta" step 3 with no other call. Price: this call; no fresh run.
2. *A consultant call records as it decides.* `.claude/agents/consultant.md` "Recording" gains "Record as you decide": each decision, or batch sharing its reasoning, is written and committed before the next is taken up.
3. *The report line tells the consultant to record what it has reached.* `tools/ledger.py` `REPORT_LINE`, the text `.claude/hooks/stop_line.py` gives every run at its line, gains one line for a run whose output is a record: a decision already reached counts as written work; record and commit it, and take up nothing new. It said "start no new item and no new edit", which a consultant reads as "write nothing", since its writing is the record itself.
4. *The stop-loss text says what an account of a consultant call is* (`docs/workflow/README.md` §5, "The account, acted on with no consultant call"): items not started are decisions not reached, for a fresh call priced from them; unrecorded decisions go to the method call the stop-loss raises, which records them.
5. *A `plan`-kind call reads the tool that reads each output it prescribes* (`.claude/agents/consultant.md`, "What to read for the call"), and a call that settles what a later step does is of that kind. The second call's three corrections all came from reading `tools/impl_check.py` `improved_counts` and `tools/conf_check.py` `g6`; both step 2 calls read those tools outside their kind's list, which is E147's trigger, and M66's record named "a call that decided wrongly for lack of a file its kind's list omits" as what reopens its lists.
6. *E146's replacement.* The first request measured 42,326 against the 40,000 E146 expected (78,592 before M66): the change is kept and E146 settled as revised; the brief report now prints only escape classes with more than one escape or one not low, and a count of the rest (6,184 to 4,928 bytes on `ferrum-state`, tried).
7. *A friction kind* in `docs/workflow/evolution.md` §3: work held in a context instead of a file.

**Why.**
- *Why this call records, not a third fresh call.* The decisions are the consultant's and were already checked twice; a third call would pay the same base and the same reading again (each call re-read what the account held: the first re-derived `state.imp.001` after a compaction, the second read 69 KB of facts files to write notes). What remained was writing, and this call already held the method context needed to judge the accounts. Re-deriving the decisions was not repeated: the accounts' reasoning, with the second call's tool readings, is the evidence, and the gates of step 3 will check every row's reference by running it.
- *Why the cause is the call's shape, not its price.* Step 2's plan said "in one call", and the delta's procedure record lost "one call per row" on the ground that one call for all is cheaper (`docs/decisions/ferrum-state.md`, "The improvement delta's procedure"). That held only if the call wrote as it went; it did not, because nothing told it to, and the report-line message told it to stop writing. A larger estimate would not have saved it: the first call compacted and re-derived, and a call that writes at its end loses everything to any stop. Recording per decision makes a stop cost only what was not reached, whatever the estimate.
- *Why the tools in the `plan` kind.* The three wrong decisions were of the class an earlier fix had covered only by a line of my memory ("a predicted check outcome is written from a run of the check now"), which a call does not act on when it is not predicting an outcome but prescribing a step a tool will gate. Text every `plan` call loads binds; a memory line did not (M63: a repetition reopens the earlier fix).

**Lost.**
- *A third fresh `question` call with both accounts as its card.* It would cost another base and its reading for the same writing; and it could stop again, which would be the third run of one assignment.
- *The orchestrator writes the record from the accounts.* Only the consultant records decisions (`docs/workflow/README.md` §3), and three of them needed judgment to correct.
- *Splitting every decision step into one call per item.* Pays the base per item; recording as it goes gives the same safety at one base.
- *Undoing M66 for E146.* It halved the first request; the line was a guess.

**Confidence.** High on recording this step here and on the cause (traced to the plan's wording, the message text and both accounts). Medium on whether the message's new line is read as meant by a call already at 1.5 times its estimate with several decisions unrecorded: recording them may push it toward its ceiling. E150 measures it, and with item 2 that case should be rare.

**Reopens.** A consultant call that ends with a decision reached and not committed (E150); a call that records at its line and reaches its ceiling; an escape whose cause is a gate refusing what a consultant step prescribed (E151).

## 2026-12-12 · M68: a committed check cites only what a clone holds

**Question.** M68 (`docs/workflow/questions.md`): the card of `ferrum-state`'s delta step 3 T1 gave a written test's values from a script and outputs the orchestrator had run under `.scratch/`, and six earlier test comments cite `.scratch/` files (`written_text.rs:538`, `:630`, `written_state.rs:1454`, `written_change.rs:896`, `:925`, `:975`). No tool reads a test's cited sources or a card's inputs against what a clone holds.

**Decision** [high].
- *At the write:* `impl_check tree` (and so `handoff`) fails on any `.scratch/` path in a file of the crate (`.rs`, `.toml`, `.md`), with the rule and where the source goes in its message. Tried at 2d59a42: it names exactly the six lines and nothing else.
- *Before the spawn:* `card_check` fails a test-writer's card that names a `.scratch/` path which exists already: made before the card, it is an input a clone lacks, not the run's own scratch. Tried: T1's card at 818586a fails on its two inputs; the current cards pass. Other roles' cards keep `.scratch/` inputs (a verifier's probe outputs handed to an implementer, a tool's trial input): their outputs are not checks whose values rest on them, and the tree check still catches a citation that reaches the crate.
- *The six:* each is provenance, not a source of values. Read one by one: `written_text.rs:538` copies C1's generator into the test and derives its expected values from cm6's `eq` (string equality); `:630` and `written_change.rs:925` build P1's text in the test and assert D17's panic; `written_change.rs:896` takes its value from `values.out` (committed) and only names where C2r found the case; `:975` builds its input; `written_state.rs:1454` builds T3's inputs and takes its results from the row. So no value needs a committed script; each comment is rewritten to cite the conformance line or decision it already names beside it. Batch A's test-writer does it first (`plan.md` "Improvement delta" step 3 item 2); `tree` fails on them until then, the exact failing set the orchestrator names in every card before that commit.
- *Not reached:* `verification.md` and `conformance/README.md` cite `.scratch/` probes (27 and 11 lines). A verifier's probe is a reproduction for the finding's reader, and its finding is closed by a fix and a check that runs from committed inputs; the record a verdict rests on is held to committed inputs by step 4 of the delta's plan. They stay as they are.

**Why.** A test whose cited source no clone holds cannot have its values re-derived by a later session or a verifier: the evidence then rests on the comment. The rule already bound the test-writer (`.claude/agents/test-writer.md`), and it lost because the card is the orchestrator's and no check read either; a rule that binds is a check at the write (M46). The tree check sees the outcome whatever the card did; the card check stops the cause one step earlier, where the orchestrator computes values itself.

**Lost.** *A rule in the orchestrator's skill alone:* skill text does not bind a running session (M46). *Committing every scratch probe the six name:* they hold no value the tests rest on, and the probes are large (P1's builds a 2^62-byte text).

**Confidence.** High. **Reopens.** A test whose value can only come from an uncommitted probe; a card of another role that hands values through `.scratch/`.

**Binding text.** `tools/impl_check.py` (`tree_checks`); `tools/card_check.py`; their rows in `tools/README.md`; `docs/parity/ferrum-state/plan.md` "Improvement delta" step 3 item 2. Measured by E152.

## 2026-12-12 · M69: what a card listed by hand becomes data, and a deviation line is written from runs

**Question.** M69 (`docs/workflow/questions.md`), from the pilot of `ferrum-state`'s improvement delta: the card of I1 listed by hand the public items the `cm6 deviation:` line of `state.imp.001` goes on and left out `try_find_column`, repeating the escape of 2026-12-09 (14 public items without their line, class "annotation rule checked at least once per row, not on each item that shows the difference", no fix recorded); it asked `impl_check code`, which failed on a test ignored with its reason; four of the five deviation lines I1 wrote stated cases the row does not make or left out its limit, repeating the 2026-12-09 class "a condition paraphrased from cm6's code instead of read from it"; and no fixture or test held CR LF with `include_extending == false`, which only mutation found. Nine rows of batches A and B change behavior through code several public items reach.

**Decision** [high for 1, 3, 4; medium-high for 2].
1. *The items a line goes on are data.* `conf_check g6 --row <id> --changed <rev>` lists the public functions whose body reaches, on the compiler's call graph (`tools/mir_graph.py`, the graph `panics --reach` builds), a function whose lines the diff from `<rev>` touches, and fails on each that neither carries a `cm6 deviation:` line naming the row nor is listed in `conformance/delta/<row dir>/unmarked.txt` with why its calls cannot show the difference (the implementer's judgment, which the verifier reads). The card gives the tool's list; the implementer runs it before reporting; the gate runs it per row. Prototyped at 2d59a42 (`.scratch/delta/step3/pilot-review/reach_probe.py`): the public functions reaching `cluster_break` are exactly `find_cluster_break`, `count_column`, `find_column`, `try_find_column` and `EditorState::word_at`. The orchestrator writes the option before batch A's code step and tries it at 6c79c13 (it must fail on `try_find_column` alone) and 18c511e (passes).
2. *The checks a step runs* are the plan step's, copied into the card; the false failure was the tool's: `impl_check code` now treats a test ignored with its reason as `handoff` does (a check `handoff` runs in a release build), not as a failure. Tried at 2d59a42: `impl_check ferrum-state code text --since 6aaba4a`, the command of I1's card, ends "checks passed" and prints `text_append_past_isize_max_panics_needs_7_gb` as ignored with a reason, run by `handoff`.
3. *A deviation line is written from runs.* `.claude/agents/implementer.md` gains the rule, as M57 gave it for `# Panics`: for each kind of input a line says differs, one input where cm6 and cm6 under the row's patch differ, and for each limit one input at it where they agree, listed with results in the report; `oracle_patch run` takes an improvement row id and `--plain` so that the implementer runs both from one script. The verifier still reads every line.
4. *Each clause of `better` has a case.* The spec-auditor's report names, per clause of the row's `better`, one improved fixture whose input is a case of it, or "none"; each "none" gets a written test from a script run under the patch, committed under `written/` (`plan.md` "Improvement delta" step 3 items 1 and 2).

**Why.**
- *1.* Which public items reach a changed function is a fact of the code; written by hand it was wrong twice, once on 14 items. Whether a reaching item shows the difference needs judgment, so the tool forces it to be written per item instead of letting one line pass for the row, which is what `g6` allowed. The compiler's graph, not a walk by name, is the precedent for which function calls which (2026-11-27).
- *2.* A worker that runs the check its card names, and sees it fail on something no defect causes, spends its run proving that; making `code` agree with `handoff` removes the false failure for every later card. Checking that a card's commands are a plan step's would need the plan in a form a tool parses; not worth it for one escape, medium-high because a second one would reopen it.
- *3.* A line is read by an application developer as the contract of the difference; written from prose, it overstated it four times in five. M57's rule for `# Panics` (probe each side of a condition) closed the same class there.
- *4.* The committed fixtures come from generators written for cm6's behavior, so they may never draw the input an improvement changes; G5 under the patch uses the same generators. Only mutation, after the code, saw the gap; naming a case per clause moves the finding before the tests.

**Lost.** *A longer hand list in the card:* the same error, by the same hand. *`g6` failing on every reaching item without an exception file:* a refactored helper would force false lines. *Leaving the gap to mutation:* it found it, but after the code and only where a mutant survived.

**Confidence.** As marked. **Reopens.** A reaching item the tool misses or adds through the graph's rules for `dyn Fn`; a batch whose cards still list items by hand; a deviation line the verifier finds wrong with probes listed.

**Binding text.** `docs/parity/ferrum-state/plan.md` "Improvement delta" step 3 items 1 to 4; `.claude/agents/implementer.md`; `tools/impl_check.py` (`code`); the options of `conf_check g6` and `oracle_patch run` the orchestrator writes, with their `tools/README.md` rows. Measured by E153.

## 2026-12-13 · M70: the release mark becomes a GitHub release, and who pushes

**Question (M70, `docs/workflow/questions.md`, with the maintainer's answer of 2026-12-13: `dev/maintainer/instructions/2026-12-13-tag-release-e-push.md`).** The maintainer pushed `ferrum-state-v0.1.0` and found it bare (its message `0.1.0 · 2026-12-12` and nothing else), found nothing in their folder saying to push it, and asked whether there would be releases. Their answer: nobody has used the tag yet; they want releases; "only the maintainer pushes" holds only on their local machine, since cloud sessions push, and a local session should end with the git commands to paste. The directive is theirs (what they want: releases, and how pushing works on their machines); how it is carried out is mine.

**Decision** [high on what is made and where; medium on the workflow's first run, which nothing here can try].
1. *A release is made for every changelog entry, by GitHub, from committed data.* `tools/release.py` (new) reads each `crates/*/CHANGELOG.md` entry; the commit that added its heading, which must hold the version in the crate's `Cargo.toml`, is the tag's commit; the tag's message is the whole entry; the release's title is `<crate> <version>` and its notes the entry, marked a pre-release while the version is `0.x`. `.github/workflows/release.yml` runs `release.py publish` on every push to `main` and by hand (`workflow_dispatch`). It makes what is absent, and never moves a tag: one that exists with another commit or message fails the run, visibly. `release.py plan` shows in any session what it would make.
2. *No session makes or pushes a tag.* `docs/workflow/conformance.md` §4: the orchestrator writes the version and the entry in one commit; the tag and the release follow from the push.
3. *0.1.0 is made again, once.* The bare tag is deleted locally and on GitHub by the maintainer's commands, then the workflow's first run makes it again at the same commit (619f903) with the entry as its message, and its release. The session that writes the workflow gives the commands in its last message (`plan.md` "Improvement delta", "The release workflow").
4. *Who pushes* (`docs/workflow/README.md` §5 "Commits"; skill items 6 and 9): the session pushes the branch where it holds git credentials (the cloud); where it holds none (the local sandbox) its last message ends with the commands to paste. The orchestrator's note of the same practice leaves `.claude/skills/ferrum-run/notes.md`: it is now method, in the workflow.
5. *The maintainer's folder says it* (`dev/maintainer/README.md`, "Enviar ao GitHub, versões e releases").
6. *Written and tried in this call.* `plan` on this tree: `ferrum-state-v0.1.0: commit 619f903; local tag differs: its message is not the entry; remote tag at its commit`. `publish` in a throwaway clone (a bare copy as `origin`, a stub for `gh`): it fails while the bare tag exists; with it deleted it makes the tag at 619f903 with the entry as its message, pushes it, and calls `gh release create ferrum-state-v0.1.0 --verify-tag --title 'ferrum-state 0.1.0' --notes-file - --prerelease` with the entry; run again, it leaves the tag.

**Why.**
- *Why GitHub makes the tag.* The Claude Code cloud environment's GitHub proxy "rejects branch deletions and pushes of anything other than a branch, such as a tag" (`mirrors/claude-code-docs/en/cloud-environments.md`, "GitHub proxy"), and the local sandbox has no git credentials (`/etc/claude-code/CLAUDE.md`). So a tag made by a session reaches GitHub only through the maintainer's own terminal, and a tag made in a cloud session is lost with its machine. The pushed branch reaches GitHub from both places, and a workflow on it holds the repository's own token. What the tag marks (the commit that adds the entry) and what it says (the entry) are both determined by committed data, so a tool computes them; no one types them (`docs/foundation/maintainer-intent.md`, "Each kind of work goes to what does it best").
- *Why the entry is the message and the notes.* The entry was written for exactly this reader: the cm6 release, the verdict's commit and record, and what changed for the person editing and for the calling code (`conformance.md` §4). A second text would be a second description that goes stale (`docs/workflow/evolution.md` §5).
- *Why a pre-release.* Until the facade's first release the public API of every foundation crate is provisional (`docs/workflow/README.md` §4); GitHub's pre-release mark says so to whoever finds the page, which is what `.claude/rules/writing.md` "Goals and claims" asks of any claim.
- *Why re-making 0.1.0 costs nothing now.* Rewriting a pushed tag changes it for everyone who fetched it; the maintainer states nobody has. Leaving it bare beside annotated later tags would keep one release mark unlike the others for no one's benefit.

**Lost.**
- *The orchestrator tags and the maintainer pushes the tag* (the old text): it fails in a cloud session (the proxy) and leaves releases to be made by hand; the maintainer would need `gh` and credentials, which this setup cannot assume.
- *A session makes the release through the REST API from the cloud* (`gh api` goes through the proxy): not tried, it does not work locally, and whether the proxy lets an API call create a tag ref is not documented.
- *Only a release for the existing tag, the tag left bare*: one inconsistent mark, kept for nothing.
- *Release notes written apart from the changelog*: a second description of the same change.

**Confidence.** High on the design and on re-making 0.1.0. Medium on the first run: GitHub Actions may be disabled on the repository, and a push that adds a workflow file needs credentials with GitHub's `workflow` scope; both fail visibly at the maintainer's push, and E157 measures it.

**Reopens.** The workflow cannot run on the repository; a release appears with notes that differ from the entry; a version whose entry is edited after its release (the workflow does not update a release, by design: a changed entry is a question).

**Binding text.** `docs/workflow/conformance.md` §4; `docs/workflow/README.md` §5 "Commits"; `.claude/skills/ferrum-run/SKILL.md` items 6 and 9; `docs/parity/ferrum-state/plan.md` "Improvement delta" (before step 0, "The release workflow", step 5); `dev/maintainer/README.md`; `tools/release.py`, `.github/workflows/release.yml` and their `tools/README.md` row. Measured by E157.

## 2026-12-13 · M71: a card states what a run determines only as that run's output

**Question (M71, `docs/workflow/questions.md`).** TA3's card (82e23cf) said both `.019` tests of TA2 fail until the code, and one passes by design; IA's card (9a37101) said the only failures at its base were one written test and the replay, and two more failed. Each worker found it. The first escape was recorded `fix=cause` with nothing changed, and the defect came back a day later. Q207 (2026-12-13) gave a batch's implementer and verifier cards the base's list from `impl_check row-gate` with no row; the general rule was left for this call.

**Decision** [high on the rule; medium-high that the check's wording catches prose claims without false findings, which its trial settles].
1. *The rule* (`docs/workflow/README.md` §5 "Context"): a card states what a run determines (a list or count of failing tests, mismatches, fixtures, items) only as that run's output, with its command and its commit, run at the card's base; never from a report or memory. What the worker's own change will make fail or pass is not listed: the card states the rule and the worker reports what ran.
2. *The base's failing tests in every test-writer, implementer and verifier card*, as `row-gate` prints them with no row, inside a batch and outside it (no `--later`: list only).
3. *A check binds it* (`card_check` `base`): such a card without the block fails; a block run at a commit whose crate, fixtures or rows differ from the card's base fails; a line outside the block that states which tests fail at the base fails. The orchestrator writes it before batch B's first card, with the trial in `plan.md` "Improvement delta" ("The base's failing tests in a card").
4. *The escapes' records.* TA3's escape row said `fix=cause` with no change; IA's names M71. This decision is the fix of both; E158 measures it.

**Why.**
- *What the list is for.* A worker tells a failure its change causes from one that was there. A wrong list either sends it after a failure that is not its own or lets one it caused pass as expected. Both workers checked here; a worker that trusts its card would not.
- *Why the cause is the card's source, not care.* Both cards copied a list from an earlier report (TA2's) instead of running the suite at the base. It is the third time a card listed by hand what a run determines (M69: the items of a deviation line; Q206: the tests a row breaks). Each time, the answer that held was to make the list a tool's output; a rule the orchestrator reads once at session start does not bind its next card (M46), a check before the spawn does.
- *Why always a block, not only when the card states failures.* Requiring the block only where the card mentions failures would make the check depend on recognising prose, which is where the defect lives. Every card of these three roles has a worker that runs the tests, so the list is always useful, and the run costs about 90 seconds of machine time and no tokens.
- *Why the prose check as well.* A list written by hand beside a correct block would still mislead; the trial shows whether a wording rule finds the two escapes without flagging the cards' other uses of "fail" (tools that fail on later rows, for example).

**Lost.**
- *A sentence in the skill or the card template only:* the first escape's record already said the cause was fixed by care, and it came back (M63).
- *The worker runs the base itself and the card states nothing:* each worker would pay for and interpret the same run, and a verifier would read a base the card does not fix; the tool's block costs nothing to read and is the same for every reader.
- *`card_check` re-running the suite:* the commit comparison shows staleness for the files the suite reads, without a build per card check.

**Confidence.** As marked. **Reopens.** A card of these roles whose base list is wrong with the check passing; a `base` finding the orchestrator judges false (raised as a method question).

**Binding text.** `docs/workflow/README.md` §5 "Context"; `docs/parity/ferrum-state/plan.md` "Improvement delta" step 3 item 4 and "The base's failing tests in a card"; `tools/card_check.py` and `tools/impl_check.py` (`row-gate`) with their `tools/README.md` rows, as the orchestrator writes them. Measured by E158.

## 2026-12-13 · The method review at 1,000,000 tokens of worker runs (`ferrum-state`'s improvement delta, step 3)

**What was reviewed.** The runs since the last review (M67, 2026-12-12): the pilot of `state.imp.001` and batch A to its code commits, 1,322,000 tokens of workers and 886,000 of the consultant (`python3 tools/ledger.py report ferrum-state`, rows from "step 3 pilot R1 reference" to "step 3 batch A, Q207"); the open questions M70 and M71 (decided in the two entries before this one); the expectations whose point was reached.

**Where the tokens went.**
- *Workers ran close to their estimates:* R1 0.56, T1 0.80, I1 0.76, V1 1.53, RA 0.74, TA1 1.05, RA2 0.97, TA2 0.95, TA3 0.73, IA 0.95. The spec-auditor runs came in under (median 0.74 of three), which is E137's to weigh at its point, not a refit now (M62).
- *The consultant was 40 percent of the period.* Batch A needed four calls between its references and its code (649,040 tokens), which the step's figure of 2.55 million had not priced: Q202 and Q205 corrected text of mine (a row's behaviors listed without a run, a rule written from the one case seen), Q206 a gap no step covered (the tests a row's code breaks), Q207 the gates of a batch, which a pilot of one row could not show. Each call on one question cost about 145,000, at an estimate of 100,000 for three of them.

**Which step made the defects found since.** Twelve escapes: six in cards the orchestrator wrote (R1's command, T1's scratch input, I1's item list, TA2's tests, TA3's and IA's base failures), three in my text (a row's reference domain, a row's behaviors, Q202's rule), one in a tool, one in deviation lines, one check gap. Every card escape was a claim a run determines, written by hand; M68, M69, Q206 and M71 each turned one such claim into a tool's output with a check before the spawn. Mine were each a list or a domain written from the case in view, not from a run or from every way the thing reaches the gates; my memory carries the precedent (M63, "a reason to re-check").

**Decision.**
1. *Step 3's figure becomes 3.8 million* (`docs/parity/ferrum-state/plan.md` step 3), from what ran and what is left, with one consultant call priced for batch B (the one item 1 already names) and a single-question call priced at 150,000. The step stays under the 1.5 times of `docs/workflow/README.md` §5 with this figure, so no stop-loss question arises; batch B's calls are measured by E159.
2. *A pilot has the shape of the runs it stands for* (`docs/workflow/README.md` §1, "Crates and stages"): where a plan runs units in batches, the pilot is a batch of two or more.
3. *Expectations settled:* E152, E154 and E155 partial (the ledger rows of this date say what came in and what stays open). E132's clause on workers is not settled: V1 passed its report line near its end and its note does not say whether it ended with the account.

**Why.**
- *Why revise the figure rather than raise a stop-loss.* The figure was written before batch A's questions could be listed (Q182: a figure written before its input is listed is a guess, corrected from the input). The calls bought fixes that hold for batch B and for `ferrum-view` (row-gate, the written scripts under a patch, the replaced-row rule), so they are not waste to be stopped; what was wrong was the price.
- *Why the pilot rule.* Q207 was a question only several rows in one batch raise (a row's commit with later rows adopted and not coded). The pilot of one row could not raise it, so it surfaced mid-batch, after `run.sh` had read its gates by hand. Piloting a batch moves the same question to the pilot review, where the plan is meant to change. The cost is a second unit in the pilot, which runs anyway.
- *Why no change to the consultant's reading.* Each single-question call reads the plan's delta section (about 35,000 bytes), the design and the crate's records it needs; E147 measures the lists at the delta's end, and nothing here shows a read that no decision used.

**Lost.** *A stop-loss question on step 3:* the step is not over 1.5 times its corrected figure, and nothing would be decided that this review does not. *Batching the consultant's questions of a batch into one call:* they arose one after another (Q205 before the implementer's card, Q206 from TA2's run, Q207 from the gates), each blocking the next step.

**Confidence.** High on the figure as arithmetic; medium on batch B needing one call only. **Reopens.** Batch B needing more than one consultant call before its closing call (E159).

## 2026-12-13 · The method review at the second 1,000,000 tokens of `ferrum-state`'s improvement delta, step 3; M74

**Question.** The review at the step boundary after 1,268,800 tokens of worker runs since the last one (verifier VA 286,727; RB 236,414; RB2 260,519; RB3 183,172; TB1 191,992; RB4 109,976), held by the call on Q218 and Q219 (`docs/workflow/README.md` §7 item 2). Batch B's references went through four spec-auditor runs and four consultant calls. M72 to M75 were queued for the closing call, and whether to take any of them now was mine to decide.

**Where the tokens went.** Batch B has spent 1,630,114 tokens to RB4. Of these, 790,081 went to the references of five rows (RB to RB4) and 648,041 to three consultant calls, before this one. Batch A's references cost 191,008 in two runs and one call of 210,184. The defects that made each run after RB were these: Q211 (RB's patches reached input D12 excludes), Q213 (`.016`'s `better` read only inside the document), Q216 and Q217 (the domain stated by two examples), and Q218 and Q219 (my own reference text and my rule's wording). Every one of them was made in a consultant call or in the reference rule it wrote, and every one was found by the next spec-auditor's run of cm6 or by the shown list. The producing step was mine, and the step that found them worked.

**Decision.**
1. *E159 is refuted, and step 3's figure becomes 5.6 million* (`plan.md` step 3). It is computed from the 4,350,170 tokens that ran and the five runs and calls that remain. E163 measures it, with no consultant call priced between this call and the closing one.
2. *The author of a reference runs one call per value read and per class of D12, before committing* (`docs/workflow/README.md` §1, and `plan.md` step 3 item 1 for `ferrum-state`). This is the probe RB4 ran (`outside.ts`), which found Q218. It goes in the general rule because `ferrum-view`'s first references will be written from it.
3. *M74 is decided now.* `tools/check_refs.py` gets `PYDUP`: a file of `tools/` or `.claude/hooks/` that defines a top-level function or class name twice, assigns a name it also defines, or does not parse. The orchestrator already runs that check on what it writes, so the duplicate is found before the tool runs. It was tried on a copy of `impl_check.py` with M74's `shown` appended (three findings), and on a file that does not parse (one finding). The tree gives 0 findings. E164 measures it.
4. *M72, M73 and M75 stay with the closing call.* None of them blocks batch B. M72's line is fixed by the implementer's card, M73's report is due at the end of the delta, and `run4.sh` holds a working arrangement for M75. Deciding them now would read their files twice.
5. *M76 is raised*, for the closing call together with M75: the stop-loss of a third round or a third failure was passed twice in batch B.

**Why.**
- *Why revise the figure rather than stop the step.* What remains is the batch's tests, code, verifier and gates, which are priced from runs of the same kind. The references have converged: RB4's two questions changed no patch. A stop-loss call would decide nothing this one does not.
- *Why M74 now.* A redefined name with the same signature would make a check run other code and pass silently. That is an error nobody would see, which is the case where a tool pays whatever the count (`docs/workflow/evolution.md` §5 "Weigh it"). The check is an AST scan inside a check that already runs at every write. It cost one edit and two trials, and batch B's closing steps still edit tools (`oracle_patch.py`'s `RUN_ROWS`).
- *Why the probe goes to the author and not to a tool.* Building a call that reaches the changed lines with one value out of the domain needs a constructed object and a reading of cm6's code (RB4's `outside.ts` and `built.ts` are about 20 lines each). The tool already guards what has a consequence for the proof: the shown list fails a fixture moved only on calls that are left out.

**Lost.**
- *A stop-loss question on step 3.* It would decide nothing that this review does not.
- *A hook at Edit and Write of a tool, instead of `check_refs`.* A shell edit (a heredoc, `sed`) does not trigger it, and the orchestrator edits tools that way too. `check_refs` sees the file whatever wrote it.
- *Taking M75 now.* It would change nothing that batch B's per-row gates need.

**Confidence.** High on the figure as arithmetic and on `PYDUP` (both tried). Medium on the probe rule closing the class: it has caught the class once (RB4). **Reopens.** A domain escape in a reference committed after this date (E162). A redefined name that `PYDUP` did not report (E164).

**Binding text.** `plan.md` step 3's figure and item 1; `docs/workflow/README.md` §1 "The reference of an adopted improvement"; `tools/check_refs.py` `PYDUP` and its row in `tools/README.md`; `docs/workflow/questions.md` (M74 removed, M76 added).

## 2026-12-13 · M77: the items a change reaches through a closure or a trait object come from the graph

**Question.** M77 (`docs/workflow/questions.md`): `state.imp.012` changes the `tabSize` facet's combine, a closure inside the initializer of the static `BUILTINS` (`crates/ferrum-state/src/facet.rs:127-128`), which a facet calls through `Box<dyn CombineFn>` (`:255`). `conf_check g6 --row` seeded the call graph only from `fn` spans and printed an empty list, so plan step 3 item 3 (the list from the tool, never by hand, M69) and `g6`'s "every adopted `replaces` row is named" could not both hold. The orchestrator's fix 3fe5ab7 made a touched non-blank line outside every function fail.

**Decision** [high on the graph rule and the seeding; medium-high on the escape for a line no body holds].
1. *A touched line seeds the innermost MIR body that holds it*, a closure included, one in a static's initializer too: `mir_graph` already gives that body (`site_node`, the one `panics --reach` uses), so `g6_reach` asks it instead of the enclosing `fn`.
2. *A call of a trait object's own method reaches every impl of that method in the crate* (`<dyn FacetOps as FacetOps>::combine`), as a call on a type parameter already does. Measured at 3fe5ab7: the crate makes 8 such calls, all on `dyn FacetOps`, and none was resolved, so nothing reached `TypedFacet::combine`, and through it no combine closure.
3. *What seeds nothing is said.* A blank, comment or `use` line, a `.rs` line in a `#[cfg(test)]` or `__test` module, and a file under `src/` that is not `.rs` seed nothing. A hunk that removes code seeds the body holding both lines around it, else it is printed (its callers changed too, or the build fails). A line of code no body holds (a `const`, a field, an attribute) fails unless `unmarked.txt` lists it as `src/<file>:<line> - <reason>`, which the verifier reads. A touched body no public function reaches fails: it is either dead or a call the graph does not resolve, and either is a finding.

**Why.**
- The question is not "how does an indirect call count" but "which public calls can show the difference", which is a fact of the code. The graph already holds closures and resolves `dyn Fn` calls by signature; only the seeding and one class of call were missing. With both, the `tabSize` combine is reached by 24 public functions: `EditorState::create`, `from_json`, `Transaction::state` and `reconfigured`, which can show the refusal, and others that read a facet of a state already built, plus `Facet::define`, `Facet::from` and `StateField::define`, which force the built-ins and so name the closure. The implementer judges each, as M69 asks: a line, or a reason in `unmarked.txt`. That is the over-approximation M69 chose against a hand list that was wrong twice.
- 3fe5ab7 closed the silent pass but would have failed every row's gate on its own `cm6 deviation:` line (a doc comment is a non-blank line outside every function), on a `use` line and on `src/README.md`: tried on a seeded doc line for `state.imp.002` and on 18c511e, 43 false findings there (ledger escape of 2026-12-13, class tool). The rule here keeps its point (nothing a change touches is silently left out) without those.
- Tried 2026-12-13 on real data: the seeds of M77 in `make_categorizer`, `from_json` and `PartialCursor` give the lists the orchestrator recorded; M69's trial gives its result again (at 6c79c13 it fails on `try_find_column` alone, at 18c511e it passes with the same five); at batch A's code commits 4f96503, 0d62eec, 1f8a0d6 and 4a28aa6 the rows' runs find no public item they lacked; a changed `const` fails, and passes listed; `panics --reach` at 3fe5ab7 prints the same output with the new rule as without.

**Lost.** *A card listing the items for `.012` by hand* (the question's only other way through): the error M69 removed. *Seeding a static's initializer as a whole, with an edge from every function that reads the static:* `BUILTINS` is read by most of the crate, and reading a facet's definition does not call its combine. *Resolving which closure a `dyn CombineFn` holds:* the graph would need data flow, for a precision that only shortens a list whose extra items each take one line of judgment. *Failing on every line outside a body with no escape:* a new field or `Error` variant would block a gate with nothing to fix.

**Confidence.** As marked. The escape for a line no body holds is the one place a hand still names reach (a `const`'s users are not in the MIR, which inlines the value); no row of batch B is known to change one. **Reopens.** A public item that shows a row's difference and is missing from the tool's list (E165); a row whose list the card had to edit; a `const` or field change whose reason in `unmarked.txt` the verifier finds wrong.

**Binding text.** `tools/conf_check.py` (`touched_lines`, `unbuilt_lines`, `g6_reach`) and `tools/mir_graph.py` (`resolve`), their rows in `tools/README.md`; `docs/parity/ferrum-state/plan.md` "Improvement delta" step 3 item 3. Measured by E165.

## 2026-12-13 · M77's review: `panics --reach` joins the gates of each code commit

**Question.** Found while trying M77's graph rule, raised by nobody: does the delta still check statically that every public function reaching a panic states it? `.012` adds a panic (`Invalid tab size 0`) that the public functions reach only through the `tabSize` combine.

**Decision** [high]. From batch B, `conf_check panics --reach` runs at each code commit beside `conf_check panics` (plan step 3 item 4). Batch B's implementer first makes it pass at its base, in a commit before `.016`'s code commit, from the tool's output there.

**Why.**
- `conf_check panics` records only the panics the tests and the replay raise; `panics --reach` is the static half (E73), which conformance ran, and no gate of the delta names it. At 3fe5ab7 it fails: 15 open pairs at `is_control`, `is_uax_boundary` and `cluster_break` of `crates/ferrum-state/src/char.rs` (added by `.001`), two lines of `conformance/panics-unreached.txt` naming `ChangeSet::iter_changed_ranges` (removed by `.019`), and three listed pairs at `inserted_text` that are no longer open (ledger escape of 2026-12-13, class check gap). Each is either a `# Panics` the pilot or batch A left unstated, or a stale line; the run takes 16 seconds.
- With M77's graph rule the combine's panic will be reached from `EditorState::create` and the other functions that compute facets, so the check sees the panic `.012` adds where a test may not raise it (`from_json`, `update`).

**Lost.** *Leaving it to step 4's restated verdict:* the leftovers of three rows and the new one would meet there, after the verifier, with nobody holding the change that made each. *A fix round now, before the implementer:* the implementer already holds the crate's docs for batch B, and the leftovers are doc lines.

**Confidence.** High. **Reopens.** A pair `panics --reach` reports that `# Panics` cannot state truthfully and no reason lists (a graph edge that is not a call).

**Binding text.** `docs/parity/ferrum-state/plan.md` "Improvement delta" step 3 item 4.

## 2026-12-13 · M78 and M79: the calls code outside the crate makes are edges of the graph, and a patch's throws are listed before the tests

**Questions.** M78: `conf_check g6 --row` failed "every touched body is reached by a public function" on bodies that only std or a dependency calls: the initializer of the static `BUILTINS` (`.012`, f3805cd) and the `Serialize` impls of the private views behind `as_json` (`.018`, 859fda0). M79: five mismatches of batch B's floor replay (F0210 of `.012`; F0186, F1408, F1411, F1412 of `.021`) were the replayer's error mapping, which no code commit can clear, and were found only at the code commits.

**Decision M78** [high on the graph rules, tried; medium on the constructor rule's reach for later crates].
1. *What code outside the crate calls is an edge from what makes it happen* (`tools/mir_graph.py`). A read of a static (the MIR's `const {allocN}`, whose allocation it names `(static: NAME`) is an edge to the static, whose body names its initializer. A method of an impl of a trait defined outside the crate is an `entry` when its self type is public: any caller holding a value calls it through an operator, formatting, a `for` or serde, so `g6 --row` counts it as public. On a private type it is reached from every body that builds a value of the type.
2. *`impl_types` ends a block closed on its head's line there* (`impl Eq for Text {}`). It had given the next block to it, so `Deref for Facet`, `Display for Text` and the inherent impl of `Compartment` were read as `Eq`, and calls to them did not resolve.
3. *A static is an inner gate of `panics --reach`* (`src/<file> <site> <STATIC> - <reason>`): with the read edge, every reader of `BUILTINS` reaches the combines its initializer calls on no values. One line closes the 10 pairs.
4. *What it changes in batch B's gates*, tried 2026-12-13 at each code commit with HEAD's tools against the tools before: `.018` passes, its list unchanged (2); `.012` reaches its initializer and lists four more functions (`Facet::of`, `compute`, `compute_n`, `StateField::init`, through `new_id`), and `panics --reach` six open pairs, at f3805cd, 299d039 and 859fda0; the four lines of `conformance/delta/imp012/unmarked.txt` and the line `src/facet.rs - BUILTINS` of `panics-unreached.txt` are written in this commit, and both gates pass at f3805cd with them; `.016` lists `TextIntoIter::next`, which the old graph missed (`for s in cursor` calls `TextIterator::next(0)`); `.002`, `.021`, the pilot's and batch A's lists are unchanged.
5. *`TextIntoIter::next` is the implementer's to judge* (M69: a line or a reason, written from probes on plain and patched cm6 of a `for` over each cursor `.016` changes), in a commit after 6772b10. Batch B's `run.sh` copies HEAD's `conformance/delta/imp*/unmarked.txt` into each worktree, appends HEAD's `src/facet.rs - BUILTINS` line to the copies of `panics-unreached.txt` at `.012`, `.021` and `.018`, and, if the judgment is a doc line, applies that commit's diff to `.016`'s worktree.
6. *`panics --reach` counts the entries at the closing call*, not now: tried at 8f168f6, six keys are shared (several `From` impls of one type) and need a key form, and one open pair appears (`assert_char_boundary` through `TextIntoIter::next`). Binding text: `plan.md` step 3's closing call.

**Why.** The failure was the check doing its job: a touched body nothing reaches is dead or a call the graph does not resolve, and these were calls the MIR does not show. M77's precedent holds: a graph that misses a call is fixed in the graph, never by a hand list. The two classes are where the call comes from (a static's first read; an operator, a `for` or a generic of a dependency on a value of the crate's type), so the edge goes from there. Counting a foreign-trait method on a public type as public is right on its own terms: `==`, `format!` and `for` are calls of the API. It also found a silent gap (`TextIntoIter::next` for `.016`), the class of error E165 watches.

**Lost.** *Lifting the check for those bodies* (an `unmarked.txt` line for a body): it would hide the missed edge and every public function behind it. *Dropping the initializer's edges to its closures* to keep `.012`'s list short: the closures it names are called (`define_with_id` calls each on no values), and an edge too many costs a line, one too few is silent. *Entries in `panics --reach` now*: a key form and a judged pair, on a gate whose last run in this batch is the closing call's.

**Decision M79** [high]. `tools/oracle_patch.py <crate> throws <row>…` lists, from committed data alone, each throw the patch adds, removes or changes, at each place in the output; `improve` prints it at its end. The rule (`docs/workflow/README.md` §1, "The reference of an adopted improvement"): the replayer's card of a batch names each line from that output and makes the mapping before the tests, with a test of the replayer that passes each patched message through its mapping. Tried on the ten adopted rows: it lists the five fixtures and `state:F1409`, and `.019`'s ten, which batch A's replayer card made; nothing for the other seven.

**Why.** Whether a mismatch is the replayer's is determined by data: the patched error against the plain one. The miss was a list written from the case in view (my plan named the `Partial` shadow and the replaced rows for batch B, not the throws). This is the class my memory already holds, and the fix is the tool's output in the card (M71).

**Lost.** *A replay of the floor that asks which mismatches the code clears*: it needs Ferrum's message before its code exists; the patched message is that message (D13), so the data suffices.

**Reopens.** M78: a public item showing a row's difference outside the tool's list (E165), or an edge from a build that makes a list no reader can judge. M79: a mismatch at a code commit that is the replayer's (E167).

**Binding text.** `tools/mir_graph.py`, `tools/conf_check.py` (`impl_types`, `g6_reach`, `panic_reach`), `tools/oracle_patch.py` (`throws`), their rows in `tools/README.md`; `docs/workflow/README.md` §1; `docs/parity/ferrum-state/plan.md` step 3's closing call; `conformance/delta/imp012/unmarked.txt`, `conformance/panics-unreached.txt`; `docs/workflow/questions.md` (M78, M79 removed).

## 2026-12-14 · M78's last part: `panics --reach` counts the entries, with a key of their own

**Question.** M78 (2026-12-13, item 6) left one part to the closing call of `ferrum-state`'s step 3: `conf_check panics --reach` still counted only `pub` functions as public and refused any panic site inside an impl of a trait the crate does not define, while `g6 --row` already counted `mir_graph`'s entries (a method of a foreign trait's impl on a public type) as public. Tried at 8f168f6, counting them gave six keys shared by several impls (`From`, `Display`, `Debug` on one type) and one open pair.

**Decision** [high].
- *Entries are public in `panics --reach`*, as in `g6 --row`. `==`, `format!`, a `for` and serde call them on any value a caller holds, so a panic reached through one is reached from the API.
- *Their key is `<Type>::<Trait with its arguments>::<name>`* (`Text::PartialEq::eq`, `Text::From<&str>::from`), for every method of a foreign trait's impl, entry or not. It is keyed by names, as M44 asks, and two impls of one trait on one type differ by their arguments.
- *The refusal of a site inside such an impl goes.* A site there is reached through its entry (a public type) or from the bodies that build its private type (M78's edges), so it is checked like any other.
- *One line of `conformance/panics-unreached.txt` is renamed* (the inner gate `Text::eq` is now the public pair `Text::PartialEq::eq`, same reason), and *one is added*: `assert_char_boundary` through `TextIntoIter::Iterator::next`. That function moves its cursor with `next(0)` only, on a cursor whose bounds are boundaries and whose earlier calls returned. I probed it: 2,164,544 cursors of `iter`, `iter_range` and `iter_lines` over 342 documents of "a", "é", "😀" and breaks, each after two `next(skip)` calls of -3 to 5 that returned, then collected by a `for` loop. There were 0 panics.

**Why.** A function counted as public only in one of two tools that walk the same graph is a gap: `panics --reach` would never ask whether `Display for Text` or `==` states a panic it reaches. The key by trait and arguments is the smallest form that is unique and readable without a line number. The listed pair is a judgment on code, but determined by a probe that runs; an implementer run for one line would have read the same code to write the same reason.

**Lost.** *Keeping `Type::name` and adding `#k` for duplicates*: the number would depend on the order of impls in a file, so an edit above it would change which impl a line names, which M44 removed. *Stating the pair under `# Panics` of `TextIntoIter::next`*: the text would state a condition no input meets.

**Tried.** At 6cfc71a with the change: every key distinct; the old line keyed `Text::eq` fails as "no fn has this name", and passes renamed; the run ends with "checks passed" once the pair is listed (12 s).

**Confidence.** High. **Reopens.** A site in a foreign impl that a test raises and the graph does not reach (`panics`' `sites.jsonl` comparison prints it); a key that is still shared.

**Binding text.** `tools/conf_check.py` (`panic_reach`), `tools/README.md` (row of `tools/mir_graph.py`), `docs/parity/ferrum-state/conformance/panics-unreached.txt`.

## 2026-12-14 · M76: rounds of one output counted from data

**Question.** In batch B, the stop-loss of a third round was passed twice without stopping. Four spec-auditor runs (RB to RB4) redid one output, with no method question raised at the third. `handoff` failed six times in a row at one commit in `run4.sh`. The rule is text in the workflow and the orchestrator's skill, and nothing marks a round.

**Decision.**
1. *Rounds of a run's output.*
   - Every `## ` section of a card holds `**Redoes:** none`, or `**Redoes:** <the ledger step of the run whose output this run redoes>`.
   - Every `step` row of the ledger carries `redoes=` with the same value. `ledger.py add step` refuses a row without it, or one naming no step of the crate.
   - `card_check` follows the `redoes` chain through the ledger. It fails a section that is the third run of one output (or later) unless the section names its method question, `**Stop-loss:** M<n>`, and that question exists.
2. *The third failure of a check on one unit.* No check is added. The six failures were a tree built at an old commit, and M75 removes that cause. A hook cannot count them: the gates ran from background scripts, whose exit reaches the session as a notice that no hook event carries. The rule stays the orchestrator's (`docs/workflow/README.md` §5).

**Why.**
- M46's precedent: a rule that must bind a running session is a check at the write, not text. The orchestrator recognizes a redo without effort, since it writes the card *because* an output was wrong. What it failed at was counting, across four consultant calls and a compaction.
- A required line moves the count to a tool the orchestrator already runs before every spawn. The orchestrator cannot forget the line: the check fails without it. "none" written falsely would be a deliberate act.
- The chain lives in the ledger, not in cards, because a merged run's card section leaves the card (M64). The ledger is the one file that keeps every run.
- For the failures, I checked `mirrors/claude-code-docs/en/hooks.md` "PostToolUseFailure". It fires for a foreground Bash call that exits non-zero, with `Exit code N`. A background command returns at its launch. So a hook would count the cheap foreground failures and miss the long gate runs, where the waste was. I did not build a hook that misses the case it is for.

**Lost.**
- *Inferring rounds from card history* (same role, overlapping write paths). Different rows written by successive runs of one role overlap in their paths (`raw/improvements.jsonl`), so it would fire on runs that redo nothing.
- *A skill sentence.* It is the M46 failure.
- *A foreground-failure hook.* Explained above.

**Tried.** 2026-12-14, on RB4's card at 615df32, with RB2 → RB and RB3 → RB2 set in a copy of the ledger rows:
- without the line, `card_check` fails;
- with `**Redoes:** <RB3's step>`, it counts run 4 and fails without `**Stop-loss:**`;
- with `**Stop-loss:** M76`, it passes;
- with no chain in the ledger, it counts run 2 and passes.

`ledger.py add step` refused a row without `redoes` and one naming no step, and the ledger was left unchanged.

**Confidence.** High for rounds of a card. Medium that it covers every loop of check and fix: a loop that the orchestrator runs itself, with no worker, has no card.

**Reopens it.** A third round of one output reached without a `Stop-loss:` line (a false `none`, or a chain broken by a `redoes` missing from an old row), or a loop with no card that passes three rounds.

**Measure.** E169.

**Binding text.** `tools/card_check.py` (`redo`), `tools/ledger.py` (`add step`), `tools/README.md` (their rows), `docs/workflow/README.md` §5 "Stop-loss".

## 2026-12-14 · M75: a gate at an older commit runs in a tree one tool makes

**Question.** A gate run again at an old commit runs in a worktree of that commit holding HEAD's tools. `run4.sh` failed six times in a row. Four of the failures came from what the tree lacked: `.harness/`, `mirrors/<source>/`, and a newer record the tool read. Each lack was found by a failed run of eleven minutes. Batch B's `run.sh` copied the same arrangement as a shell function.

**Decision.** `tools/at_commit.py <commit> <dir> [--carry <path> ...]` makes the tree. It is that commit, with:
- HEAD's `tools/`;
- each gitignored input of `.worktreeinclude`, linked to the main tree's copy;
- each newer record the gate reads, given by `--carry`.

It fails, before any gate runs, when an input is absent from the main tree, when a carried path is absent, or when `<dir>` is a tree of another commit. `docs/workflow/README.md` §5 "Tools before agents" names it for every gate run at a commit other than HEAD. Batch A's and batch B's scripts stay as they ran: they are records.

**Why.**
- The four lacks are data. Every one is either in the list Claude Code already copies into the worktrees it creates (`.worktreeinclude`, M59) or a record the gate's own command reads. A tool that reads that one list and checks it before the run turns eleven-minute failures into a refusal in a second.
- Each later delta will run gates at its code commits (Q207's `row-gate`), so the arrangement would otherwise be rewritten by every script.
- The two other failures were tool defects (`oracle_patch patched`, `check_refs`), fixed on 2026-12-13. No tree would have avoided them.

**Lost.**
- *An option of each tool naming the commit to check out in place of the root.* It changes every tool's root handling, and every tool's tests, for one arrangement that lives better in one place.
- *Leaving the shell function in scripts.* That is the copy that drifted between `run3.sh`, `run4.sh` and `run.sh`.

**Tried.** 2026-12-14, at e4d8261 (batch B's last code commit), with `--carry` of the conformance README. The tree linked `.harness`, `mirrors/cm6`, `mirrors/lezer` and `mirrors/marijn`, and HEAD's `conf_check tests` ran there and found the same stale lines as at HEAD. A reuse of the directory at 6cfc71a, and a `--carry` of an absent path, each failed before anything ran.

**Confidence.** High that it removes the four lacks. Medium on records: which newer record a gate reads at an old commit is still the script writer's to name. A missing `--carry` shows as a failed gate, not before it.

**Reopens it.** A gate at an old commit failing on something the tree lacks that neither `.worktreeinclude` nor `--carry` could name.

**Measure.** E170.

**Binding text.** `tools/at_commit.py`; `tools/README.md` (its row); `.worktreeinclude` (its header); `docs/workflow/README.md` §5 "Tools before agents".

## 2026-12-14 · M72: a crate's `src/README.md` is generated and checked, never edited by hand

**Question.** A fact changed in a doc comment (the Unicode version of the clusters, 4099bc6) stayed stated the old way in `crates/ferrum-state/src/README.md`, and only a verifier's reading found it.

**Decision.**
- The file is what `tools/src_readme.py` generates from the doc comments, and nobody edits it by hand.
- `src_readme.py --check` writes nothing and fails with the diff when the committed file differs.
- The implementer regenerates the file after any change to a doc comment and commits it with that change (`.claude/agents/implementer.md`, "Done means").
- `--check` runs at every gate of a crate's code after its hand-off.

**Why.**
- Every line of the file is derived data: the module paragraph and each row are the first sentence of a doc comment. The drift therefore came from hand edits, not from judgment, and a regenerate-and-compare check finds every case at no agent cost.
- The trial confirms it. At 7ffb99c, `--check` prints two hand-written passages that differ from their doc comments: the `char` module paragraph and the `find_cluster_break` row, both written in 6c79c13 (`state.imp.001`). Those are M72's class, found where a verifier had not looked.

**Lost.**
- *A comparison of README lines with doc comments by meaning.* The file is generated, so an exact comparison is complete.
- *Text in the implementer's card alone.* That is the M46 failure, and the check is what binds.

**Confidence.** High.

**Reopens it.** A fact the README states that no doc comment's first sentence holds.

**Binding text.** `tools/src_readme.py` (`--check`); `tools/README.md` (its row); `.claude/agents/implementer.md` "Done means". Step 4 of `ferrum-state`'s delta regenerates the file, because the two passages above differ now.

## 2026-12-14 · M69 reopened: a deviation line's clauses are read from the run, and an added function's reference names its contracts

**Question.** No one raised it. M69 (2026-12-12) said it reopens on "a deviation line the verifier finds wrong with probes listed", and VB-1 is that case: the `cm6 deviation:` line of `TextIterator::next` (7a8a0e5, `state.imp.016`) says cm6's reverse cursor "ignores a positive skip before the first `next`", which holds only where the range's upper bound is the document's end. The ledger first recorded its cause as "written from cases whose range ended at the document's end". Its expectation, E153, was due at this call.

**What I traced.** I ran the implementer's own probe again on plain cm6 (`python3 tools/oracle_patch.py ferrum-state run state.imp.016 --plain` on IB's `p016.ts`). It holds the case: `Text.of(["abcdef"]).iterRange(5, 2).next(2)` (its label D3) gives "cdef", where the same cursor with skip 0 (S2) gives "cde". So the skip is not ignored, and the cursor returns "f", which lies after `to`. The recorded cause was a supposition, which M63 forbids; I corrected the escape's cause, class and `recurs` in the ledger, with a note saying so. The real cause: M69's rule asked for one input per kind where cm6 and the patched cm6 differ, and the implementer had it, but nothing asked that each clause about cm6 be read from those outputs. The clause was written from cm6's code (`min(skip, to - pos)` with `to - pos` at most 0 looks like "ignored"), against the run beside it. This is the class of the pilot's escape (V1-2 to V1-5), which M69 was meant to close.

**Decision** [medium-high].
1. *Each clause is read from the outputs.* `.claude/agents/implementer.md` now says: what the line says cm6 does is read from the outputs, clause by clause. A clause about a kind of input holds on every case of that kind the script runs, and the script varies every bound and position the call reads. A clause an output contradicts, or that no output shows, is not written. The line says of cm6 only what a caller needs to tell where Ferrum's result differs; the full account of cm6's arithmetic is the row's `cm6` field. The report puts each clause beside its cases and their two outputs.
2. *An added function's reference names its contracts.* `docs/workflow/README.md` §1: the reference of an improvement that only adds names every contract its signature promises that the values it must equal cannot show, each held by a written test. VB-3's mutant (a wrong length hint in `as_json`'s `Serialize`) survived because `.018`'s reference, which I wrote at step 2, named JSON text alone, and JSON text ignores the hint.
3. *E153 is refuted* on its deviation-line clause; its item-list clause held, and its mutant clause held only because VB-2's and VB-3's survivors show contracts outside the rows' `better`. E171 measures this change.

**Why.**
- A deviation line is what an application developer reads as the contract of a difference. A false clause there passes every gate: no tool reads prose against cm6, and only a verifier's reading found it, twice now.
- The run existed and contradicted the clause, so a third rule asking for runs would change nothing. The defect is in the step from outputs to prose. Two things act on it: a clause must be checked against the outputs before it is written, and the fewer general claims about cm6 a line makes, the fewer can be false. The line of `TextIterator::next` holds eight claims about cm6's arithmetic, which the row's `cm6` field already states, verified at the reference.
- The report's clause-by-clause listing makes the verifier's reading a comparison of each clause with two outputs, not a re-derivation.
- A check by a tool was weighed: no tool can tell whether a sentence matches an output. A hook cannot either. The verifier stays the check, and this change makes its reading cheaper and the producer's error rarer.

**Lost.**
- *Lines that state only Ferrum's behavior and the row id, nothing of cm6.* A caller porting cm6 code needs to know where results differ. The condition of the difference stays in the line; cm6's detailed arithmetic does not.
- *Rewriting every line of the delta to the new rule.* VB read all fifteen against probes and found one false clause. Finished work is reopened where a defect is, and the other fourteen are true.
- *A rule that the test-writer tests D17's bounds on every row's arithmetic (VB-2).* The test-writer writes before the code and cannot know that 7a8a0e5 would make the clip D17's only guard. Mutation at the batch's end found it, which is its purpose. The tests are Q221's.

**Confidence.** Medium-high. The rule acts on the step that failed, but it is text an agent reads, and its previous form was too. E171 is the measure, and the verifier still reads every line.

**Reopens.** A deviation line written after this commit and found false about cm6.

**Binding text.** `.claude/agents/implementer.md` ("A `cm6 deviation:` line of an improvement"); `docs/workflow/README.md` §1 ("The floor and what goes above it"). Measured by E171.

## 2026-12-14 · M73: a benchmark page beside the report of a stage that ends with G8

**Question.** The maintainer asked, on 2026-12-13, for a benchmark report beside the end-of-delta report (`dev/maintainer/instructions/2026-12-13-relatorio-de-benchmark.md`). It should compare Ferrum with cm6 and show:
- where Ferrum is faster because of the improvements;
- where it is faster simply because it is native Rust;
- where it is about the same, and where it is slower.

They suggested one report from the data before the delta and one at its end, on a page "made to be looked at", with filters or well-divided fields. When the orchestrator observed that the two should be measured in one session and shown side by side, they agreed, and left the how to me. Raised by the orchestrator as M73.

**Decision** [high on the shape; medium on the band].
- *One page, three columns, one session.* cm6, Ferrum at the floor (619f903, release 0.1.0) and Ferrum at the restated verdict's code are timed back to back, alone on the machine, with G8's own benchmarks. cm6 and Ferrum after run twice each, and Ferrum before runs once. The 2026-12-04 run of step 5 (f) is not used as "before": it was taken on another day, and the difference between days was never measured.
- *Groups, at 100n, Ferrum after against cm6:*
  - faster through an improvement: the entry's item is in an adopted row, and its Ferrum time changed against the floor beyond the band, or the entry is new in the delta;
  - faster as native code;
  - about the same;
  - slower.

  A separate column says whether the delta changed Ferrum's time, so that a slowdown an improvement caused shows too.
- *The band.* Two times differ when their ratio lies outside `max(1.25, 1 + 2s)`, where `s` is the larger relative difference between the two runs of either side at that entry. A difference of less than a quarter is not one a person editing can feel, and it does not survive a change of machine. Twice the measured noise keeps a noisy entry from being classed by chance. E173 measures whether the noise is small enough for the fixed part to decide.
- *The page.* `tools/bench_report.py` writes a self-contained HTML file in Portuguese to `dev/maintainer/reports/`. It has the counts per group, then a table filterable by group, module, item and row, searchable and sortable, and a closing section on what it does not measure: the items G8 does not time, by cost class, and the conditions of the runs. The orchestrator also publishes it as a private artifact page. The tool is tried on step 5 (f)'s data before it is relied on (`plan.md` "Improvement delta" step 5).
- *For every later stage that ends with G8* (a conformance verdict, an improvement or release delta), the page is part of the report (`docs/workflow/README.md` §6). The maintainer asked after this delta, and what they asked to see (Ferrum against cm6, on purpose and by being native) is the same question at each such stage. The tool makes it cheap to answer.

**Why.**
- The maintainer's intent asks that every point where Ferrum is better on purpose be shown with evidence that runs. G8 records growth exponents only, and a reader can see in them neither where Ferrum is faster nor by how much.
- Measuring before and after in one session removes the day-to-day difference, which nobody has measured, from the comparison the maintainer cares about: what the delta changed. A second run of each side measures the noise that remains, instead of assuming it.
- The grouping is computed from data (the times, the rows' items), so it is a tool's job. The judgment it cannot make is why an entry is slower, and that is in the report's text and in the decisions already recorded (Q144 for `to_json`).
- The entries are G8's, so nothing new is benchmarked and the page states what it leaves out. Extending G8 to linear items is a different question, about conformance, and nobody has asked it.

**Lost.**
- *Two pages, before and after, as first suggested.* They would compare runs from different days. The maintainer agreed with this.
- *A text table in the report.* The maintainer asked for a page that is easy to look at, and 242 entries do not read well as text.
- *A band from the noise alone.* A 3% difference between two quiet runs is real but means nothing to a person editing. The floor of 1.25 keeps the page about differences that matter.

**Confidence.** High on the shape; medium on the band's value, which E173 measures.

**Reopens.** The spread between two runs of one side above 0.125 on more than a tenth of the entries; the maintainer finding the page does not show what they wanted.

**Binding text.** `docs/workflow/README.md` §6; `docs/parity/ferrum-state/plan.md` "Improvement delta" step 5. Measured by E173.

## 2026-12-14 · M81: a run written from a stopped run's account continues its round

**Question.** IQ (`ferrum-state`'s improvement delta, step 3, Q221 item 2) was to rewrite the `cm6 deviation:` line of `TextIterator::next`, which IB wrote and the verifier VB found false in one clause (VB-1). IQ stopped at its report line with the line not started. Its script and table are kept in `docs/parity/ferrum-state/conformance/delta/iq/`. The orchestrator wrote IQ2's card from IQ's account with `**Redoes:**` IQ, as §5 asks. `tools/card_check.py` counted IB, IQ, IQ2 as three runs of one output and failed the card as the stop-loss of a third round. Should IQ2 run, and how should a fresh run after a report-line stop be counted?

**What I checked.**
- *What the two stop-losses are for.* The third round (M76, from W33) catches a loop of check and fix that does not converge: an output is written, a check finds it wrong, it is redone, and again. The repeated report line (M62) catches a run whose work, not its price, is in doubt: a run priced again from an account that overruns again.
- *What happened here.* IB wrote the line. VB checked it and found VB-1. IQ is the fix: round 2. IQ wrote no line, and nothing checked anything between IQ and IQ2. IQ2 does IQ's items with IQ's script and table as data. It is round 2 still. Counting IQ as a round made the tool fire a stop-loss for a loop that has turned once. This call is the cost of that count, with nothing in the run's work in doubt.
- *IQ itself.* It went past its estimate because the card asked for every bound and position varied (M69 reopened), and IQ enumerated 379,109 sequences on both references before writing. That is the work M69 asks for, priced low. The report line did what M62 built it for: an account, and the work kept. One run over its estimate reopens no figure (M62).
- *The second stop-loss had no data.* "The second fresh run of one card reaches its report line" was text in §5 and in the orchestrator's skill, and nothing could count it. M46 says a rule that must bind a running session is a check where the session writes.

**Decision** [high].
1. *IQ2 runs as written, with no `Stop-loss:` line.* Its section names `**Redoes:**` IB's step (the line in the tree is still IB's) and `**Continues:**` IQ's step. `card_check` passes it as run 2. I changed those two lines of the card myself in this commit.
2. *A run that does the items a stopped run left, from its account, continues that run's round.*
   - Its card section holds `**Continues:** <the stopped run's step>` and the stopped run's own `Redoes`.
   - Its ledger row carries `continues=`. `ledger.py add step` refuses a `continues` that names no step, or whose `redoes` differs from the stopped run's.
   - `card_check` fails a section whose `Redoes` differs from the continued run's `redoes`.
3. *The repeated report line is counted from the same data.* A section that continues a run which itself continued another fails without `**Stop-loss:** M<n>`. The wording of §5 becomes "a run written from a stopped run's account reaches its report line too". That is the reading of M62's reason: the first stop says the price was wrong, and a run priced again from the account that stops again puts the work in doubt.
4. *`card_check`'s finding on a third run now says what a continuation writes instead.* A finding teaches at the write (M46). The orchestrator wrote `Redoes: IQ` because nothing told it there was another form.

**Why.**
- A round is a check between two outputs. A run that wrote none of the output gave no check anything to read. So a "round" counted through it measures stops, not non-convergence, and stops have their own trigger.
- Making `Continues` a line beside `Redoes` keeps both counts as data in the two places the tools already read: the card before the spawn, and the ledger, which keeps every run after its card section leaves (M64).
- Requiring the continued run's `Redoes` makes the two lines agree by construction. The rounds count stays M76's code, unchanged.

**Lost.**
- *Writing only `Redoes:` IB and nothing else.* The round count would be right. But the repeated-stop trigger would stay text no tool reads, which is how M76's third round was passed twice.
- *Skipping, in the round count, every run whose ledger note says it stopped at its line.* A stopped run can have written part of the output, and a note is free text, so the tool would be parsing prose.
- *Naming `M81` as IQ2's `Stop-loss:` to get past the check.* That would record a stop-loss for a loop that turned once, and the next card after a stop would meet the same false count.
- *Writing the line myself and having the orchestrator apply it (M61).* M61's line was a decision taken from rows. This line states facts read from runs. That is the implementer's work under M69, and its clause-by-clause report is what the step 4 verifier compares.

**Tried.** 2026-12-14, in a worktree at c432262 with the changed tools:
- IQ2's card as written (`Redoes:` IQ): run 3, fails, and the finding names `Continues:`;
- `Redoes:` IB with `Continues:` IQ: run 2, passes;
- `Redoes: none` with `Continues:` IQ: fails;
- `ledger.py add step` accepted a row with IQ2's two values, and refused `continues=` IQ with `redoes=none`, and a `continues` naming no step;
- a card continuing that trial row (a continuation of a continuation): fails without `Stop-loss:`, passes with `**Stop-loss:** M81`.

The other cards of `ferrum-state` give the same `card_check` output before and after the change.

**Confidence.** High that the count is right. Medium that the orchestrator writes `Continues:` unprompted. The finding on a third run now tells it, which is why a missed `Continues:` costs a card edit, not a call.

**Reopens it.** A stop-loss call on a third round where one link of the chain wrote no output; or a second stop of a continuation that reaches no stop-loss.

**Measure.** E174.

**Binding text.** `tools/card_check.py` (`redo`), `tools/ledger.py` (`add step`), `tools/README.md` (their rows), `docs/workflow/README.md` §5 "Stop-loss" and "The account, acted on with no consultant call", `.claude/skills/ferrum-run/SKILL.md` item 7.

## 2026-12-14 · M80: a watcher that finds no transcript wakes the session

**Question.** The orchestrator started the watcher of TQ with a mistyped agent id. The watcher waited with no output, because a worker's transcript may not exist at the instant of its spawn. So the run had neither its report line nor its ceiling until the orchestrator saw the mistake. Nothing told a wrong id from a worker not yet started.

**What I checked.** `tools/ledger.py` `watch` globbed `~/.claude/projects/*/*/subagents/agent-<id>.jsonl` and slept while nothing matched, with no limit. A worker's transcript is written from its first request, seconds after the spawn (`sub-agents.md` "Resume subagents" gives the path). A background command that exits wakes the session, which is how the ceiling already reaches it (§5).

**Decision** [high]. When nothing matches after `--find` seconds (300 by default), `watch` prints one line naming the pattern and what to do, and exits 2. The session is woken and restarts the watcher with the id the spawn returned. A found transcript is watched as before.

**Why.** A watcher that watches nothing removes the protection M62 built: a run with no lines is the case of W33. The cost is one more argument, and a wrong id costs at most five minutes of unwatched run instead of a whole run. Five minutes is far above the time a transcript takes to appear, so a worker that started is never reported missing.

**Lost.**
- *Checking the id's form.* A mistyped id has the same form as a real one.
- *Looking the id up at once and failing if absent.* The transcript may not exist yet at the spawn (the waiting is by design).
- *A sentence in the skill.* It would be text read once (M46). The tool's line reaches the session when it matters.

**Tried.** 2026-12-14: `watch a0000000000000000 --estimate 10 --report 15 --stop 20 --poll 1 --find 3` printed the line and exited 2 after 3 seconds. A real finished transcript was found, and with `--stop 20` printed the stop line and exited 0. With a stop above its size, it kept watching past `--find 2` until `timeout` ended it.

**Confidence.** High.

**Reopens it.** A watcher that wakes the session for a worker that did start (the five minutes too short), or a run found unwatched with the watcher still running.

**Binding text.** `tools/ledger.py` (`watch`, its docstring), `tools/README.md` (its row), `docs/workflow/README.md` §5 "Stop-loss".

## 2026-12-15 · M90: `mutant-probe` builds in a work directory of its own per call

*Decided by the consultant (M90, raised by the orchestrator from verifier `delta/C1`'s report). Binding text: `tools/conf_check.py` (`mutant_probe`, `mutant_probe_in`); its row in `tools/README.md`. The line of `.claude/skills/ferrum-run/notes.md` that ran the calls one at a time is removed.*

**Question.** `mutant_probe` deleted and rebuilt one shared directory at every call, so two verifiers calling it at once could delete each other's copy of the crate mid-build, and a verdict could rest on a broken run. C1 saw it in the process list and copied the tool's procedure into a private script.

**Decision.** Each call builds in a directory of its own (`tempfile.mkdtemp` under `.scratch/conformance/<crate>/`), removed when the call ends. Tried 2026-12-15: two calls at once on module `__test` with R's probe (`.scratch/delta/step4/R/probe`) over step 4's mutation run gave identical outputs (3 survivors, `same_config -> true` and `Chunk::is_empty -> true` differ, as R found), in 27 s.

**Why.** The defect is in the tool and has one cause, the shared path; a lock would serialize runs the workflow means to run four at a time, and a rule in the notes holds only while someone remembers it (M46). The cost of a directory per call is a cold build each time, which the old code paid too, since it deleted the target at every call.

**Lost.** *A lock* (as `conf_check line` has, M49): it would make the calls wait for each other, for no shared state left to protect. *The notes' rule*: it binds only the orchestrator, and only while it reads it.

**Confidence.** High. **Reopens it.** Disk filling under several concurrent builds.

## 2026-12-15 · M92: a run's own check holds what the step-end check refuses of its lines

*Decided by the consultant (M92, raised by the orchestrator from `conf_check tests` at the end of step 4 of `ferrum-state`'s improvement delta). Binding text: `tools/conf_check.py` (`round_check`, `round_line`, `removed_test_names`); its row in `tools/README.md`.*

**Question.** T4 rewrote a `cites-removed` line naming the removed test by its function name. `round-check delta/T4`, the run's own check, passed; `conf_check tests`, run at the step's end, refused it, and the worker had to be resumed. Which checks belong in a run's own check?

**Decision.** Every check a step-end tool applies to a run's own lines is also in the run's own check, at the write where it can be. `line` now refuses, before writing, a line whose evidence names a test the crate no longer defines (a round's `replayer:round:` line and a `REMOVED` line excepted) and a `REMOVED` panic line that names no adopted row (Q231); `round-check` runs `tests`' stale, cited and `REMOVED` checks on the run's lines. Tried 2026-12-15: T4's line as it stood before 9b24bc7 fails both `line` (naming the test) and `round-check`; every run of step 4's round passes at HEAD, and so does `tests`.

**Why.** A card restates only what its writer thought of; a check at the write reaches every worker, every time (M46). The failure came after the workers had returned, when the fix costs a resume or a new run; at the write it costs the worker one more line.

**Lost.** *A sentence in the verifier card.* It covers the case met and not the next; the card's rule was already the reason the check exists.

**Confidence.** High. **Reopens it.** A check of `tests` that cannot be computed from one run's lines (a whole-file history check is one: it stays at the step's end, where the lines of all runs are written).

## 2026-12-15 · M91: a cited fixture names its chunk, and a re-check reads what each citation is cited for

*Decided by the consultant (M91, raised by the orchestrator from verifier `delta/T4`'s report). Binding text: `tools/conf_check.py` (`fixture_citation_bad`, called by `round_line`); its row in `tools/README.md`; `.claude/agents/rechecker.md`, item 3.*

**Question.** `raw/conformance-state.jsonl:172` (`EXERCISED`) credited `state:F0136` with comparing what only `state:F0134` compares, and stood through the conformance verdict and its release. Nothing reads whether a fixture a line cites shows what the line says.

**What I measured** (the 1,860 lines committed at 76a3dbc, against `target/replay/ferrum-state/full.jsonl`):
- Fixture ids repeat across chunks: 1,320 of the 3,017 ids name a fixture in more than one chunk, and 873 lines cite fixtures by a bare id. A reader, or a tool, cannot tell which fixture such a citation names without guessing the chunk.
- No line cites an id that its chunk lacks, where the chunk is written.
- Of the bare citations, 162 resolve only to fixtures the replay leaves without a counterpart (`none`) in every chunk; most sit in `EXCLUDED` lines, where citing a fixture with no counterpart is the point. A tool that flags citations of uncompared fixtures would mostly flag correct lines.
- T4's case is outside any join: `F0134` and `F0136` share the behavior `state.EditorState^fromJSON.B3`, so a behavior join would not have caught it. Whether a fixture compares the sub-case the line claims is read in its ops.
- The re-check's outcome `agree, evidence wrong` exists (`RECHECK_OUTCOMES`) and no row of any re-check file has it (`recheck.jsonl`, `recheck-class.jsonl`, `recheck-round.jsonl`): the rechecker compared verdicts, not what the recorded evidence cites.

**Decision.**
1. *What data decide goes to a tool, at the write* (M92). `conf_check line` refuses a line that cites a fixture without its chunk (`state:F0134`) or one its chunk does not hold. The 873 lines with bare ids stay as written (Q227: no line is rewritten for form) until a run rewrites them for a reason of its own.
2. *What needs judgment goes to the re-check.* When the rechecker's verdict agrees with the recorded one, it reads each check the recorded evidence cites for what it is cited for; one that does not show it makes the outcome `agree, evidence wrong`, and none showing it makes it `overturn`.

**Why.** The tool part makes a citation resolvable, which is the precondition for anyone to read it, and costs the writer a prefix. The judgment part is where T4's defect lives, and the re-check is the step that already re-derives a sample blind; it only lacked the instruction to read the recorded evidence, which its zero count of `agree, evidence wrong` shows.

**Lost.**
- *A tool that checks each cited fixture is compared (`equal` or `part`) in the replay.* Measured: it would flag correct `EXCLUDED` lines and would not have caught T4's case.
- *Rewriting the 873 lines with prefixes.* A mechanical rewrite of verdict lines whose numbers are cited (Q227) for a form a reader can resolve by reading the line's unit, at the cost of a run.

**Confidence.** Medium: the tool part is certain to hold; whether the re-check reading finds what T4 found is measured at step 4b (E180).

**Reopens it.** Step 4b and `ferrum-view`'s re-check finding no `agree, evidence wrong` while a later step finds a wrong citation in a drawn line.

## 2026-12-15 · M86: a hang the first pass's log shows is not run again

*Decided by the consultant at the method review of 2026-12-15 (M86, raised by the orchestrator from the maintainer's question). Binding text: `docs/workflow/conformance.md` §2 "Mutation"; `tools/conf_check.py` (`survivors`, `mutants_missed --timeouts`); its row in `tools/README.md`.*

**Question.** Step 4's rerun of 92 timeouts at 600 s took 6 h 38 min, and 63 of them were then sorted as hangs from libtest's "running for over 60 seconds" line. Was the wait needed?

**What I measured** (`.scratch/conformance/ferrum-state/delta/step4/`, `hang_of` on the logs): the first pass ran with cargo mutants' own limit (77 s of test), past the 60 s line. All 78 of its timeouts carry the line, and 63 of them name a test whose binary ran under 1 s unmutated, M26's hang. The 600 s rerun left every one of those 63 a hang: none was caught or missed there. So the rerun of the 63, about 5 h of the machine held alone, changed no outcome.

**Decision.** A timeout whose log, in any run, shows M26's hang is a hang from that run, and is not run again. `mutants-missed --timeouts <path>` writes the rest as the next rerun's config, so a gates script takes its rerun list from the tool, not from cargo mutants' `timeout.txt` (which is how step 4's script reran all of them).

**Why.** M26's rule is about what the log shows, not about the limit it was shown at: a test that takes under a second and is still running after a minute is in a loop the mutant made. The rerun's purpose, giving a slow test time, does not apply to it. The measurement shows the shortcut loses nothing here.

**Lost.** *Keeping the rerun for all timeouts.* Hours of machine time for no outcome. *Stopping each rerun at the 60 s line* (M86's own suggestion): cargo mutants has no such hook, and sorting before the rerun gives the same saving without one.

**Confidence.** High. **Reopens it.** A first-pass hang that a longer limit would have seen caught or missed.

## 2026-12-15 · M93: the mutation pass a verdict rests on covers the whole crate

*Decided by the consultant at the method review of 2026-12-15 (M93, raised by the consultant: nobody asked). Binding text: `docs/workflow/conformance.md` §2 "Mutation".*

**Question.** Step 4's whole-crate pass found six surviving mutants that are real test gaps (`SelectionRange::extend`'s tie, `change_by_range`'s later cursor, `char_categorizer`'s side, `update`'s boundary check, two of `PartialCursor::next` past `isize::MAX / 2`). The ledger's four escapes of 2026-12-15 say "what the conformance round's mutants of these lines were is not traced". Why did the conformance stage not find them?

**What I traced** (`.scratch/conformance/ferrum-state/`, the outcomes of every mutation run): the conformance stage mutated the functions `conf_check mutants <cm6 names>` chose from the plan's items, as §2 said ("on the functions the crate's plan names"). No run of that stage (`mutation/`, 1,328 mutants; `mutation-2/`, 121; `gprime/`, `g2prime/`) generated a single mutant of `SelectionRange::extend`, `EditorState::change_by_range` or `EditorState::char_categorizer`: they were never mutated. Of `src/state.rs` and `src/selection.rs`, those runs generated 49 and 39 mutants; the delta's whole pass generated 111 and 155. `check_boundaries` was mutated once (`mutation-2/`, then at `src/state.rs:590`) and caught by `a_position_inside_a_character_panics_in_each_function_of_editor_state_that_takes_one`, which still exists; why today's mutant at `:817` survives it is C4's finding (no test gives `update` such a selection), not traced further. The mutants of `PartialCursor::next` were generated (`gprime/`, 2 missed) and judged then.

**Decision.** The mutation pass a verdict rests on covers the whole crate, the D15 test-support module included. A plan narrows mutation only for a later pass over what changed (a batch, a round of findings), never for the verdict's pass.

**Why.** A function no mutant reaches has no evidence that its tests forbid anything, and the gap passes every gate silently: the worst kind of error here. The whole pass costs machine hours, not reading, except for its survivors; on `ferrum-state` it was about 5 h 22 min (2,561 mutants), with M86 now cutting its reruns. The selection by items saved those hours at the cost of four tested-by-nobody functions in a crate that was called conforming.

**Lost.** *Mutating the sampled items' functions only* (the old text): the measured gap. *Sampling functions at random*: still leaves functions unproven, for no saving that matters against machine time.

**Confidence.** High. **Reopens it.** A crate whose whole pass does not fit in a day of the machine, which would need its own plan, not a sample.

*Escapes* (ledger, 2026-12-15, the four check gaps of Q232): their cause is this selection; the rows stay as written (the ledger is append-only).

## 2026-12-15 · M89: no push commands in a session's last message

*Decided by the consultant, on the maintainer's word of 2026-12-14 (M89). Binding text: `docs/workflow/README.md` §5 "Commits"; `.claude/skills/ferrum-run/SKILL.md` item 9.*

**Question.** The rule that a session without credentials ends with `git push origin <branch>` and one-time commands came from the tag of 0.1.0, whose commands the maintainer lacked (M70). The release workflow now makes tags, and the maintainer pushes without being told. Does the rule still serve anything?

**Decision.** It goes. The last message names a command only when it is one the maintainer would not run on their own: the `--force-with-lease` push after a rewrite that could not be avoided, which `.claude/skills/ferrum-run/notes.md` keeps.

**Why.** The reason it was written (a tag the session could not push and whose commands the maintainer lacked) is gone; the release workflow makes the tag from the pushed commit. Lines nobody needs in every final message are noise the maintainer reads each time, and they told us so.

**Lost.** Nothing: the case that still needs a command keeps it.

**Confidence.** High. **Reopens it.** A release step the workflow cannot make.

## 2026-12-15 · M83: a hook blocks the self-matching `pgrep -f` wait loop

*Decided by the consultant at the method review of 2026-12-15 (M83, raised by the orchestrator from the maintainer's observation). Binding text: `.claude/hooks/no_wait_loop.py`, registered for Bash in `.claude/settings.json` (PreToolUse); the line of `.claude/skills/ferrum-run/notes.md` on stopping background commands.*

**Question.** Two workers that had reported left seven loops waiting on `pgrep -f "…"` in their condition running for 15 to 20 hours beside timed gates: the pattern is in the loop's own command line, so it never ends. The practice was written only in the orchestrator's notes.

**Decision.** A PreToolUse hook on Bash, in the project settings, blocks a `while` or `until` whose condition, before its `do`, runs `pgrep -f`, with a message that says to run the awaited command with `run_in_background`. Settings hooks fire inside subagents too (`mirrors/claude-code-docs/en/hooks.md`: hooks from settings files "also run inside subagents"), so it binds every worker without a line in any definition. Tried on the two observed forms (blocked), a plain `pgrep -f`, a `while read` loop followed by `pgrep -fl`, and a heredoc that only names the form (allowed). Its first version matched any mention of the form and blocked this very record's commit; the `do` it now requires is what tells a loop from text.

**Why.** A rule that must bind a running worker is a check at the write, not text (M46); the notes reached the orchestrator only, and the workers were the ones who wrote the loops. The hook costs nothing when the form is absent.

**Lost.** *A line in each agent definition*: it binds only while read, and grows every definition. *A watchdog that kills leftover shells*: it acts after the hours are lost and cannot tell a leftover from a live wait. Not covered: a loop whose body, not its condition, runs `pgrep -f`; no such loop was seen.

**Confidence.** High. **Reopens it.** A leftover loop of another form.

## 2026-12-15 · M84 and M85: one gates runner that commits each output as its gate ends

*Decided by the consultant at the method review of 2026-12-15 (M84 and M85, raised by the orchestrator from the maintainer's questions). Binding text: `docs/workflow/README.md` §5 "Gates runs"; `docs/parity/ferrum-state/plan.md` "Improvement delta" step 4 item 1 ("The runner first") and step 5 item 1. The tool, `tools/gates.py`, is the orchestrator's to write before step 4a's mutation run.*

**Question.** Each gates run was a new shell script (25 scripts, 803 lines under `docs/parity/ferrum-state/conformance/`), and the same defects came back in the next one: every timeout rerun at ten times the limit before sorting hangs, a summary copied after the command that writes it failed, worktrees set up again by hand. And a 13-hour run kept its outputs in a session's scratch directory until the orchestrator copied them; the maintainer asked that an exit or a new session lose nothing.

**Escapes this answers** (ledger, 2026-12-14 and 2026-12-15): `delta/step4/run.sh`'s rerun of every timeout (class `tool`); the stale `mutants-missed.md` of c218e4d and the partial `report.jsonl` kept as the step's replay (class `stale copy`); the coverage that never ran the `#[ignore]`d tests (class `check gap`, a stage script's line copied into the next). Four in one step, each made where a script wrote again what the last one had.

**Decision.** One tool, `tools/gates.py`, runs a list of named gates, each the command its `conformance/README.md` row names, at HEAD or at a commit through `tools/at_commit.py`. It writes each gate's output under `conformance/<run>/` with its README row and commits both as that gate ends; skips a gate committed at the same commit; resumes a mutation pass from its outcomes; takes reruns from `conf_check mutants-missed --timeouts` (M86); and keeps only mutation logs under `.scratch/`, with their outcomes and summaries committed. It is tried before step 4a relies on it: its `--print` for step 4's gates diffed against `delta/step4/run.sh`'s commands, and a gate made to fail on purpose, which must stop the run with its failure written and no earlier summary in its place.

**Why.**
- The defects were in the parts each script rewrote: the order, the reruns, where outputs go. A fix in one script never reached the next. A tool is where a fix stays fixed, which is what the maintainer asked for (2026-12-14) and what their intent says of a defect that comes back.
- Committing each output as its gate ends is "record as it happens" (§5) applied to a run that is neither a worker nor a merge. A lost session then costs the gate that was running, and the next session finds everything else in the repository, not in a scratch path it would have to search for.

**Lost.**
- *A template script copied per step.* Copies drift; the defects came from exactly that.
- *Keeping per-step scripts and a checklist.* A checklist binds the reader who reads it (M46).
- *Committing the mutation logs* (296 MB for step 4): they are read by verifiers through `mutants-missed` and `mutant-probe`, whose inputs are the outcomes, and a clone that needs the logs can rerun the pass.

**Confidence.** Medium-high: the cause is clear and the remedy is the method's standard one; the cost of writing the runner (an orchestrator run of perhaps 150,000 to 250,000 tokens) is estimated, not measured.

**Reopens it.** A gates run the runner cannot express without a script of its own.

## 2026-12-15 · M82: a continuation's card carries the stopped run's results as pasted output

*Decided by the consultant at the method review of 2026-12-15 (M82, raised by the orchestrator, 2026-12-14). Binding text: `docs/workflow/README.md` §5 "Stop-loss", *The account, acted on with no consultant call*; `tools/card_check.py` `quotes`, with its row in `tools/README.md`.*

**Question.** IQ2's card restated what IQ's runs showed from IQ's report and widened a clause ("a range wholly at or past the document's end" equal on every case, which `conformance/delta/iq/table2.txt` refutes for forward cursors). §5 "Context" already says a card states a run's result only as its output, never from a report; the account rule said a fresh run's card is "written from the account and the diff", and only the failing-tests block was checked (M71).

**Decision.** The account says which items remain; what the stopped run found reaches the continuation's card only as its committed output, pasted under a line `From `<path>`:`. `card_check` `quotes` checks that each such block is adjacent lines of its file, and that a section with `**Continues:**` holds at least one.

**Why.** Three of the delta's nine card escapes stated a run's result from a report or memory (M87: TA3, IA, IQ2). The text rule existed and was not enough, so it becomes a check at the card (M46), of the same form as M71's for failing tests. The check cannot see a restatement written beside a pasted block; it makes the output present and quoted, which is what IQ2's card lacked, and leaves the rest to §5's rule. Tried on IQ2's card (see `tools/README.md`).

**Lost.** *Asking the worker to read the stopped run's output itself, with no quote in the card*: IQ2 did that and got it right, but the card's summary was still there to mislead; a card that quotes makes the summary unneeded. *Checking every sentence of a card against outputs*: no data say which sentence is a result.

**Confidence.** Medium: it closes the path the escape took; a restatement beside a quote is still possible and only a reading finds it.

**Reopens it.** A card escape of the same kind in a section that passes `quotes`.

## 2026-12-15 · M87 and M88: why the delta's cards and decisions failed more, and what the planned review is for

*Decided by the consultant at the method review of 2026-12-15 (M87, M88, raised by the orchestrator from the maintainer's questions of 2026-12-14). Binding text: `docs/workflow/README.md` §7 item 2 (the purpose of the review within a stage, M88); `.claude/agents/consultant.md` "Recording" and `docs/decisions/README.md` (a `**Checked against.**` paragraph); `tools/check_refs.py` `CHECKED` (M87).*

**Question (M87).** Card escapes rose from 15 in 184 conformance runs to 9 in 56 delta runs, decision escapes from 9 to 5. The maintainer asked whether the cause is the delta itself or the cards no longer keeping their history (M64), and observed that the consultant also erred more.

**What the escapes show** (the ledger's rows, their causes read):
- *Cards.* Of the delta's 9: 3 stated a run's result from a report or memory (TA3, IA, IQ2); 4 met a kind of work no earlier step had (TA2, TB2, TB1, I1); 2 were mechanical. Step 4 added 3 more: a unit written from `ROUND_UNIT` without running `mutant-probe`, a list of findings written from reports instead of `conf_check items` (Q232), and a run check that did not hold the removed-name check (M92). No cause names a missing earlier section: the delta's kinds of card had no earlier section of their kind to keep. So M64 is not the cause, and restoring the history would not have prevented one of them.
- *Decisions.* After the reading rule of M67 was written in my definition (2026-12-12, 16:01), four decisions still wrote a step from the case in hand: Q202 (4bb39a4), Q215 to Q217 (98f68ed), Q221's 1,100 lines (cf912e9), and Q222, which prescribed a removal without reading `conf_check line` and `round`. The rule was text read at every call, and did not hold: the defect is mine, repeated.

**Decision.**
- *Cards from a report or memory* are now checked at the card: M71 (failing tests) and M82 (a continuation's results, `card_check` `quotes`). Step 4's list of findings is answered by Q232 (the list is `conf_check items`' output).
- *Cards for a new kind of work* stay with the pilot and the next run, which found all four; no check knows in advance what a new kind needs.
- *M64 stands*; no history goes back into the cards.
- *My decisions.* An entry whose binding text writes a plan step carries a `**Checked against.**` paragraph naming the tool functions each step runs through and the run outputs each fact rests on, and `check_refs` fails an entry from 2026-12-16 without one that names an existing path. A line cannot prove I read the function; it forces the act at the moment of writing, the same way M71 forces the paste, and makes an unchecked step visible to whoever reads the entry. Tried: on a seeded file, an entry citing `tools/conf_check.py:120` and an output passes, one citing "the code of round" fails, one whose binding text names no plan passes unchecked; with the date set to 2026-12-13, all 25 entries since then that write a plan step fail, none of them holding the paragraph.

**Question (M88).** The two planned reviews opened with where the tokens went and revised step figures, which the ledger already holds; one named my own defect of writing from the case in view and changed only my memory, and the defect came back (above).

**Decision (M88).** `docs/workflow/README.md` §7 item 2 now says what the review within a stage is for: what the stop-loss calls gave by accident, by reading the runs. It takes each escape since the last review, reads the run or step that made it, names the producing step and changes it, by a tool or a check where data show the defect; a kind left unchanged is a question with its id; costs enter only where a change is about cost. This review did so: the M93 trace (no conformance mutation pass had generated mutants of the functions the delta's findings name), the M86 measurement (63 of 78 timeouts were hangs at the first pass), M82, M90 to M92 and the `CHECKED` check above.

**Lost.**
- *Restoring merged sections to the cards.* No escape's cause is their absence, and they made the cards logs (M64).
- *A second reader of every decision before it binds.* It would catch more than the line, at a call per decision; the escapes above were all found by the next run, visibly, at one round each. Weighed again if `CHECKED` does not stop the kind.
- *Keeping the review's account of tokens.* The ledger is that account.

**Confidence.** M88 high. M87: high that M64 is not the cause; medium that `CHECKED` stops my repeated defect, since it checks a form.

**Reopens it.** A decision escape of the same kind in an entry that holds a `**Checked against.**` paragraph (then a second reader is the next step); a card escape whose cause is a missing earlier section.

## 2026-12-15 · The method review at the third 1,000,000 tokens of `ferrum-state`'s delta (step 4's round)

*The consultant, held in the call of kind `question ferrum-state` for Q228 to Q232 (`docs/workflow/README.md` §7 item 2, read as M88 now says). The decisions it made have their own entries of this date: M90, M92, M91, M86, M93, M89, M83, M84 and M85, M82, M87 and M88.*

**Each escape since the last review, by the step that made it, and what changed there** (ledger rows of 2026-12-14 and 2026-12-15):
- *My decisions* (Q221's 1,100 lines with no run; Q222's removal prescribed without reading `conf_check line` and `round`): a repetition after the reading rule of M67 was text; now `check_refs` `CHECKED` (M87).
- *The orchestrator's cards and lists* (IQ2's results from a report; the step 4 unit written from `ROUND_UNIT` without `mutant-probe`; Q232's hand list of findings): M82's `card_check` `quotes`; Q232 makes the findings `conf_check items`' output; M90 lets `mutant-probe` run beside other calls, so the card's unit can be run and not supposed.
- *The gates scripts* (every timeout rerun at ten times the limit; two stale copies of a summary and a replay; the coverage that skipped `#[ignore]`d tests): M84 and M85, one runner that commits each output as its gate ends; M86, hangs sorted from the first pass.
- *The conformance stage's mutation scope* (four mutants first generated in the delta's whole-crate pass, in functions no conformance pass had mutated): M93, the pass a verdict rests on covers the whole crate.
- *Run checks* (`round-check` lacking the removed-name check that `tests` holds): M92. *Fixture citations no tool read*: M91, read at the write and by the rechecker.
- *Doc texts* (`# Panics` texts that state a row's condition, not the computation): step 4a's ID card.

**Expectations settled:** E171 partial, E172 confirmed, E175 partial, E178 confirmed, E179 confirmed. **Opened:** E180 to E187.

**Not changed, and why.** The four card escapes of new kinds of work (M87) are found by the pilot or the next run; no check knows a new kind in advance. No question is left open by this review: M82 to M93 are decided.

## 2026-12-15 · M94, E180 and the acceptance of ferrum-state's restated verdict

*Decided by the consultant, in the call of `ferrum-state`'s improvement delta step 4 item 4 (`docs/decisions/ferrum-state.md`, "The restated verdict accepted, with Q233 and the label `IMPROVED`"). M94 raised by the orchestrator (`docs/workflow/learnings.md` W85); E180's measurement reached at step 4b. Binding text: `docs/workflow/README.md` §5 "Gates runs" (M94), and `docs/parity/ferrum-state/plan.md` "Improvement delta" step 4 item 4 (a), the change of `tools/gates.py` to make; `tools/conf_check.py` `recheck_results` and `RECHECK_CITED_EXEMPT`, `tools/README.md` the row of `conf_check.py`, `.claude/agents/rechecker.md` item 3 (E180).*

**Question.** (M94) A gates run with no `--at` runs in the main tree and names in its header the commit it started at; cargo mutants copies the tree once per job, minutes to hours apart, and the orchestrator merges workers' runs into that tree meanwhile. (E180) M91 asked the rechecker, where it agrees, to read each check the recorded evidence cites for what it is cited for: did it?

**Decision.**
1. *M94.* Every gates run runs in a tree of `tools/at_commit.py` at the commit its header names (HEAD's, without this run's own `gates(...)` commits, when no `--at` is given), under the run's scratch directory, removed at the end. When the run has no `handoff`, `target/replay/<crate>/full.jsonl` and its stamp are copied in from the main tree, so that `items` reads them under the stamp's check. At each gate's end the tool checks that the tree's HEAD is still the named commit and that its `crates/` and `tools/` are as `at_commit` left them, and fails the gate otherwise. The check of a dirty `crates/<crate>` or `tools/` in the main tree stays (`at_commit` copies the main tree's `tools/`). The orchestrator makes the change (`tools/gates.py` `Run.__init__`'s `self.tree`, `main`'s worktree set-up and removal, the docstring) and tries it before the acceptance gates: a commit made in the main tree while `handoff` runs does not reach the worktree, and the header names the worktree's HEAD.
2. *E180.* Refuted: three drawn rows of `raw/recheck-delta.jsonl` cite fixtures, and none of their `settled` fields names them; the transcript shows two of them only in the reveal. I read those citations and both hold, so no verdict moves. The instruction is replaced by a check at the write (M46): `recheck --results` fails an agreement (`agree`, or `agree, evidence wrong`) whose `settled` does not name every fixture id and test function its line cites. The four re-check files written before the check are exempt by name (`RECHECK_CITED_EXEMPT`); `rechecker.md` item 3 tells the rechecker to complete such a row with `recheck-settle`.
3. *The review of the method.* This call does not hold it: worker runs since the last review (2026-12-15's, at step 4a's start) come to about 910,000 tokens by the ledger's `step` rows, under the 1,000,000 of `docs/workflow/README.md` §7; the end-of-stage review of step 5 comes first.

**Why.**
- *M94.* A gate's output is evidence only for the commit it names (Q229's rule for citations, and `round`'s `<dir>@<rev>`). In the main tree that holds only if nobody merges for the length of the run, which is hours for a mutation pass, while the orchestrator's merges are the work's normal rhythm. A tree per run makes the header true by construction, so no rule asks the orchestrator to stop merging. `at_commit` exists and was tried (M75); the cost is a build per run in a fresh target directory, minutes against passes of hours.
- *E180.* An instruction the rechecker did not follow, in a step whose use is to catch what the producer missed, is what M46 says a check at the write replaces. The check uses `recheck_citations`'s own patterns, so it reads the citations that tool already counts.

**Lost.**
- *(M94) A rule that the orchestrator does not merge while a gate runs.* It holds only while remembered, and stalls the work for hours.
- *(M94) `--at` only for older commits, and a check that HEAD did not move.* It finds the defect after the run, a pass of hours lost.
- *(E180) Re-running the rechecker on the two rows.* The citations were read and hold; the gap is the instruction's, for the next re-check.

**Confidence.** High on both; M94's cost per run is medium (the fresh build's time is not measured: E189 reads it).

**Reopens it.** (M94) A gate that cannot run in a worktree (a path outside the tree that a gate writes and another reads); a build per run that costs more than a tenth of the run. (E180) A test function cited by a form the patterns miss (`file.rs:line` alone), which the check then does not ask about.

**Expectations.** Settled: E135 revised, E180 refuted, E181 partial. Opened: E188 (the cited-checks check), E189 (M94).

**Checked against.** `tools/gates.py:76` (`Run.__init__`, `self.tree` the repository root without `--at`) and `tools/gates.py:332` (`main`, the dirty check and the worktree set-up only under `--at`); `tools/at_commit.py` (its docstring: HEAD's `tools/` copied in, `.worktreeinclude` linked); `tools/impl_check.py:142` (`target`, under the tree's own root) and `:295` (`full_report`, the stamp); `tools/conf_check.py:1730` (`recheck_results`, run with `--class D --results` on `raw/recheck-delta.jsonl`: passes by its name, and on a copy under another name fails on `conformance-state.jsonl:482`, `conformance-facet.jsonl:189`, `conformance-change.jsonl:331`); `docs/parity/ferrum-state/conformance/delta/step4a/timeouts.txt` (E181); the ledger's `step` rows since 2026-12-15's review (the method review's count).

## 2026-12-15 · M95: a continuation that ends with every item committed is merged; a deviation line's clauses are checked by a tool

*Decided by the consultant, in the stop-loss call on M95 (raised by the orchestrator; `docs/workflow/learnings.md` W86). Binding text: `docs/workflow/README.md` §5 "Stop-loss"; `.claude/agents/implementer.md` (the rule for a `cm6 deviation:` line of an improvement); `tools/oracle_patch.py` `join` and `clauses`, and their row in `tools/README.md`.*

**Question.** Implementer `delta/IQ233b`, which continued the stopped `delta/IQ233`, passed its report line too (120,011 against 70,000) but ended with every item committed and its checks passing. The same pair happened on `TextIterator::next`'s line (IQ, IQ2). Is this a stop-loss, what does such a line cost, and does `EditorState::facet`'s new line need a reading by another context before plan step 4 item 4 (e)?

**What I read.** The two runs' transcripts (`tools/ledger.py usage --timeline`): IQ233 spent about 20,000 tokens reading `facet.ts`, 15,000 reading `oracle_patch.py`, and about 30,000 on analysis scripts of its own (`an2.py`, `model.py` in its scratch); IQ233b wrote `an.py` and a `model.py` of about 10,000 tokens to check its clauses against the join, and read `facet.ts` again. IQ left `analyze2.py`, `hyp.py` and `h4.py` (`conformance/delta/iq/`). Four runs, the same analysis scripted four times.

**Decision.**
1. *The stop-loss.* A continuation that passes its report line and ends with every item committed and its checks passing is merged as any other; its overrun is in its row. The stop-loss fires when a continuation's account leaves items not committed, which `card_check` already counts at the card of the run that would continue it (M81). §5 says so.
2. *A tool for the part determined by data.* `oracle_patch.py join` pairs a script's two outputs (one line per case, `{"n", "obs"}`, dimensions in the name); `clauses` checks a file holding the line's clauses as expressions over those dimensions: every clause holds on every case it selects, with its outcomes where it states them, and every differing observation is named by a clause. The implementer writes the clauses file, runs the check until it passes, and commits it with the line; it writes no analysis script of its own. A reader then reads only whether the prose says what the clauses say.
3. *The facet line needs no further reading before (e).* I wrote its clauses from its text, as another context, into `conformance/delta/imp012/tabdep-clauses.txt`, and `clauses` passes on `tabdep-join.tsv`: eleven clauses, each holding, and none of the 1,826 differing observations unnamed. My first reading of "an input lists before the next step of the path" was wrong (I counted `F[tab,H]` as excepted); the check failed on four lines, and the line's own wording was the right one.
4. *What such a line costs.* Two lines of this kind, measured: 220,538 and 255,030 tokens in two runs each, against a plan figure of 80,000 that no run had measured. A plan that asks for one prices it from these (two cards when above 140,000: the script and its outputs, then the line from the join), until runs with the tool give a new figure.

**Why.** The report line catches a price, not a fault (M62); a continuation that commits everything has nothing in doubt, so calling the consultant for it is the call M81 already removed for rounds. The analysis each run scripted is a join and a predicate check: determined by data, and done four times (W35). Writing the clauses as data moves the fact to the moment the author knows it (`docs/workflow/evolution.md` §4, question 3), and lets a second reader check the prose against a file instead of re-deriving the cases. A deviation line is the only record a caller has that a difference is intended; a false clause would pass every gate silently, which is why the facet line got a reading and why the reading is now a check.

**Lost.**
- *A verifier run on the facet line* (about 150,000 tokens). The clause check gives the same reading with an output that runs again.
- *Leaving the stop-loss text and raising the figure only.* The next continuation that commits everything would still call me.
- *A predicate language with its own syntax.* Python expressions over the dimensions are enough, and a misspelled name fails.

**Confidence.** High on 1 and 3; medium that the tool lowers a line's cost (E190 measures it).

**Reopens it.** A deviation line whose clauses pass the check and whose prose a reader finds false; a script whose cases cannot be named by dimensions.

**Checked against.** `tools/card_check.py` `redo` (a continuation of a continuation fails without `Stop-loss:`, M81); `tools/oracle_patch.py` `join` and `clauses`, run on `docs/parity/ferrum-state/conformance/delta/imp012/tabdep-join.tsv` with `tabdep-clauses.txt` ("checks passed"); the ledger's `step` rows of IQ, IQ2, IQ233 and IQ233b.

## 2026-12-15 · The end-of-stage review of `ferrum-state`'s improvement delta, part (a)

*Decided by the consultant, in part (a) of the end-of-stage review of the improvement delta, from 619f903 (release 0.1.0) to be5b6a3 (release 0.2.0). Binding text: `tools/bench_report.py` (the group `melhoria`) and the page and `entries.json` it wrote again; `docs/workflow/README.md` §1 (an improvement's cost in time is weighed at the restated verdict) and §5 "Commits" (the commit hook); `.claude/hooks/commit_refs.py` and `.claude/settings.json`; `tools/release.py` `check` and `docs/workflow/conformance.md` §4; `docs/parity/ferrum-state/plan.md` "Improvement delta" step 5 item 1; `.claude/agents/consultant.md` "What to read for the call"; `docs/workflow/questions.md` M96; `docs/workflow/evolution.md` §2; the crate's part in `docs/decisions/ferrum-state.md`, "What the improvement delta cost in time".*

**Question.** What the delta cost and where, which step made the defects a later step found, what each step was for and whether it did it at the least cost, and which expectations came in.

**Where the tokens went.** The delta cost 12,455,158 tokens in 85 runs, more than the implementation stage (8.79M), for ten adopted rows and fifteen evaluated.

By step:

| Step | Tokens |
|---|---|
| step 3 batch B | 3.45M |
| step 4 verifiers | 2.22M |
| step 3 batch A | 1.89M |
| step 4a, 4b, item 4 | 1.66M |
| the closing and Q221 | 1.18M |
| the pilot | 0.83M |
| step 2 | 0.73M |
| step 1 | 0.39M |

By role:

| Role | Tokens | Runs |
|---|---|---|
| consultant | 4.95M (40%) | 23 calls |
| verifier | 2.82M | 17 |
| implementer | 1.53M | 11 |
| test-writer | 1.44M | 12 |
| spec-auditor | 1.08M | 7 |

My share is the largest. Most of it went to Q208–Q219, calls that answered ten row escapes, all made by step 2's reference prose: a reference written from a reading of part of the row's domain. That cause was removed on 2026-12-13 (README §1, the domain rule). E161 confirms it held: no later row escape had that cause. The rest of the consultant cost is the pilot review, the stop-loss calls (M81, M95) and the verdict's acceptance, which are judgment.

**The escapes.** 65 in the delta: about 18 made by me (step 2's rows and references, decisions, the plan), 17 by tools, 16 by the orchestrator (cards, records, scripts, stale copies), 6 by implementers, 1 each by a verifier and a test-writer, and 5 carried from the conformance stage.

Since the third 1M review (E187 asks that each be named with its producing step and its change):

| Defect | Made by | Change |
|---|---|---|
| `EditorState::facet`'s deviation line | IB | Q233, then IQ233 and M95's clause check |
| open mutants of the `__test` instrument | my M93 decision | fixed at the cause |
| `recheck_citations` and `REMOVED` | my Q227 decision | fixed at the cause |
| `card_check` and `redoes=none` | the tool | fixed |
| `facet`'s `# Panics` comparison (de659b8) | ID | ID2 fixed it; the verifier V caught it; M96 raised |
| `gates.py` copied `.scratch` | the tool | `NO_IGNORED` |
| `gates.py` `run_timeouts` | the tool | fixed |
| survivor and round file names | the tool | `@rev` |
| `guard.py` and `git diff` | the hook | fixed |
| items never derived `IMPROVED` | the tool | fixed |
| plan step 5 item 1's cm6 count | my M85 decision | the step's text written again (this entry) |
| the page's group `melhoria` | my M73 definition | `bench_report.py` fixed at the cause (this entry) |

Two classes repeat:
- *A decision changes what a tool or a state means without reading every step and tool that reads it.* Q222, M93, Q227 and M85 all did this. `CHECKED` answers it from 2026-12-16 (M87), and E188 measures it. Nothing new is needed until that measurement comes in.
- *A `# Panics` text written from probes that cover part of its condition.* Eight such escapes in the crate, two on one site in the delta. Every one was caught by a planned reader, so none reached a release, but each costs a verifier finding and a fix run. It needs a trial before a rule, so it is M96, decided before `ferrum-view`'s first `# Panics` text.

**What I found that no step had.** Reading `delta/bench/entries.json` for E173:
- The page counted 5 entries as faster through an improvement. Two of them, `char.find_cluster_break` and `editor_state.word_at`, were made *slower* by `state.imp.001`: 8.9 to 43.9 ns and 184 to 322 ns at 100n, both still faster than cm6. My M73 definition said "changed against the floor" under a name that says "faster", and the tool took `mais lento` into the group.
- Two more entries of the same row, `column.count_column` (590 to 2,453 ns, cm6 1,830) and `column.find_column` (405 to 1,743 ns, cm6 1,383), are now slower than cm6.
- G8 judges growth class only, so it passed all four, and the restated verdict did not mention them.

**Decision** [high].
1. *The group.* `melhoria` takes an adopted row's entry only when the delta made it faster beyond the band, or it is new. The page's subtitle and the tool's output now name the entries the delta made faster and slower. The page and `entries.json` were written again from the same runs and notes (89a74ef's): `melhoria` 3, `nativo` 161, `parecido` 38, `lento` 43; faster in the delta 1, slower 4. The page loads in headless Chromium with its rows and the new sentence. The record row in `conformance/README.md` says so.
2. *An improvement's cost in time is weighed.* README §1: the restated verdict lists every G8 entry the delta made slower beyond the band, and the consultant's acceptance says for each why the cost is accepted or when it is recovered. For this delta I did that in the crate's record: accepted, a few microseconds per line against a millisecond target, with the recovery as the register row `state.imp.026`.
3. *A release entry is whole at its first commit.* The first 0.2.0 commit (98e49c2) lacked the seven declined and scheduled rows the plan named. The orchestrator remade it before push. After a push it could not have been remade: the tag is made from the first commit that adds the heading and is never moved. `tools/release.py check <crate>` fails on a version other than `Cargo.toml`'s and on a row adopted, declined or scheduled since the previous entry that the entry does not name. Tried: it fails on 98e49c2 naming those seven, and passes on be5b6a3. The orchestrator runs it before the release commit (`conformance.md` §4).
4. *`check_refs` at every commit.* A plan line of 6,069 bytes stayed through five commits of two roles (E143). The rule "run it on what you wrote" binds no one at the moment of writing. The PreToolUse hook `commit_refs.py` runs it on the `.md` and `.py` files a `git commit` records under `docs/`, `.claude/`, `tools/` and the root's READMEs, and blocks the commit on findings. Tried:
   - it blocks a seeded plan through a `-m` holding `;` and `&&`, a heredoc message, `git -C` and `VAR=… git commit`;
   - it passes `git log --grep commit`, `echo git commit` and commits of `crates/` only;
   - a commit of four files and a decision record runs in about 0.1 s.
5. *The plan's count.* Step 5 item 1 now says that every Ferrum run times cm6 beside it, so cm6 ran three times and the page reads two.
6. *My reading lists.* `guard.py paths` for a step's write paths (the `plan` kind), and `ledger.py`'s fields (the `method` kind), each read outside a list in five or more calls (E147).

**Judged by purpose.**
- *Step 2* (the rows and their references) made the most costly defects, through prose references. The domain rule fixed that.
- *Step 3* (the code per row, under row gates) did what it is for: every row's change stayed inside its behaviors (E10), and the gates named every failing test (E155).
- *Step 4's verifiers* (2.22M) caught the two `# Panics` errors and the deviation lines no tool checked. M95 already moved the deviation lines to a tool; M96 asks the same of the panics texts.
- *Step 5* (the page and the release) gave the maintainer the comparison asked for, but no step read it for regressions. Item 2 gives that reading to the acceptance, where the judgment is.

**Why.**
- The maintainer judges a page by what it shows, so one that counts a slowdown as an improvement misleads them. That is a hidden error of the worst kind: no gate fails on it.
- A cost below cm6 is below the floor of native performance. Weighing it belongs where the improvement is accepted, because that is where the trade is made.
- The hook and the release check put a rule that binds every session where the writing happens (M46), and each was seen to fail on the real defect.

**Lost.**
- *A G8 criterion on constant factors.* A per-entry threshold would fail on noise and on trades the maintainer wants, such as correctness for microseconds. The weighing is judgment, and the tool gives it its list.
- *The hook in the orchestrator's skill only.* That is the rule that already failed in E143.
- *Requiring every register row in every changelog entry.* It repeats old rows in every version. The rows that changed since the previous entry are what a reader of that version needs.

**Confidence.** High on 1, 3, 4 and 5 (each tried on the real case). Medium on 2's cost to later acceptances, which E193 measures.

**Reopens it.** A hook block judged a false positive (E191); a release whose entry still needed a second commit (E192); an entry made slower that a restated verdict leaves unnamed (E193).

**Expectations.**
- Settled: E10, E95, E132, E157, E161, E173, E183, E187 confirmed; E130 refuted; E143, E147, E155, E184 revised; E150, E189 partial.
- Opened: E191 (the hook), E192 (the release check), E193 (the cost in time).
- E162, E165, E171, E175 and E181 wait on `ferrum-view`; E144 is part (c)'s.

**Checked against.**
- `tools/bench_report.py:101` (the group, changed) and the run of it with the page's own arguments ("changed in the delta: faster 1, slower 4").
- `docs/parity/ferrum-state/conformance/delta/bench/entries.json` (the four entries).
- `tools/release.py` `commit_of` (the tag's commit is the first that adds the heading) and `check`, run in a worktree of 98e49c2 (exit 1, seven rows) and on the tree (exit 0, 17 of 17).
- `tools/check_refs.py` `main` (decision records checked only through `docs` or `docs/decisions`, which the hook passes).
- `tools/gates.py:150` (the g8 gate runs `cargo bench` and cm6's `g8.ts` in one gate, the fact behind step 5 item 1).
- `python3 tools/ledger.py report ferrum-state` and the escape rows after E187's.

## 2026-12-15 · The end-of-stage review of `ferrum-state`'s improvement delta, part (c): roles and tools

*Decided by the consultant, in part (c) of the end-of-stage review (kind `coherence`), on `docs/workflow/reviews/method-improvement-delta-roles-and-tools.md` (18 findings, line numbers at 1a88cc9). Binding text: `.claude/skills/ferrum-run/SKILL.md` items 7 and 10 and "What the work cost and missed"; `.claude/skills/ferrum-run/notes.md`; the docstrings of `tools/at_commit.py`, `tools/conf_check.py`, `tools/impl_check.py`, `tools/mir_graph.py` and `tools/ferrum_pub.py`; the `--help` of every tool of `tools/` that reads `sys.argv`; `tools/check_refs.py` `HELP`; `tools/README.md` (its header and the rows of `at_commit`, `bench_report`, `conf_check`, `oracle_patch`, `src_readme`, and the line on probes).*

**Question.** Which of the reviewer's findings are defects, who fixes each, and what keeps each kind from coming back.

**Classified.**

| Finding | Defect? | Why, and what was done |
|---|---|---|
| R1 | yes | The skill's item 7 kept the stop-loss M95 replaced (a continuation that passes its line with every item committed is merged). Rewritten from §5. |
| R2 | yes | The skill put the release mark after part (c); `conformance.md` §4 and README §7 item 2 (c) have it made at acceptance, before the next step, and (c) only checks it. Rewritten. The mark is set: `python3 tools/release.py plan` gives `ferrum-state-v0.2.0` at be5b6a3, remote tag at its commit, and `release.py check ferrum-state` passes. |
| R3 | yes | A size figure (60,000) that grew to 95,012. The sentence now states the limit that matters (above the 30,000 a skill prints inline), not a figure. |
| R4 | yes | A practice M84 made method (README §5 "Gates runs", `tools/gates.py`) stayed in the notes, which say such a practice leaves them. Removed. |
| R5, R6 | yes | `at_commit`'s docstring and row described one call per gate script, which M94 replaced by `gates.py` at every run. Both rewritten; the docstring now says what `gates.py` does with the tree (keeps it in its run's `.scratch/` `wt`, removes one of another commit), read from `tools/gates.py:93` and `:378`. |
| R7 | yes | The row kept M78's refusal of a site inside a foreign trait's impl, which M78's last part removed. Removed from the row. |
| R8 | yes | The `items` row lacked `IMPROVED`, which Q233's acceptance made the tool derive. Added. |
| R9 | yes | The docstring of `round --close` said it fails on a CLOSED branch or line the coverage lists; since Q226 that is a `closed:reopened` row (`tools/conf_check.py:2942`). The docstring is the reference, so its error was the binding one. Rewritten. |
| R10 | yes, six | `mutants-missed --timeouts` (M86), `coverage`'s rule on ignored tests, `recheck --results`'s `settled` (M91, E180), `tree`'s `.scratch/` check (M68), `code`'s ignored tests (M69), `row-gate`'s optional options: each added to its docstring from the code. |
| R11 | yes | `mir_graph`'s docstring lacked M78's edges and its second user, `g6 --row`. Added. |
| R12 | yes | Fourteen rows of `tools/README.md` hold trial records and replaced behavior ("no longer fails", "before the fixes"): a log in a table the orchestrator reads at every stage (the file is 88,657 bytes, the `conf_check` row alone 39,275). A trial belongs to the record of the decision that adopted the tool (its `**Checked against.**`), where it is history; in the row it is a second copy that drifts. The header now says so. The sweep of the fourteen rows is the orchestrator's, before `ferrum-view`'s S0 (it wrote most of them, from the decisions that cite them), and the check `TRIAL` (next entry) holds it from then. |
| R13 | no | A run's outcome given as the reason for a rule ("four of five lines … stated cases it does not make (M69)") is a reason with its record's id, true as stated, and README §5 "Context" asks that a rule give its reason (W28). What would be a defect is a figure stated as present state that drifts; none of the quoted lines is one. |
| R14 | yes | Seven tools crashed or printed nothing on `--help` while the README makes `--help` the reference. Every tool of `tools/` that reads `sys.argv` now prints its docstring and exits 0 on `-h` or `--help` (`ferrum_pub` got a docstring from its comment block). `mir_graph` is a module, not a command; its row says so. So the class does not come back, `check_refs` gains `HELP`: a Python file of `tools/` that reads `sys.argv` and has no docstring, or names neither `--help` nor `argparse`. Tried: before the fix it named twelve tools: five of the reviewer's seven that crashed (the sixth, `check_refs`, named `--help` in no code then and was fixed with them; the seventh, `mir_graph`, is a module and reads no `sys.argv`), and seven that printed their docstring only through a branch for unknown arguments, five of them with exit 2; after the fix, none, and each of the thirteen exits 0 on `--help`. |
| R15 | yes | The row's `--label` lacked `cm6`. Added. |
| R16 | yes | "plan step 5 (g)" in rows, docstrings and comments of tools pointed to the conformance stage's step 5, and since the delta wrote a step 5 of its own it reads as the delta's. One sentence in the tools' header now says that a cited step of a closed stage is the plan as that stage ran, at the commit the plan's header names (step 5 (a) to (i) being the conformance stage's), and the plan's header names both commits (the crate's entry of the same day). Rewriting some forty comments would fix the same thing at forty places that drift again. |
| R17 | yes | The "Used in" of `conf_check` and `oracle_patch` named the orchestrator only; workers run `line`, `round-check`, `mutant-probe`, the recheck commands, `g6 --row`, `run`, `join`, `clauses`. Rewritten from the definitions. |
| R18 | no | Two kinds of probe: a specification chunk's committed ones and a researcher's throwaway runs. The line now says which is which, and how a researcher's run reaches a decision (the input and output its report quotes). |

**Why the sweep is the orchestrator's and the check comes after it.** The commit hook runs `check_refs` on every committed `tools/README.md`, so a `TRIAL` check committed before the sweep blocks every edit of the file until the sweep is done. That is the order wanted: the sweep is the next edit of the file. Doing it in this call would mean reading 88 KB of rows to remove clauses whose replacement needs the decisions each cites, which the orchestrator, who wrote them, reads at a lower cost.

**Lost.**
- *Leaving the trial records* as evidence that each tool was tried. The evidence is the decision's `**Checked against.**`, which `check_refs` `CHECKED` already requires; the row's copy is what drifted (R5, R7, R9 were each a row or docstring that kept an earlier behavior).
- *A dynamic `--help` check* that runs every tool at commit. It would run a tool whose argument handling is broken with `--help` as its argument: on the reviewer's run, `spec_facts` and `oracle_fresh` took it for a crate name and failed reading its directory, and a tool that writes before it fails would write there. The static check names the form, and the fix is the same three lines everywhere.

**Confidence.** High on every classification (each read against the code or the decision it cites). Medium that `HELP`'s static form never misses a tool that names `--help` without answering it; a reader's run of `--help` would show it.

**Reopens it.** A tool whose `--help` fails while `HELP` passes; a row of `tools/README.md` that keeps a trial after the sweep.

**Checked against.**
- `tools/gates.py:93`, `:378` to `:381` (the run's tree).
- `tools/conf_check.py:2926` to `:2942` (`closed:reopened`), `:2436` to `:2460` (`--timeouts`), `:1102` (`coverage`).
- `tools/impl_check.py:1055` to `:1067` (`row_gate`'s options), `:1023` (the `.scratch/` check), `:975` (`code`'s ignored tests).
- `tools/mir_graph.py:170` to `:182`, `:232` to `:240` (M78's edges).
- `python3 tools/<tool>.py --help` on each of the thirteen tools after the change: exit 0, the docstring printed.
- `python3 tools/check_refs.py tools`: `HELP` 12 before the fix, 0 after.
- `python3 tools/release.py plan` and `python3 tools/release.py check ferrum-state` (the release mark).

## 2026-12-15 · `check_refs` `TRIAL`: a row of `tools/README.md` states what the tool does now

*Decided by the consultant, in part (c) of the end-of-stage review of `ferrum-state`'s improvement delta (R12 of the roles-and-tools review; the previous entry). Binding text: `tools/check_refs.py` `TRIAL` and its docstring. Ledger: E194.*

**Decision.** `check_refs` fails on a row of `tools/README.md` that holds "tried" or "seen to fail". Fourteen rows fail it at this commit, so the commit hook blocks the next commit of the file until they are swept. The sweep is the orchestrator's, before `ferrum-view`'s S0: in each row, every trial record and every clause about a behavior a change replaced goes (each is already in the record its decision wrote, or in git), and what the tool does now stays, checked against its docstring where the two differ (the docstring is the reference). A row whose only statement of a behavior is inside a trial record keeps the behavior, rewritten as what the tool does.

**Why a check.** The rule "a living file holds current state" was already written (`.claude/rules/writing.md`, M64 for plans and cards) and did not hold for this file: every tool change appended its trial to its row, the cheapest edit, and nothing showed the growth (the precedent of M34 to M38). A form check at the write is what held for plans (`PLAN`) and decision records (`CHECKED`).

**Lost.** *A size limit per row,* as `PLAN` has per line: the `conf_check` row is long because the tool has many subcommands, and a limit would split it without removing what drifts.

**Confidence.** High that the check names the clauses meant (its fourteen rows were read for them); medium that the sweep brings the file under 70,000 bytes (E194).

**Reopens it.** A row that needs "tried" to state what the tool does.

**Checked against.** `python3 tools/check_refs.py tools/README.md`: 14 `TRIAL` findings at this commit, on rows 16, 19, 24 to 34 and 36; `tools/check_refs.py` `check_state` (where the check runs) and `main` (the hook passes the committed file by name).

## 2026-12-15 · The end-of-stage review of `ferrum-state`'s improvement delta, part (c): the method

*Decided by the consultant, in part (c) of the end-of-stage review (kind `coherence`), on `docs/workflow/reviews/method-improvement-delta-method.md` (26 findings, line numbers at 1a88cc9). Binding text: `docs/workflow/conformance.md` §2 G5 "Improvements", §4 and Appendix A; `docs/workflow/implementation.md` §6; `docs/workflow/specification.md` the schema of `raw/behaviors.jsonl` and step S6; `docs/workflow/README.md` §1 "When an improvement is made", §3's table, §5 "Budgets" and "Versions", §7 item 2 (b), §8; `docs/foundation/ferrum-foundation.md` "Status"; `docs/workflow/questions.md` M96; `tools/gates.py` `NIGHTLY`; `docs/parity/ferrum-state/questions.md` Q234; the ledger's escape of 2026-12-15 on the G5 criterion.*

**Question.** Which of the reviewer's findings are defects, who fixes each, and what rule tells history that belongs in binding text from history that does not.

**The rule for class (d).** A run's outcome inside binding text is kept when it is the rule's reason in one clause, true as dated history, with the id of its record: README §5 "Context" asks that a rule carry its reason, and a reader who meets a rule without one cannot tell whether a new case falls inside it (W28). It is a defect when it is a figure stated as present state that drifts (a size, a count "of the crate"), when it contradicts the rule beside it, or when it is a history longer than its reason (a list of runs). By that rule R11, R12, R13, R14, R15, R18, R19, R20 and R21 are kept: each is one clause with its record, true of the run it names (R21's 4,950 fixtures is the count at W39 and W40, which it cites). R10 and R17 are removed, and R16 gets its record.

**Classified.**

| Finding | Defect? | Why, and what was done |
|---|---|---|
| R1, R2 | yes | The briefs still had `src/README.md` written by hand after the verdict; M72 made it generated by `tools/src_readme.py` and checked at every gate. Both rewritten. |
| R3 | yes | The restatement named only G4 to G6; M93 (G2 on the whole crate) and README §1 (G8 for the entries made slower) need the others, and the restated verdict ran all ten. Rewritten to "every gate runs again at the delta's last commit". |
| R4 | yes, mine | The delta's plan wrote G5's criterion without the brief's clause that an improvement whose difference no generator produced does not pass, and seven of the ten adopted rows passed with no fresh case differing. Whether the clause should fail them depends on what it is for, which no decision says (it was written with D16 before any row existed), and the rows differ: three refuse an input generators drawing valid calls may never make, one changes how a value is built, three change results of valid calls. That needs facts not yet gathered (coverage of the patched lines by the fresh cases; which generator draws each row's calls), so it is raised as Q234 and not decided here. Meanwhile the clause stays, and the brief says that a verdict lists each such row beside G5 until Q234 is decided; the restated verdict's G5 row gets that list (the orchestrator's record). The escape is in the ledger (class `decision`, fix `open`, Q234). |
| R5 | yes | "Every `candidate` row is settled there" read as no candidate outliving the delta, while six candidates carry a later `when` that G6 accepts. Rewritten: the delta settles the candidates whose point is the delta, and the verdict lists the others with their point. |
| R6 | yes | S6 described the review as one consultant call; it is the three parts of README §7 item 2 since M65. Rewritten. |
| R7 | yes | `g8_pairs` of `raw/improvements.jsonl` (Q225), which `conf_check g8` and `bench_report` read, was not in the schema. Added after `note`, from `tools/conf_check.py:1224` (what a pair must be). |
| R8 | yes | Every row of `ferrum-state`'s `raw/behaviors.jsonl` holds `deps` (tags D1, D2, D5, D6, D8), which the schema does not list. Traced: M3 (2026-11-10) made it the tag of the foundational decisions a behavior depends on, read by the fixture rules of that time; the rewrite of 8f31316 (2026-11-13) replaced those rules by the text classes of `specification.md` §5 item 3, a property of the behavior, and dropped the field from the schema and the card. No rule writes it and no check reads it; only `tools/spec_synth.py` renders it as a column. A dead field in rows the next crate's auditors read as examples is a field they may copy, so it goes: the orchestrator removes it from the rows and the column, with `spec_check` passing (the rows are the specification's data, not mine to write). |
| R9 | yes | The verifier's card template still had lines appended by hand; `conf_check line` writes and checks them (M91, M92). Rewritten. |
| R10 | yes | A remembered size beside the rule that forbids one. The figure and the I7 history removed; the reason stays as one clause with M61. |
| R16 | yes, low | The parenthetical named texts that have since been fixed; it now cites W78 and W79, where the state it describes is dated. |
| R17 | yes | The closing parenthetical of the budgets rule was a list of runs beyond its reason (the rule's own figures carry their records). Removed. |
| R22 | yes | "D1–D8" in the table, where D1 to D10 are foundational and D9 is cross-cutting for code. Rewritten. |
| R23 | yes | The foundation gave the verdict's value beside the pointer to its one home, and the value went stale at the restatement. It now points only. |
| R24 | yes | The version re-check of §8 is "at the start of each stage"; the delta is run as a stage (README §7 reviews it as one) and none was recorded at its start. §8 now says an improvement delta is included. The re-check against 2.1.339 is due at `ferrum-view`'s S0, the orchestrator's. |
| R25 | yes | Two facts the method rests on were not in §8. Added at 2.1.339: hooks run in subagents (tried here: `no_wait_loop.py` blocked a wait loop in this subagent), and the cloud proxy's refusal of a tag push (read, not tried: no cloud session here). |
| R26 | yes | M96's **Blocks** named probes that were never committed. It now states the property a probe needs and has the run that tries the check write and commit it. |

**The nightly (the crate review's R12).** The dated nightly of coverage had two homes on paper (README §5 "a plan names it", and `tools/gates.py` `NIGHTLY`) and one in fact. `NIGHTLY` is its home; README §5 and the comment say so. The progress file's set-up line is the orchestrator's.

**Lost.**
- *Deciding R4 now by removing the clause* (G1 and G3 check the rows' fixtures and tests). It would write a pass condition from the case in hand, and the case shows that what the clause is for is unknown; a wrong removal passes silently at every later delta.
- *Failing G5 now for the seven rows.* The verdict was accepted with its evidence named; until Q234 says what the clause requires, a fail would be as unfounded as the pass, and the list beside G5 makes the gap visible to every reader.
- *Removing every run outcome from binding text* (R11 to R21). It would strip the reasons, which the method's history is kept for (the maintainer, 2026-11-14); the defect is the figure that drifts.

**Confidence.** High on every classification, each read against its other side. Medium on the class (d) rule's boundary ("longer than its reason" is judgment); the next sweep's (d) findings will show whether it is read the same way.

**Reopens it.** A kept one-clause history that turns out false or drifting; Q234's answer, which rewrites the G5 clause.

**Checked against.**
- `docs/parity/ferrum-state/conformance/delta/step4/g5.txt:1-11` (the seven rows with 0 differing cases, 25,830 fresh cases) and `git show 3242df0:docs/parity/ferrum-state/plan.md` step 4 (the criterion without the clause).
- `git log -S"no generator produced" -- docs/workflow/conformance.md`: written in 58321ee (D16).
- `mirrors/claude-code-docs/en/hooks.md:279` ("Hook locations") and `mirrors/claude-code-docs/en/cloud-environments.md:310` ("GitHub proxy").
- `crates/ferrum-state/src/README.md:3` (generated) for R1 and R2; `git show 8f31316` (the schema and card lines that dropped `deps`), `docs/decisions/method.md` M3, `grep deps tools/*.py` (only `spec_synth.py:56` and unrelated uses) for R8; `tools/conf_check.py --help` (`line`) for R9; `tools/gates.py:40` for the nightly.

## 2026-12-16 · The showcase: a public page apart from the stages (replaces the page part of M73)

*Decided by the maintainer: the purpose, the language and the timing. Decided by the consultant: the rest. Binding text: `docs/showcase/README.md`; `docs/workflow/README.md` §1 (an improvement's cost in time) and §6 (the report of a stage that ends with G8); `docs/progress/ferrum-view.md` "Next". The maintainer's words: `dev/maintainer/instructions/2026-12-16-vitrine-de-desempenho.md`.*

**Question.** The maintainer judged the page M73 made (`dev/maintainer/reports/ferrum-state-desempenho.html`) wrong in three ways:
- It is ugly, unresponsive and confusing.
- They wanted a showcase. It should be public and practical, show what changes for the person editing, and cover all crates in one page with a selector. It should be built apart from the stages, with an AI writing it, and with no exaggeration and no lie. The current page could serve, once redesigned, as its technical level.
- Speed is not the only measure of an improvement. `state.imp.001` makes editing better for the person editing at a cost in time, and the page should not be a step that steers code toward speed alone, though speed must still not be neglected.

**What I checked.**
- *The page.* I opened it in headless Chromium at 1280 and 390 pixels wide.
  - Its chart has one row for each of 40 modules, on a log scale.
  - Its legend uses `max(1,25; 1+2s)` and growth exponents.
  - Its table has 245 rows keyed by inventory ids.
  - At 390 pixels the chart's axis collapses and the table scrolls sideways.
  - It measures speed alone, so `state.imp.001`, which places the cursor correctly in clusters cm6 splits, shows as four orange "mais lento" points.

  The objection is right and rests on no misunderstanding. I misread the request of 2026-12-13 (`dev/maintainer/instructions/2026-12-13-relatorio-de-benchmark.md`) as an internal report for the maintainer attached to each stage, and gave it to a tool alone.
- *Whether the code was steered by speed.* The page's only consequence for code is the candidate `state.imp.026`. Its own `better` field states that it recovers the floor's speed on text that needs no segmentation "with the same results". It never undoes `state.imp.001`. The rule in `docs/workflow/README.md` §1 did say "when it is recovered" with no measure but cm6's time, so its wording leaned the way the maintainer fears.
- *An extreme ratio.* The table's largest ratio, 8,614 at 100n (`docs/parity/ferrum-state/conformance/delta/bench/entries.json`, `char.find_cluster_break.back_cluster`: cm6 721,318,481 ns, Ferrum 83,739 ns; growth 1.98 against 0.99), times a backward search over an `a` followed by 9,999 combining accents (`crates/ferrum-state/benches/g8.rs:253-256`). The difference is real, but no one types such text. On the front of a showcase it would mislead.

**Decision** [high on the separation and on the checks of honesty; medium on the list of scenarios, which the plan's runs refine].
1. **Two things, kept apart.**
   - The engineering measure of a stage's cost in time stays inside the stages, as data and lists. It is `tools/bench_report.py`'s counts and lists, which the restated verdict and the stage report's paragraph read.
   - No stage writes a page any longer.
   - The showcase is a separate piece of work. It reads crates at a release mark and is no gate: `docs/showcase/README.md`.
2. **The criterion for time (`docs/workflow/README.md` §1).** An improvement's cost in time is judged by what a person can perceive, against the targets of `docs/foundation/ferrum-foundation.md` §1, and by what the row gives. Being slower than cm6 on an entry is not by itself a reason to decline or delay an improvement. A recovery of time never undoes what a row changes. A slowdown nobody weighed is still a defect.
3. **What the showcase is.**
   - One page, in English, for every released crate, with a selector.
   - A practical front built from scenarios of real use for the first consumer. Each is run the same way on cm6 and Ferrum and set against the targets of perception.
   - More than speed, wherever a run measures it: correctness on real text, memory, and pauses (the slowest keystrokes).
   - A second level, "all measurements", rebuilt from `bench_report.py`'s computation.
   - The design is judged by the maintainer on desktop and phone screenshots.
4. **Honesty is checked, not promised.**
   - Every number on the page is bound to a key of committed data, and a check fails on any unbound number.
   - A reviewer other than the writer reads every claim against its data.
   - No single-operation ratio appears on the front.
   - The page states its conditions.

   The prose and design need judgment, which is an agent's job. The numbers and their provenance are data, which is a tool's job (`docs/foundation/maintainer-intent.md` "How it is reached").
5. **When.** Now, for `ferrum-state`, before `ferrum-view`'s S0 and after the two method items already due (the maintainer). The showcase is then updated after each crate's release. Its plan is written at a call `plan showcase`, with that kind's reading of the cm6 harness and the benchmark runners. This entry writes no plan step.
6. **What is removed.**
   - The requirement that a stage write a page (`docs/workflow/README.md` §6) is removed now.
   - The HTML writer of `tools/bench_report.py` is not run by any stage from now on. It is removed or rewritten when the showcase's second level replaces it, at that plan's step.
   - Its row in `tools/README.md` changes at the orchestrator's sweep of that file (E194), since the commit hook blocks the file until the sweep.
   - The old page and its private artifact stay as the record of M73 until then.

**Lost.**
- *Keep the per-stage page and only redesign it.* That would answer the first point and miss the other two: the page would stay an internal report attached to a gate and measure speed alone.
- *A showcase written entirely by a tool.* The maintainer doubted it could be good, and I agree: choosing what to show and explaining it to a reader is judgment. A tool keeps the numbers honest.
- *A showcase written entirely by an agent, numbers included.* Six escapes of this crate wrote a fact from memory (Q161 to Q223). A number on a public page with no binding to data is the same defect where a reader cannot see it.
- *Building it after `ferrum-view`.* Scenarios such as scrolling a long document would look better then. But the frame would be designed later and without the maintainer's feedback on its design, and the maintainer chose now.

**Confidence.** High on the separation and on the checks. Medium on the scenarios and on the measures beyond speed: memory and pauses compared across V8 and native code need a method that the plan's research has to show is fair before either appears.

**Reopens it.**
- The maintainer judging the first version still not what they asked for.
- A reviewer finding a claim the data does not support after the checks passed.
- A measure beyond speed that cannot be compared fairly; it is then left off the page with the reason, not approximated.

**Checked against.** No plan step is written here. The facts above rest on `docs/parity/ferrum-state/conformance/delta/bench/entries.json` (read with `python3 -c`), `crates/ferrum-state/benches/g8.rs:253-256`, the `state.imp.026` row of `docs/parity/ferrum-state/raw/improvements.jsonl`, and the two screenshots of the page taken with `/usr/bin/chromium --headless --screenshot` at widths 1280 and 390.

## 2026-12-16 · Every size, and the sizes people edit

*Decided by the consultant, on the maintainer's objection of the same day that the benchmark page judged everything at the extreme, "as if the person on the giant line were the most important and common case". Binding text: `tools/bench_report.py` (its lists and docstring); `docs/showcase/README.md` "The sizes people edit"; the row `state.imp.027` of `docs/parity/ferrum-state/raw/improvements.jsonl`.*

**Question.** The page grouped each of 245 G8 entries by its ratio at the last size only (100n: 10,000 to 10,000,000 elements, depending on the entry). Is the objection right, and what did that choice hide?

**What I checked.**
- `tools/bench_report.py` `compute` read `per[-1]` alone, both for the group and for "made slower by the delta". G8's three sizes exist to measure growth (`conf_check g8 --growth`); a person mostly edits documents far below the last size.
- I ran the tool, changed to judge every size, on the delta's files (`docs/parity/ferrum-state/conformance/delta/bench/`, the arguments of `docs/parity/ferrum-state/conformance/README.md:87`):
  - The list of entries made slower by the delta is unchanged: the same four, each at all three sizes. The restated verdict's acceptance (`docs/decisions/ferrum-state.md`, "What the improvement delta cost in time") stands.
  - 54 entries are slower than cm6 beyond the band at some size. 11 of them only below the last size, and the page showed those as `parecido` or `nativo`. The worst: `text.of` (building a document from its lines, what opening a file does), 528,285 ns against cm6's 128,176 at 10,000 lines, and about twice cm6 at 1,000,000 lines, where cm6's two runs differ enough to widen the band to 3.3.
  - 50 of the 54 are not under `state.imp.026`, were all present in 0.1.0 (`floor-rust.jsonl`), and had never been weighed. The record of 2026-12-15 said that being slower than cm6 is below the native-performance floor, yet only the delta's four got a row.

**Decision** [high].
1. **The objection is right.** No measure is ranked by its largest size alone.
   - For engineering, `tools/bench_report.py` lists an entry as made slower, or as slower than cm6, when it is so at any size, and names the sizes. It prints the list of entries slower than cm6, so a restated verdict and a stage report can read it.
   - For the showcase, the sizes are those of real notes, measured from a committed corpus. The typical document is the headline, a large one is a second claim, and a constructed extreme stays in the detail level, labeled as an extreme.
2. **The 51 entries slower than cm6 outside `state.imp.026` are one register row, `state.imp.027` (`candidate`).** It is evaluated at the showcase's scenario runs, which time opening, typing and pasting on realistic documents on both sides, and at the latest at the next code delta of `ferrum-state`. The edit-path entries (`text.replace`, `change_set.apply`, the transaction entries) are weighed before `ferrum-view`'s implementation puts them on every keystroke.
   - One row and not 51, because the question is one: whether any reaches a scale a person perceives on a realistic document. The answer comes from scenarios, not from each entry.
   - None is known to be perceptible. The edit-path gaps are microseconds against the 1 ms keystroke target. `text.of`'s gap is felt once, at opening: about 0.4 ms at 10,000 lines and about 30 ms at 1,000,000. `long.replace` (4.4 ms against 136 ns) appears only on a single line of 10,000,000 characters, and its cause in cm6 is not traced.

**Lost.**
- *Judging at the smallest size, or at a middle one.* Either would only move the blind spot.
- *A typical size fixed by me.* That would be a number written from memory. The showcase measures it from real notes.
- *A row per entry.* It would answer 51 times a question that one scenario run answers, with the same evidence.
- *Leaving the 50 unrecorded as "not from the delta".* The floor is cm6, whichever release introduced a gap, and the maintainer's intent forbids passing over a way to be better in silence.

**Confidence.** High on judging every size and on the row. Medium on the realistic sizes, which depend on a corpus the plan has to find and justify.

**Reopens it.** A scenario run showing a gap a person perceives, which makes the row's work scheduled; a corpus that cannot be shown to be representative.

**Checked against.** `tools/bench_report.py` `compute` (the lists `slower_cm6` and `slower_before`), run on `g8-1-cm6.jsonl`, `g8-2-cm6.jsonl`, `g8-1-rust.jsonl`, `g8-2-rust.jsonl` and `floor-rust.jsonl` of `docs/parity/ferrum-state/conformance/delta/bench/`. Output: "changed in the delta: faster 1, slower 4", each at n, 10n and 100n; "slower than cm6 at some size: 54". `python3 tools/conf_check.py ferrum-state g6` passes with the new row. No plan step is written here.

## 2026-12-16 · Memory, cold start and parallel work in the showcase

*Decided by the maintainer: these three are shown. Decided by the consultant: how they are measured and what is claimed. Binding text: `docs/showcase/README.md` "More than speed". Their words, in conversation: "considere também incluir memória, partida a frio e trabalho paralelo na vitrine".*

**Question.** How are memory, cold start and parallel work shown without exaggerating, given that one side runs on V8?

**Decision** [high on what each measures; medium on whether each comparison turns out fair, which the plan's research shows].
1. **Memory.**
   - What is compared is what a document costs to hold, open and edited with its history of states. Ferrum's side is bytes counted by an allocator. cm6's side is the growth of V8's heap after a forced collection, which includes V8's object headers, a real cost to an application.
   - The fixed cost of a JavaScript runtime is shown apart and labeled as the runtime's. Adding it to cm6's figure would charge cm6's code with its host. Leaving it out would hide what an embedder pays.
2. **Cold start.**
   - The figure is the time from a process that has done nothing to a state that holds the document and has taken its first edits.
   - The first keystrokes are shown against the steady ones, because JavaScript is compiled as it runs and a person feels that warm-up at the start of a session.
   - The runtime's own start is apart and labeled, for the same reason as in item 1.
   - A browser or Electron start is not claimed unless it is measured.
3. **Parallel work.**
   - The figure is the keystrokes' times while a search or an index runs on a snapshot of the state on another thread.
   - cm6 is shown both ways an application can do it: on its one thread, and in a worker sent a copy of the text, with the copy's cost. Showing only the first would be the exaggeration.
   - The thread is the scenario's, as an application's would be (D6: no foundation crate starts one). What the page credits to Ferrum is that a state can be shared without copying.
4. **When a comparison is not fair.** A measure with no fair counterpart is shown for Ferrum, with the reason. This replaces the earlier entry's "left off the page", since the maintainer wants these measures shown, and an approximation is still never written.

**Lost.**
- *Comparing process RSS of Node against a native binary.* It mixes the runtime with the engine in one number and would be the largest, least honest difference on the page.
- *Comparing only cm6 on the main thread for parallel work.* No serious cm6 application would leave it there for a long job.

**Reopens it.** The plan's research showing that V8's heap growth after collection does not measure what a document holds, for instance because of lazily built strings. The measure is then shown for Ferrum alone, with that reason.

**Checked against.** No plan step is written here, and the entry rests on no run. The facts it cites are D6 in `.claude/rules/decisions.md` and `docs/foundation/ferrum-foundation.md` §1 ("fast startup").

## 2026-12-16 · The showcase's plan

*Decided by the consultant, at the call `plan showcase` the entry "2026-12-16 · The showcase: a public page apart from the stages" asked for. Binding text: `docs/showcase/plan.md`; `.claude/agents/showcase-writer.md`, `.claude/agents/showcase-reviewer.md`; `tools/card_check.py` and `tools/check_refs.py` (`PLAN`, `CARD`) for the showcase's plan and cards; `docs/showcase/questions.md`; `.gitignore`.*

**Question.** How the first version of the showcase, for `ferrum-state` 0.2.0, is built: what it reads, who writes each part, which checks hold it honest, in which order, at what cost.

**Decision** [high on the order, the roles and the checks; medium on the budgets, which no run of these kinds has priced, and on the corpus, which step 4 judges].
1. **What is compared.** The released crate at its tag, in a tree `tools/at_commit.py` makes with the showcase's runners carried in, against cm6 as applications run it: the published npm package with its dependencies held at the verdict's versions by a lockfile. The harness runs cm6 from its TypeScript source, which is right for fixtures and wrong for a public claim about what an application gets; one page with two forms of cm6 would also be two sets of conditions. `@codemirror/state` 6.7.6 declares `@marijn/find-cluster-break` `^1.0.0`, so without the lockfile a later 1.x could change cm6's cluster rule on the page and not in the verdict. Ferrum's runner is a package of its own, so that the crate's workspace, its gates and its `Cargo.toml` never see it, with its lockfile held at the root lockfile's versions (D2 names the `unicode-segmentation` version the root lockfile holds).
2. **Two new roles, not a reuse.** `showcase-writer` writes the check tool, the corpus, the runners and the page, one part per run. `showcase-reviewer` reads the page fresh. No existing role fits. A `test-writer` is defined by blindness to the implementation and by cm6's tests, which neither applies here, and its write rules reach `crates/`. A `verifier` writes conformance records, and a `coherence-reviewer` reads documents for drift, not claims against data. The writer may fetch the web (the corpus) and spawn the two researchers; it cannot write under `crates/` or `docs/parity/`. The run that writes `tools/showcase.py` is never a run that writes the page, because the check is the page's gate.
3. **The honesty checks are a tool's.** The entry of 2026-12-16 asked that a check fail on any unbound number. `tools/showcase.py check` does more than that, because each further failure it finds is one a reviewer would otherwise have to find by reading:
   - it recomputes each bound number with one formatting, which the page's builder imports;
   - it keeps G8 keys off the front;
   - it requires every condition of the run to be stated;
   - it checks that bars are proportional to their values (a truncated axis is the commonest chart that exaggerates);
   - it refuses anything loaded from the network.

   Numbers are rendered when the page is built, not in the browser, so that the check reads them in the file. Each failure has a seeded case in `selftest`, so the check is seen to fail.
4. **Sizes and extremes from data.** The typical document is the 50th percentile of the corpus by bytes and the large one the 99th. A G8 entry is labeled an extreme when its input exceeds the corpus's largest value in the dimension its `n` counts. The entry of "Every size" said sizes are never chosen by hand. A rule for labeling extremes keeps that true for "all measurements" too, where a hand list of "constructed" entries would be a second description.
5. **The corpus.** It is made of notes, not software documentation, because the first consumer edits notes. Text is committed only from MIT or Apache-2.0 sources, with their notices. Other openly licensed sources are fetched at pinned commits and measured only, never copied into the repository. This keeps the repository's licensing as D9 has it, without asking the maintainer about a license.
6. **Order.**
   - Pilot first. Its three measures (opening, typing, memory) hold the two riskiest questions: whether V8's heap growth measures what a state holds, and whether the corpus is fit. A checkpoint of mine reads it before the other runners are written.
   - The data run is one session, twice per side.
   - I weigh `state.imp.027` and `state.imp.026` on the scenario data, beside the page's first run. Their rows name these runs as their point of evaluation, which nobody had scheduled.
   - The review comes before the preview, and the fix before the maintainer sees the page (E196).
7. **Parallel work, sharpened.**
   - The one-thread case of cm6 slices its work as cm6's own language package slices its parser's. A search run whole would make cm6 look worse than any application would let it be.
   - The scenario runs on the large note and on G8's largest document, labeled an extreme. A search of a note of the sizes people edit may take less than a frame on both sides, and the page must then say so rather than show only the case where threads matter.
8. **Budgets.** Workers' ceilings sum to 1,440,000 in the ledger's unit (120,000 + 180,000 + 180,000 + 140,000 + 160,000 + 180,000 + 150,000 + 150,000 + 120,000 + 60,000), and two consultant calls add 300,000. They are priced by kind of run from M43's ratios, with no run of these kinds measured yet. Step 4 refits them from the timelines of steps 1 to 3.

**Lost.**
- *Reusing the delta's G8 runs for "all measurements".* They cost nothing more, but they were taken on another day with cm6 run from its source. The page would state two sets of conditions, and its two levels would read two different forms of cm6.
- *A single agent that writes and reviews.* That is the defect the entry of 2026-12-16 exists to prevent.
- *Charts drawn in the browser from embedded data.* That is more flexible for design, but no check could read the numbers without running a browser, and a chart's scale would be the writer's alone.
- *A synthetic corpus with the measured distribution.* It would be easy to license, but it is no longer real text, and the correctness measure on real notes (where cm6 stops inside a character) would mean nothing.
- *The runner as a member of the crate's workspace.* The crate's gates would build it, and the root `Cargo.toml` would change for a page that changes nothing in the crate.

**Confidence.** High on the order, the roles and the checks. Medium on the budgets and on the corpus.

**Reopens it.**
- Step 4 finding that no openly licensed corpus of notes stands for what a person edits.
- A measure of the pilot that cannot be made fair.
- A ceiling crossed by a run of a kind the refit priced.

**Measured by.** E197 (the budgets) and E198 (`card_check` on the showcase's cards), at step 11; E195 and E196 as recorded before.

**Checked against.**
- `tools/at_commit.py`: its docstring, for `--carry` of a directory over the commit's copy.
- `tools/bench_report.py` `main`, for `--out`, which is required (`os.path.dirname` of it) and therefore passed to `.scratch/` until step 12; and for `--json`, which writes `compute`'s entries.
- `tools/card_check.py` `main`, changed to take `docs/showcase/cards/<role>.md` with `--crate`. Tried on a trial card naming `docs/showcase/corpus/sources.json`, `tools/showcase.py`, `THIRD-PARTY-NOTICES.md` and a commit of `crates/ferrum-state/src/lib.rs`: it printed "8 paths, 4 write paths, role showcase-writer" and failed only on `crates/ferrum-state/src/lib.rs`. Without `--crate` it exits with "a card of the showcase names the crate it reads with --crate <crate>".
- `.claude/hooks/guard.py` `check_paths`, on every path the plan has a worker write:
  - `showcase-writer`: 0 outside of `docs/showcase/corpus/sources.json`, `docs/showcase/bench/ferrum-state/rust/Cargo.toml`, `docs/showcase/site/index.html`, `tools/showcase.py`, `tools/README.md`, `THIRD-PARTY-NOTICES.md` and `docs/showcase/questions.md`; outside, as intended, `crates/ferrum-state/src/lib.rs` and `docs/parity/ferrum-state/bench/g8.ts`.
  - `showcase-reviewer`: `docs/showcase/reviews/ferrum-state-0.2.0.md` inside, `docs/showcase/site/index.html` outside.
- `tools/check_refs.py` `check_plan`, now applied to `docs/showcase/plan.md`: 0 findings, no line above 6,000 bytes.
- Facts the plan states, each from a run or a file:
  - `npm view @codemirror/state@6.7.6 version dist.tarball dependencies` printed `6.7.6` and `{ '@marijn/find-cluster-break': '^1.0.0' }`.
  - `npm view @marijn/find-cluster-break versions` ends at `1.0.4`, the version of `.harness/state/node_modules/@marijn/find-cluster-break/package.json`.
  - `git rev-list -n1 ferrum-state-v0.2.0` gave `be5b6a3…`, and `git log ferrum-state-v0.2.0..HEAD -- crates/` printed nothing.
  - The time of one G8 run per side is in `docs/parity/ferrum-state/conformance/README.md`, the row of `g8-growth.txt` (Rust 2 min 52 s, cm6 3 min 22 s).
  - The typing transaction's code is `mirrors/cm6/view/src/domchange.ts:188` (`applyDOMChangeInner`, `userEvent = "input.type"` at line 286).
  - The parser's slices are `mirrors/cm6/language/src/language.ts:292-298` (`Work`).
  - The extremes rule's bases are in `crates/ferrum-state/benches/g8.rs:83-94`.

## 2026-12-16 · The showcase's documents: each source weighs the same, and size and script vary apart (Q1, Q3 of the showcase)

*Decided by the consultant, at the call `question showcase` after the showcase's step 2 (a5b17dd). Binding text: `docs/showcase/plan.md` ("Standing rules for every version", "The sizes people edit"; step 2b; steps 3, 4, 5a, 5b, 8a where they name a document); `docs/showcase/README.md` "The sizes people edit".*

**Question.** Q1: the corpus's percentiles pooled the 6,896 notes of 18 sources, so a source's weight was its count of notes; three sources held 54% of the notes, and one TIL repository (`jbranchaud/til`, 1,938 notes) gave 300 of the 586 notes near the 50th percentile. Q3: picked by bytes alone, the typical document is ASCII English and the large one 82.6% Han, so a comparison of the two changes size and script at once.

**What I checked.** From `docs/showcase/corpus/distribution.json` at a5b17dd (`notes`, `sources`), by a `python3 -c` over its rows:
- *Stability, the criterion a public claim needs.* Each percentile computed again with each source left out in turn, under three weightings:

  | weighting | p50 | its range, one source out | p99 | its range, one source out |
  |---|---|---|---|---|
  | pooled (step 2) | 1,266 | 1,183 to 1,878 (up to 48% off) | 99,594 | 44,753 to 113,973 (up to 55% off) |
  | each source the same weight, shared among its notes | 2,079 | 1,828 to 2,260 (12%) | 113,029 | 71,402 to 113,029 (37%) |
  | the median of the sources' own percentiles | 2,116 | 1,840 to 2,392 (13%) | 18,830 | 17,709 to 19,951 (6%) |

- *Scripts, weighted by source.* Of the notes' dominant scripts: Latin 74.1%, Han 9.7%, Cyrillic 8.1%, Hiragana 4.3%, Hangul 2.5%. Counted over the committable (MIT or Apache-2.0) sources only, in sources' worth: Latin 8.99, Han 1.74, Hiragana 0.77, Hangul 0.44. Both Cyrillic sources (`cloudbonus/obsidian-vault` CC0-1.0, `KREDOOM/Source-Engine-1` CC-BY-SA-4.0) are measured only, never committed.
- *Candidates.* Within 10% of 2,079 bytes, 175 committable Latin-dominant notes and 44 Han-dominant ones; within 10% of 113,029, 8 Latin and 13 Han. So each size can be picked in each of the two scripts without joining notes.

**Decision** [medium-high on the weighting; high on separating size from script].
1. **Each source weighs the same** (Q1). Its weight is shared equally among its notes, or among its blocks for a block's length. A percentile is the smallest value at or below which lies at least that share of the total weight, the nearest-rank rule of step 2 with weights. Today that gives a typical size of 2,079 bytes and a large one of 113,029. Per-source rows and percentiles do not change.
   - The page speaks of what *people* edit, and the corpus samples people (18 authors or teams), not notes. Equal weights estimate the notes a person opens, where pooling estimates the notes of these 18 repositories, dominated by whoever splits text into the most files.
   - The table shows the gain: one source added or removed moves the typical size by at most 12% instead of 48%.
   - The large size stays sensitive (37%), because a 99th percentile over 18 authors rests on the two or three who write long notes (reading notes, course transcripts). No weighting removes that; more sources would reduce it. So each percentile used carries its range with one source left out, and the page states it.
2. **Each size is picked in two scripts** (Q3): the two dominant scripts with the most weight among the notes of committable sources, Latin and Han today. For each, the pick is the committable note of that script closest in bytes to the size (the first in `measure.py`'s order on a tie). Four documents result: typical and large, each in both scripts.
   - Size and script then vary apart. A reader can compare the two sizes in one script, and the two scripts at one size.
   - The script is the dimension where the sides differ. Ferrum counts UTF-8 bytes (D1), so a Han code point is three of its units against one of cm6's. Clusters are where `state.imp.001` changes behavior. A page that showed only English text would hide where Ferrum's design costs or gains.
   - The headline is the typical document of the script with the most weight. The second script stands beside it, not under it.
3. **No other criterion picks among the notes near a size** (Q3's second part). The closest in bytes within the script wins. Each extra criterion (lines, line length, non-ASCII share near their medians) would be one more choice of mine that could favour a side. Instead, the page shows each document's measures (bytes, lines, longest line, script), and the typing position is fixed by a rule that does not depend on the document (step 3).
4. **The corpus stays as step 2 made it for this version.** Twelve of its 18 sources are programmers' notes. The page states that as a limit of the corpus, with the sources' kinds and scripts, beside the ranges of point 1. Step 4 judges, with the pilot in hand, whether the corpus stands for what a person edits. Adding sources now would cost a run before that judgment. For `ferrum-state`, whose per-keystroke cost grows slowly with size, nothing in this data suggests the conclusions would move with it.

**Lost.**
- *Pooled (step 2's reading).* It is the least stable, because whoever splits text into the most files sets the sizes, and it describes repositories, not people.
- *The median of the sources' own percentiles.* It is the most stable, and it means "a typical person's typical note, a typical person's large note". But its large size, 18,830 bytes, is below the 90th percentile of four of the 18 sources (26,004 to 106,560 bytes, `by_source.<id>.bytes.p90`) and below the 99th percentile of nine. A claim that editing stays smooth on large notes must cover the people who have them.
- *A cap on each source's notes.* It is a number chosen by hand, and it lands between pooling and equal weights with no reason for its value.
- *Bytes alone, script stated on the page* (step 2's rule). It is honest only in the conditions, while the comparison itself stays confounded.
- *Secondary measures near the median.* See point 3.
- *Three scripts.* The third by weight with committable notes (Hiragana, 0.77 sources) adds runs for a contrast Han already gives: three UTF-8 bytes per code point, one UTF-16 unit.

**Confidence.** Medium-high on equal weights by source: it is the right population, and it is measured to be more stable, but 18 sources is a small sample of people. High on the two scripts.

**Reopens it.**
- A source of another kind (not programmers' notes) whose addition moves a weighted percentile outside its range with one source left out.
- Step 4 finding that the corpus does not stand for what a person edits.
- A committable source that changes which two scripts have the most weight, which is the rule working as written, not a reopening, unless the new second script gives no contrast in units with Latin.

**Measured by.** E199.

**Checked against.**
- `docs/showcase/corpus/measure.py:280` (`pct`, the nearest rank), `:396` (`pick_note`, closest in bytes, then joined notes), `:389` (`rank_of`), and `main`'s picks (`for name, p in (('typical', 50), ('large', 99))`). Step 2b changes these, and they are the functions its run goes through.
- `docs/showcase/corpus/distribution.json` at a5b17dd: the table and the script weights above are the output of `python3 -c` over its `notes`, with weight `1/notes` of the note's source. The 10% candidate counts come from the same rows, filtered by `committable` and `dominant_script`.
- `.claude/hooks/guard.py` `paths showcase-writer` on `docs/showcase/corpus/measure.py`, `docs/showcase/corpus/distribution.json`, `docs/showcase/corpus/documents.json`, a file under `docs/showcase/corpus/documents/`, `docs/showcase/questions.md` and step 3's `method.md` under `docs/showcase/bench/ferrum-state/`: "6 path(s) checked against showcase-writer: 0 outside". <!-- refs:ignore: the last two are written by steps 2b and 3 -->

## 2026-12-16 · The showcase's texts: a block of text, typed and pasted (Q4, Q2 of the showcase)

*Decided by the consultant, at the call `question showcase` after the showcase's step 2 (a5b17dd). Binding text: `docs/showcase/plan.md` ("The sizes people edit", *Texts*; steps 2b, 3 and 5a).*

**Question.** Q4: the plan names a paragraph without defining it, and `measure.py` takes as a paragraph any run of non-blank lines outside front matter, fences and headings, so a list, a table or a quote counts; the paragraph it picked is a numbered list of six questions. Q2: the plan names a typed text with no rule for its size; step 2 gave it the paragraph.

**What I checked.**
- *What the definition moves.* A script I ran over `measure.py`'s `paragraphs` on the sources step 2 fetched (`.scratch/showcase/corpus/src/`, not committed) sorted the 137,912 blocks by their first line: a list marker, `|`, `>`, `<`, or else prose. With each source weighing the same, the median length is 140 bytes over all blocks, 97 over prose, 212 over lists, 389 over tables and 223 over quotes. Prose holds 64% of the weight, lists 19%, quotes 10% and tables 7%.
- *What a person perceives of it.* For `ferrum-state`, pasting one block is one transaction. Between 97 and 212 bytes, its cost is far below the 1 ms target on both sides (G8's `text.replace` and transaction entries are microseconds at 1,000 lines: `docs/decisions/method.md`, "Every size"). The definition changes the label, not what a reader learns.
- *Typing.* The typing scenario reports the median, the 99th percentile and the slowest keystroke. A nearest-rank 99th percentile of 146 keystrokes is the second slowest, and of the 47 or so of a Han block of that size it is the slowest. So the statistics cannot rest on one typing of a block. In cm6, a line break typed with a keymap is a command, not a DOM change. `insertNewline` (`mirrors/cm6/commands/src/commands.ts:810`) is `state.update(state.replaceSelection(state.lineBreak), {scrollIntoView: true, userEvent: "input"})`, a state transaction both sides can build.

**Decision** [high].
1. **The text is a block, and the page calls it so** (Q4). `measure.py`'s definition stays: lines between blank lines, headings and code fences, so a paragraph of prose, a list, a table or a quote. The page says "a block of text" and shows the block itself (it is committed text).
   - Pasting is of blocks of every kind: people paste lists, tables and quotes as often as prose. A definition from a Markdown parser would add a dependency and a choice (which parser, which extensions) for a change no reader could perceive.
   - Calling a list a "paragraph" was the defect, and it is one of words. The page fixes it by naming the block and showing it.
2. **One block per script, for both pasting and typing** (Q2). For each of the two scripts of the documents, the block is the one, of that script and of a committable note, closest in bytes to the weighted 50th percentile of blocks (the first in `measure.py`'s order on a tie). A block's script is the dominant script of its own text. Both the pasting and the typing on a document use the block of the document's script.
   - A block is what a person writes or pastes at one time. Its median is the size a person types between pauses.
   - The typed text's length is not what fixes the count of timed keystrokes; repetition does (point 3).
3. **How it is typed** (Q2, the parts the question left implicit).
   - *Where.* At the end of the line that holds the document's middle code point. Code points are the one unit neither side counts in, and the end of a line is where text is written. The length of that line, in each side's unit, is data, because a state that rebuilds the line pays for it.
   - *A keystroke* inserts one grapheme cluster, as the transaction `applyDOMChangeInner` builds for typed text with one cursor. A line break of the block is `insertNewline`'s transaction. On a Han document, each character is a keystroke. The page says that an input method which commits a word or a phrase at a time makes fewer, larger transactions.
   - *Statistics.* Each document and side runs in a process of its own. The block is typed again from the opened state until at least 1,000 keystrokes are timed. A nearest-rank 99th percentile of 1,000 has ten values above it. The first typing of the process is reported apart as the first keystrokes; the median, the 99th percentile and the slowest are over the rest. A process of its own makes "first" mean the process's first, which a process running four documents in turn would not.

**Lost.**
- *Prose paragraphs only, from a Markdown parser.* It is closer to the word "paragraph", but it changes no figure a reader could perceive, and it brings a dependency and a parser's choices.
- *A typed text longer than a block, to reach 1,000 keystrokes in one typing.* That would be a size chosen by hand, and no longer what a person types between pauses.
- *The plan's single paragraph for every document.* It would type English into a Chinese note.
- *Typing at the exact middle position.* It could fall inside a word, or inside a multi-byte character on one side's count. The end of the middle line is defined the same way on both sides.

**Confidence.** High. What would change it is a scenario where the block's size matters to a perceived figure. That would be `ferrum-view`'s layout of a long pasted block, which the next version measures with its own scenarios.

**Measured by.** E200.

**Checked against.**
- `docs/showcase/corpus/measure.py:287` (`paragraphs`), the definition kept. `main`'s picks of `paragraph` and `typed`, which step 2b replaces by the per-script block.
- `mirrors/cm6/commands/src/commands.ts:810` (`insertNewline`) and `mirrors/cm6/view/src/domchange.ts:188` (`applyDOMChangeInner`, `userEvent = "input.type"` at line 286), for the two transactions a keystroke is.
- The block lengths above come from a run of a script calling `measure.paragraphs` on the fetched sources, with each source's weight shared among its blocks. The script and its output are in the session's scratch space and are not committed, because the numbers decide only that the definition's effect is below perception. Step 2b's `distribution.json` gives the binding median.

## 2026-12-16 · Every leaf of a run's stamp is on the page (Q5 of the showcase)

*Decided by the consultant, at the call `question showcase` after the showcase's step 2. Binding text: `docs/showcase/plan.md` ("Every number bound"; steps 3 and 8a); `tools/showcase.py` `check` (`STAMP`), unchanged.*

**Question.** `check`'s rule STAMP fails on each leaf of a run's `stamp.json` the page does not bind (`tools/showcase.py:584`, `_leaves`; the loop after `stamps` in `check`). The plan said "a field". Under a top-level reading, binding one package's version would bind `npm`, and one runner's wall time `wall_s`. With some tens of wall times and every installed package, is the leaf reading the rule?

**Decision** [high]. **The leaf reading stays: every value of the stamp is on the page.**
- The stamp is the run's conditions. README's honesty rule 4 asks the page to state them, and the rule exists so that none is left out silently. Under the top-level reading, a page could show the one wall time or the one package that suits it and pass. That is the omission the check was written to catch.
- It costs nothing to meet. `build.py` renders the conditions as a table generated from each `stamp.json`, one row per leaf, so no leaf is selected by hand and a new leaf appears by itself. The table belongs at the detail level, beside "all measurements". The front states, in its own bound words, the conditions a reader weighs first: the machine, Node and Rust, `@codemirror/state`'s version, the load.
- *Which packages are conditions.* `run` writes every package a runner's lockfile installs that the lockfile does not mark `dev` (`tools/showcase.py:949`, `_npm`). A package the runners load when they run, such as a loader that transpiles TypeScript, changes the code that is timed, so it is a condition. It goes in `dependencies` and is shown. A package used only to build or type-check goes in `devDependencies`. Step 3's card says so.
- *Wall times* are shown per runner and round. They show the reader that the run was one session and how long each part took (one G8 run per side is minutes).

**Lost.**
- *A field as a top-level key.* It is cheaper by nothing, since the table is generated, and it lets a page pick its conditions.
- *Leaving `wall_s` out of the stamp.* That removes a condition to suit a page. The wall times are also the evidence of "one session" that the standing rule asks for.

**Confidence.** High.

**Reopens it.** A stamp leaf that cannot be shown truthfully as a condition (a value that is a secret, or a path of the machine), which would be a change to what `run` writes, not to the check.

**Measured by.** E201.

**Checked against.** `tools/showcase.py:584` (`_leaves`), the STAMP loop of `check` (from `stamps.add(s)` to its `fail("STAMP", …)`), and `:949` (`_npm`, which skips entries marked `dev`). Step 1's check case `docs/showcase/check-cases/stamp-unbound.html` fails on the one leaf `kernel`.

## 2026-12-17 · What a memory figure counts (Q6 of the showcase)

*Decided by the consultant, at the method call on the stop-loss of the showcase's step 3 (M100). Binding text: `docs/showcase/plan.md`, the standing rule "Memory: what the state alone keeps alive", and step 3's memory item, which points to it.*

**Question.** Step 3's two runs found that cm6's heap growth moves with three effects of V8, each larger than a typical document's state: the last regular expression match keeps its subject alive (`RegExp.input`); a temporary of the module's top-level frame kept 259,384 bytes after the state was dropped; code compiled on first use leaves 160,120 to 211,128 bytes after a first construction is dropped (Ferrum's first use: 1,864). And a cm6 line kept alone keeps the whole string it was split from (`large-latin`: 231,240 bytes held by one line of 998 units; 1,368 once the line is copied flat), where Ferrum's state holds no reference to the caller's string. The plan said neither which of these is the state's cost nor whether a figure is a first or a second construction. The second run had already rewritten both memory runners to measure a second construction with the first's residue apart.

**Decision** [high on items 1 to 3; medium on item 4's size, which its probe shows].
1. **A figure is what the state alone keeps alive.** Whatever the state keeps of its input is the state's cost. cm6's lines keep their source string alive, and an application that reads a file, hands the text to `EditorState.create` and drops its own copy pays that memory, so it counts for cm6. Measuring the flat copy instead would show cm6 as applications do not run it, which the standing rule "cm6 as applications run it" excludes. The page states the condition the figure assumes: the application keeps no copy of the text. An application that keeps one anyway pays for it in both editors, and in cm6 it would cost nothing more.
2. **The runtime's and the runner's references are not the state's.** The runner's own temporaries are confined to functions that have returned. `RegExp.input` is cleared before each collection: a live editor runs other matches all the time, so that reference is transient, and it would charge the last split to whatever happens to be measured.
3. **A second construction, with the first's residue apart.** In an application the engine's first use happens once per process. A document's state is built many times (every keystroke makes one). The residue of the first construction (compiled code and type feedback on V8, lazily built statics in Rust) is therefore the engine's first use. It is shown apart and labeled, beside the engine's load and the runtime's start, on both sides. The smoke figures give no sign that it grows with the document: 211,128 on `typical-latin` and 209,016 on `large-latin` (`.scratch/showcase/s3c/mc-*.json`, not data). A third construction is recorded beside the second, for each document and side, so that the checkpoint of step 4 can see whether the second is steady (V8 may optimize code during the second construction).
4. **Ferrum's side counts what its allocator holds, not what was requested.** This is a question nobody asked. V8's used heap counts each object whole, header included. The runner's allocator (`docs/showcase/bench/ferrum-state/rust/src/bin/memory.rs`, `Counting`) adds `Layout::size()`, the bytes requested, and leaves out the system allocator's per-block header and rounding. On the smoke runs the state of `typical-latin` is 59 blocks for 4,640 bytes requested, `large-latin`'s 2,832 blocks for 213,712 (`.scratch/showcase/s3c/mf-*.json`). There a header and rounding per block would be a share of the figure large enough to change how Ferrum compares with cm6, and the error would favour Ferrum. That is the hidden kind of error the showcase's honesty rules exist to catch. So Ferrum's figure is the bytes the system allocator holds for the live blocks, as the allocator itself reports them, with the bytes requested and the count of blocks beside. Which interface reports it is the producer's choice, shown by a probe on blocks of sizes that are not multiples of 16.

**Lost.**
- *cm6's lines copied flat, or the source string subtracted.* That measures a cm6 nobody runs. It would make cm6 look better on the large documents than an application finds it.
- *The first construction.* It adds 160,000 to 211,000 bytes of engine cost to every cm6 figure, and to every document alike. It would charge the per-process cost of the engine to each state.
- *Requested bytes on Ferrum's side.* They are cheaper, since nothing changes, but they undercount Ferrum against a measure that counts headers on cm6's side.
- *Showing memory for Ferrum alone.* The earlier entry ("Memory, cold start and parallel work in the showcase") reopens on evidence that V8's growth does not measure what a document holds. The probes show that it does: 1.008 to 1.033 heap bytes per byte kept (`cm6/probes/memory.mjs`, section `scale`). The effects found are references that can be named and cleared, not a measure that fails. That entry stands.

**Confidence.** High that this is the fair measure. Medium on how large item 4's correction is, until the probe shows it.

**Reopens it.** A probe showing that the second construction is not steady (the third differs beyond what step 4 accepts), or that the first-use residue grows with the document. Either would make part of it the state's.

**Measured by.** E202.

**Checked against.** The rule binds the memory runners `docs/showcase/bench/ferrum-state/cm6/memory.mjs` (`heap()`, which clears `RegExp.input`; `build`, `typeAll` and the first-use block) and `rust/src/bin/memory.rs` (`Counting`, which adds `l.size()`; `build`, `type_all`), as the working tree holds them, uncommitted, on 2026-12-17. The figures cited come from the second run's smoke outputs `.scratch/showcase/s3c/mf-*.json` and `mc-*.json`, read in this call (`state_bytes`, `state_allocations`, `first_use_kept_bytes`). The probe figures come from its account, `.scratch/showcase/step3c-account.md`. `method.md` will carry the committed probes' outputs.

## 2026-12-17 · The stop-loss of the showcase's step 3 (M100)

*Decided by the consultant, at the method call the stop-loss raised. Binding text: `docs/showcase/plan.md`, step 3's list "What remains of step 3" and, under "Who and how", "Cards", with steps 5a, 5b and 4.*

**Question.** Step 3 of the showcase (one `showcase-writer` run, figure 180,000) stopped at its report line at 143,214 with nothing committed. Its continuation, priced at 80,000, stopped at its own at 128,217, again with nothing committed: 271,431 for the step. Fifteen files of runners and probes sit uncommitted under `docs/showcase/bench/ferrum-state/`. What happens to them and to the remaining items, and what let the step lose two runs' work to the working tree?

**Where the tokens went, and why nothing could be committed.** Read from the two accounts (`.scratch/showcase/step3-account.md`, `.scratch/showcase/step3c-account.md`) and the ledger rows `3` and `3-c`. No timeline was read.
- *A figure set before its input existed.* Step 3 was the first runner step, and it paid every cost made once: the tree's layout under `--carry`, how `tsx` resolves the package, a Cargo package of its own, a shared library on each side, the G8 entries. Its 180,000 was a guess, like every figure the plan wrote before step 4's refit. The memory precedents already say a figure written before its input exists is a guess.
- *An investigation nobody planned.* cm6's heap growth came out negative, then inflated. The first run did not find why. The second traced it to three V8 effects, each in a process of its own. That work was needed: it changed what the memory figure counts (Q6, the entry before this one). Yet the continuation was priced at 80,000, from an account that still held an untraced cause. An item whose cause is unknown cannot be priced from an account.
- *One commit at the end.* Every check the card named came at the end: the pilot run, the `cargo tree` comparison, the typing outputs, `check_refs`. So after the first stop, no item had a check of its own that the orchestrator could run. The stop-loss rule's "what holds is committed before any fresh run" (`docs/workflow/README.md` §5) had nothing to apply to, and the runners waited through a second run. This is the cause the method can remove.

**Decision** [high].
1. **The stopped runs' files are committed now, by the orchestrator, before any run.** First the one wrong line is replaced by my exact text, written in the plan: the citation in `rust/src/lib.rs`, where `keystroke`'s comment gives `domchange.ts:257` and `:271-285` for lines that are `:244` and `:296` (`mirrors/cm6/view/src/domchange.ts`, read in this call). Then the checks the runners can pass on their own: the build with `--locked`, `node --check` on each module, the `cargo tree` comparison against the tag's tree, the write rules, and `check_refs`. I ran each of them in this call on the working tree as it stands, and each passed, except `check_refs`. That one finds `runners.json` still listed as planned in the card, which the orchestrator drops. Later readers check what the runners do: run 3-d reads them for `method.md` and runs them, the pilot executes them, and step 4 and the reviewer of step 9 read them. Committing them now loses nothing and makes a third stop cheap.
2. **One more `showcase-writer` run, 3-d, does what needs a writer, with a figure from what remains.** It changes the memory runners as Q6's decision says and runs the probes that rule names. It writes `method.md` measure by measure, from the accounts' facts re-run at the committed code. It commits once. Its figure is 200,000, with the watcher's estimate at 100,000. That is the base a run of this role carries (the agent, the card, the plan's rules and step, the page's README) plus the runners it describes (about 45,000 bytes of code), the cm6 and Ferrum lines it cites, the probes' output, and its own code and text. Because it continues a continuation, its card names `**Stop-loss:** M100` (`tools/card_check.py`, `stop_loss`).
3. **The pilot run is the orchestrator's.** It is a tool's run (`tools/showcase.py run`, `cmd_run`), its outputs need no judgment to produce, and its noise and figures are judged at step 4. The typing check the card asked of the worker is a command over the outputs, written in the plan with the fields the runners write (`steady.count`, `first.count`, `keystrokes_per_typing`, `typed_doc_ok`, `line.length`, `unit`, read from the smoke output `.scratch/showcase/s3c/f-typing-typical-han.json`). A runner that fails then comes to me with its output. A fourth run of step 3 is not a card the orchestrator writes alone.
4. **The cause, for the steps that follow.** Under "Cards", a step that writes runners commits them once they build and a smoke of each passes on one document, and only then writes `method.md`, which it commits apart. A step's pilot `run` is the orchestrator's. Steps 5a and 5b say so, and their pilots go to `.scratch/`: the data run of step 6 replaces them, and only step 3's pilot is read at a checkpoint.
5. **Step 4 gains an item nobody asked for.** The smoke runs kept the typed states of `typical-latin` in 413,944 bytes on Ferrum's side against 129,688 on cm6's (`.scratch/showcase/s3c/mf-typical-latin.json`, `mc-typical-latin.json`). These are not data, and they were counted before Q6's correction. If the pilot shows the same, Ferrum gives less than cm6 on something a person's machine pays for. Step 4 decides whether that is a cost the page states, or a floor of `ferrum-state` to raise in its questions for step 7.

**Lost.**
- *A fresh run that redoes step 3 from the accounts.* It would start by reading fifteen files and two accounts again, and it would leave the same files uncommitted until its end.
- *Giving the memory investigation to a `cm6-researcher`.* It is done, and its findings are probes the writer committed with the runners. Only their re-run and their write-up remain.
- *The orchestrator writing `method.md`.* That needs judgment about fairness and wording, which is the writer's, and the reviewer of step 9 must not be reading the orchestrator's prose against its own runs.
- *Raising the plan's figures now.* Step 4 refits them from the timelines of steps 1 to 3 (`python3 tools/ledger.py usage <transcript> --timeline`). A refit from two stopped runs would be read from their accounts, not their transcripts.

**Confidence.** High on items 1, 3 and 4. Medium on 3-d's figure: the base a `showcase-writer` run carries is unmeasured. Step 4 measures it.

**Reopens it.** Run 3-d stopping at its line. Its account then decides, by the same rule, what is committed. A runner step of 5a or 5b stopped with its runners uncommitted reopens item 4.

**Measured by.** E203, E204.

**Checked against.** `tools/showcase.py` `cmd_run` (`--only`; an output directory that must be empty; `stamp.json` `runners` from `git status --porcelain` of the runners' directory, where `/docs/showcase/**/node_modules/` and `/docs/showcase/**/target/` are gitignored, `.gitignore:16-17`; outputs copied to `<name>/<round>/<output>`, which is the glob the typing check reads). `tools/card_check.py` lines 335 to 370: a section continuing a run that itself continued another must name `**Stop-loss:** M<n>`, found in `docs/workflow/questions.md` or `docs/decisions/method.md`, and must hold a pasted block from the account. `python3 .claude/hooks/guard.py paths showcase-writer` on the fifteen untracked files: 0 outside, and on the paths of 3-d (`rust/src/bin/memory.rs`, `method.md`, `docs/showcase/questions.md`, `.scratch/showcase/`): 0 outside. The orchestrator's checks of item 1, as run in this call: `cargo build -q --release --locked` exits 0; `node --check` passes on the five modules; `cargo tree --locked -p ferrum-state -e normal,build --prefix none` gives the same eight packages in `rust/` and in `.scratch/showcase/tree-ferrum-state-v0.2.0` (HEAD be5b6a3); `check_refs docs/showcase` finds only `STALE` on the card's `refs:planned` `runners.json`.

## 2026-12-17 · A card that says "create" of a file that exists (M99), and E198

*Decided by the consultant, at the method call on M100. Binding text: `tools/card_check.py`, the check `state`, and its row of `tools/README.md`.*

**Question.** The card of the showcase's step 2 told its worker to create `THIRD-PARTY-NOTICES.md` at the root (f119b87). The file existed, holding cm6's and Unicode's notices. The worker read it and added a section. `card_check` passed the card, because it reads paths, lines, write rules, ids and commands, not what a card says about the state of a path.

**Decision** [high]. **`card_check` fails a sentence that tells the run to create a file that exists at the card's base.**
- *The premise that made it harmless is gone.* The question assumed a worker that trusts "create" and writes the file whole is a rare case, caught by a diff. But the Write tool no longer protects against it. On newer models, the tool overwrites an existing file the run never read (`mirrors/claude-code-docs/en/tools-reference.md`, the Write tool: "Newer models can overwrite a file they never read this session"). Every worker here runs on such a model. So the harm is one ordinary tool call away: a notices file dropped, a record emptied. Nothing in a later step reads for that loss.
- *The claim can be read from data.* "Create" plus a path is a claim about the tree at the card's base, which `card_check` already holds (`Tree.exists`). Unlike most of the card escapes of `ferrum-state`'s conformance, this is a claim a tool can check, so by my standing rule it goes to the tool and not into a sentence for the orchestrator (M46).
- *Its scope, tried before adoption.* The word counts outside backtick spans, so a code name such as `File::create` is not an instruction. A sentence that makes it conditional (`if missing`, `if absent`, `if it does not exist`, `unless`) passes. Only files count, not directories. Root files count too: `path_refs` skips a path with no `/`, which is where this file lives. Over all 221 committed versions of every card (`docs/parity/*/cards/*.md`, `docs/showcase/cards/*.md`, each at its own commit with `--rev`), it fails exactly the two versions holding the sentence (8632957, f119b87) and nothing else. An earlier draft also failed the cards that cite `File::create` beside `crates/ferrum-state/benches/g8.rs`, and a verifier's "create it on the first sample" about a directory. Those are the two refinements above. The current cards give the same results as before the check: the showcase card passes, and the three header-only cards of `ferrum-state` fail only on `base`, as they already did.

**E198 settled, refuted, before its point.** It expected no escape of class `card` in the showcase's first version, and three are already in the ledger: this one, the drafts with no place, and the commit form that takes no new file. None of the three is a claim `card_check` read when E198 was written. Each was fixed at its cause: this check, and the card header's lines on `.scratch/showcase/` and on `git add --`. The premise that refuted it is that taking showcase cards through `card_check` covers what it already checked, not the new kinds of claim a new kind of work brings. E205 measures this fix alone.

**Lost.**
- *No check, and a reopening on a second escape.* That was my first leaning, resting on the Write tool's read-before-overwrite rule. The mirrored page shows that rule no longer binds this model.
- *A sentence in the orchestrator's notes.* A sentence did not bind a running session at M46, and the claim is data.

**Confidence.** High.

**Reopens it.** A card refused for a sentence that is no instruction to create, which the orchestrator then rewords only to pass. That refinement goes into the tool.

**Measured by.** E205.

**Checked against.** `tools/card_check.py` (`path_refs`, which skips a path without `/`; `spans`; `Tree.exists` at `--rev`), run in this call on every committed card version as described above.

## 2026-12-17 · A skill re-attached in tokens, and subagents in a cloud session (M97, M98)

*Decided by the consultant, at the method call on M100. Binding text: `docs/workflow/README.md` §8, the lines on a skill's lifecycle and on the cloud session; `.claude/hooks/session_refresh.py`, its new part `intent`; `.claude/settings.json`, the `SessionStart` hook with matcher `compact`; `.claude/skills/ferrum-run/SKILL.md` item 1.*

**Questions.** M97: the mirrored documentation now says that a compaction re-attaches each skill's most recent rendering, keeping its first 5,000 tokens, within 25,000 tokens shared by every skill re-attached and filled from the newest (`mirrors/claude-code-docs/en/skills.md` "Skill content lifecycle"). §8 said "cut at 20,000 characters", and M46's hook rests on that sentence. M98: §8 cited a sentence of `claude-code-on-the-web.md` that the page no longer holds.

**Decision** [high on what the text says; medium on the drop case, which was not tried].
1. **What the cut loses is what the hook gives back, now including the maintainer's intent.** `/ferrum-run`'s rendering is its rules (`SKILL.md` up to "In force now", 9,512 bytes for the whole file), then what it injects: the maintainer's intent (7,651 bytes), the notes, the progress files, the ledger's brief report. At the 2.1 to 2.7 bytes per token measured here, 5,000 tokens keep the rules and little more. The hook already printed the rules, the progress files and the notes after every compaction. It did not print the intent, which the old 20,000-character cut mostly kept and the new one mostly loses. The hook gains a third part, `intent`, which prints `docs/foundation/maintainer-intent.md` as it stands. It is tried by hand on a transcript holding `/ferrum-run` (7,797 characters, under the 9,500 cap) and on a missing transcript (nothing printed). The intent binds every agent, and an orchestrator session that runs for days would otherwise act without it after its first compaction.
2. **The drop case is stated, not guarded.** A skill is dropped whole only when more than 20,000 tokens of skills were invoked after it. This repository's other skills (`ferrum`, `mirrors`, `consultant-context`, the last invoked by the consultant in its own context) cannot fill that in an orchestrator session. Even after a drop, the hook finds `/ferrum-run`'s command in a transcript that holds it. Only a transcript that begins at a compaction depends on the re-attachment marker. §8 says that case was not tried. Guarding it blind would mean printing the orchestrator's rules into sessions that are not the orchestrator's.
3. **M98: the line cites what the page says now.** A cloud session spawns subagents and loads `.claude/agents/` (`claude-code-on-the-web.md` "Use subagents"). Nothing is said of a subagent's own subagents, which the first stage run in a cloud session tries before relying on them.

**Lost.**
- *Re-invoking `/ferrum-run` after each compaction.* That would bring the session's rendering up to date. But only the maintainer or the model can invoke a skill, and a hook cannot, so it would depend on a sentence the compacted session may not hold (M46).
- *Moving the intent before the rules in the skill.* The 5,000 tokens would then cut the rules instead, and the rules are what the session acts on at every step.

**Confidence.** High on items 1 and 3. Medium on item 2, untried.

**Reopens it.** An orchestrator transcript after a compaction where the hook printed nothing, or where a skill was dropped.

**Measured by.** E206.

**Checked against.** `.claude/hooks/session_refresh.py` (`invoked_at`, `INVOKED`, `rules`, `state`, the new `intent`), run in this call with a transcript of one line holding `<command-name>/ferrum-run</command-name>` (parts `intent` 7,797, `rules` 8,817 and `state` 4,437 characters) and with a missing transcript (0); `.claude/skills/ferrum-run/SKILL.md` (sections "How you work" and "In force now", and the `!` commands after it); `mirrors/claude-code-docs/en/skills.md` "Skill content lifecycle"; `mirrors/claude-code-docs/en/claude-code-on-the-web.md` "Use subagents".

## 2026-12-17 · The pilot's memory where Ferrum keeps more than cm6 (the showcase's step 4, its first item)

*Decided by the consultant, at the call `question showcase` for step 4. Binding text: `docs/parity/ferrum-state/questions.md` Q236; `docs/showcase/plan.md` step 7.*

**Question.** Step 4 asks, for each pilot figure where Ferrum holds or takes more than cm6 beyond the band, whether it is a cost the page states or a floor of `ferrum-state` that cm6 gives and Ferrum does not.

**What I checked.** The pilot's outputs (`docs/showcase/data/ferrum-state/pilot/`, 449e96d), read by `python3` over `opening-*`, `typing-*` and `memory-*`:
- *Time.* Opening, `steady.median_ns`, Ferrum against cm6: 3,199 against 8,190 (`typical-latin`), 176,676 against 245,171, 2,101 against 5,242, 100,767 against 96,791 (`large-han`, within the band). Typing: 4,790 against 16,114, 5,676 against 17,729, 3,140 against 12,838, 3,675 against 13,251. No time of Ferrum's is beyond the band on the slow side.
- *Memory.* `state_bytes`: Ferrum lower on three documents, within the band on `large-han` (152,128 against 141,120). `typed_states_bytes`: Ferrum 2.4 to 4.1 times cm6 on all four (428,176 against 130,008 on `typical-latin`). Q236 holds the figures.

**Decision** [high on the classification; the remedy is step 7's].
1. **Both: a cost the page states, and a question of the crate.** The page shows it under "Costs", because a reader who keeps states pays it and the rule "Costs" names no exception. It is also a question of `ferrum-state` (Q236), because memory is part of the quality a person's machine gets, and cm6 is the floor there too. It is not taken as a defect of the floor yet: the steady footprint of an open document, one state, is not worse, and the cause is untraced. Step 7 traces it first and then decides whether to record an improvement row, fix it as a floor, or decline it with a reason.
2. **Step 7 decides it.** It is the call that already weighs `state.imp.026` and `.027` on the scenario data, and it reads the crate.

**Lost.** *A cost on the page alone:* it would pass over a way the crate may fall below cm6, silently. *A floor defect now:* it would rest on a supposed cause (M63).

**Confidence.** High on the classification.

**Reopens it.** The trace showing the bytes are the runner's, not the state's.

**Checked against.** The pilot files named above, as read in this call; `crates/ferrum-state/src/text.rs:24` (`TextLeaf`) and `crates/ferrum-state/src/state.rs:53-66` (`StateInner`), read only for Q236's "Open because".

## 2026-12-17 · The many-cursors word in a script without spaces, and what the scenario types (the showcase's step 4, its seventh item)

*Decided by the consultant, at the second call `question showcase` for step 4. Binding text: `docs/showcase/plan.md`, step 5a (its paths, *Many cursors*, *The word*) and step 5b (*Parallel work*).*

**Question.** Step 5a places a cursor at each occurrence of "the document's most frequent word of four or more letters" and types "a word" at all of them; step 5b searches for that word. In Han text words are not separated by spaces, so "a word of four or more letters" has no reading there. The plan also left open what a word is in Latin text, whether a cursor sits at or over an occurrence, what is typed, and how many keystrokes are timed.

**What I checked.**
- *The transaction.* With several ranges, typed text reaches `applyDefaultInsert` (`mirrors/cm6/view/src/domchange.ts:226`). A change at the main cursor, or over the main selection, meets the condition at `:239` (`change.from >= sel.from && change.to <= sel.to`, the length test true for an empty main range or a change that covers it), and `:244` builds `startState.replaceSelection(...)`, which changes every range. So a keystroke with many cursors is the same transaction as step 3's, applied to all ranges. The plan cited `input.ts` for it, which holds the paste path (`doPaste`, `mirrors/cm6/view/src/input.ts:488`, its changes at `:495` to `:510`), not typing.
- *Candidates on the four documents*, from a `python3` script run in this call over `docs/showcase/corpus/documents/*.txt` (not committed; the binding counts are `measure.py`'s, written by step 5a). The most frequent letter run of four or more: `typical-latin` "repository" 16, `large-latin` "class" 193. On the Han documents, the same rule finds Latin words: `typical-han` "date" 2, `large-han` "HTTP" 16. The most frequent pair of consecutive Han code points: `typical-han` 笔记 ("notes") 16, `large-han` 服务 ("service") 270, the same counts left to right without overlap. The most frequent single Han character: 的, a grammatical particle, 23 and 1,353 times.

**Decision** [high on the transaction and the repetition; medium-high on the Han pair].
1. **On a Han document the word is the most frequent pair of consecutive Han code points.** Its occurrences are found left to right without overlap within each run of Han, and the pick counts them the same way. The first in the document wins a tie.
   - Most words of written Chinese are two characters long, and on both Han documents the pair the rule picks is a word a person would select (笔记, 服务), with counts of the same order as the Latin documents' (16 and 270 against 16 and 193).
   - The Latin rule applied to a Han document measures the Latin inside it (2 cursors on `typical-han`). That hides the script the documents were picked to show.
   - A single character picks a particle no person multi-selects, with cursor counts no editing session has.
2. **On a Latin document a word is a maximal run of letters** (general category L), compared exactly. Its occurrences are those runs. This states what the plan assumed, so that both runners and the page agree.
3. **The word is data of the corpus.** `measure.py` writes it into each document's entry of `documents.json` (its text, its rule, its occurrences). Both runners read it, and the page shows it. A rule written twice, once in JavaScript and once in Rust, could disagree silently. Written once by the tool that already picks the documents by rule, it cannot. G8's largest document is no corpus note, so its word comes from the same function of `measure.py`, run by step 5b.
4. **The occurrences are selected and the word is typed over them.** Selecting every occurrence and typing is how a person renames a term. The first keystroke replaces every occurrence with the word's first cluster, and the document ends as it began, so no text is chosen by hand. "A cursor at each occurrence" was the plan's wording. It is not a different scenario for `ferrum-state`: the transaction is the same `replaceSelection`, over the same number of ranges.
5. **Repeated to 1,000 timed keystrokes, as step 3's typing.** A word is 2 to 10 keystrokes. A 99th percentile needs the repetition step 3 uses (`docs/decisions/method.md`, "The showcase's texts"), and E200 measures it.

**Lost.**
- *A dictionary segmenter (jieba or another).* It finds words more faithfully, but it is a dependency and a choice of dictionary for a figure that depends only on the number and positions of the ranges. On these documents the pair rule already picks real words.
- *UAX #29 word boundaries.* They break Han text at every ideograph, so the rule of four letters falls back to the Latin inside the document.
- *Empty cursors at each occurrence's start, typing a new word.* That needs a word chosen by hand, and it inserts beside the term rather than renaming it.
- *Each runner computing the word.* Two implementations, and a disagreement shows only as different cursor counts, which the page would print as data.

**Confidence.** High on points 2 to 5. Medium-high on point 1: the pair rule is a heuristic, and it rests on what Chinese text is. For a Japanese document (Hiragana mixed with Han), it would need checking before it is used.

**Reopens it.** A Han document whose picked pair is not a word (a pair across two words), seen by the reviewer of step 9 or by the page's writer. A third script without spaces entering the documents.

**Measured by.** E207.

**Checked against.** `mirrors/cm6/view/src/domchange.ts:226` (`applyDefaultInsert`), `:239`, `:244`, and `mirrors/cm6/view/src/input.ts:488` (`doPaste`), read in this call. `docs/showcase/corpus/measure.py` `main` (writes `documents.json` at `:705`, `--offline` at `:492`) and its `Unicode` class (the Script property), which step 5a extends. `.scratch/showcase/corpus/src` and `ucd` exist, so the `--offline` run can repeat. `python3 .claude/hooks/guard.py paths showcase-writer docs/showcase/corpus/measure.py docs/showcase/corpus/documents.json …` (with `distribution.json`, `method.md`, `runners.json`, `questions.md` and a path under `.scratch/showcase/`): "7 path(s) checked against showcase-writer: 0 outside". `crates/ferrum-state/benches/g8.rs:96-102` (`lines`, `doc`): G8's document is lines `line <i> of the document`, no corpus note.

## 2026-12-17 · The figures of the showcase's steps 5 to 10, refitted from the runs of steps 1 to 3 (the showcase's step 4, its eighth item)

*Decided by the consultant, at the second call `question showcase` for step 4. Binding text: `docs/showcase/plan.md`, the line of the order of the steps, steps 5a, 5b, 5c and 8a.*

**Question.** Step 4 refits the figures of steps 5 to 10 from the timelines of steps 1 to 3. Every figure was written before any `showcase-writer` run had been measured.

**What I read.** The timelines of the seven `showcase-writer` runs (`.scratch/showcase/step4-timelines.md`, from `python3 tools/ledger.py usage <transcript> --timeline`), and their step rows (`python3 tools/ledger.py report showcase`):
- *The base.* Every run starts at 10,402 to 10,546 tokens and reaches 32,491 to 43,501 after five requests. In each, the fourth request added 13,941 to 20,105 tokens by searching `docs/decisions/method.md`. The orchestrator now names the lines its prompts need (`.claude/skills/ferrum-run/notes.md`), so the base is about 25,000.
- *Where runner runs end.* Steps 3, 3-c and 3-d, which wrote runners and `method.md`, ended at 143,214, 128,217 and 164,493. The corpus runs ended at 146,116 (step 2) and 160,543 (steps 2b and 2b-c). The tool run (step 1) ended at 160,387 against 120,000.
- *Ratios to the figures.* Step 1 1.34, step 2 0.81, steps 2b and 2b-c 1.78, step 3 with its continuations 2.42. Step 3 paid the one-time costs of the layout, the packages and the memory investigation.

**Decision** [medium: one stage of one role, seven runs].
1. **Step 5a: 150,000** (was 140,000). It reads the committed runners (about 45,000 bytes of code) and `method.md` (32 KB), extends `measure.py` for the word (the entry before this one), and writes three scenario pairs. The runner runs above ended between 128,000 and 165,000 with a base about 15,000 higher than now.
2. **Step 5b splits: 5b, cold start and parallel work, 160,000; 5c, correctness, 100,000.** One run of the three items would land well above 140,000, the line above which a card is split by kind of work (`docs/workflow/README.md` §5, "Budgets"). Correctness reads the crate's fixtures and the corpus notes, which the timing runners never need. Parallel work needs threads, `worker_threads` and cm6's slice, which correctness never reads. 5c runs after 5b because both write `runners.json`.
3. **Step 8a keeps 180,000 and commits in two.** It commits `build.py` once the front's figures render with `check` passing, then the prose apart. This is the same cause as M100: one commit at the end loses the run's work at its line. There is no run of the page's kind to refit from. Steps 8b, 9 and 10 keep their figures for the same reason, and are refitted from 8a's timeline at the call that follows it, if one is called.
4. **E197 is refuted before its point.** It expected steps 1 to 10 to fit within 1,440,000, the sum of the figures. Steps 1 to 3 already took 902,937 (the step rows). The figures from 5a on add 1,070,000. The premise that failed: figures set before a run of the role was measured. E208 measures the refit.
5. **E204 is refuted on its price.** Run 3-d ended at 164,493, above its report line of 150,000, with every item committed (9dbe376). The estimate of 100,000 for the base it carried was the unmeasured part named at M100, and the timelines now measure it.

**Lost.**
- *Keeping 5b whole at a larger figure.* One run then holds three kinds of reading. At its line it would stop with the last of them unwritten.
- *Splitting 8a.* The front's prose and its figures are one design, and a second run would read the page whole again. Committing in two gives the protection without that cost.

**Confidence.** Medium. Seven runs of one role, two of them reading more than they will now.

**Reopens it.** Step 5a's run ending outside 0.75 to 1.25 of 150,000. A refit inside the stage is the exception M62 allows only on a figure set before its input existed, which this one now is not.

**Measured by.** E208.

**Checked against.** `.scratch/showcase/step4-timelines.md` (its table: request 1, after five requests, first commit, end, the largest additions); `python3 tools/ledger.py report showcase`, "Tokens per step", as run in this call; `docs/workflow/README.md` §5 "Budgets", the split line of about 140,000 and the refit rule of M62.

## 2026-12-17 · The corpus and `method.md` at the showcase's checkpoint (the showcase's step 4, its fourth and fifth items)

*Decided by the consultant, at the second call `question showcase` for step 4. Binding text: `docs/showcase/plan.md`, the standing rule "The corpus for a crate that lays out text" and step 8a's conditions in words.*

**Question.** Does the corpus stand for what a person edits? Does `docs/showcase/bench/ferrum-state/method.md` (9dbe376) make each measure fair, measure by measure?

**What I read.** `method.md` whole. `docs/showcase/corpus/distribution.json` by a `python3 -c` in this call: line length, `line_chars_max` weighted over notes, p50 150, p90 478, p99 970; per source its p50 runs from 42 (`daangn/digital-garden`) to 518 (`stefanlesser/nature-of-order`, the one source of essay prose). `documents.json`: the typed lines are 66, 731, 250 and 61 code points (`method.md`, "Typing").

**Decision** [medium-high].
1. **The corpus stands for this version, with its limit stated on the page.** Twelve of its 18 sources are programmers' or students' notes, whose lines are short. A prose writer writes a paragraph as one line of hundreds of characters. For `ferrum-state` that matters little: a keystroke's cost grows with the typed line only through copying it (Q236), and the typed lines already reach 742 bytes, while the times are microseconds against a target of 1 ms. For `ferrum-view`, wrapping and layout grow with a line's length, so the corpus gains prose sources before the first version that shows it. That is a standing rule, written now so the plan call of that version finds it.
2. **`method.md` makes each measure fair as written.** Opening, typing, clocks, statistics, memory and G8 each say what both sides count, with a probe. One condition was left for the page to state, and step 8a now states it: keystrokes are timed back to back, with no pause between them, as no person types. The timing difference in what each side frees inside a keystroke is stated in `method.md` and stays so. Q7 (the third construction) and Q235 (the build G8 times) are this checkpoint's other items, still open.
3. **E199 is confirmed.** With one source left out, the typical size stays within 1,828 to 2,260 against 2,079 (12% below, 9% above), and the large size's range is written beside it (`documents.json`, `target_range_one_source_left_out`). No question at step 4 found a pair of documents that varies size and script at once.

**Lost.** *Adding prose sources now:* a corpus run and a new pick of the four documents, before steps 5a and 5b, for no figure a reader of `ferrum-state` could perceive. *Pausing between keystrokes:* a pace chosen by hand, which step 5b's parallel work derives for its own measure.

**Confidence.** Medium-high: the corpus's limit is known and stated; its effect on `ferrum-state`'s figures is deduced from the costs, not measured on prose.

**Reopens it.** A prose source whose typed line would make a keystroke's figure move beyond the band.

**Checked against.** `docs/showcase/bench/ferrum-state/method.md` at 9dbe376; `docs/showcase/corpus/distribution.json` (`overall.line_chars_max`, `by_source.<id>.line_chars_max`) and `documents.json`, read in this call.

## 2026-12-17 · The stop-loss of the showcase's step 4, and what a plan's figure is to the watcher (M101)

*Decided by the consultant, at the method call the stop-loss raised. Binding text: `docs/showcase/plan.md` "Who and how", *Effort* and *Budgets*; `docs/workflow/README.md` §5 "Budgets", the sentence on a plan's figure; `.claude/skills/ferrum-run/notes.md`, the line on a plan's figure.*

**Question.** Step 4 (one consultant call, figure 150,000) stopped at its report line at 113,425 with one of eight items decided; its continuation stopped at its own at about 155,000 with four more. Three items are left, which block step 6. Separately, E208 reads a figure as the size a run is expected to end near, where the plan called a figure "its ceiling". Which reading holds, and why did the step stop twice?

**What I found.** The plan's line said "a step's figure below is its ceiling". `docs/workflow/README.md` §5 "Budgets" uses "ceiling" for two things: a plan's figure, which a card's estimate is checked against, and the watcher's stop at 2 times the estimate. The orchestrator's note of 2026-12-16 (`notes.md`, the line this entry replaces) read the plan's word as the stop: `--stop` the figure, `--estimate` half of it. So every run of the showcase since has had its report line at 0.75 of its figure. The arithmetic matches both stops. Step 3 (180,000) stopped at 143,214, past a line of 135,000; step 4 (150,000) stopped at 113,425, past 112,500 (the accounts, `.scratch/showcase/step4-account.md`, and ledger rows `3`, `4`). My own entry for M100 wrote run 3-d as "200,000 (the watcher's estimate 100,000)", the same reading. My refit of steps 5 to 10 (d6f96a8) then set the figures from where runs ended (128,000 to 165,000), as estimates, and E208 measures them as estimates. The two readings sat in force together, and both texts were mine or followed mine. Under the refit's own data, step 5a watched at 75,000 would meet its report line at 112,500, below where every runner run so far has ended.

**Decision** [high].
1. **A plan's figure is the estimate the watcher takes,** or the card's own estimate where that is lower. The report line is 1.5 times it and the stop 2 times, as for every run (`docs/workflow/README.md` §5). This is what README §5 meant: an estimate is the centre of a spread whose median came in at 1.14, and the stop at 2 times exists for that spread (M62). A figure used as the stop would make every refit figure half the size it says, and every run would meet its report line inside the spread. The plan's line, README's sentence and the orchestrator's note now say it one way. The note's premise ("step 1 ended at 160,387 against 120,000 with no stop-loss") is no fault under M62: 1.34 of an estimate is a price, not a stop-loss.
2. **Step 5a's runs are watched at `--estimate 150000 --report 225000 --stop 300000`** from now, its continuation included. A run of 5a that met its report line at 112,500 under the old reading is acted on from its account as `docs/workflow/README.md` §5 says, and E208 reads that run as watched at the wrong line, with this entry as the reason: its tokens count toward the step, its stop does not.
3. **The three items left are decided in this call,** in the entries that follow: Q7 and the pilot's noise together, then Q235. Each was decided from evidence read here with its committed outputs. The decision entries were read by line range, not whole, as the orchestrator's prompt named them.
4. **A checkpoint call needs no rule of its own for size.** Its first call would have had 225,000 before its report line. The two calls together came to 289,601 for eight items, with each previous call reading 50,000 to 60,000 bytes of entries whole. That reading is now named by line (`notes.md`, 2026-12-17). M62's refit at the stage's end prices the consultant's showcase calls from their rows.

**Lost.**
- *Keeping the figure as the stop and doubling every figure.* Same lines, but each figure then names a size no run is expected to reach. E208 and every refit would have to be read through a factor of two, and the rest of the workflow uses the estimate.
- *A rule splitting a checkpoint by item count.* The stop came from a line set at half its place, not from the number of items.

**Confidence.** High on the reading. The arithmetic of both stops is exact. I do not know whether step 3's first run would have finished within 1.5 times 180,000; its account held an untraced investigation (M100).

**Reopens it.** A run watched at its figure that reaches its stop with items uncommitted, on a step whose figure was refitted from measured runs.

**Measured by.** E208, as written: steps 5a, 5b and 5c within 0.75 to 1.25 of their figures, none at its report line.

**Checked against.** `tools/ledger.py` `watch` (`--estimate`, `--report`, `--stop`, from its usage text); ledger rows `3` (143,214) and `4` (127,956 at its end, 113,425 at its line from its account); `.claude/skills/ferrum-run/notes.md` lines 11 and 13, and `docs/showcase/plan.md:36` as they stood at b6f7afe; the escape recorded with this entry (`python3 tools/ledger.py report showcase`).

## 2026-12-17 · cm6's memory figure that moves between constructions, and the pilot's noise (Q7 of the showcase; the showcase's step 4, its sixth item)

*Decided by the consultant, at the method call on M101. Binding text: `docs/showcase/plan.md`, the standing rule "Memory: what the state alone keeps alive", and step 5c, item (iii).*

**Question.** Q7: on `typical-han`, cm6's state counts 7,008 bytes at the second construction and 10,472 at the third (+49%), and its typed states move 11%. The decision on Q6 reopens "if the second construction is not steady beyond what step 4 accepts", and no bound was set. Step 4 also judges the pilot's noise.

**What I read.** `docs/showcase/bench/ferrum-state/method.md` at 9dbe376, "Statistics" and the probe "the third construction beside the second" (its pasted output). The pilot (`docs/showcase/data/ferrum-state/pilot/`), `steady` of every opening and typing output, read by `python3` in this call. `tools/showcase.py` `_stats` (`s = (hi - lo) / lo`, `band = max(1.25, 1 + 2s)`). The pilot's G8 against the record at the tag: `tools/bench_report.py --json` on the committed `bench/cm6.jsonl` and `bench/rust.jsonl` (unchanged since b12454b), against the pilot's `entries.json`.
- *Memory, second against third.* Ferrum moves at most 0.6% on every document. cm6 moves by −608, +3,320, +3,464 and −9,640 bytes on its four states (`typical-latin`, `large-latin`, `typical-han`, `large-han`). The size of the move does not grow with the document, and its sign changes. On a state of 7,008 bytes a move of 3,464 is half the figure; on 347,152 it is 1%.
- *Time within a run.* Every opening and typing output holds 1,000 to 1,104 steady samples. cm6's 99th percentile is 3 to 5 times its median, Ferrum's 1.2 to 3 times. That is the editor's behaviour (collections and compilation on cm6's side), which the pauses scenario shows. It is not noise in the median.
- *Time between sessions.* Ferrum's G8 times, pilot over tag, over 720 entry and size pairs: median 0.988, 10th percentile 0.918, 90th 1.136. 37 pairs (5%) fall outside 0.8 to 1.25. One growth exponent moved by 0.55 (`line.text`, −0.28 at the tag, 0.27 in the pilot), on an entry timed in tens of nanoseconds. The load was 0.83 before and 1.17 after on four cores, which is about the runner's own thread.

**Decision** [medium-high].
1. **The move is not the state's.** It does not grow with the document, so it is not what the state keeps. The decision on Q6 stands. What V8 allocates in that window is not verified, and nothing here rests on it.
2. **A memory figure is the median of five constructions after the first, in one process,** with the five values beside it. The probe flag `--third` goes, since the five replace it. Each construction takes well under a second (the pilot's memory runners ran in 0.06 and 0.48 s for four documents), so five cost nothing that matters.
3. **Memory gets the same band as time, from its own spread.** Two memory figures differ only beyond `max(1.25, 1 + 2s)`, where `s` is the larger of the two sides' `(largest − smallest) / smallest` over every construction of both runs. That is `_stats`'s formula over ten values instead of two. Within the band the page says "about the same", and every median is shown with its range. This answers Q7's "what step 4 accepts" without a bound picked by hand: a figure as unsteady as `typical-han`'s widens its own band, so no ratio is claimed beyond what the constructions support.
4. **Time keeps its rule.** Step 6 runs twice and the band is `max(1.25, 1 + 2s)`. Ferrum's session-to-session spread sits inside the floor of 1.25 for 95% of G8's pairs, and two runs show the rest through `s`. The pilot shows no reason for more runs. A load of about 1 is the runner itself; "alone on the machine" stays the condition.
5. **Step 5c makes the runner change** (item (iii)), and its figure goes from 100,000 to 125,000. It already writes in the runners' directory after 5b, and the change is two small loops and one probe section. A run of its own would pay a writer's base, about 25,000, for that alone.

**Lost.**
- *A bound on the second-to-third move, say 10%.* `typical-han` would fail it, and the page could then show no memory figure for a typical document, or show one under a footnote. A bound only says yes or no; a band carries the spread into what the page may claim.
- *The minimum of the constructions.* It would give each side its luckiest window. Measured that way, cm6's `typical-han` would be 7,008 at best, and no reader could see the spread behind it.
- *Explaining V8's allocation first.* It would cost a probe whose result changes nothing the page claims, once the band carries the spread.

**Confidence.** Medium-high. One process per document, and two constructions seen. Step 6's two processes and ten constructions per side test it.

**Reopens it.** E209 refuted: a comparison that reads one way from run 1 and another from run 2. Or a spread that grows with the document, which would make part of it the state's.

**Measured by.** E209.

**Checked against.** `tools/showcase.py` `_stats` (the band's formula, which `summary.json` uses); the runners' probe flags, `cm6/memory.mjs` `--third` (lines 3, 96-100) and `rust/src/bin/memory.rs` `--third` (lines 3, 15, 297), at HEAD; the pilot's outputs and the G8 comparison named above, run in this call.

## 2026-12-17 · Which cm6 a G8 time is measured against (Q235 of `ferrum-state`; the showcase's step 4, its third item)

*Decided by the consultant, at the method call on M101. Binding text: `docs/workflow/conformance.md` G8, its first item; `docs/showcase/plan.md` step 7.*

**Question.** The crate's G8 record at the tag timed cm6 from its TypeScript source, transpiled by `tsx` through the harness. The showcase's pilot ran the same `g8.ts` unchanged against the published package 6.7.6. cm6's times differ between the two: median 0.92 of the tag's, and 172 of 720 pairs at less than half. Ferrum's do not. G8 names no build. Against which cm6 are the verdict, `state.imp.027` and the showcase's "all measurements" read?

**What I read and ran.** Q235 as raised. `docs/workflow/conformance.md` G8: the verdict reads growth class ("growth worse than cm6's class is `NONCONFORMANT`"), not a constant factor. `docs/showcase/bench/ferrum-state/method.md` "G8": `g8.ts` loads the CommonJS build, and the ES and CommonJS builds hold the same code once module bindings are named alike (its probe `builds.mjs`: 0 exports differ). In this call, `tools/bench_report.py --json` on the committed records (unchanged since b12454b) against the pilot's `entries.json`, comparing the growth exponents `k_after` (Ferrum) and `k_cm6` per entry. Six entries change by more than 0.15 or change which side grows faster by more than 0.15. Four are cm6's build: `char.code_point_at` 0.18 to 0.45, `char.find_cluster_break` 0.23 to 0.44, `selection_range.from_json` 0.04 to 0.19, `transaction.new_selection` 0.25 to 0.04. Ferrum stays at or below cm6 in all four (0.00, 0.00, −0.00, 0.05 in the pilot). Two are Ferrum's side moving between sessions: `line.text` −0.28 to 0.27, and `range_cursor.goto` 1.27 to 1.18.

**Decision** [high on items 1 and 2, medium-high on 3].
1. **The verdict's G8 stands.** It reads growth. No entry's comparison of Ferrum's growth with cm6's turns against Ferrum because of cm6's build. Where cm6's exponent moved, Ferrum's stays at or below it in both records. There is no re-run.
2. **Constant factors are read against the published build.** That is the cm6 applications run (`docs/showcase/plan.md` "cm6 as applications run it"). `state.imp.027` at step 7, `bench_report`'s lists of entries slower than cm6, and the showcase's "all measurements" read step 6's G8, not the record at the tag. Measured against the source build, cm6 is slower than anyone runs it, and the error favours Ferrum, which is the hidden kind.
3. **Every later crate's G8 times cm6's published build of the pinned version.** An entry that needs what that build does not export, or a build that cannot load headless, runs on the harness's source, and its record says so. One G8 run per side then serves both the verdict and the showcase. It never meets a second build at the showcase's step. This binds `ferrum-view`'s G8, whose package may touch the DOM when it loads; the exception covers that, and the record shows how often it was used.
4. **No second timing of the ES build.** The builds hold the same code (the probe above). A second timing would measure the loader, which no G8 entry times.
5. **The cause of the source build's slowness stays untraced.** No item here rests on it: each choice follows from which cm6 applications run.

**Lost.**
- *Keep the harness's source for G8 and the published build for the showcase.* That gives two records of one benchmark, and a list of slower entries that changes with the reader. It is the confusion Q235 found.
- *Re-run the verdict's G8 against the published build.* About 12 minutes of runs to confirm item 1, which the exponents already show.

**Confidence.** High that the verdict stands, from the exponents of both records. Medium-high on item 3: whether `@codemirror/view`'s published build loads headless is not verified. Its S0 will show it, and the exception clause carries it either way.

**Reopens it.** A G8 entry of `ferrum-state` whose growth class, read against step 6's data, is worse than cm6's.

**Measured by.** E210.

**Checked against.** `docs/workflow/conformance.md` G8 at HEAD; `tools/bench_report.py` `--cm6`, `--after`, `--json`, and the `k_after` and `k_cm6` fields of its entries, run in this call on `docs/parity/ferrum-state/bench/cm6.jsonl` and `rust.jsonl` against `docs/showcase/data/ferrum-state/pilot/entries.json`.

## 2026-12-17 · The transaction of the showcase's paste (Q8 of the showcase)

*Decided by the consultant, at the method call on M101, at the orchestrator's request. Binding text: `docs/showcase/plan.md` step 5a, *Pasting*.*

**Question.** Step 5a's paste was written as one `replaceSelection`. cm6's view builds a paste in `doPaste` (`mirrors/cm6/view/src/input.ts:488-514`, read in this call), which takes another branch when the pasted text has as many lines as there are ranges. A one-line block pasted with one cursor (`block-han`) is in that case. Which transaction does the scenario build?

**Decision** [high].
1. **The scenario builds what `doPaste` builds.** When the text's line count equals the number of ranges, it is `changeByRange`, with each range replaced by its line and the cursor at `range.from + line.length` with `assoc` −1. Otherwise it is `replaceSelection`. Both are dispatched with `userEvent: "input.paste"` and `scrollIntoView: true`. The runner makes the test itself, as `doPaste` does, on both sides. Ferrum's side builds the same through its own `change_by_range` or `replace_selection`, with `user_event` and `scroll_into_view` (`crates/ferrum-state/src/transaction.rs:268`, `:272`). The standing rule "cm6 as applications run it" already means this. Typing follows the view's transaction for the same reason (step 3, `domchange.ts`). The plan's text predates any reading of `doPaste`.
2. **The line-wise branch is out.** It runs only after a line-wise copy in the same editor (`lastLinewiseCopy`). The scenario pastes text from elsewhere, and the page says so. `clipboardInputFilter` is empty by default, so the text goes in as given.

**Lost.** *Keeping `replaceSelection` for every paste.* It differs from cm6's paste in the cursor's `assoc` on every one-line paste with one cursor. A reader comparing against cm6's view would find a transaction cm6 never builds there. It costs nothing to match.

**Confidence.** High. It is the rule already in force, applied to a path read in this call.

**Reopens it.** Nothing foreseen short of a change to `doPaste` at a later pin.

**Checked against.** `mirrors/cm6/view/src/input.ts:488-514` (`doPaste`: `byLine`, `linewise`, the dispatch); `crates/ferrum-state/src/transaction.rs:268` (`user_event`) and `:272` (`scroll_into_view`), at HEAD.

## 2026-12-17 · cm6's best way on each thread in the parallel-work scenario (Q9 and Q10 of the showcase)

*Decided by the consultant, at the call `question showcase` before step 5c's card, on Q9 and Q10 raised by step 5b's run. Binding text: `docs/showcase/plan.md` step 5d, step 6, steps 8a and 8b; `docs/showcase/README.md` "More than speed", parallel work. This applies the entry "2026-12-16 · Memory, cold start and parallel work in the showcase", item 3, and narrows its "in a worker sent a copy of the text" to one of two worker variants.*

**Question.** Step 5b's runners show cm6 on its one thread with the search cut in 25 ms slices back to back, a keystroke due during a slice waiting for its end (Q9), and in a worker sent the whole text at each search (Q10). `@codemirror/language`, whose slicing the plan named as the model, schedules its own work three ways depending on the host, and an application can keep a worker's text current with each transaction's changes instead of a copy. Which cm6 do the scenario's figures stand for?

**Decision** [high on the principle; medium-high on each runner's form].
1. **Each cm6 variant is cm6's best way on that thread.** The entry of 2026-12-16 showed cm6 two ways because showing only the weaker one "would be the exaggeration". The same reason reaches inside each variant: a figure that makes cm6 wait longer than an application that takes care would make it wait overstates what Ferrum gives.
2. **The main thread (Q9).** A slice ends at the first clock check at which its length has passed or the next keystroke is due. That is what `@codemirror/language` does where the host reports pending input (`isInputPending`, `mirrors/cm6/language/src/language.ts:574`, `:624`), and what any application can do by yielding. Slices stay back to back, which finishes a search soonest. The figure is then cm6's main thread at its best, and the page says so. The slice lengths `@codemirror/language` uses where the host does not report pending input (25 to 100 ms, `Work.MinSlice` and `Work.Slice`, `:292`, `:294`) may be stated as cm6's code, never as a measured wait.
3. **The worker (Q10).** A third variant keeps a worker's `Text` current with each transaction's changes (`ChangeSet.toJSON`, `fromJSON`, `apply`: `mirrors/cm6/state/src/change.ts:299`, `:358`, `:207`), the form in which cm6's own `@codemirror/collab` carries edits between replicas (`mirrors/cm6/collab/src/collab.ts:4-7`, an `Update` holds a `ChangeSet`). The whole-copy variant stays beside it. The two show different things: the copy's cost, which sharing a state avoids (what the earlier entry credits to Ferrum), and cm6's best off-thread latency, which pays instead with a second copy of the text in the worker and the code that keeps it in step.
4. **Where the figures go.** Q9 and Q10 change only a document whose search or copy outlasts a slice or a keystroke's interval. In the smoke runs that is `g8-100n` alone: a search of `large-latin` or `large-han` takes under a millisecond, a copy under one (`docs/showcase/bench/ferrum-state/method.md` "Parallel work"). `g8-100n` holds 1,000,000 lines, more than any corpus note, so it is an extreme by the standing rule "Extremes are labeled by data". By `docs/showcase/README.md` "The sizes people edit" an extreme appears only in "all measurements". The plan's step 5b ran it "labeled an extreme" without saying where it goes; step 8a now puts the large documents on the front and step 8b puts `g8-100n` in "all measurements". Nobody raised this; it is decided here because both questions turn on that document.
5. **The runners change before the data run.** The change goes in a step of its own, 5d, after 5c. Step 5c's correctness and memory items are unchanged, and step 6 runs on the runners 5d commits. Step 5b's pilot stays valid for every entry but `parallel-cm6-main`.

**Alternatives and why they lost.**
- *Keep 25 ms slices back to back, never ended by a keystroke.* No host gives this. With `requestIdleCallback`, `@codemirror/language` pauses at least `Work.MinPause` (100 ms, `:296`, `:562`-`:571`) between slices, so a keystroke lands in a slice far less often. With `isInputPending`, the slice ends for the keystroke. On `g8-100n`, the runner as written keeps the main thread busy almost the whole interval between keystrokes. That overstates cm6's wait against every host.
- *Reproduce `ParseWorker`'s scheduling for one named host (pauses, `requestIdleCallback`'s deadline, the chunk budget of 3,000 ms per 30,000 ms, `:303`-`:304`).* Node has neither call, so the idle deadline would be our own invention. The search is also not cm6's parser: an application that slices its own search picks its own schedule, and the parser's budget would starve a search. The result would be a construction of ours presented as cm6's.
- *Measure the three host schedules.* That adds an entry of about 14 minutes a round for a figure that only `g8-100n` changes, and two of the three would still be worse than what an application can do.
- *Replace the whole-copy worker with the changes worker.* The copy's cost is the one figure that shows what sharing a state saves, and it is the simple way an application does it. Keeping it costs about 14 minutes a round of machine time and no worker tokens.
- *Show only the whole-copy worker.* On `g8-100n` a copy costs the main thread over 100 ms each time (the smoke runs, not data). Showing it as cm6's off-thread figure would be the exaggeration the earlier entry ruled out.

**What it costs.** One more entry in step 6, about 14.2 minutes a round (the smoke runs' `wall_ns` of the three documents). Step 6 takes over two hours. Step 5d's run, figure 100,000, against 5b's 232,241 for cold start and parallel work together (`python3 tools/ledger.py report showcase`).

**Confidence.** High that each variant must be cm6's best. Medium-high on the forms. The main-thread form yields with no overhead beyond the runner's check every 64 lines, which is at least as good as any real host gives cm6. The changes worker's cost on the main thread is the serialization and post of one keystroke's changes. Neither form has been run yet; step 5d's smoke shows them.

**Reopens it.** Step 5d's smoke or pilot showing that the changes variant's `sends` stand out as a cost on the main thread, or that `replica_ok` cannot hold through the returns to the opened state. Then the variant's form is reopened, not the principle. A future crate that brings cm6's parser into the page (`ferrum-language`) would make `@codemirror/language`'s own schedule the subject, and the host question of Q9 would return there.

**Checked against.** `tools/showcase.py` `run`'s docstring, lines 86-110 (entries chosen by `--only` by name, rounds alternating the sides, outputs deleted before and checked after each run): steps 5d's pilot and 6 run through it. `docs/showcase/bench/ferrum-state/runners.json` entries `parallel-cm6-main` (`--slice-ns 25000000`) and `parallel-cm6-worker`, and `docs/showcase/bench/ferrum-state/cm6/common.mjs` `Search.step` (its `stop` callback, checked every `every` lines), at 5904c7d, read for the form of step 5d's change. The smoke outputs `docs/showcase/bench/ferrum-state/method.md` "Parallel work", lines 262-270 (`wall_ns`, `searches`, `copies`, `slices`), for the durations and for where Q9 and Q10 change a figure. `mirrors/cm6/language/src/language.ts:288-310`, `:555-625`, and `mirrors/cm6/state/src/change.ts:298-299`, `:355-358`, `:207`, read in this call.

## 2026-12-17 · The showcase's workers at `medium` effort

*Decided by the maintainer (their words: `dev/maintainer/instructions/2026-12-18-esforco-medio-na-vitrine.md`); integrated and weighed by the consultant. Binding text: `docs/showcase/plan.md` "Who and how", *Effort*; the `effort` of `.claude/agents/showcase-writer.md` and `.claude/agents/showcase-reviewer.md`; `.claude/skills/ferrum-run/notes.md`, its last line.*

**Question.** During step 5b the maintainer asked that the showcase's workers run at `medium` from then on, the consultant keeping its own level. The plan said `high` for every worker, because a wrong run here costs a claim nobody checks. Does the instruction stand against that reason, and how is it made to bind?

**Decision** [high].
1. **Every showcase worker runs at `medium` from step 5c on.** Both showcase definitions hold `effort: medium`, so a spawn that omits the parameter gets it, and the orchestrator passes it at each spawn as `docs/workflow/README.md` §5 "Effort" asks. The consultant's definition keeps its level; my calls on the showcase are unchanged.
2. **Why the reason for `high` does not outweigh it.** The plan's reason was that some errors here are silent. Two later readers now cover them: the `showcase-reviewer` reads every claim against the data and the runners in a fresh context (step 9), and the maintainer judges the page before it is shown (step 12). The runners also have checks a run's own effort does not bypass. Each runner step has a pilot with `typed_doc_ok`, `found_ok` and the counts, `card_check` and `guard.py` run before the spawn, and `check` verifies every bound number. How many tokens the showcase spends against how far each run reasons on its own is the maintainer's trade-off, and they made it. `docs/foundation/maintainer-intent.md` asks me to weigh a how-to instruction, not to obey it. I weighed it and found nothing in the evidence that makes `medium` unsafe for a page no gate reads (`docs/showcase/README.md` "What it is not").
3. **Where the risk sits.** It sits in the reviewer, the last reader before the maintainer. An omission there is silent until step 12. The expectation below measures it, together with the writer's.

**Alternatives and why they lost.**
- *Keep the reviewer at `high`.* This would keep one reader at full strength. The instruction names every worker but the consultant, and the maintainer reads the page after the reviewer, so a missed claim still meets a reader. The measurement below can bring it back if the reviewer at `medium` lets through what the maintainer then finds.
- *Pass `medium` only at the spawn and leave the definitions at `high`.* An omitted parameter would then run a worker at `high`. The precedent is to pin effort in the definition (`docs/decisions/method.md`, 2026-11-13, "method after the ferrum-state specification").

**Confidence.** High. This is the maintainer's instruction about their resources, weighed against reasons that later readers cover.

**Reopens it.** The expectation's measurement: medium-effort showcase runs whose defects a later step finds more often than the high-effort ones did. The maintainer also finding at step 12 a claim the reviewer should have flagged. Either goes to the maintainer as a fact, with what `high` would cost.

**Checked against.** `python3 tools/ledger.py report showcase` at cbb7d7d: 10 `showcase-writer` runs at `high` (1,424,279 tokens), and the escapes by the step that made them, two made by a worker run (step 1, b870c42; step 4-c, cd5ed1d). Both definitions' frontmatter, `.claude/agents/showcase-writer.md` and `.claude/agents/showcase-reviewer.md` (`effort: high` before this commit; their bodies name no level). The plan step this changes is a standing rule. Every later step reads it, and none runs through a tool that reads the level.

## 2026-12-17 · cm6's memory figure that goes negative: a figure is what dropping the state frees (Q13 of the showcase)

*Decided by the consultant, at the call `question showcase` after step 5c. Binding text: `docs/showcase/plan.md`, the standing rule "Memory: what the state alone keeps alive" and step 5d, its item *Memory*; `tools/showcase.py` `_stats` and its docstring; `tools/README.md`, its row.*

**Question.** At step 5c's runners, cm6's `large-latin` state counted `[347152, 353920, 344680, 387640, -6736]`: the heap after the fifth state was built was smaller than before. On the typical documents the fourth construction was four to five times the others. The band of Q7 divides by the smallest value, so it means nothing then, and `_stats` divided by `max(lo, 1e-3)`, which turns a negative value into a band of about 10^8 without a word.

**What I ran.** A probe of my own, untimed (`.scratch/showcase/q13-probe/probe.mjs` and its outputs, not data), on the four documents, three processes each, beside step 5b's pilot. It measures each of five constructions after a first two ways: the growth from the baseline before the construction (the runners' measure), and what dropping frees (memory in use with the states held, less once they are dropped). Each way ran with two `gc()` calls and with collections repeated until two readings in a row are equal, and with and without `--no-concurrent-recompilation --no-concurrent-osr`.
- *Growth, as the runners measure.* Still unstable with every setting. The fourth construction stays large even with the flags (`typical-latin` `[17008, 7936, 7944, 32576, 7864]`), so the growth counts code compiled during a construction.
- *Drop, repeated collections, no flags.* Han documents nearly exact. Latin documents still negative at times (`typical-latin` `[7656, -5200, 7624, 7680, 7960]`).
- *Drop, repeated collections, flags.* The same values in all three processes: `typical-latin` `[7656, 7656, 7624, 7680, 7960]`, typed `124152` five times; `large-latin` `[345432, 345432, 345440, 345440, 345608]`, typed `182392`; `typical-han` `[5504, 5504, 5472, 5472, 5472]`, typed `50560`; `large-han` `[126688, 126688, 126656, 126656, 126824]`, typed `68992`. That is a spread of at most 4.4%, and no value at or below zero. With two `gc()` calls instead of the repeated ones, the typed figures move by about 800 bytes (1–2%).
- *The flags do not change what a state holds.* The same figures (126,688; 5,504; 345,432; 68,992; 50,560; 124,152) appear in the undisturbed constructions of the runs without the flags.

**Decision** [high].
1. **A figure is what dropping the state frees, on both sides.** That is the standing rule's own definition, "what the state alone keeps alive", measured directly. The growth from a baseline was a stand-in for it, and it counts what the engine allocates during a construction and keeps (compiled code). It also loses what V8 frees late from an earlier one. The typed states are measured the same way: dropped while the state they were typed from is held.
2. **On cm6's side, collections repeat until the heap stops changing, and the optimizing compilers run on the main thread** (`--no-concurrent-recompilation --no-concurrent-osr`, the memory runner only). Code compiled in the background is installed whenever its job ends, which can be between two readings. The flags change when it lands, not what a state holds, so the condition "cm6 as applications run it" still holds for what the page counts. Timed runners keep V8's defaults.
3. **What each later construction leaves once dropped is recorded as the engine's,** per construction, beside the figures. A reader can then see where the old growth's surplus went.
4. **A figure at or below zero fails the runner, and `_stats` gives no `s` or band where the values differ and the smallest is not above zero.** A garbage band reads as "about the same", which is a silent error. The data run's memory entries are the new runners', since step 5d changes them before step 6.

**Lost.**
- *Keep the growth and take the median.* The median of five survives one negative value. The range the page shows beside it, and the band, do not. It would also keep counting compiled code as the state's.
- *Turn off the optimizers (`--max-opt=0`).* That changes more of V8 than when code lands, and nothing showed it is needed.
- *A clamp, or a band from the median's neighbours.* This hides the cause instead of measuring the defined quantity.

**Confidence.** High on the measure. The probe agrees across three processes on every document. Medium on Ferrum's side, which the probe did not run. Its allocator count is exact, and step 5d's run shows it.

**Reopens it.** A run showing that the flags change a figure beyond the five constructions' spread, or step 6's spread beyond E214's bound.

**Measured by.** E214.

**Checked against.** `cm6/memory.mjs` `heap`, `construct` and `once`, and `rust/src/bin/memory.rs` `construct` and `main`, at 3f74453. `tools/showcase.py` `_stats` and `combine`: the new `_stats` gives `{'s': None, 'band': None}` on `[-6736, 347152]` and on `[0, 4]`, and `s` 0 on equal values, run in this call. `selftest`: 19 cases, 0 failing. The figures above are the probe's outputs in `.scratch/showcase/q13-probe/out*.txt`, read in this call. `python3 .claude/hooks/guard.py paths showcase-writer` on the paths of step 5d: 0 outside.

## 2026-12-17 · The comparison of the two cluster runners has no step that runs it (Q11 of the showcase)

*Decided by the consultant, at the same call. Binding text: `docs/showcase/plan.md` steps 5c, 5d (its item *Clusters in one runner*) and 6; `tools/showcase.py` `run` (`side` `both`) and its docstring; `tools/README.md`, its row.*

**Question.** The count of step 5c item (ii) compares the outputs of `clusters-cm6` and `clusters-ferrum`. `tools/showcase.py run` gives a runner only its own side, and nothing runs `clusters_compare.py` on a data run's outputs. The notes are fetched from the network in a fresh tag tree.

**Decision** [high].
1. **One runner, `clusters`, side `both`, runs the two sides and the comparison.** It writes the notes once. The two sides run as separate runners because time is measured that way, and this measure times nothing. A third value of `side`, for a runner that times nothing, is the one change the tool needs. Its outputs are then committed with the data run, where a key binds them. Step 5d makes it, since it already writes `runners.json` and `method.md`.
2. **Step 5c's own pilot goes.** Step 5d changes both its memory runners (Q13) and its cluster runners, so 5d's pilot covers them. A pilot of runners about to change would cost a run and prove nothing that lasts.
3. **Step 6 first runs the notes reader in the tag's tree.** It fetches only what is missing, so the two-hour run needs no network. A fetch that failed halfway would lose every runner timed before it.

**Lost.**
- *A derived step in `run` that reads two runners' outputs.* It is more general, but no other measure needs it now. A `both` runner covers any comparison that times nothing.
- *The comparison in the page's build.* The build would then need the notes, and through them the network. The page builds from committed data only.
- *The orchestrator runs the comparison by hand after step 6.* That is a step a tool does exactly, and it would hold an output outside `run`'s stamp.

**Confidence.** High.

**Reopens it.** A measure that must compare runners that are timed.

**Measured by.** E215.

**Checked against.** `tools/showcase.py` `cmd_run` (the side check, the deletion of outputs, `_order`): `_order` on four runners, one of them `both`, gives `['a','b','c','d']` and `['b','c','a','d']` for rounds 0 and 1, run in this call. `docs/showcase/corpus/measure.py` `fetch_source` fetches only a source whose commit is missing. The tag tree's `.scratch/showcase/corpus/` holds only `ucd` today (`ls`, this call). `cm6/clusters_compare.py` takes `--notes` (its docstring).

## 2026-12-17 · On the corpus, cm6 and Ferrum stop at the same places (Q12 of the showcase)

*Decided by the consultant, at the same call. Binding text: `docs/showcase/plan.md` step 8a and the standing rule "The corpus for a crate that lays out text"; `docs/showcase/README.md`, "More than speed".*

**Question.** The smoke of step 5c found no position, among 29,610,732 in 6,896 notes, where the two functions stop differently. The brief asks for "correct results on real text". What does the page say?

**Decision** [high on 1 and 2; medium-high on 3].
1. **The page shows the count as it is, and says what it means.** On these notes cm6 and Ferrum stop at the same places. The page names the scripts the notes hold (mostly Latin and Han) and those they lack, and claims no gain on real text. A zero is a result: the improvement costs nothing on the text most notes are in. Hiding it, or replacing it with a sample chosen to differ, would mislead the reader.
2. **The gain is shown in the fixtures' cases, labeled constructed, with the script of each.** The brief's bullet is reworded to keep real text and constructed cases apart.
3. **A later corpus seeks the people for whom it differs.** The probe of step 5c shows cm6 stopping inside the Devanagari conjunct `क्षि`. That conjuncts are common in Hindi writing is a deduction, not measured. Notes in Indic scripts are sought among the prose sources of the version that shows `ferrum-view`. That version is when cursor motion, where a person meets a cluster, first reaches the page. Doing it now would add a source search and a licence review to a version whose figures do not move the cursor.

**Lost.** *Add Indic notes now.* That delays version one for a measure no figure in it yet uses. *Drop the corpus count.* That loses the evidence that the improvement changes nothing on most text.

**Confidence.** High that the zero is shown as it is. Medium-high on the timing of item 3.

**Reopens it.** The maintainer's judgment at step 12, or a reviewer finding that the page implies a gain on real text.

**Measured by.** E216.

**Checked against.** `docs/showcase/bench/ferrum-state/method.md` "Clusters on real notes" at 3f74453 (its smoke and its probe output). The plan step this changes is 8a. It runs through `tools/showcase.py check`, which binds the count to step 6's `clusters/<round>/out/clusters/compare.json`.

## 2026-12-17 · The showcase's `method.md` "Memory" after step 5d: the probe `state` and the 2,064 bytes

*Decided by the consultant, at the call `question ferrum-state` for the showcase's step 7. Binding text: `docs/showcase/plan.md` step 8b.*

**Question.** Ferrum's `--probe state` output in `method.md` "Memory" dates from step 5c. It was not re-run after step 5d changed the memory measure to what dropping frees. Is that a defect of the file, and who re-runs it?

**What I ran.** `memory --probe state` at the committed runner (built from `docs/showcase/bench/ferrum-state/rust/` at 093aa15), with glibc's per-thread cache off, on the four documents. Requested bytes and blocks equal the file's on all eight lines, held bytes are within 32 (5,424 against 5,392 on `typical-latin`'s state), and the count equals `mallinfo2`'s growth on every line.

**Decision** [high].
1. **No defect in the probe's facts.** It claims that the runner's count equals the allocator's own report. That holds for any difference of the same count, whichever two points the figure reads. Its output is what the committed probe gives, so nobody needs to re-run it.
2. **Two sentences are stale, and the showcase-writer fixes them at step 8b.** The probe does not say that it counts growth, so a reader sees its state figure about 2,064 bytes below the data's with no reason given beside it. The Ferrum paragraph also calls those bytes "a deduction, not traced", and Q236's decision has now traced them (`docs/decisions/ferrum-state.md`, "2026-12-17 · Q236"). Step 8b already runs before the review, and `method.md` is that writer's product.

**Lost.** *A re-run turned into data now:* it would repeat what the re-run above already shows. *Editing it myself:* `method.md` is a work product, so its producer applies the decision.

**Reopens it.** A re-run whose counts differ from `mallinfo2` with the cache off.

**Checked against.** `docs/showcase/bench/ferrum-state/rust/src/bin/memory.rs` `probe` (the section `state` measures `b`, `h`, `t` as growth) and `construct` (the data's drop). The probe's eight lines, run in this call. `python3 .claude/hooks/guard.py paths showcase-writer docs/showcase/bench/ferrum-state/method.md`: 0 outside.

## 2026-12-17 · The figures of the showcase's front that lie outside one run's directory (Q14 of the showcase)

*Decided by the consultant, at the call `question showcase` before step 8b. Binding text: `docs/showcase/plan.md`, the standing rule "The data a page binds" and step 8b.*

**Question.** Step 8a's front is to show, beside each size, its range with one source left out, the count of the corpus's sources, and the fixtures' counts of `correctness.json`. Those numbers live in `docs/showcase/corpus/documents.json`, `docs/showcase/corpus/distribution.json` and `docs/showcase/bench/ferrum-state/correctness.json`, outside `docs/showcase/data/ferrum-state/0.2.0`, the one directory `check` was run with, and `check` fails a key outside its `--data`. How does the page bind them?

**Decision** [high]. The page's data root is `docs/showcase`: `check` runs with `--data docs/showcase`, and every key names its file from there (`data/ferrum-state/0.2.0/…`, `corpus/…`, `bench/ferrum-state/correctness.json`). Data outside a run must be the data the runs beside it read: `git diff --stat <runners> HEAD` on the corpus and the crate's `correctness.json`, from each bound stamp's `runners` commit, prints nothing at each check that counts; a version that changes that data runs again every crate whose figures stand beside it. Step 8b moves the keys and adds the three figures to the front.

**Why.**
1. *The numbers are data the page owes the reader.* E199 was measured so that the page could show how much a size moves when one source is left out (the decision "The corpus and `method.md` at the showcase's checkpoint", item 3), and a count of fixtures is what lets a reader weigh the cases shown. If they are written in words, the reader loses them. If they are written as literals, the rule "Every number bound" loses its point.
2. *They are already committed data, written by their own tools.* `measure.py` writes the corpus's files and `correctness.py` writes `correctness.json`. `check` already requires a bound file to be committed exactly as it is (UNCOMMITTED). A copy under the run's directory would be a second home for the same numbers, and it would not be the file its producer writes.
3. *One run's directory was never going to be enough.* Step 8b's crate selector lays the data out per crate under `docs/showcase/data/<crate>/`, so a page that shows two crates binds two runs, and no single run directory holds both. Only a common root does.
4. *Widening the root weakens no check (run, in this call).* `check` on the page as step 8a built it, with `--data docs/showcase/data/ferrum-state/0.2.0`, gave 0 failures: 629 bound from 19 files, stamps 1. I then ran it on a copy whose 629 keys gained the prefix `data/ferrum-state/0.2.0/`, with `--data docs/showcase`, and got the same result: 0 failures, 629 bound from 19 files, stamps 1. So the question's deduction does not hold: the STAMP rule takes the nearest `stamp.json` on the way up, and nothing between the run's directory and `docs/showcase` holds one. I added to that copy the two ends of the typical Latin document's range, `totals.sources`, `counts.fixtures` and `counts.by_replay.part`. They printed 1,828, 2,260, 18, 133 and 65, and the result was 0 failures, 634 bound from 22 files, stamps 1: the corpus and `correctness.json` carry no stamp, as `check`'s help says of the corpus. The other stamps under the root (`data/ferrum-state/pilot/`, `check-cases/data/run/`) are reached only if the page binds a file of theirs, and STAMP then fails on each of their leaves. That keeps a figure from a pilot from slipping onto the page.
5. *What the wider root opens, and its guard.* A run is tied to its code by `stamp.json`. The corpus and `correctness.json` have no such tie, and they can change after the run that read them. The corpus is meant to change: it gains prose sources before `ferrum-view`'s version (the standing rule "The corpus for a crate that lays out text"). If it changed, a range would describe documents other than the ones timed, and nothing would show it. The `git diff --stat` from the stamp's `runners` commit is the guard, and it costs one command. For this version it prints nothing: I ran `git diff --stat 44dbe6b HEAD -- docs/showcase/corpus docs/showcase/bench/ferrum-state/correctness.json docs/showcase/bench/ferrum-state/correctness.py` in this call, and it printed nothing.

**Lost.** *Copying the files into the run's directory, or having a runner emit them:* the same numbers would have two homes, and the copy would not be what the producer writes. *`check` with several `--data`:* a change to the tool that gives nothing the common root does not, since every file is under `docs/showcase`. *Leaving the figures off the front:* the reader loses what E199 was measured to show. *Making the guard part of `check`:* when two crates' stamps name different `runners` commits, the tool would have to choose which one each corpus figure belongs to, and the command does the same job today. If a version ever passes the check with a stale corpus, the guard moves into the tool.

**Confidence.** High. Both runs above show that the root changes nothing `check` already verified. The guard is deduced from how the corpus is planned to change; no change has tested it yet.

**Reopens it.** A page that binds data under `docs/showcase` outside the three kinds named, or a version whose corpus changes after its runs.

**Checked against.** `tools/showcase.py` `resolve` (the "outside --data" test, against the root) and `check`'s stamp loop (it walks up from each bound file to the nearest `stamp.json`, stopping at `--data`), read before writing the rule. The runs: `check` on `docs/showcase/site/index.html` at 83446ad with the old `--data`, then on the prefixed copy and on the copy with the five added bindings, with `--data docs/showcase`. `find docs/showcase -name stamp.json` gave three stamps, `data/ferrum-state/0.2.0`, `data/ferrum-state/pilot` and `check-cases/data/run`. The `git diff --stat` above, from the `runners` commit of `data/ferrum-state/0.2.0/stamp.json` (44dbe6b), printed nothing. The keys of step 8b come from `documents.json` (`documents[].target_range_one_source_left_out.lowest|highest.value|source_left_out`), `distribution.json` (`totals.sources`, 18) and `correctness.json` (`counts`: `fixtures` 133, `by_replay`, `by_op`), as read in this call.

## 2026-12-17 · What a G8 entry's n counts, for the labels of "all measurements" (Q15 of the showcase)

*Decided by the consultant, at the call `question showcase` beside step 9. Binding text: `docs/showcase/plan.md`, the standing rule "Extremes are labeled by data" and step 10.*

**Question.** The standing rule labels a G8 entry "extreme" or "within real notes" by "the dimension its `n` counts", then maps each base constant to a dimension (`S` to the characters of one line). In `g8.rs` at `ferrum-state-v0.2.0`, most `S` entries build from `n` something other than a line: the sections of a change, the ranges of a set, a position of 5n. Which reading rules: the base, or what the input counts?

**Decision** [high]. What the input counts rules. The base constant only sets the sizes, and the list of bases in the rule was a shorthand that assumed each base named one dimension; it is removed. Each label is set against the corpus's largest value in the entry's own dimension: `char.find_cluster_break.back_regional`, whose `n` counts a run of regional indicators, is set against `overall.ri_run_max_cp` (0), not against the largest cluster (8). An entry with neither label says in words which of three reasons applies: its input counts what the corpus does not measure, its `n` only sets a number it passes (a position, or a document's length with no document built), or its input does not depend on `n`. The page at 75f56d1 already follows the first part (`build.py` `g8_dimensions`); step 10 changes the regional run and the three reasons.

**Why.**
1. *What a label is for.* "Within real notes" tells the reader that notes people wrote reach that size, and "extreme" that none does. Both claims are about the input. Set a count of ranges against the characters of a line, and `range_set.update` at 10,000 would read "within real notes" because a line of 11,110 characters exists (`overall.line_chars_max.max`). No note of the corpus has 10,000 ranges of a set: the corpus does not count them. The label would claim a measurement that was never taken.
2. *The rule already said so twice.* It defines an extreme by "the dimension its `n` counts", and it names "the ranges of a set" as a dimension with neither label. The base list is the one part that disagrees, so the list was the error.
3. *A number is not a size.* An entry such as `range.from` or `change_set.empty` gets `n` only as a position or a length (5n, 10n), and builds no structure of that size. The corpus does measure a document's bytes, but labeling these entries against it would tell the reader that the operation ran on a document as large as that, and it did not. So they carry neither label, and the reason in words says why, instead of the page's "not a dimension the corpus measures", which is not quite true of them.
4. *The regional run.* Its label stays "extreme" at every size under either comparison, since `n` (100 and up) is above both 8 and 0. But the page names the comparison beside the label, and comparing against the cluster's 8 states a comparison that does not apply to this input. The corpus measures the run on its own (`ri_run_max_cp`, 0: no note holds a regional indicator), so the label is set against that.

**Lost.** *The base reading:* 71 `S` entries would carry labels about a dimension their input does not have (item 1). *One reason in words for every entry with neither label:* cheaper by a few lines of `build.py`, but it says something untrue of entries whose `n` is a position (item 3). *Hard-coding the label of each entry by name:* the classes must be read from the input, so that a later version's `g8.rs` is labeled by the same rule without a hand-kept list.

**Confidence.** High. The rule's purpose settles it, and so does its own second sentence. The classification of the inputs comes from the run below.

**Reopens it.** A later corpus that measures one of the dimensions now unlabeled (the ranges of a set, the cursors of a selection), which would then carry labels; or a G8 entry whose input builds two dimensions from `n`.

**Checked against.** `crates/ferrum-state/benches/g8.rs` at the tag (`git show ferrum-state-v0.2.0:crates/ferrum-state/benches/g8.rs`). I read the input functions: `lines`, `doc`, `state`, `state_with`, `tr_read`, `tr_fresh`, `tr_spec`, `filtered`, `categorize`, `mid_iter` and `doc_mid` all build a document of `n` lines. `sections`, `rset`, `map_mode` and `filter` build `n` sections or ranges. `chars` builds one line of `n` characters. Then I ran a classification of `fn entries` by base and by the input functions each body calls with `n`. Every `L` entry that takes `n` calls one of the line builders. The five `S` entries that call `chars(n)` are the ones the question lists. A set of `S` entries pass only `5 * n` or `10 * n` as a position or a length (among them `change_spec`, `change_set.empty`, `range.from`, `range_set_builder`). `back_regional` builds `n` alternating regional indicators. `docs/showcase/page/build.py` `g8_dimensions`, `DIMS` and `g8_rule` at 75f56d1 show the page's reading, with `cluster` set against `overall.cluster_max_cp`. `docs/showcase/corpus/distribution.json` `overall`: `lines.max` 42,354, `line_chars_max.max` 11,110, `cluster_max_cp.max` 8, `ri_run_max_cp.max` 0, as read in this call. `python3 .claude/hooks/guard.py paths showcase-writer docs/showcase/page/build.py docs/showcase/site/index.html`: 0 outside.

## 2026-12-17 · The corpus's line lengths and the work beside typing that never met a keystroke (Q16 and Q17 of the showcase)

*Decided by the consultant, at the call `question showcase` before step 11, on Q16 and Q17 raised by step 10's writer run from the review's R12 and R3 (`docs/showcase/reviews/ferrum-state-0.2.0.md`). Binding text: `docs/showcase/plan.md` step 8a (the conditions in words) and step 10 (the run that applies both); `docs/showcase/README.md` "More than speed", parallel work. It narrows item 3 of "2026-12-16 · Memory, cold start and parallel work in the showcase".*

**Q16. Question.** The page says the corpus's notes have "lines shorter than a prose writer's"; nothing in the repository measures a prose writer's lines.

**Decision** [high]. The comparison leaves the page. The page states what the corpus measures of its lines (the weighted `overall.line_chars_p50` and `overall.line_chars_p90` of `corpus/distribution.json`, bound) and that prose notes, which write a paragraph as one long line, join the corpus before the version that shows `ferrum-view`, where a figure grows with a line's length. The words were mine (step 8a, from the checkpoint entry "2026-12-17 · The corpus and `method.md` at the showcase's checkpoint", which read only the corpus's one essay source, `stefanlesser/nature-of-order`, p50 518, against the rest): a claim with one source of evidence and no binding, which the README's "Honesty" item 1 forbids. The defect is the plan's, fixed there.

**Lost.** *Keep it, citing the one essay source:* one author is not "a prose writer". *Add prose sources now:* a corpus run, a new pick of documents and a new data run for a condition no front figure of `ferrum-state` depends on (the checkpoint entry's reason holds).

**Q17. Question.** At the measured pace (238.66 ms) no keystroke met the search on the large notes (0 of 1,242 and 0 of 1,088 slices ended for a keystroke, both rounds; slowest search on cm6's thread 2.63 ms Latin, 969 µs Han, `summary.json`). The README said the measure is "the keystrokes' times during that work". Does the scenario need another runner input, or does the page change?

**Decision** [medium-high]. No runner changes, before the preview or for the next version; the page changes, and the README's sentence with it.
1. *The data answered the question the scenario asked.* On the sizes people edit, the search lasts about a hundredth of the interval between an average typist's keystrokes, and under 3 ms against the fast typists' ~120 ms average that `method.md` "Parallel work" cites. No pace a person types makes a keystroke meet it (a deduction from those figures, not a run). Choosing a pace, a document or a heavier search so that they meet would build the scenario to show a gain: what "Extremes are labeled by data" exists to prevent.
2. *What sharing a state gives on these notes is the typing thread's cost.* Per search or change, the thread that handles typing spends: Ferrum 1.58 µs handing the state over (`handoffs`); cm6 on its one thread, the search itself, 317 µs (Latin) and 115 µs (Han) (`searches`); cm6's worker, 306 µs and 73 µs copying the text (`copies`); cm6's changes worker, about 13 µs sending the changes (`sends`), after one copy of the note and with a second copy of the text held. Those are the section's verdicts. In a real editor that thread also lays out and draws, so its time matters even when no keystroke waits; the page may set it against the frame of `docs/foundation/ferrum-foundation.md` §1 as other scenarios set theirs against the targets.
3. *The keystrokes' times stay, in the table, as data, with no ratio stated as the work's effect* where no keystroke met it: those ratios (3.1×, 3.4× on one thread) are typing's own cost, already the "Typing a block of text" verdict; stated again here they count one gain twice.
4. *The extreme follows the same rule.* On `g8-100n` the worker's copy (155.6 ms median) is a real cost of the typing thread, and the keystrokes' medians there (9.7 and 14.0 ms in the two rounds) show it; the page says what the data shows and gives the ratios roughly (R9).

**Lost.** *A pace drawn from the study's spread, or a fast typist's:* still tens of milliseconds against a search of under 3 ms on the corpus notes; a run of over two hours for no different figure. *A heavier work (an index of every word):* a work chosen because it lasts long enough. *Keep the keystroke verdicts with the note beside them:* the verdict line is what a reader takes from a section, and it would credit D6 with typing's speed.

**Confidence.** High on Q16. Medium-high on Q17: the costs are measured; that no human pace meets the search is deduced from the study's figures, not run. **Reopens it.** A later crate whose work beside typing lasts tens of milliseconds on a corpus note (`ferrum-language`'s parse): the keystrokes' times during the work become the measure again there.

**Checked against.** `docs/showcase/data/ferrum-state/0.2.0/summary.json`, read by a `python3` in this call: `parallel-*` `steady.median_ns`, `searches.time.median_ns`/`max_ns`, `handoffs`, `copies`, `sends`, `slices.ended_for_keystroke` on `large-latin`, `large-han`, `g8-100n`, and `typing-*` `steady.median_ns`. `docs/showcase/page/build.py` `parallel`, `par_table`, `parallel_extreme` and `docs/showcase/page/prose.py` `cond-corpus`, `parallel`, for the keys step 10's run binds. `docs/showcase/bench/ferrum-state/method.md` "Parallel work" (the pace, the study's fast typists).

## 2026-12-17 · What follows the showcase's step 10 stop-loss (M102)

*Decided by the consultant, at the call `method` on M102. Binding text: `docs/showcase/plan.md` step 10; `tools/ledger.py` `REPORT_LINE` and `docs/workflow/README.md` §5 "Stop-loss" (the report line of a run whose output is findings).*

**Question.** Step 10's re-read (run R10) stopped at its report line with nothing written. By its account (`.scratch/showcase/step10-reread-account.md`), five findings stand or turned into others: R3 on the extreme section, R4 in part, R5 on memory, R7 on the remainder after `state.imp.028`, and a new one on the label of `char.code_point_size`. R1 and R13 were not read on the screenshots. The plan made a third round a stop-loss and said nothing of what follows.

**Decision** [high on 1 to 4, medium-high on 5].
1. *The standing findings are fixed before the preview, in S10b's writer run.* That run already changes the same files (`docs/showcase/page/`, `site/index.html`), and the R3 part is Q17's extreme. One run reads `build.py` and `prose.py` once; two runs would each pay that reading. The estimate is 110,000: step 10's run fixed fourteen findings for 171,829, and this run has seven items.
2. *The account goes into the review file verbatim, written by the orchestrator, before the writer is spawned.* The review file is what step 11 reports from (E196). A fresh reviewer run would only rewrite text that already exists, at about 100,000 tokens. Copying it is determined by data. The heading says it is a stopped run's account as reported.
3. *R1 and R13 are read on S10b's screenshots, by the last reviewer run.* That run reads the claims the writer changed, against the key or line the writer's report names for each sentence, and the screenshots at both widths. Estimate 80,000.
4. *That reading ends the loop before the preview.* What it finds stays in the review file. Step 11's message lists it to the maintainer as standing, and the round step 12 opens fixes it. The preview is private and the maintainer judges it, so nothing reaches the public with a known overstatement. A fourth round now would cost about 200,000 for findings the step 12 round fixes anyway.
5. *At its report line, a run whose output is findings or verdicts writes and commits each one it has already confirmed.* This is the consultant's carve-out of M67, given to reviewers and verifiers.

**Why the cause is the report line, in part.** The message the watcher writes said, to every worker but the consultant: "start no new item and no new edit. Leave what you wrote as it is". For R10 that meant every finding it had confirmed stayed unwritten: 98,663 tokens of reading with no output. That part is traced, from the text of `REPORT_LINE`. Why R10 did not write each finding as it confirmed it, before its line, as its card and its definition ask, is not traced: I did not read its transcript. The fixes themselves turned R5 and R7 into new findings because the writer gave a reason (what sets a band) or a remainder (what is left after `state.imp.028`) from the general rule, not from the code or the decision's figures. Asking the writer to name, for each changed sentence, the key or code line it rests on puts that source in front of the writer while it writes, and gives the reviewer a list to check.

**The label.** I checked it: `git show ferrum-state-v0.2.0:crates/ferrum-state/benches/g8.rs`, lines 266 to 268, `let c = code_point_at(&chars(n), n / 2).unwrap(); r(move || code_point_size(bb(c)))`. The timed call takes one code point. Q15's rule reads what n counts from the input the entry builds, and the timed input here does not grow with n. A list of named exceptions, each with the `g8.rs` line it rests on and failing when that line changes, is not the hand-kept list Q15 rejected. The classification stays a tool's for every entry, and the exception is checked against the source.

**Lost.** *Fix the standing findings in a writer run of their own:* the page code would be read twice for the same files. *A fresh reviewer run to write R10's findings:* about 100,000 tokens to rewrite text that exists. *Leave R4, R5, R7 and the label for step 12:* the maintainer would judge a page with overstatements known before it was shown, which "Honesty" item 2 of `docs/showcase/README.md` exists to prevent. *Loop until clean:* step 9 and R10 show that a fix can turn one finding into another, so there is no bound.

**Reopens it.** A reviewer or verifier that, after the changed message, still reaches its line with confirmed findings unwritten. Or a third reading that finds more than two findings in the claims the writer changed: then the writer's list of sources did not do its job.

**Checked against.** `tools/ledger.py` `REPORT_LINE`, the text read in this call. `.claude/agents/showcase-reviewer.md` ("Write each finding to the review file when you confirm it"). `docs/showcase/cards/showcase-reviewer.md` section "Step 10, run R10". The ledger rows `9`, `10`, `10r` and the escape of 2026-12-17 (`docs/progress/ledger.jsonl`). `python3 .claude/hooks/guard.py paths showcase-writer docs/showcase/page/build.py docs/showcase/page/prose.py docs/showcase/site/index.html docs/showcase/questions.md`: 0 outside. `python3 .claude/hooks/guard.py paths showcase-reviewer docs/showcase/reviews/ferrum-state-0.2.0.md`: 0 outside.

## 2026-12-17 · Q18 · What the worker ways' outputs show about keystrokes that met the work on the constructed note

*Decided by the consultant, at the call `question showcase` before step 11, on Q18 raised by step 10's writer run S10b. Binding text: `docs/showcase/plan.md` step 10 (the Q17 item's reading of the worker ways), step 11 (the preview message) and the standing rule "Work beside typing counts the keystrokes that met it". It narrows item 4 of "2026-12-17 · The corpus's line lengths and the work beside typing that never met a keystroke".*

**Question.** On `g8-100n` the plan asked the page to show, on a worker way, "keystrokes that arrived during a copy or a send". The outputs of `parallel-cm6-worker` and `parallel-cm6-changes` hold no such count. The page now deduces from keystroke medians that keystrokes met the copy, and gives no keystroke ratio for the kept-current worker.

**Decision** [high on 1 and 2, medium-high on 3].
1. *The count was my wording and the defect is the plan's*, as with Q16. The plan named a figure the runners never recorded. Step 10's text now says what the outputs do show.
2. *The page changes, in step 12's round, not before the preview.*
   - *The kept-current worker.* The page says "the outputs do not show whether a keystroke arrived during a send". That understates the data. `parallel.mjs` `changed` posts a send right after a keystroke's new state. On `g8-100n` a keystroke's latency is at most 1.84 ms (round 1) and 1.77 ms (round 2), counting the first typing, and a send lasts at most 311,755 and 96,686 ns. Every send therefore ends within 2.2 ms of the keystroke it follows, and the next keystroke arrives 238.66 ms later. So no keystroke met a send in either round, and the page says that, with the bound figures `first.max_ns`, `steady.max_ns`, `sends.time.max_ns` and `pace_ns`. No ratio is given, as now, under Q17's rule.
   - *The copying worker.* The page's deduction stands, and the data I counted confirms it. The page adds the share of the run's time the typing thread spent copying, both rounds: `copies.count` × `copies.time.mean_ns` / `wall_ns`, 0.536 and 0.537. It is bound, and it is a cost of the thread as Q17 item 2 asks. It is not stated as a share of keystrokes. "The outputs do not count how many" stays until the next version's runners record the count.
   - *Why not before the preview.* The only defect is an understatement, and it is not in Ferrum's favor. A writer run now would edit the page while the R10c reviewer reads it at c1e2279, and M102 item 4 ends the rounds before the preview. Step 11's message lists both sentences as standing.
3. *The runners change for the next version.* Each parallel-work runner counts the keystrokes that arrived during its typing-thread work, and how long they waited, by one definition for every way. That turns the page's deduction into a measured count. It costs a few lines per runner, and it costs no extra data-run time, because the next version runs the scenario again. It is not done for this version: a new data run (about an hour for the parallel entries, both rounds) would only replace a deduction that the samples already confirm.

**The run behind items 2 and 3.** I ran `python3` in this call on the committed `g8-100n.txt` samples and outputs.
- *Copying worker.* 652 of 1,242 keystrokes waited over 1 ms in round 1, and 682 in round 2 (616 and 635 over 10 ms). The time-share expression gives 0.536 and 0.537.
- *Kept-current worker.* One keystroke per round waited over 1 ms: the first keystroke of the first typing, 1.84 and 1.77 ms. The largest latency plus the largest send is 2,155,292 and 1,869,602 ns, against a pace of 238,660,000.

The samples count waits rather than arrivals during a copy, and the collector run that a copy's garbage brings is part of the copy's cost. That difference is why the count belongs in the runner and not in a threshold over the samples.

**Lost.**
- *A writer run before the preview:* it collides with the reviewer's reading for an understatement that misleads no one toward a gain.
- *A threshold count over the `.txt` samples, bound on the page:* `check` binds JSON keys only, and a threshold is a choice the runner's own count avoids.
- *A new data run now:* about an hour of runs, and a new review, for a figure the samples already confirm.

**Confidence.** High that no keystroke met a send. This is a bound from the runner's code and the outputs. High that about half the copying worker's keystrokes waited, from the samples. Medium-high on deferring the count to the next version. **Reopens it.** The next version's smoke shows a count on the copying worker that disagrees with its samples' waits beyond a few keystrokes. Or the maintainer's judgment at step 12 asks for the count in this version.

**Checked against.** `docs/showcase/bench/ferrum-state/cm6/parallel.mjs` lines 60–200 (`handoff`, `send`, `between`, `changed`, the keystroke loop), read in this call. `docs/showcase/data/ferrum-state/0.2.0/parallel-cm6-{worker,changes}/{1,2}/out/*/g8-100n.{json,txt}`, read by the `python3` above. `docs/showcase/page/build.py` `parallel_extreme` (the sentences at c1e2279). `tools/showcase.py` `expr` (arithmetic of keys, for the share). `python3 .claude/hooks/guard.py paths showcase-writer docs/showcase/bench/ferrum-state/cm6/parallel.mjs docs/showcase/bench/ferrum-state/rust/src/bin/parallel.rs docs/showcase/page/build.py`: 0 outside.

## 2026-12-18 · M103 · The effort of a ledger row is read from the transcript
Decided by the consultant, in conversation with the maintainer.

**Question.** `ferrum-view`'s T0 row said `effort: high` for an orchestrator run at medium (`docs/decisions/ferrum-view.md` "T0 reopened"). The maintainer named this wrong record as the one real problem of that window. The medium effort was theirs, asked for the showcase.

**Decision.** `tools/ledger.py add step` refuses a `role=orchestrator` row whose `effort` differs from the effort of the last request in this session's transcript (`$CLAUDE_CODE_SESSION_ID`). `ledger.py usage` prints a worker's `effort` from its transcript, as one value or as the list of values when it changed. `.claude/skills/ferrum-run/SKILL.md` step 2 says where each value comes from. When no transcript is found (another machine), the row is taken as typed.

**Why.** The effort was the one field of a step row that came from nobody's data: `tokens` and `consumed` already come from `usage`. A value that is read cannot be mistyped, and the ledger's "Runs by role, model and effort" table is what a review uses to weigh effort against defects.

**Alternatives.** A hook that warns when the session's effort changes mid-stage. It loses: the change was the maintainer's choice, and a warning would treat a choice as an error. A reminder in the skill alone. It loses: a typed value was the cause, and a rule is kept by a check (M46).

**Confidence.** High. The field is written by Claude Code in every request record of the transcripts read (main session and subagents); it is undocumented, so a change of format would make `session_effort` return None and the row would fall back to typed.

**Reopens.** A transcript without the field, or a row whose effort the report shows wrong again.

**Binding text.** `tools/ledger.py` `efforts`, `session_effort`, `usage`, `add`; `.claude/skills/ferrum-run/SKILL.md` step 2.

**Checked against.** `python3 tools/ledger.py usage` on the plan call's transcript (agent-a472b4efa6d9acbef) printed `"effort": "high"`; on the orchestrator transcript 94c22d5e it printed `["high", "medium"]`. `add step … role=orchestrator effort=high` in this session, whose requests are at medium, exited 1 with "this session's requests are at medium", and the ledger was left byte-identical (cmp against a copy).

## 2026-12-18 · Proportion; the showcase paused
Decided by the consultant, in conversation with the maintainer; the pause and the ceiling's timing are the maintainer's.

**Question.** The maintainer saw the method turn a simple page into a hundred steps, and asked whether any simple piece of work would now cost the engineering of a whole crate.

**Decision.**
1. `docs/workflow/README.md` §5 "Proportion": a step's process is sized by what an error it lets through would cost unseen. The proof of parity keeps every check. Work outside it (the showcase, pages, documents for people) runs as one card, one run per part, the existing tool checks, one review and the maintainer, under a ceiling for the whole; the consultant is called only for what blocks it.
2. The showcase is paused by the maintainer at step 12 of its first version. Its progress file is one line. At reopening the consultant plans the next version anew under that rule, with a ceiling near 1,000,000 tokens, which the maintainer accepted for that moment.

**Why.** The showcase cost 5,125,477 tokens in 35 runs: 14 consultant calls (2,164,300, 42%), 18 questions, two stop-losses (M100, M102), and parts redone (2b, 3-c, 3-d, 10b). For comparison, `ferrum-state`'s whole specification cost about 7.4 million without the sample loop it no longer runs (`python3 tools/ledger.py report showcase`, `report ferrum-state`). The cause is mine. I gave a page whose errors a reader sees, and an edit undoes, the process built for parity, where a wrong decision passes conformance unseen. The maintainer's "without exaggeration or lies" asked for one cheap guarantee, which `tools/showcase.py check` gives: every digit comes from a run. It did not ask for three cm6 variants of parallel work, a memory method argued over three questions, or a call of mine between most steps. The method had no rule that scales its fixed cost per step (card, ledger row, expectation, consultant call) to the stakes, so any work outside parity would have inherited it.

**Alternatives.** A token ceiling alone: it caps the cost but keeps the shape that spends it, and the next piece of work outside parity would meet the same process. Dropping the review as well: a public page with a claim nobody but its writer read is the error the maintainer asked to avoid.

**Confidence.** High on the cause, from the ledger. Medium on the ceiling: the next version adds `ferrum-view`'s scenarios, and their size is not measured yet.

**Reopens.** The next version's plan cannot show `ferrum-view` honestly within the ceiling. Or work under the rule lets through an error a reader of the page does not see.

**Binding text.** `docs/workflow/README.md` §5 "Proportion"; the head of `docs/showcase/plan.md`; `docs/progress/showcase.md`.

**Checked against.** `python3 tools/ledger.py report showcase` (per step and per role, read in this call); `docs/showcase/plan.md` "First version" steps 1 to 12, read in this call.

## 2026-12-19 · The method review at S1 dispositions
Decided by the consultant, at the first S1 dispositions call of `ferrum-view`. This is the review due at the first step boundary after 1,000,000 worker tokens since the last one (M62, E134).

**Question.** Where did the tokens of the interval go, which step made the defects later steps found, and what should change?

**What was read.** `python3 tools/ledger.py report ferrum-view`: the step rows of T1 review, T1b, the seven S1 facts runs, the S1 merge and T2, with their notes, and the escapes and open expectations. The S1 facts card at 4f2edd5^ and at 4f2edd5. The figure paragraph of `docs/parity/ferrum-view/plan.md` "S1 facts: the groups". `docs/workflow/README.md` §5 "Budgets" and "Where". `.claude/hooks/guard.py`. `mirrors/claude-code-docs/en/hooks.md` "SubagentStart".

**Findings, classified.**
1. *The S1 figures left out what a run writes per row: a defect, mine (T1 review).*
   - The seven S1 facts runs cost 1,537,000 tokens against figures of 1,060,000. Against the plan's figures, the ratios are F7 0.89, F6 1.13, F5 1.17, F2 1.40, F4 1.40, F3 1.47, a median of 1.28. F1 took 3.03 in two runs. (The call's prompt gave F7 as 1.19. The plan's figure is 175,000 and the run took 154,893, so 0.89 is the ratio I used.)
   - The overrun follows the rows a run wrote, not what it read. A least-squares fit of the six whole runs gives about 900 tokens per written row and 3 per unit line above the figure, and with those terms every run falls within 0.90 to 1.17.
   - `docs/workflow/README.md` §5 "Budgets" already prices a run that writes a line per unit with a figure per line. I applied that to F6's and F7's units and not to the other groups' rows. F1, with 92 rows priced at 130,000, needed about 213,000 and reached its report line at 195,000.
   - Ledger escape of 2026-12-19, class `decision`, fix `cause`.
2. *A run's working file lost through a shared name: a defect, at the root of the environment.*
   - F1's account says its saved printer output was overwritten in a shared scratch place.
   - Four `spec-auditor`s ran at once in one tree. The environment text of every subagent names the one session scratchpad, and the card named no per-run path.
   - The showcase's step 2b lost a draft to the same root on 2026-12-17. Its fix reached only that card, so the cause was left in place and came back.
   - Ledger escape of 2026-12-19, class `card`, fix `cause`.
3. *References the checker cannot see, added by hand* (F2's ~22 `PluginValue` implementations, F5's reads through untyped variables): not a defect. The S1 card assigned exactly this to the readers, and `used_by.cjs`'s header lists it. T1b's escape for structural references is traced and fixed at its cause in the ledger, and its expectation E227 is checked at S6 (a).
4. *No refit inside the stage* (M62): kept. The S1 runs are finished; only figures not yet written change.

**Decision.**
1. Each subagent run gets a working directory no other run writes to. `.claude/hooks/scratch_dir.py`, a `SubagentStart` hook in `.claude/settings.json`, creates `.scratch/<agent type>/<agent id>/` and names it to the run in its context before its prompt. It does this only for an agent defined in `.claude/agents/` whose write rules allow that path, read through `guard.py`'s own functions. `docs/workflow/README.md` §5 "Where" states it. This is a hook, not a card line, because a card is written per step and the first fix in a card did not reach the next one (M46).
2. The S2 figures that the last dispositions call writes carry a term per line the run writes beside the reading term (`docs/parity/ferrum-view/plan.md`, row S1 dispositions).
3. T3's scope reads unit dispositions. This came from the dispositions and is recorded in `docs/decisions/ferrum-view.md` "S1 dispositions (1)"; its expectation, E231, is listed here because it changes a check.

**Alternatives.**
- A sentence in every worker definition: it binds at spawn too, but it is seven texts to keep equal, and none of them can name a per-run path, since a definition does not know its run's id.
- A guard that refuses writes outside the run's directory: it would break the cards that name `.scratch/` paths for a continuation to read, and it cannot see a shell redirect, which is how a printer's output is saved.
- Refitting the spec-auditor factor now: forbidden inside a stage (M62), and wrong in kind, since the missing term is per written line, not a larger reading factor.

**Confidence.** High on the hook's mechanism: tried live, with a `cm6-researcher` spawned from this call. It received `.scratch/cm6-researcher/<its id>/` before its prompt and wrote there. On the coding agents and readers, which is where the scratch-file losses occurred, the outcome is measured by E229. Medium-high on the per-row term: six runs, one role, one kind of output. The S2 pilot review measures it (E230).

**Reopens.** A run that loses a working file after the hook. S2 (a) runs whose ratio does not follow the lines they write.

**Expectations.** E229 (the hook), E230 (the per-line term), E231 (unit dispositions in T3's scope). E134: this interval review recorded changes with their measurements.

**Binding text.** `.claude/hooks/scratch_dir.py`; `.claude/settings.json` `hooks.SubagentStart`; `docs/workflow/README.md` §5 "Where" and the verified-facts list of §8; `docs/parity/ferrum-view/plan.md`, row S1 dispositions.

**Checked against.** `python3 tools/ledger.py report ferrum-view` and the step rows' notes in `docs/progress/ledger.jsonl` (the figures are each run's `estimate` in its note, and the plan's table at lines 70-76). The fit was computed in this call from those six (figure, tokens, rows, unit lines) tuples. `printf '{"agent_id":"trial1","agent_type":"<t>"}' | python3 .claude/hooks/scratch_dir.py` for `spec-auditor`, `cm6-researcher`, `implementer` and `translator`: context emitted and directory created. For `coherence-reviewer`, whose rules refuse `.scratch/`, `Explore` (no definition) and a type with `/`, nothing was emitted. The live spawn's report quotes the injected text.

## 2026-12-19 · The method review at the S2 pilot review; M105; browser chunks in specification.md §5 item 3
Decided by the consultant, at `ferrum-view`'s S2 pilot review, which holds the review due after 1,000,000 worker tokens (the pilot's runs: 2,150,605 since the review at S1 dispositions).

**Where the tokens went.** The seven pilot runs: (a) 1,093,033, (b) 1,056,572. The overruns are traced in "The S2 pilot review (4)" of `docs/decisions/ferrum-view.md`: decoration (a) built a page runner no card gave it (W88) and was continued; the (b) runs carried more than their per-behavior term. Four of seven runs reached automatic compaction near 256,000 to 266,000 tokens of context and finished with their checks passing.

**Which step made the defects.** Since the last review: five tool escapes (T2 and T4: the coverage merge, throw sites in the page, the build compare, `--chunk` reading other chunks, `--chunk` by id), one spec escape (Q36, heights (a) part 2), one decision escape (`view.cm6.187.d1`, mine at S1 dispositions). The tool escapes share one cause, which M105 names: trials compared against references that shared the tool's inputs or lacked the failing shape.

**Decision.**
1. *M105.* `docs/workflow/README.md` §5 "Tools before agents": a tool's trial compares it with a reference that shares none of its inputs or code paths, on data holding every shape its consumers give, and every reader of a file whose layout changes is found by search. The T5 trial (`docs/parity/ferrum-view/plan.md`) is written so: five fixtures run alone against the parallel merge.
2. *`docs/workflow/specification.md` §5 item 3.* A behavior that needs a DOM is recorded by the browser runner like any other; `golden_note` only for what no page run can produce. The grammar clause stays until a crate with a grammar plans its runner. The schema of §2 names the `corrected` field (Q36 of `ferrum-view`).
3. *No other change.* The compaction near 265,000 is recorded as a fact for budgets; it does not move the cut line.

**Why.** M105: a defect made on purpose shows a tool rejects bad output, not that its inputs are right (W89); four of the five escapes would have failed a trial with an independent reference or the missing shape. §5 item 3: the text contradicted what `ferrum-view`'s plan already does for most of the crate, and a later crate's plan would read the brief first.

**Alternatives.** *A tool that checks trials*: what makes a reference independent is judgment about the tool's code paths, not data. *Keep §5 item 3 and rely on the plan*: the brief would say the opposite of what runs.

**Confidence.** High on §5 item 3; medium-high on M105, whose effect E240 measures.

**Reopens.** A tool escape after this whose trial met the three conditions.

**Binding text.** `docs/workflow/README.md` §5 "Tools before agents"; `docs/workflow/specification.md` §2 (`raw/behaviors.jsonl`) and §5 item 3; `docs/workflow/questions.md` (M105 removed). Improvement rows `view.imp.017`, `.018` in `docs/parity/ferrum-view/raw/improvements.jsonl` (from the pilot's findings; the stale scroll target of `viewstate.ts:255`, `:258` is reproduced without a row: it shows only between an update and the measure that follows it, a deduction from the code not measured).

**Checked against.** `python3 tools/ledger.py report ferrum-view` (the escapes of 2026-12-19 and their causes); W88, W89 in `docs/workflow/learnings.md`; `tools/cm6/browser.ts` and `tools/spec_check.py` as read for T5's trial.

## 2026-12-20 · M107 · No run stops for its size; a worker's line checks that it progresses
Decided by the consultant, at the interval review of `ferrum-view`'s S2 (kind `method`), from the maintainer's objection of 2026-12-19 (their words in W90 of `docs/workflow/learnings.md`). This reopens part of M62.

**Question.** The report line (1.5 times a run's estimate) told every run, worker or consultant call, to start nothing new and report. Nobody judged there whether the run should finish, and the work it had not reached went to a fresh run. The maintainer: a consultant cannot know in advance what a decision needs to read and try, and it is the one that decides what to do with a stop-loss; the stop-loss is for a loop that does not converge, "não é sobre deixar trabalho inacabado"; and they thought the orchestrator already judged when to end a run.

**Which premise changed.** M62 kept a line at 1.5 to get the run's own account cheaply, and a ceiling at 2 because nothing else would bound "a run whose report never comes". It said itself that a run past 1.5 times its estimate "says the price was wrong. It does not say the work is failing". What it did not have was the record of what the line then did. From 2026-12-12 to 2026-12-20, sixteen runs stopped at it with work left: four consultant calls, two implementers, seven showcase runs and three `spec-auditor`s (`docs/progress/ledger.jsonl`, the `note` of each). By its note, none of them was looping. Each had a price that was wrong: a base nobody counted, probes on three platforms, a runner no card gave. The nine runs that continued one cost 1,375,546 tokens, and each began by reading again what its stopped run had read. `extension (a)`'s continuation, for one, re-read 116 behaviors. In the same period the ceiling fired twice, on a run that had read everything and written nothing (I6) and on a priced verifier (C2). Neither was a loop. So the line bought an account and paid a whole second base for it, and the case it was kept for, the loop, never came through it. The loops W33 was about are caught by the third failure and the third round, which do not depend on size.

**Decision.**
1. *A consultant call has no line and is not watched.* What it must read is not known before it reads. It commits each decision before it takes up the next ("Record as you decide", M67), so a stop loses nothing and only moves the remaining decisions into a fresh call that loads the same context again. Its size is its ledger row, read at the reviews of the method.
2. *A worker has one line, at 2 times its estimate, and the line is a check, not a stop.* The watcher (`ledger.py watch --estimate <e> --stop <2 e>`) wakes the orchestrator. The orchestrator reads the run's requests since its spawn or its last line (`ledger.py usage --timeline`), and nothing of its sources. *Progressing* means it wrote output for an item of its card that it had not written before. Then the watcher is started again one estimate further, and the run goes on. *Looping* means it wrote no such output and ran the same check or probe again on unchanged input with the same result. Then it is stopped, the stop-loss goes to me, and I read what it left.
3. *Removed:* the report line, its message (`tools/ledger.py` `REPORT_LINE`), its hook `.claude/hooks/stop_line.py` and the hook's entry in `.claude/settings.json`. `watch` refuses `--report` and says why, so that an orchestrator holding the old skill text learns at its next spawn (M46). The hook file stays inert, as a file that prints nothing, until no session started before this decision runs. A running session keeps the hooks it loaded, and without the file each of its tool calls failed (this call's own next command failed so). It is removed at the end-of-stage review (E241).
4. *Kept:* the third failure and the third round (W33); `**Continues:**` and its checks (M81, M82), for a run stopped as looping or cut by the usage limit when `SendMessage` cannot resume it; M95's merge of a continuation that commits everything; committing what holds before any fresh run.

**Why the orchestrator judges, where M62 refused it.** M62 lost "letting the orchestrator judge whether a run is near its end". That judgment was about the future, and the worker's account replaced it. The judgment here is about the past stretch of a run: did it write anything new. The timeline shows that as data, by request, what each call touched and the context it sent. The orchestrator reads such data at every merge. A doubtful case costs one more estimate of tokens before the next line. A loop does not hide over two lines, since it writes nothing new in either.

**Alternatives.**
- *Keep the line for workers and drop it for the consultant.* The data that condemns it for the consultant condemns it for workers too: every worker stop was a price, and its continuation re-read the base.
- *Drop every line.* Then nothing wakes anyone for a run that loops inside itself, such as an implementer that fails, edits and fails again. The other triggers count runs, not requests within one. The 2x line is that bound, and it now costs one reading of a timeline, not a run.
- *A tool that decides progressing or looping.* Spec-auditors write through scripts and heredocs, so the paths a call touches do not show which card item it advanced. A rule over the timeline would misread them. The orchestrator reads the stretch instead. If its readings turn out to be mechanical, the next review makes them a tool.
- *Raise the line to 3 and keep the stop.* That moves the price without changing what a stop is for.

**What it costs.** Runs priced wrong now finish at their real size. That moves no figure inside the stage (M62's refit stays at the stage's end), and a run that compacts goes on past its compaction. W92 records what compaction did to one run. Workers that ran before this change and were told to stop are not reopened.

**Confidence.** High on the consultant part, which rests on M67's record-as-you-decide, already in force. Medium-high on the worker part. Each stop of the period was a price, but sixteen is few, and the progressing/looping reading has not been tried on a looping run because none has occurred. E241 measures it.

**Reopens.** A run let go on at its line whose next stretch writes nothing new. A looping run that no line caught before the third round. A consultant call that ends with decisions unrecorded.

**Binding text.** `docs/workflow/README.md` §5 "Budgets" (the watcher's line) and "Stop-loss"; `tools/ledger.py` `watch` and its usage text; `.claude/settings.json` (`PostToolUse` removed); `.claude/hooks/stop_line.py` (inert); `tools/README.md`, the row of `tools/ledger.py`; `.claude/skills/ferrum-run/SKILL.md` item 7 and `notes.md`; `.claude/agents/consultant.md` "Record as you decide"; `docs/workflow/questions.md` (M107 removed). Ledger: E241; E218 revised.

**Checked against.** The step rows of `docs/progress/ledger.jsonl` dated from 2026-12-09, each `note` that names a report line, read in this call (the sixteen stops and their causes), and the nine rows with `continues=` and their tokens summed (1,375,546). `tools/ledger.py` `watch` before and after the edit. After it, on `extension (a)`'s transcript (agent-ab5953132e156b1d7): `--report` exits 1 with its message; `--stop 200000` prints the line and exits 0; `--stop 600000` is still watching after 5 s. `.claude/settings.json` parsed after the edit. `mirrors/claude-code-docs/en/hooks.md` "PreCompact" and "PostCompact" (for W92). The current session's own `PostToolUse` call, which failed on the removed file before the inert file was written.

## 2026-12-20 · M108 · A (b) run writes its questions to its chunk's questions file, and corrects a text its fixtures show incomplete
Decided by the consultant, at the interval review of `ferrum-view`'s S2 (kind `method`).

**Question.** The (b) section of the S2 card names no questions file, so three of four (b) runs wrote their questions in their reports and the orchestrator copied them field by field (W91). One of them, view-q6, was a row whose text the fixtures showed incomplete, a case Q36 did not cover.

**Decision.**
1. A (b) run appends the questions it finds to `raw/<chunk>-questions.jsonl`, in the shape the (a) run uses, with ids after the (a) run's.
2. A (b) run corrects a row's `text` when its fixtures disprove it, as Q36 already says, and also when they show it leaves out a case of the input class the row states. The correction is the same `corrected` entry (`was`, `fixtures`, `why`). S4's matcher already reads every corrected row.
3. A `golden_note` that stands only because the page lacks an op is not final. When the op is written, the (b) run of the first chunk whose card it is written for also gives those behaviors their fixtures, in a generator of their own chunk. The case now is `view.EditorView.measure.B18`'s wheel and touch arms, which `input` part 1 will reach.

**Why.** (1) The worker that ran cm6 holds the facts of its question, and a copy is a second writing where the wording drifts, the kind of friction evolution §3 calls "a reader recovering what a writer knew". (2) An incomplete text is a false statement of what cm6 does for the inputs it names. Left as a question, it waits for a call while the row stays wrong, and nothing mechanical shows it. The (b) run has the fixtures that show the missing case, so the fix is the same act Q36 gave it, with the same trace for S4. A candidate improvement or a design matter (view-q5) is still a question, since it is no text of cm6's behavior. (3) A behavior without fixtures has no replay and no fresh cases at G5. If the arm stays golden-noted because a tool lacked an op, it passes every later check silently.

**Alternatives.** *The orchestrator keeps copying*: it costs a writing per question and loses the worker's own words. *Incomplete texts stay questions*: each costs a consultant call for what the fixtures already settle, and the row stays wrong meanwhile. *A separate run of `view` after the op*: it pays a base of about 100,000 to read `view`'s `interp.ts` again, where `input` part 1's run already reads the op.

**Confidence.** High.

**Reopens.** A (b) run that corrects a text into a claim its fixtures do not show (S4's matcher reads each). A `golden_note` that names a missing op still standing at S3.

**Binding text.** `docs/parity/ferrum-view/plan.md` "S2: the chunks", the paragraph on what each run writes; the orchestrator carries it into the card's "S2 (b)" header (write paths, the correction rule) and into `input` part 1's (b) section. `docs/workflow/questions.md` (M108 removed). Ledger: E242.

**Checked against.** `python3 .claude/hooks/guard.py paths spec-auditor docs/parity/ferrum-view/raw/motion-questions.jsonl docs/parity/ferrum-view/raw/motion-behaviors.jsonl` and `… docs/parity/ferrum-view/oracle/cm6/view/gen-wheel.ts docs/parity/ferrum-view/fixtures/view.jsonl docs/parity/ferrum-view/raw/view-behaviors.jsonl docs/parity/ferrum-view/raw/view-positions.jsonl`: 0 outside each. `tools/spec_check.py` reads `order.json`'s generators per chunk in order (`:312`, `:388`), so a second generator of `view` is run after `gen.ts`. No tool reads `raw/<chunk>-questions.jsonl` (`grep` of `tools/`). `docs/parity/ferrum-view/raw/layer-questions.jsonl` read for its shape. The card's "S2 (b)" write list as it stands (`docs/parity/ferrum-view/cards/spec-auditor.md:124-128`).

## 2026-12-20 · The interval review of the method is printed by the ledger when it is due
Decided by the consultant, at the interval review of `ferrum-view`'s S2 (kind `method`).

**Question.** M62's interval review was due at the step boundary after the merge of `S2, extension (a)`. It was called at 3,180,426 tokens of worker runs since the S2 pilot review, four (a) and (b) runs later. Meanwhile M107 and M108 waited, and three (b) runs' questions were copied by hand. Escape of 2026-12-20, class `orchestrator`.

**Decision.** The trigger is a sum over the ledger, so a tool computes it. `tools/ledger.py add step` prints `METHOD REVIEW DUE` after any step row once the tokens of worker runs (every role but consultant and orchestrator) since the last step row marked `review=method` reach 1,000,000. `report --brief` prints the same line. `review=method` is accepted only on a consultant row, and the orchestrator gives it to each consultant call that held a review of the method (a stage's plan, a pilot review, the interval review, part (a) of a stage's end). The two last such rows in the ledger, `ferrum-state`'s "end-of-stage review (a)" and `ferrum-view`'s "S2 pilot review", were given the field so that the count starts from them. Those are the only edits of earlier rows, and they add a field and change no value.

**Why.** The orchestrator held the rule as skill text and had to add rows by hand at each boundary. It is the case M46 names: a rule that must bind a running session is a check where the session writes. `add step` is the write that ends every step.

**Alternatives.** *A hook on the session's commits*: commits do not mark step boundaries one to one, and the ledger row does. *Counting from consultant rows whose step names a review*: step names are free text, and one wrong match would reset the count silently.

**Confidence.** High.

**Reopens.** A review called later than the first boundary where the line was printed (E243).

**Binding text.** `tools/ledger.py` (`review_due`, the `[review]` field in its docstring, the check in `add`); `docs/workflow/README.md` §7 item 2; `.claude/skills/ferrum-run/SKILL.md` item 8; `tools/README.md`, the row of `tools/ledger.py`. Ledger: E243.

**Checked against.** `python3 tools/ledger.py report --brief` after the edit prints `METHOD REVIEW DUE: 3,180,426 tokens … (ferrum-view 'S2 pilot review', 2026-12-19)`, the orchestrator's own sum. On a copy of the ledger (`ledger.PATH` set to it): a worker row prints the line; a consultant row with `review=method` resets it; a worker row of 999,999 tokens after it prints nothing; one more token prints it; `review=method` on a `spec-auditor` row is refused.

## 2026-12-20 · What a run's compaction keeps: instructions to its summary, and no orchestrator text in a worker
Decided by the consultant, at the interval review of `ferrum-view`'s S2 (kind `method`). M109 stays open until the end of S4, and this is what is in force meanwhile.

**Question.** Every run longer than about 270,000 tokens of context compacts once. With the maintainer's `autoCompactWindow` of 300,000 that is 13 of the 19 S2 runs, and the plan's figures put most of the remaining runs there too. One run's rows written after its compaction were corrected more often than those before (W92, not significant alone). Separately, each compacted subagent received the orchestrator's rules, progress and intent.

**Decision.**
1. `.claude/hooks/compact_brief.py`, a `PreCompact` hook in `.claude/settings.json`, tells the summary to keep the assignment word for word, each item's state and the files written, and to carry what came from reads and runs as places to read again. The summary ends by saying that every line, quote, output or count is read again before it is written into an output. The hook never blocks a compaction, since the window is the maintainer's setting. It logs each compaction (agent id, type, trigger) to `.scratch/compact-log.jsonl`.
2. `.claude/hooks/session_refresh.py` prints nothing when its input has `agent_id`: the orchestrator's text is for the orchestrator.
3. The rest of M109 waits for its count at the end of S4: whether a run must re-read its sources after a compaction, whether the cards should be sized under the window, and whether to tell the maintainer what the window costs.

**Why now, before the count.** (1) costs nothing a run pays for, about 300 tokens of summary instructions. What it guards against is the costliest kind of defect: a wrong line or a misquoted case that passes `chunk_checks` and waits for S4 or conformance. The summary Claude Code writes by default already keeps the plan, so the instruction adds only the part that was missing, and the remaining runs give a third group to count. (2) is a defect, whatever M109 concludes. 20,291 characters went to `extension (a)` alone. Text addressed to "the orchestrator" in a worker's context is a wrong instruction waiting for a run that follows it, even though none of the three runs checked followed it.

**Alternatives.** *Block subagents' compactions so they run on toward the model's 1M window*: that sets aside a setting of the maintainer's environment, which is theirs (calibration of 2026-11-19), and moves the problem to longer contexts that nobody has measured here. If M109's count shows compaction costs rows, the maintainer is told what their window costs and decides. *Smaller cards, under the window*: each extra run costs a base of 60,000 to 100,000 tokens, which is not justified before the count. *A rule in the cards to re-read after a compaction*: a card is read once (M46). The summary instruction is the place a compaction reads.

**Confidence.** High on (2). Medium on (1): that `PreCompact` fires for a subagent is inferred from `SessionStart` firing there, and its effect on errors is unmeasured.

**Reopens.** E244's reading. M109's count at the end of S4.

**Binding text.** `.claude/hooks/compact_brief.py`; `.claude/settings.json` (`PreCompact`); `.claude/hooks/session_refresh.py` `main`; `docs/workflow/README.md` §8 (the fact on subagent compactions); `docs/workflow/questions.md` M109; `docs/workflow/learnings.md` W92. Ledger: escapes of 2026-12-20 (classes `row` and `tool`), E244.

**Checked against.** The `compact_boundary` records and `SessionStart:compact` attachments of the 17 compacted subagent transcripts of session `a412c97d`, counted by a script over their `.meta.json` `agentType`. In three of the compacted `spec-auditor`s, the tool calls after the compaction (none reads the orchestrator's files). 20,291 characters of refresh output in `agent-ab5953132e156b1d7`. `compact_brief.py` piped a PreCompact JSON with `agent_id`: 1,037 characters, exit 0, one log line. Piped non-JSON: exit 0. `session_refresh.py state` on the session's transcript prints the progress files without `agent_id` and 0 bytes with it. `mirrors/claude-code-docs/en/hooks.md` "PreCompact", "PreCompact output", "Hook locations". The extension (a) scripts `gen_beh1.py` and `gen_beh2.py` and their request numbers, for W92's split.

## 2026-12-20 · M104 · Generated test cases are listed by cm6's runner, and a check joins them to the catalog
Decided by the consultant, at the interval review of `ferrum-view`'s S2 (kind `method`).

**Question.** S0 expanded the test cases that cm6's test files create in loops with a script the session wrote and did not commit. It missed 2 of `webtest-bidi.ts`'s 136 cases (escape of 2026-12-18, `fix=open`, question M104). `ferrum-view`'s `raw/tests.jsonl` has 124 rows marked `generated`.

**Decision.** A tool does it. `tools/cm6/run_tests.ts` lists the cases cm6's runner registers without running them: `test-*.ts` in Node, `webtest-*.ts` in the page, each with `file`, `line`, `describe` and `name`, the fields its run output already has. A check in `tools/spec_check.py` fails on a registered case with no catalog row and on a row that matches no registered case. The orchestrator writes both in step T6 of `ferrum-view`'s plan, before S3 joins the test rows. The trial must fail on 9feb085's catalog, naming the missing cases, and pass at HEAD. S0's brief now says to expand from the list, never by a script of the session.

**Why.** Which cases a file creates is data. The runner computes it when it imports the file, since `it()` is called per loop iteration, so a list taken there needs no reading of loops. A catalog row missing is a behavior's test missing, and conformance compares against the catalog, so nothing downstream shows the gap. `run_tests.ts` already registers `{file, line, describe, name}` before it runs anything, so the list is that array printed.

**Alternatives.** *Static expansion in `tests.cjs`*: it would evaluate loop bounds and `describe` expressions by hand, the same guess the script made. *Leave it to S4's lister*: the lister reads behaviors, not test files, and would not see a case missing from the catalog.

**Confidence.** High.

**Reopens.** A trial in which the page cannot register `webtest-*` cases without running them. Then the list for those files comes from a run, which T6's row records.

**Binding text.** `docs/parity/ferrum-view/plan.md`, step T6; `docs/workflow/specification.md` §9, the S0 row; `docs/workflow/questions.md` (M104 removed). Ledger: E245.

**Checked against.** `tools/cm6/run_tests.ts:1-40`: `cases` is filled by `g.it` with `file`, `line`, `describe` and `name` before the loop that runs them. The escape of 2026-12-18 on `webtest-bidi.ts`, its `made_in` (9feb085) and its note. `docs/parity/ferrum-view/raw/tests.jsonl`: 394 rows, 124 with `generated`, read now. The row of `tools/cm6/tests.cjs` in `tools/README.md`.

## 2026-12-20 · The interval review of `ferrum-view`'s S2
The consultant, kind `method`, called at the boundary after the four (b) runs (eb11748). It was due at 1,000,000 tokens of worker runs since the S2 pilot review and was called at 3,180,426. The decisions it took are the entries above: M107, the review-due check, M108, what a compaction keeps (M109 open), M104.

**Where the tokens went.** The runs since the pilot review, from `python3 tools/ledger.py report ferrum-view`, total 3,464,275 with motion (a) part 1. The (a) runs were layer 233,278, tooltip 266,826, view 313,020, extension 367,982 plus 227,197 for its continuation, and motion part 1 283,849. The (b) runs were layer 374,074, view 415,265, tooltip 413,615 and extension 414,232, plus S2 fix at 154,937. Against their figures, the (a) runs give a median of 1.16 (0.91 to 1.18, extension 2.51 with its continuation) and the (b) runs 1.165 (1.02 to 1.28). The one large waste is the extension continuation. It cost 227,197, most of it reading again what the stopped run had read, for a stop that was a price and not a loop, and M107 removes its cause. The (b) runs sit above the pilot's refit of x1.2 by a few percent, and the refit waits for the end of S2 (M62, E239 partial). Each (b) run was cut once by the account's usage limit and resumed. That is no stop, and it changes no size.

**Escapes since the pilot review, classified.**
- *Tool, three:* the CDP client dropping crash events (T2), `spec_check --chunk` checking another chunk's generator (7d282b7), and `spec_check` joining harness throw lines against the mirror's (T0, 01117c2). Each was made before M105 and found by a worker running its card's check, which is the check working as designed. Each fix removed the cause. None was made by a trial written under M105 (E240 partial).
- *Card, one:* the S2 card named no page-probe runner. It was fixed by `tools/cm6/page_probe.ts` and W88, and no later (a) run wrote a runner of its own.
- *Orchestrator, one:* the late interval review. A tool now prints it.
- *Row, one:* the 16 rows `extension (a)`'s continuation corrected, cause untraced, M109.
- *Tool, one, found in this call:* `session_refresh.py` printed the orchestrator's text into every compacted subagent. Fixed.

What repeats is the shape M105 named: a tool tried on the case in hand and not on every reader of its output. The three tool escapes predate M105, so the rule is not yet refuted. E240 reads it at S6.

**What was asked and not changed.** The wheel and touch gap of `tools/cm6/browser.ts` goes into the plan (M108's item 3). The op is written for `input`, whose card needs it anyway, and the arms of `view` get their fixtures from `input` part 1's (b) run. A separate tool step before `input` would write the same op one step earlier, with no reader in between.

**Expectations.** Settled now: E237 confirmed, E218 revised. Partial: E239, E240, E134. New: E241 to E245.

**For the orchestrator.** Re-read `.claude/skills/ferrum-run/SKILL.md` items 7 and 8, `notes.md`, `docs/workflow/README.md` §5 "Budgets" and "Stop-loss", §7 item 2 and §8, the plan's "S2: the chunks" paragraph and steps T6, and the `watch` usage. Carry M108 into the card's "S2 (b)" write list and the correction rule before the next (b) run. Give this call's step row `review=method`.

**Checked against.** `python3 tools/ledger.py report ferrum-view` and the `note`s of the step and escape rows from the S2 pilot review on, read in this call, with the medians computed from the ratios their notes state. The transcripts of the session's subagents, for the compactions (W92). `tools/ledger.py report --brief` printing the due line at 3,180,426.

## 2026-12-20 · The second interval review of `ferrum-view`'s S2
The consultant, kind `method`, called at the boundary after `S2, motion (b), part 1` (3ff80b4), where `tools/ledger.py add step` first printed the review due: 1,167,038 tokens of worker runs since the first interval review. The period's runs: T6, `motion (a)` part 2 (440,147 against 281,000), `gutter (b)` (400,210 against 372,000), Q37 (155,792), `motion (b)` part 1 (326,681 against 355,000).

**Escapes of the period, each read at the step that made it.**
- *Row, the `webtest-bidi.ts` describes.* Made at S0 (9feb085), where the session expanded the generated cases with a script of its own and gave each the inner `describe` only. That step was already changed by M104: S0 now expands from the list cm6's runner registers, and T6's join in `tools/spec_check.py` holds every row against that list. This escape is the join finding a defect nobody had seen, at its first run. Nothing is left to change. I weighed a check 6 in `tools/chunk_checks.py` comparing a chunk's test rows with `raw/tests.jsonl` by id, tried on the eight chunks' files (0 differences). It would not have caught this escape, since both copies were wrong together, and what it would catch, an (a) run changing a key, S3's join catches with a failure. It is not added.
- *Card, a merged run's section left in the S2 card.* Made at the merge of `view (a)` (e7ae44f), by hand. The orchestrator added a clause to `tools/check_refs.py` `CARD` (13a66cc) without a decision. I adopt it here, after trying it: on the card at HEAD it finds nothing; with a section `## motion (b), part 1` carrying `**Redoes:** none` appended, it fails at that line, since the ledger has the step `S2, motion (b), part 1`. The commit hook runs it on any commit that records the card, so a section left by a merge is found at the next card commit, before the next spawn from that card. The `tools/README.md` row of `check_refs` now states the clause. E248.
- *Decision, found in this call.* M108's correction rule named a row's `text`, which a throws row does not have. `gutter (b)` reported the incomplete `error` of the throws row of `dialog.ts:134` (F0179), and the orchestrator wrote the correction from the report. That is W91's friction again: a reader recovering what the writer knew. The `extension (b)` run had already corrected a throws row's `condition`, with `was` as an object of the old values, and M108 did not read that row. The plan's sentence and the card's S2 (b) header now name a throws row's `error` and `condition`, give `was` that object form, and tell the run to write the correction itself. E247.

**Cost.** Costs enter only where a change is about cost (M88). `motion (a)` part 2's 1.57 is mostly its compaction. By its timeline it was at 264,689, 0.94 of its estimate, when it compacted (request 76). It then read again what the summary told it to (requests 79 to 92 and 109), and the ledger counts the dropped context (M60). The fact goes to M109, which weighs the cost of compaction against what it costs in rows at the end of S4, and to E239's refit at the end of S2. No figure is changed inside the stage (M62). Four runs were cut by the account's usage limit and resumed with `SendMessage`. That changes no size, and running fewer at once would not lower what the account spends.

**Also decided.** The `behaviors` of the 20 rows of `raw/decisions.jsonl` and the 18 of `raw/improvements.jsonl` are all empty, written at S1 before behaviors existed. `motion (a)` part 2 named the three behaviors of `view.imp.010` in its note. `tools/oracle_patch.py` `improve` fails a changed fixture whose behaviors the row does not name (`:271`, `:291`), so a list written after a patch runs would be read off the patch's output. The lists are written at the consultant's call for the chunks' questions before S3, from the specification. E249.

**Expectations.** Confirmed: E245 (T6), E244 (the three compacted runs). Partial: E243, E242, E239 ((a) median 1.16, (b) 1.08), E134, E241, E240. New: E247 to E249.

**Confidence.** High on each change, all small. The adoption of the CARD clause rests on one seeded trial and the escape it answers.

**Reopens.** A (b) run that still reports a correction instead of writing it. A merged section found in a card by a reading. A register or decision row whose list the delta finds short.

**Binding text.** `docs/parity/ferrum-view/plan.md` "S2: the chunks" (the correction sentence) and "Decisions this stage takes, and when" (the rows' behaviors); `docs/parity/ferrum-view/cards/spec-auditor.md` "S2 (b)"; `tools/check_refs.py` `CARD` (13a66cc); `tools/README.md`, the row of `tools/check_refs.py`; `docs/workflow/questions.md` M109 (facts added, still open).

**For the orchestrator.** Re-read the card's "S2 (b)" header before spawning `motion (b)` part 2, and the plan's two changed passages. Give this call's step row `review=method`. The call for the chunks' questions before S3 also writes the rows' `behaviors`.

**Checked against.** `awk 'NR>1312' docs/progress/ledger.jsonl` (the period's rows) and `python3 tools/ledger.py report`, read in this call. The transcripts of `motion (a)` part 2 (agent-a9181ce52421ff84f), `gutter (b)` (agent-ad757105b714e48a2) and `motion (b)` part 1 (agent-a962d7a97efafec53): `ledger.py usage` and `--timeline`, their `compact_boundary` records, and the summary after each. `.scratch/compact-log.jsonl`. `python3 tools/check_refs.py docs/parity/ferrum-view/cards/spec-auditor.md` on the card as it stood and with the seeded section. `tools/spec_check.py:330-410` (the join runs without `--chunk`, over the chunks of `order.json`) and `tools/chunk_checks.py` (no test-row check), with the trial check 6 run over the eight chunks' `raw/<chunk>-tests.jsonl`. `docs/parity/ferrum-view/raw/gutter-throws.jsonl` (the `dialog.ts:134` row and its `corrected`) and `raw/extension-throws.jsonl` (its `corrected`, `was` an object). `python3 .claude/hooks/guard.py paths spec-auditor docs/parity/ferrum-view/raw/motion-throws.jsonl docs/parity/ferrum-view/raw/render-throws.jsonl`: 0 outside. `tools/oracle_patch.py:271`, `:291`. The `behaviors` of `raw/decisions.jsonl` and `raw/improvements.jsonl`, counted.

## 2026-12-21 · M110 · A run's context is compacted at a safe point, from 250,000, and at 300,000 whatever the point
Decided by the consultant (kind `method`), from the maintainer's directive of 2026-12-20 (their words: `dev/maintainer/instructions/2026-12-20-compactacao-e-stop-loss.md`; W93 of `docs/workflow/learnings.md`). It completes "What a run's compaction keeps" (2026-12-20), which set what the summary carries and not when it happens. M109 stays open for its count.

**Question.** A run's context was compacted where it reached the auto-compact window, wherever the run stood. Thirteen of nineteen S2 runs compacted once, between 265,085 and 291,697 tokens. A compaction between reading a source and writing what it read keeps a pointer to the read and loses the read: `motion (a)` part 2 compacted at 0.94 of its estimate and read again its probes, `cursor.ts`, `editorview.ts` and the test files; `extension (a)` wrote 49 rows after its compaction, of which its continuation corrected 10, against 3 of the 38 written before (W92, not significant alone). The maintainer asked for compaction that is automatic and comes at a safe point, when tasks are done and not in the middle of an important exchange, for example once a run passes about 250,000.

**What the tool can do, tried.** `mirrors/claude-code-docs/en/hooks.md` "PreCompact" says that blocking a proactive compaction makes Claude Code skip it. It does not say whether it asks again. I tried it in `claude -p` sessions at 2.1.339 (`.scratch/consultant/a8eaca6ec840087a8/trial/`, with Haiku and a window of 100,000, reading fourteen cm6 files and then running short commands). A hook that blocked was asked again before every later request, twelve times from 54,344 tokens to 112,340. When it allowed, the compaction happened at that request, and the run went on from 6,597. The same held in a subagent whose definition set `autoCompactWindow` to 100,000, with its transcript under the session's `subagents/` directory. With the hook written for this decision, the run that marked a checkpoint was compacted at it (`allow: safe point`, 112,323), and its summary held the checkpoint line under "Checkpoints" and the closing sentence of "What a run's compaction keeps". The run with no checkpoint was compacted at the trial's ceiling (`allow: ceiling`, 98,088 against 90,000). In the interactive session, `.scratch/compact-log.jsonl` set against the transcripts shows the hook firing about 30,000 tokens before the compaction (for example 15:29:56 at about 236,000 for one run compacted at 265,525). That is when Claude Code begins a summary in the background (`precomputed` true in `compact_boundary`). Whether a block at that moment is asked again the same way was not tried, since a `-p` session prepares no summary in the background. E250 reads it on the first runs.

**Decision.**
1. *A safe point is a fact of the transcript.* The agent's last tool call was `python3 tools/ledger.py checkpoint '<what is written and where; what comes next>'` or a `git commit`, or its last message called no tool (a turn that ended). Every subagent is told at its start to mark a checkpoint each time what it has read is written into its output (`.claude/hooks/scratch_dir.py`). The checkpoint command prints its text and changes nothing. The transcript holds it.
2. *`.claude/hooks/compact_brief.py` decides.* It allows an automatic compaction when the context is at least 250,000 and the agent is at a safe point, or at 300,000 whatever the point. It always allows `/compact` and anything it cannot read. Otherwise it blocks. On every compaction it allows, the summary keeps the run's checkpoint lines word for word. One that came at the ceiling says that what the run was in the middle of is to be read again. Each decision is a line of `.scratch/compact-log.jsonl`.
3. *Workers and the consultant compact from 250,000.* `autoCompactWindow: 250000` goes in the definitions of every agent the session spawns (not the translator's), so that Claude Code starts asking before 250,000 whatever its background summary does. The main session keeps the maintainer's window. Its turns end often, and each end of a turn is a safe point.

**Why these two numbers.** 250,000 is the maintainer's example. 300,000 is their own window for `claude-opus-5-5`, so no context passes the size they set, and the hook defers within it, never beyond it. The calibration of 2026-11-19 holds: the environment is theirs. Between the two lines a run has about 50,000 tokens, ten to twenty requests, to reach its next checkpoint. A run that marks none is compacted at 300,000, about where it was compacted before (265,000 to 316,000).

**Why the run marks its own safe points.** Only the run knows when what it read is written. Spec-auditors write rows through scripts and heredocs, so the paths their calls touch do not show it (the same reason M107 gave for not judging progress by a tool). The mark is one Bash call of about 200 tokens. Its text gives the summary each item's state in the run's own words, the part the default summary did not keep, and gives the orchestrator a trail in `--timeline` at a line (M111).

**Alternatives.**
- *Smaller cards, each under the window.* Each extra run pays a base of 60,000 to 100,000. A compaction at a checkpoint costs the run what a fresh run would read for its next item, without the fresh run's base. It is the cheap form of the same split.
- *Let compaction run on toward the model's 1M window.* That sets aside the maintainer's setting, and long contexts are unmeasured here.
- *A tool that guesses safe points from the transcript* (after a write to an output path): it misreads runs that write through scripts, and a guess wrong in the unsafe direction is the defect this decision removes.
- *Compact at every checkpoint, whatever the size.* That gives more compactions than now. Each one loses context the run may still use, and the maintainer asked for compaction past a line.

**What it costs.** A hook run of about 0.15 s per request between the asking and the compaction (measured on the session's 31 MB transcript), and a checkpoint call per item. Rows written before 250,000 are unaffected.

**Confidence.** High that the hook defers and allows as tried, in the main session and in a subagent. Medium on the interactive path with a background summary, which was not tried. If a block there is not asked again until the compaction, the hook is still asked then, and the band narrows to the last 35,000 tokens before 300,000. The window of 250,000 keeps the asking early either way. Medium on how often runs reach a checkpoint inside the band.

**Reopens.** More than one compaction in five at the ceiling (E250). A compaction below 250,000 that is not `/compact`. Rows written after a compaction at a safe point corrected as often as those after an untimed one (M109's count).

**Binding text.** `.claude/hooks/compact_brief.py`; `.claude/hooks/scratch_dir.py`; `tools/ledger.py` `checkpoint` and its usage text; `autoCompactWindow` in `.claude/agents/{spec-auditor,test-writer,implementer,verifier,rechecker,coherence-reviewer,showcase-writer,showcase-reviewer,consultant,cm6-researcher,rust-researcher}.md`; `docs/workflow/README.md` §5 "Compaction" and §8; `tools/README.md`, the row of `tools/ledger.py`; `docs/workflow/questions.md` (M110 removed, M109's groups). Ledger: E250.

**Checked against.** `mirrors/claude-code-docs/en/hooks.md` "PreCompact", "PreCompact output", "Common input fields"; `sub-agents.md` "Auto-compaction" and "Set the auto-compact window for one subagent"; `model-config.md` "Set the auto-compact window" and the 100,000 minimum. The trials' logs and transcripts (`.scratch/consultant/a8eaca6ec840087a8/trial/log.jsonl`, `logA.jsonl`, `logB.jsonl`, `logC.jsonl`, and the `compact_boundary` and `isCompactSummary` records of sessions 29ba430e, b539bf9d, 2a497f1f and 2f5818b5). `.scratch/compact-log.jsonl` against the requests of agent-a9181ce52421ff84f, agent-ad757105b714e48a2 and agent-a962d7a97efafec53 (time, context, boundary). `compact_brief.py` piped the session's transcript (blocks at 158,254 with no agent, and at 231,748 with an agent id), then non-JSON (allows). `scratch_dir.py` piped for `spec-auditor` and for a type with no definition. `.claude/hooks/guard.py` `agent_rules`, which reads only the guard line of a frontmatter.

## 2026-12-21 · M111 · A worker reports at 1.5 times its estimate and is resumed in its own context
Decided by the consultant (kind `method`), from the maintainer's objection of 2026-12-20 (same file; W93). This reopens M107's item 2 and keeps its item 1: a consultant call has no line.

**Question.** M107 removed the report line for workers as well as for consultant calls. Since then a worker was woken at twice its estimate only for the orchestrator to read its timeline, and nobody asked for its own account. The maintainer: their objection had been to the consultant's line. Removing the workers' line is extreme and can let a run burn tokens in a loop that does not converge. What they meant was that the worker reports at its line, and the orchestrator chooses whether it goes on or another worker takes the rest. M107's count of what continuations cost left out that `extension (a)`'s continuation corrected 16 of the 116 rows its stopped run wrote, errors that should not have been made. And many errors may come from a task the card defines badly.

**Which premises were wrong.** Three, all in M107's reasoning, and the maintainer saw them.
1. M107 decided for workers on the framing "the problem holds the same for workers" (the orchestrator's answer of 2026-12-20, W93). It was not the maintainer's view, and I did not test it against their words in W90, which named consultant calls.
2. M107 counted the cost of a line as a second base: nine fresh continuations, 1,375,546 tokens, each reading again what its stopped run had read. That cost came from giving the rest to a *fresh* run, M62's rule, not from the report. `SendMessage` resumes a finished subagent with its whole conversation and its warm cache (`mirrors/claude-code-docs/en/sub-agents.md` "Resume subagents"; `docs/workflow/README.md` §8 already relied on it after usage limits, and four S2 runs were resumed so since). With a resume, a report costs one turn of the worker and one reading by the orchestrator. M107 weighed no such alternative.
3. M107 called the continuations' work waste. One of them was also the only second reader of its stopped run's rows before S4, and it found 16 wrong. The errors are the defect, and a re-reading that catches them by accident is not a check to rely on. But a decision that weighs only the re-reading misreads what happened. A run's own account is where it can say what it is least sure of.

**What the stopped runs' accounts show about their cards.** In the sixteen stops M107 listed, the notes name a base nobody counted, probes on three platforms, and a runner no card gave (W88). `extension (a)`'s account names the keymap probed on three platforms with a second round, and files the card did not price. Each is a card that did not bound or price its work: the maintainer's reading holds for the overruns. For the 16 corrected rows the cause is still untraced (M109). So what a card defined badly has to be collected at the moment a worker knows it, which is at its line.

**Decision.**
1. *One report line, at 1.5 times the estimate.* The watcher (`ledger.py watch --estimate <e> --report <1.5 e> --stop <2 e>`) writes a flag. `.claude/hooks/stop_line.py`, registered again for `PostToolUse`, turns the flag into `REPORT_LINE`. The worker writes down what it holds, marks a checkpoint (M110), and ends its run with its account: each item's state; its last checks; what it wrote new, and what it ran more than once, since its start or last report; what in its card was missing, unclear or wrong, by item; what in its output it is least sure of; and what each item left needs.
2. *The orchestrator decides from the account, checked against the timeline.* If the run is progressing, the orchestrator fixes in the card any defect the account names and the card shows, records an escape of class `card` where the defect cost something, resumes the worker with `SendMessage`, and watches it again at `--report <its size + 0.5 e> --stop <its size + e>`. A fresh run under `**Continues:**` is used only where the run's output rests on a reading of the card that the fix contradicts. A looping run, or a worker that does not report by `--stop`, is not resumed and becomes a method question.
3. *At a run's third report line* (2.5 times its estimate), a method question with its accounts, since its card's price was wrong three times. The run is still resumed if it progresses: a run that writes new output at every half estimate converges, since its items are finite.
4. *Each account goes into the run's step row,* its card defects first, so that the end-of-stage review counts what cards got wrong.
5. *Kept from M107:* no line for a consultant call; the third failure and the third round; `**Continues:**` and its checks.

**Why 1.5 and half an estimate after.** The ratios of `ferrum-state`'s conformance (median 1.14, about one run in six at 1.5 or above) put about one run in six at its line. Each report now costs a turn, not a base. Half an estimate between later lines bounds what a loop can burn after a resume to half a card's price. That is the case the maintainer named, and M107's twice-the-estimate line let a whole estimate pass.

**Alternatives.**
- *Keep M107 for workers:* it leaves a loop to a reading of the timeline alone, and nobody asks the worker for the facts only it holds (its card's gaps, its doubts).
- *M62 as it was, a fresh run after the report:* it pays the second base M107 measured.
- *A line at 1.25:* it would stop about one run in three to report, for little more than 1.5 gives.
- *A stop at the third line until the consultant reads:* it prices a call at 150,000 to 300,000 tokens to look at a run that is converging. The method question reaches the next review instead.

**Confidence.** High on the resume, which is documented and has been used four times in S2. High that an account at the line is cheap. Medium on whether accounts name card defects precisely enough to fix a card before a resume. E251 measures it.

**Reopens.** A resumed run whose next stretch writes nothing new. A looping run caught later than its next line. Accounts that name no card defect while the run's overrun had a cause in its card that a later reading finds.

**Binding text.** `tools/ledger.py` `REPORT_LINE`, `watch` and its usage text; `.claude/hooks/stop_line.py`; `.claude/settings.json` (`PostToolUse`); `docs/workflow/README.md` §5 "Budgets" (the line) and "Stop-loss"; `.claude/skills/ferrum-run/SKILL.md` item 7 and `notes.md`; `tools/README.md`, the row of `tools/ledger.py`; `docs/workflow/questions.md` (M111 removed). Ledger: E241 revised, E251.

**Checked against.** `git show ddfd620^:tools/ledger.py` (M62's `REPORT_LINE` and `watch`) and `git show ddfd620^:.claude/hooks/stop_line.py`, the bases of the restored code. Ledger rows 1287, 1289 and 1300 (`extension (a)`, its continuation, the escape on its rows), read in this call. `sub-agents.md` "Resume subagents". `watch x --stop 5` exits 1 with its message. In this call's own running session, a flag written for this agent produced no message after the next tool call while `.claude/settings.json` held no `PostToolUse`. After the entry was added, the next call carried the flag's text as `PostToolUse` context: a session that is running takes the hook up.

## 2026-12-21 · M112 · A test row's `behaviors` is the one record of which cm6 test covers which behavior
Decided by the consultant (kind `method`), at the third interval review of `ferrum-view`'s S2. It decides M112 (`docs/workflow/learnings.md` W94).

**Question.** A behavior row's `cm6_tests` and a test row's `behaviors` both say which cm6 test covers which behavior. The brief listed both, no text said which is the source, and no check joins them. Across `ferrum-view`'s chunk files, joined over every chunk (this call's run): 3,169 pairs from test rows and 949 from behaviors; 2,558 only on the test rows' side (2,511 of them `motion`'s, `webtest-bidi.ts`'s generated cases), 338 only on the behaviors' side. Of the 338, 208 name a test row of the same chunk, 75 a test row of another chunk, and 55 a test no row holds yet (54 of `heights`' behaviors on `webtest-draw.ts`, which `render` part 4 catalogs). In `ferrum-state` the two sides agree exactly (609 pairs each).

**What reads them.** `tools/impl_check.py` counts a behavior as tested from the test rows' `behaviors` (`tested`, read by `unnamed` and `foreseen`), and `tools/conf_check.py:3179` reads them too. Only `conf_check hazards` (the ported cases beside a hazard, and the count of hazards with no check) and the behaviors view of `tools/spec_synth.py` read `cm6_tests`.

**Which side is right when they disagree.** Seven of the 208 same-chunk pairs, drawn with seed 7 and read in this call: six name a behavior the test only runs through to set up what it asserts (a `HeightOracle` constructed, a branch built, a mapping the content passes through), and the test row names instead the behaviors its assertions check. One (`Decoration^widget.B1` for `webtest-draw-decoration#28`, a widget's side ordering the cursor) is arguably checked. The behaviors' side is written when the behavior is, often from a search of the test files; the test row is written when the test is read whole. A sample of seven shows the tendency, not a rate.

**Decision.**
1. A test row's `behaviors` is the one record: the behaviors, of any chunk, whose result the case's assertions check. `cm6_tests` leaves the behaviors schema (`docs/workflow/specification.md` §4, §5 item 2, §6), the card and every run from now on. `conf_check hazards` lists a behavior's ported cases from the test rows; the behaviors view of `spec_synth` drops the column, and the tests view, which lists each test's behaviors, gives the relation.
2. A behavior written after a test row that checks it is added to that row's `behaviors` by the run that writes it. It is the one change a later part makes to an earlier part's rows (`render` part 3 writes behaviors of `tile.ts` that part 2's 97 rows check).
3. The existing behaviors' claims are leads, not facts. A run that writes test rows first runs `python3 tools/chunk_checks.py ferrum-view <chunk> --claims <test file>`, names each lead the test checks, and gives in its report each it leaves out with why: `render` part 4 has 55 leads on 15 tests of `webtest-draw.ts`, mostly `heights`' viewport behaviors. S3's join drops `cm6_tests` and removes `--claims`.
4. The 283 one-sided claims on test rows already written are dropped at S3 with the field, with no reading.

**Why the test row, and why no reading of the 283.** A link left out makes a behavior show as unchecked: `impl_check unnamed` fails a behavior with no compared fixture, no ported case and no `// covers:`, and `conf_check hazards` counts it among the hazards with no check. A wrong link hides that a behavior is unchecked. The side written from a whole reading of the test is where links are narrower and more often right, so the errors of this choice fall where they show. Of the behaviors whose one-sided claims are dropped, 4 have no other link (all `render` part 1's, no fixture yet). `render`'s (b) run writes their fixtures, and `unnamed` shows any it leaves. A reading of the 283 pairs would cost a run of about 150,000 tokens to add links that only name a test beside a behavior already shown by its fixtures. The tests are ported whatever their rows name.

**Alternatives.**
- *The behaviors' side as the source:* written before the tests are read whole, and it cannot name a test cataloged by a later run without editing other chunks' files.
- *The union of both, merged at S3:* it keeps the setup links, the hidden kind of error.
- *Both kept, with a check that they agree:* the same relation written twice, a second thing to keep right (`docs/workflow/evolution.md` §3 "Two descriptions of one thing"), and someone still has to choose a side for each of the 2,896 disagreements.
- *A reading pass over the 283:* above.

**Tried.** `conf_check ferrum-state hazards <chunk>` on its five chunks before and after the change: the same lines in four, and in `text` the same tests in catalog order on two lines. A seeded defect (state.Text.children.B1 removed from the rows of `test-text#04`, `#06`, `#10`) gave `ported cases: none`, and the file was restored. `--claims webtest-draw.ts` printed 55 behaviors on 15 tests, the count of the join above (54 of `heights`, 1 of `render`).

**Confidence.** High on the source and on dropping the field. Medium on dropping the 283 without a reading, resting on a sample of seven and on the errors showing.

**Reopens.** A behavior flagged by `unnamed` at the implementation stage that a reading finds checked by a ported case whose row does not name it (E253). A test row found to name a behavior its assertions do not check.

**Binding text.** `docs/workflow/specification.md` §4 (the behaviors and tests schemas), §5 item 2, §6 "Catalog"; `docs/parity/ferrum-view/plan.md` "S2: the chunks" and the S3 row; `docs/parity/ferrum-view/cards/spec-auditor.md`, the S2 (a) header (write paths, test rows, schema) and the `render (a), part 3` section; `tools/conf_check.py` `hazards`; `tools/spec_synth.py` (the behaviors view); `tools/chunk_checks.py` `--claims`; `tools/README.md`, the row of `tools/chunk_checks.py`; `docs/workflow/questions.md` (M112 removed). Ledger: E253.

**Checked against.** The join of `docs/parity/ferrum-view/raw/*-behaviors.jsonl` and `raw/*-tests.jsonl` with `raw/tests.jsonl`, run in this call (counts above), and the same for `docs/parity/ferrum-state/raw/`. `tools/impl_check.py:619-647` (`unnamed`), `:939-957` (`tested`, `foreseen`); `tools/conf_check.py:2302-2380` (`hazards`), `:3179`; `tools/spec_synth.py:56`. The hazards runs and the seeded trial above. `python3 tools/chunk_checks.py ferrum-view render --claims webtest-draw.ts`, `input --claims webtest-composition.ts` (1) and `webtest-domchange.ts` (2). `python3 .claude/hooks/guard.py paths spec-auditor docs/parity/ferrum-view/raw/render-tests.jsonl` for part 3's added write.

## 2026-12-21 · The third interval review of `ferrum-view`'s S2
The consultant, kind `method`, called at the boundary after `S2, render (a), part 2` (a64f62c), where `tools/ledger.py add step` printed the review due at 1,130,374 tokens of worker runs since "M110 and M111". The period's runs: `motion (b)` part 2 (363,714 against 379,000), `input (a)` part 2 (283,788 against 221,000), `render (a)` part 2 (482,872 against 269,000). M112 is decided in the entry above.

**The first compactions under M110, read against the transcripts.** `input (a)` part 2 (agent-aafb469ac261ce0b6) was blocked from 228,460, then before every request from 261,712, and compacted at its checkpoint "input (a) part 2 complete" at 278,169 (`preTokens` 278,693, no summary prepared in the background). It then ran two checks and reported: a compaction at a run's end costs one summary and nothing re-read. `render (a)` part 2 (agent-ac2878db2196b1517) was blocked at 228,254, then from 260,042 at every request, and compacted at the ceiling, 301,459 (`preTokens` 302,150). Neither run had the checkpoint instruction at its start, since both were spawned before 399d655. The cause of the ceiling is in the run's order of work, though, not in the instruction. By its timeline it read and probed for 280,607 tokens before it wrote its first row: its card, the scope and unit facts, `chunk_checks.py`'s source, `buildtile.ts`, `tile.ts` whole, `docview.ts` in part, `rangeset.ts`, `decoration.ts`, `CHANGELOG.md`, the 97 tests of `webtest-draw-decoration.ts` (about 22,000 tokens, read at request 28 and carried until the test rows at the end), its probe, then a 20,793-token script of all 85 behaviors at request 54. After the compaction it read again `buildtile.ts`, that script, the card, the probe output and `decoration.ts` (requests 56 to 74, from 21,232 to about 102,000). `input (a)` part 2 had the same shape (one script of 87 behaviors at 230,749), and `input (a)` part 3, spawned with the instruction, made its first checkpoint at 207,675 having written only probes. So no checkpoint can fall where the hook looks for one, between 250,000 and 300,000, unless the run writes before it. The brief has asked for that from the start (`docs/workflow/specification.md` §2 item 6, "saves after each item").

**Decided.** An (a) run writes as it reads: for each group of its units, it reads, probes, appends the rows, updates its progress file and marks a checkpoint before reading the next group, and it reads a test file when it writes that file's rows. This is a step of the producer, not a tool. Only the run knows when a group's rows are written (M110's reason for the run marking its own safe points). It also answers the question M109 holds open: rows written before a compaction from what the run holds, instead of after it from a summary. What it costs: a page probe run per group instead of one, and a little of each one's output read per group. It saves the test file carried through the run and any re-reading after a ceiling compaction (about 80,000 in `render`). The (b) runs are left as they are until a (b) timeline shows the same shape. E252.

**Escapes of the period, each read at the step that made it.**
- *Card, the probe trees' `DROP` nodes* (made by the orchestrator's `render (a)` part 2 section, 1411757; found by the run's account at its report line). The section named the D7 dispositions of DOM creation but not how they show in the probe output the rows quote. The fix (c763ff0) is in the sections of parts 3 and 4, whose rows quote the same trees, so the cause is removed for this chunk. The kind, a card that does not say how a disposition shows in a tool's output, is what M111's account exists to collect at the moment the worker meets it. It was caught at its first report line and cost no wrong row. Nothing further is changed.
- None other. The 7 `render` part 1 rows that `render (a)` part 2 left without test rows naming them are M112, decided above.

**M111's first report line.** `render (a)` part 2 reported at 408,000 (1.5 × 269,000): its account (request 89, at 137,514 of context after its compaction) named the card defect above, what it had done and the 97 test rows left. It was resumed, and its next stretch wrote the test rows with three checkpoints (requests 94, 97, 99) and finished at 482,872. The account and the resume took about 5,300 tokens of context (requests 88 to 90). Its overrun (1.80) has two causes the account did not name, the reading order above and the compaction at the ceiling it caused, which this review's change answers. E251, partial.

**Expectations.** E250 partial: its clause (1) confirmed on both runs. Clause (2) stands at 1 of 2 at a safe point, and the one at the ceiling ran before the instruction and before this change. E251 partial. New: E252, E253. No other open expectation's point was reached in the period. E231, E238 and E239 wait for the end of S2, after `render` and `input`.

**Also changed.** `docs/workflow/README.md` §8: the fact E250 was to read (a block at the background preparation is asked again from about 260,000, before every request, and the compaction then comes where the hook allows it).

**Confidence.** High on the order of work. It is what the brief already asks, and the timelines show what its absence cost. Medium on the expectation's thresholds, since group sizes are the run's judgment.

**Reopens.** A run under the new header whose first row comes after 150,000 tokens of context, or which still compacts at the ceiling (E252).

**Binding text.** `docs/parity/ferrum-view/plan.md` "S2: the chunks" (the order of an (a) run); `docs/parity/ferrum-view/cards/spec-auditor.md` S2 (a) header, "Write as you read"; `docs/workflow/README.md` §8. Ledger: E250 and E251 partial, E252.

**For the orchestrator.** Re-read the card's S2 (a) header and the `render (a), part 3` section before spawning it. Re-read the plan's "S2: the chunks" paragraph and S3 row, and `docs/workflow/specification.md` §4 to §6 (M112). When you write the `render (a), part 4` section, name `--claims webtest-draw.ts` in it: 55 leads, the most of any file. `input (a)` part 3, running, writes `cm6_tests` and its card's old test-row text. Its rows are merged as they are, S3 drops the field, and its report's test rows are read against `--claims webtest-composition.ts` and `webtest-domchange.ts` (3 leads). Give this call's step row `review=method`.

**Checked against.** `tail -n +1340 docs/progress/ledger.jsonl` (the period's rows) and `python3 tools/ledger.py report ferrum-view`. `python3 tools/ledger.py usage <transcript> --timeline` for agent-aafb469ac261ce0b6, agent-ac2878db2196b1517 and agent-a7268db7ad394304e, with the `compact_boundary` records of the first two. `.scratch/compact-log.jsonl`. `docs/parity/ferrum-view/cards/spec-auditor.md` as it stood (the S2 (a) header and the two part 3 sections). `python3 tools/check_refs.py` on every file changed.

## 2026-12-24 · A flaw on the maintainer's side is pointed out; M110 rested on one

Integrated by the consultant, on the maintainer's instruction, in conversation (their words: `dev/maintainer/instructions/2026-12-24-falha-do-mantenedor-e-compactacao.md`). Binding text: `docs/foundation/maintainer-intent.md` "How it is decided", its last item; `docs/workflow/questions.md` M113.

**What they said.** The compaction window of 300,000 they set for `claude-opus-5-5` was meant for the orchestrator, which runs all day unattended, so that it compacts on its own and keeps what it needs for the next steps. They did not foresee that it reaches the workers. And no mistake of theirs should make the consultant work around it or adapt the method to it: the consultant tells them about a limit of their environment, or about something they got wrong.

**The premise this removes.** M110 (2026-12-21) took its two numbers from that setting, "so that no context passes the size they set", under my calibration of 2026-11-19 that the environment is theirs. Their message of 2026-12-20 did speak of the workers' compactions (M109), so a safe-point mechanism for workers answered it. What I got wrong was taking their window as a given for the workers instead of telling them that a setting made for the orchestrator was cutting the workers' runs at 300,000, below the model's own default of about 400,000. The calibration still holds in that their environment is theirs to change. It never meant keeping a cost of it from them.

**What follows.** The workers' window is decided from what serves their precision, then their cost, as M113. M110 stays in force until then, since a compaction at a safe point is better than one anywhere whatever the window.

## 2026-12-24 · M113 · Compaction is set off by a safe point; the ceiling is the method's, at 400,000

Decided by the consultant (kind `method`), in conversation with the maintainer, who asked what works best for workers and the orchestrator, and how many tokens to leave in their setting (their words: `dev/maintainer/instructions/2026-12-24-falha-do-mantenedor-e-compactacao.md`, and their follow-up the same day: the aim is a session that runs for hours with nobody compacting it or preparing it for a compaction, compacted at a moment that saves without losing effectiveness, never by waiting for a limit).

**Question.** Do workers need compaction at all, and does the split of work into priced parts help? And what sets a compaction off, if the window was a means of the maintainer's and not a cap they wanted?

**What the transcripts show** (this call's scan of the 327 subagent transcripts under the project, `compactMetadata` of each `compact_boundary` and each request's usage). 43 runs compacted, 42 once and one twice, between 257,816 and 316,061 tokens, and restarted at 8,323 to 46,329 (`postTokens`), with their first request after the summary at about 21,000 to 93,000. Had they not compacted, each later request would have carried the dropped 230,000 to 290,000 again: summed over their requests, about 494 million tokens, 41% of what these runs would have consumed. That is an upper bound, since part of what they read after the summary was a re-read they would not have needed. Compaction is therefore no detail of cost for a long worker. On effectiveness, the one count (W92, M109) is 10 of 49 rows corrected after an untimed compaction against 3 of 38 before, not significant alone, and the mechanism is real: a summary taken between a read and the row it feeds keeps a pointer to the read and loses the read. `mirrors/claude-code-docs/en/prompt-caching.md` says the same from the other side: compaction works in your favour when what it discards is content you no longer need.

**What Claude Code allows, tried.** A model cannot run `/compact` (`skills.md`: built-in commands such as `/compact` aren't available through the Skill tool), and no hook can request one. Claude Code asks the `PreCompact` hook before each request once the context nears the window, and a block lets the context grow past the window: in this call's trial at 2.1.339 (`claude -p`, Haiku, `--autocompact 100k`, a hook that blocked below 170,000) the hook was asked from 23,524 tokens at every request, the context reached 183,263 with no compaction, and the session compacted when the hook allowed and finished its task. So the hook, not the window, decides when; the window decides only from where it is asked, and where Claude Code compacts if the hook cannot read the transcript.

**Decision.**
1. *What sets a compaction off is a safe point:* the agent has written what it read (a `ledger.py checkpoint`, a `git commit`, or a turn that ended, which for the orchestrator is the end of each step it records). This is M110's mechanism, kept.
2. *A floor of 250,000, unchanged.* Below it, a compaction costs more than it gives: the run restarts at about 50,000 to 90,000 (summary, instructions put back, the card section read again) and the summary request reads the whole context, so at 100,000 each later request saves little, and what is discarded is still largely what the run is using. Lowering the floor would save more tokens and add compactions, and whether a compaction at a safe point costs any effectiveness is not yet measured (M109's third and fourth groups). Precision comes first, so the floor moves only on that count.
3. *The ceiling becomes the method's: 400,000* (`compact_brief.py` `HARD`). It no longer rests on the maintainer's window, which they set for another purpose. 400,000 is `auto`, the window Anthropic tunes for this model for cost and performance (`model-config.md` "Compaction near 400K on a 1M model"), so a context up to it is not territory untried for the model. Between 250,000 and 400,000 a run that writes as it reads (the third interval review of S2) meets a checkpoint every few tens of thousands of tokens, so a compaction at the ceiling, the one that can cut a read in half, becomes rare.
4. *The maintainer's setting.* 300,000 for `claude-opus-5-5` stays: under this decision it means where Claude Code starts asking the hook for the orchestrator, and its fallback if the hook breaks. Workers keep `autoCompactWindow: 250000`, which only lowers it, for the same role. Nothing they set needs to change, and setting 1,000,000 would only make Claude Code ask the hook too late.
5. *Parts and their prices.* A card no longer needs to fit one context: since a compaction at a safe point loses only what is written, a part is sized by the unit of work that is coherent and reviewable, and by M111's report line, not by the window. Each fresh run pays a base of 60,000 to 100,000, about what a compaction's restart costs, so neither saves much over the other. The next plan call that sizes parts applies it.

**Alternatives.**
- *No compaction for workers (a window near 1,000,000).* It forgoes about 30 to 40% of a long worker's tokens, and runs past 400,000 are untried here, for a gain in effectiveness no count yet shows over a compaction at a safe point.
- *Compact at every safe point, whatever the size.* The cost arithmetic favours it from about 150,000, but every compaction is a discontinuity the run must bridge by re-reading, and nothing shows yet that those cost nothing. It becomes the next step if M109's count shows safe-point compactions harmless.
- *Keep the ceiling at 300,000.* One of the two worker compactions measured under M110 hit it, and a compaction at the ceiling is the one that can cut a read.
- *A window of 100,000 so the hook is asked always.* It gives nothing over 300,000 with a floor of 250,000, and if the hook failed to read a transcript the session would compact near 100,000.

**Confidence.** High on the mechanism (tried, and in use since M110). High that compaction saves a large share of a long worker's tokens. Medium on the floor of 250,000: it is the point with no evidence against it, not one shown best; E254 and M109's count say whether to lower it.

**Reopens.** A compaction at the ceiling in more than one in five (E254); rows written after a safe-point compaction corrected more often than those before (M109); a context above 400,000 seen to degrade a run's rows.

**Binding text.** `.claude/hooks/compact_brief.py` (`HARD`, its docstring); `docs/workflow/README.md` §5 "Compaction" and §8 (the trial); `docs/workflow/questions.md` (M113 removed). Ledger: E254.

**Checked against.** `mirrors/claude-code-docs/en/hooks.md` "PreCompact"; `skills.md` (the built-in commands the Skill tool reaches); `model-config.md` "Set the auto-compact window", "Default auto-compact thresholds", "Compaction near 400K on a 1M model"; `sub-agents.md` "Set the auto-compact window for one subagent"; `prompt-caching.md` "Compacting the conversation". The trial: a `claude -p` session at 2.1.339 with a blocking hook (its log and transcript in this call's scratchpad, not kept). The scan of the subagent transcripts (`compact_boundary` `preTokens`, `postTokens`, request usage) and `.scratch/compact-log.jsonl` (3 safe points, 1 ceiling among workers; the orchestrator's one compaction at a safe point, 282,513).

## 2026-12-24 · The fourth interval review of `ferrum-view`'s S2
The consultant, kind `method`, called at the boundary after `S2, render (a), part 4` (9f2c1b7), where `tools/ledger.py add step` printed the review due at 1,114,858 tokens of worker runs since the third. The period's runs: `input (a)` part 3 (413,562 against 228,000), `render (a)` part 3 (303,164 against 208,000), `render (a)` part 4 (398,132 against 212,000), with M113 between them. Q39, a crate question this review takes because three runs had settled it, is decided in `docs/decisions/ferrum-view.md` "2026-12-24 · Q39".

**Escapes of the period, each read at the step that made it.**
- *Q37's missing row form* (made by my call on Q37, 2026-12-20; found by `render (a)` part 4's account). Q37 defined a row as a question or an order and required one for every unit reaching the platform through code not ported, and wrote no form for a unit whose dropped reach nothing kept reads. Parts 2 and 3 each wrote a "None kept" row so that check 5 passed and said nothing; part 4 said so. The cause is removed by Q39 (a `kept: false` row, which check 5 counts apart and fails with an item id). What parts 2 and 3 did, shaping a row to pass a check without saying it, is a kind of its own: the check passed and so hid the choice from every later reader. It is answered where it binds a spawned run, the `spec-auditor` definition ("A check is not a schema": a form of the run's own written to pass a check is raised as a question), since a definition is read at every spawn and a card section only by its run (M46).
- *Card, `webtest-composition.ts:6` sets `EDIT_CONTEXT = false`* (recorded against the orchestrator's `input (a)` part 3 section, 943dac2). The section gave the rule the plan gives (each test a case of D8's protocol where its result is what the change does), which is right; that the tests run the DOM path is a fact of the test file, which the run is there to read and which the orchestrator never reads (`docs/workflow/README.md` §2). The run found it before writing a row and wrote the probe the rule asks for. This is the worker's finding, not a defect of the card. Counted as a card escape, such findings would recur at every run, and each repetition would reopen a fix that cannot exist without the orchestrator reading sources. So §5 now records a card escape only where the card's writer held the fact (the plan, a decision, a tool's behavior or output). The row stays in the ledger as written; under the new text it would not have been written.
- *Card, the runner paragraph did not say that `spec_check` imports a chunk's `interp.ts` in Node* (found by `input (b)` part 1's account). A tool's behavior, which the writer holds: a card escape under the new text too, fixed at its cause in the header (bc238c5), so no later (b) run meets it. The failure showed itself at once ("KeyboardEvent is not defined").

**M112's gap: the steps of a chain** (`render (a)` part 4's account; `webtest-draw#08`, `#09`). M112 said a test row names the behaviors "whose result the case's assertions check, not those it only runs through to set up what it checks", and did not say where a step between the input and the asserted value falls. The run named the viewport behaviors on which `coordsAtPos(250)` having an answer depends. The answer follows from M112's own reason: a link is wrong only where a wrong result of the behavior would still pass the test, since that is the link that hides an unchecked behavior. So `docs/workflow/specification.md` §4 now states the test: on the case's input, an asserted value is computed through the behavior, so that a different result of it would make an assertion fail, at whatever depth. The run's reading is that reading. No S2 run left writes test rows; the S4 matchers that add behaviors to earlier rows (M112 item 2) read it from their cards. E253 measures the links at implementation.

**Sizing the parts left, under M113 item 5.** M113 sizes a part by the unit of work that is coherent and reviewable, and by the report line, no longer by the window. The parts left (`input (b)` parts 2 and 3, `render (b)` parts 1 to 4) are cut at file boundaries, each one model whose fixtures `spec_check --chunk` checks before the next part extends its interpreter. That is the coherent unit. Merging them would save a base of about 60,000 per merge and give one run of about a million tokens, compacting four times with M109's count still open, and with the orchestrator's review between parts gone. They stay as cut. The (b) figures stay: the seven (b) runs after the pilot came in at a median of 1.08 of their figures (layer 1.28, view 1.09, tooltip 1.02, extension 1.24, gutter 1.08, motion parts 1 and 2 0.92 and 0.96), within 0.9 to 1.1. The two runs at 1.8 were (a) runs, and no (a) run is left in this crate. The fourteen (a) runs after the pilot stand at a median of 1.38 of their figures, and the seven of `input` and `render` at 1.80. Two causes are visible in the timelines. A later part's reading before its first group is 130,000 to 190,000, where the figure's base is 38,000. And a compacted run's ledger tokens carry the compaction's restart. That is the end of S2's refit (E239), not a change now: one run outside its estimate reopens no figure (M62), and under M111 an overrun costs an account of about 5,000 tokens at the report line, which both runs gave and which read as progressing. If `input (b)` part 1 and the first `render (b)` part come in near the (a) runs of the same chunks, that is the DOM chunks' term for the refit, not a stop.

**Expectations.** E252 revised: both (a) runs after the change compacted at a safe point and read nothing again after it, but their first rows came at about 154,000 and 187,130, above the 150,000 I had set without measuring a later part's fixed reading. The order stays. E250 partial: 5 of 6 worker compactions at a safe point, the sixth spawned before the checkpoint instruction. New: E255 (the card escape rule and "A check is not a schema"), E256 (Q39). E231, E238 and E239 wait for the end of S2, E254 and M109's count for the end of S4.

**Alternatives weighed.**
- *Leave Q39 for the call before S3:* that call has many questions and reads them as a crate's, and the PRE_Q37 matchers would have read three examples of a made-up form as the convention.
- *A check that tells a "None kept" row from a question:* there is none. Whether a dropped reach feeds kept code is a reading, so the run that reads writes it as data, and S5 reads the rows (Q39 item 4).
- *Keep recording every worker finding as a card escape:* the class would grow at every run with no fix that removes its cause, and it would bury the card escapes that do show a writer's error.
- *Refit the (b) figures of `render` and `input` now from their (a) ratios:* one chunk's (a) ratio is not its (b) ratio, the (b) runs elsewhere sit within the band, and an estimate only places the report line.

**Confidence.** High on Q39's form and on the definition's rule. High on the chain criterion, which is M112's reason applied. Medium on the card escape rule's line between a fact the writer held and a source fact: a tool's output the orchestrator could have run but did not is on the writer's side.

**Reopens.** A card escape recorded under the new text whose fact was a source's (E255). A row shaped to pass a check found at S4 without a question from its run (E255). The S5 call finding a `kept: false` unit whose answer kept code reads (E256).

**Binding text.** `docs/workflow/README.md` §5 "Stop-loss", the *progressing* item (the card escape); `.claude/agents/spec-auditor.md` ("A check is not a schema"); `docs/workflow/specification.md` §4, the tests schema (the chain); Q39's binding text in its entry. Ledger: an escape of class `decision` (Q37's missing form), E250 partial, E252 revised, E255, E256.

**For the orchestrator.** Re-read `docs/workflow/README.md` §5 "Stop-loss" (the *progressing* item) before you record the next card escape. The card's S2 (a) header still says a context is compacted "at 300,000"; since M113 it is 400,000. No (a) run is left, but the S4 matchers read its schemas: correct that sentence. When you write the S4 matcher sections, bring to them the `kept: false` form of `raw/<c>-contracts.jsonl` (Q39) and the chain sentence of `docs/workflow/specification.md` §4 for the test rows they extend. Commit 2d91f49 carried your uncommitted escape row of the runner paragraph (ledger line 1354) with mine, so your next commit does not need it. Give this call's step row `review=method`.

**Checked against.** `sed -n '1340,$p' docs/progress/ledger.jsonl` (the period's rows) and `python3 tools/ledger.py report ferrum-view`. `python3 tools/ledger.py usage <transcript> --timeline` for agent-a8128d896e60018aa (`render (a)` part 3: g1 written at request 39, 137,530, appended with its progress at request 44, 154,756) and agent-a17e545027a0e83da (part 4: the probe for every group at request 48, 155,719; g1 at request 55, 187,130; the checkpoint at request 84, 266,294; after the compaction, reads of its own rows only). `.scratch/compact-log.jsonl`, allow decisions of agents a7268db7ad394304e (272,034), a8128d896e60018aa (256,662), a17e545027a0e83da (266,294), a118b083482e2f640 (292,172). `git show 943dac2` (the `input (a)` part 3 section). `docs/parity/ferrum-view/raw/render-tests.jsonl` rows `webtest-draw#08` and `#09`. The S2 table of `docs/parity/ferrum-view/plan.md` for the figures each ratio is taken against. `python3 .claude/hooks/guard.py paths consultant` on every path written: 0 outside.

## 2026-12-24 · The fifth interval review of `ferrum-view`'s S2; M114
The consultant, kind `method`, called at the boundary after `S2, input (b), part 2` (e231986), where `tools/ledger.py add step` printed the review due at 1,370,007 tokens of worker runs since the fourth. The period's runs: `input (b)` part 1 (509,440 against 320,000), `render (b)` part 1 (381,934 against 217,000), `input (b)` part 2 (478,633 against 326,000). `render (b)` part 2 runs during this call.

**M114: a position cm6 hands to a function the program supplies.** `docs/workflow/specification.md` §5 item 3 has always asked a positions row for every position that passes between the program and cm6, "results and callback arguments included", and §4 gave `where` only `arg` and `result`. So six rows of `view` and `input` wrote "callback", which no check reads, and `gutter` (two rows) and `render` part 1 (one) wrote "result", which makes `tools/chunk_checks.py` watch the op's return value, a function, from which `collectNumbers` reads nothing. Either way these positions were in no check, and the behaviors whose outputs hold them were not held to an astral input. These are the values a Ferrum client receives (viewport ranges, line ranges, selection heads), where D1's conversion happens, and a fixture replayer converts them through these rows (§4: "It is what the replayer converts positions through"). A gap there passes every check and conformance in silence, so it is decided now, before the parts left write more of them.

*Decided.* `where` gains a third value, `callback`: a number cm6 passes to a function the op makes, or that the function reads from what cm6 passes it, which reaches the output through what the function records. A position such a function returns to cm6 is `arg`, since it enters cm6 as data from the program. The function hands each such number to `Program.passed(op, value)` (`tools/cm6/program.ts`, new) where it records it. `passed` returns the value, and collects its numbers into the run's watched numbers when the op is watched. `chunk_checks.py` check 2 watches the ops of `callback` rows as it watches those of `result` rows. The schema, the card's S2 (b) header (which `input (b)` part 3 and `render` parts 3 and 4 read), the plan's T3 paragraph and the row of `tools/README.md` say so. Rows and sites written before this decision are brought to the form by each chunk's S4 matcher, which already writes the fixtures and positions rows a run shows missing. `render` (b) part 2's are among them, since it was spawned before. `gutter`'s were brought to it here, as the tool's trial.

*Trial* (M105: a reference sharing none of the tool's inputs). On `gutter`, with `fn.lineMarker` and `fn.widgetMarker` handing `[line.from, line.to]` and `[b.from, b.to]` to `passed` and their two rows relabelled `callback`, the reference was a reading of `fixtures/gutter.jsonl` alone: the fixtures whose outputs hold a `["lineMarker", from, to, …]` or `["widgetMarker", name, from, to, …]` entry (7 of 192: F0029 to F0032, F0045, F0046, F0048). Before the change, 32 fixtures were positional and F0029 to F0032 and F0045 were not. After it, 40 were, all 7 of the reference among them. The other three new ones (F0038 to F0040) output a count equal to a position, Q30's coincidence. 28 flagged behaviors became 31, and the three new ones have no astral fixture (`view.defaults.B1`, `view.gutterView.updateGutters.B1`, `view.GutterConfig.lineMarkerChange.B1`), so the gap was real and `spec_check --chunk gutter` fails on them until `gutter`'s matcher. `spec_check --chunk gutter`: 192 replayed, 0 outputs differ, regenerated identical, so `passed` changes no output. The same reading found the marker id `"L" + line.from` (`oracle/cm6/gutter/interp.ts`, `fn.lineMarker`), a position inside a string, which no positions row can convert. The card now says a position reaches the output as a number, and `gutter`'s matcher changes that id. A replayer would have shown it as a failing astral fixture, so it was not a silent error.

*Alternatives.* A field path in each row that the check follows into the logs: it would also remove Q30's coincidences, but a stale or wrong path drops a real position from the check in silence, which is Q30's reason against it. Watching the ops that read a log out (`log.take`): every number of every log, geometry included, would be matched, with many more coincidences, and the check would still not know which op's function wrote it. Relabelling the rows `result` and leaving the check as it was: the check would watch a function and see nothing, as `gutter`'s rows showed.

**Escapes of the period, each read at the step that made it.**
- *Check gap, medium: positions handed to client functions in no check* (made by the positions schema of `docs/workflow/specification.md` §4, which I keep, against its own §5 item 3; found by `render (b)` part 1's account, M114). Fixed at its cause above. Severity medium: hidden, and found before any implementation read the rows.
- *Tool, low: the browser ops `input.wheel` and `input.touch` added to `tools/cm6/page.ts` (6511c39, the orchestrator) without the headers of the browser chunks that name them*. Every browser chunk whose interpreter header did not name the two failed `spec_check`'s "ops not named in the header" from then on. Only `view`, `input` and `render` had been checked since, and their headers named them. Found here, by `spec_check --chunk gutter`. The cause is the convention that each chunk names in its own header the ops the page registers for every chunk, so one new page op breaks every chunk. `tools/cm6/replay.ts` now accepts a browser op named in `page.ts`'s header, where each is documented once, and `page.ts`'s header says so. After the fix, gutter: "not named in the header 0".
- *Card, low: `spec_check` imports `interp.ts` in Node* (bc238c5). Recorded by the orchestrator, fixed at its cause.

**The (b) runs of the DOM chunks against their figures.** 1.59, 1.76 and 1.47, a median of 1.59. The fourth review had said that if the first (b) runs of `input` and `render` came in near those chunks' (a) runs (a median of 1.80), that would be the DOM chunks' term for S2's refit, not a stop. That is what happened. Where the tokens went, read on `render (b)` part 1's timeline: a context of 185,000 before the request that wrote its interpreter (request 46 at 199,066, part 1's 95 ops), much of it other chunks' interpreters and generators read as models (`input`'s, `gutter`'s, `view`'s `gen-2.ts`), and `tools/cm6/program.ts`, `page.ts` and `browser.ts`. The figure's write term is 400 a behavior, and these runs wrote many fixtures and ops per behavior (`input` part 2: 316 fixtures for 87 behaviors). Two runs passed their report line. Each account named card causes, one fixed (bc238c5) and one raised as M114. That is what the line is for, so moving it later by refitting the three parts left would have cost both findings. *Decided:* the figures and cuts of the parts left stay. The refit, with a DOM term from fixtures and ops per behavior, is made at the end of S2 from all of `input`'s and `render`'s (b) runs (E239). Q30's coincidences also stay: `input` part 1 met them with 21 mixed-text reruns. Excluding small numbers from the match was weighed and rejected. A behavior that outputs position 0 in its ASCII fixture still produces positions, and its astral fixture is where the unit shows.

**Expectations.** E239 partial (the three runs above). E250 partial: 7 of 8 worker compactions at a safe point since M110, the eighth spawned before the instruction. E251 partial: two accounts, each naming a card cause, resumed at about 16,000 and 53,000 of further run, each stretch writing its remaining items. E254 partial: the five compactions logged after M113 all at a safe point, the largest context 292,172. New: E257 (M114).

**Confidence.** High on M114's form: it is the schema the brief already implied, and the trial shows the check seeing exactly what a reading of the outputs sees. High on the header fix. Medium on keeping the figures: it rests on the report line's accounts having been productive in two of two runs.

**Reopens.** A `callback` row found at S4 whose op's interpreter never hands its field to `passed`, or a `result` row on an op that returns a function (E257). A report line that fires on a run with nothing to report.

**Binding text.** `docs/workflow/specification.md` §4 (`where`); `tools/cm6/program.ts` (`Program.passed`, `Language.watched`); `tools/chunk_checks.py` (check 2 and its docstring); `tools/cm6/replay.ts` and `tools/cm6/page.ts` (the header of the browser ops); `tools/README.md` (the `chunk_checks.py` row); `docs/parity/ferrum-view/plan.md` "S2: the chunks" (the text classes) and "S4: what changes for this crate" (the matcher's M114 work); `docs/parity/ferrum-view/cards/spec-auditor.md`, the S2 (b) header; `docs/parity/ferrum-view/oracle/cm6/gutter/interp.ts` and `raw/gutter-positions.jsonl` (the trial, kept). `docs/workflow/questions.md`: M114 removed. Ledger: two escapes, E239, E250, E251 and E254 partial, E257.

**For the orchestrator.** Re-read the card's S2 (b) header (the positions sentence) before spawning `input (b)` part 3. Its section needs nothing more: its `spec_check --chunk input` sees no new flag until `input`'s matcher adds `passed` to `ext.clipFilter`. When `render (b)` part 2 reports, merge its callback rows as they are. Write the M114 form into the `render (b)` part 3 and part 4 sections only through the header they read. `spec_check --chunk gutter` now fails on three behaviors until `gutter`'s S4 matcher, by design. Give this call's step row `review=method`.

**Checked against.** `sed -n '1359,$p' docs/progress/ledger.jsonl` (the period's rows); `python3 tools/ledger.py report ferrum-view`; `python3 tools/ledger.py usage <transcript> --timeline` for agent-a94ba288be3c67bf9 (`render (b)` part 1). The transcript of agent-a118b083482e2f640 (`input (b)` part 1, its account on the coincidences: "small numbers (0, 1, 2)"). `.scratch/compact-log.jsonl` (decisions after 2026-12-24T12: 113 block, 5 allow: safe point, largest 292,172). `tools/chunk_checks.py` `text_classes` and `returned`, `tools/cm6/program.ts` `Program.op`, `collectNumbers` and `Language.evaluation`, `tools/cm6/replay.ts` `chunkReport` (`opsNotInHeader`), `tools/cm6/page.ts` `browserOps`, all read before changing them. The trial's runs: `chunk_checks.text_classes` on `gutter` before and after (sets in this call's scratch directory), the reference script over `fixtures/gutter.jsonl`, and `python3 tools/spec_check.py ferrum-view --chunk gutter` twice (before and after the header fix: "regenerated gutter: identical", "0 outputs differ", then "not named in the header 0"). `grep` of `where` across `tools/` (only `chunk_checks.py` reads it). `python3 .claude/hooks/guard.py paths consultant` on every path written: 0 outside.

## 2026-12-24 · Q40 and M115: a page state cm6 reads is set by the runner, and a partly reached behavior names what it leaves
The consultant, kind `question ferrum-view`, holding the review of the method due after `S2, render (b), part 4`. Q40 (`docs/parity/ferrum-view/questions.md`, raised by the orchestrator) and M115 (`docs/workflow/questions.md`) both came from the reports of `input (b)` part 3 and `render (b)` part 4, and one answer settles both.

**The questions.** Q40: branches cm6 takes on Android (`EditContextManager`, built only when `window.EditContext && browser.android`, `mirrors/cm6/view/src/domobserver.ts:87`; the Android branch of `applyDOMChangeInner`, `domchange.ts:193`) and under a visual viewport smaller than the window (`docview.ts:559`) got no golden value: 19 `input` rows hold only a `golden_note`, and `render`'s `view.DocView.scrollIntoView.render.B6` has fixtures that never reach the true side. M115: a behavior reached on some branches only was written in two forms by two runs of one card, fixtures with a note naming the rest (`input`) and fixtures alone (`render`).

**Decided.**
1. *A state of the page that cm6 reads is set, not noted.* `docs/workflow/specification.md` §5 item 3 already allowed a `golden_note` only "for what no run of the page can produce", and `docs/parity/ferrum-view/plan.md` S2 already said that "no `golden_note` stands for a gap of the tools at S3". A user agent, `navigator.vendor`, a visual viewport, a window's size are what the runner can set (`Emulation.setUserAgentOverride` is already how `tools/cm6/browser.ts:48-55` `PLATFORMS` sets three platforms; `layer`'s run set iOS's vendor with a script before load, `docs/parity/ferrum-view/oracle/cm6/layer/probe-ios-shim.ts`). So these notes stand for a gap of the tools, which the rule in force already excludes; what was missing is a sentence that says so and the runner support. §5 item 3 now says it; property 6 of `plan.md` "The browser" now covers each value of a `browser.ts` flag an in-scope branch reads, a visual-viewport op and a resize op; a note on that ground must cite the run that tried and failed.
2. *A partly reached behavior keeps both fields.* Its fixtures stay, and its `golden_note` names each unreached branch as `` `<file>:<line>` `` with why no run reaches it (`input`'s form). `render`'s form hides the gap from everyone who reads the row; `input`'s shows it. `tools/spec_check.py` will take such a note as the reason a coverage site owes (§8 item 1), so the reason is written once, on the row S3's test writer and conformance read, not again in `verification.md`.
3. *Who does it.* A step T7 (orchestrator, after S3, before S4) widens the runner and changes `spec_check` (a note accepted as a site's reason; `--chunk` prints the chunk's unreached sites that have neither note nor entry); each chunk's S4 matcher gives fixtures to the behaviors whose notes rest on a state T7 makes settable and to the sites its list shows, and narrows or removes the notes its fixtures answer.

**Why it matters, for whom.** D8 (`.claude/rules/decisions.md`) puts input semantics in Ferrum's core with a text-input protocol shaped like EditContext and the Android mapping under a flag the surface gives. `EditContextManager` is cm6's own implementation of that shape: its rows are the closest cm6 comes to the protocol Ferrum's core must give, and with a note only, their expected values would come from cm6's test assertions, which Q40's author did not find for them. A missing golden value there is the hidden kind of error: conformance compares against the specification, and a behavior with no expected value passes whatever Ferrum does. The same holds, with less weight, for the iOS, Firefox and Safari branches and the on-screen-keyboard scroll, which the first consumer's desktop surfaces do not take but a later mobile or web surface does.

**What a fixture under a spoofed flag means.** A page in this Chromium that says it is Android runs cm6's Android branches against Chromium's DOM, not Android's. That is not a limit for Ferrum: the fixture records what cm6 computes from the flag and the events it receives, and Ferrum's core computes from a flag its surface gives (D8) and from the layout fake built from this page's metrics (property 2), never from a real Android DOM. What no page here gives (Android's real input method, `Input` events Chromium would not send to an `EditContext`) stays a note, citing the run.

**Alternatives.** *Keep the notes and take expected values from cm6's tests*: the rule in force already rejects it for a tools gap, and for `EditContextManager` it leaves D8's core without values. *A fixtures run of its own per chunk before S4*: a fresh run per chunk re-reads the chunk's interpreter and card, which each matcher reads anyway, and the matcher already reads every note-only behavior against cm6's code (`plan.md` S4). *`render`'s form, coverage alone showing the gap*: coverage is whole-package and comes at S4 item 1; until then, and to any reader of the row, the gap is silent. *Reasons only in `verification.md`*: two places for one reason, and the one the test writer does not read.

**Confidence.** High on the rule: it is the reading the brief and the plan already had, made explicit. Medium that every state can be set: whether a text update reaches `EditContextManager` through the `Input` domain or a dispatched `TextUpdateEvent`, and which emulation shrinks the visual viewport, are T7's trial to show; a state it cannot set keeps its note with the run cited, which is the rule working, not failing.

**Reopens.** A T7 trial that shows a state cannot be set (that branch's note stands). A matcher's fixture under android whose output differs from what a cm6 test assertion on the same path expects (it would mean the spoofed page is not cm6's Android path).

**Binding text.** `docs/workflow/specification.md` §5 item 3 and §8 item 1; `docs/parity/ferrum-view/plan.md` "The browser" property 6, the step T7, "S4: what changes for this crate" (the matcher) and the S4 figure; `docs/parity/ferrum-view/cards/spec-auditor.md` S2 (b) (the note's form).

**Checked against.** `tools/spec_check.py:578-607` (the coverage block: sites per `file:line` and kind, the `## Coverage` search by backticked `file:line`, which T7 extends to notes); `tools/cm6/browser.ts:48-55` (`PLATFORMS`, `UA`, read 2026-12-24); `mirrors/cm6/view/src/browser.ts` whole (the flags and the fields each reads: `userAgent`, `platform`, `vendor`, `maxTouchPoints`, `documentElement.style`); the golden-note rows of every `raw/<chunk>-behaviors.jsonl`, listed by a scan of their notes on 2026-12-24 (input 31, layer 5, view 5, tooltip 3, render 2, motion 1, extension 1, of which every row naming android, iOS, Firefox, Safari or a resize is in the matcher's list); `python3 .claude/hooks/guard.py paths consultant` on the plan, card, brief and tool paths (0 outside). The trial's facts (Chromium 156 here gives `window.EditContext` a function and `visualViewport` an object) are Q40's probe, not mine; the trial of T7 re-runs them.

## 2026-12-24 · The sixth interval review of `ferrum-view`'s S2, at the end of S2
The consultant, kind `question ferrum-view` holding the review of the method, called at the boundary after `S2, render (b), part 4` (7513e6e), where `tools/ledger.py add step` printed the review due at 1,042,395 tokens of worker runs since the fifth. The period's runs: `render (b)` part 3 (303,881, 0.98 of its estimate), `input (b)` part 3 (410,689, 1.43), `render (b)` part 4 (327,825, 1.12). None reached its report line; each compacted once, at a safe point (M110, M113). S2 is complete with them.

**Where the tokens went.** `input (b)` part 3 wrote 314 fixtures for 75 behaviors (its note), about four a behavior, the rate that put the DOM chunks' (b) runs above their figures since part 1; the two `render` runs came in near theirs. Nothing in the period read again what a run had read, and no run stopped at its report line. The tokens went to fixtures, which is what the step is for.

**Defects of the period, each traced to the step that made it.**
- *Card, medium: a partly reached behavior in two forms* (M115). Made by the S2 card and `specification.md` §5 item 3, which spoke of a behavior wholly reached or wholly unreached; found by the orchestrator in two reports. Fixed at its cause in "Q40 and M115" of this day.
- *Plan, medium: a page state cm6 reads noted as something no run can produce* (Q40). Made by my property 6 of `ferrum-view`'s plan, written from the branches I had in view (the three desktop keymaps), not from every flag of `browser.ts` an in-scope branch reads; the plan's own rule against a tools gap at S3 was applied only to ops a card names. Found by the orchestrator. Fixed at its cause in the same entry. The class repeats the shape of the pilot's wheel and touch ops (an op the page lacked became a note), which M108 answered for ops a card names; this time the answer is the general one: a state the runner can set is never a reason, and coverage, not a reading, shows what is left.

**The data-determined part.** Which branches no fixture reaches is a join of V8 coverage with the behaviors, not a reading: T7 gives `spec_check --chunk` that print, and a `golden_note` naming a site as `file:line` becomes the site's reason, so S4's matchers start from a list instead of each row's text, and the reason is written once.

**S2 against its figures (E239, refuted).** The runs after the pilot: (a) median 1.38, (b) median 1.105. Split by kind of chunk, the refit held where it was fitted (non-DOM: (a) 1.16, (b) 1.08) and missed the DOM chunks ((a) 1.80, (b) 1.43), whose browser-gated code and fixtures per behavior the pilot (`decoration`, `heights`) did not show. S2 is done, so the lesson goes where it still prices work: S4's matchers of `render` and `input` take 1.3, the DOM (b) median over the others' (E259); their listers are priced on their (a) runs' measured reading, which already carries it. For a later crate whose chunks split this way, the pilot holds one chunk of each kind.

**Expectations.** E231 confirmed (175 skeleton entries, 0 on a `DROP` unit). E236 confirmed. E238 confirmed (`spec_check --chunk decoration`: 333 replayed, 0 differ, regenerated identical, the timeout fixture present). E239 refuted, as above. E242 refuted in its second half (notes on states the page lacked stood at S3), replaced by E258. E247 confirmed. E249 partial (no row with an empty list; the delta's part open). New: E258 (Q40 and M115), E259 (the DOM factor of S4's matchers).

**Confidence.** High on the classification of both defects: the texts that made them are cited. Medium on the factor 1.3: a ratio of medians over seven runs each, for a step (the matcher) whose work differs from a (b) run's.

**Reopens.** The S4 matchers of `render` and `input` above 1.15 of figures priced with the factor, or the others' below 0.9.

**Binding text.** `docs/parity/ferrum-view/plan.md` (the S4 figure); the ledger rows (two escapes, seven results, E258, E259).

**Checked against.** `python3 tools/ledger.py report ferrum-view`; the S2 step rows of `docs/progress/ledger.jsonl` and their notes' ratios, read by a script on 2026-12-24 (the medians above recomputed from them, a continuation with its stopped run); `python3 tools/spec_check.py ferrum-view --chunk decoration` run 2026-12-24 for E238; the skeleton join for E231 run over `raw/*-skeleton.jsonl`, `raw/functions.jsonl`, `raw/units.jsonl`; `python3 tools/spec_check.py ferrum-view --no-run` for E236 and E249.

## 2026-12-24 · The first interval review of `ferrum-view`'s S4
The consultant, kind `method`, called at the boundary after `S4, input lister, part 2`, where `tools/ledger.py add step` printed the review due at 1,470,658 tokens of worker runs since the sixth review of S2. The period's runs: S3 and T7 (orchestrator, not measured), eight blind listers (decoration 158,368, 1.06 of its estimate; heights 134,755, 0.54; layer 117,596, 0.87; view 148,988, 0.89; render part 1 190,168, 1.71; input part 1 127,107, 0.68; render part 2 147,305, 0.89; input part 2 151,775, 1.07) and the layer matcher (294,596, 1.09). The decoration matcher was running, past its report line, and is not judged here.

**Where the tokens went.** 1,176,062 to the listers, 294,596 to the one matcher merged. The listers' median is 0.89 of their figures, so their rule holds; render part 1's 1.71 is the one outlier, and its cause is traced (its account: the card named no mirror for `style-mod` and `@codemirror/state`, which it searched for), fixed in the card. Against S2 (a) over the same chunks the listers cost 0.47 of the median run (E228, partial: 0.6 at most expected). The layer matcher settled 55 entries: 28 by fixtures already there, 27 by new ones, no new behavior, no wrong entry, two texts corrected.

**What a reader recovered that a tool could join.** Two places where a matcher rebuilt by reading what data already held, each found from the runs' notes and measured on the committed files:
- *The pairing's dimensions were grouped by item, and the behaviors that run a dimension's line are often another item's.* The lister rule places a unit with no row of its own under the item whose result it computes, and S2's (a) runs filed the same unit's behaviors under the item they judged; the two need not agree. Joined on `raw/functions.jsonl` (the smallest unit holding each dimension's `cm6` line, and the behaviors of any chunk with a range of at most 3 lines touching it or one inside it), the dimensions none of whose item's behaviors cite their unit while another item's do are 14 of 90 in `decoration`, 37 of 82 in `heights`, 8 of 38 in `layer`, 20 of 80 in `view`, 20 of 49 in `render`, 34 of 102 in `input`. The layer and decoration matchers compensated by reading: their `settled` entries name other chunks' behaviors (`view.EditorView.coordsAtPos.B2`, `view.baseTheme.B1`), and the render part 2 section told its matcher to read the unit's behaviors too. A matcher that read only the printed list would see fixtures that cross a dimension on other code and could settle it as crossed: an error nobody would see. **Changed:** `tools/blind_pair.py` (ii) prints, per dimension, first the behaviors of any item citing the unit that holds its line (named by file, line and symbol), then the item's other behaviors; `--check` and `--settled` are unchanged. Tried on `render`: `view.cm6.295`'s dimension at `buildtile.ts:432-434` now lists `view.TileUpdate.run.render.B1` to `B3` (item `view.cm6.014`), which the item grouping left out; `--settled` on `layer` passes as before; 11 dimensions of `render` and `input` whose lines are in `@codemirror/state` (outside `raw/functions.jsonl`) print no unit and their item's behaviors, as before. The defect is the plan's: its paragraph "The pairing" said "per item", which I wrote without joining it with the lister rule that places units by result (escape, class `plan`).
- *A matcher's reach of a coverage site was read from its report, not from its run.* `spec_check --chunk` printed the owed sites from the committed `raw/coverage.jsonl`, which only the full run rewrites, so the card told the matcher to name in its report the fixture that reaches each site (the orchestrator's escape of class `card`, a guard). But a `--chunk` run already measures the chunk's coverage. **Changed:** `tools/spec_check.py` with `--chunk` and a run takes off the owed list each site in a file its run's coverage holds where that run leaves no site, and says how many. Tried: `--chunk layer` prints 0, "less the 12 this run reaches", the 12 the layer matcher reported reaching with F0244-F0257 and F0286-F0289; the control, `--chunk heights`, whose fixtures the full run of T7 already measured, prints 14 "less the 0 this run reaches", T7's count for the chunk. The card's instruction to name the fixture becomes unnecessary; the orchestrator removes it, since the card holds its uncommitted merge of the decoration matcher.

**Card escapes (E255, partial).** The four of the period each name a fact of a tool or of the method that the card's writer held (the printer's columns, the question path of the S2 sections, `--scope`'s reach for `render`, where `--chunk` coverage comes from), so E255's first half holds to here. Six of the crate's twelve card escapes share one cause: a section described an output, or a file's setup, without the run that shows it. Each cost a few requests and was found by the runs' own reports, which is the loop of `docs/workflow/README.md` §5 working, but four listers spawned at once met the printer's defect four times. **Changed:** a line in `.claude/skills/ferrum-run/notes.md`: before the first spawn of a section of a new kind, the orchestrator runs every command the section tells its worker to run first, for one unit and for each unit unlike it, and reads the output against what the section says of it.

**What is not changed.** The lister and matcher rules (no refit inside a step: the stage's end refits from the median); the listers' questions, which the orchestrator appends to the chunk's file and which go to `questions.md` at the join (two of them shown by a cm6 run, input-q17 and render-q16, as a lister may when the source does not settle a result); the matchers already run, whose `settled` entries rest on runs. Whether item 2 in this form pays for itself (layer: no new behavior from 55 entries) is read at the end of S4 over every chunk, not from one: a check that finds nothing on a chunk S2 left complete is the result wanted, and only the count over ten chunks can say whether a cheaper list (the dimensions a tool can print from the skeleton and the platform reads) would give the same.

**Expectations.** E228 partial (0.47). E255 partial (four of four card escapes name a held fact). New: E261 (the unit grouping), E262 (the yield of item 2, read at the end of S4).

**Confidence.** High on both tool changes: each replaces a reading with a join whose inputs are committed, tried on real data, and leaves the checks it does not touch as they were. Medium on the notes line: it would have caught four of the six, not the question path or a test file's setup.

**Reopens.** A dimension a later matcher settles wrongly because a behavior citing its unit was listed and misread (the grouping then misleads rather than helps); a `--chunk` run that takes off a site the full run then reports unreached.

**Binding text.** `tools/blind_pair.py`, `tools/spec_check.py` and their rows in `tools/README.md`; `docs/parity/ferrum-view/plan.md` "S4: what changes for this crate", the paragraph "The pairing"; `.claude/skills/ferrum-run/notes.md`, its last line; the ledger rows (one escape, two results, E261, E262).

**Checked against.** `tools/blind_pair.py` `pair` and `settled_check`, and `tools/chunk_checks.py` `ranges`, read before the change; the dimension counts above from a script over `raw/<c>-blind.jsonl`, every `raw/<c>-behaviors.jsonl` and `raw/functions.jsonl` at 948e9be with the decoration matcher's uncommitted writes; `tools/spec_check.py` `main`, its coverage block (the report of a `--chunk` run, written to the committed file only without `--chunk`) and the owed list; `python3 tools/spec_check.py ferrum-view --chunk layer` and `--chunk heights` run 2026-12-24 after the change; `python3 tools/blind_pair.py ferrum-view render`, `input` and `layer --settled` after it; the S4 step rows of `docs/progress/ledger.jsonl` for the ratios, and the S2 (a) rows for E228.

## 2026-12-25 · M116 · A resumed worker's lines are set by the watcher from its own measure
The consultant, kind `method`, in the second interval review of `ferrum-view`'s S4.

**Question.** After a resume at a report line, `--report <its size + 0.5 e> --stop <its size + e>` was read two ways: the context of the run's last request (`ledger.py usage --timeline`) or the watcher's size, which adds every fall of the context, that is what a compaction dropped (`tools/ledger.py` `sizes`, M60). The `view` matcher was resumed from the first (179,166) when the second was 462,000; its flag was written at its first request and it stopped 25,000 tokens later with its rows unwritten (W95).

**Decision.** "Its size" is the watcher's: the measure the ledger records, the watcher compares, and M111's "0.5 e further" is counted in. The figure is no longer read by anyone: `python3 tools/ledger.py watch <agent id> --estimate <e> --resume` reads the worker's size from its transcript when it starts and sets `--report` at that size plus 0.5 e and `--stop` at it plus e, printing both. An explicit `--report` at or below the size is still refused (the guard of 0a2600f), and its message now names `--resume`. `docs/workflow/README.md` §5 "Stop-loss" and `.claude/skills/ferrum-run/SKILL.md` item 7 name the command instead of the arithmetic.

**Why.** The escape was a figure computed by hand from one of two numbers the tools print. A guard stops the wrong number after it is typed; a tool that computes the lines removes the step where it was typed, which is the cause (README §7 item 1). The context alone would be the wrong measure even if read consistently: for a run that compacted it is below what the run has read, so the extra M111 allows would be counted from a figure the ledger never records, and every resume of a long run (each compacts under M113) would get lines the watcher crosses at once.

**Alternatives.** Writing in the skill and README which figure is meant: still arithmetic by hand, and a skill's text reaches a running orchestrator only at its next invocation (M46); the tool reaches it at its next call. Measuring lines from the context instead and changing the watcher to compare contexts: it would make the watcher's measure differ from the ledger's, which every estimate and ratio is in.

**Confidence.** High: the change replaces a computation by hand with the same computation in the tool, on the measure every other figure uses.

**Reopens.** A resumed worker whose `--resume` lines are crossed at its first request (a size the tool reads wrong), or a resume watched with explicit lines after this commit.

**Binding text.** `tools/ledger.py` `watch` (its docstring and usage line) and its row in `tools/README.md`; `docs/workflow/README.md` §5 "Stop-loss", the item *progressing*; `.claude/skills/ferrum-run/SKILL.md` item 7. M116 removed from `docs/workflow/questions.md`.

**Checked against.** `tools/ledger.py` `sizes` and `watch`, read before the change. Tried after it on the finished `view` matcher's transcript (agent `ab10f2916414f84d7`): `watch … --estimate 308000 --resume` printed `resumed at 549,968: --report 703,968 --stop 857,968` (549,968 is the run's ledger row) and waited; `--resume` with `--report` given, `--resume` without `--estimate`, and an unknown agent id each exit 1 with their message; explicit `--report 333000 --stop 487000` exits 1 naming the size 549,968 and `--resume`.

## 2026-12-25 · The second interval review of `ferrum-view`'s S4
The consultant, kind `method`, called at the boundary after `S4, view matcher` (5627a4b), where `tools/ledger.py add step` printed the review due at 1,235,928 tokens of worker runs since the first review of S4. The period's runs: the render listers parts 3 and 4 (131,890, 0.98 of its estimate; 129,778, 0.93) and the input lister part 3 (164,645, 1.12), which complete both chunks' blind lists; the heights matcher part 1 (259,647, 0.92) and the view matcher (549,968, 1.79). The decoration matcher (465,193, 1.62) merged at the start of the period. Running at this call: the input and render matchers part 1 and the heights matcher part 2 (resumed at its report line, progressing). M116, the orchestrator's escape of the period, is decided in its own entry of this day.

**Where the tokens went.** 426,313 to the three listers, within their rule (median 0.98). 1,274,808 to the three matchers judged here, against figures that priced them at 1,165,000 under the plan's first matcher rule. With the layer matcher, the four merged matchers came in at 0.92, 1.09, 1.62 and 1.79 of that rule, median 1.36. The overrun is work, read in the notes: decoration's probes that load side-effect modules before cm6 and three regenerations of its fixtures; view's 61 fixtures under five platforms, a compaction, a usage-limit cut and M116's flagged resume (about 25,000).

**Card escapes, each traced.** Two of the three of class `card` name a fact a matcher's report or run had already shown before the next matcher was spawned: a fixture's `behaviors` naming another chunk's behavior fails `spec_check --chunk`, and a behavior added after a generator ran means running the generator again (the decoration matcher, which ended at 23:21 and was merged at 23:26 on 2026-12-24; the view matcher and the heights matcher part 1 were spawned at 23:31 from the card of a4c377d). The third, `--no-run` failing on a generator `order.json` names before the run writes it, follows from the orchestrator adding the name before the spawn. The step that made them is the orchestrator's merge, which carries a report's facts into the card by hand (`docs/workflow/README.md` §5 "Context"); parallel matchers spawned from one card meet such a fact each in turn. All three are facts of a tool's failure, met at that failure. **Changed:** `tools/spec_check.py` says each where it fails: the relation check counts the fixtures naming another chunk's behavior and says that a fixture names only its chunk's own (an S4 matcher puts another chunk's in the entry's `settled.behaviors`); the generator check says that a generator a run is to write fails there until the run writes it; the regeneration check says that a fixture's id, item, behaviors and output are its generator's, to be run again from the file cut back, never edited. Tried in a tree of HEAD (`tools/at_commit.py`, the changed tool carried): a `layer` fixture given `view.Decoration.B1` and an `order.json` naming a missing `gen-s4-x.ts` fail `--chunk layer --no-run` with both messages; a key added by hand to `F0001` fails the full `--chunk layer` (2m49s) with the third. The card keeps its sentences, which spare a run the failure; the messages carry the facts to every run and to the next crate, whose cards are written fresh.

**What the matchers found (E226, E262).** Of the 12 behaviors the four matchers added, 11 cite a skeleton entry of their chunk (a range of at most 3 lines holding a branch line of `raw/functions.jsonl`): decoration 4 of 5, view 7 of 7. E226 expected none, on the premise that a behavior naming every entry leaves no result of an entry unstated. The matchers show otherwise: an entry named by one behavior can hold results on input classes nobody ran (the `y`, `i`, `m` and `u` flags of `MatchDecorator`, an empty match, a phrases change), which is W41's class, and the dimension pass of S4 item 2 is what found them. The join is kept: what it checks (every branch named, so that the pairing and coverage read citations) holds; what E226 claimed of it does not. E262's threshold is already met: four of four matcher chunks settled entries by new fixtures, and three gained a behavior or a corrected text (layer 2 corrected, decoration 5 new and 3 corrected, view 7 new and 4 corrected); heights part 1 none.

**The matcher figure, refit.** The plan said the T7 terms were to be refit at the first matcher's row; that was not done, and the first matcher came in near its figure. Four runs now show a bias, not a spread: the median 1.36 is outside 0.9 to 1.1, the band at which `docs/workflow/README.md` §5 refits a kind's figure. The plan's rule priced the work by what a matcher reads; the four runs follow what it settles. Fit on them: 100,000 plus 4,000 an entry the pairing prints for the run's files plus 1,000 a coverage site of those files, which gives the four runs 0.89 to 1.14 of their sizes (layer 0.89, decoration 0.90, heights part 1 1.02, view 1.14, view's including M116's resume). Both counts are printed by tools the orchestrator runs before the card (the notes line of the first review of S4), so the estimate is a count, not a reading. The factor 1.3 for `render` and `input` stays, as the hypothesis E259 measures, now against this rule. The step's figure is unchanged: with the listers left at their rule and the matchers at about 1.36 of the first rule, S4 items 1 and 2 stay under one and a half times it. The three matchers running keep the estimates they were spawned with.

**Expectations.** E226 refuted (11 of 12). E262 partial (its threshold met by four chunks of ten). E259 revised: the render and input matchers spawned after this commit are measured against the refit rule. New: E263 (M116), E264 (the refit), E265 (the messages).

**Confidence.** High on the classification of the card escapes (timestamps and commits cited) and on the messages (each tried on a defect made on purpose). Medium on the refit: four runs and two coefficients, the view's run carrying waste of the orchestrator's; it is a centre for a rule whose spread is the work's.

**Reopens.** The matchers spawned after this commit at a median outside 0.9 to 1.15 of the refit rule; a card escape after this commit whose fact one of the three messages states.

**Binding text.** `tools/spec_check.py` (the relation, generator and regeneration checks' messages); `docs/parity/ferrum-view/plan.md` "Steps, in order", the row "S4, items 1 and 2", its matcher term; the ledger rows (three results, E264, E265).

**Checked against.** `tools/spec_check.py` `main`, the relation check (`not_listed`, `mine_ids`), the generator check and the regeneration check, read before the change, and the trial above; `tools/blind_pair.py`, its docstring (what it prints and where), for the entry count; the S4 step rows and escapes of `docs/progress/ledger.jsonl` from line 1411; the transcripts' first and last timestamps of agents `a7cf27a71d2eb8f7b` (decoration matcher), `ab10f2916414f84d7` (view) and `a4d7a5687517c50c7` (heights part 1), and the decoration matcher's final report; E226's count by a script over the behaviors each matcher commit (428ed17, db376f8, be8ac04, 5627a4b) adds against the previous commit of the file, joined with the `branches` of `raw/functions.jsonl`; the refit's residuals computed from the four rows' tokens, the entries their notes count (55, 104, 36, 89) and their coverage sites (12, 2, 10, 26).

## 2026-12-25 · M117 · A file that every chunk's rows share is written only by the run of every chunk
The consultant, kind `method`, in the third interval review of `ferrum-view`'s S4.

**Question.** `tools/spec_check.py` wrote the whole of `raw/fixture-ops.jsonl` on every run with a replay, also with `--chunk`: the rows of the chunks it replayed from its run, every other chunk's as the working file held them. With four matchers running, each run rewrote the file, and the `view` matcher's merge (5627a4b) committed 45 `render` rows that the running `render` matcher's `spec_check` wrote between the orchestrator's composing the file and its commit. The orchestrator guarded the merge with a new tool, `tools/stage_chunk_ops.py`, which stages HEAD's rows plus the merged chunk's in the index only (581960b).

**Decision.** A run with `--chunk` writes nothing to `raw/fixture-ops.jsonl`; only a run without `--chunk` writes it, from every chunk's files. The `--chunk` run still checks everything its replay reports (ops without kinds, ops not named in the header, the rest), prints that it did not write the file, and computes the count of ops without a row of `raw/replay.jsonl` from its own run's rows and the file's rows of the other chunks. `tools/stage_chunk_ops.py` and its row in `tools/README.md` are removed: with nothing writing the file during S4, a merge commits it as HEAD holds it. The join's full run of `spec_check`, which its trial already runs before the join, writes the file from the final chunk files, and the join's commit holds it (`plan.md`, the row "Join").

**Why.** The defect is a lost update on a shared derived file, and it has two forms, of which the escape showed one. A merge could take another chunk's unmerged rows (what 5627a4b did); and two `--chunk` runs overlapping would each read the other chunk's old rows and the later writer would put them back, losing the earlier writer's new rows with no message (deduced from `main`'s read-then-write of `ops_path`, not observed). The guard handled the first form at each merge and not the second, and it was one more step for the orchestrator at every merge, done by hand. The cause is in the tool: the whole-file write from a partial run dates from `ferrum-state`'s step A (384e7ae, 2026-11-13), when chunks ran one at a time, and became a race when `ferrum-view`'s plan let chunks' runs overlap (S2's batches, then S4 by Q41) under the rule "No two runs of a batch write one file", written without reading what the tool writes. It is the same rule the tool already follows for `raw/coverage.jsonl`, which only the full run rewrites (the first interval review of S4). No reader needs the file before the join: its readers are `spec_check`'s own count of ops waiting for `raw/replay.jsonl` (which does not exist before S5), `tools/spec_facts.py` (S5) and `tools/impl_check.py` (implementation), each found by a search of `tools/`, the plan, the cards and the workflow documents for the file's name.

**Alternatives.** Keeping the staging tool: it guards one form of the race and leaves the other, and costs a step at every merge. Per-chunk files `raw/<chunk>-fixture-ops.jsonl` joined at the join: no reader needs the rows per chunk before then, and it would add a file to every chunk and a branch to the join for nothing a reader uses. A lock around the write: the read of the other chunks' rows happens minutes before the write, across the replay, so a lock would have to span the whole run and serialize the matchers.

**Confidence.** High: the change removes the write that raced, every reader of the file reads it after the join, and the count the `--chunk` run printed from the file comes from its run now.

**Reopens.** A step before the join that needs a chunk's ops rows in the committed file; a full run of `spec_check` made while chunk runs are still writing their files (it would write their unmerged rows, as the old merges did).

**Binding text.** `tools/spec_check.py` (its docstring and the write of `raw/fixture-ops.jsonl`) and its row in `tools/README.md`; `tools/stage_chunk_ops.py` and its row removed; `docs/parity/ferrum-view/plan.md`, the row "Join". M117 removed from `docs/workflow/questions.md`.

**Checked against.** `tools/spec_check.py` `main`: the read of `ops_path` keeping the rows of chunks not run, the write after the replay loop, and the count against `raw/replay.jsonl`, read before the change; `git log -S` on the partial read (384e7ae); the readers from `grep -rn fixture-ops` over `tools/`, `.claude/`, `docs/workflow/`, `docs/parity/ferrum-view/plan.md` and its cards. Tried after the change, on 2026-12-25: `python3 tools/spec_check.py ferrum-view --chunk layer` passed and printed that it did not write the file, whose mtime and sha1 stayed as before; `python3 tools/spec_check.py ferrum-state` (no `--chunk`) passed and rewrote its file with the same sha1, printing 0 ops waiting as `--no-run` does from the file; with the row `text/changes.inserted` removed from `docs/parity/ferrum-state/raw/replay.jsonl` on purpose, `--chunk text` printed `1 ['text/changes.inserted']` from its run's rows (the file restored after).

## 2026-12-25 · The third interval review of `ferrum-view`'s S4; M118
The consultant, kind `method`, called at the boundary after `S4, input matcher part 1` (5ca27ec), where `tools/ledger.py add step` printed the review due at 1,232,536 tokens of worker runs since the second review of S4. The period's runs, all three running at that review: the render matcher part 1 (281,853, 1.00 of its estimate), the heights matcher part 2 (459,551, 1.80) and the input matcher part 1 (491,132, 1.09). M117, the period's one escape, is decided in its own entry of this day.

**M118: a run that was running at the last review counts after it.** The question: the three runs that the second review saw running made this review due on their own. The count is right as it stands, and only a sentence is added to `docs/workflow/README.md` §7 item 2 so that it is not asked again. What the interval review is for is reading what finished runs produced and missed (their escapes, their notes against their cards), and at the second review none of the three had an outcome: their ledger rows, the 1.80 of heights part 2, and the merge whose escape is M117 all came after it. Counting a run by its spawn would let up to four runs' outcomes, about 1.2 million tokens here, wait for the next due review unread. Parallelism changes how often a review falls due in wall time, not the ratio to the work: since the first interval review of `ferrum-view` (the S2 pilot review), the ten calls that held a review of the method cost 2,570,252 tokens against 14,999,911 of worker runs, 0.17 (a script over the step rows of `docs/progress/ledger.jsonl`, the pilot review and the call on the maintainer's directive M110 and M111 counted among the ten). What keeps that ratio worth paying is what the calls changed: each of the eight interval reviews of `docs/decisions/method.md` from the first of S2 changed a tool, a check, a card or the plan (the sixth only a figure of the plan), and several closed a kind of error nobody would have seen (the first of S4, a pairing that hid other items' behaviors; this one, a lost update, M117). Whether the reviews still change something as S4 ends is measured (E267), and the end-of-stage review weighs the interval from that count; lowering it now would rest on one boundary.

**Where the tokens went.** 1,232,536 to the three matchers. Against their spawn estimates (the first matcher rule, times 1.3 for `render` and `input`): render part 1 1.00, input part 1 1.09, which is what E259 expected of that factor (a median of 0.9 to 1.15); heights part 2 1.80, its overrun traced in its account to the generator rerun its card did not name (classified at the second review) and to 22 entries settled by new fixtures. Read against the refit rule of the second review, which they were not priced by (a deduction from their notes: entries printed 83, 54 and 49; coverage sites of their files 3, 0 and 52, from each note's owed count before and after its run), they come in at 0.50, 1.45 and 1.09. The refit is not revisited: three runs priced by another rule, with residuals of both signs, do not show a bias, and E264 measures the runs spawned after the refit. The spread has a visible source, which the end-of-stage refit reads: an entry a behavior already states costs a matcher little (render part 1, 73 of 83), one that needs new fixtures much (heights part 2, 27 of 54 by new fixtures or behaviors), and which kind an entry is is the matcher's output, not a count a tool prints before the card.

**Escapes.** One: M117, traced to `tools/spec_check.py`'s whole-file write from a partial run (384e7ae), exposed when the plan let chunks' runs overlap, and fixed at that cause; the orchestrator's guard, `tools/stage_chunk_ops.py`, is removed with it.

**What the matchers found (E262, partial).** Render part 1: 4 new behaviors, 5 entries settled through a correction or a note, 1 wrong entry. Heights part 2: 2 new behaviors, 1 correction, 2 wrong entries. Input part 1: 8 new behaviors, 4 corrections, 1 wrong entry. Seven chunks or parts of ten with matchers run so far; every matcher but heights part 1 gained a behavior or a correction.

**Expectations.** E259 partial (the two runs priced by it at 1.00 and 1.09). E262 partial. New: E266 (M117, in its entry) and E267 (the yield of the interval reviews).

**Confidence.** High on M118: the count follows what a review can read. Medium on leaving the interval at 1,000,000: the ratio of 0.17 is paid for by changes each review made, and E267 is what would show it is no longer.

**Reopens.** E267's count; an interval review whose period holds no escape, no open method question and no expectation at its point.

**Binding text.** `docs/workflow/README.md` §7 item 2, the sentence on the count; the ledger rows (two results, E267). M118 removed from `docs/workflow/questions.md`.

**Checked against.** `tools/ledger.py` `review_due` (the count from the last step row with `review=method`, by row order), read before deciding; the step rows of `docs/progress/ledger.jsonl` from line 1426 for the period and its ratios, and from the S2 pilot review for the ratio 0.17; the headings of `docs/decisions/method.md` from 2026-12-20 for what each review changed; the three matchers' notes for the entries, coverage sites and findings quoted.

## 2026-12-25 · The fourth interval review of `ferrum-view`'s S4
The consultant, kind `method`, called at the boundary after `S4, extension matcher` (421c567), where `tools/ledger.py add step` printed the review due at 1,003,340 tokens of worker runs since the third review of S4. The period's runs: the tooltip lister (133,675, 0.73 of its estimate) and the extension lister (162,432, 1.06), whose lists complete those chunks' item 2 input; the render matcher part 2 (397,613, 1.43) and the extension matcher (309,620, 1.30), the first two runs priced by the refit of the second review. Running at this call, not judged: the tooltip matcher and the input matcher part 2 (both resumed after a usage-limit cut with their contexts, at 0.96 and 1.01 of their estimates when cut) and the gutter and motion listers. No escape was recorded in the period and no method question was queued.

**Decision: nothing in the method changes.** Each thing the period measured was read against what it is for, and none shows a defect or a cheaper way to the same evidence.

**The matcher figure.** The two runs priced by the refit came in at 1.30 and 1.43, both above E264's band. Read over the nine matchers merged in S4, against the refit rule (each run's entries and coverage sites from its note), the ratios are 0.53, 0.89, 0.90, 1.02, 1.14, 1.16, 1.30, 1.43 and 1.45, median 1.14. The entry count, the rule's main term, correlates with the runs' sizes at r = 0.42 (a least-squares line on the nine: 290,000 plus 1,700 an entry), and a flat figure at the median run (397,613) would have given the nine 0.65 to 1.38, a spread no wider than the rule's. So the two high runs are inside the spread the work has, not a new bias, and a third refit now, on two runs, would repeat the error of the second: that refit, made inside the stage on four runs against the rule that refits only at a stage's end (`docs/workflow/README.md` §5 "Budgets", M62), fitted coefficients the later runs do not bear out. It is left as it stands, because what an estimate does here does not need it better: a run past its estimate finishes its card (§5 "Stop-loss"), and the report line at 1.5 times the estimate, the one place a low figure costs a turn, was crossed by none of the nine under the refit rule. The remaining matchers are not priced low by it: render parts 3 and 4 hold 40 and 44 entries (the render part 2 note's count of entries outside its files), which the rule prices at about 310,000 and 330,000 before coverage sites. The step's figure holds: with the runs merged (5,407,655 tokens of S4 listers and matchers), the four running and six matchers left at about the median run, S4 items 1 and 2 come to about 9.1 million, 1.39 times the 6.5 million first priced, within the one and a half times the second review said it would stay under. The end-of-stage refit reads all the matchers, and what the spread follows (an entry a behavior already states against one that needs new fixtures, the matcher's output) is its question, not this review's.

**Where the matchers' tokens went.** Read in the render part 2 matcher's timeline (`ledger.py usage --timeline`, 142 requests): the card, the harness headers and the chunk's interpreter to request 22 (about 104,000), the pairing's entries and the behaviors they name, fixtures and probes written, a compaction at request 61 (at 250,269, a checkpoint) after which it read again `buildtile.ts`, `rangeset.ts` and its own generator (requests 62 to 80, about 45,000), and the two runs of `spec_check --chunk render`. Bash results were 540,717 characters of its 611,688. Each of the four matchers whose transcripts were read (render parts 1 and 2, extension, input part 1) read `tools/blind_pair.py` for what `--settled` requires, two of them again after their compaction: about 3,000 to 10,000 tokens a run, under 3% of it, for what the card and the tool's docstring already state. Not changed: a further sentence in the card would cost every reader its length to spare a few requests, and what the runs looked for (which entries a behavior's citation already settles) is in the docstring they also read. The compaction and what it costs a run is M109's question, decided at the end of S4.

**The extension lister's two questions,** which the orchestrator did not append, holding them settled by D14 and already stated by rows: read, both rows state the facts (`view.buildKeymap.B2`, `any` called twice for a key made before the binding; `view.ViewPlugin.of.B1`, a new source per call, with its probe), and D14 settles both (a callback is called the number of times cm6 calls it; a type cm6 compares by identity is compared by pointer). The orchestrator applied a decision in force and recorded its reading in the row's note, which is how a worker is asked to treat a choice decisions already settle (`CLAUDE.md` "Raising a question").

**What the matchers found (E262, partial).** Render part 2: 2 new behaviors (one, the nesting of two equal block wrappers in the reverse of list order, a result nobody had stated, through `RangeSetBuilder.addInner` and `heapBubble`), 9 entries settled by new fixtures, 0 wrong. Extension: 1 new behavior (the 1e9 sentinel of `ChangedRange.extendWithRanges`), 9 by new fixtures, one unit row corrected, 0 wrong. Eight of the nine matchers merged gained a behavior or a correction.

**Expectations.** E264 partial (two runs, 1.30 and 1.43, median 1.37, above its band so far; the nine against the rule, median 1.14). E262 partial. E265: no card escape in the period. E267: this review changes nothing but ledger rows, the first of the reviews it counts to do so.

**Confidence.** High that nothing here needs changing now: the figures come from the ledger rows and the transcripts, and the one candidate change (a refit) is refused by the evidence it would rest on. Medium that the matcher rule is no worse than a flat figure: nine runs.

**Reopens.** A remaining matcher crossing its report line under the refit rule; E267's count reaching two empty reviews.

**Binding text.** None; the ledger rows (two results).

**Checked against.** The step rows of `docs/progress/ledger.jsonl` from line 1435 (the third review) for the period; the nine S4 matcher rows and the entries and coverage sites their notes and the second and third reviews give (55, 104, 36, 89, 83, 54, 49, 31, 33 entries; 12, 2, 10, 26, 3, 0, 52, 13, 7 sites), the ratios and the regression computed by a script over them; the plan row "S4, items 1 and 2" of `docs/parity/ferrum-view/plan.md` for the rule; `python3 tools/ledger.py usage <transcript> --breakdown` and `--timeline` on agents `a43e504ed5ef0bfdd` (render part 2) and `a1782e3c73295ff69` (extension), and the `tools/` reads in the timelines of those and of `a5187d9a515f3f248` and `a467599e123f9edcc`; `tools/blind_pair.py` its docstring and `settled_check`; `docs/parity/ferrum-view/cards/spec-auditor.md`, its common matcher section and the remaining parts' sections; the two behaviors named, in `raw/extension-behaviors.jsonl`.

## 2026-12-25 · The fifth interval review of `ferrum-view`'s S4
The consultant, kind `method`, called at the boundary after `S4, tooltip matcher` (35c8113), where `tools/ledger.py add step` printed the review due at 1,153,960 tokens of worker runs since the fourth review of S4. The period's runs: the gutter lister (124,213, 0.72 of its estimate) and the motion lister (160,090, 0.57), the last two listers of the stage; the input matcher part 2 (423,017, 1.02) and the tooltip matcher (449,413, 1.20), both cut once by the usage limit and resumed in their contexts with `watch --resume`, neither reaching its report line. Running at this call, not judged: the matchers of render part 3, input part 3, motion part 1 and gutter.

**The escape, read where it was made.** One, of class `card`: the common matcher section listed what a matcher reads again in every row of its chunk (a `golden_note`, a text a run corrected) and not a `hazards` entry, so `view.tooltipConfig.combine.B1` kept a hazard saying no fixture platform takes the iOS side after the matcher's own F0352 and F0353 did. Read in 35c8113: the section's write list and its list "Also, for every row of your chunk" now name a `hazards` entry, and the row's hazard now says the iOS side is taken on the ios page (F0352, F0353). The cause was the card's list, a fact its writer held, so the fix is at the cause and E255's reading of card escapes holds for it. Not a tool's: whether a sentence says that no fixture reaches a branch is prose. The class has no other member: a scan of my own over the `stack`, `consumer_values` and `cost` fields of every `raw/<c>-behaviors.jsonl` for a statement of what no fixture, page or platform reaches found none, and the orchestrator's scan of every `hazards` entry at the fix found no other stale one. What the fix cannot reach is a matcher that read its card before 35c8113. The plan now has the orchestrator scan that chunk's `hazards` at its merge and resume the matcher for a stale one, as it resumed the tooltip matcher (`docs/parity/ferrum-view/plan.md` "S4: what changes for this crate").

**tooltip-q10, decided in its own entry** (`docs/decisions/ferrum-view.md` "2026-12-25 · tooltip-q10"). The orchestrator brought a crate question here because it concerns the form check 5 asks of every chunk. It shows a gap in the rows already written, not only in the rows to come. A row names whole units, and nothing records which reach of a unit through code not ported the kept logic reads: the tooltip row of `view.cm6.217` does not name the fixed-mode origin `readMeasure` reads from `fixedRange`. The answer is a field, `via`, which check 5 joins with the pairs it already computes (118 in ten chunks), and four runs after the last matcher write it, about 700,000 tokens, before the join. It is the friction of `docs/workflow/evolution.md` §3 "a reader recovering what a writer knew": the S5 call would otherwise read 118 call sites for a fact a producer writes while reading them.

**The matcher figure (E264, partial).** The two matchers of the period come in at 1.02 and 1.20 of the refit rule. The four priced by it so far are at 1.02, 1.20, 1.30 and 1.43, median 1.25. As at the fourth review, the figure is not refit inside the stage: no run crossed its report line, and the end-of-stage refit reads all of them. The step's projection holds at about 9.1 million for S4 items 1 and 2: 6,564,968 merged, four running and two left at about the median run. The contracts via runs are a step of their own, with their figure in the plan.

**The listers.** All ten listers have run. The two of the period came in at 0.72 and 0.57, below the estimate as the tooltip lister (0.73) did, and the lister figure prices no further run in this stage. The end-of-stage review reads the ten against it for `ferrum-language`'s S4.

**What the matchers found (E262, partial).** Input part 2: 1 new behavior (`view.handlers.mousedown.B7`), 19 entries settled by new fixtures, 1 wrong entry with its row narrowed (`view.eventBelongsToEditor.B3`). Tooltip: 5 new behaviors, 14 entries by new fixtures, 2 wrong entries, 1 text corrected (`view.tooltipPlugin.constructor.B2`). Ten of the eleven matchers merged gained a behavior or a correction.

**Expectations.** E264 and E262 partial (ledger rows). E265 holds for the period: its card escape names the hazards list, none of `spec_check`'s three messages. E267: this review changes a tool, the plan and the brief. E268 is new (in the tooltip-q10 entry).

**Confidence.** High on the escape's reading and on the scan: both are of the committed files. Medium-high on the via runs' worth (the tooltip-q10 entry says why).

**Reopens.** A matcher spawned after 35c8113 whose merge leaves a hazard its fixtures make untrue (the card fix would then not bind). A remaining matcher crossing its report line under the refit rule.

**Binding text.** `docs/parity/ferrum-view/plan.md` "S4: what changes for this crate" (the scan of `hazards` at the merge of a matcher whose card predates 35c8113); the ledger rows (two results). The rest is in the tooltip-q10 entry.

**Checked against.** The step rows of `docs/progress/ledger.jsonl` after the fourth review (the four runs and the escape); `git show 35c8113` on `docs/parity/ferrum-view/cards/spec-auditor.md` (the two lines naming `hazards`) and the row `view.tooltipConfig.combine.B1` of `raw/tooltip-behaviors.jsonl` at HEAD; a script over every `raw/<c>-behaviors.jsonl`, its `stack`, `consumer_values` and `cost` matched against `no fixture|not reached|no run reaches|unreached|cannot be recorded|no page|no platform` (0 rows); the four matchers' notes for the ratios and findings; the fourth review's figure of 5,407,655 tokens merged, plus the period's four rows.

## 2026-12-25 · The sixth interval review of `ferrum-view`'s S4; M119
The consultant, kind `method`, called at the boundary after `S4, input matcher part 3` (7a6a128), where `tools/ledger.py add step` printed the review due at 1,206,126 tokens of worker runs since the fifth review of S4. The period's runs: the gutter matcher (425,425, 1.48 of its estimate, resumed once at its merge for the hazards scan), the render matcher part 3 (327,039, 1.05) and the input matcher part 3 (453,662, 1.05); and the motion matcher part 1 (240,626, 1.29), whose row went in before the fifth review's but whose outcome that review did not read (M118), read here. Running at this call, not judged: render part 4 and motion part 2, the last matchers. No escape was recorded in the period.

**M119: where a coverage entry goes before `verification.md` exists, and what gates it.** The orchestrator found that the card and the plan have it write a `verification.md` `## Coverage` entry from a matcher's report line, that the file does not exist, and that the entries reported so far (`tile.ts:231`; `input.ts:790`, `:794` to `:797`, `:860`, `:865` to `:868`) sit only in step notes. Read in `tools/spec_check.py`, the gap is wider than a missing file. The whole run checks the entries only once the section exists (`coverage_entries` returned None and the run printed "not checked"), and `--chunk` prints a chunk's owed sites without failing, as it must, since a matcher's entry is written after its run. So nothing in the plan failed on an unreached site with no reason: the join waited on `--chunk` alone, and its trial compares the whole run's failures before and after, whatever they are. A check that passes because the file it reads is missing is the error nobody sees. Run against the committed `raw/coverage.jsonl` (stale since T7, 1,045 sites), the check shows two further facts. 719 sites lie in units disposed `DROP`, outside every chunk's scope, so no matcher was ever shown them, and nobody was planned to give them their reason. And 13 lie in no unit at all, so no scope holds them: the field initializers of the kept `EditContextManager` (`mirrors/cm6/view/src/domobserver.ts:559` to `:574`) and a top-level statement on Safari 26 (`mirrors/cm6/view/src/dom.ts:309`). Decided:
- `tools/spec_check.py` fails on an unreached site with no reason also while `verification.md` or its section does not exist (`coverage_missing`). Tried on real data: `ferrum-state` passes as before (13 sites, all in its section); `ferrum-view` fails, naming the sites; a copy with a section naming two sites drops exactly those two, and a site named under another heading is not counted.
- A site that no unit of any chunk's scope holds and a unit out of scope by a `DROP` holds (its own line in `raw/units.jsonl`, or every row reaching it disposed `DROP`, as `chunk_checks.scope` reads them) has its reason in that disposition, and is counted, not listed (`dropped_sites`). The reason is data the dispositions recorded, and item 3 of `docs/workflow/specification.md` §8 reads every `DROP` against its premise; 719 entries written by hand would copy it. Tried: 719 sites so; 0 when the tool is made to read no `DROP`; `ferrum-state`, which has no `raw/functions.jsonl`, is not touched. A site in no unit keeps its reason owed, because nothing says it is code not ported. That is the case of the 13.
- The orchestrator writes each matcher's coverage entry at the merge, in its commit, creating `verification.md` at the first with that section only. The eleven already reported are written before the next merge. After the last matcher it runs the whole check, before spawning the contracts via runs. Each site still without a reason goes to a `spec-auditor` run of its file's chunk, beside the via runs, whose card is the matcher's coverage item. The join waits on the whole run's coverage line at 0. Placed there, those runs add no wait: the via runs write only contracts rows, which coverage does not read, and the whole run rewrites `raw/coverage.jsonl` and `raw/fixture-ops.jsonl` only when no matcher runs (M117).
- Alternatives that lost. Keeping the entries in the step notes until item 3 makes the file: the gate would still pass on absence at the join, and the 13 sites would reach S5 unseen. Having each matcher write the entries itself: its card's write list holds only its chunk's files, and `verification.md` is shared across chunks, which is M117's lost update again. Making `--chunk` fail on an owed site: a matcher could never pass its own check for a site only an entry covers.

**The hazards scan (c22b8ef) at its three merges.** At gutter, render part 3 and input part 3, it found one stale hazard: `view.gutterView.syncGutters.B4` said, as a deduction, that cm6's height map builds no `Range` part without a widget, and it does (F0215, F0216). Its result ("gets nothing") was already right, so the scan corrected a claim of reach, not a behavior. It is the prediction of the fifth review (a card read before 35c8113), so it is not a new escape. Motion part 1 had no scan at its merge; motion part 2, whose card postdates the fix, does the common section's hazards work for every row of the chunk. A scan of every chunk's `hazards` for statements of what nothing reaches finds 48. Most are D11 or D12 notes. The few that call a branch unreachable by deduction (`view.TileBuilder.updateBlockWrappers.render.B1`, `view.HeightMapGap.forEachLine.B1`, among them) carry no hidden error. If no fixture reaches the branch, it is a coverage site, and the check now asks its reason. If fixtures do reach it, the error shows: code that drops the branch as dead fails those fixtures. Not changed.

**The matcher figure (E264, partial).** The four runs read here come in at 1.29, 1.48, 1.05 and 1.05. The eight priced by the refit rule so far run from 1.02 to 1.48, median 1.25, above E264's band. No matcher is left to price, so nothing changes now, and the end-of-stage refit reads all of them, as the fourth and fifth reviews said. Gutter's 1.48 includes its resume for the scan, which its estimate did not price, and settled 46 entries with no new behavior: the run with the lowest yield for its size so far. S4's listers and matchers have used 8,011,140 tokens in 30 runs. With the two running at about the median ratio, items 1 and 2 come to about 9.0 million, inside the 9.1 million the fourth review projected. The contracts via runs (about 700,000) and the coverage runs come on top.

**The chunk questions.** render-q27 (`DocTile.blockTiles` reads the breakAfter of the composite it returns to) is a result of cm6's code that D11 reproduces unless a decision allows otherwise, and no fixture waits on it. input-q28 (character bounds outside the rendered viewport) is a question of D8's protocol, which S5 shapes. Both wait for the S5 call, as do motion-q9 and the rest of the chunks' questions.

**What the matchers found (E262, partial).** Motion part 1: 1 new behavior. Gutter: 3 rows corrected, 1 hazard narrowed. Render part 3: 2 new behaviors, 2 wrong entries. Input part 3: 1 new behavior, 1 row corrected, 98 fixtures from `EditContext` runs. Fourteen of the fifteen matchers merged gained a behavior or a correction.

**Expectations.** E269 is new (M119). E264 and E262 are partial. E267: this review changes a tool and the plan.

**Confidence.** High on M119's gate and its DROP rule. Both rest on the committed data and on the tool's trial, and the rule takes as a reason exactly what the dispositions already say. Medium on the leftover count E269 bounds: the committed coverage is stale, and only the whole run after the last matcher gives the number.

**Reopens.** The whole run after the last matcher lists more than 60 sites, or item 3's verifier finds an unreached site of kept code with no reason; a `DROP` that item 3 overturns, whose sites would then come back owed.

**Binding text.** `tools/spec_check.py` (`coverage_missing`, `dropped_sites`, its docstring) and its row in `tools/README.md`; `docs/parity/ferrum-view/plan.md`, "S4: what changes for this crate" (where and when the entries are written, the whole run after the last matcher, the coverage runs) and the Join row's precondition; `docs/progress/ferrum-view.md` "Next, in order"; the ledger rows (E269, two results). M119 is raised and decided here, so the next id in `docs/workflow/questions.md` moves on by one.

**Checked against.** `tools/spec_check.py` read at `coverage_entries`, the whole run's coverage block and the `--chunk` block (owed sites printed, never failed); `tools/chunk_checks.py` `scope`, `unit_chunk`, `dropped` and `load`; `docs/parity/ferrum-view/raw/coverage.jsonl` at HEAD (1,045 sites), the chunks' `raw/<c>-behaviors.jsonl` and `docs/parity/ferrum-state/verification.md` "## Coverage", through scripts in the run's scratch directory (`coverage_missing` and `dropped_sites` called on both crates; the 719, 271, 13 and 280 counts printed by them); `mirrors/cm6/view/src/input.ts:785-800`, `:855-870`, `domobserver.ts:556-576` and `dom.ts:305-311` for the sites named; the four matchers' step rows in `docs/progress/ledger.jsonl` (lines 1448, 1453 to 1455) for the ratios and findings; `git show 5c06e5a` on `raw/gutter-behaviors.jsonl` for the hazard before and after; a script over every chunk's `hazards` for the 48 statements; `python3 tools/check_refs.py` clean.

## 2026-12-25 · The seventh interval review of `ferrum-view`'s S4
The consultant, kind `method`, called at the boundary after `S4, render matcher part 4` (e362934), where `tools/ledger.py add step` printed the review due at 1,231,766 tokens of worker runs since the sixth review of S4. The period's runs: the motion matcher part 2 (573,781, 1.36 of its estimate, resumed once after the extension correction to rewrite a hazard), the render matcher part 4 (523,513, 1.45), both cut once by the usage limit and resumed in their contexts, and the extension row correction (134,472, 1.29), a run the orchestrator wrote from motion's report. Every matcher of S4 item 2 is merged. Running at this call, not judged: the whole `python3 tools/spec_check.py ferrum-view` of M119.

**The escape, read where it was made.** One, of class `worker`: `view.getIsolatedRanges.extension.B3`, written by S2 `extension (a)`, said that two adjacent marks of one direction, "in one set or in two", are "therefore not merged". Its probe cases and fixtures ran touching marks only, and the claim about every pair was a deduction stated as a fact, which `docs/workflow/specification.md` §2 rule 4 asks to be marked. Motion's F0287 showed overlapping marks merging, and the correction's 45 fixtures (F0196 to F0240) show it within one set and across sets. The escape row's cause said that the S4 extension matcher did not read the row again because it rested on a probe. That is not what the data show, and the row is corrected. The matcher read it: its blind list's dimension "nested and adjacent isolate ranges" (`mirrors/cm6/view/src/extension.ts:313-314`) was settled as already stated by B3 and B4 on F0136 and F0137 (touching, one direction) and F0139 (overlapping sets of different directions). None of those crosses marks of one direction that overlap. So item 2 missed it within the chunk, and caught it across chunks by a fixture of motion's that used isolates.

What would an unseen instance of this kind cost? A behavior with fixtures whose text says more than they cross passes every check. The implementer ports cm6's code, which the row cites, and would get this case right. But a decision at S5 reads the text (extension-q2 is one), and so does a written test where no run shows the behavior: the "decision resting on a false fact" of `docs/workflow/README.md` §1. No tool can show it, because whether a case is crossed is a judgment about the claim. The next reader of rows is item 3's verifier, which re-runs three fixtures per item and does not read a text's claims against its cases. Decided: item 3 also reads each case a sampled behavior's text states a result for against the fixtures and probe cases it cites, and runs one none crosses that is not marked as a deduction. A wrong result is high, an unmarked right one low. This costs item 3 a reading of texts it already holds and a run per uncrossed case. It also gives the rate the end-of-stage review needs to decide whether `ferrum-language`'s S2 card and its matchers' "already stated" settlement need a change (E270). Changing those now, on one instance found among about 1,000 settled entries, would rest on no rate.

**Who corrects a row of another chunk.** The card's matcher section said that a matcher writes no other chunk's rows. It did not say what a matcher does when its fixture shows another chunk's row wrong. Motion's matcher put the finding in its report and in a hazard of its own row (`view.MarkDecorationSpec.bidiIsolate.B2`). The orchestrator wrote a one-row card section for extension and ran it, then resumed motion to rewrite the hazard, which the correction had made stale (10,050 tokens). The procedure was right, and it is now written where every later run of the kind reads it: `docs/workflow/specification.md` §8 item 2. The finder writes none of that chunk's files and nothing about the finding in its own rows, settles its own entries with its fixture, and names the row, the case and what it shows in its report. The orchestrator gives the correction to one run with that chunk's write paths, under `**Redoes:**` the step that wrote the row, which reads again the chunk's rows that state the same claim. The escape is recorded at that run's merge. Alternatives that lost: the finder corrects the row itself, which needs that chunk's interpreter and generator (the correction wrote 45 fixtures in extension's generator) and breaks the write rule that keeps M117's lost update away; the orchestrator corrects it, which means reading sources a worker owns (`docs/workflow/README.md` §2). The coverage runs and the contracts via runs that come next are runs of this kind, so the orchestrator puts the rule in their cards.

**Motion's contracts reading.** The card had the matcher add a row "for each unit check 5 prints with none". Motion part 2 named the six `cursor.ts` units (`moveToLineBoundary`, `moveVertically`, `posAtCoords` and `InlineCoordsScan.scan`, `.scanText` and `.scanTile`) in rows 031, 032, 035 and 036 instead. Their questions already ask what those units read ("the position at each ...", "the rectangle at a text block's start or end ... during a vertical scan"). Read against the rows: the reading is right. A row's `units` say where its question reaches the platform (`docs/workflow/specification.md` §5 item 9), and a new row per unit would repeat "As view.cm6.035". The card's words were a sufficient way to satisfy check 5, not a ban on this one. The via runs then read every call of these units against the row's question. Nothing changes.

**The card's lister section.** No run left reads it. It leaves the card in the orchestrator's next card commit (`docs/workflow/README.md` §5 "Context"). The common matcher section stays while the coverage runs use its coverage item.

**The chunk questions.** extension-q2 asks whether Ferrum reproduces the split and merge of isolates as observed. That is D11's question for `view.cm6.071`, and the row and its fixtures record what cm6 does, so nothing in S4 waits on it. It goes to S5 with render-q27, input-q28 and motion-q9.

**Expectations.** E228 confirmed: the median lister was 0.49 of the median S2 (a) run. E262 confirmed: every chunk gained a behavior or a corrected text, as did 16 of 17 matchers, for 9,242,906 tokens of S4 item 2 in all, 1.42 times the 6.5 million first priced. E264 refuted: the ten matchers priced by the refit came in at a median of 1.30, and the rule is replaced at the end-of-stage refit from all 17 matchers, for `ferrum-language`'s S4. It prices nothing more here but the coverage runs' fixed part. E255 and E265 are partial: no card escape in the period. E270 is new. E267: this review changes the brief.

**Confidence.** High on the reading of the escape and of the contracts rows: both rest on the committed rows and on the blind entry. High on the correction procedure, which ran once as written. Medium on item 3's new reading as the right place: it measures within a sample, and the rate decides what `ferrum-language` gets.

**Reopens.** Item 3 finding three or more high mismatches of the kind (E270). A coverage or via run that finds another chunk's row wrong and writes into it.

**Binding text.** `docs/workflow/specification.md` §8 item 2 (the correction of another chunk's row) and item 3 (the claims of a sampled behavior); the ledger rows (the escape's cause corrected; results for E228, E262, E264, E255 and E265; E270).

**Checked against.** `docs/progress/ledger.jsonl` step rows 1460, 1461 and 1463 and escape row 1462 for the period. `git show 62b2e34^` for B3 as written in S2 and its 45 fixtures. `raw/extension-blind.jsonl` lines 78 to 85 for the extension matcher's settlement of the dimension. `git show adfa99e` for the stale hazard. `raw/motion-contracts.jsonl` and `git show 766a2c9` on it for the units of rows 031, 032, 035 and 036 against their questions. `raw/extension-questions.jsonl` for extension-q2. A script over the S4 and S2 (a) step rows for the medians of E228, the tokens per chunk of E262 and the ten ratios of E264.

## 2026-12-25 · M122 · What the whole `spec_check` prints about branches
The consultant, kind `method`, at the call that reviews the method before `ferrum-view`'s S4 item 3.

**The question.** The join's trial compared the whole `python3 tools/spec_check.py ferrum-view` before and after the join "count for count". Three runs of the same inputs printed the same unreached lines, unreached branches and sites, wrote byte-identical `raw/coverage.jsonl` and `raw/fixture-ops.jsonl`, and differed by 1 to 3 in the total of branches of a few files, different files each time.

**The decision.** The total of branches is not a fact of the rows, and the tool stops printing it. Per file it now prints the lines unreached of the file's lines and the branches unreached. Its docstring and its row in `tools/README.md` say why the total is gone.

**Why.** A branch in this report is a block range that V8 reports, after the ranges of the realms a page leaves are merged by `@bcoe/v8-coverage` (`tools/cm6/browser.ts` `merger`, and c8 the same way over the pages' files). That library's `RangeTree.normalize` (the harness copy, `.harness/view/node_modules/@bcoe/v8-coverage/src/lib/range-tree.js:55`) joins adjacent child ranges of equal count, and V8 itself reports a nested range only where its count differs from its parent's. So the number of ranges depends on the counts, and the counts on how the programs fell across the four pages and their realms, which timing decides. An unreached range is different. It has count 0 in every realm that compiled its function, and it is filtered under a parent that has count 0 too. Whether it is listed then depends only on which functions ran at all, which is the same set in every run. That matches the three runs: every unreached site equal, only totals moving. The total of lines does not move. The report has one statement per line of the source (the `ferrum-state` run of this call printed `facet.ts` 579 of 579 lines, `text.ts` 583, the files' line counts). Nothing reads the branch total. No gate and no tool uses it, and a printed number that varies with timing is what made a comparison of the output fail on noise.

**Alternatives that lost.** Keeping the total and writing "except the branch totals" into every trial that compares the output. Each trial would repeat the exception, and a reader would still take the number for a count of the file's branches, which it is not. Making the total stable by running coverage on one page. That would make every whole run up to four times slower, to keep a number nobody uses.

**Confidence.** High that the total is no fact and that removing it loses nothing: no reader, and the sites are what the check fails on. Medium-high on the mechanism. I read the merge library's normalization, but V8's own reduction of ranges is not mirrored, and I state it from its documented behavior, not from its source.

**Reopens.** Two whole runs of the same inputs that differ in an unreached site, which would mean the merge is not exact for zero counts, and coverage itself would then be in question.

**Binding text.** `tools/spec_check.py` (the per-file line and its docstring); `tools/README.md`, the row of `tools/spec_check.py`.

**Checked against.** `tools/spec_check.py` read at the per-file loop (it computed `total_b` from the merged report's branch ranges, `merge_coverage` and `browser_coverage`); `tools/cm6/browser.ts` `merger` and `takeCoverage` (each realm's coverage merged as it is taken); `range-tree.js` `normalize` in the harness copy; the join's step row in `docs/progress/ledger.jsonl` (three runs, sites and files identical); a whole `python3 tools/spec_check.py ferrum-state` run with the changed tool (exit 0, the line totals equal to `wc -l` of `facet.ts` and `text.ts`, `raw/coverage.jsonl` unchanged in git); a search for readers of the printed line (`grep -rn 'branches unreached'` outside `mirrors/` and `dev/ptbr/`: only the tool and the question).

## 2026-12-25 · M120 · A coverage reason that becomes untrue fails the whole `spec_check`
The consultant, kind `method`, at the same call.

**The question.** The `extension` coverage run of S4 gave five sites the reason that no page of the runner reaches them: `mirrors/cm6/view/src/browser.ts:19`, `:21`, `:27`, `:29` and `dom.ts:309`, module-level platform reads decided by the user agents of `tools/cm6/browser.ts` `UA`. Nothing fails when that platform set changes and a page then reaches one of them. The run had also written a generator that writes no fixture and throws when a page's stamp would reach a site. The orchestrator left it out of the merge.

**The decision.** The whole run of `tools/spec_check.py` fails on a site that a reason table of `verification.md` `## Coverage` names and that the run reaches (`reason_sites`, `coverage_stale`). A reason table is one whose header's third column is `reason`, the form M119 gave S4's entries, and each row's site is read from its first cell. The guard generator is not adopted.

**Why.** The problem is wider than the platform set. Any reason in that section is a claim that no recorded run reaches a site. It can become untrue through a fixture added later, a generator changed, or a page or user agent added to the runner. In each case the whole run already computes the fact that disproves it: the site leaves `raw/coverage.jsonl`. So the check is a comparison of two lists the tool holds, for every entry and every cause, at the run every T-step and the join already make. The `input.ts` reasons of the same section ("no runner page is either engine") are covered too. The guard generator covered only the five sites. It encoded the platform condition a second time, in code that must be kept in step with `browser.ts`, and it was a form no generator had. It also fails at generation, which is the same moment the whole run's coverage fails now, so it adds nothing. The header rule keeps `ferrum-state`'s `## Coverage`, a table `| site | kind | outcome | evidence |` that records how 33 sites were settled (20 of them since reached by a fixture or dropped as artifacts), out of the check. Read as reasons, those rows would fail a finished crate on records that are right.

**Alternatives that lost.** The guard generator per site, for the reasons above. A note in the card or the plan telling whoever changes `browser.ts` to read the section. A rule nobody runs is what M120 found missing. Checking every `file:line` in the section rather than the first cell. That would read the sites a reason cites as evidence (`input.ts:527` in backticks would be taken for an entry).

**Confidence.** High. The check compares data the run computes, and it was tried on the committed data and on a defect made on purpose.

**Reopens.** A reason table whose first cell holds a range or several sites (the tool would miss them; the M119 form allows one site per row); a crate that needs a reason for a site the run reaches, which no case here has.

**Binding text.** `tools/spec_check.py` (`reason_sites`, `coverage_stale`, the whole run's coverage block, its docstring); `tools/README.md`, its row.

**Checked against.** `tools/spec_check.py` `coverage_entries` and `coverage_missing` (they read every backticked site of the section, for the missing check, and nothing compared the entries with the run); `docs/parity/ferrum-view/verification.md` (one table, `| site | kind | reason | reported by |`, 16 rows) and `docs/parity/ferrum-state/verification.md` (`| site | kind | outcome | evidence |`, 33 rows) at 9e76242. `coverage_stale` was called on the committed `raw/coverage.jsonl` of both crates: `ferrum-view` 16 sites read, 0 stale; `ferrum-state` 0 read. It was called with `dom.ts:309` removed from `ferrum-view`'s unreached set and returned exactly that site. The whole `python3 tools/spec_check.py ferrum-state` passed with the changed tool, printing 0 for the new line. The extension run's step row for the guard generator.

## 2026-12-25 · M123 · What the measured sample of a specification reads, how it is drawn and split
The consultant, kind `method`, at the same call.

**The question.** `specification.md` §8 item 3 drew at least 10% of the in-scope items, every `CONTRACT` item and every `DROP` row, and gave every sampled item every check, among them the case-by-case reading of each behavior (E270) and three fixtures re-run. In `ferrum-view` after the join that is 109 `CONTRACT` items with 919 of the 1,692 behaviors, plus a 10% draw of the rest, against a plan figure of 600,000 for one verifier. The brief did not say which checks a `CONTRACT` item gets, nor how a sample of that size is split.

**The decision.**
- The sample is drawn by a tool, `tools/spec_verify.py <crate> draw --seed <n>`, which writes `raw/verify-sample.json`. It takes ⌈10%⌉ of each chunk's in-scope items (20 at least in all), every row of `raw/contracts.jsonl`, every `DROP` row and every site of a reason table of `verification.md` `## Coverage`.
- Only the items drawn get every check of item 3. A contract row is read for its contract facts: its `question` against each platform read of the units it names, its `logic` against the lines that use each answer, its `fake` against the question, and each `via` entry at the unit's code with how the unit reaches it (the kinds of M121). A `kept: false` row is read for whether kept code reads what its units reach. A `DROP` row is read against its premise. A coverage reason is read against the code and the runner it cites.
- The three fixtures per item are run with the verifier's own calls to cm6, not through the chunk's generator or interpreter, which item 1 already replays.
- Each run writes one outcome row per subject and check to its own `raw/verify-<part>.jsonl` and passes `tools/spec_verify.py <crate> check --chunk <c>` before it reports. A drawn subject without its row fails it. `verification.md` takes its counts from that check.
- In `ferrum-view`, item 3 runs in two kinds. *Drawn* runs take chunks in the order `draw` prints them, cut where a run would pass 300,000; the first is the pilot. *Contracts* runs follow the four groups of the contracts via runs, the third with the `DROP` rows, each with its chunks' coverage sites. At most four run at once. The S5 call on D4 reads the contract outcome rows, after item 4's fixes, in place of reading every `kept: false` row against the code again.

**Why.** A `CONTRACT` item's behaviors are not riskier than a `CORE` item's: S4 item 2 matched them blind like every other, and item 1's checks hold them to their branches. What only a `CONTRACT` item has is its contract rows. They are the whole input of D3, D4 and D8 at S5, nine chunks' questions changed at the contracts via runs (E268), M121 showed `via` entries that are no call, and no tool reads a row's `question`, `logic` or `fake` against cm6. An error there is a false fact under a foundational decision, which nothing later shows: the design would ask the surface the wrong question and conformance would compare against it. So every contract row is read, and only for what it alone carries. The behaviors of `CONTRACT` items enter the full checks at the draw's rate, about a third of the items drawn as of the whole. Reading every contract row also does, once and with a recorded outcome, what the D4 bullet of the plan had the S5 call do by re-reading the code (Q39, tooltip-q10). A draw per chunk, not over the whole, keeps every chunk's runs and interpreter in the measurement. A tool draws because the draw is determined by data; the verifier keeps only the reading. The outcome rows and their check exist because a verifier that reads part of a large sample and reports as if it read the whole is an error nobody would notice. The three fixtures are run through the verifier's own calls because re-running them through the chunk's interpreter repeats item 1's replay and shows nothing a fresh context adds.

**Alternatives that lost.**
- Every `CONTRACT` item with every check: about 130 items and 1,000 behaviors, several million tokens by `ferrum-state`'s rate (1,000 a behavior, 10,000 to 15,000 an item). It buys a denser reading of behaviors that item 2 already matched blind, not of the contract facts.
- A 10% sample of contract rows: D4 counts the questions, and a row wrongly kept or wrongly `kept: false` hides a question, so a sampled rate does not bound what D4 rests on.
- One verifier for all of it: beyond one context without compactions, which carry more errors (M109).
- The sample written by the orchestrator in the card, as before: the same draw by hand, with no file a check can read.

**Confidence.** Medium-high on what is read; medium on the figures. The drawn terms (8,000 a chunk, 10,000 an item, 2,000 a behavior) are `ferrum-state`'s rates plus the case-by-case reading, and the pilot refits them. The contracts runs are priced like the contracts via runs, which came in at 0.53 to 0.97 of their figures (input 133,789 of 176,000; render 170,037 of 176,000; the third group 168,885 of 195,000; the fourth 81,926 of 156,000), but they read more per row (the units' lines and the `via` callees), so the rule was not lowered.

**Reopens.** The contracts runs finding no high mismatch in 196 rows: the next crate's contract rows would then take a sample. A high mismatch among `CONTRACT` behaviors that item 2 should have caught: §8 item 5 then draws a second sample, after the gap is closed. The pilot passing 1.5 times its figure.

**Binding text.** `tools/spec_verify.py` (new; its docstring holds the row); `tools/README.md`, its row; `docs/workflow/specification.md` §4 (the two files), §8 items 3 and 5, Appendix B (the verifier card); `.claude/agents/verifier.md` (its write paths); `docs/parity/ferrum-view/plan.md`, the row "S4, items 3 and 4", the paragraph "Item 3 draws its sample", the D4 bullet.

**Checked against.** `python3 .claude/hooks/guard.py paths verifier docs/parity/ferrum-view/raw/verify-p1.jsonl docs/parity/ferrum-view/raw/verify-sample.json` with the changed guard of `.claude/agents/verifier.md`: the first inside, the second outside, since the orchestrator draws. `python3 tools/spec_verify.py ferrum-view draw --seed 4201` on a copy of `docs/parity/ferrum-view/` at 5d909da: 37 items drawn of 318 in scope, 187 behaviors, 196 contract rows, 11 `DROP` rows, 16 coverage sites; the per-chunk terms it printed (decoration 68,000; extension 78,000; gutter 94,000; heights 126,000; input 146,000; layer 46,000; motion 76,000; render 60,000; tooltip 52,000; view 78,000), with 70,000 a run, `render` and `input` times 1.3 and the 300,000 cut, give five runs of 216,000, 290,000, 260,000, 270,000 and 200,000: 1,236,000. `check` on that copy with no outcome rows: 632 subjects owed, 632 without their row, exit 1. On an earlier copy at 9e76242, a complete `tooltip` part passed (36 owed, 36 rows), and three defects made on purpose each failed it (a `claims` mismatch without `uncrossed`, a contract row whose `via` kinds omitted an entry, a contract row with no outcome row). `reason_sites` is `tools/spec_check.py`'s (M120), so the draw and the stale check read the same sites. The ledger step rows of the four contracts via runs, for the contracts runs' price.

## 2026-12-25 · M121 · Pairs of the call graph that are no call at the unit
The consultant, kind `method`, at the same call.

**The question.** `tools/cm6/used_by.cjs` puts four kinds of edge into a unit's `calls` without telling them apart. They are: a call; a function named as a value (`tooltip.ts:142` `tooltipConfig.combine` naming `windowSpace`, which `readMeasure` calls at `tooltip.ts:308`); an instance passed where another type is expected, counted as calling each of its members that type has (`cache.add(tile)`, `buildtile.ts:399`); a call of a base member, counted as calling every override. `chunk_checks` check 5 builds its contracts pairs from `calls`, and the contracts via runs wrote pairs that are no call into rows' `via`. Ten such pairs were reported (nine in `render`, one in the fourth group); the other groups did not count theirs.

**The decision.**
- For `ferrum-view`: S4 item 3 reads every contract row's `via` at the unit's code and records in the outcome row how the unit reaches each entry, as `call`, `value`, `argument`, `override` or `other` (`tools/spec_verify.py check` fails on a contract row without a kind for each entry; M123). Where the row's question says the platform is asked at an entry that is no call, that is a mismatch. It is high when the place the platform is asked is then wrong, low for wording. Item 4 fixes it, and the S5 call on D4 reads the kinds. `via` keeps its pairs.
- For the tool: the edges are kept, since each is a way the unit's work can reach the platform. Each `calls` entry will carry its kind, and check 5 will print its pairs by kind. That change is made at the next crate whose specification runs `used_by.cjs`, at its checker step. It is tried on `ferrum-view`'s `raw/functions.jsonl` against item 3's recorded kinds (E275).

**Why.** None of the four edges is false: each names code that can run because of the unit, which is what check 5 exists to bring to a row. The defect is that a reader of `via` takes every entry for a call, and so may put the question where the platform is not asked. That is a fact under D4, and it is settled by reading the entry at the code, which item 3 does anyway for each contract row's question. Recording the kind there costs a word per entry. Changing the tool now would change `raw/functions.jsonl` and check 5's pairs under a stage whose via runs have passed, and buy `ferrum-view` nothing item 3 does not give. At the next crate, the kind is data the tool can compute at the edge it adds (`used_by.cjs` lines 397–402 and 419–421, with the `dispatch` of overrides), so it goes to the tool, and item 3's kinds become the trial data.

**Alternatives that lost.**
- Dropping the `argument` and `override` edges: that would hide reaches. An instance handed to code not ported is a way the platform gets asked, and a missing pair is an error nobody sees.
- Moving the pairs that are no call out of `via` now: a run per group over rows that item 3 reads anyway.
- Changing the tool now: argued above.

**Confidence.** High for `ferrum-view`'s part. Medium that kinds computed by the tool will match a reader's: the `value` kind needs the call elsewhere that reaches the platform, which the tool sees only where it is static.

**Reopens.** Item 3 finding a high `via` mismatch whose entry the kinds would not have flagged. The tool's kinds disagreeing with item 3's on more than a few entries in the trial.

**Binding text.** For `ferrum-view`: `docs/parity/ferrum-view/plan.md`, the paragraph "Item 3 draws its sample" and the D4 bullet; `tools/spec_verify.py` (`VIA_KINDS`, the contract row's `via`). For the tool: the expectation E275, read at the plan call of that crate's specification.

**Checked against.** `tools/cm6/used_by.cjs` at 3375b84: lines 397–402 add, for an argument whose class differs from the contextual type, every member matching a property of that type (the `cache.add(tile)` edge); line 419 and the `targets` of line 421 add `owner(d)` for any identifier resolved to a declaration, called or not (the `windowSpace` edge), and `dispatch(d)` for overrides (lines 341–369). `tools/chunk_checks.py` check 5 reads `calls` as given. The M121 question's counts are the via runs' reports.

## 2026-12-25 · The method review before `ferrum-view`'s S4 item 3
The consultant, kind `method`, at the same call as M120 to M123.

**Where the tokens went.** Worker runs since the seventh interval review: 740,064. The two coverage runs took 185,427 against 207,000. The four contracts via runs took 554,637 against 703,000 (176,000, 176,000, 195,000 and 156,000); each came in under its figure (0.53 to 0.97). The join was the orchestrator's, with tools, and is not measured. No figure is refit mid-stage (M62). The new item 3 figures (M123) are priced from these runs and from `ferrum-state`'s samples, and the pilot refits them.

**Defects found by a later step.**
- The join's first whole run failed because 31 generators read the chunk files that the join removes. The orchestrator recorded it at the join.
- The extension coverage run was given `dom.ts:309`, a site in no unit. The plan's coverage sentence ("by the chunk of its file", written at the sixth interval review) named no source for a file's chunk, and the run read it as a chunk's scope. This is recorded as a low escape of class `plan`, fixed at its cause: the sentence now names `raw/files.jsonl` and the site in no unit. The routing chosen was sound in substance, since the reason holds at `dom.ts:307-309`, and item 3 reads all 16 coverage reasons (M123).

**Not a defect.** Line 3 of `docs/parity/ferrum-view/cards/spec-auditor.md` still names "a coverage run or a contracts via run" after those sections left the card. No run read the card in that state, so nothing was produced from it. The orchestrator rewrites the line in its next card commit, which also removes the "S4 matcher, every matcher run" section (all ten matchers have merged) and adds item 4's section.

**Expectations settled.** E266 confirmed: only the full run and the join wrote `raw/fixture-ops.jsonl`. E269 confirmed: 7 sites left without a reason after the last matcher, brought to 0 within 0.92 and 0.87 of the coverage runs' figures. Its third clause is now a gate (M119), and the truth of the reasons is E272's measure. New: E271 and E272 (M122, M120), E273 and E274 (M123), E275 (M121).

**Changes this call made to text a running session holds.** `docs/workflow/specification.md` §4, §8 items 3 and 5, Appendix B; `.claude/agents/verifier.md`; `docs/parity/ferrum-view/plan.md`: the row "S4, items 3 and 4", the coverage sentence and the paragraph "Item 3 draws its sample" of "S4: what changes for this crate", and the D4 bullet; `tools/spec_verify.py` (new), `tools/spec_check.py` and `tools/README.md`.

## 2026-12-25 · The interval review during `ferrum-view`'s S4 item 3
The consultant, kind `method`, called at the step boundary where `tools/ledger.py add step` printed the review due at 1,192,518 tokens of worker runs since "The method review before `ferrum-view`'s S4 item 3". In that time the draw ran (seed 20261225 at ee803b3: 37 items, 648 subjects), then four contracts runs and the pilot drawn run. During this call drawn runs 2, 3 and 4 merged as well. Drawn run 5 is the one left.

**Where the tokens went.** The four contracts runs took 957,339 against 675,000, which is 1.42 times. They came in at 1.39, 1.59 (`render`), 1.39 and 1.35. All four ratios near 1.4 point to a cause in the figure itself, not in what each run had to find. The figure was mine (M123): 38,000 plus 1.45 times what a run reads. It had no term for the outcome row a run writes for each subject. `docs/workflow/README.md` §5 "Budgets" gave such a term only as a refinement for hazards runs. A term of 1,000 a row puts `input`, the third group and the fourth group at 1.04, 0.99 and 0.98. `render` comes to 1.36, and 1.05 with the 1.3 of the browser chunks: its run probed in the page, a read counter and the font classes. This is the same omission as the S1 facts figures of 2026-12-19 (ledger escape line 1239). That fix wrote the term into that plan's figures and into my memory. It did not touch the formula a figure is written from. This time the formula in README §5 "Budgets" carries the term, with its three measured figures, and the escape is recorded as a recurrence of the earlier one. The drawn runs 1 to 4 took 985,742 against 991,600 (0.99). The pilot's timeline put the cost of `view.cm6.127` with the test rows it read, and drawn-2 (14 test rows, 1.02) and drawn-4 (13, 1.14) came in above drawn-3 (0 test rows, 0.81). Four runs are not enough to fit a test-row term, and M62 forbids a refit inside a stage, so the term goes to the end-of-stage refit. Drawn run 5 keeps its 272,000, since its 4 test rows put it on the low side of the spread.

**The pilot's two high `claims` mismatches, and §8 item 5's second sample.** Neither shows a gap in item 2 as `docs/workflow/specification.md` §8 item 2 defines it, which is a blind list of each item's behaviors from the unit's own code, matched against the rows.
- `view.Decoration^replace.B3` leaves out a condition that sits in `@codemirror/state`'s `RangeSet.map` (`mirrors/cm6/state/src/rangeset.ts:314-328`), not in the decoration chunk's units. Its fixtures cross the shared-chunk case only.
- `view.WidgetType.B2`'s false fact ("no mirrored widget overrides" `editable`) is the result of a search over other units' widgets, the disposition check's ground.

Both belong to the class E270 measures: a text that states a result for a case no fixture or probe of the row crosses. Drawn runs 1 to 4 found 4 high ones in 145 behaviors. The other two are `view.WidgetType.estimatedHeight.B1` and `view.EditorView.updateAttrs.B5`. E270's bound was 2. With the class now having a rate, the question is no longer whether each mismatch triggers a second sample. It is what the class asks of ferrum-view's 1,692 behaviors: fixes by cause, a sweep, and over which rows. A second sample may follow only after that gap is closed, so deciding mismatch by mismatch now would change nothing that happens before item 4. It is decided once, with drawn run 5's rows, at a consultant call at the last drawn run's merge, before item 4's first card (plan.md row "S4, items 3 and 4"). The same call decides the disposition that `contracts:render:9` leaves on a false fact (the `CONTRACT` of `BlockGapWidget`, whose unit rests on the height map reading `estimatedHeight`, which the run's read counter disproved) and item 4's section, with its write paths: `raw/units.jsonl`, for the `logic` that `contracts:input:38` found outside the sample, is among them. Dispositions are my fields, and an item 4 fixer that met them would raise a question in any case.

**What the check printed.** Each run reported that `spec_verify check`'s severity totals covered every `raw/verify-*.jsonl` file, and each counted its own part with a script of its own. §8 item 1 says no worker writes its own script for what a tool shows, and §8 item 5 says `check` prints the rates, which it did not. The tool was mine (M123). `check` now prints the figures of the subjects the options narrow to, then those of every row, and for each kind of subject the count with rows and the shares with a high and with a low mismatch. Tried on the committed rows: drawn-1 gives 2 high (`claims` 2) and 6 low, contracts-render 3 high and 6 low, as their `verification.md` sections say. All rows so far: items 4 of 30 with a high mismatch, contract rows 6 of 196, `DROP` rows 0 of 11, coverage sites 0 of 16. The low escape of class `tool` is recorded.

**Chunk files after the join.** The "Rows" and "Fixtures" sections of `docs/parity/ferrum-view/cards/spec-auditor.md` still name `raw/<c>-behaviors.jsonl` and the chunk's other files, which the join removed (537558f). No run has read them since, so this is no escape. The orchestrator rewrites them when it writes item 4's sections. What a stale name could cost was not visible: `tools/chunk_checks.py` `chunk_rows` reads a chunk file whenever one exists. So a fix run that wrote one would have replaced that chunk's joined rows for every check, while every later reader (S5, D4's call, the implementation) reads the joined file. `card_check` cannot see the name, since it skips placeholders, and the file is one the role may write. `chunk_rows` now stops every check when a chunk file sits beside joined rows of the same chunk. Tried on a copy: 121 view behaviors read from the joined file, and the run stops once a `raw/view-behaviors.jsonl` is added. The whole `spec_check --chunk view --no-run` passes on the tree (E278).

**Resuming after the usage limit.** The practice the orchestrator wrote (`.claude/skills/ferrum-run/notes.md`, 7c5b332) is right. `--resume` is for a run that reported at its line, and a cut is not one. All four runs of a batch were cut. That costs waiting and the cache of each resumed context, not the work's evidence, and it comes from the plan the maintainer's runs share, not from a setting made for another purpose. So it is no flaw to point out to them, and nothing in the method changes for it.

**Expectations.** E274 confirmed (6 high of 196 contract rows: the census stays for the next crate). E270 partial (4 high, past its bound). E273 partial (0.99 on four runs; compaction read at drawn-5's merge). New: E276 (the per-row term), E277 (the check's part figures), E278 (the chunk-file stop).

**Alternatives that lost.** Refitting drawn run 5 on a test-row term: four runs, and one term that a run's judgment moves more than the count does (M62, and the S4 matchers' refit that overfit on four runs). Splitting drawn run 5 into two runs: the fixed part, about 43,000 by the pilot, would be paid twice for a figure under the 300,000 cut. Judging the pilot's two mismatches alone for the second sample: no second sample can come before item 4 closes the gap, and the class question includes them.

**Confidence.** High on the per-row term: three runs within 0.98 to 1.04 with one constant, and a prior instance of the same omission. High on the tool changes, both tried on real rows. Medium on putting the claims class at the item 4 call rather than now. The rate may move with drawn run 5's 58 behaviors, and the choice between a sweep and fixes by cause depends on it.

**Reopens.** Drawn run 5 above 1.5 times its figure. A per-row figure that the next priced kind misses by the same 1.4 (E276).

**Binding text.** `docs/workflow/README.md` §5 "Budgets" (the per-row term); `docs/parity/ferrum-view/plan.md` row "S4, items 3 and 4" (the item 4 call); `tools/spec_verify.py` `check` and `totals`, and its row in `tools/README.md`; `tools/chunk_checks.py` `chunk_rows`, and its row in `tools/README.md`; the ledger rows (two escapes; results for E274, E270 and E273; E276 to E278).

**Checked against.** `docs/progress/ledger.jsonl` step rows 1493 to 1497 and those after them for drawn-2, -3 and -4: tokens, estimates and notes. The M123 figure in plan.md's row, against `docs/workflow/README.md` §5 "Budgets" and escape line 1239. `tools/spec_verify.py` `check` as read before the change, and its output on the committed rows after it, run with `--kind drawn --chunk decoration --chunk extension` and with `--kind contracts --chunk render`. `tools/chunk_checks.py` `chunk_rows` and `chunks_of`, the `per_chunk` logic in `tools/spec_check.py`, and `tools/card_check.py` `path_refs` (placeholders skipped) and `resolve` (writable paths pass). The high rows of `raw/verify-drawn-*.jsonl`, read in full. `git show 7c5b332`, and `tools/ledger.py watch`'s docstring for `--resume`. `raw/behaviors.jsonl` counted (1,692) and in-scope inventory rows (318).

## 2026-12-25 · The interval review during `ferrum-view`'s S4 item 4
The consultant, kind `method`, called at the step boundary after `S4 item 4, motion`, where `tools/ledger.py add step` printed the review due at 1,076,610 tokens of worker runs since the plan call on S4 item 3's findings and item 4. Those tokens are the eight item 4 runs merged so far. Three are left: `render` in two parts and `tooltip`.

**Where the tokens went.** Each run came in under its figure in `docs/parity/ferrum-view/plan.md` row "S4, item 4": `decoration` 0.71, `view` with `extension` 0.75, `gutter` 0.60, `heights` 0.71, `input` part 1 0.51, part 2 0.55, `layer` 0.78, `motion` 0.71. None compacted, since each stayed under 250,000. The median is 0.71. Even if the three runs left all come in at 1.15, the median of the eleven stays 0.71, so E279's median clause cannot be met. The figure was mine: 100,000 a run plus 10,000 a mismatch, times 1.3 for the browser chunks `render` and `input`. A least-squares line through the eight runs' tokens against their mismatch counts gives about 98,000 plus 4,000 a mismatch, with residuals within about 13,000. The two `input` runs sit on that line with no browser factor (139,787 at 11 mismatches, 143,940 at 10). The fixed part was right. The per-mismatch term was 2.5 times too high: a fix with its fixture cost a run about 4,000 tokens, not the 10,000 I wrote. I do not refit the three remaining figures. Under M62 a kind is refitted at the end of the stage, and a figure set too high costs no tokens. It only moves the watcher's report line: `render` part 1 at 260,000 has its line at 390,000, past the 250,000 where a compaction can start, while a run on the fitted line would reach about 182,000 even with the 1.3. That is a weaker alarm for a looping run, which none of the eight was. The fit goes into E279's partial result for the end-of-stage refit.

**Defects found by a later step, by the step that made them.**
- *Claims on cases no fixture crosses*: `view.Decoration^replace.B3`, `view.WidgetType.B2`, `view.EditorView.plugin.B2`, `view.WidgetType.estimatedHeight.B1`. Each was made by an S2 (a) run, which stated a result for cases its probes did not run. The plan call gave this class to T8 at its cause and to S2's card at the end-of-stage review (E270), and nothing since changes that. One nuance from reading the notes: `view.WidgetType.B2`'s false fact is a claim of absence ("no mirrored widget overrides `editable`") resting on a grep whose output the row did not carry. A mutation of view's units cannot catch that kind of claim, since the overrides live in other units (`buildtile.ts:664`, `:684`). The consumer-values reading of the second sample does catch it, and E281 measures that sample. My definition's evidence rule says a search result is cited as a run's output. Whether S2's card asks the same of workers is part of the E270 reading at the stage's end, where S2's card is rewritten for the next crate.
- *A contract or unit's logic written from a name or a last line*: `contracts:view:1` (a mechanism named from `updateGaps` without reading `docview.ts:148-151`), `contracts:gutter:13` (logic contradicted by fixture F0034, which it sat beside), and `input.ts:956`'s unit logic (S1 F7, read from the return at `:1011` and not the early one at `:975`). These are prose about code, which no tool reads. The contracts census of item 3, which read all 196 contract rows and found 6 high, is the step that shows them. E274 kept that census for the next crate. Nothing more is done for this kind.
- *Tools*: `used_by.cjs` missed a generic type's arguments. It was found by a disposition reading and fixed at its cause. The browser runner ran the harness's cm6 under a patched copy (`replay.ts`, medium). T2 made that defect before M105 required trials to hold every shape a tool's consumers give it; `oracle_patch`'s patched copy is such a shape, and the fix's trial (a deliberate patch changing F0299 and F0325) is in the tool's README row. I weighed a guard in `oracle_patch improve` that fails when a patch changes no fixture, which would catch any wiring that leaves a patch without effect. I rejected it: `state.imp.015` and `state.imp.018` changed no fixture and were rightly shown by tests and scripts, so the guard would fail on correct rows.
- *The used_by trial left stale at T1b*: the row in `tools/README.md` asked for the trial to be run again whenever `used_by.cjs` changes. That was a standing obligation that bound nobody, and the trial's figures were written as present state. The trial is adoption evidence. M105 already asks every change to a tool for a trial on real data, and this one is part of such a trial. The row now says so: the trial's README gives the counts of the step it names, as a dated record. Without a present-state claim, those figures cannot go stale. No check is added, because the figures are read by no later step.
- *The orchestrator's plan-call row without `review=method`*: the cause was an optional field that a session had to remember. `tools/ledger.py add step` now refuses a consultant row without `review=method` or `review=none`. My definition makes each report say which applies, so the field is copied from the call, not recalled. Tried on a copy of the ledger: a row without the field is refused, `none` and `method` are accepted, `yes` is refused, and a worker's row needs nothing.

**Q154**, decided in the same call (`docs/decisions/ferrum-view.md` "2026-12-25 · Q154"): the text-classes check asked for an astral input from a behavior whose only position is 0 in an empty document. It now accepts a stated `astral_note` where every returned position is 0. Dropping zero from what makes a fixture positional, with no note required, would have let about thirty behaviors leave the check silently, `render`'s `TileBuilder.addBreak` among them, so I rejected it.

**T8.** Trial (2) has been read for three of its six cases: one passes and two fail, so E280's threshold of 4 can still be reached only if all three cases in `render` and `tooltip` pass. Nothing is decided before the T8 review. The heights mutants at `heightmap.ts:651` and `:654` survived both the old and the new fixtures, on the lines of the case item 4 fixed. The survivors step reads them.

**Expectations.** E279 partial (median 0.71 over eight runs; the fit above). E280 partial (1 of the 3 read passes). New: E282 (the astral note), E283 (the review field).

**Alternatives that lost.** Refitting the three remaining figures to the fitted line: M62, and a figure set too high costs no tokens. A check that `used_by.cjs` and its trial change together: a change to a comment would force a trial run that changes nothing, and nobody reads the trial's figures. The `oracle_patch` guard and the zero rule: above.

**Confidence.** High on the review field and the trial row: each is small and was tried. High that E279's median clause is already refuted. Medium on the fit's slope, which rests on eight runs and is pulled most by `gutter`'s 16 mismatches.

**Reopens.** A `render` run above 1.5 times its figure (the 1.3 factor would then be the term that is wrong, not the slope). A consultant row the field forces to a value its call's report did not give.

**Binding text.** `tools/ledger.py` (the `review` field, `add`); `.claude/agents/consultant.md` "Recording" (the report's last item); the row of `tools/cm6/used_by_trial.py` in `tools/README.md`; the Q154 binding text named in its entry; the ledger rows (results for E279 and E280; E282, E283).

**Checked against.** `docs/progress/ledger.jsonl` rows 1519 to 1541: tokens, estimates and notes (no compaction; each under 250,000). The plan row "S4, item 4" for each figure and its mismatch count. The fit was computed by hand from those eight pairs: mean of 9.25 mismatches, mean of 134,600 tokens, slope 305.8 over 77.5. `tools/ledger.py` `add` and `review_due`, read before the change and tried on a copy of the ledger after it. `tools/oracle_patch.py` `improve`, read, and `docs/parity/ferrum-state/fixtures/improved/*.jsonl` counted (`state.imp.015` and `.018` have 0 lines). `.scratch/t8/trial2-reading.md`. `tools/cm6/used_by-trial/README.md` line 20 ("the tool as it stands at T8a").

## 2026-12-26 · The interval review at the survivors' pilot of `ferrum-view`'s S4

The consultant, kind `method`, at the step boundary after the pilot verifier, where `tools/ledger.py add step` printed the review due at 1,055,277 tokens of worker runs since "The interval review during `ferrum-view`'s S4 item 4". The same call decided Q161 (`docs/decisions/ferrum-view.md` "2026-12-26 · Q161").

**Where the tokens went.** The 1,055,277 tokens are the last four runs of item 4, which merged after that review (527,375), the pilot's two survivor runs (403,483) and the pilot verifier (124,419).
- Item 4's eleven runs summed 1,546,793 against 2,380,000. That is 0.65 of the figure, with a median ratio of 0.71 and none compacting. E279 is refuted on its median clause. The fit the earlier review drew from eight runs (98,000 a run plus 4,000 a row) already prices the survivor runs, and the three later runs sit on it (`render` part 1 at 131,534 for 10 rows, `tooltip` 183,876 for 11 with 24 fixtures). E284 measures it there.
- The survivors' pilot came in at 1.13 and 0.92, 1.02 together, so the plan's refit did not fire. The verifier came in at 0.72 of its figure.
- Three consultant calls fell inside the survivors' step: the T8 review (182,196), Q157 (84,272) and Q158 (122,534), with Q161 in this call. Two of them came from my own text. Q157 was a pilot that broke its own limit. Q161 was a qualifying list that missed a reason the first chunk needed. Both are fixed at the plan row. Q158 and Q161 are both questions about which inputs Ferrum's types express, met by the first chunk that looked. More are likely in fourteen runs. So what a run does when it meets one is now written down (below), so that a question costs a consultant call and never a run that cannot pass its check.

**What the pilot measured.** Of 50 surviving rows in the two chunks, 15 became cases with fixtures that kill the mutant, 34 became equivalents and 1 was unrecorded. That is 30% of survivors turning out to be outcomes of cm6 that no fixture pinned. This is the hidden class the T8 review chose the survivors for, and it shows at the rate the review assumed. The verifier found no wrong conclusion among the 34. It found two wrong grounds, both resting on one gap in the list of qualifying reasons.

**Defects found by a later step, by the step that made them.**
- *Six high rows from S2 (a) runs*, found by S4 item 3's reading and fixed by the item 4 runs that merged after the last review: `contracts:render:9`, `:10` and `:16`, `view.attrsFromFacet.B1`, `view.EditorView.updateAttrs.B5` and `view.tooltipPlugin.createTooltip.B2`. I read each escape's defect and cause against its fixing run's note and the rows. Each is a claim over a class written without the run that covers the class:
  - a reader's absence, stated from a getter's existence;
  - a fake's advances, written from class names and a sample's total, not from the class table the page's font is built from;
  - a consumer's value, summarized from a line range instead of each branch;
  - "on every call", from live-view probes only, with no destroyed view;
  - a CSS selector glossed by its plain reading, probed on a direct child only.
  
  The step that made them, S2, is closed for this crate, and the step built to find them, item 3, found them. E270 had planned the producer-side change for the end-of-stage review. I make it now, while the six defects are read: `docs/workflow/specification.md` §5 item 2 now says that a behavior states a result only for the cases a fixture or probe runs. A claim over a class cites what covers the class: probe cases for each member the code tells apart, a search with its output, or each branch that builds a consumer's value. A fake's numbers cite the page's metric data. The S2 card of `ferrum-language` is written from the brief. The `ferrum-view` card header from S2 already asked that an example be a probe's output (its old line 60). It said nothing about a claim over a class, which is the kind all six share. E287 measures this on the next crate's sample.
- *The pilot's two equivalent grounds* (`decoration` rows 57 and 83, low). Made by the `decoration` survivor run, from a qualifying list I wrote with no reason for a closed class set. The run filled that gap by stretching D15. Q161 adds the reason with a closed list, and a question for anything outside it. Rows 57 and 83 now cite it.
- *The pilot that broke its limit* (plan, low, Q157). Fixed at the row when it was found. No tool reads plan prose for sums, and one instance does not justify building one.

**The change for a domain question met mid-run.** `--check` fails on an unsettled row, and a run reports only with `--check` passing. A run that raised a domain question with its row left open could not finish. `decoration` handled Q158 by writing its two rows conditional on the domain, "for every maxLength >= 0", and naming the question. That is the right form, because the consultant's answer then settles the row without a further run. The row "S4, survivors" and the card's "Survivors: every run" now prescribe it. E288 checks that no equivalent the second sample draws rests on a class set or a domain outside what was decided.

**Expectations.** E278 confirmed (no chunk file came back). E279 refuted on its median (above). E282 confirmed but not exercised: no behavior needed an `astral_note`. E270 partial: its change is made now, and the next crate's sample measures it (E287). E285 partial (`docs/decisions/ferrum-view.md` "2026-12-26 · Q161"). New: E287, E288.

**Open method questions.** M109 is decided at the end of S4, and M96 before `ferrum-view`'s first `# Panics` text. Nothing in this interval changes either.

**Alternatives that lost.**
- *Leave the brief's change for the end-of-stage review, as E270 planned.* Nothing would run differently before then. But the six defects are read now, and the end-of-stage review would read them again from their rows. Writing the change now costs nothing more and leaves nothing pending.
- *A tool that checks plan rows for a figure above their own limit.* One instance, in prose no tool reads.
- *Running the pilot verifier again on the next two runs.* The two lows had one cause, now closed, and the second sample draws from every chunk (E285, E288).

**Confidence.** High on the conditional-row form, since one run used it and the check passed. High that the six escapes share one kind, read from their defect and cause fields and the fixing runs' notes (I did not open the S2 transcripts, since the cause fields name the missing read). Medium that the brief's sentence moves the rate. A rule worded for producers has been weaker than a check before (M46), and E287 decides it.

**Reopens.** A survivor run that cannot pass `--check` on a row with a domain question. The next crate's sample above E287's rate. If that happens, the producer-side rule needs a check, such as a field in the row that names the probe case for each class member the text states.

**Binding text.** `docs/workflow/specification.md` §5 item 2. `docs/parity/ferrum-view/plan.md`: the row "S4, survivors" (b), and "Expectations settled in this stage" (E288). `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" (b). Ledger: results for E270, E278, E279, E282, E285; E287 and E288.

**Checked against.** `docs/progress/ledger.jsonl` from the row "Method review at S4 item 4's eighth merge; Q154" to the pilot verifier's escape: every step note, its estimate and tokens, and every escape's defect, cause and note. The item 4 sum was computed from the eleven step rows. `git log --since=2026-12-25 --diff-filter=A` over the chunk-file patterns returned nothing (E278). `grep -c astral_note raw/behaviors.jsonl` returned 0 (E282). `tools/spec_mutants.py ferrum-view decoration --check` returned "equivalent 13 … not settled 0", read with the docstring's rule that `--check` counts a row settled once it has `equivalent` or `golden_note`, so a conditional row passes. `tools/card_check.py` on the card has the same four failures before and after the edit, all on header sections without a `**Redoes:**` line and on `D4`, so the edit adds none. `tools/check_refs.py`: 0 findings.

## 2026-12-26 · The interval review after four survivor runs

The consultant, kind `method`, at the step boundary after `S4 survivors, motion part 2`, where `tools/ledger.py add step` printed the review due at 1,170,258 tokens of worker runs since "The interval review at the survivors' pilot of `ferrum-view`'s S4". Those tokens are the four survivor runs merged since: `gutter`, `layer`, and `motion` in two parts. Five chunks remain: `tooltip`, `view`, `render`, `input` and `heights`.

**What the four runs gave.** Of 125 surviving rows, 85 became cases: a fixture that kills the mutant, shown by `spec_mutants --write`. That is 68%, against 30% in the pilot. Each such case is an outcome of cm6 that no fixture pinned before. The same runs found four high row escapes (below). This step is part of the proof of parity: what it misses, nobody sees later. So its cost is weighed against that, and no check is thinned to save tokens.

**Where the tokens went.** The six survivor runs so far came in at 1,573,741 tokens against figures of 1,258,000. That is 1.251 summed, with ratios from 0.92 to 1.66 and a median of 1.20 (the ledger's step rows). Three of the six compacted once: `gutter`, `layer` and `motion` part 2. The plan row said each run stays within 250,000 so that none compacts. It applied that limit to the figure, and runs come in at about 1.25 times their figure. So a figure near 250,000 is a run near 310,000, and the limit did not do what it was written for. I read the three transcripts (`tools/ledger.py usage --timeline`):
- `gutter` and `layer` compacted at their first checkpoint, which they marked only after settling every entry. Nothing was read again.
- `motion` part 2 probed every unit before writing any. Its first checkpoint came at 264,485 tokens (request 69). It compacted there, then read `cursor.ts`, `buildtile.ts`, `decoration.ts` and `heightmap.ts` again (requests 73 to 90).
- Five of the six runs read `tools/spec_check.py`, between about 1,000 and 5,000 tokens each, to find out how `--chunk` regenerates their generator (below).

**Defects found by a later step, by the step that made them.**
- *Four high row texts*: `view.LayerView.draw.B6`, `view.BidiSpan.B30`, `view.EditorView.posAtCoords.B32` and `B20`. All four were made by S2 (a) runs, and each is a claim over a class of inputs no case ran. I read two of the original texts at their commits. At aed346d, B30 says the backward write jumps "over the isolates", and its probe's isolates never touch. At e121fe6, B32 says "a point widget child (a widget of length 0)", and no probe ran a zero-length replace. This is the kind the last review named. That review changed the producer step, S2, in `docs/workflow/specification.md` §5 item 2. These four were written before that change, so they are not a recurrence, and E287 measures the change on the next crate. S2 is closed for this crate. The survivors step and the second sample are the steps that find this kind here, and these runs show the first of them doing so. No further change.
- *Two notes that called a site unreachable when a fixture reaches it*: `view.wrappedLine.B2` and `view.EditorView.posAtCoords.B23`, both low and both of the same kind. A mutant on a site that truly cannot be reached always survives. So every such note on a site T8 mutated comes back to a survivor run, which is what found these two. M120's check fails the whole `spec_check` once a fixture reaches a site its reason calls unreached. No change.
- *Nineteen low texts in `gutter`*, each a case the old text left out, which its fixture now states. This is the step working as planned.
- *Card: a question start id already taken* (`layer`). The orchestrator searched for the highest id by sorting ids as text, and read the raw files where the ids had already been moved out. Data show this kind of defect, so a check now catches it. `tools/card_check.py` has a new check, `next`. The first id a card gives a run's new questions must be above every id of that prefix in the crate's `questions.md`, its decisions record and its raw questions files. Tried on real cards: it fails the `layer` section at 5a8d21d (`layer-q7`, with `layer-q9` already written) and passes `motion` part 2's at 31cdf73 (`motion-q12`).
- *Card: the regeneration line of a generator two parts shared* (`motion` part 2). The cause is the plan row's "appending to the files the earlier part wrote", which put both parts in one generator. Each part now writes its own generator (`gen-mut.ts`, then `gen-mut-2.ts`, …). The card's rule, "run again from the line before its first id", then has one meaning per part. `render`, `input` and `heights` will be cut into parts, so this would have come back three times.
- *Card: `order.json`* (found by this review, recorded as an escape). The card's header said the orchestrator adds a run's generator to `order.json` at the merge, and told the run never to touch `order.json`. But `spec_check --chunk` regenerates only the generators `order.json` names (its loop over each chunk's generators), and the run must pass it before reporting. Each run therefore read the tool and added its generator itself. The orchestrator now names the generator in `order.json` in the section's commit. `spec_check` then fails with "order.json names generators that do not exist" until the run writes it, as its message intends, and fails with "not what its generators write" until the run's fixtures regenerate identically.

**The change for the remaining runs.**
1. *A run's figure stays within 200,000.* The term stays at 100,000 a run plus 4,000 an entry plus 1,500 a noted entry: M62 refits a figure at the stage's end, and a figure set wrong costs no tokens by itself. What the figure decides here is the cut. At the measured 1.25, a figure of 200,000 is a run of about 250,000, the floor where a compaction can start (M113). M109, on whether rows written after a compaction carry more errors, is not decided. I compared the two ways to pay for this, from the remaining chunks' survivor counts (`spec_mutants --report`: tooltip 75 rows, view 69, render 134, input 169, heights 208). Cutting at 200,000 makes about 21 runs instead of about 15, and each extra run repeats the shared part of a run's reading: the card, the chunk's interpreter and its generators. Keeping 250,000 puts most runs near 300,000, where each compacts once and reads again what its later units need. `motion` part 2 read about 50,000 again. The two costs are close. So the margin goes to the choice that does not depend on M109. These counts are a deduction from rows and noted rows. The orchestrator computes the cuts from `--report` by the rule.
2. *Settle unit by unit, with a checkpoint after each unit's rows are written.* Then a compaction that still comes lands where its summary holds what was settled. This is how an S2 (a) run was already told to work (plan.md, "S2: the chunks"). The survivors' card had never said it.
3. *One generator per part, named in `order.json` by the section's commit* (above).

The step as a whole: the six runs done plus the remaining runs at the new cut come to about 1.6 million done and about 4 to 5 million to come at the measured ratio. That is above the 3,700,000 the plan wrote at T8's counts. T8b raised the counts (tooltip from 25 entries to 62, for example), and the plan already said the total is refit from T8b's counts. The yield above is why the step is kept whole.

**Alternatives that lost.**
- *Refit the per-entry term now to the six runs.* Six runs, one of them pulled by a compaction's re-read, give an unstable slope: about 6,600 an entry and 69,000 a run without `motion` part 2, and a negative intercept with it. The cut needs only the ratio, which is read from all six.
- *Keep 250,000 and accept a compaction in most runs.* It would rest on M109 being answered in favour of compaction, which nobody has yet measured (above).
- *Cut at 150,000 so that almost no run compacts.* About 30 runs, each repeating the shared reading, to remove a risk that unit checkpoints already keep small.
- *Let the run edit `order.json` itself.* Two writers of one file. The orchestrator writes it for every other step.

**Expectations.** E284 partial: the sum sits at the bound, the median is inside it, and the clause "no run compacting" is refuted. New: E289 (the cut, the unit checkpoints and `order.json`, read at the last merge). M109's count now includes the rows that survivor runs wrote after a compaction (`docs/workflow/questions.md`).

**Confidence.** High on the `next` check and the `order.json` sentence: both were tried or read against the tool. High that the four high escapes are the kind already answered at its producer. Medium on 200,000. It rests on a ratio from six runs, and the browser chunks still to come may run higher, as their S2 (b) runs did (1.43). The watcher's report line at 1.5 times the estimate remains the alarm.

**Reopens.** E289 refuted: two in four of the remaining runs compacting, or a compaction that does not follow a unit's checkpoint. A browser chunk's run at 1.5 times its figure or more (the cut would then need that chunk's own ratio). M109 decided against compaction-safe rows (the cut would then be the only guard).

**Binding text.** `docs/parity/ferrum-view/plan.md`: the row "S4, survivors" (the cut, one generator per part, unit checkpoints) and "Expectations settled in this stage" (E289). `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" ("Settle unit by unit", "New fixtures"). `tools/card_check.py` (`next`) and its row in `tools/README.md`. `docs/workflow/questions.md` M109 "Blocks". Ledger: the result for E284, E289, and the card escape for `order.json`.

**Checked against.** `docs/progress/ledger.jsonl` from the row "Method review at the survivors' pilot; Q161" onward: every step note (tokens, figures, compactions), and every escape's defect and cause. `tools/ledger.py usage --timeline` on the six survivor transcripts (`agent-ab6bff0cf0fa96f7c`, `a882145485b7cab1d`, `aebe9c1eb5928a8c8`, `aa9926bc4364a0c69`, `ab1616b0dac7441ea`, `af5e64324b704e799`): checkpoint requests, compaction boundaries, and the reads of `tools/spec_check.py`. `tools/spec_check.py` read at its `order.json` check ("order.json names generators that do not exist") and its regeneration loop. `python3 tools/spec_mutants.py ferrum-view <c> --report` for the five remaining chunks (the counts above). `git show aed346d` and `e121fe6` of the motion behaviors files (the original B30 and B32 texts). `tools/card_check.py` with `--rev 5a8d21d --section layer` (fails `next`) and `--rev 31cdf73 --section "motion part 2"` (passes). On the current card it gives the same four failures as before the edit, on header sections without `**Redoes:**` and on `D4`.

## 2026-12-26 · The interval review after `view` part 3; M124

The consultant, kind `method`, at the step boundary after `S4 survivors, view part 3`, where `tools/ledger.py add step` printed the review due at 1,149,932 tokens of worker runs since "The interval review after four survivor runs". Those tokens are six survivor runs, each merged: `tooltip` parts 1 to 3 and `view` parts 1 to 3. The same call decided the part of Q166 that the coming runs need (`docs/decisions/ferrum-view.md` "2026-12-26 · Q166, for the survivor runs").

**What the six runs gave.** 125 surviving rows: 77 became cases (a fixture that kills the mutant, shown by `spec_mutants --write`), 44 equivalents, 4 unrecorded. That is 62%, near the 68% of the four runs before. The step keeps finding outcomes of cm6 that no fixture pinned, which is what it is for.

**Where the tokens went.** 1,149,932 against figures of 1,038,500: 1.107 summed. The ratios were 1.10, 1.17, 1.15, 0.82, 0.94 and 1.43, a median of 1.125. All twelve survivor runs so far: 2,723,673 against 2,296,500, 1.186. No run compacted. The largest was `view` part 3 at 236,462, and `.scratch/compact-log.jsonl` shows it blocked at 231,015 to 232,426, below the floor of 250,000. The cut at 200,000 did what it was set for, and nothing in these numbers asks to move it: at 1.19 a figure of 200,000 is a run of about 237,000. No figure is refit mid-stage (M62).

**E289, its first six measures.** I read the six transcripts (`agent-a0859b59e544d2a01`, `a86e9bc4ca1a4dd31`, `a64b9c40f1ad9c5c7`, `a78b60f345bcb46b4`, `a710e47e1e475808a`, `a01465f2f2957a3ec`). None compacted. Each marked checkpoints, between 2 and 12. No run read `tools/spec_check.py`: the only matches for its name are runs of it and a `ps` that looked for its process. Every clause holds so far. The expectation stays open until the last merge.

**Defects found by a later step, by the step that made them.**
- *Two high row texts.* `view.HoverPlugin.mousemove.B3` was made by the S2 (a) run of `tooltip` (b17db82). Its text there says precise `posAtCoords` is "null outside text", and its probes move the pointer only inside text. `view.scrollRectIntoView.B9` was made by S4's `view` matcher (5627a4b, 2026-12-25). Its text there says a move "made in full (within 1 px)" switches to `nearest`, and its fixtures hold only full moves and clamped ones, none below 1 px. Each is a claim over a class of inputs that no case ran. That is the kind the survivors' pilot review answered at its producer on 2026-12-26 (`docs/workflow/specification.md` §5 item 2). Both texts predate that change, so neither is a recurrence. Both steps are closed for this crate, and E287 measures the change on the next crate. `view.EditorView.dispatch.B3` (low) is the same kind: a hazard stated what `tsc` admits without running a type check.
- *Twenty-five low texts*, each a case the old text left out, which its new fixture now states. This is the step working as planned.
- *A citation by section number* (`S1 dispositions (2) point 3` for `(3)`) in nine skeleton notes of `tooltip`, made by its S2 (a) run. The orchestrator corrected them at the merge of part 2. A check that a cited heading exists would not have caught it, since both headings exist. There is one instance and no change.

**M124. Two survivor runs settled mutants of the same `DROP` code differently.**

*The decision.* What settles such a row is the code's disposition, not whether a behavior states the code. A difference that shows only in code whose `DROP` is in force qualifies as `equivalent` by the `DROP` reason, also when a behavior states that code with fixtures. A case there is written only when the run cannot show that the difference stays inside that code. The reason does not qualify where an open question puts the code's disposition in question, or where a decision this stage takes at S5 holds it open. Such a row is settled by a case or by another reason. A decision that later brings `DROP` code into scope reopens the rows whose `equivalent` rests on `DROP` at its lines.

D4's call at S5 now also decides whether the core computes, over the scroll containers a surface reports, what `scrollRectIntoView`'s walk does between one container and the next (`dom.ts:221-232`, `view.scrollRectIntoView.B9`). Finding the containers stays the surface's.

*Why.*
- A behavior over `DROP` code does not mean Ferrum owes its output. Such behaviors exist because every reached site must be named, and the replay design decides each op (`raw/replay.jsonl`). `tooltipPlugin.update.B3` and `readMeasure.B3` state the CSS position modes, and `EditorView.update.B7` states the DOM observer branch. All three are `DROP` by decisions in force (S1 dispositions (3) point 3, D8). A case there pins an output the replayer will skip, and costs a page setup and a generator entry.
- A `DROP` whose disposition is still open is different. An `equivalent` there presumes the answer "Ferrum owes nothing". If the answer is the other way, a forced outcome stays unpinned and nobody sees it. A case costs a fixture the replayer may skip, which everybody sees. Unseen errors weigh more, so the open case gets the case.
- Six open questions of `ferrum-view` put a `DROP` disposition in question: Q87, Q128, Q143, Q146, Q150 and Q155, in `render` and `input`, the chunks still to run. So the distinction will meet real rows there.
- D4 is the walk's other open point. The contract row of `view.cm6.049` says "the walk (nested scrollers, fixed and sticky) is DROP", from S1. But what cm6 computes between two containers needs no browser: the rectangle moved by the scroll made and clipped to the box, the strategy turned to `nearest`, the margins inside the container dropped. If every surface writes it, parity across surfaces is each surface's to keep. An editor inside a scrolling view of the application keeps the cursor in view only through that computation: an outliner of many small editors, or an editor embedded in a note. Deciding that is D4's, at S5, with its contract rows. I name it there so that the open point is visible to the runs.
- Under this rule the two runs M124 found already agree. Part 1's equivalents (rows 7, 10, 20, 24 and 28, `dom.ts:141-154`) are in container finding, whose `DROP` is in force. Part 2's cases at `:227`, `:233` and `:234` are admissible cases there. Part 2's rows at `:221-232` were settled by cases or by "one result" (rows 97 and 107), never by `DROP`. Nothing is reopened. The 24 `DROP` equivalents of the merged chunks lie either in code whose `DROP` is in force (the CSS position modes, the DOM observer, style mounting, `browser.ios`) or in container finding. Rows 77, 83 and 85 rest first on "one result".

*Alternatives that lost.*
- *A behavior that states the code settles it by a case.* I tried this as a check first. In the merged chunks it would flag 24 rows, most of them in code that decisions in force drop, such as the CSS position modes. Each case would pin an output no Ferrum code reads. It spends a run on rows where an error costs nothing.
- *The `DROP` reason always qualifies.* That rule would let render's and input's runs write equivalents in the code Q143, Q146, Q150 and Q155 are about. Those are the rows whose outcomes S5 may decide Ferrum owes.
- *A check in `spec_mutants --check`.* Whether a disposition is open is a reading of questions, not a fact in the rows. The hand-written list of line ranges such a check would need is a second description that goes stale (`docs/workflow/evolution.md` §5). The second sample reads drawn equivalents against the reasons (E288).

*Confidence.* High on the rule, since it follows the asymmetry between unseen and seen errors that this method weighs everywhere. Medium on naming the walk's computation at D4: it rests on a use the first consumer may have (several editors in one scrolling view), not on a measurement. Naming it costs one point in a call that already reads the row.

*Reopens.* The second sample draws an `equivalent` that rests on `DROP` in code an open question names (E290). Or D4's call finds the walk's computation clearly a surface's, which would only remove the point.

**Expectations.** E289 partial (above). New: E290.

**Open method questions.** M109 is decided at the end of S4. M96 is decided before `ferrum-view`'s first `# Panics` text. Nothing in this interval changes either.

**Binding text.** `docs/parity/ferrum-view/plan.md`: the row "S4, survivors" (b), the `DROP` reason, and the D4 bullet of "Decisions this stage takes, and when". `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" (b). M124 removed from `docs/workflow/questions.md`. Ledger: the result for E289, and E290.

**Checked against.** `docs/progress/ledger.jsonl` from the row after "Method review after four survivor runs" (the order.json escape) to the step row of `view` part 3: every step note, figure and token count, and every escape's defect, made_in and cause. Ratios were computed from those rows. Each of the six transcripts was read with a script over its `message.usage` (peak context), its tool calls (`ledger.py checkpoint`, any reading of `tools/spec_check.py`) and its compaction markers. The tail of `.scratch/compact-log.jsonl` was read for `a01465f2f2957a3ec`. `git show b17db82:…/raw/tooltip-behaviors.jsonl` and `git show 5627a4b:…/raw/view-behaviors.jsonl` gave the original texts of `mousemove.B3` and `B9`. `raw/view-mutants.jsonl` was read for rows 7, 10, 20, 23, 24, 28, 32, 77, 83, 85, 96, 106 and 108. A script counted `equivalent` rows citing `DROP` in every `raw/*-mutants.jsonl` against the `cm6` ranges of `raw/behaviors.jsonl` (`tools/chunk_checks.py` `ranges`): decoration 1, extension 2, tooltip 11, view 10. I read `tooltip` rows 75 and 113 and `view` row 157 against their behaviors. `raw/units.jsonl` was read at `dom.ts:134`, and `raw/contracts.jsonl` at the row of `view.cm6.049`. The `## Q` headings of `docs/parity/ferrum-view/questions.md` were searched for a `DROP` in question (Q87, Q128, Q143, Q146, Q150, Q155). `tools/spec_mutants.py` `check` was read: it tests only that an `equivalent` is non-empty.

## 2026-12-27 · The interval review after `render` part 4; M125

The consultant, kind `method`, at the step boundary after `S4 survivors, render part 4`, where `tools/ledger.py add step` printed the review due at 1,096,080 tokens of worker runs since "The interval review after `view` part 3; M124". Those tokens are five survivor runs, each merged: `view` part 4 and `render` parts 1 to 4.

**What the five runs gave.** 100 surviving rows at 83 entries: 28 became cases (a fixture that kills the mutant, shown by `spec_mutants --write`), 70 equivalents, 2 unrecorded. The share of cases fell to 28%, from 62% and 68% in the two intervals before. The fall has a reason in the code, not in the runs: `render`'s rows sit largely in code whose `DROP` is in force (the `LOG_builder` debug guard, fifteen rows; reading a composition from the DOM, eight; the observer's gap list, three), and in `attrsEq` and `updateAttrs` parameters no caller passes. Where an open question holds the code open, the runs wrote cases as M124 asks: `view` part 4's rows 287 and 288 (Q87), `render` part 2's rows 56, 67, 104 and 109 (Q150, Q146).

**The `DROP` equivalents of `render` part 4, read against M124.** The orchestrator pointed at two groups. Both are settled correctly.
- Rows 364, 386, 403 and 404 rest on the `DROP` of reading a composition from the DOM (D8). That `DROP` is in force, and the code shows it more strongly than the rows say: `DocView.update` reads a composition from the DOM only when `!this.view.observer.editContext` (`mirrors/cm6/view/src/docview.ts:73`). On cm6's own `EditContext` path, which D8 makes Ferrum's, that code never runs. Q109 and Q121 ask where the composition range of `applyDefaultInsert` comes from under D8 (`domchange.ts:244-250`); neither puts the redraw's composition read in question.
- Rows 420, 423 and 427 rest on `DOMObserver.updateGaps` being `DROP` (`domobserver.ts:171`, the unit reason of `DocView.updateInner`). Q155 asks only what becomes of fixture outputs holding a gap widget's `estimatedHeight`, not the observer. Row 420 also rests on "one result" (the list is empty on both sides when the viewport covers the document).

**Where the tokens went.** 1,096,080 against figures of 883,000: 1.241 summed, the same as the 1.25 the cut was set from. The ratios: `view` part 4 1.87, `render` parts 1 to 4 0.62, 1.43, 0.91, 1.33 (`render` alone 1.10). Three compacted once, each at a safe point after a checkpoint (`.scratch/compact-log.jsonl`). I read the three transcripts (`tools/ledger.py usage --timeline`):
- `render` part 2 (agent-af9d71b093d660691) compacted at 261,925, at request 96 of 104, after its checkpoint "all 22 rows settled". After it the run ran `--check` and reported. Nothing was read again and nothing written.
- `render` part 4 (agent-afb6796d630da4d38) compacted at 253,020, at request 94 of 100, after every row was written. After it the run ran `spec_check --chunk render` and reported.
- `view` part 4 (agent-ab2152de643644bef) reached its report line at 1.5 times its figure (requests 76 and 77), was resumed, and compacted at 256,305 (request 81). After it, it read `editorview.ts`, its card section, its generator and the interpreter again (requests 82 to 100, about 40,000 tokens) and then edited behavior texts and fixture links (requests 101 to 111). Those are the only rows of the period written after a compaction; M109's count now names them.

What drives a run's size here is the number of cases it writes, more than its entries: `render` part 1 wrote no case in 91,935 tokens, part 3 two in 169,645, part 4 five in 266,523, part 2 seven in 269,375, and `view` part 4 fourteen in 298,602, several needing new page ops in the interpreter (the run said so in its account). The figure prices entries, and no data before a run tell how many of its rows will become cases. So nothing in the figure changes now: M62 refits a figure at the stage's end, and that refit is to test a term per case written beside the term per entry (E291).

**E289, read again.** Its clause "at most one in four compacts" is over in this interval (three of five) and at its edge overall (three of eleven runs since the cut). I read it by what it guards: the cut exists so that no row is written after a compaction while M109 is open. Two of the three compactions came after the last row, because a run near 1.25 times a figure of 200,000 ends just above the floor of 250,000 where a safe point allows a compaction (M113); they cost a summary and no re-read. The third came after the watcher's report line, in a run the figure underpriced. Cutting lower, at 170,000, would add about one run in six across input and heights, each repeating the card, the interpreter and the generators, to remove compactions that cost almost nothing. The cut stays at 200,000. E289's clause is revised to what it was for: no run that stays within 1.5 times its figure writes a row after a compaction.

**Defects found by a later step, by the step that made them.**
- *Eleven low row texts*, each a case the old text left out, which its fixture now states (`view.EditorView.measure.B8`, `B13`, `B15`; `render`'s `addBlockWidget.B2`, `TileUpdate.run.B2`, `preserve.B10`, `emit.B13`, `DocView.update.B8`, `B9`, `B10`, `updateInner.B8`). Seven were made by S2 (a) runs, four by S4's `render` matcher part 4. This is the step working as planned. No high escape in the period.
- *Two skeleton notes* of `render` part 2's S2 run (`buildtile.ts:363`, `:407`), each judging reach from part of what reaches the site. The survivors step is the step that finds this kind, since a mutant at a site a note calls unreached survives and comes back to a survivor run.
- *A golden_note that said no program reaches a site a fixture reaches*: `view.EditorView.measure.B9` ("Viewport failed to stabilize", `editorview.ts:458`), made by S2 (a) and (b) of `view`. It is the third of its kind, after `view.wrappedLine.B2` and `view.EditorView.posAtCoords.B23`. At the review of 2026-12-26 I left the kind unchanged on the ground that M120's check fails the whole `spec_check` once a fixture reaches a site its reason calls unreached. That ground was wrong: M120's check reads only the reason tables of `verification.md` (`tools/spec_check.py` `reason_sites`), and a golden_note is not one. I had not read the function. The kind is now M125, below. I record my claim as an escape of class `decision`.
- *The card: a generator named in `order.json` before the run knew it would write one* (`render` part 1's section). The orchestrator fixed the sections from part 2 on (the run adds its generator only if it writes a fixture), but left the card's "Survivors: every run" saying the section's commit names it and "Never touch `order.json`", and the plan row saying the same. Two descriptions of one rule, one stale, read by every run from part 2 on. Both now say what the sections say.

**M125. A golden_note's claim that nothing reaches a site is checked against coverage.**

*The decision.* `tools/spec_check.py` fails, in the whole run and with `--chunk` for the named chunks' behaviors, on each site that a behavior's `golden_note` names in backticks by its whole path (`mirrors/…:<line>`), in a file the run's coverage holds, when the run leaves no unreached site at that line (`golden_stale`). A site that is the site of a `survived` mutant row whose `golden_note` names the behavior is left out, since an unrecorded difference sits where fixtures reach. The card and the plan row say that such a note is corrected or removed with its behavior's text, and that a site a note cites only as evidence is written without backticks.

*Why.* A golden_note that says no program reaches a site is a claim the whole run already disproves the moment a fixture reaches the site: the site leaves the unreached list. That is a comparison of two lists the tool holds (`docs/workflow/evolution.md` §4 question 2), the same one M120 made for the reason tables. Until now only a survivor run settling a mutant at that very site could find it, and only for the sites T8 mutated. A fixture added by one run that reaches a site another behavior's note calls unreached was found by nobody. Such a note also exempts its site from needing a reason in `verification.md` (`cited_sites`), so an untrue note hides the site from the coverage check as well.

*Tried.* On the committed `raw/coverage.jsonl` (93d891ff, 563 unreached sites) and the 1,696 behaviors: four pairs. `view.ViewState.update.B1` cites `editorview.ts:321` as evidence, the caller that passes a non-null update; under the new rule it is written without backticks, by the `heights` run whose behavior it is. `view.InputState.keydown.B6` says `input.ts:177` and `:178` are partly reached and `:179` (`mods.shiftKey = false`) never run, and no commit's coverage has listed those lines as unreached (ca241954, 537558f1, 93d891ff). `python3 tools/spec_check.py ferrum-view --chunk input` with the changed tool (5 min 8 s) fails on exactly those three sites: `input`'s own fixtures run line 179, so the note's claim is untrue. Its mutant rows at that entry, 367 and 369 to 373, are survivors not yet settled, and the `input` survivor run settles them and corrects the note in the same reading. `--chunk layer` (1 min 12 s) passes, printing 0 for the new line. A defect made on purpose (a note naming `input.ts:132`, an unreached site, then the same with that site removed from the unreached set) gave no pair and then exactly that pair. `--chunk render` (3 min 43 s), the next step's check, passes, printing 0: render part 5 meets no failure from this change.

*Alternatives that lost.*
- *Printing the pairs without failing.* A list nobody must act on is what M120 found missing. A false pair costs the producer removing two backticks.
- *Reading every backticked site, short paths too.* The card asks a golden_note to name its site by the whole path, and the short form is how notes cite evidence. Reading both would flag citations that are not claims.
- *A card sentence alone.* The defect is determined by data at every run, including runs that never meet the note.

*Confidence.* High on the check: it compares data the run computes, it was seen to fail on a defect made on purpose, and on real data it raised one evidence citation and one note its own chunk's fixtures make untrue. Medium on the rule for evidence citations: a note whose reason is a reached site's code (a caller, a dereference) cites it, and the producer must then write it plainly.

*Reopens.* A golden_note whose claim of no reach is about a branch on a line whose other branches are reached, where coverage's sites by line cannot tell them apart (the check would then pass a note it should fail; none found on real data). A crate whose golden_notes cite reached sites as evidence often enough that the backtick rule costs more than the check finds.

**Expectations.** E289 revised (above). New: E291 (the case term at the refit), E292 (M125).

**Open method questions.** M109 is decided at the end of S4; its count now names `view` part 4's rows after its compaction. M96 is decided before `ferrum-view`'s first `# Panics` text. Nothing in this interval changes either.

**Binding text.** `tools/spec_check.py` (`golden_stale`, `GOLDEN_STALE`, the coverage block, its docstring); `tools/README.md`, its row. `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" (the golden_note sentence; "New fixtures" and the `order.json` prohibition). `docs/parity/ferrum-view/plan.md`, the row "S4, survivors". `docs/workflow/questions.md` M109 "Blocks". Ledger: E289 revised, E291, E292, and the escape of my claim of 2026-12-26.

**Checked against.** `docs/progress/ledger.jsonl` rows 1657 to 1677 (every step note and escape of the period); the ratios and the cases per run computed from those notes. `tools/ledger.py usage --timeline` on agent-ab2152de643644bef, agent-af9d71b093d660691 and agent-afb6796d630da4d38 (compaction requests, what was read and written after). `.scratch/compact-log.jsonl` from 2026-12-26T18 (allow decisions per agent). `raw/render-mutants.jsonl` rows 364, 386, 403, 404, 420, 423 and 427 read whole; `mirrors/cm6/view/src/docview.ts:66-80`; Q87, Q109, Q121, Q143, Q146, Q150, Q155 and Q162 in `docs/parity/ferrum-view/questions.md`, and a search there for `findCompositionRange`, `findCompositionNode`, `touchesComposition`, `updateGaps`, `hasComposition`. `tools/spec_check.py` `reason_sites`, `coverage_stale`, `cited_sites`, `coverage_missing` and the coverage block, read before the change; `raw/input-mutants.jsonl` rows 350 to 373; `git show` of `raw/coverage.jsonl` at ca241954, 537558f1 and 93d891ff; `git log -S` on B6's note (537558f1). `tools/card_check.py` on the card: the same four failures before and after the edit (`D4`, three header sections without `**Redoes:**`). `python3 .claude/hooks/guard.py paths consultant` on every path written.

## 2026-12-27 · M126 · Coverage that counts a never-run part of a line as run

The consultant, kind `method`, on M126 alone (raised by the orchestrator after `S4 survivors, input part 1`). No review of the method was held in this call.

**The question.** `tools/spec_check.py` reads a line as reached when a statement on it has a non-zero count, and a branch as reached when its count is non-zero. M119 (a site owes a reason), M120 (a reason becomes untrue) and M125 (a `golden_note`'s claim of no reach becomes untrue) all read that set. `input`'s survivor run showed `mods.shiftKey = false` (`mirrors/cm6/view/src/input.ts:179`) never run before its own F1073 and F1074, while the coverage counted it reached. Is the measure wrong, and where?

**What the cause is.** Two parts, both traced.
- *c8 counts a line from a range that spans the whole line.* v8-to-istanbul says so in `applyCoverage`, and it is by design. A line that holds a never-run part (the body of an unbraced `if`, the right side of `&&`) therefore counts as run, and only a branch of count 0 shows the gap. On one page's coverage file of `input` (`coverage-browser-1557662-1798343898520-3.json`), c8 gives line 179 a count of 1 and the branch `179:8` to `179:29` a count of 0. So the line count is never evidence for a part of a line; the branch is, provided its count is exact.
- *c8's merge of several scripts inflates the branch counts.* Every page of a browser chunk loads its own bundle at its own URL (`.scratch/browser-runner/ferrum-view-<chunk>-<pid>/bundle.js`), and `browser_coverage` gave all of them to one c8 run. c8 merges the raw V8 data of one URL exactly, by offsets. Across URLs it merges the reports through istanbul-lib-coverage, whose `mergeProp` gives a range one report lists and another does not the count of that other report's nearest container. Over the eight processes of `input`'s generators other than `gen-mut.ts`, c8 gave `179:8` a count of 77. The raw V8 counts at that offset of each bundle's text, read without the source map, sum to 0. `merge_coverage` then keyed a branch by its start alone, so an `if` body and the code after it, which can start at one place, were summed into one.

So the B6 note was true until `gen-mut.ts` (3 runs, from 2 pages, by the raw counts), and the c8 report named in M126 postdates it. M126's deduction (esbuild rewriting the `if`) was not the cause: the build does not minify (`tools/cm6/browser.ts`).

**The decision.** The tool measures exactly, and the card does not change.
- `browser_coverage` runs c8 once per page bundle (the coverage files grouped by their scripts' URLs, four c8 runs at a time), so that each report is exact for its script.
- `merge_coverage` joins Node's report and the bundles' reports. A line is reached when any report reaches it. A branch is a range of the source (its start and its end). Its count in a report that lists it is that report's. In a report that does not list it, it ran where the innermost range holding it ran, unless that range's ranges of count 0 cover it whole. This follows what V8 omits: a nested range whose count is its parent's, and every range inside one never run. A function's own range counts as a container, because c8 lists a method V8 never compiled only as a function: without it, a bundle that holds the class but never calls `keydown` made `179:8` reached through the class's range.
- The tool prints how many ranges it counted run only through a gap left beside a crossing range of count 0 (c8 maps a range's ends to the last mapping at or before them, so the two arms of a conditional can map to ranges that cross). A reader of coverage samples those against the raw counts.

**Why.** The site list is what M119, M120 and M125 compare against, and an error in it is hidden in the worst direction: a site counted reached owes no reason and fails no check, so "a case of cm6 nobody ran" disappears from the specification without anyone seeing it. The whole-line rule cannot be changed without leaving c8, and it does not need to be: exact branch counts already show the never-run part, as the card's form for a partly reached note asks (Q40 and M115: the unreached branch in backticks). What made the branches lie was the merge, and the merge is ours.

The form question M126 raised is already settled. A "Partly reached" note's reached sites are evidence, and the card says a site a note only cites as evidence is written without backticks (M125). `input` part 1's run removed B6's note, so no note of this kind is left to correct for this reason.

**Tried.**
- On the coverage files of the `input` run of 2026-12-27 (66 pages, 9 bundles; a copy kept in the consultant's scratch): 0 sites left the unreached set and 12 joined it (`buildtile.ts:507`, `:508`, `:530`, `:532`, `:538`, `:550`; `domobserver.ts:624`, `:627`, `:668`; `input.ts:144`, `:190`, `:192`). Ten of the twelve, read against the raw V8 counts at the bundle text without the source map, count 0 (`buildtile.ts:538` and `domobserver.ts:624` were not read). `input.ts:179` stays reached there, correctly, since `gen-mut.ts` runs it 3 times.
- On the whole run of 2026-12-25 (`.scratch/spec-check`, 48 bundles, before `gen-mut.ts`), counted as (file, line) pairs: 529 sites before, 547 after; 0 left, 18 joined, `input.ts:179` among them. Ranges counted run through a gap beside a crossing range: 19 on `input`, 21 on the whole run. Two such crossings read against the raw counts both ran on both arms: `domchange.ts:94` (56 and 2) and `tile.ts:349` (82 and 6).
- Seen to fail on a defect made on purpose: with functions removed as containers, the `input` trial lost all 12 added sites.
- `python3 tools/spec_check.py ferrum-view --chunk layer` with the changed tool ran end to end and passed.

**What changes for the runs.** The new measure only adds unreached sites (none left in either trial). A survivor run's `spec_check --chunk` therefore meets no new `GOLDEN_STALE` failure (it can meet fewer), prints one more line, and may print a longer list of its chunk's sites without a reason, which does not fail `--chunk`. The whole run after the survivors fails on each new site without a reason (M119). The plan's row "S4, survivors" now sends those sites, by chunk, to coverage runs as after the last matcher, merged before the second sample is drawn, since that sample draws coverage sites.

**Alternatives that lost.**
- *Read a site by the point where a range starts, not by the gap it leaves.* Tried: it called 9 more sites unreached on `input` and 7 on the whole run, among them `domchange.ts:94` and `tile.ts:349` (`input`) and `editorview.ts:457` (the whole run), where the raw counts show both arms run (`editorview.ts:457` and `:458`: 4 and 3). False unreached sites cost producers reasons for code that runs.
- *Keep c8's merge and patch its counts.* The inflation comes from istanbul's container rule, which cannot be told apart from a true count once merged.
- *Load one bundle at one URL for every page.* Smaller change to c8's input, but it would make the build's output path shared between concurrent pages and chunks, and different chunks' bundles differ (esbuild renames symbols), so a shared URL would merge different texts by offset.
- *Read only the raw V8 data, without c8.* Exact, but it would rebuild c8's source-map handling in the tool. Kept as the reference the trial used instead.
- *A card sentence telling producers not to trust line counts.* The defect is in data the tool holds, at every run, including runs that never look.

**Confidence.** High that each bundle's report is exact and that the merge loses no unreached site: shown on both trials and on a defect made on purpose. Medium on the ranges counted run through a gap beside a crossing range: the two read were right, the rest (19 and 21) were not each read, and the tool prints their count so a reader can sample them.

**Reopens.** A site the new measure counts reached that a mutant there survives on every fixture reaching its entry (the way T8 found `:179`). A sampled range of the printed gap count that the raw counts show never ran. A c8 or v8-to-istanbul version that changes how it maps range ends.

**Expectations.** E293 (below in the ledger). E292 (M125) is not due; its measure now reads the `GOLDEN_STALE` failures under this measure.

**Binding text.** `tools/spec_check.py` (`browser_coverage`, `merge_coverage`, the call in `main` and its printed line, the module docstring); `tools/README.md`, its row. `docs/parity/ferrum-view/plan.md`, the row "S4, survivors". M126 removed from `docs/workflow/questions.md`. Ledger: E293, and an escape of class `tool`.

**Checked against.** `tools/spec_check.py` at HEAD bcc9e743: `browser_coverage`, `merge_coverage`, the coverage block of `main` (where the site list is written and `coverage_missing`, `coverage_stale` and `golden_stale` read it) and the module docstring's M119 rule, read before the change. `tools/cm6/browser.ts` (the build: no minify, external source map; coverage per page). c8@10's `report`, `@bcoe/v8-coverage`'s merge, v8-to-istanbul's `applyCoverage` and istanbul-lib-coverage 3.2.2's `mergeProp` in the npx cache. Runs: c8 on `coverage-browser-1557662-1798343898520-3.json` alone (line 179 count 1, branch `179:8`-`179:29` count 0); c8 over the 58 files of the eight non-`gen-mut` processes (`179:8` count 77) against the raw V8 counts of the same files (0) and of all 66 (3, from 2 pages); the two trials above, recounted from their saved reports; the raw counts of the twelve added sites, of the two crossings and of `editorview.ts:457-458` on the whole run; the point rule against the gap rule on both trials; `--chunk layer`. `docs/parity/ferrum-view/plan.md` line 130 (the matcher's coverage item and its price) and the row "S4, survivors"; the card's "Survivors: every run" and the golden_note form of its item 4. `python3 .claude/hooks/guard.py paths consultant` on every path written.

## 2026-12-27 · The interval review after `input` part 2; M127

The consultant, kind `method`, at the step boundary after `S4 survivors, input part 2`, where `tools/ledger.py add step` printed the review due at 1,052,675 tokens of worker runs since "The interval review after `render` part 4; M125". Those tokens are five survivor runs, each merged: `render` parts 5 to 7 and `input` parts 1 and 2. The consultant call on M126 fell between them.

**What the five runs gave.** 101 surviving rows at 83 entries: 56 became cases (a fixture that kills the mutant, shown by `spec_mutants --write`), 45 equivalents, none unrecorded. `render` is settled (`spec_mutants --check` not settled 0). The share of cases rose to 55%, from 28% in the interval before, as `render`'s code under `DROP` (the debug guard, the composition read from the DOM) ended with part 4.

**Where the tokens went.** 1,052,675 against figures of 857,500, 1.23 summed. The ratios: `render` parts 5 to 7 1.16, 1.22, 1.39; `input` parts 1 and 2 1.15, 1.23. No run compacted; the largest, `input` part 1, ended at 228,603, below the 250,000 where a safe point allows a compaction. The cut of 200,000 holds as the last review set it, and E289's clause (no run within 1.5 times its figure writes a row after a compaction) is met in this interval. The run that cost most for its entries, `render` part 7 (1.39 on 14 entries), wrote the most cases, 16 rows killed. That is what E291's case term is to test at the stage's refit; nothing in the figure changes now.

**Defects found by a later step, by the step that made them.** I read each escape row of the period and the run notes that fixed them, and the old text of the high one at the commit that wrote it.
- *Twenty low row escapes*, each a case the old text left out, which its fixture now states: seven found by `render` part 5, three by part 6, three by part 7, three by `input` part 1, four by part 2. Eighteen were made by S2 (a) runs (2026-12-20 to 12-24), two by S4 matchers (`render` part 4 and `input` part 2, 2026-12-25). Two were claims of no reach written without a probe (`view.DocView.measureTextSize.render.B2`; the two skeleton notes at `docview.ts:384`), one a route named from reading (`view.InputState.update.B4`). Every one was written before 2026-12-26 18:49 (dce453c7), when the producer step was changed for this kind (`docs/workflow/specification.md` §5 item 2: a behavior states a result only for the cases a fixture or probe runs). So none is a recurrence, and the survivors step is the reader built to find them. E287 measures the producer change at `ferrum-language`'s sample.
- *One high row text*, `view.TextTile.coordsIn.render.B6`, made by S2 `render` (a) part 3 (43297966, 2026-12-21). Its text, read in its `corrected` field: "Chromium's ranges of one character never gave a zero-width box in the probe, so switching the flag on changed no value". A soft hyphen at a soft wrap gives one, and the Safari page then returns another rectangle (F1048, F1049, F1052, F1053). It is the claim over a class from the cases tried that the producer change answers, made before it. But it shows something the change does not say. The claim was about what a browser's layout gives. In Ferrum that number is a surface's answer through the layout contract (D4), so "Chromium never gives it" would be no reason even had it been true. The survivor runs judge equivalents on such numbers from here on. The rest of `input` reads pointer coordinates (`getClickType`, `input.ts:662` on), and `heights`' 208 rows sit largely at guards on measured values (`viewstate.ts:279`, `:281`, `:338`, `:346-347`; `heightmap.ts:464-473`). The card's reason (b), "no input Ferrum's types can express", does not say that a measured value is such an input. A run can read "input" as the editor's inputs alone and settle a guard on "the page never measures 0". That error would be hidden: the row stays settled, and only a drawn sample could catch it. The rule is now written where the runs and the second sample's verifiers read the reasons (below).
- *The card escape of `input` part 1's section* (it carried my M125 trial's reading of `input.ts:177-179`) and *the tool escape* behind it were traced and fixed in the M126 call (f548d2e9). Its coverage now runs per page bundle, and `input` part 2 passed under it at its merge.
- *Untrue skeleton notes, read across chunks.* `spec_mutants --report` lists the mutants killed at a noted entry whose note says nothing reaches it. On every chunk's committed rows it lists one: `tooltip.ts:52`, whose note says `if (!tip) continue` "is reached by no input". It means the `continue`, which no input takes, and forcing it taken kills the mutant. That is true. A check that compared notes with the mutants' `reached` counts would flag ten notes on all chunks, each a claim about one side of a reached entry. Telling those from a claim about the entry needs the branch the note names. That is a reading, which the survivors step makes at each noted entry of its range. No change.

**The ops the runs added as `harness`, and M127.** The orchestrator pointed at the ops of this period that model the page: `page.keyboard`, `window.noVisualViewport`, `page.windowScroll`, `view.createShadow`, `page.shadowActive`, and the widget option `coordsSeq`. `coordsSeq` is a `WidgetType.coordsAt` answering differently to identical calls. It is an input, since `WidgetType` is open and a Rust widget can hold state behind its method. `page.keyboard` sets `window.visualViewport.height`, a value cm6 reads, on the run's model of what an open iOS keyboard leaves. If that model is wrong, only the case's label is wrong: the fixture still records cm6 on a value a platform can report. I read on from them, and the finding is older than these runs.

*M127. An op only `harness` of a browser chunk is counted as waiting for its replay.*

*The decision.* `tools/spec_check.py` counts, among the ops of `raw/fixture-ops.jsonl` with no row of `raw/replay.jsonl`, the ops whose kinds are only `harness` in a chunk that `order.json`'s `engines` marks `browser`. It goes on leaving out a Node chunk's ops that are only `harness`. `docs/workflow/specification.md` says so where it lists `raw/replay.jsonl` and where it states the count. The specification is approved at zero, as before.

*Why.* The brief says the replayer's treatment is decided for "each op that is not only `api`". The tool left out ops only `harness` too, from `ferrum-state`'s S5 (81ee918d, 2026-11-14). There those ops are the program's computations (`let`, `slice`, `sum`: 95 ops), which the replayer's evaluator runs by definition. In `ferrum-view` every chunk is a browser chunk. Its 267 ops only `harness` include about 90 that set what cm6 reads (`page.scroll`, `page.visualViewport`, `dom.focus`, `page.style`, `clock.advance`) or read what cm6 drew (`dom.describe`, `dom.rect`). Each such op is an input a surface gives through D4 or D8, or an output of the render model of D7, and Ferrum's replayer must give it a counterpart. The exemption's reason, "no cm6 value to compare", does not reach them, and S5's approval at zero would have passed without a decision on any of them. The cost would have surfaced at implementation, when the test-writer met a fixture it could not replay. By then D4's and D8's entry points are fixed, and an input they lack is a change to a contract surfaces implement.

*Tried.* With a temporary one-row `raw/replay.jsonl` (removed after), `python3 tools/spec_check.py ferrum-view --no-run` prints 648 waiting, which is the 649 a computation on the committed `raw/fixture-ops.jsonl` gives, less the row. The old rule gives 382 on the same file. `python3 tools/spec_check.py ferrum-state --no-run` prints 0, as before. `raw/replay.jsonl` does not exist for `ferrum-view` yet, so no S4 run sees the change. S5 writes 267 more rows, most of them the program's own computations with `how` `run`.

*Alternatives that lost.*
- *A new kind for ops that touch the page*, which would keep the computations out of the count. It means re-tagging ten interpreters by judgment, and a later op tagged wrongly would hide again. Counting by chunk engine is computed from data the tool already reads, and the extra rows cost a line each.
- *A sentence for S5 alone.* The count is what S5's approval reads, and an op added after S5 waits on it. A sentence binds one call, and a check binds every one.

*Confidence.* High that the count now matches the brief's rule and that the exempted ops include inputs and outputs Ferrum must replay (read in the op list). Medium on the cost estimate at S5, since how many of the 267 are computations is a reading S5 makes.

*Reopens.* A crate whose browser chunks' computations outnumber their page ops so far that the rows cost more than a re-tagging would.

**Measured values in the survivors' reasons.** The card's "Survivors: every run" (b) and the plan row "S4, survivors" now say: what the runner's Chromium measures, or never measures, is no reason. A measured value (a rectangle, a size, a line height, a scale, a scroll offset, a pointer's coordinates) is in Ferrum a surface's answer through D4 or with an event (D8). A size or height of 0, a scale other than 1 and a negative coordinate are answers a surface can give: an element not shown, a zoomed view, text scrolled above the viewport. Such a row is settled by a case the page can make, or by the code alone. Whether a size, a height or a scale can be negative, NaN or infinite is left to D4, as Q171 (`docs/parity/ferrum-view/questions.md`), which an `equivalent` resting on it names. Confidence high for the part decided: every native text system reports an empty box as 0, and Ferrum's surfaces scroll and may zoom. A case is the floor whichever form D4 takes, since a fixture D4 later leaves out costs one replay row. It reopens if D4 gives the core no scale, which turns the scale rows' cases into fixtures of code D4 drops. Settled rows: of every chunk's `equivalent`s, I searched for those resting on a browser's measure. Row 97 of `raw/view-mutants.jsonl` rests partly on finite sides, and Q171 names it. The others rest on feature detection disposed `DROP`, on the W3C IntersectionObserver specification, or on arithmetic.

**Expectations.** None reached its point in this interval (E284, E289, E293 at the survivors' last merge; E291 at the refit; E292 and E285 at the second sample). New: E294 (M127), E295 (the measured-value rule).

**Open method questions.** M109: no run compacted in this interval, so its count gains nothing. M96 is decided before `ferrum-view`'s first `# Panics` text. Neither changes.

**Binding text.** `tools/spec_check.py` (the replay count and its docstring line); `docs/workflow/specification.md`, the `raw/replay.jsonl` line of its file list and the paragraph on `raw/replay.jsonl`; `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" (b); `docs/parity/ferrum-view/plan.md`, the row "S4, survivors" (b), with the reasons of its figure cut to their references so that the row stays within `check_refs`' 6,000 bytes; `docs/parity/ferrum-view/questions.md` Q171; `docs/workflow/questions.md` (its counter of the next id). Ledger: E294, E295.

**Checked against.** `docs/progress/ledger.jsonl` rows 1683 to 1712 (every step note and escape of the period), and the ratios computed from the five step rows' tokens and figures. `git log` dates of 43297966, 9f2c1b75, e3629345, bfb43ea2, 943dac24, a107b26f and 14117577 against dce453c7. The `corrected` field of `view.TextTile.coordsIn.render.B6`. `tools/spec_mutants.py` `report` (the `UNREACHED` list) and `--report` run on all ten chunks: one listed (`tooltip.ts:52`), its note and rows 19 and 20 read. A computation of skeleton notes against the rows' `reached` counts: 10 flagged, each read. `tools/spec_check.py` `main` (`engines` from `order.json`, the replay count) read before the change, and `git log -S` on the exemption (81ee918d). `raw/fixture-ops.jsonl` of both crates: kinds per op, 1,265 ops for `ferrum-view`, 267 only `harness`, of which the page ops were listed by prefix. `oracle/cm6/input/interp.ts` `page.keyboard`, `page.windowScroll`, `ext.dispatchOn`, `view.createShadow`. The unsettled `survived` rows of `heights` and `input` with their source lines. Every chunk's `equivalent`s searched for a browser's measure, finiteness and zero sizes, with the matches read. `tools/card_check.py` on the card: the same four failures before and after the edit.

## 2026-12-27 · The interval review after `input` part 8

The consultant, kind `method`, at the step boundary after `S4 survivors, input part 8`, where `tools/ledger.py add step` printed the review due at 1,026,827 tokens of worker runs since "The interval review after `input` part 2; M127". Those tokens are six survivor runs, each merged: `input` parts 3 to 8.

**What the six runs gave.** 121 surviving rows at 93 entries: 53 became cases (a fixture that kills the mutant, shown by `spec_mutants --write`), 68 equivalents, none unrecorded. `input` is settled (`spec_mutants --check`: survived 92, equivalent 92, not settled 0). The share of cases, 44%, sits between the last two intervals' 28% and 55%: most equivalents rest on code disposed `DROP` (the IE branches, `LOG_input`, `brokenClipboardAPI`, `captureCopy`, `flushIOSKey`, the context window's record), each a disposition M124 lets qualify where no open question holds it.

**Where the tokens went.** 1,026,827 against figures of 1,023,000: 1.004 summed, ratios 1.06, 1.05, 0.84, 1.22, 0.94, 0.93 (median 0.995). No run compacted; the largest, part 6, ended at 195,554. The cut of 200,000 holds, and E289's clause is met again. No figure is refit mid-stage (M62).

**Defects found by a later step, by the step that made them.** I read every escape row of the period (`docs/progress/ledger.jsonl` rows 1716 to 1744).
- *Twenty-three low row escapes*, each a case the old text left out, which its fixture now states. Twenty-two were made by S2 `input` (a) parts 1 to 3 (a107b26f, 943dac24, 6511c39b: 2026-12-20 and 12-21) and one by the S4 `input` matcher part 1 (5ca27ec1, 2026-12-25). All come before dce453c7 (2026-12-26 18:49), which changed the producer for this kind; none recurs, and the survivors step is the reader built to find them.
- *One of them with another cause*: the skeleton note at `input.ts:796` assumed a design of D8's entry (a paste always carries its text) that no decision makes. It is the same kind of error as the measured-value claim the last review answered: a run treats a form of an entry point S5 has not decided as a fact. The rule now in the card's (b) speaks of measured values; I read the three noted entries of `heights` (`raw/heights-skeleton.jsonl`: `heightmap.ts:654`, `viewstate.ts:221`, `:228`) for the same assumption, and each rests on the code's own structure (callers, the condition before it). No change.
- *One card escape* (c3793df3, the survivors' card written at T8b): the card described `R` as "never short-circuiting"; `tools/cm6/mutate.cjs` `__fmL` evaluates the left side and returns the right operand. Its cause: an operator described from its name and from half of the tool's own header line ("R (both evaluated, the result the right side: the operator never short-circuits)"). `input` part 4 corrected the card's `R`. I read the rest of that sentence against the helpers (`__fmC`, `__fmL`, `__fmN`, the statement wrap at `mutate.cjs:134`): three more operators were stated without what decides a side effect. `T` and `F` still evaluate the condition; `N` does not evaluate the chain at all; `S` skips the expression of the `return` or `throw`; `Z` skips the loop statement, a `for`'s initializer with it. A run judging "both sides give one result" on a condition with a call in it reads exactly that. The card's sentence now states each from the helpers and sends the run to them before it judges a side effect.

**The choice `input` part 7 made on its own: `browser.set` after the view exists.** F1171 to F1174 set `browser.mac` or `browser.android` after an Android page built the view's `EditContextManager` (`mirrors/cm6/view/src/domobserver.ts:87-90`), so that the manager's `textupdate` handler runs its period rewrite (`domobserver.ts:617`) under mac, or under neither flag. cm6 never runs that pair: on a Mac, Chrome takes the DOM path, whose own rewrite is at `domchange.ts:136`.
- *It is sound, by the plan's own reason.* `docs/parity/ferrum-view/plan.md` property 6 says a fixture under a platform state records what cm6 computes under it, "which is what Ferrum computes from the flag or the geometry its surface gives (D8)". Under D8 every surface delivers text through the protocol shaped as `EditContextManager` receives it, so in Ferrum the manager's code runs on a Mac and on Windows, and its platform test reads a flag the surface gives. The handler reads the flag at call time (`browser.ts` is an object read at each use), so the fixture holds cm6's code on exactly that input. The flag is the plan's; only the order (the manager first, the flag after) is the run's, and it is the order a Ferrum surface is in.
- *What it leaves for S5.* Two things the run could not decide and need not. First, how Ferrum's replayer gives a flag set after the view is created depends on D8's form of the flag (per view or per event). Second, a value cm6 derives from a flag at module load keeps the page's platform after the op: `mirrors/cm6/view/src/keymap.ts:79` `currentPlatform` and `draw-selection.ts:7` `drawMainRange` do. A fixture whose output reads one after `browser.set` would record a state no platform has. The four fixtures read only the `textupdate` path, which reads its flags at the call; `render`'s six `browser.set` fixtures read `TextTile.coordsIn`, which reads `browser.chrome` and `browser.safari` at the call. Both points are now in the plan's S5 entry for D7 and D8, which the replay rows of `browser.set` are written under (M127 counts both ops as waiting for a replay row, since their kind is `internal`).
- *The floor for a person on a Mac.* cm6 on a Mac gives the DOM path's rewrite, Ferrum the manager's. For the event macOS sends (a space replaced by ". "), I traced both by hand: each ends with two spaces and the cursor after them. Not run, and a deduction over one event. D8 already reopens on "a cm6 composition test whose result depends on the DOM path rather than on what the change does"; the S5 `rust-researcher` reading of the native protocols is where the events a Mac sends are known, and that is the reading that would show a difference.
- *Alternatives that lost.* Refusing the fixtures as a state cm6 never runs: it would leave the mac disjunct of a handler every Ferrum surface runs unpinned, and keep the `golden_note` the plan reserves for a state a run cannot set. Asking for a decision before such an op is written: the interval review is that reading, and it found the op sound; a run that sets a flag is already bound by property 6 and counted by M127 at S5.

**Background commands at a worker's report.** `input` part 4 left a command running after its report, which the orchestrator stopped. From part 6 the orchestrator added a sentence to each spawn prompt, and parts 6 to 8 reported with nothing running. A sentence the orchestrator must remember at every spawn is the kind of rule that is lost at its next compaction (M46). `.claude/hooks/scratch_dir.py`, which already gives every agent with a definition its working directory and its checkpoint rule at the start, now gives this one too: end every command you started in the background, or wait for it, before you report. Tried with `printf '{"agent_id":"trial1","agent_type":"spec-auditor"}' | python3 .claude/hooks/scratch_dir.py`: the context ends with the sentence. The orchestrator no longer adds it.

**The cut of `heights`.** The plan row "S4, survivors" cuts a chunk by file, then by unit, each part taking whole units; it had no case for a unit whose figure alone passes 200,000. `ViewState.measure` holds 33 surviving entries (232,000). The row now says that such a unit is cut by a line between two of its entries; the progress file's cut at `if (measureContent)` (`mirrors/cm6/view/src/viewstate.ts:333`) is one. A whole unit at 232,000 would end near 232,000 to 290,000 at the ratios measured, across the 250,000 where a compaction may start while M109 is open, and the two halves share only the function's reading. The tail of `viewstate.ts` at 204,000 is above the line: the orchestrator moves a whole unit (`scaleBlock`, one row) to the part at 148,000; parts need not be contiguous. To keep the row within `check_refs`' 6,000 bytes, its parenthetical history of M126's 18 sites goes (M126's record holds it).


**Running the settled rows again on the fixtures as they are, tried and not adopted.** A row a run settles `equivalent` was `survived` at T8b, before the fixtures later parts of its chunk wrote. A later fixture can kill it, and nothing runs it again. I ran `python3 tools/spec_mutants.py ferrum-view input --ids <the 92 survived ids> --cut 30 --min-ms 60000` (a trial: rows to `.scratch/mutants/ferrum-view-input/rows.jsonl`). It ran 50 of them in 22 minutes before my limit of 25 stopped it, after a plain run of 1,190 fixtures in 76 seconds. One came back killed: row 164 (`L` at `mirrors/cm6/view/src/domobserver.ts:593`), killed by F1144, a fixture of part 5, settled by part 7 on the `DROP` of the context window's edges. Its reason still holds: unmutated, the line moves an update's start to the anchor only when the anchor lies before the window, and Ferrum, which has no window under D8, gives what unmutated cm6 gives for every document its window covers. The kill shows the mutant's difference in cm6's own code, which is what a `DROP` reason allows. Not adopted as a step, for the reason that decides it: a row a present fixture kills is a decision that fixture already pins, so a false `equivalent` there leaves the proof whole and is wrong only in its prose. The error that weakens the proof is an `equivalent` no fixture contradicts, which only a new program shows, and that is the second sample's drawn reading (E285). The rerun would cost hours of the machine over the 516 rows for a yield of 1 in 50, harmless. Row 164 stays as it is: its `equivalent` is true, and `spec_mutants --check` passes on it. Reopens if the second sample finds a drawn `equivalent` false that a fixture present at its run already killed, which would mean the runs read their reasons without the fixtures they had.
**Expectations.** None reached its point (E284, E289, E293 at the survivors' last merge; E291 at the refit; E285, E292 at the second sample). New: E296 (the background commands, at the survivors' last merge), E297 (the operators, at the second sample's last merge).

**Open method questions.** M109: no run compacted, so its count gains nothing. M96 unchanged.

**Binding text.** `.claude/hooks/scratch_dir.py` (the third text and its docstring paragraph); `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run", its first paragraph (the operators); `docs/parity/ferrum-view/plan.md`, the row "S4, survivors" (a unit above the line) and the entry "D7 and D8" (the replay rows of `browser.set`). Ledger: E296, E297.

**Checked against.** `docs/progress/ledger.jsonl` rows 1716 to 1745 (every step note and escape of the period), ratios computed from the six step rows' tokens and figures. `git log` dates of a107b26f, 943dac24, 6511c39b, 5ca27ec1, c3793df3 against dce453c7. `tools/cm6/mutate.cjs` header (lines 13-20), `HELPERS` (`__fmC`, `__fmL`, `__fmN`) and the statement wrap (line 134), read before the card's sentence was rewritten. `mirrors/cm6/view/src/domobserver.ts:87-90` and `:585-628`, `domchange.ts:128-145`, the module-level reads of `browser` in `mirrors/cm6/view/src/*.ts` (grep: `input.ts:527`, `:658`, `draw-selection.ts:7`, `:128`, `domobserver.ts:22`, `keymap.ts:79`), `oracle/cm6/input/interp.ts` `browser.set` (header and op), `gen-mut-7.ts` lines 106-115, `oracle/cm6/render/gen-3.ts` lines 390-400, `raw/fixture-ops.jsonl` (render's `browser.set` row, kind `internal`), plan property 6. `raw/heights-skeleton.jsonl` notes. `.claude/hooks/scratch_dir.py` run on a `spec-auditor` and a `consultant` input. `tools/card_check.py` on the card: the same four failures as before the edit. `tools/check_refs.py` on the three files: no finding. The rerun's rows (`.scratch/mutants/ferrum-view-input/rows.jsonl`, 50 rows), row 164 of `raw/input-mutants.jsonl` with its `equivalent`, F1144's program, and `mirrors/cm6/view/src/domobserver.ts:593-594`.

## 2026-12-27 · The interval review after `heights` part 5

The consultant, kind `method`, at the step boundary after `S4 survivors, heights part 5`, where `tools/ledger.py add step` printed the review due at 1,034,680 tokens of worker runs since "The interval review after `input` part 8". Those tokens are five survivor runs of `heights`, each merged: parts 1 to 5 (`heightmap.ts` whole, `viewstate.ts` 72 to 327 and `scaleBlock`).

**What the five runs gave.** 121 surviving rows at 95 entries: 64 became cases (a fixture that kills the mutant, shown by `spec_mutants --write`), 57 equivalents, none unrecorded. `heightmap.ts` is settled; `spec_mutants ferrum-view heights --check` leaves 87 rows in `viewstate.ts`. The share of cases rose by part, 9 of 31, 10 of 27, 8 of 18, 19 of 25, 18 of 20, as the runs moved from the height map's internals into `ViewState.update` and `ViewState.measure`, whose behaviors had stated few conditions alone.

**Where the tokens went.** 1,034,680 against figures of 883,000: 1.17 summed, ratios 1.08, 1.03, 1.05, 1.39, 1.35. No run compacted; the largest, part 4, ended at 236,400. The orchestrator read the two high ratios as the case share. I fitted the 25 survivor runs whose notes give entries and rows killed (`docs/progress/ledger.jsonl`, the `S4 survivors` step rows from `tooltip` part 2 on): tokens on entries alone (a noted entry at 0.375 of one) leave a root mean square error of 38,100; with a term per case written, 35,344, the terms 97,502 a run, 3,922 an entry and 3,003 a case. The reading holds in direction and is small beside the spread, which is the work's. E291 refits at the stage's end, as M62 says; nothing changes now. Part 3 put two files in one run to spare a run's fixed part, at 1.05 of its figure: parts need not be contiguous, and this one cost nothing for it.

*What the next part's figure means for compaction.* Part 6 (`ViewState.measure` 335 to 376, 21 entries) is priced 184,000. At part 5's ratio it ends near 248,000, and with the fitted case term near 240,000: at the 250,000 where a compaction may start while M109 is open. Cutting it again repeats the fixed part (about 100,000) to avoid a compaction whose harm M109 has not shown and which M110 lands at a safe point. But a safe point needs a checkpoint, and the card's rule placed one after each unit: a part that is one unit cut by line would write none until its end, so a compaction past 400,000 would land anywhere. The card's "Survivors: every run" and the plan row "S4, survivors" now say that a unit cut by line, or one above ten entries, is settled in groups of a few entries in line order, with a checkpoint after each. Confidence high that it costs nothing (a checkpoint is one call) and that it puts a safe point where none was; E300 reads it on part 6's transcript.

**Defects found by a later step, by the step that made them.** I read every escape row of the period (`docs/progress/ledger.jsonl` rows 1749 to 1790).
- *Thirty-five low row escapes*, each a case the old text left out, which its fixture now states. All were made by S2 pilot `heights` (a) parts 1 and 2 (ba1b0518, 04c931ec, 2026-12-19), before dce453c7 (2026-12-26 18:49), which changed the producer for this kind (`docs/workflow/specification.md` §5 item 2). None recurs; the survivors step is the reader built to find them, and E287 measures the producer change at `ferrum-language`'s sample.
- *One high row text*, `view.ViewState.measure.B12` (04c931ec). Its old text, read in its `corrected` field, said that "narrowing the parent to 300 px under wrapping gives lineLength 37.5 and re-estimates unmeasured lines", citing the probe case `wrapNarrow` of `docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-c.ts:110-121` (2,003 lines of 300 characters, 600 to 300 px). At `mirrors/cm6/view/src/viewstate.ts:338` `refresh` becomes what `HeightOracle.refresh` returns, and that is true only when the line height moves by more than 0.3 or the wrapping changes (`mirrors/cm6/view/src/heightmap.ts:58`); a new line length alone never sets it. F0590 and F0591 narrow from 600 to 400 px over lines one unit high and keep every height. So the text stated as a property of narrowing a result its one case got by another route, which I did not establish (not run). Cause traced to the text written at 04c931ec; it is the claim over a class from the case tried that the producer change of dce453c7 answers, made before it. The `viewstate.ts` rows still to settle sit in behaviors the same run wrote, and the survivor runs read each; the second sample reads the rest (E270 counts the kind).
- *One card escape* (610994c0): `heights` part 1's section gave `input`'s next fixture id, F1191, where `fixtures/heights.jsonl` ended at F0504. The worker followed the card's general rule (the id after the file's last) and wrote F0505 on, so it cost nothing. The orchestrator then wrote each later section's id from the chunk file, a practice its context holds and a compaction can lose (M46). The fact is data: `tools/card_check.py` `next` already checks a card's first question id for the same reason (`layer-q7`, "The interval review after four survivor runs"). It now checks the first fixture id too: `ids from F<n>` must be the one after the last id of the chunk's fixtures file, the chunk named by the nearest `fixtures/<chunk>.jsonl` or `oracle/cm6/<chunk>/` path of its paragraph, and a paragraph that names none fails, since ids run per chunk file. Tried on the card at each of its last 40 commits: it fails on 610994c0 and d1250c39 (the faulty section, "F1191 … ends at F0504; the run's first fixture id is F0505"), the escape row being the reference that shares nothing with it, and on no other revision; it passes on part 6's section (F0604, after F0603).

**Q174, and a result seen beside a run's rows.** Q174's fact (a one-line map from `HeightMap.empty()` under an inline replace keeps height 0) rests on a dry run of `heights` part 1's generator that the run changed before it committed, so no committed output holds it, and the question says its card gave no route for a case found beside its rows. A result a run states reaches a reader only as committed output (the rule my definition carries; six escapes wrote such a fact from memory). The card's "Survivors: every run" now says: a result seen outside the run's rows that no behavior states is a question, and its program is kept as a case of a `probe-*.ts` in the chunk's `oracle/cm6/<c>/`, committed with the run's output, which the question cites. Those paths are inside the role's write rules (`guard.py paths spec-auditor`). It is not a case of the run, since a fixture must name a behavior that states its result and the run's card is its rows. Q174 itself is a question of the crate; whether a case of `HeightMapText.replace` is owed before the second sample is for the `question ferrum-view` call that takes Q172 to Q175.

**`heights` part 2's row 286, read under D1.** Its case measures from one past the map's end, which the run read as in the domain. D1 leaves a position past the document's end to what cm6's code for that call does, and a case records cm6 there; at worst S5 leaves the fixture out with a replay row. Sound.

**Expectations.** None reached its point in this interval (E284, E289, E293, E296 at the survivors' last merge; E291 at the refit; E285, E288, E290, E292, E295, E297 at the second sample). E291: a partial result with the fit above. New: E298 (the fixture-id check), E299 (the probe rule), E300 (checkpoints in a unit cut by line).

**Open method questions.** M109: no run compacted, so its count gains nothing. M96 unchanged.

*Alternatives that lost.* For the fixture id: dropping the number from sections and leaving the worker the general rule, which removes the second description but also the orchestrator's check that the generator and file it names are the chunk's; the check costs one function and keeps both. For part 6: a further cut, at a fixed part of about 100,000, against a compaction M110 already lands at a safe point once one exists. For Q174's kind: a rule that the run writes such a case as a fixture, which would make it name a behavior that does not state the result, or widen the card past its rows.

*Confidence.* High on the fixture-id check (tried on real revisions, fails on the defect only) and on the checkpoint rule. Medium-high on the probe rule: it binds a case seen once, and its measure is whether a later question rests on an uncommitted run.

*Reopens.* A card section whose first fixture id the check fails while correct (a chunk whose ids do not run from its file's last); a survivor run of a unit cut by line that still writes its first checkpoint past 250,000.

**Binding text.** `tools/card_check.py` (`next`, its docstring) and its row of `tools/README.md`; `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" (the checkpoint in groups; a result seen beside the run's rows); `docs/parity/ferrum-view/plan.md`, the row "S4, survivors", its sentence on checkpoints. Ledger: E291 (partial), E298, E299, E300.

**Checked against.** `docs/progress/ledger.jsonl` rows 1748 to 1790 (every step note and escape of the period); the ratios and the fit computed from the `S4 survivors` step rows' tokens and notes. `view.ViewState.measure.B12` in `raw/behaviors.jsonl` with its `corrected` field; `probe-viewstate-c.ts:110-121`; `mirrors/cm6/view/src/viewstate.ts:333-344` and `mirrors/cm6/view/src/heightmap.ts:55-73`; `git log` dates of 04c931ec and dce453c7. The card at 610994c0 (`heights` part 1's section) and `fixtures/heights.jsonl`'s last id (F0603 now). `tools/card_check.py` `main` (the `ids` and `next` blocks) read before the change, then run on part 6's section (passes), on 610994c0's section (fails as above) and on the card at its last 40 commits (only those two flagged by the new clause). Q174 in `docs/parity/ferrum-view/questions.md`; `guard.py paths spec-auditor` on a probe path under `docs/parity/ferrum-view/oracle/cm6/heights/` (0 outside). The plan row "S4, survivors" at 5,979 bytes after the edit, within `check_refs`' 6,000.

## 2026-12-27 · The review at the survivors' last merge

The consultant, kind `method`, at the step boundary after `S4 survivors, heights part 8`, the last survivor run of `ferrum-view`, where `tools/ledger.py add step` printed the review due at 1,074,369 tokens of worker runs since "The interval review after `heights` part 5". Those tokens are `heights` parts 6, 7 and 8 (`ViewState.measure` 335 to 376, `viewstate.ts` 466 to 556 and 564 to 743), each merged; `spec_mutants ferrum-view heights --check` leaves 0. It decides M128 and settles E284, E289, E296 and E300. E293 is measured by the whole `spec_check`, the next step, and stays open.

**M128 rested on a misreading.** M128 said that parts 6 and 7 wrote no checkpoint inside a unit, and that part 7's compaction was allowed only because a message ended without a tool call. I read both transcripts. Part 6 checkpointed after its groups 1, 2 and 3, at contexts of 204,786, 231,546 and 280,667, and compacted at the third; part 7 checkpointed after its group 1 at 256,913, and the hook allowed the compaction at that call (its decision, replayed on the transcript cut before the compaction, logs `why: checkpoint`). Each checkpoint ran at the end of a longer command, after a heredoc or a `cd … &&`, and `ledger.py usage --timeline` printed a command's first 100 characters; `.scratch/compact-log.jsonl` said `safe` and not why. The claim went into two step notes, M128, W99 and part 8's spawn prompt. The card's rule was followed by all three runs; nothing in it changes. What changes is the reading: the timeline now prints a checkpoint's text wherever it sits in a command, `[git commit]`, and a line for each compaction and each message the run received, using the hook's own pattern for a checkpoint (one home); the hook logs `why` (`checkpoint`, `commit`, `end of turn`). Tried on the three transcripts: every checkpoint and compaction above appears. W99 is rewritten to what happened; the escape is recorded (class `orchestrator`, low: no work product was wrong, but it would have justified a mechanism to force what the runs already did). It is related in kind to the escape of 2026-12-24 (M116), a figure read off the timeline by eye, which moved that figure into the watcher; this one moves the facts a merge note states about a run into the timeline's lines. M128 is removed from `docs/workflow/questions.md`.

**A resumed worker that stopped for a ceiling it did not have.** Part 8, resumed at its report line, reported again at 364,156, below its next line of 415,035, with row 808 open and the case it needed named as untried, "because of the token ceiling". The report-line message (`tools/ledger.py` `REPORT_LINE`) stays in a resumed worker's context, and nothing told it that its lines had moved. The message now ends with one sentence: if resumed, both lines move on with the run, it is told again at the next, and until then the message no longer applies. One case, about 25,000 tokens and a turn of the orchestrator; the sentence costs nothing and sits where the worker reads it. E303.

**Questions moved by hand.** At part 6's merge the orchestrator's script deleted `raw/heights-questions.jsonl` after its own assertion on `questions.md` had failed, and the two questions were rebuilt from the worker's transcript. The orchestrator wrote a practice in its notes. Moving a worker's questions file into `questions.md` is determined by data, done at every merge of a run that raises one (fifteen of S4's survivor merges), and a lost question is an error nobody sees: a decision never asked for. `tools/spec_join.py` already numbered and shaped such entries at the join; it now does it after the join with `--questions`, and removes a file only once `questions.md` reads back with every new entry, writing nothing on a question missing a field. Tried on part 8's question rebuilt from its transcript against `questions.md` at 35c0b528: it writes Q180 with the merged text (only the Raised by line's form differs, now the join's), and on a row missing four fields it fails and keeps the file. Skill item 6 names it; the note points to it. E302.

**Expectations.**
- E284, refuted in one clause: the 34 priced runs came to 1.241 of their figures (within 1.25), median 1.17 (within 0.8 to 1.25), but 9 compacted, every one at a safe point; the compaction clause was replaced on 2026-12-26 by E289's cut.
- E289, refuted on its reason though held by its letter: of the 19 runs after its revision, the 3 that compacted ended above 1.5 of their figures by the ledger, but a compacted run's ledger tokens include what the compaction dropped (M60), so the clause could hardly fail; by context parts 7 and 8 compacted at 1.31 and 1.33 of their figures and wrote rows after. Those rows are M109's to count at the second sample (M109's text now names their requests). No survivor run remains; a run whose reading before its first write is near 190,000, as `heights`' `viewstate.ts` parts were, compacts within any figure under 200,000, which the next crate's survivor plan prices from E291's refit.
- E296, confirmed: no run after d1250c39 left a command running (the four that started background commands received their completion notices; not paired id by id).
- E300, refuted on its letter: part 7's first checkpoint came at 256,913, where its first group ended after 194,168 of reading; parts 6 and 8 checkpointed first at 204,786 and 111,478. Each of the three compactions fell at a checkpoint, which is what the rule was for, and the rule stays for that reason.

**Defects found by a later step, by the step that made them.** Twenty-one low row escapes, each a condition a survivor's fixture now states alone. Nineteen were made by S2 pilot `heights` (a) part 2 (04c931ec, 2026-12-19), before the producer change of dce453c7; none recurs, and E287 measures that change at `ferrum-language`'s sample. Two (`view.ViewState.measure.B12`, `.B13`) were made by `heights` part 5 (908b6af0), which rewrote B12 for its high escape with the conditions it ran; the operands of `viewstate.ts:335-347` taken one at a time were part 6's rows, and part 6, the reader built for them, stated each. No step to change. The orchestrator's escape is above.

**Open method questions.** M109: three more compacted runs to count, all at a checkpoint; decided after the second sample as its text says. M96 unchanged.

*Alternatives that lost.* For M128: a hook that refuses a write to `raw/` after N writes without a checkpoint, the mechanism the question pointed to; the transcripts show the runs checkpointing, so it would guard against nothing seen. For the resumed worker: a one-time message from the watcher at `--resume`, through a second flag file the hook prints once; it needs code in two places for what one sentence in the message already read gives. For the questions: keeping the practice in the notes, which a session holds only in its context (M46).

*Confidence.* High that M128's premise was false (read in the transcripts and replayed through the hook). High on the timeline and log changes (tried on real transcripts). Medium-high on the resume sentence (one case). High on `--questions` (tried on the real question and on a defective row).

*Reopens.* A statement about a run's checkpoints or compactions that the new timeline contradicts; a resumed worker that again stops below its line for its size; a question lost or misnumbered at a merge.

**Binding text.** `tools/ledger.py` (`compact_patterns`, `timeline`, `REPORT_LINE`, its docstring); `.claude/hooks/compact_brief.py` (`state`, the log's `why`, its docstring); `tools/spec_join.py` (`question_entries`, `move_questions`, `--questions`, its docstring); `tools/README.md` (the rows of `tools/ledger.py` and `tools/spec_join.py`); `.claude/skills/ferrum-run/SKILL.md` item 6; `.claude/skills/ferrum-run/notes.md` (the practice on moving a file); `docs/workflow/README.md` §5 "Compaction"; `docs/workflow/learnings.md` W99; `docs/workflow/questions.md` (M128 removed, M109's count). Ledger: the escape of class `orchestrator`; E284, E289, E296, E300 settled; E301, E302, E303.

**Checked against.** Transcripts agent-ae9541f1fa933d26c, agent-a2c61837652eaeec0 and agent-af558c0affed25cc1: every `ledger.py checkpoint` call with its request and context, their tool results, the compaction boundaries with `preTokens`, the coordinator's messages and the three reports of part 8 (the report-line text in its context at requests 115 to 118, none after); `.scratch/compact-log.jsonl` lines of the three agents; `.claude/hooks/compact_brief.py` `state` and `main` read before the change and run on part 7's transcript cut at its compaction (`allow: safe point`, `why: checkpoint`) and on an early cut of part 6 (`block`); `tools/ledger.py` `timeline` read before the change and run after on the three transcripts; `tools/ledger.py` `REPORT_LINE` and `.claude/hooks/stop_line.py`; `tools/spec_join.py` `main` read before the change, then `--questions` run in a copy of the tree on part 8's question (rebuilt by replaying its write from the transcript) and on a defective row; the step and escape rows of `docs/progress/ledger.jsonl` from the last review on, and the 34 priced survivor step rows for E284.

## 2026-12-27 · M129 and M130 · Two defects only the whole check saw

The consultant, in the call `question ferrum-view` for Q172 to Q182, at the boundary after the whole `spec_check` that followed the survivors' last merge and the two coverage runs (8151bdf5). No review of the method was held in this call: about 190,000 tokens of worker runs since "The review at the survivors' last merge".

**M129, the question.** Every survivor run that added a generator wrote its chunk's line of `docs/parity/ferrum-view/oracle/cm6/order.json`, and three merges carried names written onto another chunk's line (`tooltip` `gen-mut-4.ts` to `gen-mut-6.ts`, `view` `gen-mut-5.ts`, `gen-mut-6.ts`). `spec_check --chunk` read only the run's chunk, so the whole check found them about twenty runs later.

**M129, the decision.** `spec_check` checks the whole file under `--chunk`, by what a run may do to a chunk it does not own: of every chunk, no generator named twice; of each chunk `--chunk` does not name, every name is a file of its directory and its list at `HEAD` (`git show`) is the start of its list now. A run's own chunk keeps the checks it had (each name exists, and its fixtures regenerate byte for byte). The card's order already holds: a run writes a generator, then names it, so a concurrent run's line never fails another run's check.

*Why.* Which line an edit lands on is data, and every run writes this file; a reader at the merge would have to diff every line by eye at every merge. The three failure kinds the incident or its neighbours give (a name of no file, a name dropped or reordered, a name twice) are each one of these tests. Fixing it where the error is made, not only where it showed, would mean one file per chunk, so that no run can write another's line: twelve tools read `order.json` today (`grep -l`), and the check gives the same protection for none of that churn.

*Tried.* `python3 tools/spec_check.py ferrum-view --chunk layer --no-run` passes at HEAD; it fails on each of three defects made on purpose, one at a time, on a copy restored after: `gen-mut-4.ts` appended to `tooltip`'s list (the incident), `gen-mut-2.ts` dropped from `view`'s, and `gen.ts` named twice in `layer`'s.

*Alternatives that lost.* One `order.json` per chunk directory: the cause removed, at the cost of twelve readers changed for a defect the check now stops at the merge. A merge step of the orchestrator's that diffs the file: the same test done by eye, at every merge.

**M130, the question.** One whole `spec_check` (after 983d4bdb) found F0374 (`input`, `view.cm6.064`, touch) differing; two `--chunk input` runs and the next whole run did not. The run kept neither output, so what differed cannot be read.

**M130, the decision.** The replay keeps what it gives: `tools/cm6/replay.ts` appends each differing fixture's recorded and replayed outputs to `.scratch/replay-differ/<crate>-<chunk>.jsonl`, and `spec_check`'s failure line names the file. Beside the second sample's verifier runs, which load the machine as the whole run did, the orchestrator replays `input` five times; each difference is read from that file. If one shows, its cause is traced to an op or to cm6, and the fixture's program is changed by a run of `input`'s producer so that its output is fixed by its input. If none shows, nothing else changes, and the next difference anywhere is readable when it comes.

*Why.* A fixture whose output its input does not fix would reach Ferrum's replayer as a flaky test, which an implementer reads as a defect of the code. What differed is the only evidence that tells a timing race in the page from a defect of the runner, and the cheapest way to get it is for the tool to keep it every time. The orchestrator's deduction (cm6 compares `Date.now()` with stamps) does not hold as stated, since the page's clock is the runner's (`docs/parity/ferrum-view/plan.md` "The browser", property 4). A cause I deduce, not verified: F0374 sends trusted touches of one and two points through the DevTools protocol, and Chromium may coalesce or order such events by the load of its main thread. That is the kind of cause the kept outputs would show.

*Tried.* On `decoration`, the first fixture's recorded output altered on a copy restored after: the replay listed F0001 under `differ` and wrote its two outputs to the file (22 seconds).

*Alternatives that lost.* Running F0374 a hundred times alone: it differed under the whole run's load, not alone, and alone it passed twice. Marking it flaky and moving on: an untraced cause, which M63 forbids writing as fact.

**Confidence.** High on M129's check (the incident reproduced and stopped). Medium on M130: the capture works; whether the difference comes again is unknown.

**Reopens.** M129: a defect in `order.json` that reaches a commit past the check. M130: a difference that the kept outputs cannot explain, or one in a fixture of another kind of trusted input (mouse, wheel).

**Expectations.** E304 (M129), E305 (M130).

**Binding text.** `tools/spec_check.py` (the `order.json` checks after "order.json names generators that do not exist"; the `differ` failure line); `tools/cm6/replay.ts` (its header, the `differ` branch); `tools/README.md`, the rows of both. `docs/parity/ferrum-view/plan.md`, the row "S4, second sample" (the five replays). M129 and M130 removed from `docs/workflow/questions.md`.

**Checked against.** `tools/spec_check.py` at 8151bdf5, the generator check (`on_disk`, `mine_c`) and the replay's failure lines, read before the change and run after, as *Tried* says; `tools/cm6/replay.ts`'s header and loop; `order.json` against every chunk's `gen*.ts` (each list is exactly its directory's generators); F0374's program in `docs/parity/ferrum-view/fixtures/input.jsonl`. `python3 .claude/hooks/guard.py paths consultant` on each path written.

## 2026-12-29 · The interval review at the second sample's `drawn-2` merge

The consultant, kind `method`, at the step boundary of `ferrum-view`'s S4 second sample where `tools/ledger.py add` printed METHOD REVIEW DUE (1,120,238 tokens of worker runs since "The review at the survivors' last merge", 1,517,789 with `drawn-2`). The runs read: the S4 coverage runs of `render` and `input` after the survivors, and the second sample's `drawn-1` to `drawn-4` (3447af86, afb9bc59, 29c69248). `drawn-5` runs; `drawn-6` waited on this call.

**Question.** Each escape since the last review, at the step that made it; the three facts the orchestrator brought (the watcher failing on a worker resumed from another session; three of four resumed drawn runs compacting and ending at 1.40 to 1.48 of their estimates; the classes of the verifiers' findings); the expectations whose point was reached.

**Decision.**
1. *`drawn-6` runs as its card stands.* Its subjects (3 items, 7 behaviors, 3 mutant rows: 28 owed) price at about 131,000 by the row's own terms, far from the compaction point.
2. *A run above 200,000 is cut, by item group.* `docs/workflow/README.md` §5 "Budgets" said 140,000; item 3's drawn runs (210,741 to 279,792) and the second sample's (priced 240,000 to 269,000) passed it, and the plan row that priced them was mine. The line is now 200,000, with its reason in the text: runs come in near 1.25 times their estimate, a compaction can start at 250,000, and one that does re-reads what its summary dropped, while a cut repeats a base of about 78,000. The row "S4, second sample" of `docs/parity/ferrum-view/plan.md` says the same of the fix runs still to come. Escape of class `plan`, made at 3e639867.
3. *The watcher reads the newest transcript.* A worker resumed with `SendMessage` from a new session (here after the maintainer switched profile at a usage limit) writes a second transcript under that session's directory, which repeats its history. `tools/ledger.py watch`, with or without `--resume`, now reads the most recently written of the transcripts that match the id and names it. Escape of class `tool`, cause removed.
4. *A change of Claude Code's version is seen at any session, not only at a stage's start.* The four resumed runs' transcripts carry 2.1.339 before the cut and 2.1.358 after; nothing compared it with the version `docs/workflow/README.md` §8 was verified at. `python3 tools/ledger.py report --brief`, which the orchestrator's and the consultant's skills inject, now prints a line when the installed version is past the newest one §8 names as verified, read or tried at, and §8's first paragraph asks the re-verification before the next step. The line prints now: the orchestrator re-verifies §8 at 2.1.358 before its next spawn. What I read of the changelog from 2.1.340 to 2.1.358 for that: Opus 5.6 is now the default Opus model on most plans, and effort and an auto-compact window saved for Opus 5.5 do not carry over to it; subagents resumed after a usage limit are told files may have changed. The definitions say `model: opus`; every request of the four resumed runs was served by `claude-opus-5-5`, but a ledger row's `model` is written from the definition, so the re-verification checks which model the alias gives. §8 also records what I saw of the resume and of the compaction at 2.1.358 (a second transcript; a preserved verbatim segment after the summary), as seen, not verified. Escape of class `check gap`.
5. *E281 refuted, before its point.* Its count can only grow: 6 high `claims` mismatches on uncrossed cases in the 138 `claims` rows of four parts (4.3%), against 6 in 203 (3.0%) in the first sample. T8 did not lower the rate. Four of the six are two inputs each crossed alone and never together, at lines where every mutant is killed (`raw/input-mutants.jsonl` 665 to 667 and 549 to 559, `raw/gutter-mutants.jsonl` 97 to 109, read in this call); one is a dependency's branch (crelt), outside what T8 mutates; two are pinned by another fixture of their chunk. Decision 2026-12-25 point 2 named this as what reopens it. What the rest of the population gets is M131, decided at the second sample's last merge with the whole sample and the first sample's six classified the same way. It does not need an answer before: no fix run or S5 call reads it first, and its answer may be a tool that needs a trial.
6. *M109 gains a fifth group.* The three compacted verifiers' rows. In `drawn-4` the summary stopped one request before the allowed point, at the request that wrote 36 rows, and called them unwritten; the run read its sources again and rewrote them (about 75,000 tokens). The hook's instruction to re-read before writing is what made it safe, and point 2 is what makes it rare.
7. *Not changed.* The `tests` lows (webtests linked to behaviors their assertions do not check: 6 of 37 items in the first sample, 3 of 27 so far): no script can test the class, the fix runs fix them where found, and conformance's G2 reading reads what each ported test asserts before it names a behavior (`docs/workflow/implementation.md` item 5). The stale citations (a chunk question id after the question moved to `questions.md`, a line off by one): low, fixed where found. Six chunk question ids cited in rows (`heights-q12`, `-q13`, `-q15` to `-q17`, `input-q33`) appear in no file but git, because the `Raised by` line that carried them left with the decided entry; my decision records will name a decided question's chunk id beside its `Q` id.
8. *A run writes each item before it reads for the next, and is told so when a compaction waits on it.* Brought during this call: `drawn-5` (agent-a82736c457467a55c, priced 237,000) probed every item and mutant of its part before writing a row; its first rows and first checkpoint came at request 116, at 293,632, where `.claude/hooks/compact_brief.py` allowed the compaction after blocking it at every request from 251,833 (`.scratch/compact-log.jsonl`, 23:35:58 to 23:39:19); the other items' findings stood only in its scratch notes, and the run read and ran them again. Two changes, both at the cause: the start instruction (`.claude/hooks/scratch_dir.py`) now orders each item's output written before the next item is read, where it only said when to checkpoint; and while the hook blocks at 250,000 or above it writes `.scratch/stop-line/<agent id>.compact`, which `.claude/hooks/stop_line.py` adds to the run's context after each tool call, telling it to write everything it holds before its next checkpoint, removed at the first compaction allowed. The run itself cannot see its size or that the next checkpoint compacts it; the hook sees both.

**Why.**
- *Point 2.* Of the four first drawn runs, the one priced under 250,000 ended at 0.89, the three above at 1.40 to 1.48 (their step rows; `.scratch/compact-log.jsonl` shows each compaction allowed at a checkpoint). In `drawn-4` the requests after the compaction (103 to 129 of agent-a955963583b2fea7a, `ledger.py usage --timeline`) account for about 75,000 of its 365,247. A cut by chunk would have cost a second base, about 78,000, without the risk M109 holds open.
- *Point 3.* Which transcript a running worker writes is data: the newest. Tried on agent-a977f20b2520e47b4 (`drawn-1`), which has both: the watcher named the new session's transcript and set its lines from 213,955, the size the step row records; an explicit `--report` below it was refused as before.
- *Point 4.* The §8 rule assumed the version changes only between stages. A profile or an update changes it at any session, and the hooks the method rests on (compaction, the stop line, the scratch directory) are where a change would act unseen. Tried: the line prints at 2.1.358 against 2.1.339, and does not with §8's newest verified paragraph edited to 2.1.358 on a copy restored after. An observation written as "seen" does not silence it.
- *Point 8.* The block was the only moment the method knew the run was past the compaction line with reads unwritten, and it said so to no one. `drawn-4`'s 36 rewritten rows (point 6) were the same loss the same day, so text alone was the remedy already tried. Tried on `drawn-5`'s transcript cut at its request of 251,833 and at its checkpoint of 293,632, under a trial agent id and log: the block wrote the flag, `stop_line.py` delivered its text, and the allowed compaction removed it.
- *Point 5, against deciding now.* The decision is between a tool that lists pairs of inputs a unit reads and no fixture varies together (untried, its size unknown), a reading of the texts that state a result for all values of an input, and leaving the pairs to conformance's oracle with generators that combine features. Each needs the whole sample's counts and a trial, and the first sample's six unclassified would leave the rate's composition a guess.

**Alternatives.**
- *Point 2, keep 140,000 and enforce it*: every verifier and matcher run of this stage would have been cut, paying a base it did not need below the compaction point.
- *Point 2, a check in `watch`*: it starts after the spawn, too late to cut.
- *Point 4, a hook at session start*: the skills already inject `report --brief` into both sessions that act on §8.
- *Point 8, a nudge from `watch` after a fixed growth without a checkpoint*: the transcripts of the last sixty runs show 130,000 to 280,000 of growth before a first checkpoint as the norm, most of them single-item reads where nothing could be written earlier; a threshold would nag those and still pick a number. The block names the moment the loss can happen.
- *Point 8, the verifier card alone*: the loss is not the verifier's; every worker compacts by the same hook.

**Confidence.** High on points 1 to 4, 7 and 8. On point 5, high that E281 is refuted and that T8 cannot see these four, since their lines' mutants were read killed; the remedy is open.

**Reopens.** Point 2: a run cut under 200,000 that a fix needed whole, or runs under 200,000 that still compact more than one in ten (E308). Point 3: a resume in the same session that writes a second transcript beside the first. Point 4: a version line that fires with no change of a fact §8 rests on, three times running. Point 8: a run told to write first that compacts with an item's findings still unwritten, or one that stops checkpointing to avoid the compaction (E309).

**Expectations.** E306 (point 3), E307 (point 4), E308 (point 2), E309 (point 8); E281 refuted; E254 and E305 partial.

**Binding text.** `docs/workflow/README.md` §5 "Budgets" (the 200,000 cut), §8 (its first paragraph; the paragraph "Seen on 2026-12-29"); `tools/ledger.py` (`newest`, `version_due`, the `watch` docstring), `tools/README.md` (its row); `docs/parity/ferrum-view/plan.md`, the row "S4, second sample" and "Expectations settled in this stage"; `docs/workflow/questions.md`, M131 raised and M109's paragraph "The second sample"; `.claude/hooks/compact_brief.py` ("Write first", `WRITE_FIRST`, `write_first`), `.claude/hooks/stop_line.py` (the `.compact` flag), `.claude/hooks/scratch_dir.py` (the start instruction), `docs/workflow/README.md` §5 "Compaction".

**Checked against.** `tools/ledger.py` `watch` read whole before the change, run after as *Why* says; `brief` and `review_due` read; `.scratch/compact-log.jsonl` read for the three allow decisions and the blocks before them; the transcripts of the four resumed runs (versions and models per request; agent-a955963583b2fea7a's summary and requests 54 to 131); `raw/verify-drawn-1.jsonl` and `raw/verify-drawn-2.jsonl`, the six high notes whole; `raw/input-mutants.jsonl` and `raw/gutter-mutants.jsonl` at the lines those notes name; `python3 tools/spec_verify.py ferrum-view check --kind drawn` (its counts per check); `mirrors/claude-code-docs/en/changelog.md` from 2.1.339 to 2.1.358, searched for compaction, subagents, resume, hooks and models; `.claude/hooks/compact_brief.py` and `stop_line.py` read whole, `scratch_dir.py` at its start instruction, and the trial of point 8 run on `drawn-5`'s transcript; `.scratch/compact-log.jsonl` rows of agent-a82736c457467a55c. `python3 .claude/hooks/guard.py paths consultant` on each path written.

## 2026-12-30 · M131 · Pairs of inputs no fixture crosses together

The consultant, at the second sample's last drawn merge (f47be390), in the call that also took the sample's `reason` rows (`docs/decisions/ferrum-view.md` "2026-12-30 · The second sample's three `reason` mismatches") and M132. As my decision of 2026-12-29 (point 5) set it, with the whole sample's counts and the first sample's six highs classified the same way.

**Question.** A behavior's text states a result for a combination of inputs that no fixture runs together, and neither S4's matcher nor T8's mutation of cm6 shows it. What do the behaviors outside both samples get?

**The twelve, classified.** `python3 tools/spec_verify.py ferrum-view check --kind drawn`, and the same over `raw/verify-1/`: 6 high `claims` mismatches on uncrossed cases in 163 `claims` rows of the second sample (3.7%), 6 in 203 of the first (3.0%); 12 in 366, 3.3%. Each note read whole:
- *Two inputs or states, each crossed alone, never together* (8): `view.handlers.drop.B4` (an input filter, a drop of binary files), `view.doPaste.B5` (a line-wise copy of an empty line, an empty paste), `view.doPaste.B6` (a one-line line-wise copy, a `\r\n` separator), `view.advanceCursor.B1` (a block widget of side -1 at a line start, a gutter marker there), `view.Decoration^replace.B3` (a replace alone in its chunk of the set, a deletion covering the chunk), `view.WidgetType.estimatedHeight.B1` (a non-empty inline replaced range, a height map), `view.EditorView.updateAttrs.B5` and `view.EditorView.plugin.B2` (a destroyed view, an update or a plugin looked up before).
- *One input class the text generalizes over and nothing runs* (2): `view.tooltipPlugin.createTooltip.B2` (a nested `cm-tooltip` in the client's node), `view.WidgetType.B2` (a search claim: no mirrored widget overrides `editable`).
- *A dependency's branch* (1): `view.createDialog.B2` (crelt's `nodeType` test).
- *A value of one input that another fixture of the chunk runs* (1): `view.createDialog.B3` (F0170).
Three of the twelve are pinned by a fixture of their chunk (B3 by F0170, `doPaste.B5` by F0921, `WidgetType.B2` by `render`'s `view.BlockGapWidget.render.B2`), so a port that followed their text fails a replay. Nine are not.

**Decision.**
1. *No reading sweep of the other behaviors for this class.* 1,335 behaviors were in neither sample; at 3.3% about 44 hold such a text (by the binomial on 12 in 366, roughly 23 to 76), about 33 not pinned.
2. *What the pairs get is runs that cross them.* A generator per chunk draws several of the features the chunk's units read at once, with a sequence of its actions. Its programs are recorded from cm6 as fixtures, which Ferrum's replayer runs through the implementation. G5 runs the same generator again at fresh seeds. Such a generator is tried first on one chunk, before any rollout: the plan's row "S4, combinations" (a tool that counts, from T8's plain run, the entry pairs of a unit one fixture reaches together; a pilot on `input`'s clipboard, selection and drop units, which hold three of the eight pairs; my pilot review, which decides the other chunks and the brief's checklist for later crates). The specification is approved after that step as its review leaves it; S5's other calls do not wait.
3. *What the implementation is told.* The "Implementation" section I write at S5 says that a behavior's text summarizes the cases its fixtures and probes ran, and that where it states a result for a whole class, cm6's code at its lines is what is ported.
4. *Not changed.* The dependency branch and the generalized class (3 of 12) are not what combinations reach. The first is rare (one in twelve; T8 mutates the package only). The second is the producer rule of `docs/workflow/specification.md` §5 item 2 ("a claim over a class cites what covers the class"), which dce453c7 gave the S2 runs after both samples' rows were written; E287 measures it at `ferrum-language`'s sample.

**Why.**
- *What a wrong text costs, and where.* The implementer has cm6's code beside the text, so a wrong text reaches Ferrum only when a port follows the text over the code. A pair no run crosses is silent whatever the text says, and a port error on that pair is silent too. Eight of the twelve are of this kind. The text is the symptom that showed the gap, and the gap is in the evidence. The person editing meets these pairs in ordinary use: a fold or lint marker under a block widget (live preview's embeds), a paste in a CRLF document.
- *Against the reading sweep.* Item 3's drawn runs cost about 6,000 tokens a behavior with every check. The `claims` part alone over 1,335 behaviors is about 5 million, for about 44 corrected texts. It would leave port errors on uncrossed pairs where it is, and it would leave pairs no text speaks of untouched.
- *For combination generators.* Running the programs is machine time, and writing one generator per chunk is about the size of a (b) run's generator; for ten chunks, about 2 million tokens if the pilot holds. A run that crosses a pair turns a wrong text into a failing replay at the first port that follows it, and a port error on the pair into a G5 mismatch. Both become visible errors. Nine of the twelve are cases whose conditions a draw over the chunk's features and actions can produce: the eight pairs, and B3's null content (deduction from the notes, not tried). Fresh seeds at G5 keep drawing new ones at no token cost.
- *Why a pilot, and why `input`.* Whether a generator draws the pairs that matter, at a size that runs, is unknown until one is written. `input` holds three of the known pairs; the pilot's report counts them in its programs, which is a pass or fail no reading decides. The entry-pair count is the measure for chunks with no known pair: from the plain run, which already records the entries each fixture reaches, it shows what a generator adds.
- *Why branch mutation could not show these.* At each of the four pairs of the second sample, every mutant was killed (`raw/input-mutants.jsonl` 665 to 667 and 549 to 559, `raw/gutter-mutants.jsonl` 97 to 109, read 2026-12-29): each branch side is run, just never together with the other input.

**Alternatives.**
- *A reading sweep of every behavior whose text states a universal result* ("never", "always", "every", "ignored", "nothing"): 7 or 8 of the twelve texts carry such a word, so a filter would cut the reading by an unknown fraction. It keeps the sweep's two defects.
- *A tool listing every pair of entries of a unit that no fixture reaches together, each judged by a reader.* Most such pairs are exclusive sides of one decision, so the list would be long and mostly infeasible pairs. The count is kept as a measure, not as a work list.
- *Feature tags read from the fixtures' programs* (op names, configuration keys), with pairs never present together. On the twelve, by their notes, it would list two or three: the others are values of one argument (one line or two, an empty line), states (destroyed), or shapes of a set.
- *Leaving the pairs to conformance as it stands.* G5's fresh seeds vary the values of programs that never install the second feature, so the pairs stay uncrossed.

**Confidence.** High on the classification (each note read whole, its case run by its verifier) and against the sweep. Medium on the remedy until the pilot: whether a generator of about 200 programs crosses the known pairs at its committed seed and at fresh seeds is what it tries.

**Reopens.** The pilot's programs missing a known pair at the committed seed, or at more than one of five fresh seeds (E310). The entry-pair count growing by little against the run's cost. A high uncrossed `claims` case at conformance's re-check in a chunk that had such a generator.

**Expectations.** E310. E281 was settled refuted on 2026-12-29.

**Binding text.** `docs/parity/ferrum-view/plan.md`, the row "S4, combinations", the row S5 (the approval after it) and "Expectations settled in this stage". M131 removed from `docs/workflow/questions.md`.

**Checked against.** The twelve notes whole (`raw/verify-drawn-1.jsonl` lines 13, 23, 24; `raw/verify-drawn-2.jsonl` lines 29, 60, 67; `raw/verify-1/verify-drawn-1.jsonl` lines 9, 26, `-2` line 97, `-4` line 60, `-5` lines 8, 63), printed by a run over the files. The `claims` counts per sample from the same run (163 and 203 rows, 37 and 33 mismatches). The behavior and fixture counts from `raw/behaviors.jsonl` and `fixtures/*.jsonl` (1,701 and 5,406; no fixture without `behaviors`). `tools/spec_check.py` lines 553 to 591: no check fails on a fixture with empty `behaviors` or a null `item_id`. `tools/spec_mutants.py`'s docstring and `tools/cm6/mutants.mts` lines 10 to 22 and 64: the plain run records the entries each fixture reaches (`hits`), which the `--reach` tool writes out. The `spec_mutants` row of `tools/README.md`. `docs/workflow/conformance.md` §2 G2 and G5. `python3 .claude/hooks/guard.py paths spec-auditor` on the pilot's write paths (`oracle/cm6/input/gen-combo.ts`, `fixtures/input.jsonl`, `oracle/cm6/order.json`, `raw/input-questions.jsonl`): none outside. `python3 .claude/hooks/guard.py paths consultant` on each path written: none outside.

## 2026-12-30 · M132 · The model that serves the work

The consultant, in the same call as M131.

**Question.** The maintainer's settings name `claude-opus-5-6`. The orchestrator's session and every agent it spawns with `model: opus` are served by `claude-opus-5-5`. The ledger's `model` of a worker is written from its definition, not read.

**Facts.** The settings file (`~/.claude/settings.json`, which the profile's links to) holds `"model": "claude-opus-5-6"`, modified 2026-12-29 22:00. Two probes on 2026-12-30 with `claude -p` at 2.1.358, one with no flag and one with `--model opus`: each served by `claude-opus-5-6` (`modelUsage`). The orchestrator's transcript (session b067b456, started 2026-12-27 at 2.1.339) shows 478 assistant records, every one `claude-opus-5-5`, before and after the update. Every worker transcript since shows the same. That a session keeps the model it resolved at its start is a deduction; I did not verify it. Changelog of 2.1.358: on Opus 5.6 effort starts at `medium`, and an effort or an auto-compact window saved for 5.5 does not carry over.

**Decision.**
1. *Which model serves the work is the maintainer's* (`docs/workflow/README.md` §5, their instruction of 2026-11-15: "the default Opus, high"). Their settings now name 5.6, and a fresh session runs 5.6. The draft `dev/maintainer/drafts/modelo-opus-5-6.md` gives my reading: the work moves to 5.6 at `high` with the next orchestrator session, started between two steps, with `/effort high` set once. It also tells them the cost of leaving it alone, because on 5.6 their session would start at `medium` against their instruction. Only the text of §5 waits on it.
2. *The ledger reads the served model, and refuses another.* `tools/ledger.py add step` needs `agent=<id>` on every role but `orchestrator`. It reads that run's newest transcript and refuses a `model` or an `effort` other than those that served it (several models joined by commas). An orchestrator row's model is checked against the session's transcript, as its effort already was (M103). `usage` prints the served `model`. A run whose transcript is on another machine is taken as given. `.claude/skills/ferrum-run/SKILL.md` item 6 now says to take both from `usage`.
3. *Mixed models in one stage.* Runs on 5.5 and 5.6 are now told apart by their rows. The figures priced on 5.5 runs stay until the first review that holds runs on 5.6, which reads their ratios to their figures by model and refits a term only where they differ (E311).

**Why.** Point 2: the model was the one field of a step row typed from a definition rather than read. An alias stopped naming one model the day 5.6 came. The rule of §5 ("the id of the model that served it, never an alias") was right, and the practice in the skill was not. A rule that must bind a running session is a check at the write (M46). The effort check of M103 is the same kind of check and has caught a wrong value before. Point 1: the model is the maintainer's choice. Their intent asks that a setting of theirs that reaches the work in a way they may not have meant be told to them, not worked around. On 5.6 the session's effort starts at `medium`, which their instruction does not want.

**Alternatives.** For point 2, reading the model from the definition and mapping the alias by version: that is a second copy of a fact the transcript holds. For point 1, switching the work to 5.6 myself, by changing the definitions to `claude-opus-5-6`: the definitions follow the default through the alias, as the maintainer's words ask, and pinning an id would hold them on 5.6 after the default moves again.

**Confidence.** High on the facts (both served models measured) and on point 2 (tried). The model is the maintainer's.

**Reopens.** A run whose transcript shows a model its row does not, past the check. The maintainer choosing otherwise.

**Tried.** On a copy of the ledger, a row for `drawn-6` (agent a24386ae8460ad164): written with `model=claude-opus-5-5 effort=high`, refused with `claude-opus-5-6`, refused with `effort=medium`, refused without `agent=`, taken as given with an id that has no transcript. `usage` on its transcript prints `"model": "claude-opus-5-5"`. `session_models()` in this session gives `['claude-opus-5-5']`.

**Expectations.** E311. Escape of class `tool` (low): the skill's step-row rule.

**Binding text.** `tools/ledger.py` (`models`, `session_models`, the step check in `add`, `usage`, the docstring); `tools/README.md` (its row); `.claude/skills/ferrum-run/SKILL.md` item 6; M132 removed from `docs/workflow/questions.md`; the draft `dev/maintainer/drafts/modelo-opus-5-6.md`.

**Checked against.** `tools/ledger.py` `add`, `efforts`, `session_effort`, `newest` and `usage`, read before the change. `mirrors/claude-code-docs/en/changelog.md` lines 51 to 106 (2.1.358's model entries). `dev/maintainer/instructions/2026-11-15-modelo-e-esforco.md`. `docs/workflow/README.md` §5 lines 128 and 145. The agents' frontmatter (`model: opus`, `effort`, `autoCompactWindow`, read by a run over `.claude/agents/`). The settings files and the transcripts as *Facts* says. `python3 .claude/hooks/guard.py paths consultant` on each path written: none outside.

## 2026-12-30 · The interval review after the second sample's `heights` fix

The consultant, kind `method`, at the step boundary where `tools/ledger.py add` printed METHOD REVIEW DUE: 1,193,503 tokens of worker runs since "2026-12-29 · The interval review at the second sample's `drawn-2` merge". The runs: `drawn-6` and the second sample's fix runs of `input` (with its `DROP` rows), `gutter`, `render` (with its `DROP` rows) and `heights`.

**Question.** I take each escape since the last review at the step that made it. Three choices the orchestrator made on its reading of my rules need a ruling: cutting `render`'s `DROP` rows into a run of their own; correcting a citation in my record in place; raising Q183 from a run's report. Two findings of the fix runs need one too: three test rows that moved from `DOM-ONLY` to `LOGIC-ONLY` on the worker's own judgment, and row 571's case outside the domain my record named. Last, the expectations whose point was reached.

**Decision.**
1. *The `DROP` re-read's selection holds, and the rest of the `DROP` equivalents are not swept.* The escapes of class `decision`, high, on M124's sweep (2026-12-30, two rows) are the ground my decision "2026-12-30 · The second sample's `DROP` equivalents" sends to be read again. That decision chose its candidates by a line an open question's Found cites, or by D4's walk. The rows read so far show the two groups apart:
   - Candidates: 3 of the 7 drawn in the second sample were wrong (`view` 24 and 28, `tooltip` 116). Of the 24 read again by the `DROP`-row runs, 2 were wrong (`render` 58 and 253), and `input`'s 19 held.
   - Other `DROP` equivalents: 0 of 9 drawn in the second sample, and 0 of 15 in the mutants pilot.

   The 81 `DROP` equivalents outside the candidates therefore stay as they are. Row 364, killed through Q172, was the one row whose mutated line no question cites. Its forced side reached question-held code through a call, and a fixture found it before the sweep.
2. *The citation corrected in my record stands, and the rule is written.* `docs/decisions/ferrum-view.md` cited `domchange.ts:243` for the call at `:244`. The citation came from Q172's text (894d6b0b), which I copied without reading the line. That is a claim taken as fact, low, and the decision does not rest on the number. The orchestrator's correction in place, in a commit of its own with an escape row, is what I would have asked. `docs/decisions/README.md` now says so: a wrong line or path in a citation is corrected in place by whoever finds it, and nothing else of the entry changes. A later entry that corrects a fact appends a line **Corrected** to the earlier one. Off-by-one citations stay "fixed where found" (point 7 of the last review). The check that would catch them needs each citation's symbol on its line, and the prose cites the enclosing function more often than the line's own token.
3. *`render`'s cut was right, and the price rule is the orchestrator's.* The section would have passed 200,000 with the `DROP` rows, so §5 "Budgets" cuts it. Its price as a fix run (100,000 plus 4,000 a row) came in at 1.36. My 60,000 for `input`'s 19 rows came in at 1.68. The two runs pull the per-row term in opposite directions: `render`'s rows needed cases, while `input`'s held on shared questions. Two runs are too few to refit (M62; "The fourth interval review of `ferrum-view`'s S4", where a refit on four runs overfit), so the plan row "S4, second sample" now states the orchestrator's rule. A row read again is priced as a mismatch. A section that would pass 200,000 with these rows runs them apart, priced as a fix run.
4. *Q183 is a question raised as the rules ask.* A fact a run reported without raising it becomes a question in the `CLAUDE.md` shape, by the orchestrator, with the run named.
5. *`webtest-draw-decoration` #44 to #46 are `LOGIC-ONLY`.* Their assertion is the list of `destroy` calls, which the render model decides from the state and the test's actions. They read no DOM and no layout parameter. The class matters through `docs/workflow/conformance.md` §2: a `LOGIC-ONLY` case must have its ported test, while a `DOM-ONLY` case needs only its semantic covered elsewhere. So the move makes the proof stronger, never weaker. `docs/workflow/specification.md` §6 defined `LOGIC-ONLY` as "depends only on state", which a test through a view fails to the letter, and the run had to flag its own judgment for that reason. The definition now states the criterion the catalog already follows: values that come from the state and the actions through logic the crate ports, a view's model included, with no layout parameter and no DOM asserted. I checked the other direction with a script over the 120 `DOM-ONLY` rows: whether the cm6 test body between its `it(` and the next row's names a DOM accessor. It finds 8 without one, and all 8 assert `html(cm)`, which is DOM. No other row is mislabeled the way #44 to #46 were.
6. *Row 571, and the equivalents that rest on a step not run.* These are decided in `docs/decisions/ferrum-view.md` "2026-12-30 · Equivalents resting on a step not run":
   - two escapes (the row, high; my record's domain, low);
   - 13 rows whose own text names an unrun deduction, sent to runs;
   - the card's reasons for an `equivalent`, which now ask that such a step be run;
   - my definition's Evidence, which now treats a claim of "only where" as an absence no run shows.
7. *Compaction.* None of the seven runs compacted. The hook's blocks below 250,000 are Claude Code asking early, which §8 already describes (the request comes about 30,000 to 56,000 below the window), and they cost nothing: `render` was blocked 4 times from 194,244 to 218,473, `heights` once at 193,954. All six fix runs were priced at or under 200,000. Two of them, `render` and `heights`, came in above 190,000, and neither reached 250,000.
8. *Not changed.* The other escapes: the step row's model (class `tool`) is fixed at its cause by M132, and M124's sweep is being read again as point 1 says. M109 stays for the end of S4, and row 571 joins its count, since `heights` part 6 compacted (the escape's note).

**Why.** The candidates are chosen by a property, and point 1 measures that property on rows read with and without it. A wrong `equivalent` is the error this stage hides worst, but a sweep of 81 rows that the sample does not single out would cost about 4,000 tokens a row for no expected finding. Point 5 changes no row's evidence. It removes an ambiguity that made a worker flag its own judgment, and the sweep shows that the ambiguity cost nothing elsewhere. Point 2 keeps decision records readable at the place a reader meets them. A correction appended only to a later entry is never seen by someone reading the earlier one.

**Alternatives.**
- *Point 1, read all 123 `DROP` equivalents.* This costs about 330,000 tokens more, against a measured 0 of 24 outside the candidates.
- *Point 2, a symbol check on every `path:line` citation in `check_refs`.* Too many false findings: a symbol in parentheses names the enclosing function as often as the line's token.
- *Point 5, leave #44 to #46 `DOM-ONLY`.* Conformance would then accept the semantic covered elsewhere, and the cm6 test itself, which is portable as written, would go unported.

**Confidence.** High on points 2 to 5 and 7. On point 1, high that the candidates separate the risk. The 0 of 24 outside them is a sample, not a proof, and a later kill reopens it.

**Reopens.** Point 1: a `DROP` equivalent outside the candidates killed by a later reader. Point 3: the next two `DROP`-row reads outside 0.7 to 1.4 of their price. Point 5: a `LOGIC-ONLY` webtest a test-writer cannot port without a layout parameter.

**Expectations.** E308, E309 and E299 partial (their rows).

**Binding text.** `docs/decisions/README.md`, the paragraph on entries. `docs/workflow/specification.md` §6, the class `LOGIC-ONLY`. `docs/parity/ferrum-view/plan.md`, the row "S4, second sample" (b2ca9fae). Point 6's text, at the places its entry names.

**Checked against.** The ledger rows from "Method review at the second sample drawn-2 merge" on, read whole: steps, escapes, results. `docs/parity/ferrum-view/raw/verify-sample.json` and every `raw/verify-drawn-*.jsonl` and `raw/verify-1/*.jsonl` outcome row with a `mutant:` subject, crossed with the `DROP` equivalents of `raw/*-mutants.jsonl` and with the candidate list of the decision of 2026-12-30 (a script, its output in point 1). `git show e2fc1e3e` for the `render` card section's rows: all 6 candidates were assigned, 403 to the fix run. `git show 894d6b0b` for the origin of `:243`, and `mirrors/cm6/view/src/domchange.ts:240-246`. `git show 46f2df96 -- docs/parity/ferrum-view/raw/tests.jsonl`. A script over `raw/tests.jsonl` and the cm6 test files for `DOM-ONLY` bodies without a DOM accessor, its output in point 5. `docs/workflow/conformance.md` §2 for what each class owes. `.scratch/compact-log.jsonl`, its rows of 2026-12-30. Q183 to Q185 in `docs/parity/ferrum-view/questions.md`, for E299. `python3 .claude/hooks/guard.py paths consultant` on each path written.

## 2026-12-30 · The interval review at the combinations rollout's `heights` merge

The consultant, kind `method`, at the step boundary where `tools/ledger.py add step` printed METHOD REVIEW DUE: 1,147,122 tokens of worker runs since "2026-12-30 · The interval review after the second sample's `heights` fix". The runs: the second sample's `tooltip`, `view` and `extension`, and `decoration`, `layer` and `motion` fixes; the run on rows resting on a step not run; the combinations pilot and its review; and the rollout's `heights` run. Its points are written as they are decided, each in its own commit.

**Question.** I take each escape since the last review at the step that made it, and the frictions the orchestrator met in the rollout's first runs: resuming runs cut by the usage limit, card commits blocked beside running workers, shared files written by several runs at once, and an interpreter op that reads its input lazily, which came back in a second chunk. The orchestrator also asks whether two questions raised by the rollout's runs bear on the runs still to start.

**Decision.**
1. *A resume after a usage-limit cut keeps the spawn's lines, by the tool.* `ledger.py watch --resume` now sets the report line at the larger of 1.5 e and the run's size plus 0.5 e, and the stop line at the larger of 2 e and its size plus e. One command is then right for both kinds of resume. After a report line the run is above 1.5 e, so the formula gives M116's lines as before. After a cut below that, it gives the spawn's lines. The note in `.claude/skills/ferrum-run/notes.md` (2026-12-25) that said to type the spawn's lines after a cut is removed: the tool replaces it. A note had carried this case since 2026-12-25, and sessions still used `--resume` after cuts, which moved report lines below 1.5 e. A rule a session must apply while it runs is a check in the tool it runs (M46). The escape is recorded (class `tool`, fixed at its cause).
2. *A planned path is stale only once git tracks it.* `check_refs` reported a `refs:planned` line as `STALE` as soon as its path existed. With runs beside each other, a running worker writes the file its section plans. Every commit of the card for the next section was then blocked, and the orchestrator removed the marks by hand from sections still running. The mark means "the work has not yet produced this path". A file a worker wrote and nobody committed is still in that state. So the tool now reports `STALE` only for a path `git ls-files` lists, and the merge that commits the path removes the section with its mark.

3. *An op that reads its input lazily: the check that sees it on every program, and the rule's words widened to its reason.* `decoration`'s `ext.phrases` handed cm6 its phrases object, which cm6 reads only when a special-character widget asks for a phrase. Sixteen combination programs installed it with no such widget, and `spec_check`'s check of unread keys failed on them. The pilot's `ext.wordChars` was the same defect in `input`: it read its characters only inside a callback cm6 calls on a double click. The pilot review's fix let a run fix such an op where every fixture regenerates identical. That fix holds for each op a run meets, but not for the class. I traced the class to two causes.
   - The rule lives in the header of `tools/cm6/program.ts` (since 384e7ae3, 2026-11-13). It names only "an op that builds a callback from a spec". `ext.phrases` hands cm6 data, not a callback, so it fell outside the rule's words while inside its reason. `ext.wordChars` (bfb43ea2) builds a callback, so it broke the rule as written.
   - Nothing checks the rule. The check of unread keys sees a lazy op only in a program that leaves the trigger out, and the per-item generators never did.

   The rule's words now cover data cm6 reads on demand. A step after the rollout (plan row "S4, the lazy-read check") gives replay a check that sees the class in every program. The check is that a key of a step's input first read after that step's op returned is reported, and `spec_check` fails on it. The check is tried on a seeded defect (`ext.phrases` without its `markRead`) and against the ops the rollout's runs fixed. Its list over both crates' chunks is fixed by one `spec-auditor` run at `medium`, since the check and an identical regeneration show every error that run can make. The check then runs in every `spec_check`, so a later crate's interpreter meets it at its first run. The remaining rollout runs start as written. Their card already lets them fix a lazy op they meet, and now names the case.
4. *A combination run adds the op of a feature its list names.* `view`'s run raised `view-q16`. Its interpreter has no op for a selection of several ranges, an inline widget or a line separator, so its generator draws none of them, though the card lists them. The pilot review made every missing op but the mapped field's a question. That kept the runs from widening interpreters, but at a cost the rollout now shows: a feature the interpreter lacks is silently left out of the crossings the step exists for. A new op's errors are visible. `spec_check` checks its kinds, its header line and its positions rows, and an identical regeneration shows that it changed no earlier fixture. So, for the runs not yet spawned (`tooltip`, `gutter`, `input`, `render`), an op that is one call of a cm6 public constructor, facet or method is added, and only an op whose output needs a choice of what to record stays a question. `decoration-q11` showed the other half. Its generator records a `shadow` set mapped beside the field, not the field's own value, so a replayer would compare Ferrum's mapping of a copy and nothing of how the view maps its field. The later runs read the field. `view-q16`, `decoration-q11` and the missing-op questions of the runs spawned before this commit are crate questions for S5, each with whether a run adds the op and regenerates its chunk's combination fixtures. They block no rollout run. `docs/workflow/specification.md` §5 item 5 carries the rule to later crates.
5. *The staging of shared files is a tool.* At each merge the orchestrator stages the merged run's line of `order.json` and its rows of `raw/positions.jsonl`, leaving the lines of running runs, with a script in `.scratch/`. That is the same answer settled at every merge, determined by the files and the chunk's name. It becomes `tools/stage_chunk.py` before the next merge, tried there against a `grep` of the diff.
6. *Not changed.* `heights` wrote its progress file in `raw/`, against its card. The orchestrator's check of a run's paths against its card at the merge (`docs/workflow/README.md` §5 "Commits") found it, which is that check's job, and nothing was committed. The other escapes since the last review were judged there. They are the `DROP` equivalents of M124's sweep, and three rows that rested on a step not run (`tooltip` 86, `heights` 801 and 802). The last two were found by the run that decision sent, which is that fix working, not a repeat. The three rollout runs that returned came in at 0.91 to 1.01 of 180,000, and none compacted. The usage limit cut each once, at 69,000 to 89,000, and each resumed with its context.

**Why.** Points 1, 2 and 5 are frictions of running workers in parallel, which the rollout does for the first time at three runs. Each was being settled by hand at every occurrence: the orchestrator typed lines and edited marks. Each answer is determined by data a tool already holds: the run's size and the estimate, whether git tracks a path, and the chunk's name on a line. Point 3 follows the maintainer's rule on a defect that comes back. The first fix let each run repair what it met, and the second occurrence shows that the class is spread across interpreters written by different runs. A text rule had held it for six weeks and been missed twice. The check reads a fact replay already records, when each key is read, so it costs one tool step and one small run. It removes the class for this crate's remaining fixtures and for every later crate. Point 4 weighs a visible error, a new op that a check would fail, against a silent one, a crossing never drawn. The rollout exists for the second kind.

**Alternatives.**
- *Point 1, a flag `--cut` beside `--resume`.* This keeps the choice with the session, which is what failed.
- *Point 1, store each run's last lines and resume from them.* This would be exact for a cut after a report line, where the formula gives the size plus 0.5 e in place of the first resume's 2 e (at most 0.5 e later). It needs a state file per agent for a case not yet seen.
- *Point 2, keep the rule and remove marks by hand.* This leaves a card naming an untracked path, which a fresh clone reports `MISSING` if the run fails.
- *Point 3, only the wider words.* The rule had been read and still missed in two of the interpreters. Text binds the next author no better than it bound these two.
- *Point 3, build the check now, beside the running runs.* It changes `tools/cm6/program.ts`, which the running runs' generators and `spec_check` import, and its trial replays every chunk while three page runs share the machine, where `{timeout}` fixtures are sensitive to load. After the rollout it runs alone. Nothing that waits for it has a parity consequence: a lazy op changes no recorded value, and every run that meets one fixes it.
- *Point 4, keep every missing op a question.* The four runs still to start would draw fewer features than their list names, which is the weakness `view-q16` shows.
- *Point 4, send `view` and the running runs back for their missing ops now.* That decides, without the crate's reading, whether a feature reaches those chunks' units. `view-q16`'s own reading finds that only the main range of a selection reaches `editorview.ts` directly. S5 decides it with that reading.

**Confidence.** High on points 1, 2 and 5: each was tried on real data (below), or will be before it is relied on. High on point 3's causes, which are read in the code and in git. Medium on the check's design until its trial, which may show reads after an op's return that are not lazy reads (an op handing a later step part of its input); the trial's list is read before the check fails any run. High on point 4.

**Reopens.** Point 1: a resumed run flagged below 1.5 e (E314). Point 2: a planned mark that outlives the merge of its path (E315). Point 3: a trial that lists reads after return that no lazy op causes, or an escape of the class after the check lands (E316). Point 4: a question of a missing one-call op from the runs spawned after this commit, or a new op that a later reader finds wrong (E317).

**Expectations.** E314, E315, E316, E317. Settled: E310 and E292 revised, their partial results made final; E299 refuted. Two of its seven questions stated a cm6 result from no committed case, and no tool can see a result stated from an uncited trial. Neither lapse was under a decision. The guard that holds is mine: each fact a decision rests on is re-derived first.

**Binding text.** Point 3: the header of `tools/cm6/program.ts`, "Reading every part of an input"; the plan row "S4, the lazy-read check" of `docs/parity/ferrum-view/plan.md`; the card's bullet "The interpreter" (`docs/parity/ferrum-view/cards/spec-auditor.md`). Point 4: that bullet, the rollout row and the S5 row of the plan, and `docs/workflow/specification.md` §5 item 5. Point 5: the rollout row of the plan. Points 1 and 2: `tools/ledger.py` `watch`, with its usage text and its row in `tools/README.md`; `docs/workflow/README.md` §5 "Stop-loss"; `.claude/skills/ferrum-run/SKILL.md` item 7; the line removed from `.claude/skills/ferrum-run/notes.md`. `tools/check_refs.py` `check` and `tracked`, with the `STALE` line of its docstring and its row in `tools/README.md`.

**Checked against.** `tools/ledger.py` `watch`, read whole before the change. The change was tried on agent a4053496aaa11d6bd (the `heights` rollout run, 163,469). With `--estimate 180000 --resume` it printed `--report 270,000 --stop 360,000`. With `--estimate 100000` it printed `--report 213,469 --stop 263,469`. `tools/check_refs.py` `check`, read before the change. On `docs/parity/ferrum-view/cards/spec-auditor.md`, whose `layer/gen-combo.ts` and `motion/gen-combo.ts` exist untracked, the committed version reported `STALE` and the changed one reports 0 findings. On a test file: a planned untracked path is not `STALE`, a planned tracked path (`tools/ledger.py`) is, and a missing one is counted as planned. Point 3: the uncommitted diff of `docs/parity/ferrum-view/oracle/cm6/decoration/interp.ts` (`ext.phrases`, its `markRead`); `git log -S` for the rule's commit (384e7ae3) and the two ops' (bfb43ea2, 7d282b75); `tools/cm6/program.ts` `markRead`, `tracked`, `Program.op` and `Program.steps`, and `tools/cm6/replay.ts` `replayOne`, which the check's step changes: `tracked` records each path read, and `Program.op` is where a step's op returns. `python3 .claude/hooks/guard.py paths spec-auditor` on `docs/parity/ferrum-state/oracle/cm6/text/interp.ts` and two `ferrum-view` interpreters: none outside. Point 4: `view-q16` in `docs/parity/ferrum-view/raw/view-questions.jsonl` and `decoration-q11` in `raw/decoration-questions.jsonl`, read whole, and a `grep` of the interpreters for `EditorSelection.create` and `scrollIntoView`: `decoration`, `gutter`, `input`, `layer`, `motion` and `render` make selections of several ranges with a main index.
