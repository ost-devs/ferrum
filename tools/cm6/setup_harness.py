"""Build the shared cm6 harness for one audit (run once per package, by the session or the cm6-researcher that needs it first).

    python3 tools/cm6/setup_harness.py <package> [--dir DIR] [--npm PKG@VER ...] [--patches CRATE ...]

<package> is a cm6 package fetched into mirrors/cm6/ (the mirrors skill): state, view, language, commands, ...
The harness gets: copies of that package's src/ and of every @codemirror/* package it depends on
(transitively), their third-party npm dependencies, typescript, and a tsconfig.json whose `paths`
map every @codemirror/<name> import to the copied sources. Probes and generators can then live
anywhere (normally docs/parity/<crate>/oracle/cm6/<chunk>/) and run with
    tsx --tsconfig <DIR>/tsconfig.json <probe>.ts
Extra npm packages (Lezer grammars, w3c-keyname, ...) go after --npm.
Default DIR: .harness/<package> at the repository root (gitignored; never referenced by deliverables).
An @codemirror/* dependency missing from mirrors/cm6/ is installed from npm like a third-party package: add it to
mirrors/mirrors.json first if its sources are part of the audit.
--patches CRATE loads, after the install, the patch of every `adopted` row of docs/parity/<CRATE>/raw/improvements.jsonl
(docs/parity/<CRATE>/oracle/improvements/<row>/patch), in the file's order: only its sections that write
`cm6/<package>/src/` or `node_modules/` (never those that write the crate's oracle), with `patch -p0` in DIR; a section
that does not apply stops the build. The rows loaded are listed in harness.json `patches`, so that a stamp can name them
(docs/workflow/README.md §1: a crate's specification starts with the adopted patches of the crates below loaded).
Without it the harness is plain cm6: build a plain one beside a patched one with --dir (.harness/<package>-plain).
A package of node_modules a patch wrote is reinstalled on the next build, so that a rebuild never keeps an old patch.
"""
import json, os, shutil, subprocess, sys, argparse
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.realpath(__file__)), *['..'] * 2))
CM6 = f'{REPO}/mirrors/cm6'
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); ap.add_argument('package'); ap.add_argument('--dir'); ap.add_argument('--npm', nargs='*', default=[]); ap.add_argument('--patches', nargs='*', default=[])
a = ap.parse_args(); d = os.path.abspath(a.dir or f'{REPO}/.harness/{a.package}')  # tsconfig paths are absolute
def writable(top):  # mirror copies are read-only; the harness copy must be replaceable on the next run
    for root, dirs, files in os.walk(top):
        os.chmod(root, 0o755)
        for f in files: os.chmod(os.path.join(root, f), 0o644)
def pkgjson(name): return json.load(open(f'{CM6}/{name}/package.json'))
todo, seen, third = [a.package], set(), {}
while todo:
    p = todo.pop()
    if p in seen: continue
    seen.add(p)
    for dep, ver in pkgjson(p).get('dependencies', {}).items():
        if dep.startswith('@codemirror/') and os.path.isdir(f"{CM6}/{dep.split('/')[1]}"): todo.append(dep.split('/')[1])
        else: third[dep] = ver
os.makedirs(d, exist_ok=True)
old = json.load(open(f'{d}/harness.json')).get('patched_node_modules', []) if os.path.exists(f'{d}/harness.json') else []
for p in old:  # a package a patch wrote: npm install alone would keep the patched file
    if os.path.isdir(f'{d}/node_modules/{p}'): writable(f'{d}/node_modules/{p}'); shutil.rmtree(f'{d}/node_modules/{p}')
paths = {}
for p in sorted(seen):
    dst = f'{d}/cm6/{p}/src'
    if os.path.isdir(dst): writable(dst); shutil.rmtree(dst)
    shutil.copytree(f'{CM6}/{p}/src', dst)
    writable(dst)
    paths[f'@codemirror/{p}'] = [f'{dst}/index.ts']
    paths[pkgjson(p)['name']] = [f'{dst}/index.ts']
paths['@harness/lib'] = [f'{REPO}/tools/cm6/oracle-lib.ts']
paths['@harness/program'] = [f'{REPO}/tools/cm6/program.ts']
paths['@harness/page'] = [f'{REPO}/tools/cm6/page.ts']
paths['@harness/browser'] = [f'{REPO}/tools/cm6/browser.ts']
json.dump({'name': f'harness-{a.package}', 'private': True}, open(f'{d}/package.json', 'w'))
json.dump({'compilerOptions': {'target': 'es2022', 'module': 'esnext', 'moduleResolution': 'bundler', 'paths': paths, 'skipLibCheck': True, 'noEmit': True, 'types': ['node'], 'typeRoots': [f'{d}/node_modules/@types']},
           'include': [f'{REPO}/docs/parity/*/oracle/cm6/**/*.ts', f'{REPO}/tools/cm6/*.ts']}, open(f'{d}/tsconfig.json', 'w'), indent=1)
# ist: the assertion library cm6's own tests import (^1.1.1 beside @marijn/testtool, which cm6's buildhelper runs them
# with); tools/oracle_patch.py `improve` runs those tests under an improvement's patch (tools/cm6/run_tests.ts)
pkgs = [f'{k}@{v}' for k, v in sorted(third.items())] + ['typescript@5.6.3', '@types/node@22', 'ist@1.1.7', '@bcoe/v8-coverage@1.0.2'] + a.npm
subprocess.run(['npm', 'install', '--silent', '--no-audit', '--no-fund', *pkgs], cwd=d, check=True)
loaded, nm_written = [], set()
for crate in a.patches:
    for line in open(f'{REPO}/docs/parity/{crate}/raw/improvements.jsonl', encoding='utf-8').read().split('\n'):
        if not line.strip(): continue
        row = json.loads(line)
        if row.get('status') != 'adopted': continue
        pf = f"{REPO}/docs/parity/{crate}/oracle/improvements/{row['id']}/patch"
        if not os.path.exists(pf): sys.exit(f"{row['id']}: adopted, and {os.path.relpath(pf, REPO)} does not exist")
        text, keep, sect = open(pf, encoding='utf-8').read(), [], []
        for l in text.split('\n'):
            if l.startswith('--- ') and sect: keep.append(sect); sect = []
            sect.append(l)
        if sect: keep.append(sect)
        out = []
        for sec in keep:
            tgt = next((l[4:].split('\t')[0].strip() for l in sec if l.startswith('+++ ')), None)
            if tgt is None: continue
            if tgt.startswith('oracle/'): continue
            if not (tgt.startswith('cm6/') and '/src/' in tgt or tgt.startswith('node_modules/')) or '..' in tgt.split('/'):
                sys.exit(f"{row['id']}: a section writes {tgt}, outside cm6/<package>/src/ and node_modules/")
            if tgt.startswith('cm6/') and tgt.split('/')[1] not in seen:
                sys.exit(f"{row['id']}: a section writes {tgt}, and {tgt.split('/')[1]} is not in this harness")
            if tgt.startswith('node_modules/'):
                parts = tgt.split('/'); nm_written.add('/'.join(parts[1:3] if parts[1].startswith('@') else parts[1:2]))
            out += sec
        if not out: continue
        r = subprocess.run(['patch', '-p0', '-s', '--no-backup-if-mismatch'], cwd=d, input='\n'.join(out) + '\n', capture_output=True, text=True)
        if r.returncode: sys.exit(f"{row['id']}: the patch does not apply: {r.stdout}{r.stderr}")
        loaded.append(row['id'])
versions = {p: pkgjson(p)['version'] for p in sorted(seen)}
json.dump({'cm6': versions, 'npm': pkgs, 'patches': loaded, 'patched_node_modules': sorted(nm_written)}, open(f'{d}/harness.json', 'w'), indent=1)
print(f'harness ready: {d}\n  cm6 packages: {versions}\n  npm: {pkgs}\n  patches: {loaded or "none (plain cm6)"}\n  run: tsx --tsconfig {d}/tsconfig.json <probe.ts>')
