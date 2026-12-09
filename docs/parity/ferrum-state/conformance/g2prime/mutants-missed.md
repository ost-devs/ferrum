# Mutants no check killed, ferrum-state (tools/conf_check.py mutants-missed)

Each `missed` mutant goes to its unit's verifier: a behavior no check forbids (a finding, with the input that shows the
difference) or a mutant equivalent to the code (with the reason).
A timeout is sorted by `docs/workflow/conformance.md` §2 (M26): run again at about thirty times the unmutated test run, it is `hang` (caught by a hang, counted apart) when its
log shows a test still running after a minute whose test binary finished in under a second unmutated; a `timeout` left
here is run once more at ten times that limit (the second --rerun), and one that times out there too is `hang`.

## missed (16)

### U1 text: `crates/ferrum-state/src/text.rs` (15)
- `src/text.rs:82:42` replace > with >= in append_text  
  `let piece: Arc<str> = if end > to || pos < from {`
- `src/text.rs:82:54` replace < with <= in append_text  
  `let piece: Arc<str> = if end > to || pos < from {`
- `src/text.rs:84:32` replace > with >= in append_text  
  `let b = if end > to { to - pos } else { line.len() };`
- `src/text.rs:607:79` replace | with ^ in Text::decompose  
  `open & ((if pos <= from { OPEN_FROM } else { 0 }) | (if end >= to { OPEN_TO } else { 0 }));`
- `src/text.rs:740:9` replace Text::scan_identical -> usize with 0  
  `let (Tree::Node(a), Tree::Node(b)) = (&*self.node, &*other.node) else { return 0 };`
- `src/text.rs:751:20` replace += with *= in Text::scan_identical  
  `length += ch_a.len() + 1;`
- `src/text.rs:770:18` replace > with == in <impl PartialEq for Text>::eq  
  `if start > self.len() {`
- `src/text.rs:770:18` replace > with >= in <impl PartialEq for Text>::eq  
  `if start > self.len() {`
- `src/text.rs:783:45` replace || with && in <impl PartialEq for Text>::eq  
  `if a.line_break != b.line_break || a.done != b.done || a.value.as_str() != b.value.as_str() {`
- `src/text.rs:787:23` replace || with && in <impl PartialEq for Text>::eq  
  `if a.done || pos >= end {`
- `src/text.rs:1026:33` replace > with == in RawCursor::next_inner  
  `if skip > next.len() {`
- `src/text.rs:1026:33` replace > with >= in RawCursor::next_inner  
  `if skip > next.len() {`
- `src/text.rs:1046:17` replace < with <= in RawCursor::next  
  `if skip < 0 {`
- `src/text.rs:1108:17` replace > with >= in PartialCursor::next_inner  
  `if skip > limit {`
- `src/text.rs:1118:34` replace * with / in PartialCursor::next_inner  
  `self.pos += (len + skip) * if backward { -1 } else { 1 };`

### U4 state: `crates/ferrum-state/src/facet.rs` (1)
- `src/facet.rs:110:72` delete field is_static from struct FacetConfig expression  
  `let init_field = Facet::define_with_id(builtin_id(), FacetConfig { is_static: true, ..FacetConfig::default() });`

## hang (6)

### U1 text: `crates/ferrum-state/src/text.rs` (5)
- `src/text.rs:977:9` replace RawCursor::next_inner with ()  
  `let forward = dir == IterDirection::Forward;`  
  running over 60 s: test_cm6_text_14_can_be_compared, test_cm6_text_15_can_be_compared_despite_different_tree_shape, test_cm6_text_16_can_compare_small_documents, test_cm6_text_17_is_iterable (binary under 1 s unmutated)
- `src/text.rs:1031:52` replace -= with += in RawCursor::next_inner  
  `self.offsets[last] -= 1;`  
  running over 60 s: test_cm6_text_18_is_iterable_in_reverse (binary under 1 s unmutated)
- `src/text.rs:1031:52` replace -= with /= in RawCursor::next_inner  
  `self.offsets[last] -= 1;`  
  running over 60 s: test_cm6_text_18_is_iterable_in_reverse (binary under 1 s unmutated)
- `src/text.rs:1045:9` replace RawCursor::next with ()  
  `let mut skip = skip;`  
  running over 60 s: test_cm6_text_14_can_be_compared, test_cm6_text_15_can_be_compared_despite_different_tree_shape, test_cm6_text_16_can_compare_small_documents, test_cm6_text_17_is_iterable (binary under 1 s unmutated)
- `src/text.rs:1066:17` replace -= with /= in step  
  `*offset -= 1;`  
  running over 60 s: test_cm6_text_18_is_iterable_in_reverse (binary under 1 s unmutated)

### U2 change: `crates/ferrum-state/src/change.rs` (1)
- `src/change.rs:1046:35` replace || with && in map_set  
  `if a.done() && b.len != 0 || b.done() && a.len != 0 {`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures

## timeout (0)
