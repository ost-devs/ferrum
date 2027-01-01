"""The rule of design.md §4.8 "The platform's copy is the window", on cm6 as Ferrum is: in every fixture of `input` that
reads the window beside the selection (`ec.read` and `view.selection` in one record), the platform's text is the
document's of the window, its selection the state's clipped to the window, and no change of the platform's is pending. And of the marked text: in a composition of one cursor whose
record holds the window's text, each step after the first ("<n> compose <text>", "<n> commit <text>") puts its text in the
place of the text of the step before, whole when nothing changed the document between the two, and else of what is left
of it: no step takes a character that the input method did not write. A composition a change ended (the record after it
says `composing` false: a view made not editable, §4.3) has no next step, and a "compose" after which the view is not
composing was refused, and leaves the window's text as it was.
Reads fixtures.jsonl beside this file (or the file given: lines of id and output) where it has the fixture and the
recorded output elsewhere. Prints each record that breaks the rule and the counts; exit status 1 when one does."""
import json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
rows = lambda p: [json.loads(l) for l in open(p, encoding="utf-8") if l.strip()]
out = {r["id"]: r["output"] for r in rows(os.path.join(here, "..", "..", "fixtures", "input.jsonl"))}
out.update({r["id"]: r["output"] for r in rows(sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, "fixtures.jsonl")) if r.get("chunk", "input") == "input"})
seen, bad, steps, refused = 0, 0, 0, 0
def step(old, was, clean, new, t):
    """Whether `t` is `old` with a piece of `was` (all of it when `clean`) taken out and `new` put there."""
    return any(old[a:a + n] in was and t == old[:a] + new + old[a + n:]
               for n in ([len(was)] if clean else range(len(was) + 1)) for a in range(len(old) - n + 1))
for i, o in sorted(out.items()):
    old = was = None; clean = True  # the window's text at the last record, the composed text, no change since its step
    for stage, v in (o["ok"].items() if isinstance(o.get("ok"), dict) else ()):
        c, s = (v.get("context"), v.get("selection")) if isinstance(v, dict) else (None, None)
        if not (isinstance(c, dict) and isinstance(s, dict) and "window" in c and "selection" in c): continue
        (start, end), (anchor, head) = c["window"], s["ranges"][s["main"]][:2]
        want = [max(start, min(end, p)) - start for p in (anchor, head)]
        seen += 1
        if not c.get("synced", True) or c["selection"] != want or c.get("pending"):
            bad += 1
            print(f"{i} {stage}: synced {c.get('synced')}, selection {c['selection']} for {want}, pending {c.get('pending')}")
        if len(s["ranges"]) > 1: break  # a step is copied to the other cursors
        m, text = re.match(r"\d+ (compose|commit) (.*)$", stage), c.get("text", c["textEnds"][0] if c.get("textLength", 11) <= 10 else None)
        on = v["composing"].get("composing") if isinstance(v.get("composing"), dict) else None
        if on is False and not m: was = None
        if on is False and m and m[1] == "compose":
            refused, was = refused + 1, None
            if text != old:
                bad += 1
                print(f"{i} {stage}: refused, and {text!r} from {old!r}")
        elif m and was is not None and None not in (old, text):
            steps += 1
            if not step(old, was, clean, m[2], text):
                bad += 1
                print(f"{i} {stage}: {text!r} from {old!r}, where {was!r} was composed")
        if m: was = m[2] if m[1] == "compose" and on is not False else None
        old, clean = text, bool(m)
print(f"records read: {seen}, steps of a composition: {steps}, steps refused: {refused}; that break the rule: {bad}")
sys.exit(1 if bad else 0)
