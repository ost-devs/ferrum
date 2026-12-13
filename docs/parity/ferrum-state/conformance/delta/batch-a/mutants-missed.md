# Mutants no check killed, ferrum-state (tools/conf_check.py mutants-missed)

Each `missed` mutant goes to its unit's verifier: a behavior no check forbids (a finding, with the input that shows the
difference) or a mutant equivalent to the code (with the reason).
A timeout is sorted by `docs/workflow/conformance.md` §2 (M26): run again at about thirty times the unmutated test run, it is `hang` (caught by a hang, counted apart) when its
log shows a test still running after a minute whose test binary finished in under a second unmutated; a `timeout` left
here is run once more at ten times that limit (the second --rerun), and one that times out there too is `hang`.

## missed (23)

### U1 text: `crates/ferrum-state/src/text.rs` (9)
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

### U2 change: `crates/ferrum-state/src/change.rs` (4)
- `src/change.rs:1201:18` replace >= with < in SectionIter<'a>::text_bit  
  `if index >= self.inserted.len() as isize && len == 0 {`
- `src/change.rs:1201:50` replace && with || in SectionIter<'a>::text_bit  
  `if index >= self.inserted.len() as isize && len == 0 {`
- `src/change.rs:1201:57` replace == with != in SectionIter<'a>::text_bit  
  `if index >= self.inserted.len() as isize && len == 0 {`
- `src/change.rs:1226:22` replace += with -= in SectionIter<'a>::forward  
  `self.off += len;`

### U3 rangeset: `crates/ferrum-state/src/rangeset.rs` (8)
- `src/rangeset.rs:169:9` replace RangeComparator::bound_change with ()  
  `let _ = pos;`
- `src/rangeset.rs:473:38` replace || with && in Chunk<T>::map  
  `if new_from > new_to || new_from == new_to && start_side > 0 && end_side <= 0 {`
- `src/rangeset.rs:1378:45` replace < with <= in LayerCursor<T>::goto_inner  
  `if !forward || self.range_index < range_index {`
- `src/rangeset.rs:1464:39` replace >> with << in HeapCursor<T>::goto  
  `for i in (0..=self.heap.len() >> 1).rev() {`
- `src/rangeset.rs:1474:39` replace >> with << in HeapCursor<T>::forward  
  `for i in (0..=self.heap.len() >> 1).rev() {`
- `src/rangeset.rs:1544:88` delete - in CursorKind<T>::from_sets  
  `CursorKind::Heap(HeapCursor { heap, layers, from: 0, to: 0, value: None, rank: -1 })`
- `src/rangeset.rs:1763:34` replace > with >= in SpanCursor<T>::active_for_point  
  `if self.active_to[i] > to || self.active_to[i] == to && self.active[i].end_side() >= point_end_side {`
- `src/rangeset.rs:1763:66` replace && with || in SpanCursor<T>::active_for_point  
  `if self.active_to[i] > to || self.active_to[i] == to && self.active[i].end_side() >= point_end_side {`

### U4 state: `crates/ferrum-state/src/facet.rs` (1)
- `src/facet.rs:110:72` delete field is_static from struct FacetConfig expression  
  `let init_field = Facet::define_with_id(builtin_id(), FacetConfig { is_static: true, ..FacetConfig::default() });`

### U4 state: `crates/ferrum-state/src/transaction.rs` (1)
- `src/transaction.rs:757:26` replace < with <= in join_ranges  
  `if *last < to {`

## hang (43)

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

### U2 change: `crates/ferrum-state/src/change.rs` (16)
- `src/change.rs:710:27` replace < with <= in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:710:27` replace < with == in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:710:27` replace < with > in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:710:34` replace || with && in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:710:49` replace && with || in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:710:61` replace == with != in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:733:27` replace < with <= in ChangeSet::filter  
  `while pos < end {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:953:11` replace += with *= in iter_changes  
  `i += 2;`  
  running over 60 s: test_cm6_change_29_can_apply_change_sets, test_cm6_change_30_can_apply_composed_sets, test_cm6_change_31_can_clip_inserted_strings_on_compose, test_cm6_change_32_can_apply_mapped_sets (binary under 1 s unmutated)
- `src/change.rs:972:19` replace += with -= in iter_changes  
  `i += 2;`  
  running over 60 s: test_cm6_change_32_can_apply_mapped_sets (binary under 1 s unmutated)
- `src/change.rs:1166:9` replace SectionIter<'a>::next with ()  
  `if self.i < self.sections.len() {`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1169:20` replace += with *= in SectionIter<'a>::next  
  `self.i += 2;`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1172:24` delete - in SectionIter<'a>::next  
  `self.ins = -2;`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1178:9` replace SectionIter<'a>::done -> bool with false  
  `self.ins == -2`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1178:21` delete - in SectionIter<'a>::done  
  `self.ins == -2`  
  running over 60 s: test_cm6_change_04_joins_adjacent_deletions, test_cm6_change_05_allows_a_delete_to_shadow_multiple_operations, test_cm6_change_06_can_handle_empty_sets, test_cm6_change_08_throws_for_inconsistent_lengths (binary under 1 s unmutated)
- `src/change.rs:1222:9` replace SectionIter<'a>::forward with ()  
  `if len == self.len {`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1222:16` replace == with != in SectionIter<'a>::forward  
  `if len == self.len {`  
  running over 60 s: test_cm6_change_09_can_map_over_an_insertion, test_cm6_change_10_can_map_over_a_deletion, test_cm6_change_11_orders_insertions, test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace (binary under 1 s unmutated)

### U3 rangeset: `crates/ferrum-state/src/rangeset.rs` (18)
- `src/rangeset.rs:412:26` replace + with - in Chunk<T>::find_index  
  `lo = mid + 1;`  
  running over 60 s: helper_mk_and_check_set, test_cm6_rangeset_01_divides_a_set_into_chunks_and_layers, test_cm6_rangeset_04_can_add_a_large_amount_of_ranges, test_cm6_rangeset_05_can_filter_ranges (binary under 1 s unmutated)
- `src/rangeset.rs:507:27` replace -= with /= in Chunk<T>::map  
  `j -= 1;`  
  running over 60 s: test_cm6_rangeset_19_rearranges_points_that_change_order, test_cm6_rangeset_21_spills_ranges_that_mapping_puts_out_of_order, test_cm6_rangeset_22_rearranges_a_point_that_moves_before_several_others, test_cm6_rangeset_23_keeps_chunk_offsets_relative_when_reordering_points (binary under 1 s unmutated)
- `src/rangeset.rs:1368:30` replace += with *= in LayerCursor<T>::goto_inner  
  `self.chunk_index += 1;`  
  running over 60 s: test_cm6_rangeset_29_ignores_identical_sub_nodes, test_cm6_rangeset_30_ignores_changes_in_points, test_cm6_rangeset_33_can_handle_multiple_changes, test_cm6_rangeset_34_reports_point_decorations_with_different_cover (binary under 1 s unmutated)
- `src/rangeset.rs:1418:38` replace += with *= in LayerCursor<T>::set_range_index  
  `self.chunk_index += 1;`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/rangeset.rs:1418:38` replace += with -= in LayerCursor<T>::set_range_index  
  `self.chunk_index += 1;`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/rangeset.rs:1509:38` replace << with >> in heap_bubble  
  `let mut child_index = (index << 1) + 1;`  
  running over 60 s: test_cm6_rangeset_16_shrinks_ranges, test_cm6_rangeset_19_rearranges_points_that_change_order, test_cm6_rangeset_21_spills_ranges_that_mapping_puts_out_of_order, test_cm6_rangeset_24_keeps_a_point_after_a_range_that_starts_before_it (binary under 1 s unmutated)
- `src/rangeset.rs:1509:44` replace + with * in heap_bubble  
  `let mut child_index = (index << 1) + 1;`  
  running over 60 s: test_cm6_rangeset_16_shrinks_ranges, test_cm6_rangeset_24_keeps_a_point_after_a_range_that_starts_before_it, test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges (binary under 1 s unmutated)
- `src/rangeset.rs:1509:44` replace + with - in heap_bubble  
  `let mut child_index = (index << 1) + 1;`  
  running over 60 s: test_cm6_rangeset_16_shrinks_ranges, test_cm6_rangeset_19_rearranges_points_that_change_order, test_cm6_rangeset_24_keeps_a_point_after_a_range_that_starts_before_it, test_cm6_rangeset_25_notices_added_ranges (binary under 1 s unmutated)
- `src/rangeset.rs:1514:25` replace += with -= in heap_bubble  
  `child_index += 1;`  
  running over 60 s: test_cm6_rangeset_21_spills_ranges_that_mapping_puts_out_of_order, test_cm6_rangeset_33_can_handle_multiple_changes, test_cm6_rangeset_38_orders_active_ranges_by_origin_set, test_cm6_rangeset_40_properly_resyncs_active_ranges_after_points (binary under 1 s unmutated)
- `src/rangeset.rs:1660:9` replace SpanCursor<T>::remove_active with ()  
  `self.active.remove(index);`  
  running over 60 s: test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_27_recognizes_identical_ranges, test_cm6_rangeset_28_skips_changes (binary under 1 s unmutated)
- `src/rangeset.rs:1672:15` replace += with *= in SpanCursor<T>::add_active  
  `i += 1;`  
  running over 60 s: test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_29_ignores_identical_sub_nodes, test_cm6_rangeset_33_can_handle_multiple_changes (binary under 1 s unmutated)
- `src/rangeset.rs:1686:9` replace SpanCursor<T>::next with ()  
  `let from = self.to;`  
  running over 60 s: test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_27_recognizes_identical_ranges, test_cm6_rangeset_28_skips_changes (binary under 1 s unmutated)
- `src/rangeset.rs:1699:38` replace > with == in SpanCursor<T>::next  
  `if self.active_to[a] > from {`  
  running over 60 s: test_cm6_rangeset_29_ignores_identical_sub_nodes, test_cm6_rangeset_30_ignores_changes_in_points, test_cm6_rangeset_33_can_handle_multiple_changes, test_cm6_rangeset_34_reports_point_decorations_with_different_cover (binary under 1 s unmutated)
- `src/rangeset.rs:1699:38` replace > with >= in SpanCursor<T>::next  
  `if self.active_to[a] > from {`  
  running over 60 s: test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_27_recognizes_identical_ranges, test_cm6_rangeset_28_skips_changes (binary under 1 s unmutated)
- `src/rangeset.rs:1714:42` replace > with == in SpanCursor<T>::next  
  `} else if self.cursor.from() > from {`  
  running over 60 s: test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_27_recognizes_identical_ranges, test_cm6_rangeset_28_skips_changes, test_cm6_rangeset_29_ignores_identical_sub_nodes (binary under 1 s unmutated)
- `src/rangeset.rs:1714:42` replace > with >= in SpanCursor<T>::next  
  `} else if self.cursor.from() > from {`  
  running over 60 s: test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_27_recognizes_identical_ranges, test_cm6_rangeset_28_skips_changes (binary under 1 s unmutated)
- `src/rangeset.rs:1834:16` replace > with < in compare  
  `if end > end_b {`  
  running over 60 s: test_cm6_rangeset_28_skips_changes, test_cm6_rangeset_29_ignores_identical_sub_nodes (binary under 1 s unmutated)
- `src/rangeset.rs:1834:16` replace > with == in compare  
  `if end > end_b {`  
  running over 60 s: test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_27_recognizes_identical_ranges, test_cm6_rangeset_28_skips_changes (binary under 1 s unmutated)

### U4 state: `crates/ferrum-state/src/transaction.rs` (4)
- `src/transaction.rs:740:5` replace join_ranges -> Vec<usize> with vec![0]  
  `let mut result: Vec<usize> = Vec::new();`  
  running over 60 s: test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/transaction.rs:740:5` replace join_ranges -> Vec<usize> with vec![1]  
  `let mut result: Vec<usize> = Vec::new();`  
  running over 60 s: test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/transaction.rs:747:16` replace += with *= in join_ranges  
  `ia += 2;`  
  running over 60 s: test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/transaction.rs:751:16` replace += with *= in join_ranges  
  `ib += 2;`  
  running over 60 s: test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)

## timeout (0)
