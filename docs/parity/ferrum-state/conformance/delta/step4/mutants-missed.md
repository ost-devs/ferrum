# Mutants no check killed, ferrum-state (tools/conf_check.py mutants-missed)

Each `missed` mutant goes to its unit's verifier: a behavior no check forbids (a finding, with the input that shows the
difference) or a mutant equivalent to the code (with the reason).
A timeout is sorted by `docs/workflow/conformance.md` §2 (M26): run again at about thirty times the unmutated test run, it is `hang` (caught by a hang, counted apart) when its
log shows a test still running after a minute whose test binary finished in under a second unmutated; a `timeout` left
here is run once more at ten times that limit (the second --rerun), and one that times out there too is `hang`.

## missed (24)

### U1 text: `crates/ferrum-state/src/text.rs` (17)
- `src/text.rs:751:9` replace Text::scan_identical -> usize with 0  
  `let (Tree::Node(a), Tree::Node(b)) = (&*self.node, &*other.node) else { return 0 };`
- `src/text.rs:762:20` replace += with *= in Text::scan_identical  
  `length += ch_a.len() + 1;`
- `src/text.rs:781:18` replace > with == in <impl PartialEq for Text>::eq  
  `if start > self.len() {`
- `src/text.rs:781:18` replace > with >= in <impl PartialEq for Text>::eq  
  `if start > self.len() {`
- `src/text.rs:794:45` replace || with && in <impl PartialEq for Text>::eq  
  `if a.line_break != b.line_break || a.done != b.done || a.value.as_str() != b.value.as_str() {`
- `src/text.rs:798:23` replace || with && in <impl PartialEq for Text>::eq  
  `if a.done || pos >= end {`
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
- `src/text.rs:1149:24` replace > with < in PartialCursor::next  
  `} else if skip > 0 {`
- `src/text.rs:1149:24` replace > with == in PartialCursor::next  
  `} else if skip > 0 {`
- `src/text.rs:1149:24` replace > with >= in PartialCursor::next  
  `} else if skip > 0 {`
- `src/text.rs:1150:53` replace - with + in PartialCursor::next  
  `skip = min(skip, if backward { self.pos - self.from } else { self.to - self.pos });`
- `src/text.rs:1150:82` replace - with + in PartialCursor::next  
  `skip = min(skip, if backward { self.pos - self.from } else { self.to - self.pos });`

### U2 change: `crates/ferrum-state/src/change.rs` (2)
- `src/change.rs:729:63` replace + with * in <impl serde::Serialize for SetPartJson<'_>>::serialize  
  `let mut seq = serializer.serialize_seq(Some(1 + text.lines()))?;`
- `src/change.rs:1294:22` replace += with -= in SectionIter<'a>::forward  
  `self.off += len;`

### U4 state: `crates/ferrum-state/src/facet.rs` (5)
- `src/facet.rs:111:72` delete field is_static from struct FacetConfig expression  
  `let init_field = Facet::define_with_id(builtin_id(), FacetConfig { is_static: true, ..FacetConfig::default() });`
- `src/facet.rs:1127:69` replace | with ^ in Configuration::resolve  
  `address.insert(facet.id, (static_values.len() << 1) | 1);`
- `src/facet.rs:1154:25` delete match arm ProviderValue::Static(value) in Configuration::resolve  
  `ProviderValue::Static(value) => {`
- `src/facet.rs:1155:77` replace | with ^ in Configuration::resolve  
  `address.insert(p.id, (static_values.len() << 1) | 1);`
- `src/facet.rs:1311:27` replace | with ^ in ensure_addr  
  `let status = COMPUTED | changed;`

## hang (20)

### U1 text: `crates/ferrum-state/src/text.rs` (5)
- `src/text.rs:988:9` replace RawCursor::next_inner with ()  
  `let forward = dir == IterDirection::Forward;`  
  running over 60 s: test_cm6_text_14_can_be_compared, test_cm6_text_15_can_be_compared_despite_different_tree_shape, test_cm6_text_16_can_compare_small_documents, test_cm6_text_17_is_iterable (binary under 1 s unmutated)
- `src/text.rs:1042:52` replace -= with += in RawCursor::next_inner  
  `self.offsets[last] -= 1;`  
  running over 60 s: test_cm6_text_18_is_iterable_in_reverse (binary under 1 s unmutated)
- `src/text.rs:1042:52` replace -= with /= in RawCursor::next_inner  
  `self.offsets[last] -= 1;`  
  running over 60 s: test_cm6_text_18_is_iterable_in_reverse (binary under 1 s unmutated)
- `src/text.rs:1056:9` replace RawCursor::next with ()  
  `let mut skip = skip;`  
  running over 60 s: test_cm6_text_14_can_be_compared, test_cm6_text_15_can_be_compared_despite_different_tree_shape, test_cm6_text_16_can_compare_small_documents, test_cm6_text_17_is_iterable (binary under 1 s unmutated)
- `src/text.rs:1077:17` replace -= with /= in step  
  `*offset -= 1;`  
  running over 60 s: test_cm6_text_18_is_iterable_in_reverse (binary under 1 s unmutated)

### U2 change: `crates/ferrum-state/src/change.rs` (15)
- `src/change.rs:778:27` replace < with <= in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:778:27` replace < with == in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:778:27` replace < with > in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:778:34` replace || with && in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:778:49` replace && with || in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:778:61` replace == with != in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:801:27` replace < with <= in ChangeSet::filter  
  `while pos < end {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:922:20` replace += with *= in split_lines  
  `_ => i += 1,`  
  running over 60 s: test_cm6_change_28_can_create_change_sets, test_cm6_change_29_can_apply_change_sets, test_cm6_change_30_can_apply_composed_sets, test_cm6_change_31_can_clip_inserted_strings_on_compose (binary under 1 s unmutated)
- `src/change.rs:1234:9` replace SectionIter<'a>::next with ()  
  `if self.i < self.sections.len() {`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1237:20` replace += with *= in SectionIter<'a>::next  
  `self.i += 2;`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1240:24` delete - in SectionIter<'a>::next  
  `self.ins = -2;`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1246:9` replace SectionIter<'a>::done -> bool with false  
  `self.ins == -2`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1246:21` delete - in SectionIter<'a>::done  
  `self.ins == -2`  
  running over 60 s: test_cm6_change_04_joins_adjacent_deletions, test_cm6_change_05_allows_a_delete_to_shadow_multiple_operations, test_cm6_change_06_can_handle_empty_sets, test_cm6_change_08_throws_for_inconsistent_lengths (binary under 1 s unmutated)
- `src/change.rs:1290:9` replace SectionIter<'a>::forward with ()  
  `if len == self.len {`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1290:16` replace == with != in SectionIter<'a>::forward  
  `if len == self.len {`  
  running over 60 s: test_cm6_change_09_can_map_over_an_insertion, test_cm6_change_10_can_map_over_a_deletion, test_cm6_change_11_orders_insertions, test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace (binary under 1 s unmutated)

## timeout (0)
