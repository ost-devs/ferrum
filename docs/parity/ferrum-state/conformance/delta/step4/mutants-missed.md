# Mutants no check killed, ferrum-state (tools/conf_check.py mutants-missed)

Each `missed` mutant goes to its unit's verifier: a behavior no check forbids (a finding, with the input that shows the
difference) or a mutant equivalent to the code (with the reason).
A timeout is sorted by `docs/workflow/conformance.md` §2 (M26): run again at about thirty times the unmutated test run, it is `hang` (caught by a hang, counted apart) when its
log shows a test still running after a minute whose test binary finished in under a second unmutated; a `timeout` left
here is run once more at ten times that limit (the second --rerun), and one that times out there too is `hang`.

## missed (82)

### U1 text: `crates/ferrum-state/src/char.rs` (1)
- `src/char.rs:72:29` replace && with || in breaks_without_extending  
  `let kept = prev == '\r' && next == '\n'`

### U1 text: `crates/ferrum-state/src/text.rs` (31)
- `src/text.rs:82:42` replace > with >= in append_text  
  `let piece: Arc<str> = if end > to || pos < from {`
- `src/text.rs:82:54` replace < with <= in append_text  
  `let piece: Arc<str> = if end > to || pos < from {`
- `src/text.rs:84:32` replace > with >= in append_text  
  `let b = if end > to { to - pos } else { line.len() };`
- `src/text.rs:112:15` replace > with == in checked_text_length  
  `if length > isize::MAX as usize {`
- `src/text.rs:112:15` replace > with >= in checked_text_length  
  `if length > isize::MAX as usize {`
- `src/text.rs:167:84` replace > with >= in Chunker::add  
  `} else if let (Tree::Leaf(leaf), true) = (&*child.node, self.current_lines > 0)`
- `src/text.rs:609:79` replace | with ^ in Text::decompose  
  `open & ((if pos <= from { OPEN_FROM } else { 0 }) | (if end >= to { OPEN_TO } else { 0 }));`
- `src/text.rs:681:74` replace | with ^ in Text::replace_general  
  `text.decompose(0, text.len() as isize, &mut parts, OPEN_FROM | OPEN_TO);`
- `src/text.rs:699:40` replace > with >= in Text::slice_string_into  
  `if pos > from && i > 0 {`
- `src/text.rs:702:29` replace < with <= in Text::slice_string_into  
  `if from < end && to > pos {`
- `src/text.rs:702:35` replace && with || in Text::slice_string_into  
  `if from < end && to > pos {`
- `src/text.rs:702:41` replace > with >= in Text::slice_string_into  
  `if from < end && to > pos {`
- `src/text.rs:715:40` replace > with >= in Text::slice_string_into  
  `if pos > from && i > 0 {`
- `src/text.rs:718:29` replace < with <= in Text::slice_string_into  
  `if from < end && to > pos {`
- `src/text.rs:718:35` replace && with || in Text::slice_string_into  
  `if from < end && to > pos {`
- `src/text.rs:718:41` replace > with >= in Text::slice_string_into  
  `if from < end && to > pos {`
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
- `src/text.rs:1149:24` replace > with >= in PartialCursor::next  
  `} else if skip > 0 {`
- `src/text.rs:1150:53` replace - with + in PartialCursor::next  
  `skip = min(skip, if backward { self.pos - self.from } else { self.to - self.pos });`
- `src/text.rs:1150:82` replace - with + in PartialCursor::next  
  `skip = min(skip, if backward { self.pos - self.from } else { self.to - self.pos });`

### U2 change: `crates/ferrum-state/src/change.rs` (10)
- `src/change.rs:842:21` replace < with <= in Of<'_>::flush  
  `if self.pos < length {`
- `src/change.rs:880:50` replace match guard s.is_empty() with false in Of<'_>::process  
  `Some(TextSpec::String(s)) if s.is_empty() => Text::empty(),`
- `src/change.rs:891:25` replace > with >= in Of<'_>::process  
  `if from > self.pos {`
- `src/change.rs:1068:31` delete - in map_set  
  `let mut inserted: isize = -1;`
- `src/change.rs:1107:47` replace < with <= in map_set  
  `} else if b.ins == 0 && b.len < left {`
- `src/change.rs:1250:21` replace < with <= in SectionIter<'a>::len2  
  `if self.ins < 0 { self.len } else { self.ins }`
- `src/change.rs:1269:18` replace >= with < in SectionIter<'a>::text_bit  
  `if index >= self.inserted.len() as isize && len == 0 {`
- `src/change.rs:1269:50` replace && with || in SectionIter<'a>::text_bit  
  `if index >= self.inserted.len() as isize && len == 0 {`
- `src/change.rs:1269:57` replace == with != in SectionIter<'a>::text_bit  
  `if index >= self.inserted.len() as isize && len == 0 {`
- `src/change.rs:1294:22` replace += with -= in SectionIter<'a>::forward  
  `self.off += len;`

### U2 change: `crates/ferrum-state/src/selection.rs` (8)
- `src/selection.rs:136:45` replace > with >= in SelectionRange::extend  
  `let head = if from.abs_diff(anchor) > to.abs_diff(anchor) { from } else { to };`
- `src/selection.rs:172:32` replace || with && in SelectionRange::from_json  
  `if !anchor.is_number() || !head.is_number() {`
- `src/selection.rs:362:76` replace < with <= in EditorSelection::create  
  `if if range.is_empty() { range.from <= pos } else { range.from < pos } {`
- `src/selection.rs:380:53` replace | with ^ in EditorSelection::cursor  
  `SelectionRange::create(pos, pos, assoc_flag | bidi_flags(bidi_level), goal_column)`
- `src/selection.rs:397:29` replace < with <= in EditorSelection::range  
  `assoc = if head < anchor { 1 } else { -1 };`
- `src/selection.rs:400:31` replace < with <= in EditorSelection::range  
  `flags |= if assoc < 0 { ASSOC_BEFORE } else { ASSOC_AFTER };`
- `src/selection.rs:402:17` replace < with <= in EditorSelection::range  
  `if head < anchor {`
- `src/selection.rs:403:56` replace | with ^ in EditorSelection::range  
  `SelectionRange::create(head, anchor, flags | INVERTED, goal_column)`

### U3 rangeset: `crates/ferrum-state/src/rangeset.rs` (16)
- `src/rangeset.rs:169:9` replace RangeComparator::bound_change with ()  
  `let _ = pos;`
- `src/rangeset.rs:473:38` replace || with && in Chunk<T>::map  
  `if new_from > new_to || new_from == new_to && start_side > 0 && end_side <= 0 {`
- `src/rangeset.rs:711:32` replace < with <= in update_layer  
  `&& cur.chunk_index < this.chunk.len()`
- `src/rangeset.rs:754:55` delete - in map_layer  
  `chunk_pos.push(changes.map_pos(start, -1));`
- `src/rangeset.rs:762:31` delete - in map_layer  
  `_ => (-1, -1),`
- `src/rangeset.rs:997:78` replace > with >= in RangeSet<T>::spans  
  `return (open_ranges + if cursor.point.is_some() && cursor.to > to { 1 } else { 0 }) as usize;`
- `src/rangeset.rs:1209:50` replace + with * in RangeSetBuilder<T>::add_chunk  
  `self.last_from = chunk.from[last] as i64 + from_i;`
- `src/rangeset.rs:1209:50` replace + with - in RangeSetBuilder<T>::add_chunk  
  `self.last_from = chunk.from[last] as i64 + from_i;`
- `src/rangeset.rs:1210:46` replace + with - in RangeSetBuilder<T>::add_chunk  
  `self.last_to = chunk.to[last] as i64 + from_i;`
- `src/rangeset.rs:1292:55` delete - in find_shared_chunks  
  `Some(diff) => diff.map_pos(known, -1),`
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

### U4 state: `crates/ferrum-state/src/state.rs` (6)
- `src/state.rs:352:51` delete - in EditorState::change_by_range  
  `ranges.push(result.range.map(&map_by, -1));`
- `src/state.rs:731:70` delete - in EditorState::char_categorizer  
  `let chars = self.language_data_at::<String>("wordChars", at, -1);`
- `src/state.rs:752:21` replace > with >= in EditorState::word_at  
  `while start > 0 {`
- `src/state.rs:759:19` replace < with <= in EditorState::word_at  
  `while end < length {`
- `src/state.rs:817:5` replace check_boundaries with ()  
  `for range in selection.ranges() {`
- `src/state.rs:1008:21` delete match arm ExtensionKind::List(more) in EditorState::apply_transaction  
  `ExtensionKind::List(more) => list.extend(more.iter().cloned()),`

### U4 state: `crates/ferrum-state/src/transaction.rs` (2)
- `src/transaction.rs:492:36` replace > with >= in Transaction::is_user_event  
  `|| e.len() > event.len() && e.starts_with(event) && e.as_bytes()[event.len()] == b'.')`
- `src/transaction.rs:757:26` replace < with <= in join_ranges  
  `if *last < to {`

### crate-wide: `crates/ferrum-state/src/__test.rs` (3)
- `src/__test.rs:48:5` replace same_config -> bool with true  
  `Arc::ptr_eq(&a.inner.config, &b.inner.config)`
- `src/__test.rs:136:9` replace Chunk<T>::is_empty -> bool with false  
  `self.chunk.value.is_empty()`
- `src/__test.rs:136:9` replace Chunk<T>::is_empty -> bool with true  
  `self.chunk.value.is_empty()`

## hang (63)

### U1 text: `crates/ferrum-state/src/text.rs` (6)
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
- `src/text.rs:1271:9` replace TextIterator::done -> bool with false  
  `match &self.cursor {`  
  running over 60 s: test_cm6_text_17_is_iterable, test_cm6_text_18_is_iterable_in_reverse, test_cm6_text_20_is_partially_iterable, test_cm6_text_21_is_partially_iterable_in_reverse (binary under 1 s unmutated)

### U2 change: `crates/ferrum-state/src/change.rs` (35)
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
- `src/change.rs:1021:11` replace += with *= in iter_changes  
  `i += 2;`  
  running over 60 s: test_cm6_change_29_can_apply_change_sets, test_cm6_change_30_can_apply_composed_sets, test_cm6_change_31_can_clip_inserted_strings_on_compose, test_cm6_change_32_can_apply_mapped_sets (binary under 1 s unmutated)
- `src/change.rs:1040:19` replace += with -= in iter_changes  
  `i += 2;`  
  running over 60 s: test_cm6_change_32_can_apply_mapped_sets (binary under 1 s unmutated)
- `src/change.rs:1077:25` replace >= with < in map_set  
  `} else if b.ins >= 0`  
  running over 60 s: test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace, test_cm6_change_14_joins_deletions, test_cm6_change_18_drops_duplicate_deletion, test_cm6_change_19_handles_overlapping_replaces (binary under 1 s unmutated)
- `src/change.rs:1078:13` replace && with || in map_set  
  `&& (a.ins < 0 || inserted == a.i as isize || a.off == 0 && (b.len < a.len || b.len == a.len && !before))`  
  running over 60 s: test_cm6_change_09_can_map_over_an_insertion, test_cm6_change_10_can_map_over_a_deletion, test_cm6_change_11_orders_insertions, test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace (binary under 1 s unmutated)
- `src/change.rs:1078:27` replace || with && in map_set  
  `&& (a.ins < 0 || inserted == a.i as isize || a.off == 0 && (b.len < a.len || b.len == a.len && !before))`  
  running over 60 s: test_cm6_change_14_joins_deletions, test_cm6_change_18_drops_duplicate_deletion, test_cm6_change_19_handles_overlapping_replaces, test_cm6_change_28_can_create_change_sets (binary under 1 s unmutated)
- `src/change.rs:1078:39` replace == with != in map_set  
  `&& (a.ins < 0 || inserted == a.i as isize || a.off == 0 && (b.len < a.len || b.len == a.len && !before))`  
  running over 60 s: test_cm6_change_14_joins_deletions, test_cm6_change_16_keeps_replacements, test_cm6_change_28_can_create_change_sets, test_cm6_change_37_compose_produces_the_same_result_as_individual_changes (binary under 1 s unmutated)
- `src/change.rs:1078:55` replace || with && in map_set  
  `&& (a.ins < 0 || inserted == a.i as isize || a.off == 0 && (b.len < a.len || b.len == a.len && !before))`  
  running over 60 s: test_cm6_change_14_joins_deletions, test_cm6_change_16_keeps_replacements, test_cm6_change_18_drops_duplicate_deletion, test_cm6_change_28_can_create_change_sets (binary under 1 s unmutated)
- `src/change.rs:1082:23` replace != with == in map_set  
  `while len != 0 {`  
  running over 60 s: test_cm6_change_09_can_map_over_an_insertion, test_cm6_change_11_orders_insertions, test_cm6_change_13_can_handle_changes_after, test_cm6_change_16_keeps_replacements (binary under 1 s unmutated)
- `src/change.rs:1099:25` replace >= with < in map_set  
  `} else if a.ins >= 0 {`  
  running over 60 s: test_cm6_change_15_keeps_insertions_in_deletions, test_cm6_change_19_handles_overlapping_replaces (binary under 1 s unmutated)
- `src/change.rs:1101:24` replace != with == in map_set  
  `while left != 0 {`  
  running over 60 s: test_cm6_change_11_orders_insertions, test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace, test_cm6_change_13_can_handle_changes_after, test_cm6_change_14_joins_deletions (binary under 1 s unmutated)
- `src/change.rs:1102:26` replace == with != in map_set  
  `if b.ins == -1 {`  
  running over 60 s: test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace, test_cm6_change_13_can_handle_changes_after, test_cm6_change_14_joins_deletions, test_cm6_change_16_keeps_replacements (binary under 1 s unmutated)
- `src/change.rs:1102:29` delete - in map_set  
  `if b.ins == -1 {`  
  running over 60 s: test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace, test_cm6_change_13_can_handle_changes_after, test_cm6_change_14_joins_deletions, test_cm6_change_16_keeps_replacements (binary under 1 s unmutated)
- `src/change.rs:1152:25` replace == with != in compose_sets  
  `} else if a.ins == 0 {`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1156:30` replace && with || in compose_sets  
  `} else if b.len == 0 && !b.done() {`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1156:33` delete ! in compose_sets  
  `} else if b.len == 0 && !b.done() {`  
  running over 60 s: test_cm6_change_08_throws_for_inconsistent_lengths (binary under 1 s unmutated)
- `src/change.rs:1163:28` replace || with && in compose_sets  
  `} else if a.done() || b.done() {`  
  running over 60 s: test_cm6_change_08_throws_for_inconsistent_lengths (binary under 1 s unmutated)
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
- `src/change.rs:1250:9` replace SectionIter<'a>::len2 -> isize with -1  
  `if self.ins < 0 { self.len } else { self.ins }`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1250:9` replace SectionIter<'a>::len2 -> isize with 0  
  `if self.ins < 0 { self.len } else { self.ins }`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1250:21` replace < with == in SectionIter<'a>::len2  
  `if self.ins < 0 { self.len } else { self.ins }`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1250:21` replace < with > in SectionIter<'a>::len2  
  `if self.ins < 0 { self.len } else { self.ins }`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1290:9` replace SectionIter<'a>::forward with ()  
  `if len == self.len {`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1290:16` replace == with != in SectionIter<'a>::forward  
  `if len == self.len {`  
  running over 60 s: test_cm6_change_09_can_map_over_an_insertion, test_cm6_change_10_can_map_over_a_deletion, test_cm6_change_11_orders_insertions, test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace (binary under 1 s unmutated)

### U3 rangeset: `crates/ferrum-state/src/rangeset.rs` (18)
- `src/rangeset.rs:412:26` replace + with - in Chunk<T>::find_index  
  `lo = mid + 1;`  
  running over 60 s: helper_mk_and_check_set, test_cm6_rangeset_01_divides_a_set_into_chunks_and_layers, test_cm6_rangeset_04_can_add_a_large_amount_of_ranges, test_cm6_rangeset_05_can_filter_ranges (binary under 1 s unmutated)
- `src/rangeset.rs:430:15` replace += with *= in Chunk<T>::between  
  `i += 1;`  
  running over 60 s: helper_mk_and_check_set, test_cm6_rangeset_01_divides_a_set_into_chunks_and_layers, test_cm6_rangeset_04_can_add_a_large_amount_of_ranges, test_cm6_rangeset_05_can_filter_ranges (binary under 1 s unmutated)
- `src/rangeset.rs:507:27` replace -= with /= in Chunk<T>::map  
  `j -= 1;`  
  running over 60 s: test_cm6_rangeset_19_rearranges_points_that_change_order, test_cm6_rangeset_21_spills_ranges_that_mapping_puts_out_of_order, test_cm6_rangeset_22_rearranges_a_point_that_moves_before_several_others, test_cm6_rangeset_23_keeps_chunk_offsets_relative_when_reordering_points (binary under 1 s unmutated)
- `src/rangeset.rs:996:26` replace > with == in RangeSet<T>::spans  
  `if cursor.to > to {`  
  running over 60 s: test_cm6_rangeset_35_separates_the_range_in_covering_spans, test_cm6_rangeset_39_doesn_t_get_confused_by_same_place_points, test_cm6_rangeset_42_omits_points_that_are_covered_by_the_previous_point (binary under 1 s unmutated)
- `src/rangeset.rs:1368:30` replace += with *= in LayerCursor<T>::goto_inner  
  `self.chunk_index += 1;`  
  running over 60 s: test_cm6_rangeset_29_ignores_identical_sub_nodes, test_cm6_rangeset_30_ignores_changes_in_points, test_cm6_rangeset_33_can_handle_multiple_changes, test_cm6_rangeset_34_reports_point_decorations_with_different_cover (binary under 1 s unmutated)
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

## timeout (14)

### U1 text: `crates/ferrum-state/src/char.rs` (5)
- `src/char.rs:88:5` replace cluster_break -> usize with 0  
  `if !include_extending {`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s
- `src/char.rs:88:5` replace cluster_break -> usize with 1  
  `if !include_extending {`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s
- `src/char.rs:96:28` delete ! in cluster_break  
  `Ok(Some(b)) if !removed_by_tailoring(s, b) => return b,`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s
- `src/char.rs:96:28` replace match guard !removed_by_tailoring(s, b) with false in cluster_break  
  `Ok(Some(b)) if !removed_by_tailoring(s, b) => return b,`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s
- `src/char.rs:107:5` replace removed_by_tailoring -> bool with true  
  `b < s.len() && char_before(s, b).is_some_and(|prev| zwj_joins(prev, char_at(s, b)))`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s

### U1 text: `crates/ferrum-state/src/column.rs` (2)
- `src/column.rs:39:15` replace += with *= in count_column  
  `i += 1;`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s
- `src/column.rs:39:15` replace += with -= in count_column  
  `i += 1;`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s

### U2 change: `crates/ferrum-state/src/change.rs` (1)
- `src/change.rs:1070:35` replace || with && in map_set  
  `if a.done() && b.len != 0 || b.done() && a.len != 0 {`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s

### U3 rangeset: `crates/ferrum-state/src/rangeset.rs` (4)
- `src/rangeset.rs:943:26` replace > with < in RangeSet<T>::eq  
  `if side_a.to > to as i128 {`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s
- `src/rangeset.rs:943:26` replace > with == in RangeSet<T>::eq  
  `if side_a.to > to as i128 {`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s
- `src/rangeset.rs:1418:38` replace += with *= in LayerCursor<T>::set_range_index  
  `self.chunk_index += 1;`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s
- `src/rangeset.rs:1418:38` replace += with -= in LayerCursor<T>::set_range_index  
  `self.chunk_index += 1;`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s

### U4 state: `crates/ferrum-state/src/transaction.rs` (2)
- `src/transaction.rs:644:9` replace StateCells::builder -> Option<ThreadId> with None  
  `*self.builder.lock().unwrap_or_else(PoisonError::into_inner)`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s
- `src/transaction.rs:648:9` replace StateCells::set_builder -> Option<ThreadId> with None  
  `std::mem::replace(&mut *self.builder.lock().unwrap_or_else(PoisonError::into_inner), builder)`  
  running over 60 s: replay_fixtures; no test of a binary under 1 s: run again at 3,000 s
