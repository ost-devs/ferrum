"""Reference checker for Markdown written for agents (.claude/rules/writing.md "References"), and the drift
of the living files every session loads or a stage acts on (COUNTER, PROGRESS, RECORD, MEMORY, PLAN,
CARD).

    python3 tools/check_refs.py [<file-or-dir>...] [--quiet]     with none: docs .claude tools README.md CLAUDE.md

Findings:
  SCRATCH  a path under /tmp, a scratchpad or a home directory
  MISSING  a repository path (mirrors/, crates/, docs/, tools/, dev/, .claude/) that does not exist;
           paths inside a mirror that is not fetched are skipped and counted
  LINE     file:line beyond the end of the file
  SECTION  "`<file>.md` §N" (or "<file>.md §N") with no heading "## N." in that file; a bare §N
           refers to the last file named on the same line, or else to the file being checked
  STALE    a path a "refs:planned" line names that git now tracks (the line is removed); a path a running worker
           wrote and nobody committed yet is still planned (parallel runs: the method review of 2026-12-30)
  COUNTER  a questions file whose "the next id is X<n>" (or "the next is X<n>") is not above every X<m> that
           file and its decision record use (docs/workflow/questions.md: docs/decisions/method.md;
           docs/parity/<crate>/questions.md: docs/decisions/<crate>.md): the next question would take a used id
  PROGRESS a docs/progress/<crate>.md whose fields are not, in order, those of docs/workflow/README.md §5 "State"
           (open: Stage, Now, Next, in order, Waiting on, Read before acting, Set up a session; a crate whose
           Stage starts with "done": Stage, Reopen), or that is longer than PROGRESS_MAX bytes; and, in an open
           file, what data show is not current state (M46): a word that reports a finished item (done, merged,
           decided, …) in Stage, Now or Next; a token count anywhere; more than PROGRESS_HASHES commits named in
           Stage, Now and Next (a finished run's commit); a Stage that names no "step <id>"; and, when Stage names
           "step <n> (<x>)", a sub-step before (<x>) named in Now, Next or Read before acting. Each finding says
           where the fact goes instead (the ledger row's note, the evidence file, tools/README.md, the notes)
  RECORD   a docs/parity/<crate>/conformance/README.md (conformance.md §1 "Record") in which a file of that
           directory is named by no table row (a name ending in "/" covers the files under it, "<x>" any name); a
           row naming an output but no "at <commit>", the commit its command ran at;
           or a row last changed before its output was: the output was written again and its row was not (M46)
  MEMORY   an agent's .claude/agent-memory/<agent>/MEMORY.md above MEMORY_MAX bytes: an index every run of the
           agent loads has taken in content, which goes to a topic file it points to (M46)
  PLAN     a docs/parity/<crate>/plan.md (M64), or docs/showcase/plan.md, with a line above PLAN_LINE_MAX bytes (a paragraph that long grew by
           appends: a decision rewrites the text it changes, its reasons go to its record, a run's outcome to its
           ledger row); a section "## <stage> (closed <date>)" above CLOSED_MAX bytes (a closed stage keeps a summary
           and points to its text in git); or a ".scratch/" path outside the section "(in force)" (the standing rules
           and the closed summaries are read later, from a clone that has no .scratch/)
  CARD     a docs/parity/<crate>/cards/<role>.md, or docs/showcase/cards/<role>.md, above CARD_MAX bytes: a merged run's section leaves its card in the
           commit that merges the run, and a finished stage's at the stage's end (M64); or a run's section (one that
           carries **Redoes:**) whose name a step row of the crate's ledger has ("<step>, <name>" or "<name>"; in
           the showcase's cards "<step>" for a heading "Step <n>, run R<step>: …"): that run was merged
  PYDUP    a Python file of tools/ or .claude/hooks/ (any .py under a directory argument there, or named) that
           defines one top-level function or class name twice, or assigns a top-level name it also defines: Python
           keeps the later one silently, and a check that calls the earlier one breaks or, with the same signature,
           runs other code (M74); a file that does not parse is a PYDUP finding too
  HELP     a Python file of tools/ that reads sys.argv and has no docstring, or does not answer --help with it
           (by hand, or argparse given __doc__): tools/README.md makes each tool's docstring, which --help prints, the reference of its usage, and
           tools/card_check.py reads it; seven tools crashed or printed nothing on --help (2026-12-15 review)
  TRIAL    a row of tools/README.md that holds a trial record ("tried …", "seen to fail", "trial on …", "before the
           fix", a measurement dated "on <date>", outside quotes and backticks): a row states what the tool does now; the trial is in the adopting decision's **Checked against.**, and a replaced behavior
           leaves the row (docs/decisions/method.md, part (c) of ferrum-state's delta review, R12)
  ROW      a row of tools/README.md above ROW_MAX bytes that is longer than at HEAD, or new: what a tool does is said
           once, in its docstring (four of the five docstring findings of ferrum-view's first coherence review were a
           change written in the row alone)
  CHECKED  (M87) an entry of docs/decisions/*.md dated CHECKED_FROM or later whose "Binding text" names a plan.md
           (a step a worker or the orchestrator will run) and holds no paragraph `**Checked against.**` naming, in
           backticks, at least one existing repository path (a tool's function as `tools/<t>.py:<n>`, a run's
           committed output, cm6 code): what each step it writes runs through, and what each fact it states rests on,
           read before the step was written (.claude/agents/consultant.md "What to read for the call")
A line containing "refs:ignore" is skipped. A line that starts with "<!-- refs:planned " and lists repository paths declares
paths the work will create: a missing path equal to one of them or under it is not MISSING in that file, and is
counted as planned. Paths with placeholders (<, *, {, …) are skipped, and so are
repository paths on a line that names branch `bad-start`, or anywhere in a file marked `refs:bad-start`
(they refer to that branch, read with git show).
Exit status 1 when anything is found.
"""
import collections
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
PATH = re.compile(r'(?<![\w/.@:-])((?:mirrors|crates|docs|tools|dev|\.claude)/[\w./-]*[\w])(?::(\d+))?')
SCRATCH = re.compile(r'/tmp/\S|scratchpad/|/home/\w|~/\.')  # refs:ignore: the pattern itself
SEC = re.compile(r'(?:`?([\w./-]*[\w-]+\.md)`?\s+)?§\s?(\d+(?:\.\d+)?)')
MIRRORS = json.loads((ROOT / 'mirrors/mirrors.json').read_text())['mirrors']
FETCHED = ('.mirror-commit', '.mirror-pages.json')  # markers a fetch leaves: git mirrors, pages mirrors
skipped = collections.Counter()
_sections, _lines = {}, {}


def mirror_root(parts):
    n = 3 if MIRRORS.get(parts[1], {}).get('kind') == 'set' else 2
    return '/'.join(parts[:n]) if len(parts) >= n else None


def sections(p):
    if p not in _sections:
        keys, in_code = set(), False
        for line in p.read_text(errors='replace').split('\n'):
            if line.startswith('```'):
                in_code = not in_code
            m = None if in_code else re.match(r'#{2,4} (\d+(?:\.\d+)*)\.?\s', line)
            if m:
                keys.add(m.group(1))
        _sections[p] = keys
    return _sections[p]


def nlines(p):
    if p not in _lines:
        _lines[p] = p.read_text(errors='replace').count('\n') + 1
    return _lines[p]


def resolve(name, here):
    for base in (here.parent, ROOT):
        p = base / name
        if p.is_file():
            return p
    return None


def tracked(rel):
    """Whether git tracks rel (a file, or a directory with a tracked file under it), in the index or a commit."""
    import subprocess
    return bool(subprocess.run(['git', '-C', str(ROOT), 'ls-files', '--', rel], capture_output=True, text=True).stdout.strip())


def check(md, out):
    in_code = False
    branch_file = 'refs:bad-start' in md.read_text(errors='replace')
    planned = set()
    for i, line in enumerate(md.read_text(errors='replace').split('\n'), 1):
        if line.lstrip().startswith('<!-- refs:planned '):
            for m in PATH.finditer(line):
                if (ROOT / m.group(1)).exists() and tracked(m.group(1)):
                    out.append(('STALE', md, i, f'refs:planned {m.group(1)} exists'))
                planned.add(m.group(1))
    for i, line in enumerate(md.read_text(errors='replace').split('\n'), 1):
        if line.startswith('```'):
            in_code = not in_code
        if 'refs:ignore' in line or line.lstrip().startswith('<!-- refs:planned '):
            continue
        for m in SCRATCH.finditer(line):
            out.append(('SCRATCH', md, i, line[max(0, m.start() - 30):m.end() + 40]))
        for m in ([] if 'bad-start' in line else PATH.finditer(line)):
            rel, ln = m.group(1), m.group(2)
            nxt = line[m.end(1):m.end(1) + 2]
            if any(c in rel for c in '<>*{}…') or any(c in nxt for c in '<*{…'):
                continue
            parts = rel.split('/')
            if parts[0] == 'mirrors' and len(parts) > 1 and rel != 'mirrors/mirrors.json':
                root = mirror_root(parts)
                if root and not any((ROOT / root / m).exists() for m in FETCHED):
                    skipped[root] += 1
                    continue
            p = ROOT / rel
            if not p.exists():
                if any(rel == q or rel.startswith(q + '/') for q in planned):
                    skipped['planned'] += 1
                elif not branch_file:
                    out.append(('MISSING', md, i, rel))
            elif ln and p.is_file() and int(ln) > nlines(p):
                out.append(('LINE', md, i, f'{rel}:{ln} > {nlines(p)} lines'))
        if in_code:
            continue
        last = md
        for m in SEC.finditer(line):
            name, key = m.group(1), m.group(2)
            if name:
                last = resolve(name, md)
            target = last
            if target is None or target.suffix != '.md':
                continue
            if key.split('.')[0] not in {k.split('.')[0] for k in sections(target)} and key not in sections(target):
                out.append(('SECTION', md, i, f'§{key} not in {target.relative_to(ROOT)}'))


PROGRESS_FIELDS = ('Stage', 'Now', 'Next, in order', 'Waiting on', 'Read before acting', 'Set up a session')
CLOSED_FIELDS = ('Stage', 'Reopen')
# The open file of ferrum-state was 3,249 bytes when rewritten to its fields on 2026-11-27 and 2,9xx at M46's rewrite;
# it grew to 7,859 and 7,242 by appending finished runs while the limit was 8,000 (M46)
PROGRESS_MAX = 6000
# Commits named in Stage, Now and Next: 4 in the rewrite of 2026-11-27, all of finished runs, growing one a commit to
# 25 at 9e36966; current state needs the base of a running or cut run and the commit a check is to run at (M46)
PROGRESS_HASHES = 3
FINISHED = re.compile(r'\b(done|merged|finished|completed|passed|confirmed|decided|settled|landed)\b', re.I)
TOKENS = re.compile(r'\btokens\b|\b\d{1,3}(?:,\d{3})+ of \d')
HEX = re.compile(r'(?<![\w./-])([0-9a-f]{7,40})(?![\w-])')
MEMORY_MAX = 10000   # the consultant's index was 10,051 bytes after M37's cleaning and 17,404 at M46
PLAN_LINE_MAX = 6000  # ferrum-state's plan step 5 (e) had grown to one line of 31,095 bytes; its longest standing rule is 3,177
CLOSED_MAX = 5000     # a closed stage's summary; ferrum-state's three are each under 2,500
def ledger_rows():
    """The rows of docs/progress/ledger.jsonl (read once)."""
    if not hasattr(ledger_rows, 'rows'):
        f = ROOT / 'docs/progress/ledger.jsonl'
        ledger_rows.rows = [json.loads(l) for l in f.read_text(encoding='utf-8').split('\n') if l.strip()] if f.exists() else []
    return ledger_rows.rows


ROW_MAX = 1500        # a row of tools/README.md; the file grew from 59,455 to 96,561 bytes in one stage
CARD_MAX = 40000      # ferrum-state's test-writer card reached 209,169 bytes in 42 sections, one appended per run


def check_plan(md, text, out):
    """PLAN (M64): the plan holds the procedure in force, standing rules and closed summaries, never a log."""
    lines = text.split('\n')
    sections, head, start = [], None, 0
    for i, line in enumerate(lines, 1):
        if len(line.encode()) > PLAN_LINE_MAX:
            out.append(('PLAN', md, i, f'a line of {len(line.encode())} bytes, above {PLAN_LINE_MAX}: a decision rewrites '
                                       "the text it changes; its reasons go to its record, a run's outcome to its ledger row"))
        if line.startswith('## '):
            if head is not None:
                sections.append((head, start, i - 1))
            head, start = line, i
    if head is not None:
        sections.append((head, start, len(lines)))
    for head, a, b in sections:
        body = '\n'.join(lines[a - 1:b])
        if '(closed' in head and len(body.encode()) > CLOSED_MAX:
            out.append(('PLAN', md, a, f'closed section of {len(body.encode())} bytes, above {CLOSED_MAX}: keep a summary '
                                       '(what it produced and where, its decisions, its text in git); move standing rules'))
        if '(in force)' not in head:
            for k, line in enumerate(lines[a - 1:b], a):
                if '.scratch/' in line and 'refs:ignore' not in line:
                    out.append(('PLAN', md, k, '.scratch/ outside the section in force: a later reader has no .scratch/; '
                                               'name the committed file or the command that rebuilds it'))


NEXT = re.compile(r'[Tt]he next(?: id)? is ([A-Z])(\d+)')
_commits = {}


def git(*args):
    import subprocess
    r = subprocess.run(['git', '-C', str(ROOT), *args], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None


def is_commit(h):
    if h not in _commits:
        _commits[h] = git('rev-parse', '--verify', '--quiet', h + '^{commit}') is not None
    return _commits[h]


def progress_fields(text):
    """Field name -> (line number, text including its sub-lines)."""
    out, cur = {}, None
    for i, line in enumerate(text.split('\n'), 1):
        m = re.match(r'^- \*\*([^*]+?):\*\*(.*)', line)
        if m:
            cur = m.group(1)
            out[cur] = [i, m.group(2)]
        elif cur and line.startswith('  '):
            out[cur][1] += '\n' + line
        elif not line.strip():
            cur = None
    return out


def check_progress(md, text, out):
    f = progress_fields(text)
    where = ('a finished item leaves the file: its outcome goes to its ledger row\'s note and its evidence file, '
             'what follows from it to the field that names what runs or remains (docs/workflow/README.md §5 "State")')
    for k in ('Stage', 'Now', 'Next, in order'):
        if k not in f:
            continue
        i, v = f[k]
        words = sorted({w.lower() for w in FINISHED.findall(v)})
        if words:
            out.append(('PROGRESS', md, i, f'{k} reports finished work ({", ".join(words)}): {where}'))
    for k, (i, v) in f.items():
        if TOKENS.search(v):
            out.append(('PROGRESS', md, i, f'{k} holds a token count: it is a run\'s outcome, its home the ledger row\'s note'))
    named = sorted({h for k in ('Stage', 'Now', 'Next, in order') if k in f
                    for h in HEX.findall(f[k][1]) if is_commit(h)})
    if len(named) > PROGRESS_HASHES:
        out.append(('PROGRESS', md, f['Now'][0] if 'Now' in f else 1,
                    f'{len(named)} commits named in Stage, Now and Next (at most {PROGRESS_HASHES}): a commit named there '
                    f'is almost always a finished run\'s, whose home is its ledger row\'s note and its evidence file'))
    if 'Stage' in f:
        m = re.search(r'\bstep (\d+) \(([a-z])\)', f['Stage'][1])
        if not re.search(r'\bstep [0-9A-Z]', f['Stage'][1]):
            out.append(('PROGRESS', md, f['Stage'][0], 'Stage names no "step <id>" of the crate\'s plan'))
        elif m:
            for k in ('Now', 'Next, in order', 'Read before acting'):
                if k in f:
                    earlier = sorted({x for x in re.findall(r'(?<![\w`])\(([a-z])\)', f[k][1]) if x < m.group(2)})
                    if earlier:
                        out.append(('PROGRESS', md, f[k][0],
                                    f'{k} names sub-step {", ".join("(" + x + ")" for x in earlier)}, before Stage\'s '
                                    f'step {m.group(1)} ({m.group(2)}): what a finished step left that still matters is '
                                    f'stated as what runs or remains, without its step'))


def check_record(md, text, out):
    """RECORD: every output of a conformance directory has a row with its command and commit, written after it."""
    rows = [(i, line) for i, line in enumerate(text.split('\n'), 1) if line.startswith('|') and not line.startswith('|---')]
    rows = rows[1:]   # the header row
    blame = {}
    porcelain = git('blame', '--porcelain', '--', str(md.relative_to(ROOT)))
    if porcelain:
        cur = None
        for line in porcelain.split('\n'):
            m = re.match(r'^([0-9a-f]{40}) \d+ (\d+)', line)
            if m:
                blame[int(m.group(2))] = m.group(1)
    def pattern(name):   # `<x>` stands for any name; a name ending in `/` covers the files under it
        body = re.sub(r'<[^>]*>', '[^/]+', re.escape(name).replace('\\<', '<').replace('\\>', '>'))
        return re.compile('^' + body + ('.*' if name.endswith('/') else '$'))
    def pt_exact(pats, e): return any(pt.match(e) and not pt.pattern.endswith('.*') for pt in pats)
    first_cells = [(i, line, [pattern(n) for n in re.findall(r'`([^`]+)`', line.split('|')[1])]) for i, line in rows]
    names_anywhere = ' '.join(line for _, line in rows)
    entries = []
    for p in sorted(md.parent.rglob('*')):
        if p.is_file() and p != md and '__pycache__' not in p.parts:
            entries.append(p.relative_to(md.parent).as_posix())
    for e in entries:
        # the row that names the file most closely: a name of the file itself before a directory that holds it
        # (`delta/imp001/shown.jsonl` has its own row beside the one of `delta/imp001/`)
        hit = sorted(((-max(len(pt.pattern) for pt in pats if pt.match(e)), not pt_exact(pats, e), i, line)
                      for i, line, pats in first_cells if any(pt.match(e) for pt in pats)), key=lambda h: (h[1], h[0]))
        hit = [(i, line) for _, _, i, line in hit]
        if not hit:
            if e not in names_anywhere:
                out.append(('RECORD', md, 1, f'{e} is named by no row: its command and the commit it ran at go in a row'))
            continue
        i, line = hit[0]
        if not any(is_commit(h) for h in re.findall(r'\bat `?([0-9a-f]{7,40})\b', line)):
            out.append(('RECORD', md, i, f'the row of {e} names no "at <commit>": the commit its command ran at'))
        rel = (md.parent / e).relative_to(ROOT).as_posix()
        dirty = git('status', '--porcelain', '--', rel)
        row_commit = blame.get(i)
        if row_commit is None:
            continue
        row_dirty = row_commit == '0' * 40
        if dirty and dirty.strip() and not row_dirty:
            out.append(('RECORD', md, i, f'{e} is changed in the tree and its row is not'))
            continue
        last = (git('log', '-1', '--format=%H', '--', rel) or '').strip()
        if last and not row_dirty and git('merge-base', '--is-ancestor', last, row_commit) is None:
            out.append(('RECORD', md, i, f'{e} was written again at {last[:7]}, after its row ({row_commit[:7]})'))


TRIAL_RE = re.compile(r"\b[Tt]ried\b|\bseen (?:to fail|on)\b|\b[Tt]rials? (?:on|at)\b|\bbefore the fix\b|\b[Oo]n 20\d\d-\d\d-\d\d\b")
QUOTED_RE = re.compile(r'`[^`]*`|"[^"]*"')  # a decision's title or a command: its date is no trial's


def check_state(md, out):
    """COUNTER, PROGRESS, RECORD, MEMORY, PLAN, CARD, TRIAL, ROW: drift of the living files every session loads or a verdict cites
    (docs/decisions/method.md, M34 to M38 and M46)."""
    text = md.read_text(errors='replace')
    if md == ROOT / 'tools/README.md':
        for i, l in enumerate(text.split('\n'), 1):
            if l.startswith('| `') and TRIAL_RE.search(QUOTED_RE.sub('', l)):
                out.append(('TRIAL', md, i, 'a row of tools/README.md holds a trial record ("tried …", "seen to fail"): '
                                            'the row states what the tool does now; the trial goes in the adopting '
                                            'decision\'s **Checked against.**, and a replaced behavior leaves the row'))
        old = {l.split('|')[1]: len(l.encode()) for l in (git('show', 'HEAD:tools/README.md') or '').split('\n') if l.startswith('| `')}
        for i, l in enumerate(text.split('\n'), 1):
            if l.startswith('| `') and len(l.encode()) > max(ROW_MAX, old.get(l.split('|')[1], 0)):
                out.append(('ROW', md, i, f'{len(l.encode())} bytes, above {ROW_MAX} and longer than at HEAD: what the tool '
                                          'does goes in its docstring, which --help prints; the row says where it is '
                                          'used, its commands, and in a sentence or two what it gives'))
    if md.name == 'questions.md':
        m = NEXT.search(text)
        if m:
            letter, n = m.group(1), int(m.group(2))
            partner = (ROOT / 'docs/decisions/method.md' if md == ROOT / 'docs/workflow/questions.md'
                       else ROOT / 'docs/decisions' / (md.parent.name + '.md'))
            pool = text[:m.start()] + text[m.end():] + (partner.read_text(errors='replace') if partner.is_file() else '')
            used = [int(x) for x in re.findall(rf'\b{letter}(\d+)\b', pool)]
            if used and n <= max(used):
                out.append(('COUNTER', md, text[:m.start()].count('\n') + 1,
                            f'next {letter}{n}, but {letter}{max(used)} is used here or in {partner.relative_to(ROOT)}'))
    if md.parent == ROOT / 'docs/progress' and md.suffix == '.md':
        fields = tuple(re.findall(r'^- \*\*([^*]+?):\*\*', text, re.M))
        closed = re.search(r'^- \*\*Stage:\*\* done', text, re.M)
        want = CLOSED_FIELDS if closed else PROGRESS_FIELDS
        if fields != want:
            out.append(('PROGRESS', md, 1, f'fields {list(fields)}, not {list(want)}'))
        size = len(text.encode())
        if size > PROGRESS_MAX:
            out.append(('PROGRESS', md, 1, f'{size} bytes, above {PROGRESS_MAX}: move what is not the current state to its home'))
        if not closed:
            check_progress(md, text, out)
    if md.name == 'README.md' and md.parent.name == 'conformance' and md.parent.parent.parent == ROOT / 'docs/parity':
        check_record(md, text, out)
    if md.name == 'plan.md' and (md.parent.parent == ROOT / 'docs/parity' or md.parent == ROOT / 'docs/showcase'):
        check_plan(md, text, out)
    if md.parent.name == 'cards' and (md.parent.parent.parent == ROOT / 'docs/parity' or md.parent.parent == ROOT / 'docs/showcase') and md.suffix == '.md':
        size = len(text.encode())
        if size > CARD_MAX:
            out.append(('CARD', md, 1, f"{size} bytes, above {CARD_MAX}: a merged run's section leaves its card in the "
                                       'commit that merges the run; git keeps it'))
        # a run section whose run has its step row in the ledger was merged: it leaves the card (M64); a section
        # "## <name>" is a run's when it carries **Redoes:**, and its row's step is "<step>, <name>" or "<name>";
        # the showcase names a run "Step <n>, run R<step>: …" and its row's step "<step>"
        crate = md.parent.parent.name
        done = {r['step'] for r in ledger_rows() if r.get('kind') == 'step' and r.get('crate') == crate}
        lines = text.split('\n')
        heads = [k for k, l in enumerate(lines) if l.startswith('## ')] + [len(lines)]
        for a, b in zip(heads, heads[1:]):
            name = lines[a][3:].strip()
            run = re.search(r', run R(\w+):', name) if crate == 'showcase' else None
            if any(l.startswith('**Redoes:**') for l in lines[a:b]) and any(
                    st == name or st.endswith(', ' + name) or (run and st == run.group(1)) for st in done):
                out.append(('CARD', md, a + 1, f"section '{name}' has its step row in docs/progress/ledger.jsonl: "
                                               "a merged run's section leaves its card in the merge commit (M64)"))
    if md.name == 'MEMORY.md' and md.parent.parent == ROOT / '.claude/agent-memory':
        size = len(text.encode())
        if size > MEMORY_MAX:
            out.append(('MEMORY', md, 1, f'{size} bytes, above {MEMORY_MAX}: an index the agent loads at every run; '
                                         'content goes to a topic file the index points to'))


def check_py(py, out):
    """PYDUP: a top-level name a tool or hook defines twice (M74; pyflakes' F811, which the sandbox lacks); HELP."""
    import ast
    try:
        tree = ast.parse(py.read_text(errors='replace'), str(py))
    except SyntaxError as e:
        out.append(('PYDUP', py, e.lineno or 1, f'does not parse: {e.msg}'))
        return
    defs, assigned = {}, {}
    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            if node.name in defs:
                out.append(('PYDUP', py, node.lineno, f'{node.name} defined again (first at line {defs[node.name]}): '
                                                      'Python keeps this one; rename one of them'))
            else:
                defs[node.name] = node.lineno
        elif isinstance(node, (ast.Assign, ast.AnnAssign)):
            for t in (node.targets if isinstance(node, ast.Assign) else [node.target]):
                if isinstance(t, ast.Name):
                    assigned.setdefault(t.id, node.lineno)
    text = py.read_text(errors='replace')
    if (ROOT / 'tools') in py.parents and ('sys.argv' in text or 'ArgumentParser(' in text):
        if ast.get_docstring(tree) is None:
            out.append(('HELP', py, 1, 'a tool with no docstring: its usage goes in the module docstring, which '
                                       '--help prints (tools/README.md)'))
        elif "'--help'" not in text and '"--help"' not in text and 'description=__doc__' not in text:
            out.append(('HELP', py, 1, "the tool does not answer --help: print __doc__ and exit 0 when sys.argv[1] is "
                                       "-h or --help, before any other use of sys.argv, or give argparse "
                                       "description=__doc__ (tools/README.md)"))
    for name, line in assigned.items():
        if name in defs:
            out.append(('PYDUP', py, max(line, defs[name]), f'{name} is both assigned (line {line}) and defined '
                                                           f'(line {defs[name]}) at top level'))


def py_files(p):
    """The Python files of tools/ and .claude/hooks/ under p, or p itself when it is one."""
    roots = (ROOT / 'tools', ROOT / '.claude/hooks')
    p = p.resolve()
    if p.is_file():
        return [p] if p.suffix == '.py' and any(r == p or r in p.parents for r in roots) else []
    return sorted(x for r in roots if r == p or p in r.parents or r in p.parents
                  for x in (r.rglob('*.py') if (r == p or p in r.parents) else p.rglob('*.py'))
                  if '__pycache__' not in str(x))


CHECKED_FROM = '2026-12-16'


def check_decisions(out):
    """CHECKED: a decision that writes a plan step names what it was checked against (M87)."""
    for md in sorted((ROOT / 'docs/decisions').glob('*.md')):
        text = md.read_text()
        starts = [m.start() for m in re.finditer(r'(?m)^## (\d{4}-\d{2}-\d{2})\b', text)]
        for k, a in enumerate(starts):
            entry = text[a:starts[k + 1] if k + 1 < len(starts) else len(text)]
            if entry[3:13] < CHECKED_FROM:
                continue
            bind = re.search(r'Binding text[^\n]*', entry)
            if not bind or 'plan.md' not in bind.group(0):
                continue
            line = text.count('\n', 0, a) + 1
            chk = re.search(r'\*\*Checked against\.\*\*([^\n]*(?:\n(?!\n)[^\n]*)*)', entry)
            ok = chk and any((ROOT / t.split(':')[0]).exists() for t in re.findall(r'`([^`\s]+)`', chk.group(1)))
            if not ok:
                out.append(('CHECKED', md, line, 'the entry writes a plan step and names, under `**Checked against.**`, '
                            'no existing path it was checked against: the tool function each step runs through, '
                            'the run output each fact rests on'))


def main():
    if sys.argv[1:2] in (['-h'], ['--help']):
        print(__doc__)
        return 0
    # with no path it read nothing and printed "files 0 findings 0", which a consultant call read as clean four times (2026-12-30)
    args = [a for a in sys.argv[1:] if not a.startswith('--')] or [str(ROOT / a) for a in ('docs', '.claude', 'tools', 'README.md', 'CLAUDE.md')]
    files = []
    for a in args:
        p = pathlib.Path(a)
        # dated records keep the references of their date: decision records, learnings and coherence reviews
        # (docs/workflow/reviews/, which quote the stale text they found) are not checked
        # .claude/worktrees/ holds the copies of the tree an isolated worker runs in, not files of this tree
        files += sorted(x for x in p.rglob('*.md') if '/oracle/' not in str(x) and '/decisions/' not in str(x)
                        and '/workflow/reviews/' not in str(x)
                        and '.claude/worktrees/' not in str(x)
                        and x.name != 'learnings.md') if p.is_dir() else [p]
    out = []
    for f in files:
        check(f.resolve(), out)
        check_state(f.resolve(), out)
    if any(pathlib.Path(a).resolve() in (ROOT / 'docs', ROOT / 'docs/decisions') for a in args):
        check_decisions(out)
    pys = sorted({x for a in args for x in py_files(pathlib.Path(a))})
    for f in pys:
        check_py(f, out)
    if '--quiet' not in sys.argv:
        for kind, f, i, s in out:
            print(f'{kind:8} {f.relative_to(ROOT)}:{i}  {s}')
    counts = collections.Counter(k for k, *_ in out)
    print('files', len({f.resolve() for f in files} | set(pys)), 'findings', dict(counts) if counts else 0)
    planned = skipped.pop('planned', 0)
    if planned:
        print('planned paths not yet created:', planned)
    if skipped:
        print('not checked (mirror not fetched):', ', '.join(f'{k} ({v})' for k, v in sorted(skipped.items())))
    return 1 if out else 0


if __name__ == '__main__':
    sys.exit(main())
