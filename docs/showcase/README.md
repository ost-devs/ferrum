# The showcase

A public page that shows what Ferrum gives a person editing text and an application embedding it, compared with cm6, in practical terms. Its purpose is the maintainer's (`dev/maintainer/instructions/2026-12-16-vitrine-de-desempenho.md`). How it is built is decided in `docs/decisions/method.md`, "2026-12-16 · The showcase: a public page apart from the stages". Its plan is written at the consultant's call `plan showcase`, in a `plan.md` beside this file.

## What it is for

- **Readers.** Developers and teams deciding whether to build on Ferrum. They should come away knowing what changes for the people who use their editor, and should be able to check every claim.
- **One page for every crate.** A reader can select one crate, or all the crates that are released (the four foundation crates once they exist). It starts with `ferrum-state` and grows as each crate is released.
- **In English.** It is good to look at and easy to understand, on a phone as well as on a desktop.

## What it is not

- **It is no gate.** No stage waits on it and no verdict reads it. No decision about code rests on the page. The engineering measure of a stage's cost in time is G8 and `tools/bench_report.py`'s lists (`docs/workflow/README.md` §1).
- **It is built from released code.** It reads a crate at a release mark, after the crate's verdict, and changes nothing in the crate.

## What it shows

- **Two levels.** The front shows scenarios of real use. A second level, "all measurements", gives every timed operation for readers who want the detail. That level is rebuilt from what `tools/bench_report.py` computes, redesigned and in English.
- **Scenarios of real use.** They come from the first consumer, a desktop Markdown and notes editor: opening a large note, typing in a long document, pasting, editing with many cursors, saving and restoring the editor's state. The same scenario runs on both sides, cm6 and Ferrum. Each result is set against what a person can perceive: the targets of `docs/foundation/ferrum-foundation.md` §1 (a keystroke under 1 ms in the core, a frame in 8.3 ms).
- **The sizes people edit.** Each scenario's documents come from a measured distribution of real Markdown notes: their size, the length of their lines, and how much of their text is non-ASCII. The sources and the measurement are committed, and the sizes are never chosen by hand. The headline result is the typical document. A large document is a second claim, that editing stays smooth. A constructed extreme, such as a line of 10,000,000 characters, appears only in "all measurements" and is labeled as an extreme. A result is never ranked by its largest size alone.
- **More than speed.** Each of these is shown where a run measures it:
  - correct results on real text, with concrete cases from an improvement's fixtures (`state.imp.001`: where cm6 puts the cursor inside a character and Ferrum does not);
  - memory;
  - pauses: the slowest keystrokes, not only the typical one.
- **Costs as well as gains.** Where Ferrum is slower, the page says so, and says what the slowness buys.

## Honesty, checked rather than promised

1. **Every number on the page comes from data in the repository.** It is bound to its data key, never typed into the text, and a check fails on any number in the text that has no binding.
2. **A reviewer reads every claim against its data before the page is shown.** The reviewer is not the run that wrote the page.
3. **The front never shows a ratio from one isolated operation.** An extreme case (a constructed input on which cm6 grows quadratically) appears only in "all measurements", with its input and why it is extreme.
4. **The page states its conditions:** cm6 runs on Node's V8 and not in a browser; the machine; the versions; the document sizes.

## Who judges it

The maintainer judges the design, on screenshots at a desktop width and a phone width, before the page is called done. Where the page is published for the public is their act. Until they publish it, it is shown as a private preview.
