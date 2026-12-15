# Mutants no check killed, ferrum-state (tools/conf_check.py mutants-missed)

Each `missed` mutant goes to its unit's verifier: a behavior no check forbids (a finding, with the input that shows the
difference) or a mutant equivalent to the code (with the reason).
A timeout is sorted by `docs/workflow/conformance.md` §2 (M26): run again at about thirty times the unmutated test run, it is `hang` (caught by a hang, counted apart) when its
log shows a test still running after a minute whose test binary finished in under a second unmutated; a `timeout` left
here is run once more at ten times that limit (the second --rerun), and one that times out there too is `hang`.

## missed (8)

### U1 text: `crates/ferrum-state/src/text.rs` (7)
- `src/text.rs:1037:33` replace > with == in RawCursor::next_inner  
  `if skip > next.len() {`
- `src/text.rs:1037:33` replace > with >= in RawCursor::next_inner  
  `if skip > next.len() {`
- `src/text.rs:1057:17` replace < with <= in RawCursor::next  
  `if skip < 0 {`
- `src/text.rs:1123:17` replace > with >= in PartialCursor::next_inner  
  `if skip > limit {`
- `src/text.rs:1130:34` replace * with / in PartialCursor::next_inner  
  `self.pos += (len + skip) * if backward { -1 } else { 1 };`
- `src/text.rs:1147:17` replace < with <= in PartialCursor::next  
  `if skip < 0 {`
- `src/text.rs:1149:24` replace > with >= in PartialCursor::next  
  `} else if skip > 0 {`

### U4 state: `crates/ferrum-state/src/facet.rs` (1)
- `src/facet.rs:111:72` delete field is_static from struct FacetConfig expression  
  `let init_field = Facet::define_with_id(builtin_id(), FacetConfig { is_static: true, ..FacetConfig::default() });`

## hang (5)

### U1 text: `crates/ferrum-state/src/text.rs` (5)
- `src/text.rs:988:9` replace RawCursor::next_inner with ()  
  `let forward = dir == IterDirection::Forward;`  
  running over 60 s: test_cm6_text_14_can_be_compared, test_cm6_text_15_can_be_compared_despite_different_tree_shape, test_cm6_text_16_can_compare_small_documents, test_cm6_text_17_is_iterable (binary under 1 s unmutated), at the first pass (M86)
- `src/text.rs:1042:52` replace -= with += in RawCursor::next_inner  
  `self.offsets[last] -= 1;`  
  running over 60 s: test_cm6_text_18_is_iterable_in_reverse (binary under 1 s unmutated), at the first pass (M86)
- `src/text.rs:1042:52` replace -= with /= in RawCursor::next_inner  
  `self.offsets[last] -= 1;`  
  running over 60 s: test_cm6_text_18_is_iterable_in_reverse (binary under 1 s unmutated), at the first pass (M86)
- `src/text.rs:1056:9` replace RawCursor::next with ()  
  `let mut skip = skip;`  
  running over 60 s: test_cm6_text_14_can_be_compared, test_cm6_text_15_can_be_compared_despite_different_tree_shape, test_cm6_text_16_can_compare_small_documents, test_cm6_text_17_is_iterable (binary under 1 s unmutated), at the first pass (M86)
- `src/text.rs:1077:17` replace -= with /= in step  
  `*offset -= 1;`  
  running over 60 s: test_cm6_text_18_is_iterable_in_reverse (binary under 1 s unmutated), at the first pass (M86)

## timeout (0)
