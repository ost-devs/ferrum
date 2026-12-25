# used_by against ferrum-state's hand-made list

Written by `tools/cm6/used_by_trial.py`; the sources read are cm6 as it stood at 2026-11-09T19:57:15Z (inventory commit 98c254b).

| package | same | hand only | tool only | summarized by hand |
|---|---|---|---|---|
| state | 476 | 60 | 168 | 19 |
| other | 2427 | 59 | 379 | 102 |

| side | class | entries |
|---|---|---|
| hand only | the name of another declaration: a namesake member of another type (`ViewState.update` read as `EditorState.update`), or a member of a class that matches the item's interface without `implements` (`LayerCursor.next` for `RangeCursor.next`), which the checker does not tie to the item | 56 |
| hand only | a property of an object literal or a declaration of its own that the checker types by another type (the return of a changeByRange callback, a class that matches an interface without `implements`) | 30 |
| hand only | not named on the line: a value passing through (a destructured local, a whole config object, an element of an array), a helper that calls the item, or an implicit call (`+` on a Text calls toString) | 26 |
| hand only | the receiver is typed any or unknown: the checker cannot tell what is read (used_by.cjs `untyped`) | 7 |
| tool only | a reference the checker resolves to the item that the hand list omits | 361 |
| tool only | a package the hand list does not name: a reference the checker resolves to the item that the hand list omits | 106 |
| tool only | a reference inside a type | 44 |
| tool only | the name of an override or an implementation of the item, which findReferences returns | 34 |
| tool only | a package the hand list does not name: the name of an override or an implementation of the item, which findReferences returns | 2 |

Summaries whose count differs from the tool's: 25 of 121 (`used_by-summaries.jsonl`).
