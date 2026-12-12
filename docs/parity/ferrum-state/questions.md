# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q205.

## Q203. Under D1, the length check `state.imp.019` adds to `invert` falls at another place than the patched cm6's on non-ASCII text
- **Found.** The patch of `state.imp.019` (`docs/parity/ferrum-state/oracle/improvements/state.imp.019/patch`, commit c1b0529) compares lengths in UTF-16 units. Run under it (`.scratch/delta/step3/batch-a/state.imp.019/limits.ts`): `ChangeSet.of([{from:0,to:1,insert:"x"}],1)` inverted against `Text.of(["a"])` returns `[[1,"a"]]`; the same set against `Text.of(["ab"])` throws `Change set of length 1 cannot be inverted against a document of length 2`. Plain cm6 returns a set for both. A set of that shape built over "é" has length 2 in Ferrum's bytes (D1), so Ferrum with the row's condition `doc.len() != self.len()` would panic against "a" (1 byte) and return a set against "ab" (2 bytes): the opposite of the patched cm6 (deduced, not run).
- **Open because.** The row's `note` gives the condition and message in Ferrum's numbers and says nothing of units. `state.imp.015`'s `note` records the same kind of fact for another throw ("the boundary of the throw … can fall at a different place than cm6's"). No committed fixture reaches it: no `set.invert` fixture with a `text` has a document whose UTF-16 length equals the set's while its byte length differs; the 8 improved fixtures mismatch in both units.
- **Bears on it.** It arises only when the caller passes a wrong document of the right length in one unit, which `better` already counts as a mistake. A G5 generator that builds `set.invert` with a separate `text` (the form of F6090) can produce such a case. The patch's error class is `RangeError`, which the row does not give; the replay reports every Ferrum panic under that name (`crates/ferrum-state/tests/replay/rules.rs:88`, `:93`).
- **Blocks.** Nothing committed; the test-writer's tests of `.019` and G5's judging of such cases (plan step 3 items 2 and 4).
- **Raised by.** spec-auditor (batch A, run RA), 2026-12-12.
