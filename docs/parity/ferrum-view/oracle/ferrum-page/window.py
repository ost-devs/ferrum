"""The rule of design.md §4.8 "The platform's copy is the window", on cm6 as Ferrum is: in every fixture of `input` that
reads the window beside the selection (`ec.read` and `view.selection` in one record), the platform's text is the
document's of the window, its selection the state's clipped to the window, and no change of the platform's is pending.
Reads fixtures.jsonl beside this file (or the file given: lines of id and output) where it has the fixture and the
recorded output elsewhere. Prints each record that breaks the rule and the counts; exit status 1 when one does."""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
rows = lambda p: [json.loads(l) for l in open(p, encoding="utf-8") if l.strip()]
out = {r["id"]: r["output"] for r in rows(os.path.join(here, "..", "..", "fixtures", "input.jsonl"))}
out.update({r["id"]: r["output"] for r in rows(sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, "fixtures.jsonl")) if r.get("chunk", "input") == "input"})
seen, bad = 0, 0
for i, o in sorted(out.items()):
    for stage, v in (o["ok"].items() if isinstance(o.get("ok"), dict) else ()):
        c, s = (v.get("context"), v.get("selection")) if isinstance(v, dict) else (None, None)
        if not (isinstance(c, dict) and isinstance(s, dict) and "window" in c and "selection" in c): continue
        (start, end), (anchor, head) = c["window"], s["ranges"][s["main"]][:2]
        want = [max(start, min(end, p)) - start for p in (anchor, head)]
        seen += 1
        if not c.get("synced", True) or c["selection"] != want or c.get("pending"):
            bad += 1
            print(f"{i} {stage}: synced {c.get('synced')}, selection {c['selection']} for {want}, pending {c.get('pending')}")
print(f"records read: {seen}; that break the rule: {bad}")
sys.exit(1 if bad else 0)
