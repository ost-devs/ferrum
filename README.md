# Ferrum

A native, embeddable text editor engine in Rust whose core reproduces the architecture and the observable behavior of [CodeMirror 6](https://codemirror.net/), without a browser.

**Status.** Work covers only the four foundation crates (`ferrum-state`, `ferrum-view`, `ferrum-language`, `ferrum-commands`), one at a time; nothing else starts until they are complete and stable. Where the work is: `docs/progress/`.

| Crate | Ports | State | Evidence |
|---|---|---|---|
| `ferrum-state` | `@codemirror/state` 6.7.6 | implemented; conformance verdict `CONFORMANT` with ten adopted improvements, accepted 2026-12-15 (0.2.0) | `docs/parity/ferrum-state/conformance.md` |
| `ferrum-view` | `@codemirror/view` 6.44.3 | specified (approved 2027-01-01); no code yet | `docs/parity/ferrum-view/design.md`, `verification.md` |
| `ferrum-language`, `ferrum-commands` | `@codemirror/language`, `@codemirror/commands` | not started | |

This table is brought up to date when a specification is approved and at each accepted or restated verdict (`docs/workflow/conformance.md` §4). No crate is published.

**Goals:** 1:1 behavioral parity with CodeMirror 6, with cm6's names in Rust conventions; native performance; a stable public API through a facade crate. These are goals, not results: each is reported as reached only with the evidence that proves it.

## Documents

- `docs/foundation/ferrum-foundation.md`: purpose, goals, architecture, the foundation crates, open decisions.
- `docs/foundation/maintainer-intent.md` and `docs/workflow/`: what the maintainer wants, and how the work is run, decided, measured and improved.
- `docs/decisions/`: every decision with its reasoning.
- `docs/parity/<crate>/`: each crate's specification, design, plan and conformance report.
- `crates/<crate>/`: each crate's code, its `README.md` and, from its first accepted verdict, its `CHANGELOG.md`.
- `.claude/rules/`: rules every change follows.
- `dev/maintainer/`: for the maintainer, in Brazilian Portuguese: how to run the work, drafts, reports.
- `dev/ptbr/`: Brazilian Portuguese translations for readers; the English originals win.

## License

Each crate declares its license. Crates are [MIT](LICENSE-MIT); a crate is [Apache-2.0](LICENSE-APACHE) only when it ports or incorporates Apache-2.0 code. Ferrum ports CodeMirror 6 (MIT); its notice is in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
