#!/usr/bin/env python3
"""SessionStart hook (matcher "compact"): the orchestrator's current rules and state after a compaction (M46).

    python3 "$CLAUDE_PROJECT_DIR"/.claude/hooks/session_refresh.py rules | rules-2 | state | intent

Why: a skill's text enters a session once, rendered when the session invoked it, and Claude Code never re-reads it;
at each compaction it re-attaches that same rendering (`mirrors/claude-code-docs/en/skills.md` "Skill content
lifecycle"), keeping its first 5,000 tokens within 25,000 shared by every skill re-attached, newest first, so that
an older skill can be dropped whole. `/ferrum-run`'s rendering is its rules, then what it injects (the maintainer's
intent, the notes, the progress files, the ledger's brief report): the cut keeps the rules and loses most of the rest
(M97). An orchestrator session that runs for days keeps the rules and the progress file of the day it typed
`/ferrum-run`: the session of 2026-11-26 to 2026-12-04 carried item 6 as it stood before M34 through twelve
compactions, and never saw the rule M34 wrote. A hook runs the current files instead, and a SessionStart hook's
plain stdout reaches the model after a compaction (tried at Claude Code 2.1.330, 2026-12-04).

Only a session that invoked `/ferrum-run` gets output (its transcript holds the command or the skill's
re-attachment); any other session gets nothing, and so does a subagent's compaction (input with `agent_id`). Each part stays under the 10,000 characters a hook's output may
hold (`hooks.md`), so the rules are printed in two, cut before item SPLIT; what does not fit is named for the session to Read. Exit status is always 0.
"""
import json
import os
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
SKILL = ROOT / '.claude/skills/ferrum-run/SKILL.md'
NOTES = ROOT / '.claude/skills/ferrum-run/notes.md'
CAP = 9500
SPLIT = 7  # the item of the skill that `rules-2` starts at: the rules whole passed the cap on 2027-01-01
INVOKED = re.compile(r'<command-name>/ferrum-run</command-name>|"type":"invoked_skills","skills":\[[^\]]*?"name":"ferrum-run"')
# The binding text a session reads once at its start and acts on afterwards, which decisions change and the
# orchestrator does not write: the skill, the workflow and its stage briefs, the definitions of the agents it spawns
METHOD = ['.claude/skills/ferrum-run/SKILL.md', 'docs/workflow/README.md', 'docs/workflow/specification.md',
          'docs/workflow/implementation.md', 'docs/workflow/conformance.md', '.claude/agents']


def invoked_at(transcript):
    """When the copy of /ferrum-run this session holds was rendered: the last `/ferrum-run` command in the
    transcript, else (a transcript that begins at a compaction) its first re-attachment, which is no earlier than
    the rendering; None if the transcript shows neither."""
    command = reattached = None
    with open(transcript, errors='replace') as f:
        for line in f:
            m = INVOKED.search(line)
            if not m:
                continue
            try:
                ts = json.loads(line).get('timestamp') or ''
            except ValueError:
                ts = ''
            if m.group(0).startswith('<command-name>'):
                command = ts
            elif reattached is None:
                reattached = ts
    return command if command is not None else reattached


def git(*args):
    r = subprocess.run(['git', '-C', str(ROOT), *args], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ''


def cut(s):
    return s if len(s) <= CAP else s[:CAP - 200] + '\n[cut at the hook\'s limit: Read .claude/skills/ferrum-run/SKILL.md]'


def body(part):
    """The skill's rules before item SPLIT (part 0) or from it on (part 1)."""
    text = SKILL.read_text()
    whole = text[text.index('# Run Ferrum'):text.index('## In force now')].rstrip()
    return whole.split(f'\n{SPLIT}. ', 1)[0] if part == 0 else f'{SPLIT}. ' + whole.split(f'\n{SPLIT}. ', 1)[1]


def rules():
    out = ['The orchestrator\'s rules as `.claude/skills/ferrum-run/SKILL.md` holds them now, printed by a hook at this '
           'compaction. The copy of /ferrum-run re-attached above was rendered when this session invoked the skill and '
           'is never re-read: where the two differ, this text holds, and that copy\'s "Where the work is" and "What the '
           'work cost and missed" are stale (the next part of this hook prints the progress file; '
           '`python3 tools/ledger.py report` prints the ledger).', '', body(0), '',
           f'[items {SPLIT} on: the next part of this hook]']
    return cut('\n'.join(out))


def rules_2(since):
    out = [f'The orchestrator\'s rules, items {SPLIT} on (`.claude/skills/ferrum-run/SKILL.md`), printed by a hook at this compaction:', '', body(1)]
    if since:
        log = git('log', '--format=%h %ad %s', '--date=short', f'--since={since}', '--', *METHOD).strip()
        if log:
            lines = log.split('\n')
            out.append('')
            out.append(f'Commits since this session invoked /ferrum-run ({since[:10]}) that change the method it acts on; '
                       'read what each changed (`git show <commit> --stat`, then the parts) before your next step:')
            out += ['  ' + l for l in lines[:25]] + ([f'  … and {len(lines) - 25} more'] if len(lines) > 25 else [])
    return cut('\n'.join(out))


def state():
    parts = ['Where the work is now, printed by a hook at this compaction (`docs/progress/`); it holds over anything '
             'the compaction summary says about the state:']
    for p in sorted((ROOT / 'docs/progress').glob('*.md')):
        parts += ['', f'==> {p.relative_to(ROOT)} <==', p.read_text().rstrip()]
    s = '\n'.join(parts)
    notes = NOTES.read_text().rstrip()
    if len(s) + len(notes) + 50 <= CAP:
        s += '\n\n==> .claude/skills/ferrum-run/notes.md <==\n' + notes
    else:
        s += '\n\nRead `.claude/skills/ferrum-run/notes.md` now: the practices of running the work, as they stand.'
    return s if len(s) <= CAP else s[:CAP - 200] + '\n[cut at the hook\'s limit: Read the files under docs/progress/]'


INTENT = ROOT / 'docs/foundation/maintainer-intent.md'


def intent():
    """The maintainer's intent as it stands: /ferrum-run injects it after its rules, past the 5,000 tokens a
    re-attachment keeps (M97)."""
    s = ('The maintainer\'s intent (`docs/foundation/maintainer-intent.md`), printed by a hook at this compaction; it '
         'binds every agent and every document:\n\n' + INTENT.read_text().rstrip())
    return s if len(s) <= CAP else s[:CAP - 200] + '\n[cut at the hook\'s limit: Read docs/foundation/maintainer-intent.md]'


def main():
    try:
        data = json.load(sys.stdin)
        if data.get('source') != 'compact':
            return
        if data.get('agent_id'):
            # a subagent's compaction fires the session's SessionStart hooks with the session's transcript_path, so
            # every compacted worker and consultant call got the orchestrator's rules, progress and intent (about
            # 20,000 characters, "You are the orchestrator"): 17 runs of 2026-12-19/20 (docs/workflow/learnings.md W92)
            return
        transcript = data.get('transcript_path') or ''
        since = invoked_at(transcript) if os.path.isfile(transcript) else None
        if since is None:
            return
        part = sys.argv[1] if len(sys.argv) > 1 else ''
        if part == 'rules':
            print(rules())
        elif part == 'rules-2':
            print(rules_2(since))
        elif part == 'state':
            print(state())
        elif part == 'intent':
            print(intent())
    except Exception:  # a hook that fails must not disturb the session; the check at the write still holds
        return


if __name__ == '__main__':
    main()
    sys.exit(0)
