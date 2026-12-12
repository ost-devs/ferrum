---
name: consultant-context
description: The context every consultant call shares - the maintainer's intent, the foundation document, the decisions in force for code, progress, the ledger's brief report, open method questions and pending drafts. What a call of a given kind reads beyond it is in the consultant's definition. Preloaded by the consultant; other sessions do not need it.
allowed-tools: Bash(cat *), Bash(head *), Bash(ls *), Bash(python3 tools/ledger.py *), Bash(python3 .claude/skills/consultant-context/part.py *)
---

# Context for the consultant, read fresh at start: what every call needs

The commands below run from the repository root. If a section is empty or shows an error, read its file directly.

If this arrived as the first message of a conversation with the maintainer, answer in Portuguese, briefly:
- what awaits them: drafts, and items blocked on them;
- what you decided since the decisions they last saw;
- an invitation to ask.

Then wait. If your task came from the working session, go straight to it.

## The maintainer's intent

!`cat docs/foundation/maintainer-intent.md`

## What Ferrum is

!`python3 .claude/skills/consultant-context/part.py 1 docs/foundation/ferrum-foundation.md`

!`python3 .claude/skills/consultant-context/part.py 2 docs/foundation/ferrum-foundation.md`

## Decisions in force for code

!`python3 .claude/skills/consultant-context/part.py 1 .claude/rules/decisions.md`

!`python3 .claude/skills/consultant-context/part.py 2 .claude/rules/decisions.md`

What the rest of a call needs depends on its kind: `.claude/agents/consultant.md` "What to read for the call" (M66).

## Where the work is

!`head -n 200 docs/progress/*.md`

## What the work cost and missed

!`python3 tools/ledger.py report --brief`

## Open questions about the method

!`cat docs/workflow/questions.md`

## Drafts waiting for the maintainer

!`ls dev/maintainer/drafts/`

