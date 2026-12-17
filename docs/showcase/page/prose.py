"""The page's prose that holds no number (docs/showcase/plan.md, steps 8a and 8b): each paragraph by its id.

Tokens the build replaces with a literal element (build.py, LITERALS): [V8], [cm6], [CodeMirror 6], [UTF-8], [UTF-16],
[UAX #29], [1 ms], [1 ns], [8.3 ms], [120 Hz], [99th], [D6], [state.imp.001], [state.imp.010], [state.imp.026] to [state.imp.029], [1.25×], [Q236]. Every number a paragraph needs is
written by build.py, bound to its data key, never here.
"""

TITLE = "Ferrum against [CodeMirror 6]"

P = {
    "intro": (
        "Ferrum is a native Rust engine for text editors that reproduces the behavior of [CodeMirror 6] ([cm6]), "
        "the editor many web applications embed. This page runs the same editing on both, the way a desktop "
        "notes editor would use them, and shows what changes for the person typing and for the application "
        "that embeds the engine: speed, pauses, where the cursor stops, memory, start-up, and work done beside "
        "typing. Where Ferrum is slower or uses more, the page says so."),
    "scope": (
        "What is measured is the state crate: the update of the document, the cursors and the editor's state "
        "that each keystroke makes. Drawing the text on screen is a later crate's work and is in none of these "
        "figures. [cm6] runs on Node's [V8] engine, not in a browser. Every number on the page is read from "
        "data committed in the repository, the run's outputs, the corpus's measurement and the fixtures of "
        "Ferrum's tests, and checked against it."),
    "typical": (
        "A note of median size. Each figure is the engine's time for one operation, the "
        "median of many, set against what a person would feel: [1 ms] for a keystroke in the core, the "
        "maintainer's target, and, for opening, saving and restoring, the length of one frame of a [120 Hz] "
        "display, [8.3 ms], as a scale. The verdict under each pair counts a difference only beyond a band: "
        "[1.25×] at least, wider where the run's two rounds differ more."),
    "blocks": (
        "The notes are real notes from a corpus of public Markdown note collections, picked by size: the "
        "typical note is the one closest in size to the median, the large one the one closest to the [99th] "
        "percentile. Each is shown in the two "
        "scripts most notes are written in, Latin and Han, since the two engines count text in different units "
        "([cm6] in [UTF-16] units, Ferrum in [UTF-8] bytes). The text typed and pasted is a real block of "
        "text, a paragraph, a list, a table or a quote, of median size from a note of the same script. Each "
        "size has a range: leaving any one of the corpus's sources out moves the percentile it is picked at, "
        "and each size below shows how far."),
    "open-typical": "Building the editor's state from the note's text, as an application does when it opens a file.",
    "type-typical": (
        "The block is typed one keystroke at a time at the end of the note's middle line: each character "
        "through the transaction [cm6]'s view builds for typed text, each line break through the one [cm6]'s "
        "insertNewline command builds (a new line with no indentation). On the Han note each character is one keystroke; a "
        "person writing Chinese uses an input method, which commits a word or a phrase at a time: fewer, larger "
        "edits."),
    "paste-block-typical": "The same block pasted in one go at the same place, through the transaction "
                           "[cm6]'s view builds for a paste.",
    "paste-typical-typical": "A whole typical note of the same script pasted at the same place.",
    "cursors-typical": (
        "Every occurrence of a frequent word of the note is selected, and the word is typed again at all of "
        "them at once. On the Latin note the word is the most frequent run of four letters or more; on the Han "
        "note, which puts no spaces between words, the most frequent pair of Han characters."),
    "save-typical": (
        "The editor's state, with every occurrence of that word selected, written to JSON text, as an "
        "application does to restore a session later."),
    "restore-typical": "The same text read back into a state.",
    "large": (
        "A note larger than almost every note in the corpus. It is the second claim: that editing stays smooth "
        "as a note grows. The scenarios are the same as above."),
    "cursors-large": (
        "A word that occurs hundreds of times: each keystroke changes the note at every cursor. Here both "
        "engines are past the keystroke target, and on the Han note past a whole frame."),
    "pauses": (
        "A median hides the keystrokes that stall. These are the slowest keystroke in a hundred and the "
        "slowest of all, over the same keystrokes as above. A garbage collection that [V8] runs during a [cm6] "
        "keystroke is in that keystroke's time; Ferrum frees what a keystroke leaves inside the keystroke, so "
        "its times hold that work too."),
    "correctness": (
        "Much of what a person sees as one character is several code points: an accented letter, an emoji "
        "with a skin tone, a syllable. An editor's cursor should never stop inside one. Ferrum follows the "
        "Unicode standard's rules for these boundaries, with one adjustment that keeps some conjuncts whole "
        "([state.imp.001]); [cm6]'s rule differs on some text. Both "
        "were run over every line of every note in the corpus. On these notes the two stop at exactly the same "
        "places: the improvement changes nothing on the text they hold. The notes are mostly in Latin and Han, "
        "with some Hangul, Japanese kana and Cyrillic. None is written mainly in Devanagari or another Indic "
        "script, so this count claims no gain for the people who write in them."),
    "corr-cases": (
        "Where the rules differ, the difference is real. These cases are constructed, not taken from notes: each "
        "is a fixture of Ferrum's tests, whose expected result is what [cm6] gives once patched with the "
        "improvement. Each box is what one step of the cursor crosses, moving forward from the start."),
    "memory": (
        "What a note costs to keep, counted as what dropping its state frees. Ferrum's side is the bytes the "
        "system allocator holds for the live blocks; [cm6]'s is [V8]'s used heap after full collections, object "
        "headers included. A [cm6] state keeps alive the string it was created from, so that string counts as "
        "the state's, as it does for an application that hands its text over and keeps no copy. Each figure is "
        "the median of five constructions, averaged over the two rounds."),
    "mem-state_bytes": "The state that holds the note, with a cursor in it.",
    "mem-typed_states_bytes": (
        "The states made by typing the block, one per keystroke, all kept while the state they were typed "
        "from is held: what a history of states costs."),
    "mem-runtime": (
        "Fixed costs that come before any note. They belong to the runtime and to the engine's first use, not "
        "to a document, so they are kept apart from the figures above."),
    "cold-start": (
        "From a process that has done nothing to the note opened and the block typed. Each start is a new "
        "process on a machine that has run it before, so its files come from the system's cache. The runtime's "
        "own start, measured with an empty program on each side, is shown apart: it is Node's or Rust's cost, "
        "not the engine's. A start inside a browser or Electron is not measured."),
    "cold-first": (
        "JavaScript is compiled while it runs, so the first keystrokes of a session cost more on [cm6]; native "
        "code is compiled before it ships. On [cm6] the slowest keystroke of the first block is past the "
        "keystroke target."),
    "parallel": (
        "An editor also works beside typing: searching a note, indexing it. Here every occurrence of a word is "
        "searched again after each change while a block is typed at an average typist's pace, and each "
        "keystroke is timed from the moment it is due to its new state, waits included. Ferrum's states are "
        "immutable and can be shared, so a second thread searches the same state with no copy ([D6]); the "
        "thread is the application's, as it would be in a real editor. [cm6] is shown each way an application "
        "can run it, at its best: on its one thread, with the search cut in slices that end as soon as a "
        "keystroke is due; in a worker sent a copy of the text; and in a worker kept current by each edit's "
        "changes, which holds a second copy of the text."),
    "costs": "What Ferrum costs where it costs more, from the same data.",
    "costs-slower": ("Where Ferrum is slower, or uses more memory, than [cm6] beyond the band ([1.25×] at least, "
                     "wider where the run's two rounds differ more for a time, or the constructions for memory):"),
    "costs-over": "Where a Ferrum figure is above its target:",
    "costs-buys": (
        "None of the time costs above buys anything this page can show. The register row [state.imp.027], "
        "which weighed Ferrum's operations that are slower than [cm6], is declined: no person perceives them on "
        "the notes people edit. The keystroke at hundreds of cursors, past the target on both engines, is "
        "weighed by the row [state.imp.029]. The memory the kept states take is mostly a table of facet defaults "
        "that every state an edit is made from keeps and does not need; the row [state.imp.028] removes that "
        "table. The rest is accepted, not scheduled. What a kept state would hold without the table is "
        "traced, not measured by this page: a trace of the bytes the states request, in the decision on "
        "[Q236], puts it within the band of [cm6]'s on three notes and beyond it on the typical Han note, "
        "where Ferrum copies the line typed into whole, in [UTF-8], in each state. "
        "Under All measurements, one operation on a single very long line, long.replace, is far slower than "
        "[cm6]'s edit alone; with the edited line then read the two come much closer. It is weighed by the "
        "row [state.imp.010], not by [state.imp.027]."),
    "costs-register": (
        "Each cost is weighed in a row of Ferrum's register of improvements, where every way Ferrum could do "
        "better is recorded and given a status. Where those rows stand:"),
    "conditions": "The conditions of the run, in words. Every value of the run's record is in the table under "
                  "All measurements.",
    "cond-back-to-back": (
        "Keystrokes, pastes and openings are timed one after another with no pause between them, as no person "
        "types; the work beside typing is the one scenario paced like a person."),
    "cond-corpus": (
        "The notes come from public collections of Markdown notes, mostly programmers' and students' notes. "
        "Each source weighs the same, so that no author's way of splitting text into files sets the sizes."),
    "cond-corpus-prose": (
        "More sources of prose notes, which write a paragraph as one long line, join the corpus before the "
        "version of this page that shows the view crate, where a figure grows with a line's length."),
    "all-measurements": (
        "Every timed operation of the crate's own benchmark, on both engines at each of its three sizes, the "
        "work beside typing on a constructed note far larger than any real one, and the complete record of the "
        "run's conditions. A single operation is not something a person waits on: the scenarios above are what "
        "a keystroke, an opening or a save is made of. These figures are for readers who want the detail."),
    "all-g8": (
        "Each operation is timed alone, many times, on an input built from its size n by a fixed rule, the same "
        "on both sides; the figure is the median, averaged over the run's two rounds. The verdict counts a "
        "difference only beyond the band, as above. Open a group to see its "
        "operations."),
    "all-g8-extremes": (
        "A size is labeled extreme when its input is larger, in what its n counts, than anything in the corpus "
        "of real notes; within real notes when some note is at least that large. What n counts is read from "
        "the input the operation builds, and each size is set against the corpus's largest value in that same "
        "dimension. An operation carries neither label, and says which reason in words, when its n counts "
        "something the corpus does not measure (the sections of a change, the ranges of a set, the cursors of "
        "a selection, the inputs of a configuration), when n only sets a number it passes and nothing of that "
        "size is built, or when its input does not depend on n. The corpus's largest values:"),
    "all-par-extreme": (
        "The scenario of Work beside typing, run on the benchmark's own document at its largest size: a note "
        "with far more lines than any note of the corpus. It shows how each way's cost on the thread that "
        "handles typing grows with the note, and what a keystroke meets once that cost lasts long enough, not "
        "what a person editing a real note meets."),
    "footer": (
        "Built by docs/showcase/page/build.py from committed data: one run's outputs, the corpus's measurement and "
        "the fixtures' comparison. Every number is bound to its data key and checked by tools/showcase.py."),
}

# The register rows the showcase's step 7 decided (docs/parity/ferrum-state/raw/improvements.jsonl, their `status`,
# `when` and `note`): id token, what the row is about, its status, its point or the reason it was declined.
REGISTER = [
    ("[state.imp.028]", "A kept state holds no table of facet defaults that it does not need, which is most of "
     "what a typed state holds beyond [cm6]'s", "scheduled",
     "In ferrum-state's next delta that changes its code, before ferrum-view's implementation stage starts."),
    ("[state.imp.026]", "Column arithmetic and cluster stepping at native speed under the [UAX #29] segmentation "
     "of [state.imp.001]", "scheduled",
     "In the same delta, the one that makes [state.imp.028]."),
    ("[state.imp.027]", "Single operations where Ferrum is slower than [cm6], outside [state.imp.026]",
     "declined",
     "No person perceives them on the notes people edit: every scenario a person waits on is faster than "
     "[cm6]'s or about the same, except the two slower medians listed above, each a small fraction of the "
     "keystroke target; recovering them would change proven code for no gain anyone can name. Reopened if a keystroke of ferrum-view's version of this page is slower than [cm6]'s beyond the "
     "band with these operations on its profile."),
    ("[state.imp.010]", "A document structure that keeps very long lines cheap", "candidate",
     "Weighed where ferrum-view's benchmark measures the whole keystroke on a document that holds a very long "
     "line, before the facade crate."),
    ("[state.imp.029]", "Typing with many cursors in a large note within the keystroke target", "candidate",
     "Weighed in the same delta, where a way to give change_by_range's result for every callback with less than "
     "quadratic work is sought; at the latest at the specification of ferrum-commands."),
]
