#!/bin/bash
# The copy the blind run of M96's trial works in: the crate at de659b88 with nothing on when `EditorState::facet`
# panics with `Invalid tab size 0`, and no git history. The run writes that text; the copy does not say that an
# earlier one was wrong. Usage: bash docs/parity/ferrum-state/conformance/panics-clauses/blind-copy.sh
cd "$(git rev-parse --show-toplevel)" || exit 1
C=.scratch/panics-blind; rm -rf $C; mkdir -p $C
git archive de659b88 Cargo.toml Cargo.lock .claude/rules crates/ferrum-state docs/parity/ferrum-state/design.md \
  docs/parity/ferrum-state/raw/decisions.jsonl docs/parity/ferrum-state/raw/improvements.jsonl | tar x -C $C
python3 - $C/crates/ferrum-state/src/state.rs <<'PY'
import re, sys
p = sys.argv[1]; s = open(p).read()
a = s.index("    /// and with `Invalid tab size 0` when the output of [`EditorState::TAB_SIZE`] is computed for the read")
b = s.index("    /// cm6: EditorState.facet\n", a)
s = s[:a].rstrip().rstrip(";") + ".\n    ///\n" + s[b:]
s, n = re.subn(r"    /// cm6 deviation: `TAB_SIZE` read on a state whose construction has not finished, before[^\n]*\n", "", s)
assert n == 1
open(p, "w").write(s)
PY
cargo check -q --manifest-path $C/Cargo.toml -p ferrum-state && echo "$C ready"
