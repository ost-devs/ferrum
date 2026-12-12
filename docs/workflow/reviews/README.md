# Coherence reviews

One file per run of `coherence-reviewer` (`.claude/agents/coherence-reviewer.md`) at the end of a stage or a delta, part (b) of the end-of-stage review (`docs/workflow/README.md` §7 item 2): `<crate or method>-<stage>-<part>.md`, each finding with both sides and the commit its lines refer to. The consultant classifies them at part (c) and records which it rejected in that review's entry of `docs/decisions/method.md`.

They are dated records: they quote the stale text they found, so `tools/check_refs.py` does not check them, and they are not corrected afterwards. Each is the measurement of what a reading found that the checks did not.
