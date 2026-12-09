# Open questions about the method

Questions for the consultant about how the work runs (`docs/workflow/README.md` §7), in the shape of `CLAUDE.md` "Raising a question", ids `M<n>` (the next is M60). The orchestrator adds one when an observation calls the method into question or a stop-loss fires; the consultant removes it when it records the decision (`docs/decisions/method.md`).

## M59. An isolated worker's worktree lacks `.harness/` and `mirrors/`, which its checks read
- **Found.** I6r (plan step 5 (g′) item 6) ran `python3 tools/impl_check.py ferrum-state tree`, a check its card names, in its worktree: it failed with MODULE_NOT_FOUND (`.harness/state/node_modules/typescript`, read at `tools/impl_check.py:442`) and ENOENT `mirrors/cm6/state/test/test-change.ts`. I6r linked `/ferrum/.harness` and `/ferrum/mirrors/cm6` into the worktree for that run and removed the links (its report; `docs/workflow/learnings.md` W75).
- **Open because.** A worktree is a fresh checkout without gitignored files (`mirrors/claude-code-docs/en/best-practices.md:586`); `.worktreeinclude` at the repository root lists gitignored files Claude Code copies into each new worktree (`claude-directory.md:29`, `:265`); the repository has none. W11, which runs a cm6 script through `.harness/`, was run in the main checkout for that reason (`cards/test-writer.md` "…item 6, run W11").
- **Bears on it.** A worker that does not find the files may skip the check or report it failed; one that links them reaches outside its worktree. Sizes in the main checkout at 2026-12-09 (`du -sh`): `.harness/` 25 MB, `mirrors/cm6/` 5.7 MB. A copy per worktree costs disk and time at each spawn; a link is not what `.worktreeinclude` does (deduction from the docs' wording "copy"; not tried).
- **Blocks.** Nothing now; the next run spawned with `isolation: "worktree"` whose checks read `.harness/` or `mirrors/`.
- **Raised by.** The orchestrator, 2026-12-09, from I6r's report.
