#!/usr/bin/env python3
"""The measurement ledger of Ferrum's work (docs/workflow/README.md §5 "State" and §7).

    python3 tools/ledger.py add <kind> key=value ...     append one row to docs/progress/ledger.jsonl
    python3 tools/ledger.py report [<crate>] [--brief]    --brief: tokens per stage and per role, escapes by class, the open
                                                         expectations by checking point (the consultant's skill)
    python3 tools/ledger.py report [<crate>] [--all]     cost per stage and step, escapes, the open expectations in full
                                                         and the settled ones as a count (--all prints them too: they are
                                                         history, read at a review, not at every session start)
    python3 tools/ledger.py usage <transcript.jsonl> [--breakdown | --timeline]   a run's size from its transcript (and the sizes at which it was told of its report line): requests,
                                                         `tokens` (the last request's four usage counts, plus every fall
                                                         of the context between two requests, a compaction: M60) and `consumed`
                                                         (their sum over the requests), each request counted once by its
                                                         id; --breakdown adds what filled the context (M27): the first
                                                         request, the rules loaded by the paths it read, the results by
                                                         tool, its own output (the output tokens of every request but
                                                         the last) against the input added, and the bytes per token of
                                                         the largest results that arrived alone between two requests;
                                                         --timeline prints one line per request instead: its number,
                                                         the context it sent, its own output, and what its tool calls
                                                         touched (a path, or a command's first words; the text of a
                                                         `ledger.py checkpoint` anywhere in a command, and `[git commit]`),
                                                         and a line for each compaction and each message the run
                                                         received, so that a pilot's size is split by part of its card
                                                         from the transcript, never from the worker's own count (M39),
                                                         and where a run checkpointed is read, not guessed (M128)
    python3 tools/ledger.py watch <agent id | transcript.jsonl> --estimate <tokens> (--report <tokens> --stop <tokens> | --resume) [--poll <s>] [--find <s>]
                                                         waits, printing nothing, while a running worker's context (the
                                                         `tokens` of `usage`) grows; at --report (1.5 times the estimate;
                                                         for a resumed worker, after a report line or a usage-limit
                                                         cut alike, --resume sets it at the larger of 1.5 e and the
                                                         worker's size now, compactions counted, plus half the
                                                         estimate, and --stop at the larger of 2 e and its size plus
                                                         the estimate, and prints both: M116) it writes the worker's flag,
                                                         which .claude/hooks/stop_line.py turns into a message after each
                                                         of its tool calls, and the worker ends its run with its account
                                                         (M111); at --stop (half an estimate past --report) it prints one
                                                         line and exits, which wakes the session: the worker did not
                                                         report. Run it with Bash `run_in_background`; stop it with
                                                         TaskStop when the worker returns (the flag is removed then, and
                                                         by the next watcher of the same agent). An agent id is looked
                                                         up as its subagents/agent-<id>.jsonl under Claude Code's
                                                         projects directory (docs/workflow/README.md §8), the most
                                                         recently written when several match (a worker resumed from
                                                         another session writes a second one); when
                                                         nothing matches after --find seconds (300), it prints one line
                                                         and exits 2, which wakes the session (M80)
    python3 tools/ledger.py checkpoint <text>            marks a safe point of the running agent: what it has written and
                                                         where, what comes next. It prints the text and changes nothing;
                                                         .claude/hooks/compact_brief.py reads it in the transcript,
                                                         compacts a large context only at such a point (or a commit, or
                                                         the end of a turn) and keeps every checkpoint word for word in
                                                         the summary (M110)

Kinds and their keys (date defaults to today; numbers are parsed):
  step     crate stage step role model effort tokens redoes [agent] [review] [consumed] [attempts] [note]
                                                                     one finished worker run or orchestrator step;
                                                                     effort: read from the transcript, never typed alone: a
                                                                     role=orchestrator row is refused when it differs from the
                                                                     last request of this session's transcript
                                                                     ($CLAUDE_CODE_SESSION_ID); a worker's is `usage`'s effort;
                                                                     redoes: none, or the step of the run whose output this
                                                                     run redoes (its card's **Redoes:** line; M76);
                                                                     [continues]: the step of the stopped run whose items
                                                                     this run does from its account (its card's
                                                                     **Continues:** line; its redoes is that run's: M81);
                                                                     model: the id of the model the run was served by
                                                                     (claude-opus-5-5, claude-fable-5-2), never an alias, as
                                                                     `usage` prints it from the transcript (several joined by
                                                                     commas); agent: a worker's agent id (or transcript path),
                                                                     required on every role but orchestrator, from whose
                                                                     transcript `add` checks model and effort; an orchestrator
                                                                     row's model is checked against this session's (M132: a
                                                                     definition's alias `opus` names no one model since 2.1.358);
                                                                     tokens=none when not measured (never 0)
                                                                     tokens: the total_tokens of the run's completion notice,
                                                                     which counts the run's final request (input, output and
                                                                     cache: mirrors/claude-code-docs/en/hooks.md, `totalTokens`),
                                                                     not the sum of its requests: the context the run ended
                                                                     with; a resumed run is the sum of its parts, and a run
                                                                     that compacted is `usage`'s `tokens`, which adds what
                                                                     each compaction dropped (M60), said in its note
                                                                     consumed: the sum over the run's requests of the four
                                                                     usage counts in its transcript (docs/workflow/README.md §8),
                                                                     what the run cost; recorded for workers from 2026-11-24 (M23)
                                                                     review: on a consultant run, `method` when it held a review
                                                                     of the method (a stage's plan or pilot review, the interval
                                                                     review, part (a) of a stage's end, as its report says),
                                                                     else `none`; absent on other roles; after each step row,
                                                                     `add` prints METHOD REVIEW DUE when the worker runs since
                                                                     the last such row reach 1,800,000 tokens, and `report
                                                                     --brief` prints the same line (M62's interval review was
                                                                     passed unseen at 1,000,000 and called at 3,180,426: 2026-12-20)
  escape   crate defect class severity made_in found_in cause fix recurs [question] [note]
                                                                     a defect one step made and a later step found
                                                                     (severity: high | low, specification.md §8 item 3);
                                                                     cause: where it was produced, traced (a path:line,
                                                                     a commit, a run), or `untraced`, never a supposed
                                                                     one; fix: `cause` (removed where it is produced),
                                                                     `guard` (stopped where it shows), `both` or `open`;
                                                                     recurs: `none`, or the earlier escape it repeats,
                                                                     from the escapes of its crate and class the command
                                                                     prints when it refuses; `guard`, `open` or
                                                                     `untraced` need question=<Q or M id>: the cause is
                                                                     still to remove (M63)
  expect   id change expects check_at measure                        a method change and the measurement that confirms it:
                                                                     one measurement, so that its outcome says which premise
                                                                     held; measure: the command whose output decides it, or
                                                                     `reading: <what is read, where>`, written when the change
                                                                     is, so that whoever reaches check_at can run it (of the
                                                                     61 settled at ferrum-state's conformance review, 2 had
                                                                     lapsed unmeasured and 6 more were settled on the absence
                                                                     of an escape, not on a run; 55 held several clauses, so one
                                                                     estimate clause refuted the rest; review 2026-12-09)
  result   id outcome [note] [next]                                  the outcome of an expectation (confirmed | refuted | revised),
                                                                     or `partial`: what one of several checking points measured,
                                                                     the expectation staying open for the others, which needs
                                                                     next=<the point that settles the rest>: the reports list it
                                                                     under that point, since under its first one, already past,
                                                                     21 open ones stood unread at ferrum-view's S6 (a)
"""
import collections, datetime, json, os, re, sys

PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "docs", "progress", "ledger.jsonl")
KEYS = {"step": ["crate", "stage", "step", "role", "model", "effort", "tokens"],
        "escape": ["crate", "defect", "class", "severity", "made_in", "found_in", "cause", "fix", "recurs"],
        "expect": ["id", "change", "expects", "check_at", "measure"],
        "result": ["id", "outcome"]}


def load():
    if not os.path.exists(PATH): return []
    with open(PATH, encoding="utf-8") as f:
        return [json.loads(l) for l in f if l.strip()]


def add(kind, pairs):
    if kind not in KEYS: sys.exit(f"unknown kind {kind}; one of {', '.join(KEYS)}")
    row = {"kind": kind, "date": datetime.date.today().isoformat()}
    for p in pairs:
        k, _, v = p.partition("=")
        # a step id is a name even when it is all digits: card_check and redoes= look it up as text (2026-12-16)
        row[k] = v if k in ("step", "redoes", "continues") else int(v) if v.isdigit() else None if (k, v) == ("tokens", "none") else v
    for k in ("tokens", "consumed", "attempts"):
        # the report sums these: a word other than tokens=none stored as text broke `report --brief` (2026-12-16)
        if isinstance(row.get(k), str): sys.exit(f"{k}={row[k]}: a number" + (", or none when not measured" if k == "tokens" else ""))
    missing = [k for k in KEYS[kind] if k not in row]
    if kind == "escape" and "recurs" in missing:
        # M63: a defect is checked against the earlier ones of its kind before it is fixed again
        same = [r for r in load() if r["kind"] == "escape" and r.get("crate") == row.get("crate") and r.get("class") == row.get("class")]
        print(f"earlier escapes of {row.get('crate')}, class {row.get('class')!r} ({len(same)}; give recurs=none or the one this repeats):")
        for r in same[-15:]: print(f"  {r['date']}  {r['defect']}  [made in: {r.get('made_in', '')}]")
    if missing: sys.exit(f"{kind} needs {', '.join(missing)}")
    if kind == "escape":
        if row["fix"] not in ("cause", "guard", "both", "open"): sys.exit(f"fix must be cause, guard, both or open, not {row['fix']}")
        if (row["fix"] in ("guard", "open") or row["cause"] == "untraced") and not re.fullmatch(r"[QM]\d+", str(row.get("question", ""))):
            sys.exit("an escape whose cause is untraced or not removed needs question=<Q or M id>: the question that removes it (M63)")
    if kind == "result" and row["outcome"] not in ("confirmed", "refuted", "revised", "partial"):
        sys.exit(f"outcome must be confirmed, refuted, revised or partial, not {row['outcome']}")
    if kind == "result" and row["outcome"] == "partial" and not str(row.get("next", "")).strip():
        sys.exit("a partial result needs next=<the checking point that settles the rest>: its first point is past, and nobody reads the list under it")
    if kind == "expect" and any(r["kind"] == "expect" and r["id"] == row["id"] for r in load()):
        sys.exit(f"expectation {row['id']} exists; the next id is one above the highest in the ledger")
    if kind == "step" and row["role"] == "orchestrator":
        # M103: an orchestrator row said high for a run at medium (2026-12-17); the session's own transcript says which
        seen = session_effort()
        if seen and seen != row["effort"]: sys.exit(f"effort={row['effort']}: this session's requests are at {seen}")
    if kind == "step" and not str(row["model"]).startswith("claude-"):
        sys.exit(f"model must be a model id (claude-...), not an alias: {row['model']}")
    if kind == "step":
        # M132: a worker's model was written from its definition's alias (`opus`), which stopped naming one model when
        # Opus 5.6 came (Claude Code 2.1.358); the model that served the run is in its transcript, as its tokens are
        if row["role"] == "orchestrator":
            served = session_models()
        else:
            if "agent" not in row: sys.exit("step needs agent=<the run's agent id, or its transcript path>: its model is read from its transcript (M132)")
            import glob
            t = str(row["agent"])
            path = newest(glob.glob(t if t.endswith(".jsonl") else os.path.expanduser(f"~/.claude/projects/*/*/subagents/agent-{t}.jsonl")), quiet=True)  # refs:ignore: Claude Code's location, outside the repository
            served = models(path) if path else None
            if path is None: print(f"agent {t}: no transcript here; model and effort taken as given")
            if path:
                e = sorted(set(efforts(path)))
                if e and row["effort"] not in e: sys.exit(f"effort={row['effort']}: the run's requests are at {','.join(e)}")
        if served and str(row["model"]) != ",".join(served):
            sys.exit(f"model={row['model']}: the run was served by {','.join(served)} (its transcript; several are written joined by commas)")
    if kind == "step":
        # M76: a run that redoes an earlier run's output names it, so that tools/card_check.py counts the rounds of one
        # output and holds the third to the stop-loss of docs/workflow/README.md §5
        if "redoes" not in row: sys.exit("step needs redoes=none, or redoes=<the step of the run whose output this run redoes> (its card's **Redoes:** line)")
        if row["redoes"] != "none" and not any(r["kind"] == "step" and r.get("crate") == row["crate"] and r["step"] == row["redoes"] for r in load()):
            sys.exit(f"redoes={row['redoes']!r} is no step of {row['crate']} in the ledger")
        if "continues" in row:  # M81: a run written from a stopped run's account is in that run's round
            prev = [r for r in load() if r["kind"] == "step" and r.get("crate") == row["crate"] and r["step"] == row["continues"]]
            if not prev: sys.exit(f"continues={row['continues']!r} is no step of {row['crate']} in the ledger")
            if prev[-1].get("redoes") and prev[-1]["redoes"] != row["redoes"]:
                sys.exit(f"continues={row['continues']!r}, whose redoes is {prev[-1]['redoes']!r}: a run that does the items a stopped run left gives the same redoes")
    if kind == "step":
        # the row of S5 call 3 stood twice, byte for byte, and its tokens were counted twice until 683d9cdf (2026-12-30);
        # a run is one row, a resumed one included (docs/workflow/README.md §5), and an orchestrator step has no agent id
        for r in load():
            if r["kind"] != "step": continue
            if row.get("agent") and r.get("agent") == row["agent"]: sys.exit(f"agent {row['agent']} has its step row ({r['step']!r}, {r['date']}): a run is one row; correct that row in docs/progress/ledger.jsonl if it changed")
            if all(r.get(k) == row.get(k) for k in ("crate", "step", "role", "agent", "note")): sys.exit(f"the row {row['step']!r} is in the ledger already, with this note")
    if kind == "step" and "review" in row and row["review"] not in ("method", "none"):
        sys.exit("review is method or none")
    if kind == "step" and row.get("review") == "method" and row["role"] != "consultant":
        sys.exit("review=method is for a consultant run that held a review of the method")
    if kind == "step" and row["role"] == "consultant" and "review" not in row:
        # the plan call of 2026-12-25 was recorded without review=method, and the count of worker runs since the last
        # review ran from the review before it (ledger escape of that date, class orchestrator): the field is asked of
        # every consultant row, and the consultant's report says which (.claude/agents/consultant.md)
        sys.exit("a consultant step needs review=method (the call held a review of the method: a stage's plan or pilot "
                 "review, an interval review, part (a) of a stage's end, as its report says) or review=none")
    with open(PATH, "a", encoding="utf-8") as f:
        f.write(json.dumps(row, ensure_ascii=False) + "\n")
    if kind == "step": review_due()


REVIEW_EVERY = 1_800_000  # docs/workflow/README.md §7 item 2 (M62); 1,000,000 before runs on Opus 5.6


def review_due():
    """Print one line when the worker runs since the last review of the method (the last step row with review=method)
    reach REVIEW_EVERY tokens: the orchestrator calls the consultant, kind `method`, at that step boundary. Workers are
    every role but the consultant's and the orchestrator's; a run with tokens=none counts 0."""
    rows = load()
    last = max((i for i, r in enumerate(rows) if r["kind"] == "step" and r.get("review") == "method"), default=-1)
    since = sum(r["tokens"] or 0 for r in rows[last + 1:] if r["kind"] == "step" and r["role"] not in ("consultant", "orchestrator"))
    if since >= REVIEW_EVERY:
        at = f"{rows[last]['crate']} {rows[last]['step']!r}, {rows[last]['date']}" if last >= 0 else "none recorded"
        print(f"METHOD REVIEW DUE: {since:,} tokens of worker runs since the last review of the method ({at}): call the consultant, kind method, before the next step, and record its row with review=method (docs/workflow/README.md §7 item 2, M62)")


def brief(crate=None):
    """What a consultant call needs at its start (the consultant-context skill): totals per stage, runs by role, escapes
    by class, and each open expectation as one line with its checking point; `report` gives the rest when a review
    needs it. The full report passed 30,000 characters and reached the consultant as a 2 KB preview (2026-12-09)."""
    data = [r for r in load() if not crate or r.get("crate") in (crate, None)]
    steps = [r for r in data if r["kind"] == "step"]
    tot = collections.OrderedDict()
    for r in steps:
        t = tot.setdefault((r["crate"], r["stage"]), [0, 0]); t[0] += r["tokens"] or 0; t[1] += 1
    print("## Tokens per stage (report: per step)")
    for (c, st), (tok, n) in tot.items(): print(f"{c:14} {st:15} {tok:>12,} in {n} runs")
    by = collections.Counter(); nb = collections.Counter()
    for r in steps: by[(r["crate"], r["role"])] += r["tokens"] or 0; nb[(r["crate"], r["role"])] += 1
    print("\n## Tokens by crate and role")
    for (c, role), tok in by.most_common(): print(f"{c:14} {role:16} {tok:>12,} in {nb[(c, role)]} runs")
    esc = [r for r in data if r["kind"] == "escape"]
    if esc:
        print("\n## Escapes by crate, class and severity (report: each with where it was made and found)")
        counts = collections.Counter((r["crate"], r["class"], r["severity"]) for r in esc).most_common()
        for (c, k, s), n in counts:
            if n > 1 or s != "low": print(f"{c:14} {n:4} {s:5} {k}")
        single = [k for (c, k, s), n in counts if n == 1 and s == "low"]  # M67: E146's replacement, the first request
        if single: print(f"{len(single)} classes with a single low escape each (report: each)")
    done = {r["id"]: r for r in data if r["kind"] == "result"}
    # by checking point, so that a point the work has passed shows every expectation it left unread: in id order, fifteen
    # of ferrum-view's "end of S4" stood apart among 120 lines, and most were unsettled in the middle of S5
    print("\n## Open expectations by checking point (* a partial result; report: the change and what it expects)")
    at = collections.defaultdict(list)
    for r in load():
        if r["kind"] != "expect": continue
        res = done.get(r["id"])
        if res and res["outcome"] != "partial": continue
        at[(res or {}).get("next") or r["check_at"]].append(r["id"] + ("*" if res else ""))
    for point in sorted(at): print(f"- {point}: {', '.join(at[point])}")
    print()
    review_due()
    version_due()


def version_due():
    """Claude Code installed past the newest version docs/workflow/README.md §8 was verified at: the facts the method
    rests on (hooks, compaction, resumes) may have changed under it. The stage-start comparison of §8 missed a change of
    2.1.339 to 2.1.358 in the middle of ferrum-view's S4 (a profile switch, 2026-12-29), seen only in transcripts."""
    import subprocess
    try: out = subprocess.run(["claude", "--version"], capture_output=True, text=True, timeout=10).stdout
    except (OSError, subprocess.SubprocessError): return
    have = re.search(r"(\d+)\.(\d+)\.(\d+)", out or "")
    sec = open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "docs", "workflow", "README.md"), encoding="utf-8").read().split("## 8.", 1)[-1]
    seen = [tuple(map(int, m)) for m in re.findall(r"(?:Verified|Read again|Read|Tried) (?:against|at) Claude Code (\d+)\.(\d+)\.(\d+)", sec)]
    if not have or not seen: return
    have = tuple(map(int, have.groups()))
    if have > max(seen):
        print(f"CLAUDE CODE {'.'.join(map(str, have))} is past {'.'.join(map(str, max(seen)))}, the newest version docs/workflow/README.md §8 was verified at: "
              "before the next step, re-verify §8 against the mirror's changelog and the tried facts the hooks rest on, and record the version there (§8 first paragraph)")


def report(crate=None, settled=False):
    data = [r for r in load() if not crate or r.get("crate") in (crate, None)]
    steps = [r for r in data if r["kind"] == "step"]
    per = collections.OrderedDict()
    for r in steps:
        k = (r["crate"], r["stage"], r["step"]); t = per.setdefault(k, [0, 0, 0]); t[1] += 1
        if r["tokens"] is None: t[2] += 1
        else: t[0] += r["tokens"]
    print("## Tokens per step")
    stage_total, unmeasured = collections.Counter(), collections.Counter()
    for (c, st, s), (tok, n, u) in per.items():
        stage_total[(c, st)] += tok; unmeasured[(c, st)] += u
        print(f"{c:14} {st:15} {s:28} {tok:>10,} in {n} run(s)" + (f", {u} not measured" if u else ""))
    for (c, st), tok in stage_total.items():
        u = unmeasured[(c, st)]
        print(f"{c:14} {st:15} {'TOTAL':28} {tok:>10,}" + (f" (plus {u} run(s) not measured)" if u else ""))
    by = collections.OrderedDict()
    for r in steps:
        t = by.setdefault((r["role"], r["model"], r["effort"]), [0, 0, 0]); t[1] += 1
        if r["tokens"] is None: t[2] += 1
        else: t[0] += r["tokens"]
    print("\n## Runs by role, model and effort")
    for (role, model, eff), (tok, n, u) in by.items():
        print(f"{role:16} {model:18} {eff:7} {tok:>10,} in {n} run(s)" + (f", {u} not measured" if u else ""))
    esc = [r for r in data if r["kind"] == "escape"]
    if esc:
        print("\n## Escapes: defects by the step that made them, the step that found them, severity")
        cnt = collections.Counter((r["crate"], r["made_in"], r["found_in"], r["severity"]) for r in esc)
        for (c, m, f, sev), n in sorted(cnt.items()): print(f"{c:14} made in {m:16} found in {f:16} {sev:5} {n}")
        cls = collections.Counter((r["class"], r["severity"]) for r in esc)
        print("by class:", ", ".join(f"{k} ({s}) {n}" for (k, s), n in cls.most_common()))
    done = {r["id"]: r for r in data if r["kind"] == "result"}
    exp = [r for r in load() if r["kind"] == "expect"]
    if exp:
        print("\n## Method changes and what should confirm them")
        closed = collections.Counter()
        for r in exp:
            res = done.get(r["id"])
            if res and res["outcome"] != "partial":
                closed[res["outcome"]] += 1
                if not settled: continue
                state = f"{res['outcome']} ({res['date']})"
            else: state = f"OPEN, check at {(res or {}).get('next') or r['check_at']}" + (f" (partial result {res['date']})" if res else "")
            print(f"- {r['id']}: {r['change']} | expects: {r['expects']}" + (f" | measure: {r['measure']}" if r.get("measure") else "") + f" | {state}")
        if closed and not settled:
            print(f"settled, not printed (report --all): {sum(closed.values())} ("
                  + ", ".join(f"{k} {n}" for k, n in closed.most_common()) + f"); the highest id is E{max(int(r['id'][1:]) for r in exp)}")


def breakdown(path):
    """What filled a run's context, from its transcript (docs/decisions/method.md, M27)."""
    reqs, order, between = {}, [], []   # between[k]: what arrived after request k-1 and before request k
    pending, names, rules = {"results": [], "attach": 0}, {}, {}
    by_tool, seen_results = collections.Counter(), set()
    for line in open(path, encoding="utf-8"):
        try: j = json.loads(line)
        except ValueError: continue
        if j.get("type") == "attachment":
            a = j.get("attachment") or {}
            if a.get("type") == "nested_memory":
                body = a.get("content"); body = body if isinstance(body, str) else (body or {}).get("content") or json.dumps(body)
                rules[os.path.relpath(a.get("path", ""), os.path.dirname(os.path.dirname(os.path.dirname(PATH))))] = len(body.encode())
            if order: pending["attach"] += 1
            continue
        m = j.get("message")
        if not isinstance(m, dict): continue
        for b_ in m.get("content") if isinstance(m.get("content"), list) else []:
            if b_.get("type") == "tool_use": names[b_["id"]] = b_["name"]
            if b_.get("type") == "tool_result":
                # a transcript can log one result twice (seen on 3 or 4 results of a run, M29): count it once
                if b_.get("tool_use_id") in seen_results: continue
                seen_results.add(b_.get("tool_use_id"))
                t = b_.get("content"); n = len(t) if isinstance(t, str) else sum(len(x.get("text", "")) for x in t or [] if isinstance(x, dict))
                tool = names.get(b_.get("tool_use_id"), "?"); by_tool[tool] += n
                pending["results"].append((tool, n))
        u = m.get("usage")
        if u and m.get("id") not in reqs:
            reqs[m["id"]] = u; order.append(m["id"]); between.append(pending); pending = {"results": [], "attach": 0}
    if not order: return {}
    ctx = lambda u: sum(u.get(k) or 0 for k in ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"))
    first, last = ctx(reqs[order[0]]), ctx(reqs[order[-1]])
    own = sum(reqs[i].get("output_tokens") or 0 for i in order[:-1])
    alone = []
    for k in range(1, len(order)):
        b_ = between[k]
        if len(b_["results"]) == 1 and not b_["attach"]:
            grow = ctx(reqs[order[k]]) - ctx(reqs[order[k - 1]]) - (reqs[order[k - 1]].get("output_tokens") or 0)
            if grow > 0: alone.append((b_["results"][0][1], grow))
    alone.sort(reverse=True)
    top = alone[:7]
    ratio = sorted(c / g for c, g in top)
    return {"first_request": first, "last_request": last, "own_output": own, "input_added": last - first - own,
            "own_per_input": round(own / max(1, last - first - own), 2),
            "rules_loaded_bytes": rules, "results_chars_by_tool": dict(by_tool),
            "chars_per_token_largest_alone": [round(x, 2) for x in ratio],
            "largest_alone": [{"chars": c, "tokens": g} for c, g in top]}


def sizes(path):
    """(requests, tokens, consumed) of a transcript, each request counted once by its id. `tokens` is the last request
    with usage counts (a request refused by a usage limit is recorded with all four at 0 and is not the run's size),
    plus every fall of the context sent from one request to the next: a compaction drops what the run had read, and the
    figure stays what the run read in, never falling (M60). No other fall was seen in 213 transcripts (2026-12-09)."""
    seen, total, last, prev, fallen = set(), 0, None, None, 0
    for line in open(path, encoding="utf-8"):
        try: m = json.loads(line).get("message")
        except ValueError: continue
        u = m.get("usage") if isinstance(m, dict) else None
        if not u or m.get("id") in seen: continue
        seen.add(m.get("id"))
        n = sum(u.get(k) or 0 for k in ("input_tokens", "output_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"))
        ctx = n - (u.get("output_tokens") or 0)
        total += n
        if n:
            if prev is not None and ctx < prev: fallen += prev - ctx
            last, prev = n, ctx
    return len(seen), (last + fallen if last is not None else None), total


def compact_patterns():
    """The patterns `.claude/hooks/compact_brief.py` reads a safe point by: one home for what a checkpoint call is."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("compact_brief", os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".claude", "hooks", "compact_brief.py"))
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod.CHECKPOINT, re.compile(r"\bgit\s+commit\b")


def timeline(path):
    """One line per request: number, context sent, own output, what its tool calls touched (M39). A call that runs
    `ledger.py checkpoint` anywhere in its command shows the checkpoint's text, and one that runs `git commit` says so,
    because a command's first words hide a checkpoint chained after a heredoc; a compaction and a message the run
    received (a resume) are lines of their own (M128: two runs read as writing no checkpoint had written them)."""
    checkpoint, commit = compact_patterns()
    seen, rows, events = {}, [], {}
    for line in open(path, encoding="utf-8"):
        try: o = json.loads(line)
        except ValueError: continue
        if o.get("type") == "system" and o.get("subtype") == "compact_boundary":
            events.setdefault(len(rows), []).append(f"compacted (preTokens {(o.get('compactMetadata') or {}).get('preTokens')})")
            continue
        m = o.get("message")
        if o.get("type") == "user" and isinstance(m, dict) and isinstance(m.get("content"), str) and rows:
            t = " ".join(m["content"].split())
            if not t.startswith("<system-reminder>"):
                events.setdefault(len(rows), []).append("message: " + t[:100])
            continue
        if not isinstance(m, dict) or m.get("role") != "assistant": continue
        k = m.get("id")
        if k not in seen:
            u = m.get("usage") or {}
            ctx = sum(u.get(x) or 0 for x in ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"))
            seen[k] = len(rows); rows.append([ctx, u.get("output_tokens") or 0, []])
        for b_ in m.get("content") if isinstance(m.get("content"), list) else []:
            if b_.get("type") != "tool_use": continue
            i = b_.get("input") or {}
            cmd = str(i.get("command") or "")
            c = checkpoint.search(cmd)
            if c: what = "CHECKPOINT " + " ".join(c.group(1).split())[:100]
            else:
                what = i.get("file_path") or " ".join(str(i.get("command") or i.get("pattern") or "").split())
                what = re.sub(r"^cd \S+ && ", "", what)[:100]
            if commit.search(cmd): what += " [git commit]"
            if (b_["name"], what) not in [tuple(x) for x in rows[seen[k]][2]]: rows[seen[k]][2].append((b_["name"], what))
    prev = 0
    for n, (ctx, out, calls) in enumerate(rows, 1):
        if ctx:
            print(f"{n:4} {ctx:8,} +{ctx - prev:7,} out {out:6,}  " + " | ".join(f"{t}: {w}" for t, w in calls))
            prev = ctx
        for e in events.get(n, []): print(f"     ---- {e}")


def efforts(path):
    """The effort of each request of a transcript, in order: Claude Code writes it as "effort" in the request records
    (read 2026-12-18 in an orchestrator transcript that went from high to medium within one session, M103)."""
    out = []
    with open(path, encoding="utf-8", errors="replace") as f:
        for line in f:
            m = re.search(r'"effort":"([a-z]+)"', line)
            if m: out.append(m.group(1))
    return out


def models(path):
    """The models that served a transcript's requests, sorted: the "model" of each assistant record, less Claude Code's
    `<synthetic>` messages (read 2026-12-30: every assistant record of a run carries the id of the model that served it,
    M132)."""
    out = set()
    with open(path, encoding="utf-8", errors="replace") as f:
        for line in f:
            if '"type":"assistant"' not in line.replace(" ", ""): continue
            try: m = (json.loads(line).get("message") or {}).get("model")
            except ValueError: continue
            if m and m.startswith("claude-"): out.add(m)
    return sorted(out)


def session_models():
    """The models that served this session's requests, or None when its transcript is not found (another machine)."""
    import glob
    sid = os.environ.get("CLAUDE_CODE_SESSION_ID")
    if not sid: return None
    files = glob.glob(os.path.expanduser(f"~/.claude/projects/*/{sid}.jsonl"))  # refs:ignore: Claude Code's location, outside the repository
    return models(files[0]) if files else None


def session_effort():
    """The effort of this session's last request, or None when its transcript is not found (another machine)."""
    import glob
    sid = os.environ.get("CLAUDE_CODE_SESSION_ID")
    if not sid: return None
    files = glob.glob(os.path.expanduser(f"~/.claude/projects/*/{sid}.jsonl"))  # refs:ignore: Claude Code's location, outside the repository
    e = efforts(files[0]) if files else []
    return e[-1] if e else None


def report_lines(path):
    """The sizes at which stop_line.py told the run it had reached its report line, each once: the watcher writes the
    message and prints nothing, so a session that saw no report took the line for one that had not fired (the step row of
    `Input lengths`, 2026-12-31; its transcript holds the message from 281,149 tokens on)."""
    out = []
    for line in open(path, encoding="utf-8"):
        if "reached its report line (" not in line: continue
        try: a = json.loads(line).get("attachment")
        except ValueError: continue
        if not isinstance(a, dict) or a.get("type") != "hook_additional_context": continue
        for n in re.findall(r"reached its report line \(([\d,]+) tokens", " ".join(map(str, a.get("content") or []))):
            n = int(n.replace(",", ""))
            if n not in out: out.append(n)
    return out


def usage(path):
    if "--timeline" in sys.argv: return timeline(path)
    n, last, total = sizes(path)
    e = efforts(path)
    out = {"requests": n, "tokens": last, "consumed": total, "effort": e[-1] if len(set(e)) == 1 else (sorted(set(e)) or None),
           "model": ",".join(models(path)) or None}
    if lines := report_lines(path): out["report_lines"] = lines
    if "--breakdown" in sys.argv: out["breakdown"] = breakdown(path)
    print(json.dumps(out, indent=1 if "--breakdown" in sys.argv else None))


# What a worker is told at its report line (M111): .claude/hooks/stop_line.py adds it to the worker's context after
# each of its tool calls once the watcher has written it. The worker ends its run with its account, and the
# orchestrator resumes it with SendMessage (its context kept), gives the rest to a fresh run, or stops it as looping
# (docs/workflow/README.md §5 "Stop-loss").
REPORT_LINE = """Your run has reached its report line ({last:,} tokens; your card's estimate was {estimate}). This is not an error, and the work you have done is kept. You will most likely be resumed afterwards with your whole context, so stop cleanly, not hurriedly.
- Write down what you hold that is not written yet: the rows, edit or finding you were in the middle of, from what you have read. Start no new item and read nothing new.
- If every item of your card is written and only its checks and its commit remain, run those checks and commit as your card says.
- Run `python3 tools/ledger.py checkpoint '<what is written and where; what is left>'`.
Then end your run with your report, and begin it with your account:
1. each item of your card, by its number or name: done (its files; committed or not), started (what is written, what is missing), or not started;
2. the checks you ran last and their result;
3. since your start or your last report: what you wrote that you had not written before, and each check or probe you ran more than once on the same input, with its result;
4. where your tokens went beyond what your card priced, and what in your card was missing, unclear or wrong for this work (a file or tool it did not name, an item whose scope it did not bound, an instruction you had to interpret), each with the item it concerns;
5. what in your output you are least sure of: a line number, quote, output or count you wrote from memory or from a summary rather than from a fresh read;
6. what each item left needs to read or run.
Above {stop:,} tokens your run is stopped without a report.
If you are resumed, both lines move on with your run: you are told again when you reach the next one, and until then this message no longer applies, so you finish what the resume asks without stopping for your size (a resumed run of `ferrum-view`'s S4 stopped short of its next line, believing it had reached a ceiling)."""


def checkpoint(text):
    """A safe point of the running agent (M110): the text is read back from the transcript by compact_brief.py."""
    if not text.strip(): sys.exit("checkpoint needs a text: what is written and where; what comes next")
    print(f"checkpoint: {text.strip()}")


def newest(found, quiet=False):
    """The transcript a worker writes now, of those that match its id. A worker resumed from another session (a new
    profile after a usage limit) writes a second transcript, under that session's directory, which repeats its history
    before the resume, so its sizes are the run's: the most recently written one is the run's (2026-12-29, the four
    resumed drawn runs of ferrum-view's second sample, each watched by hand with a path)."""
    if not found: return None
    pick = max(found, key=os.path.getmtime)
    if len(found) > 1 and not quiet: print(f"{len(found)} transcripts match; reading the most recently written: {pick}", flush=True)
    return pick


def watch(target, args):
    """Wait for a worker's context to reach its lines (M111). --report <tokens>: write the worker's flag file, which
    .claude/hooks/stop_line.py turns into a message in its context, and keep watching, printing nothing: the worker's
    own report brings its account and wakes the session. --stop <tokens>: print one line and exit, which wakes the
    session to stop a worker that did not report. The flag file is removed when the watcher exits, and a stale one of
    the same agent when a watcher starts (a resumed worker). A watcher that starts takes over: an earlier one of the
    same agent ends at its next poll, or its old lines would flag the resumed worker again (Input fix stopped twice
    before its line that way, 2026-12-30)."""
    import glob, signal, time
    for s in (signal.SIGTERM, signal.SIGHUP): signal.signal(s, lambda *_: sys.exit(0))  # TaskStop: still remove the flag
    resume = "--resume" in args
    if "--estimate" not in args or resume == ("--report" in args or "--stop" in args) or (not resume and ("--report" not in args or "--stop" not in args)):
        sys.exit("watch needs --estimate <e> and either --report <1.5 e> --stop <2 e> at a spawn, or --resume after any "
                 "resume (a report line or a usage-limit cut), which sets the lines at the larger of 1.5 e and the "
                 "worker's size (compactions counted) plus 0.5 e, and of 2 e and its size plus e (M111, M116; "
                 "docs/workflow/README.md §5 \"Stop-loss\")")
    estimate = args[args.index("--estimate") + 1]
    if resume:
        # M116: a resumed worker's lines start from the watcher's own size of it, which counts what a compaction
        # dropped; the context --timeline shows is smaller for a run that compacted, and lines from it flag at once
        found = newest(glob.glob(target if target.endswith(".jsonl") else os.path.expanduser(f"~/.claude/projects/*/*/subagents/agent-{target}.jsonl")))  # refs:ignore: Claude Code's location, outside the repository
        if not found: sys.exit(f"--resume: no transcript matches {target}: give the path of the resumed worker's")
        size = sizes(found)[1]
        if size is None or not estimate.isdigit(): sys.exit("--resume needs a transcript with a request and a numeric --estimate")
        # a resume after a usage-limit cut is no report line: the run keeps its spawn's lines (1.5 e, 2 e) while its
        # size is below them; after a report line, its size plus 0.5 e and plus e (the method review of 2026-12-30:
        # sessions had given --resume to runs cut at 69,000 to 89,000 of 180,000 and moved their lines below 1.5 e)
        e = int(estimate)
        report, stop = max(size + e // 2, e * 3 // 2), max(size + e, 2 * e)
        print(f"resumed at {size:,}: --report {report:,} --stop {stop:,}", flush=True)
    else:
        stop = int(args[args.index("--stop") + 1])
        report = int(args[args.index("--report") + 1])
    poll = float(args[args.index("--poll") + 1]) if "--poll" in args else 20
    # M80: a watcher whose pattern matches no transcript after --find seconds watches nothing (a mistyped agent id):
    # it exits non-zero, which wakes the session; a worker's transcript exists from its first request, seconds after
    # its spawn
    find = float(args[args.index("--find") + 1]) if "--find" in args else 300
    started = time.monotonic()
    pattern = target if target.endswith(".jsonl") else os.path.expanduser(f"~/.claude/projects/*/*/subagents/agent-{target}.jsonl")  # refs:ignore: Claude Code's location, outside the repository
    agent = re.sub(r"^agent-|\.jsonl$", "", os.path.basename(target))
    flag = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".scratch", "stop-line", agent)
    if os.path.exists(flag): os.remove(flag)  # a resumed worker: its last line's message is spent
    owner = os.path.join(os.path.dirname(flag), "watchers", agent)  # the pid of the agent's latest watcher
    os.makedirs(os.path.dirname(owner), exist_ok=True)
    with open(owner, "w") as f: f.write(str(os.getpid()))
    def mine():
        try: return open(owner).read() == str(os.getpid())
        except FileNotFoundError: return False
    first, many = True, resume
    try:
        while True:
            if not mine(): return print("another watcher of this worker took over: this one ends")
            found = glob.glob(pattern)
            if len(found) > 1: found, many = [newest(found, quiet=many)], True
            if not found and time.monotonic() - started > find:
                print(f"NO TRANSCRIPT after {find:.0f} s: nothing matches {pattern}; the agent id is not one a spawn returned, or the worker never started: restart the watcher with the id the spawn gave")
                sys.exit(2)
            if found:
                n, last, total = sizes(found[0])
                if first and last is not None and last >= report:
                    # a resumed worker's size is this figure (compactions included), not the context its timeline
                    # shows: lines under it flag the worker at once (2026-12-24, the view matcher)
                    sys.exit(f"--report {report:,} is at or below the worker's size {last:,} (ledger.py usage <transcript>, "
                             f"its tokens, which count what a compaction dropped): a resumed worker is watched with --resume --estimate <e>")
                first = False
                if (last or 0) >= report and not os.path.exists(flag):
                    os.makedirs(os.path.dirname(flag), exist_ok=True)
                    with open(flag, "w", encoding="utf-8") as f:
                        f.write(REPORT_LINE.format(last=last, estimate=f"{int(estimate):,}" if estimate.isdigit() else estimate, stop=stop))
                if (last or 0) >= stop:
                    print(f"STOP LINE reached: {last:,} tokens of {stop:,} (estimate {estimate}) after {n} requests ({total:,} consumed), and the worker did not report at its line: stop it (TaskStop), read its requests since the line (ledger.py usage {found[0]} --timeline) and raise a method question (docs/workflow/README.md §5 \"Stop-loss\")")
                    return
            time.sleep(poll)
    finally:
        if mine():
            os.remove(owner)
            if os.path.exists(flag): os.remove(flag)


if __name__ == "__main__":
    if sys.argv[1:2] in (['-h'], ['--help']):  # the docstring is the usage (tools/README.md)
        print(__doc__)
        sys.exit(0)
    a = sys.argv[1:]
    if a[:1] == ["add"] and len(a) >= 2: add(a[1], a[2:])
    elif a[:1] == ["report"]:
        rest = [x for x in a[1:] if x not in ("--all", "--brief")]
        if "--brief" in a: brief(rest[0] if rest else None)
        else: report(rest[0] if rest else None, "--all" in a)
    elif a[:1] == ["usage"] and len(a) in (2, 3): usage(a[1])
    elif a[:1] == ["watch"] and len(a) >= 3: watch(a[1], a[2:])
    elif a[:1] == ["checkpoint"] and len(a) >= 2: checkpoint(" ".join(a[1:]))
    else: print(__doc__)
