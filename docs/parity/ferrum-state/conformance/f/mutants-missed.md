# Mutants no check killed, ferrum-state (tools/conf_check.py mutants-missed)

Each `missed` mutant goes to its unit's verifier: a behavior no check forbids (a finding, with the input that shows the
difference) or a mutant equivalent to the code (with the reason).
A timeout is sorted by `docs/workflow/conformance.md` §2 (M26): run again at about thirty times the unmutated test run, it is `hang` (caught by a hang, counted apart) when its
log shows a test still running after a minute whose test binary finished in under a second unmutated; a `timeout` left
here is run once more at ten times that limit (the second --rerun), and one that times out there too is `hang`.

## missed (66)

### U1 text: `crates/ferrum-state/src/text.rs` (25)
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
- `src/text.rs:604:79` replace | with ^ in Text::decompose  
  `open & ((if pos <= from { OPEN_FROM } else { 0 }) | (if end >= to { OPEN_TO } else { 0 }));`
- `src/text.rs:676:74` replace | with ^ in Text::replace_general  
  `text.decompose(0, text.len() as isize, &mut parts, OPEN_FROM | OPEN_TO);`
- `src/text.rs:737:9` replace Text::scan_identical -> usize with 0  
  `let (Tree::Node(a), Tree::Node(b)) = (&*self.node, &*other.node) else { return 0 };`
- `src/text.rs:746:31` replace + with * in Text::scan_identical  
  `return length + ch_a.scan_identical(ch_b, forward);`
- `src/text.rs:746:31` replace + with - in Text::scan_identical  
  `return length + ch_a.scan_identical(ch_b, forward);`
- `src/text.rs:748:20` replace += with *= in Text::scan_identical  
  `length += ch_a.len() + 1;`
- `src/text.rs:748:34` replace + with * in Text::scan_identical  
  `length += ch_a.len() + 1;`
- `src/text.rs:748:34` replace + with - in Text::scan_identical  
  `length += ch_a.len() + 1;`
- `src/text.rs:760:38` replace || with && in <impl PartialEq for Text>::eq  
  `if other.len() != self.len() || other.lines() != self.lines() {`
- `src/text.rs:765:39` replace - with + in <impl PartialEq for Text>::eq  
  `let end = self.len() as isize - self.scan_identical(other, false) as isize;`
- `src/text.rs:773:45` replace || with && in <impl PartialEq for Text>::eq  
  `if a.line_break != b.line_break || a.done != b.done || a.value.as_str() != b.value.as_str() {`
- `src/text.rs:776:17` replace += with -= in <impl PartialEq for Text>::eq  
  `pos += a.value.as_str().len() as isize;`
- `src/text.rs:777:23` replace || with && in <impl PartialEq for Text>::eq  
  `if a.done || pos >= end {`
- `src/text.rs:1016:33` replace > with == in RawCursor::next_inner  
  `if skip > next.len() {`
- `src/text.rs:1016:33` replace > with >= in RawCursor::next_inner  
  `if skip > next.len() {`
- `src/text.rs:1036:17` replace < with <= in RawCursor::next  
  `if skip < 0 {`
- `src/text.rs:1098:17` replace > with == in PartialCursor::next_inner  
  `if skip > limit {`
- `src/text.rs:1098:17` replace > with >= in PartialCursor::next_inner  
  `if skip > limit {`
- `src/text.rs:1108:34` replace * with / in PartialCursor::next_inner  
  `self.pos += (len + skip) * if backward { -1 } else { 1 };`

### U2 change: `crates/ferrum-state/src/change.rs` (9)
- `src/change.rs:794:21` replace < with <= in Of<'_>::flush  
  `if self.pos < length {`
- `src/change.rs:832:50` replace match guard s.is_empty() with false in Of<'_>::process  
  `Some(TextSpec::String(s)) if s.is_empty() => Text::empty(),`
- `src/change.rs:843:25` replace > with >= in Of<'_>::process  
  `if from > self.pos {`
- `src/change.rs:901:53` replace < with <= in totals  
  `new_length = new_length.checked_add(if s[1] < 0 { s[0] } else { s[1] })?;`
- `src/change.rs:1029:31` delete - in map_set  
  `let mut inserted: isize = -1;`
- `src/change.rs:1068:47` replace < with <= in map_set  
  `} else if b.ins == 0 && b.len < left {`
- `src/change.rs:1212:21` replace < with <= in SectionIter<'a>::len2  
  `if self.ins < 0 { self.len } else { self.ins }`
- `src/change.rs:1231:18` replace >= with < in SectionIter<'a>::text_bit  
  `if index >= self.inserted.len() as isize && len == 0 {`
- `src/change.rs:1255:22` replace += with -= in SectionIter<'a>::forward  
  `self.off += len;`

### U2 change: `crates/ferrum-state/src/selection.rs` (1)
- `src/selection.rs:360:76` replace < with <= in EditorSelection::create  
  `if if range.is_empty() { range.from <= pos } else { range.from < pos } {`

### U3 rangeset: `crates/ferrum-state/src/rangeset.rs` (22)
- `src/rangeset.rs:45:13` replace > with == in check_stored  
  `if from > isize::MAX as usize || to > isize::MAX as usize {`
- `src/rangeset.rs:45:13` replace > with >= in check_stored  
  `if from > isize::MAX as usize || to > isize::MAX as usize {`
- `src/rangeset.rs:45:41` replace > with >= in check_stored  
  `if from > isize::MAX as usize || to > isize::MAX as usize {`
- `src/rangeset.rs:167:9` replace RangeComparator::bound_change with ()  
  `let _ = pos;`
- `src/rangeset.rs:469:38` replace || with && in Chunk<T>::map  
  `if new_from > new_to || new_from == new_to && start_side > 0 && end_side <= 0 {`
- `src/rangeset.rs:545:9` replace <impl Drop for RangeSetInner<T>>::drop with ()  
  `let mut next = self.next_layer.inner.take();`
- `src/rangeset.rs:707:32` replace < with <= in update_layer  
  `&& cur.chunk_index < this.chunk.len()`
- `src/rangeset.rs:750:55` delete - in map_layer  
  `chunk_pos.push(changes.map_pos(start, -1));`
- `src/rangeset.rs:758:31` delete - in map_layer  
  `_ => (-1, -1),`
- `src/rangeset.rs:934:26` replace > with >= in RangeSet<T>::eq  
  `if side_a.to > to as i128 {`
- `src/rangeset.rs:987:78` replace > with >= in RangeSet<T>::spans  
  `return (open_ranges + if cursor.point.is_some() && cursor.to > to { 1 } else { 0 }) as usize;`
- `src/rangeset.rs:1199:50` replace + with * in RangeSetBuilder<T>::add_chunk  
  `self.last_from = chunk.from[last] as i64 + from_i;`
- `src/rangeset.rs:1199:50` replace + with - in RangeSetBuilder<T>::add_chunk  
  `self.last_from = chunk.from[last] as i64 + from_i;`
- `src/rangeset.rs:1200:46` replace + with - in RangeSetBuilder<T>::add_chunk  
  `self.last_to = chunk.to[last] as i64 + from_i;`
- `src/rangeset.rs:1245:9` replace <impl Drop for RangeSetBuilder<T>>::drop with ()  
  `let mut next = self.next_layer.take();`
- `src/rangeset.rs:1282:55` delete - in find_shared_chunks  
  `Some(diff) => diff.map_pos(known, -1),`
- `src/rangeset.rs:1368:45` replace < with <= in LayerCursor<T>::goto_inner  
  `if !forward || self.range_index < range_index {`
- `src/rangeset.rs:1454:39` replace >> with << in HeapCursor<T>::goto  
  `for i in (0..=self.heap.len() >> 1).rev() {`
- `src/rangeset.rs:1464:39` replace >> with << in HeapCursor<T>::forward  
  `for i in (0..=self.heap.len() >> 1).rev() {`
- `src/rangeset.rs:1534:88` delete - in CursorKind<T>::from_sets  
  `CursorKind::Heap(HeapCursor { heap, layers, from: 0, to: 0, value: None, rank: -1 })`
- `src/rangeset.rs:1753:34` replace > with >= in SpanCursor<T>::active_for_point  
  `if self.active_to[i] > to || self.active_to[i] == to && self.active[i].end_side() >= point_end_side {`
- `src/rangeset.rs:1753:66` replace && with || in SpanCursor<T>::active_for_point  
  `if self.active_to[i] > to || self.active_to[i] == to && self.active[i].end_side() >= point_end_side {`

### U4 state: `crates/ferrum-state/src/facet.rs` (5)
- `src/facet.rs:110:72` delete field is_static from struct FacetConfig expression  
  `let init_field = Facet::define_with_id(builtin_id(), FacetConfig { is_static: true, ..FacetConfig::default() });`
- `src/facet.rs:1115:69` replace | with ^ in Configuration::resolve  
  `address.insert(facet.id, (static_values.len() << 1) | 1);`
- `src/facet.rs:1142:25` delete match arm ProviderValue::Static(value) in Configuration::resolve  
  `ProviderValue::Static(value) => {`
- `src/facet.rs:1143:77` replace | with ^ in Configuration::resolve  
  `address.insert(p.id, (static_values.len() << 1) | 1);`
- `src/facet.rs:1299:27` replace | with ^ in ensure_addr  
  `let status = COMPUTED | changed;`

### U4 state: `crates/ferrum-state/src/state.rs` (2)
- `src/state.rs:94:42` replace % with / in Absent::default_of  
  `let mut node = &buckets[facet.id % ABSENT_BUCKETS];`
- `src/state.rs:960:21` delete match arm ExtensionKind::List(more) in EditorState::apply_transaction  
  `ExtensionKind::List(more) => list.extend(more.iter().cloned()),`

### U4 state: `crates/ferrum-state/src/transaction.rs` (2)
- `src/transaction.rs:577:19` delete - in now  
  `Err(e) => -(e.duration().as_millis() as i64),`
- `src/transaction.rs:735:26` replace < with <= in join_ranges  
  `if *last < to {`

## hang (78)

### U1 text: `crates/ferrum-state/src/char.rs` (7)
- `src/char.rs:84:24` replace + with * in is_extending_char  
  `from = mid + 1;`  
  running over 60 s: char::tests::prev_cluster_break_is_cm6s_loop, char::tests::the_table_decodes_as_the_package_decodes_it (binary under 1 s unmutated)
- `src/char.rs:84:24` replace + with - in is_extending_char  
  `from = mid + 1;`  
  running over 60 s: char::tests::prev_cluster_break_is_cm6s_loop, char::tests::the_table_decodes_as_the_package_decodes_it (binary under 1 s unmutated)
- `src/char.rs:124:5` replace cluster_break -> usize with 0  
  `if forward { next_cluster_break(s, pos, include_extending) } else { prev_cluster_break(s, pos, include_extending) }`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/char.rs:124:5` replace cluster_break -> usize with 1  
  `if forward { next_cluster_break(s, pos, include_extending) } else { prev_cluster_break(s, pos, include_extending) }`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/char.rs:131:5` replace next_cluster_break -> usize with 0  
  `if pos == s.len() {`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/char.rs:155:17` replace += with -= in next_cluster_break  
  `pos += next.len_utf8();`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/char.rs:174:25` replace - with / in prev_cluster_break  
  `let start = end - c.len_utf8();`  
  running over 60 s: char::tests::prev_cluster_break_is_cm6s_loop (binary under 1 s unmutated)

### U1 text: `crates/ferrum-state/src/column.rs` (2)
- `src/column.rs:37:15` replace += with *= in count_column  
  `i += 1;`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/column.rs:37:15` replace += with -= in count_column  
  `i += 1;`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures

### U1 text: `crates/ferrum-state/src/text.rs` (5)
- `src/text.rs:967:9` replace RawCursor::next_inner with ()  
  `let forward = dir == IterDirection::Forward;`  
  running over 60 s: test_cm6_text_14_can_be_compared, test_cm6_text_15_can_be_compared_despite_different_tree_shape, test_cm6_text_16_can_compare_small_documents, test_cm6_text_17_is_iterable (binary under 1 s unmutated)
- `src/text.rs:1021:52` replace -= with += in RawCursor::next_inner  
  `self.offsets[last] -= 1;`  
  running over 60 s: test_cm6_text_18_is_iterable_in_reverse (binary under 1 s unmutated)
- `src/text.rs:1021:52` replace -= with /= in RawCursor::next_inner  
  `self.offsets[last] -= 1;`  
  running over 60 s: test_cm6_text_18_is_iterable_in_reverse (binary under 1 s unmutated)
- `src/text.rs:1035:9` replace RawCursor::next with ()  
  `let mut skip = skip;`  
  running over 60 s: test_cm6_text_14_can_be_compared, test_cm6_text_15_can_be_compared_despite_different_tree_shape, test_cm6_text_16_can_compare_small_documents, test_cm6_text_17_is_iterable (binary under 1 s unmutated)
- `src/text.rs:1056:17` replace -= with /= in step  
  `*offset -= 1;`  
  running over 60 s: test_cm6_text_18_is_iterable_in_reverse (binary under 1 s unmutated)

### U2 change: `crates/ferrum-state/src/change.rs` (36)
- `src/change.rs:730:27` replace < with <= in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:730:27` replace < with == in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:730:27` replace < with > in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:730:34` replace || with && in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:730:49` replace && with || in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:730:61` replace == with != in ChangeSet::filter  
  `while pos < next || pos == next && iter.len == 0 {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:753:27` replace < with <= in ChangeSet::filter  
  `while pos < end {`  
  running over 60 s: test_cm6_state_21_can_split_changes, test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/change.rs:874:20` replace += with *= in split_lines  
  `_ => i += 1,`  
  running over 60 s: test_cm6_change_28_can_create_change_sets, test_cm6_change_29_can_apply_change_sets, test_cm6_change_30_can_apply_composed_sets, test_cm6_change_31_can_clip_inserted_strings_on_compose (binary under 1 s unmutated)
- `src/change.rs:984:11` replace += with *= in iter_changes  
  `i += 2;`  
  running over 60 s: test_cm6_change_29_can_apply_change_sets, test_cm6_change_30_can_apply_composed_sets, test_cm6_change_31_can_clip_inserted_strings_on_compose, test_cm6_change_32_can_apply_mapped_sets (binary under 1 s unmutated)
- `src/change.rs:1001:19` replace += with -= in iter_changes  
  `i += 2;`  
  running over 60 s: test_cm6_change_32_can_apply_mapped_sets (binary under 1 s unmutated)
- `src/change.rs:1031:35` replace || with && in map_set  
  `if a.done() && b.len != 0 || b.done() && a.len != 0 {`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/change.rs:1038:25` replace >= with < in map_set  
  `} else if b.ins >= 0`  
  running over 60 s: test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace, test_cm6_change_14_joins_deletions, test_cm6_change_18_drops_duplicate_deletion, test_cm6_change_19_handles_overlapping_replaces (binary under 1 s unmutated)
- `src/change.rs:1039:13` replace && with || in map_set  
  `&& (a.ins < 0 || inserted == a.i as isize || a.off == 0 && (b.len < a.len || b.len == a.len && !before))`  
  running over 60 s: test_cm6_change_09_can_map_over_an_insertion, test_cm6_change_10_can_map_over_a_deletion, test_cm6_change_11_orders_insertions, test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace (binary under 1 s unmutated)
- `src/change.rs:1039:27` replace || with && in map_set  
  `&& (a.ins < 0 || inserted == a.i as isize || a.off == 0 && (b.len < a.len || b.len == a.len && !before))`  
  running over 60 s: test_cm6_change_14_joins_deletions, test_cm6_change_18_drops_duplicate_deletion, test_cm6_change_19_handles_overlapping_replaces, test_cm6_change_28_can_create_change_sets (binary under 1 s unmutated)
- `src/change.rs:1039:39` replace == with != in map_set  
  `&& (a.ins < 0 || inserted == a.i as isize || a.off == 0 && (b.len < a.len || b.len == a.len && !before))`  
  running over 60 s: test_cm6_change_14_joins_deletions, test_cm6_change_16_keeps_replacements, test_cm6_change_28_can_create_change_sets, test_cm6_change_37_compose_produces_the_same_result_as_individual_changes (binary under 1 s unmutated)
- `src/change.rs:1039:55` replace || with && in map_set  
  `&& (a.ins < 0 || inserted == a.i as isize || a.off == 0 && (b.len < a.len || b.len == a.len && !before))`  
  running over 60 s: test_cm6_change_14_joins_deletions, test_cm6_change_16_keeps_replacements, test_cm6_change_18_drops_duplicate_deletion, test_cm6_change_28_can_create_change_sets (binary under 1 s unmutated)
- `src/change.rs:1043:23` replace != with == in map_set  
  `while len != 0 {`  
  running over 60 s: test_cm6_change_09_can_map_over_an_insertion, test_cm6_change_11_orders_insertions, test_cm6_change_13_can_handle_changes_after, test_cm6_change_16_keeps_replacements (binary under 1 s unmutated)
- `src/change.rs:1060:25` replace >= with < in map_set  
  `} else if a.ins >= 0 {`  
  running over 60 s: test_cm6_change_15_keeps_insertions_in_deletions, test_cm6_change_19_handles_overlapping_replaces (binary under 1 s unmutated)
- `src/change.rs:1062:24` replace != with == in map_set  
  `while left != 0 {`  
  running over 60 s: test_cm6_change_11_orders_insertions, test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace, test_cm6_change_13_can_handle_changes_after, test_cm6_change_14_joins_deletions (binary under 1 s unmutated)
- `src/change.rs:1063:26` replace == with != in map_set  
  `if b.ins == -1 {`  
  running over 60 s: test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace, test_cm6_change_13_can_handle_changes_after, test_cm6_change_14_joins_deletions, test_cm6_change_16_keeps_replacements (binary under 1 s unmutated)
- `src/change.rs:1063:29` delete - in map_set  
  `if b.ins == -1 {`  
  running over 60 s: test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace, test_cm6_change_13_can_handle_changes_after, test_cm6_change_14_joins_deletions, test_cm6_change_16_keeps_replacements (binary under 1 s unmutated)
- `src/change.rs:1114:25` replace == with != in compose_sets  
  `} else if a.ins == 0 {`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1118:30` replace && with || in compose_sets  
  `} else if b.len == 0 && !b.done() {`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1118:33` delete ! in compose_sets  
  `} else if b.len == 0 && !b.done() {`  
  running over 60 s: test_cm6_change_08_throws_for_inconsistent_lengths (binary under 1 s unmutated)
- `src/change.rs:1125:28` replace || with && in compose_sets  
  `} else if a.done() || b.done() {`  
  running over 60 s: test_cm6_change_08_throws_for_inconsistent_lengths (binary under 1 s unmutated)
- `src/change.rs:1196:9` replace SectionIter<'a>::next with ()  
  `if self.i < self.sections.len() {`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1199:20` replace += with *= in SectionIter<'a>::next  
  `self.i += 2;`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1202:24` delete - in SectionIter<'a>::next  
  `self.ins = -2;`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1208:9` replace SectionIter<'a>::done -> bool with false  
  `self.ins == -2`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1208:21` delete - in SectionIter<'a>::done  
  `self.ins == -2`  
  running over 60 s: test_cm6_change_04_joins_adjacent_deletions, test_cm6_change_05_allows_a_delete_to_shadow_multiple_operations, test_cm6_change_06_can_handle_empty_sets, test_cm6_change_08_throws_for_inconsistent_lengths (binary under 1 s unmutated)
- `src/change.rs:1212:9` replace SectionIter<'a>::len2 -> isize with -1  
  `if self.ins < 0 { self.len } else { self.ins }`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1212:9` replace SectionIter<'a>::len2 -> isize with 0  
  `if self.ins < 0 { self.len } else { self.ins }`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1212:21` replace < with == in SectionIter<'a>::len2  
  `if self.ins < 0 { self.len } else { self.ins }`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1212:21` replace < with > in SectionIter<'a>::len2  
  `if self.ins < 0 { self.len } else { self.ins }`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1251:9` replace SectionIter<'a>::forward with ()  
  `if len == self.len {`  
  running over 60 s: test_cm6_change_01_can_compose_unrelated_changes, test_cm6_change_02_cancels_insertions_with_deletions, test_cm6_change_03_joins_adjacent_insertions, test_cm6_change_04_joins_adjacent_deletions (binary under 1 s unmutated)
- `src/change.rs:1251:16` replace == with != in SectionIter<'a>::forward  
  `if len == self.len {`  
  running over 60 s: test_cm6_change_09_can_map_over_an_insertion, test_cm6_change_10_can_map_over_a_deletion, test_cm6_change_11_orders_insertions, test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace (binary under 1 s unmutated)

### U3 rangeset: `crates/ferrum-state/src/rangeset.rs` (22)
- `src/rangeset.rs:408:26` replace + with - in Chunk<T>::find_index  
  `lo = mid + 1;`  
  running over 60 s: helper_mk_and_check_set, test_cm6_rangeset_01_divides_a_set_into_chunks_and_layers, test_cm6_rangeset_04_can_add_a_large_amount_of_ranges, test_cm6_rangeset_05_can_filter_ranges (binary under 1 s unmutated)
- `src/rangeset.rs:426:15` replace += with *= in Chunk<T>::between  
  `i += 1;`  
  running over 60 s: helper_mk_and_check_set, test_cm6_rangeset_01_divides_a_set_into_chunks_and_layers, test_cm6_rangeset_04_can_add_a_large_amount_of_ranges, test_cm6_rangeset_05_can_filter_ranges (binary under 1 s unmutated)
- `src/rangeset.rs:503:27` replace -= with /= in Chunk<T>::map  
  `j -= 1;`  
  running over 60 s: test_cm6_rangeset_19_rearranges_points_that_change_order, test_cm6_rangeset_21_spills_ranges_that_mapping_puts_out_of_order, test_cm6_rangeset_22_rearranges_a_point_that_moves_before_several_others, test_cm6_rangeset_23_keeps_chunk_offsets_relative_when_reordering_points (binary under 1 s unmutated)
- `src/rangeset.rs:934:26` replace > with < in RangeSet<T>::eq  
  `if side_a.to > to as i128 {`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/rangeset.rs:934:26` replace > with == in RangeSet<T>::eq  
  `if side_a.to > to as i128 {`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/rangeset.rs:986:26` replace > with == in RangeSet<T>::spans  
  `if cursor.to > to {`  
  running over 60 s: test_cm6_rangeset_35_separates_the_range_in_covering_spans, test_cm6_rangeset_39_doesn_t_get_confused_by_same_place_points, test_cm6_rangeset_42_omits_points_that_are_covered_by_the_previous_point (binary under 1 s unmutated)
- `src/rangeset.rs:1358:30` replace += with *= in LayerCursor<T>::goto_inner  
  `self.chunk_index += 1;`  
  running over 60 s: test_cm6_rangeset_29_ignores_identical_sub_nodes, test_cm6_rangeset_30_ignores_changes_in_points, test_cm6_rangeset_33_can_handle_multiple_changes, test_cm6_rangeset_34_reports_point_decorations_with_different_cover (binary under 1 s unmutated)
- `src/rangeset.rs:1408:38` replace += with *= in LayerCursor<T>::set_range_index  
  `self.chunk_index += 1;`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/rangeset.rs:1408:38` replace += with -= in LayerCursor<T>::set_range_index  
  `self.chunk_index += 1;`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/rangeset.rs:1499:38` replace << with >> in heap_bubble  
  `let mut child_index = (index << 1) + 1;`  
  running over 60 s: test_cm6_rangeset_16_shrinks_ranges, test_cm6_rangeset_19_rearranges_points_that_change_order, test_cm6_rangeset_21_spills_ranges_that_mapping_puts_out_of_order, test_cm6_rangeset_24_keeps_a_point_after_a_range_that_starts_before_it (binary under 1 s unmutated)
- `src/rangeset.rs:1499:44` replace + with * in heap_bubble  
  `let mut child_index = (index << 1) + 1;`  
  running over 60 s: test_cm6_rangeset_16_shrinks_ranges, test_cm6_rangeset_24_keeps_a_point_after_a_range_that_starts_before_it, test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges (binary under 1 s unmutated)
- `src/rangeset.rs:1499:44` replace + with - in heap_bubble  
  `let mut child_index = (index << 1) + 1;`  
  running over 60 s: test_cm6_rangeset_16_shrinks_ranges, test_cm6_rangeset_19_rearranges_points_that_change_order, test_cm6_rangeset_24_keeps_a_point_after_a_range_that_starts_before_it, test_cm6_rangeset_25_notices_added_ranges (binary under 1 s unmutated)
- `src/rangeset.rs:1504:25` replace += with -= in heap_bubble  
  `child_index += 1;`  
  running over 60 s: test_cm6_rangeset_21_spills_ranges_that_mapping_puts_out_of_order, test_cm6_rangeset_33_can_handle_multiple_changes, test_cm6_rangeset_38_orders_active_ranges_by_origin_set, test_cm6_rangeset_40_properly_resyncs_active_ranges_after_points (binary under 1 s unmutated)
- `src/rangeset.rs:1650:9` replace SpanCursor<T>::remove_active with ()  
  `self.active.remove(index);`  
  running over 60 s: test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_27_recognizes_identical_ranges, test_cm6_rangeset_28_skips_changes (binary under 1 s unmutated)
- `src/rangeset.rs:1662:15` replace += with *= in SpanCursor<T>::add_active  
  `i += 1;`  
  running over 60 s: test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_29_ignores_identical_sub_nodes, test_cm6_rangeset_33_can_handle_multiple_changes (binary under 1 s unmutated)
- `src/rangeset.rs:1676:9` replace SpanCursor<T>::next with ()  
  `let from = self.to;`  
  running over 60 s: test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_27_recognizes_identical_ranges, test_cm6_rangeset_28_skips_changes (binary under 1 s unmutated)
- `src/rangeset.rs:1689:38` replace > with == in SpanCursor<T>::next  
  `if self.active_to[a] > from {`  
  running over 60 s: test_cm6_rangeset_29_ignores_identical_sub_nodes, test_cm6_rangeset_30_ignores_changes_in_points, test_cm6_rangeset_33_can_handle_multiple_changes, test_cm6_rangeset_34_reports_point_decorations_with_different_cover (binary under 1 s unmutated)
- `src/rangeset.rs:1689:38` replace > with >= in SpanCursor<T>::next  
  `if self.active_to[a] > from {`  
  running over 60 s: test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_27_recognizes_identical_ranges, test_cm6_rangeset_28_skips_changes (binary under 1 s unmutated)
- `src/rangeset.rs:1704:42` replace > with == in SpanCursor<T>::next  
  `} else if self.cursor.from() > from {`  
  running over 60 s: test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_27_recognizes_identical_ranges, test_cm6_rangeset_28_skips_changes, test_cm6_rangeset_29_ignores_identical_sub_nodes (binary under 1 s unmutated)
- `src/rangeset.rs:1704:42` replace > with >= in SpanCursor<T>::next  
  `} else if self.cursor.from() > from {`  
  running over 60 s: test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_27_recognizes_identical_ranges, test_cm6_rangeset_28_skips_changes (binary under 1 s unmutated)
- `src/rangeset.rs:1822:16` replace > with < in compare  
  `if end > end_b {`  
  running over 60 s: test_cm6_rangeset_28_skips_changes, test_cm6_rangeset_29_ignores_identical_sub_nodes (binary under 1 s unmutated)
- `src/rangeset.rs:1822:16` replace > with == in compare  
  `if end > end_b {`  
  running over 60 s: test_cm6_rangeset_25_notices_added_ranges, test_cm6_rangeset_26_notices_deleted_ranges, test_cm6_rangeset_27_recognizes_identical_ranges, test_cm6_rangeset_28_skips_changes (binary under 1 s unmutated)

### U4 state: `crates/ferrum-state/src/transaction.rs` (6)
- `src/transaction.rs:628:9` replace StateCells::builder -> Option<ThreadId> with None  
  `*self.builder.lock().unwrap_or_else(PoisonError::into_inner)`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/transaction.rs:632:9` replace StateCells::set_builder -> Option<ThreadId> with None  
  `std::mem::replace(&mut *self.builder.lock().unwrap_or_else(PoisonError::into_inner), builder)`  
  a timeout again at the longer limit, counted as a hang (M26); running over 60 s: replay_fixtures
- `src/transaction.rs:718:5` replace join_ranges -> Vec<usize> with vec![0]  
  `let mut result: Vec<usize> = Vec::new();`  
  running over 60 s: test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/transaction.rs:718:5` replace join_ranges -> Vec<usize> with vec![1]  
  `let mut result: Vec<usize> = Vec::new();`  
  running over 60 s: test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/transaction.rs:725:16` replace += with *= in join_ranges  
  `ia += 2;`  
  running over 60 s: test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)
- `src/transaction.rs:729:16` replace += with *= in join_ranges  
  `ib += 2;`  
  running over 60 s: test_cm6_state_22_combines_filter_masks (binary under 1 s unmutated)

## timeout (0)
