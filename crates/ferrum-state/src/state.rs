//! The editor state: cm6's `state.ts` (`mirrors/cm6/state/src/state.ts`).

use std::any::Any;
use std::collections::HashMap;
use std::sync::atomic::AtomicU8;
use std::sync::{Arc, LazyLock, Mutex, OnceLock, PoisonError};
use std::thread::{self, ThreadId};

use crate::change::{ChangeSet, ChangeSpec, split_lines};
use crate::char::cluster_break;
use crate::charcategory::{CharCategory, make_categorizer};
use crate::error::Error;
use crate::extension::{self, ChangeFilter, LanguageDataProvider, TransactionExtender, TransactionFilter};
use crate::facet::{
    AnyValue, BUILTINS, COMPARTMENT_RECONFIGURE, ComputeMode, Configuration, Extension, ExtensionKind, Facet,
    FacetInner, FacetReader, StateField, UNRESOLVED, Val, down, ensure_addr, get_addr,
};
use crate::selection::{EditorSelection, SelectionRange, SelectionSpec, selection_in_document};
use crate::text::{Text, TextSpec, not_a_boundary};
use crate::transaction::{BuildTarget, StateEffect, Transaction, TransactionSpec, resolve_transaction};

/// The options of [`EditorState::create`]. Each default is cm6's.
///
/// cm6: EditorStateConfig
#[derive(Clone)]
pub struct EditorStateConfig {
    /// The document; a string is split on the configuration's line separator, or on `\r\n?|\n` (D2). Default: the
    /// empty string.
    ///
    /// cm6: EditorStateConfig.doc
    pub doc: TextSpec,
    /// The selection. Default: a cursor at the start of the document (`{anchor: 0}`).
    ///
    /// cm6: EditorStateConfig.selection
    pub selection: SelectionSpec,
    /// The extensions of the configuration. Default: none (the empty list).
    ///
    /// cm6: EditorStateConfig.extensions
    pub extensions: Extension,
}

impl Default for EditorStateConfig {
    fn default() -> EditorStateConfig {
        EditorStateConfig {
            doc: TextSpec::String(String::new()),
            selection: SelectionSpec::Single { anchor: 0, head: None },
            extensions: Extension::default(),
        }
    }
}

/// What a state holds: its configuration, document, selection and the value of every slot.
pub(crate) struct StateInner {
    pub(crate) config: Arc<Configuration>,
    pub(crate) doc: Text,
    pub(crate) selection: EditorSelection,
    /// The value of each dynamic slot, set once, when the slot is computed (cm6's `values`).
    pub(crate) values: Vec<OnceLock<Val>>,
    /// cm6's `status` of each dynamic slot.
    pub(crate) status: Vec<AtomicU8>,
    /// While the state is under construction: how its slots are computed and the values they start from (cm6's
    /// `computeSlot` and the `values` it is given, `state.ts:50-51`).
    building: Mutex<Option<Building>>,
    /// The facets read from this state without a provider in it, which keep alive the default each read returns.
    absent: Absent,
}

struct Building {
    mode: ComputeMode,
    start_values: Vec<Option<Val>>,
    /// The thread that builds the state, the only one on which its slots are computed (`design.md` §6).
    thread: ThreadId,
}

/// The facets read from a state without a provider in it, which keep alive the default each read returns: a facet's
/// default read from a state lives as long as the state. Append-only lists in buckets by facet id, allocated at the
/// first such read, so that a read costs what cm6's `facet.default` costs, whatever the number of facets read.
#[derive(Default)]
struct Absent {
    buckets: OnceLock<Box<[AbsentList; ABSENT_BUCKETS]>>,
}

const ABSENT_BUCKETS: usize = 64;

#[derive(Default)]
struct AbsentList {
    facet: OnceLock<Arc<FacetInner>>,
    next: OnceLock<Box<AbsentList>>,
}

impl Absent {
    fn default_of(&self, facet: &Arc<FacetInner>) -> &Val {
        let buckets = self.buckets.get_or_init(|| Box::new(std::array::from_fn(|_| AbsentList::default())));
        let mut node = &buckets[facet.id % ABSENT_BUCKETS];
        loop {
            let entry = node.facet.get_or_init(|| facet.clone());
            if Arc::ptr_eq(entry, facet) {
                return &entry.default;
            }
            node = node.next.get_or_init(Box::default);
        }
    }
}

/// What a [`EditorState::change_by_range`] callback returns for one range: the range after the changes, the changes
/// (in the coordinates of the start document) and effects. `range` is required ([`RangeChange::new`]); cm6's
/// `changes` and `effects` are optional, their default none, and are set with struct update syntax.
///
/// ferrum-only: cm6's anonymous result type of the changeByRange callback, see N17
#[derive(Clone)]
pub struct RangeChange {
    /// The range, in the coordinates of the document after this call's own changes.
    ///
    /// ferrum-only: cm6's range member of the changeByRange callback's result, see N17
    pub range: SelectionRange,
    /// The changes, in the coordinates of the start document.
    ///
    /// ferrum-only: cm6's changes member of the changeByRange callback's result, see N17
    pub changes: ChangeSpec,
    /// The effects.
    ///
    /// ferrum-only: cm6's effects member of the changeByRange callback's result, see N17
    pub effects: Vec<StateEffect>,
}

impl RangeChange {
    /// The result for `range` with no changes and no effects.
    ///
    /// ferrum-only: the constructor of the changeByRange callback's result with its required range, see N17
    pub fn new(range: SelectionRange) -> RangeChange {
        RangeChange { range, changes: ChangeSpec::default(), effects: Vec::new() }
    }
}

/// What [`EditorState::change_by_range`] returns: the merged changes, the new selection and the effects, a
/// transaction spec once converted with `into()`.
///
/// ferrum-only: cm6's anonymous result type of changeByRange, see N17
#[derive(Clone)]
pub struct ChangeByRange {
    /// The changes of every range, merged.
    ///
    /// ferrum-only: cm6's changes member of changeByRange's result, see N17
    pub changes: ChangeSet,
    /// The ranges returned, mapped and merged into a selection with the start selection's main index.
    ///
    /// ferrum-only: cm6's selection member of changeByRange's result, see N17
    pub selection: EditorSelection,
    /// The effects of every range, mapped.
    ///
    /// ferrum-only: cm6's effects member of changeByRange's result, see N17
    pub effects: Vec<StateEffect>,
}

impl From<ChangeByRange> for TransactionSpec {
    fn from(result: ChangeByRange) -> TransactionSpec {
        TransactionSpec {
            changes: ChangeSpec::Set(result.changes),
            selection: Some(SelectionSpec::Selection(result.selection)),
            effects: result.effects,
            ..TransactionSpec::default()
        }
    }
}

/// An editor state: a document, a selection and the values of the fields and facets of its configuration.
/// Immutable and cheap to clone; a new state is made by a [`Transaction`]. Every value is computed before the
/// constructor returns.
///
/// cm6: EditorState
#[derive(Clone)]
pub struct EditorState {
    pub(crate) inner: Arc<StateInner>,
}

impl EditorState {
    /// The document.
    ///
    /// cm6: EditorState.doc
    pub fn doc(&self) -> &Text {
        &self.inner.doc
    }

    /// The selection.
    ///
    /// cm6: EditorState.selection
    pub fn selection(&self) -> &EditorSelection {
        &self.inner.selection
    }

    /// The value of a field of the state. Two reads of an unchanged value give the same address (`design.md` §3).
    ///
    /// # Panics
    ///
    /// With `Field is not present in this state` ([`Error::FieldNotPresent`]) when the state does not have the
    /// field (`state.cm6.008.d1`). When the state's construction has not finished (a state a field's or facet's
    /// function was given while the state was built, during that build or after it panicked, `design.md` §6) and
    /// the field's value is not computed yet: with Ferrum's message `A state under construction is read from a thread
    /// that is not building it` on a thread other than the one that builds the state (`design.md` §5, §6), and on
    /// that thread with `Cyclic dependency between fields and/or facets` when the field's value is being computed: the
    /// read is made, directly or through other fields and facets, by a function computing the field's value, or that
    /// function panicked earlier in the state's build (`state.Facet.B10`).
    ///
    /// [`Error::FieldNotPresent`]: crate::error::Error::FieldNotPresent
    ///
    /// cm6: EditorState.field
    pub fn field<T: Send + Sync + 'static>(&self, field: &StateField<T>) -> &T {
        match self.try_field(field) {
            Some(value) => value,
            None => panic!("{}", Error::FieldNotPresent),
        }
    }

    /// The value of a field of the state, or `None` when the state does not have it: cm6's `field(f, false)`.
    ///
    /// # Panics
    ///
    /// When the state's construction has not finished (a state a field's or facet's function was given while the
    /// state was built, during that build or after it panicked, `design.md` §6) and the field's value is not computed
    /// yet: with Ferrum's message `A state under construction is read from a thread that is not building it` on a
    /// thread other than the one that builds the state (`design.md` §5, §6), and on that thread with `Cyclic
    /// dependency between fields and/or facets` when the field's value is being computed: the read is made, directly
    /// or through other fields and facets, by a function computing the field's value, or that function panicked
    /// earlier in the state's build (`state.Facet.B10`).
    ///
    /// ferrum-only: cm6's overload field(f, false) as a function of its own, see state.cm6.008.d1
    pub fn try_field<T: Send + Sync + 'static>(&self, field: &StateField<T>) -> Option<&T> {
        self.field_value(&field.erased()).map(|value| down::<T>(&**value))
    }

    /// A transaction that starts from this state, made from the specs. cm6's rest parameter is a slice.
    ///
    /// # Panics
    ///
    /// Where [`ChangeSet::of`] panics, for the changes of a spec that are not a [`ChangeSet`], given the length of the
    /// document the spec starts in (this state's document, or for a `sequential` spec the document the specs before
    /// it produce) and this state's line separator: among them with `A change cannot be longer than isize::MAX` when a
    /// part of those changes that `of` builds alone on that document, or the parts up to one composed, would have a
    /// new length above `isize::MAX`, though the result's may not (D17; `of`'s text says how it cuts them into parts).
    /// With `Selection points outside of document` for a range of the transaction's selection whose `to` is beyond
    /// the new document: only a range's `to` is compared, so a range [`EditorSelection::undirectional_range`] made
    /// with its `from` above its `to` may start beyond it (`state.EditorStateConfig.selection.B10`).
    ///
    /// With `Mismatched change set lengths` for a spec after the first whose changes
    /// are a [`ChangeSet`] whose length is not that of the document it starts in: for a `sequential` spec, the document
    /// the specs before it produce, onto whose changes it is composed (no check when either side holds no change, as
    /// cm6's `compose` returns the other side); for another spec, this state's document, over whose changes, those of
    /// the specs before it, it is mapped. Those changes start in this state's document unless the first spec's changes
    /// are a [`ChangeSet`] of another length, which a later spec that is not `sequential` then fails to match unless
    /// its changes are a [`ChangeSet`] of that same length (`state.cm6.098.d1`; cm6 `transaction.ts:343-349`,
    /// `mergeTransaction` `:310-320`). With matching lengths, the merge panics with that message where
    /// [`ChangeSet::compose`] and [`ChangeSet::map_desc`] do for an unchanged section of length 0. The merge also
    /// panics with `A change cannot be longer than isize::MAX` when the changes of the specs up to one, merged, would
    /// have a new length above `isize::MAX`, as two specs whose changes are each a [`ChangeSet`] of a length and new
    /// length near `isize::MAX` can (D17). The merged changes
    /// are not compared with this state's document: when their length is not its length (a [`ChangeSet`] of another
    /// length given as the first spec's changes, or as a `sequential` spec's after specs without changes, that no later
    /// spec rejects), `update` returns, and the transaction's [`new_doc`](Transaction::new_doc), and so its
    /// [`state`](Transaction::state), panic with `Applying change set to a document with the wrong length`.
    ///
    /// Where [`ChangeDesc::map_pos`] panics, with `Position <pos> is out of range for changeset of length <length>`,
    /// when a selection is mapped through changes whose start document it ends beyond, as a spec is merged into the
    /// specs before it: their selection, when the spec has changes and no selection, through the spec's changes (mapped
    /// over theirs unless the spec is `sequential`); or the spec's own selection, when the spec is not `sequential` and
    /// the specs before it have changes, through their changes mapped over the spec's, which start in the document the
    /// spec's changes produce. With `Position <pos> is not on a character boundary of the document` when a `sequential`
    /// spec's changes keep unchanged a part of a text the specs before it insert that starts or ends inside a character
    /// of that text (D1, Q173), `<pos>` being the position of that cut in the spec's own coordinates, the document the
    /// specs before it produce, and the first in document order when both ends of the part are inside characters; a
    /// position inside a character of this state's document is not checked by `update` (`design.md` §5).
    ///
    /// Where [`facet`](EditorState::facet) panics, on this state, for [`EditorState::TRANSACTION_EXTENDER`], and for
    /// [`EditorState::CHANGE_FILTER`] and [`EditorState::TRANSACTION_FILTER`] unless a spec's `filter` is false.
    ///
    /// [`ChangeDesc::map_pos`]: crate::ChangeDesc::map_pos
    ///
    /// cm6: EditorState.update
    /// cm6 deviation: a `sequential` spec's own effects are mapped through the identity of the document its changes produce, where cm6 maps them through that of the document before them: an own effect within the produced document and beyond the earlier one (after an insertion) is kept where cm6 panics, one beyond the produced document and within the earlier one (after a deletion) makes the effect type's `map` panic with `Position <pos> is out of range for changeset of length <length>` where cm6 keeps it, and the mapping given to that `map` has the produced document's length where cm6's has the earlier one's; for a `sequential` spec whose changes keep the length, a spec that is not `sequential`, an effect type without `map`, the spec's selection, the effects of the specs before it and what extenders add, the result is cm6's, see state.imp.015
    /// cm6 deviation: transaction extenders run once, after every transaction filter: when a filter returns specs, the extenders are not run on the transaction those specs resolve to, so each extender is called once and what it adds is in the transaction once, where cm6 calls it for each transaction such specs resolve to and again for the outer one, adding its effects and annotations each time, and a filter that runs after that one sees nothing the extenders add, where cm6's sees what they added in that inner pass; with filters that return a transaction, no filter, no extender, or a first spec whose `filter` is false, the result is cm6's, see state.imp.003
    pub fn update(&self, specs: &[TransactionSpec]) -> Transaction {
        resolve_transaction(self, specs, true, false)
    }

    /// A spec that replaces every selection range with `text`, leaving a cursor after it.
    ///
    /// # Panics
    ///
    /// With `Invalid change range <from> to <to> (in doc of length <length>)` for the first range of the selection
    /// whose `from` is above its `to`: a range [`EditorSelection::undirectional_range`] made with its ends in that
    /// order, which a state keeps when its `to` is within the document (`state.EditorStateConfig.selection.B10`),
    /// `<from>` and `<to>` being that range's `from` and `to` and `<length>` the length of this state's document, as
    /// UTF-8 offsets (D1). With
    /// `A change cannot be longer than isize::MAX` when the document that replacing one range with `text`, or every
    /// range up to one in the selection's order, would produce is longer than `isize::MAX` (D17).
    ///
    /// cm6: EditorState.replaceSelection
    pub fn replace_selection(&self, text: impl Into<TextSpec>) -> TransactionSpec {
        let text = match text.into() {
            TextSpec::String(s) => self.to_text(&s),
            TextSpec::Text(t) => t,
        };
        self.change_by_range(|range| RangeChange {
            changes: ChangeSpec::Change {
                from: range.from(),
                to: Some(range.to()),
                insert: Some(TextSpec::Text(text.clone())),
            },
            ..RangeChange::new(EditorSelection::cursor(range.from() + text.len(), -1, None, None))
        })
        .into()
    }

    /// Calls `f` for each selection range and merges the changes, ranges and effects it returns. `f` is called only
    /// before the call returns (D14).
    ///
    /// # Panics
    ///
    /// Where [`changes`](EditorState::changes) panics, for the changes `f` returns: with `Invalid change range <from>
    /// to <to> (in doc of length <length>)` for a change outside the document or with `from > to`, and with
    /// `Mismatched change set length (got <got>, expected <length>)` for a change set nested in a list whose length is
    /// not the document's. A change set `f` returns as its changes is taken as it is, whatever its length.
    ///
    /// When the selection has more than one range, the changes and the range `f` returns for each range are joined
    /// with those of the ranges before it, which panics:
    /// - with `Position <pos> is out of range for changeset of length <length>` for a range `f` returns that ends
    ///   beyond the document its changes produce, `<length>` being the new length of those changes;
    /// - with `Mismatched change set lengths` for a change set whose length is not the one of the change sets of the
    ///   ranges before it; when those are all empty, a range of a range before it that ends beyond that set's length
    ///   is mapped through the set first, and panics with the message above, `<length>` being that set's length;
    /// - with `Mismatched change set lengths` also for a set that holds an unchanged section of length 0, which only
    ///   [`ChangeSet::from_json`] reads, as the walk that joins it to the changes of the other ranges meets that
    ///   section once the other side's sections are all consumed, as at the end of the document
    ///   (`state.cm6.156.d2`);
    /// - with `A change cannot be longer than isize::MAX` when the changes of the ranges up to one, joined, would
    ///   produce a document longer than `isize::MAX` (D17).
    ///
    /// cm6: EditorState.changeByRange
    pub fn change_by_range(&self, mut f: impl FnMut(SelectionRange) -> RangeChange) -> ChangeByRange {
        let sel = self.selection();
        let result1 = f(sel.ranges()[0]);
        let mut changes = self.changes(result1.changes);
        let mut ranges = vec![result1.range];
        let mut effects = result1.effects;
        for i in 1..sel.ranges().len() {
            let result = f(sel.ranges()[i]);
            let new_changes = self.changes(result.changes);
            let new_mapped = new_changes.map(&changes, false);
            for range in ranges.iter_mut() {
                *range = range.map(&new_mapped, -1);
            }
            let map_by = changes.map_desc(&new_changes, true);
            ranges.push(result.range.map(&map_by, -1));
            changes = changes.compose(&new_mapped);
            let mut mapped = StateEffect::map_effects(&effects, &new_mapped);
            mapped.extend(StateEffect::map_effects(&result.effects, &map_by));
            effects = mapped;
        }
        ChangeByRange { changes, selection: EditorSelection::create(&ranges, sel.main_index()), effects }
    }

    /// The change set for a spec on this state's document, with its line separator. cm6's default for `spec` is the
    /// empty list, which the caller writes (D14).
    ///
    /// # Panics
    ///
    /// A [`ChangeSpec::Set`] given as `spec` is returned as it is, whatever its length, and never panics. Any other
    /// spec panics where [`ChangeSet::of`] panics, given `spec`, the length of this state's document and its line
    /// separator: a change set nested in `spec` whose length is not the document's among them, and with `A change
    /// cannot be longer than isize::MAX` when a part of `spec` that `of` builds alone on this state's document, or the
    /// parts up to one composed, would have a new length above `isize::MAX`, though the result's may not (D17; `of`'s
    /// text says how it cuts `spec` into parts).
    ///
    /// cm6: EditorState.changes
    pub fn changes(&self, spec: ChangeSpec) -> ChangeSet {
        match spec {
            ChangeSpec::Set(set) => set,
            spec => ChangeSet::of(spec, self.doc().len(), self.facet(&**EditorState::LINE_SEPARATOR).as_deref()),
        }
    }

    /// A document from a string, split on the state's line separator, or on `\r\n?|\n` (D2).
    ///
    /// cm6: EditorState.toText
    pub fn to_text(&self, string: &str) -> Text {
        Text::of(&split_lines(string, self.facet(&**EditorState::LINE_SEPARATOR).as_deref()))
    }

    /// The document between `from` and `to` as a string, its breaks written with the state's line break. cm6's
    /// defaults, which the caller writes (D14): `from` 0, `to` the length of the document.
    ///
    /// # Panics
    ///
    /// With `Position <pos> is not on a character boundary of the document` when `from` or `to`, after clipping to
    /// the document as [`Text::slice_string`] clips, is not on a `char` boundary (D1).
    ///
    /// cm6: EditorState.sliceDoc
    pub fn slice_doc(&self, from: usize, to: usize) -> String {
        self.doc().slice_string(from, to, self.line_break())
    }

    /// The output of a facet in this state; a facet with no input gives its default. Two reads of an unchanged
    /// output give the same address (`design.md` §3). A [`Facet`] is passed as its reader (`&facet`).
    ///
    /// # Panics
    ///
    /// When the state's construction has not finished (a state a field's or facet's function was given while the
    /// state was built, during that build or after it panicked, `design.md` §6) and the facet's output, or a value it
    /// is computed from, is not computed yet: with Ferrum's message `A state under construction is read from a thread
    /// that is not building it` on a thread other than the one that builds the state (`design.md` §5, §6); on that
    /// thread with `Cyclic dependency between fields and/or facets` when one of them is being computed: the read is
    /// made, directly or through other fields and facets, by a function computing it, or that function panicked
    /// earlier in the state's build (`state.Facet.B10`); with `Field is not present in this state` when an input
    /// made by [`Facet::from`] is computed for a field the state does not have (a state whose build panics with it);
    /// and with `Invalid tab size 0` when the output of [`EditorState::TAB_SIZE`] is computed for the read and its
    /// first input is 0 (`state.imp.012`, a state whose build panics with it). That output is computed for a read of
    /// `TAB_SIZE`; on a state a transaction builds ([`Transaction::state`]), also for a read of a facet with an input
    /// made by [`Facet::compute`] or [`Facet::compute_n`] that lists `TAB_SIZE` among its dependencies, or lists a
    /// facet with such an input, at any depth, when the build computes the dependencies of each input on that path,
    /// which it does:
    /// - for the transaction's new state, unless the input depends on the document and the transaction changes it,
    ///   or on the selection and the transaction changes the document or sets a selection, whatever the order of its
    ///   dependencies;
    /// - for the intermediate state a transaction that reconfigures builds in the new configuration, when the input
    ///   is in the configuration of the state the transaction starts from and each facet or field it lists before
    ///   the dependency on the path holds there the value it holds in that state (the same address) or one its
    ///   type's `==` finds equal to it (the facet's output type, the field's value type; for a facet whose
    ///   `combine` is the one of `FacetConfig::default()`, only the same address), whatever the `compare` the
    ///   facet or the field was given (a field absent from both is equal; the document and the selection do not
    ///   stop it).
    ///
    /// Otherwise the build calls the input's function without computing its dependencies, and a read of `TAB_SIZE`
    /// by that function is the function's own call.
    ///
    /// [`Transaction::state`]: crate::Transaction::state
    ///
    /// cm6: EditorState.facet
    /// cm6 deviation: on a state whose construction has not finished and whose `TAB_SIZE` has a first input of 0, a read of `TAB_SIZE` panics with `Invalid tab size 0` where cm6 returns 0, and on a state a transaction builds so does a read of a facet with an input made by `Facet::compute` or `Facet::compute_n` that lists `TAB_SIZE`, or lists a facet with such an input, where cm6 returns the facet's output: on the transaction's new state, unless an input on that path lists the document and the transaction changes it, or lists the selection and the transaction changes the document or sets a selection; on the intermediate state a reconfiguring transaction builds, when every input on that path is in the configuration the transaction starts from and no facet or field an input lists before the next step of the path holds another value there than in that configuration's state; on a state `create` builds, or when every input on that path is only in the new configuration, such a read gives cm6's output, and with an input of 0 that is not the first every read gives cm6's; on a built state the output of `TAB_SIZE` is never 0, where cm6's is, see state.imp.012
    pub fn facet<O: Send + Sync + 'static>(&self, facet: &FacetReader<O>) -> &O {
        down::<O>(&**self.facet_value(&facet.inner))
    }

    /// The state as JSON: `{doc, selection}`, and for each `(name, field)` of `fields` that the state has, the field's
    /// `to_json` of its value under `name`. cm6's `fields` absent is the empty slice.
    ///
    /// # Panics
    ///
    /// For a field of `fields` that the state has and whose spec has no `to_json`, with Ferrum's message `Field
    /// "<name>" has no to_json function` (`state.cm6.016.d1`). Where [`try_field`](EditorState::try_field) panics,
    /// for each field of `fields` that the state has and whose spec has a `to_json`, read on this state.
    ///
    /// cm6: EditorState.toJSON
    /// cm6 deviation: a field whose spec has no `to_json` panics with Ferrum's message where cm6 throws an engine `TypeError`, see state.cm6.016.d1
    pub fn to_json(&self, fields: &[(&str, StateField<dyn Any + Send + Sync>)]) -> serde_json::Value {
        let mut result = serde_json::Map::new();
        result.insert("doc".to_string(), serde_json::Value::String(self.slice_doc(0, self.doc().len())));
        result.insert("selection".to_string(), self.selection().to_json());
        for (prop, field) in fields {
            if self.inner.config.address.contains_key(&field.inner.id) {
                let Some(to_json) = &field.inner.to_json else {
                    // cm6 calls an absent `toJSON` (`state.ts:213`, `state.cm6.016.d1`)
                    panic!("Field \"{prop}\" has no to_json function");
                };
                if let Some(value) = self.field_value(field) {
                    result.insert(prop.to_string(), to_json(&**value, self));
                }
            }
        }
        serde_json::Value::Object(result)
    }

    /// Reads a state from its JSON form, with the extensions of `config` and the fields of `fields` read from the
    /// names they were written under. `config`'s `doc` and `selection` are not read.
    ///
    /// # Errors
    ///
    /// [`Error::InvalidEditorStateJson`] when `doc` is not a string, the errors of [`EditorSelection::from_json`],
    /// and [`Error::SelectionOutsideDocument`] for a range of the selection that ends beyond the document read from
    /// `doc`, split on `config`'s line separator, which can be shorter than the document written (`state.cm6.017.d1`);
    /// then [`Error::PositionNotOnCharBoundary`], whose message is D1's, `Position <pos> is not on a character boundary
    /// of the document`, for an anchor or head of the selection within that document that is inside a character of
    /// it, `<pos>` being the first such position in the order of the ranges, each range's anchor before its head
    /// (`state.cm6.017.d2`).
    ///
    /// # Panics
    ///
    /// With `Field "<name>" has no from_json function` for the first field of `fields`, in their order, whose name the
    /// JSON holds and whose spec has no `from_json`, once `doc` is a string and before the selection is read or the
    /// state is built (`state.imp.021`); then where [`EditorState::create`] panics, but for a selection beyond the
    /// document or a selection position inside a character, which are `Err`.
    ///
    /// [`Error::InvalidEditorStateJson`]: crate::error::Error::InvalidEditorStateJson
    /// [`Error::SelectionOutsideDocument`]: crate::error::Error::SelectionOutsideDocument
    /// [`Error::PositionNotOnCharBoundary`]: crate::error::Error::PositionNotOnCharBoundary
    ///
    /// cm6: EditorState.fromJSON
    /// cm6 deviation: a field of `fields` whose name the JSON holds and whose spec has no `from_json` panics with `Field "<name>" has no from_json function` at once, before the selection is read: where cm6 throws an engine `TypeError` as it builds the state, where it builds the state because an `init` of the field at a higher precedence in `config` comes first (and throws at the `Transaction::state` of a reconfiguration that removes that `init`), and where it throws its error for a selection that is malformed or ends beyond the document, which is `Err` here; a JSON whose `doc` is no string is `Err` first, and a field the JSON does not name, or whose spec has a `from_json`, is read as in cm6, see state.imp.021
    /// cm6 deviation: a selection position or index that is not a non-negative integer up to `isize::MAX` is `Err` where cm6 keeps it, see state.cm6.160.d1
    /// cm6 deviation: a selection position inside a character of the document is `Err` where cm6 keeps it, see state.cm6.017.d2
    /// cm6 deviation: a first input of `TAB_SIZE` in `config` that is 0, static or computed, panics with `Invalid tab size 0` where cm6 reads a state whose tab size is 0, see state.imp.012
    pub fn from_json(
        json: &serde_json::Value,
        config: EditorStateConfig,
        fields: &[(&str, StateField<dyn Any + Send + Sync>)],
    ) -> Result<EditorState, crate::error::Error> {
        let Some(doc) = json.get("doc").and_then(serde_json::Value::as_str) else {
            return Err(Error::InvalidEditorStateJson);
        };
        let mut extensions: Vec<Extension> = Vec::new();
        for (prop, field) in fields {
            if let Some(value) = json.get(*prop) {
                // the field is refused here, before the state is built, as the patched `state.ts:229` throws
                // (`state.imp.021`), where cm6 calls the absent `fromJSON` only when the initializer runs
                let Some(from_json) = field.inner.from_json.clone() else {
                    panic!("Field \"{prop}\" has no from_json function");
                };
                let value = value.clone();
                let create = move |state: &EditorState| -> Val { from_json(&value, state) };
                extensions.push(field.init_erased(Box::new(create)));
            }
        }
        let selection = EditorSelection::from_json(&json["selection"])?;
        extensions.push(config.extensions);
        // cm6's `create` throws for a selection beyond the document it splits from `doc` (`state.ts:249`), which
        // can be shorter than the one written (`state.cm6.017.d1`), and keeps a position inside a character, which
        // Ferrum cannot hold (D1, `state.cm6.017.d2`): serialized data, so `Err` (D13)
        EditorState::create_checked(EditorStateConfig {
            doc: TextSpec::String(doc.to_string()),
            selection: SelectionSpec::Selection(selection),
            extensions: extensions.into(),
        })
        .map_err(|failure| match failure {
            SelectionFailure::OutsideDocument => Error::SelectionOutsideDocument,
            SelectionFailure::NotABoundary(pos) => Error::PositionNotOnCharBoundary(pos),
        })
    }

    /// A new state. cm6's default for `config`, which the caller writes (D14), is `EditorStateConfig::default()`.
    ///
    /// # Panics
    ///
    /// In cm6's order: with `Duplicate use of compartment in extensions` when the extensions hold two instances of one
    /// compartment (two calls of its `of`), as the configuration is resolved; with `Invalid tab size 0` when the first
    /// input of [`EditorState::TAB_SIZE`] is 0 and every input of it is static, as the configuration is resolved
    /// (`state.imp.012`); with `Selection points outside of document` ([`Error::SelectionOutsideDocument`]) when a
    /// range of the selection ends beyond the document (only a range's `to` is compared, so a range whose `from` is
    /// above its `to` may start beyond it); with `Position <pos> is not on a character boundary of the document` for a
    /// selection position within the document that is inside a character of it (D1); then, as the fields and facets
    /// are computed, with `Invalid tab size 0` when the first input of [`EditorState::TAB_SIZE`] is 0 and one of its
    /// inputs is dynamic (`state.imp.012`), with `Field is not present in this state` when an input made by
    /// [`Facet::from`] is computed for a field the configuration does not hold, and with `Cyclic dependency between
    /// fields and/or facets` when a field's or facet's function reads, directly or through others, the value it
    /// computes, or when the construction reaches a field or facet whose function panicked earlier in the build, read
    /// by another field's or facet's function that caught the panic (`state.Facet.B10`).
    ///
    /// [`Error::SelectionOutsideDocument`]: crate::error::Error::SelectionOutsideDocument
    ///
    /// cm6: EditorState.create
    /// cm6 deviation: a first input of `TAB_SIZE` that is 0, static or computed, panics with `Invalid tab size 0` where cm6 builds a state whose tab size is 0; an input of 0 below another is ignored as in cm6, see state.imp.012
    pub fn create(config: EditorStateConfig) -> EditorState {
        match EditorState::create_checked(config) {
            Ok(state) => state,
            Err(SelectionFailure::OutsideDocument) => panic!("{}", Error::SelectionOutsideDocument),
            Err(SelectionFailure::NotABoundary(pos)) => not_a_boundary(pos),
        }
    }

    /// cm6's `create` (`state.ts:243`), its failures on the selection returned as `Err`: `checkSelection`'s, a range
    /// that ends beyond the document, found after the configuration is resolved; then D1's, the first anchor or head
    /// within the document that is inside a character of it; both before `allowMultipleSelections` and any slot.
    /// `create` panics for them, and `from_json`, a reader of serialized data, returns them as `Err` (D13,
    /// `state.cm6.017.d2`).
    ///
    /// # Panics
    ///
    /// Where `create` panics, but for those failures.
    fn create_checked(config: EditorStateConfig) -> Result<EditorState, SelectionFailure> {
        let configuration = Configuration::resolve(config.extensions, &Default::default(), None);
        let doc = match config.doc {
            TextSpec::Text(doc) => doc,
            TextSpec::String(s) => {
                Text::of(&split_lines(&s, configuration.static_facet(&BUILTINS.line_separator).as_deref()))
            }
        };
        let mut selection = match config.selection {
            SelectionSpec::Selection(selection) => selection,
            SelectionSpec::Single { anchor, head } => EditorSelection::single(anchor, head.unwrap_or(anchor)),
        };
        if !selection_in_document(&selection, doc.len()) {
            return Err(SelectionFailure::OutsideDocument);
        }
        if let Some(pos) = first_inside_a_character(&selection, &doc) {
            return Err(SelectionFailure::NotABoundary(pos));
        }
        if !*configuration.static_facet(&BUILTINS.allow_multiple_selections) {
            selection = selection.as_single();
        }
        let start_values = vec![None; configuration.dynamic_slots.len()];
        Ok(EditorState::construct(Arc::new(configuration), doc, selection, start_values, ComputeMode::Create))
    }

    /// The facet that allows a selection of more than one range. Default false.
    ///
    /// cm6: EditorState^allowMultipleSelections
    /// name: see N6
    pub const ALLOW_MULTIPLE_SELECTIONS: &LazyLock<Facet<bool, bool>> = &extension::ALLOW_MULTIPLE_SELECTIONS;

    /// The facet of the size of a tab, in columns: the first input, or 4. A first input of 0 panics with `Invalid tab
    /// size 0` where the state that holds it is built (`state.imp.012`).
    ///
    /// cm6: EditorState^tabSize
    /// name: see N6
    /// cm6 deviation: a first input of 0 panics with `Invalid tab size 0` out of the call that builds the state (`EditorState::create`, `EditorState::from_json`, `Transaction::state`), where cm6 makes 0 the tab size; an input of 0 below another is ignored as in cm6, see state.imp.012
    pub const TAB_SIZE: &LazyLock<Facet<usize, usize>> = &TAB_SIZE;

    /// The size of a tab in this state.
    ///
    /// # Panics
    ///
    /// Where [`facet`](EditorState::facet) panics for [`EditorState::TAB_SIZE`], read on this state.
    ///
    /// cm6: EditorState.tabSize
    /// cm6 deviation: on a state whose construction has not finished and whose tab size is not computed yet, a first input of 0 panics with `Invalid tab size 0` where cm6 returns 0; on a built state it is never 0, see state.imp.012
    pub fn tab_size(&self) -> usize {
        *self.facet(&**EditorState::TAB_SIZE)
    }

    /// The facet of the line separator: the first input, or none (split on `\r\n?|\n`, join with `"\n"`).
    ///
    /// cm6: EditorState^lineSeparator
    /// name: see N6
    pub const LINE_SEPARATOR: &LazyLock<Facet<String, Option<String>>> = &extension::LINE_SEPARATOR;

    /// The line break of this state: its line separator, or `"\n"`.
    ///
    /// cm6: EditorState.lineBreak
    pub fn line_break(&self) -> &str {
        match self.facet(&**EditorState::LINE_SEPARATOR) {
            Some(sep) if !sep.is_empty() => sep,
            _ => "\n",
        }
    }

    /// The facet that marks the state read-only: the first input, or false.
    ///
    /// cm6: EditorState^readOnly
    /// name: see N6
    pub const READ_ONLY: &LazyLock<Facet<bool, bool>> = &extension::READ_ONLY;

    /// Whether this state is read-only.
    ///
    /// # Panics
    ///
    /// Where [`facet`](EditorState::facet) panics for [`EditorState::READ_ONLY`], read on this state.
    ///
    /// cm6: EditorState.readOnly
    pub fn read_only(&self) -> bool {
        *self.facet(&**EditorState::READ_ONLY)
    }

    /// The facet of translation phrases; an input is a map compared by content (`state.cm6.026.d1`).
    ///
    /// cm6: EditorState^phrases
    /// name: see N6
    /// cm6 deviation: equal maps given as a new input are no change, where cm6 compares the input objects by identity, see state.cm6.026.d1
    pub const PHRASES: &LazyLock<Facet<HashMap<String, String>>> = &PHRASES;

    /// The translation of `phrase` from the first [`PHRASES`](EditorState::PHRASES) input that has it, or `phrase`;
    /// then `$1`, `$2`… (and `$`, as `$1`) are replaced by the elements of `insert`, and `$$` by `$`.
    ///
    /// # Panics
    ///
    /// Where [`facet`](EditorState::facet) panics for [`EditorState::PHRASES`], read on this state.
    ///
    /// cm6: EditorState.phrase
    pub fn phrase(&self, phrase: &str, insert: &[&str]) -> String {
        let mut phrase = phrase;
        for map in self.facet(&**EditorState::PHRASES) {
            if let Some(translation) = map.get(phrase) {
                phrase = translation;
                break;
            }
        }
        if insert.is_empty() {
            return phrase.to_string();
        }
        interpolate(phrase, insert)
    }

    /// The facet of language data providers.
    ///
    /// cm6: EditorState^languageData
    /// name: see N6
    pub const LANGUAGE_DATA: &LazyLock<Facet<LanguageDataProvider>> = &extension::LANGUAGE_DATA;

    /// The values of the language data field `name` at `pos`, in the order of the providers and their results
    /// (`state.cm6.029.d1`). cm6's default for `side` is -1, which the caller writes (D14).
    ///
    /// # Panics
    ///
    /// In this order: with `Position <pos> is not on a character boundary of the document` when `pos` is within the
    /// document and not on a `char` boundary (D1); where [`facet`](EditorState::facet) panics for
    /// [`EditorState::LANGUAGE_DATA`], read on this state, which happens only on a state whose construction has not
    /// finished and whose providers are not computed yet (a state a field's or facet's function was given while it
    /// was built, `design.md` §6); and, as the providers' results are read, when a value under `name` is not a `T`,
    /// with Ferrum's message `Language data field "<name>" holds a value that is not a <T>`, which names the field and
    /// the type asked for, `<T>` being `std::any::type_name::<T>()` (`state.cm6.029.d1`, `design.md` §5).
    ///
    /// cm6: EditorState.languageDataAt
    /// cm6 deviation: a value under `name` that is not a `T` panics with Ferrum's message where cm6 hands it to the caller, see state.cm6.029.d1
    pub fn language_data_at<T: Send + Sync + 'static>(&self, name: &str, pos: usize, side: i8) -> Vec<Arc<T>> {
        // cm6 passes any position through (`state.cm6.EditorState.languageDataAt.B2`); one inside a character of the
        // document is a violated precondition (D1)
        if pos <= self.doc().len() {
            self.doc().assert_boundary(pos);
        }
        let mut values = Vec::new();
        for provider in self.facet(&**EditorState::LANGUAGE_DATA) {
            for result in provider(self, pos, side) {
                if let Some(value) = result.get(name) {
                    match value.clone().downcast::<T>() {
                        Ok(value) => values.push(value),
                        Err(_) => panic!(
                            "Language data field \"{name}\" holds a value that is not a {}",
                            std::any::type_name::<T>()
                        ),
                    }
                }
            }
        }
        values
    }

    /// A function that tells whether a string (one grapheme cluster) is a word, whitespace or other, with the
    /// `wordChars` of the language data at `at`.
    ///
    /// # Panics
    ///
    /// Where [`language_data_at`](EditorState::language_data_at) panics, called with `"wordChars"`, `at` and -1, its
    /// `T` being `String`: with `Position <pos> is not on a character boundary of the document` when `at` is within
    /// the document and not on a `char` boundary (D1); where [`facet`](EditorState::facet) panics for
    /// [`EditorState::LANGUAGE_DATA`], on a state whose construction has not finished; and with `Language data field
    /// "<name>" holds a value that is not a <T>`, `<name>` being `wordChars` and `<T>`
    /// `std::any::type_name::<String>()`, when a provider gives a `wordChars` that is not a `String`
    /// (`state.cm6.029.d1`).
    ///
    /// cm6: EditorState.charCategorizer
    /// cm6 deviation: a `wordChars` that is not a `String` panics with Ferrum's message where cm6 reads its `length` and indexes it, see state.cm6.029.d1
    /// cm6 deviation: a string is Word when it contains a character of `wordChars`, so a character above U+FFFF there makes only itself Word, where cm6 compares UTF-16 code units and makes Word every string holding a character that shares a surrogate with it ("😃" and U+1FA00 with `wordChars` "😀"); with a `wordChars` of characters up to U+FFFF, for a string that holds a listed character or is Word by its own letters or digits, the category is cm6's, see state.imp.002
    pub fn char_categorizer(&self, at: usize) -> impl Fn(&str) -> CharCategory + Send + Sync + 'static + use<> {
        let chars = self.language_data_at::<String>("wordChars", at, -1);
        make_categorizer(chars.first().map_or("", |chars| chars.as_str()))
    }

    /// The range of word characters around `pos`; `None` when no word character is next to it.
    ///
    /// # Panics
    ///
    /// With `Invalid position <pos> in document of length <len>` when `pos` is beyond the end of the document, and
    /// with `Position <pos> is not on a character boundary of the document` when it is not on a `char` boundary (D1),
    /// as [`Text::line_at`] gives them; then where [`char_categorizer`](EditorState::char_categorizer) panics, at
    /// `pos`.
    ///
    /// cm6: EditorState.wordAt
    /// cm6 deviation: the word grows by UAX #29 extended grapheme clusters, each categorized whole, so an Indic conjunct, a Prepend character with what follows and an ideographic variant are taken whole where cm6 stops inside them or finds no word, and a tab or control followed by a mark that is a word character (such as U+093F) or by a zero-width joiner is not taken into a word where cm6 takes it, see state.imp.001
    /// cm6 deviation: with a character above U+FFFF in the language's `wordChars`, a character that shares a UTF-16 surrogate with it and is no letter or digit is not taken into a word, where cm6 takes it ("ab😃" with `wordChars` "😀" gives "ab" where cm6 gives "ab😃"); the listed character itself, and every character with a `wordChars` of characters up to U+FFFF, is taken as in cm6, see state.imp.002
    pub fn word_at(&self, pos: usize) -> Option<SelectionRange> {
        let line = self.doc().line_at(pos);
        let (text, from, length) = (line.text(), line.from(), line.len());
        let cat = self.char_categorizer(pos);
        let (mut start, mut end) = (pos - from, pos - from);
        while start > 0 {
            let prev = cluster_break(text, start, false, true);
            if cat(&text[prev..start]) != CharCategory::Word {
                break;
            }
            start = prev;
        }
        while end < length {
            let next = cluster_break(text, end, true, true);
            if cat(&text[end..next]) != CharCategory::Word {
                break;
            }
            end = next;
        }
        if start == end { None } else { Some(EditorSelection::range(start + from, end + from, None, None, 0)) }
    }

    /// The facet of change filters, which can drop or narrow the changes of a transaction.
    ///
    /// cm6: EditorState^changeFilter
    /// name: see N6
    /// cm6 deviation: a change set longer than 1e9 positions is filtered to its end where cm6 does not terminate, see state.cm6.032.d3
    pub const CHANGE_FILTER: &LazyLock<Facet<ChangeFilter>> = &extension::CHANGE_FILTER;

    /// The facet of transaction filters, which can replace a transaction; run last to first.
    ///
    /// cm6: EditorState^transactionFilter
    /// name: see N6
    pub const TRANSACTION_FILTER: &LazyLock<Facet<TransactionFilter>> = &extension::TRANSACTION_FILTER;

    /// The facet of transaction extenders, which add effects and annotations; run last to first.
    ///
    /// cm6: EditorState^transactionExtender
    /// name: see N6
    pub const TRANSACTION_EXTENDER: &LazyLock<Facet<TransactionExtender>> = &extension::TRANSACTION_EXTENDER;
}

static TAB_SIZE: LazyLock<Facet<usize, usize>> = LazyLock::new(|| BUILTINS.tab_size.clone());
static PHRASES: LazyLock<Facet<HashMap<String, String>>> = LazyLock::new(|| BUILTINS.phrases.clone());

/// How [`EditorState::create`]'s check of its selection fails: a range that ends beyond the document, or a position
/// within it that is inside a character.
enum SelectionFailure {
    OutsideDocument,
    NotABoundary(usize),
}

/// The first anchor or head of `selection`, in the order of the ranges, that is within `doc` and inside a character
/// of it (D1).
fn first_inside_a_character(selection: &EditorSelection, doc: &Text) -> Option<usize> {
    selection
        .ranges()
        .iter()
        .flat_map(|range| [range.anchor(), range.head()])
        .find(|&pos| pos <= doc.len() && !doc.is_char_boundary(pos))
}

/// Every position of `selection` within `doc` lies on a `char` boundary of it (D1). A position beyond the document is
/// not D1's: it is accepted or refused by cm6's `checkSelection` rule alone, which compares only a range's `to`, so a
/// range whose `from` is above its `to` may start beyond the document (`state.EditorStateConfig.selection.B10`).
///
/// # Panics
///
/// With `Position <pos> is not on a character boundary of the document` for one within it that does not.
fn check_boundaries(selection: &EditorSelection, doc: &Text) {
    for range in selection.ranges() {
        for pos in [range.anchor(), range.head()] {
            if pos <= doc.len() {
                doc.assert_boundary(pos);
            }
        }
    }
}

/// cm6's `phrase.replace(/\$(\$|\d*)/g, …)` (`state.ts:327-331`): `$$` is `$`; `$` and the digits after it are the
/// insert of that 1-based number (`$` alone is the first), kept as written when there is no such insert.
fn interpolate(phrase: &str, insert: &[&str]) -> String {
    let mut result = String::with_capacity(phrase.len());
    let mut rest = phrase;
    while let Some(i) = rest.find('$') {
        result.push_str(&rest[..i]);
        let after = &rest[i + 1..];
        if let Some(after) = after.strip_prefix('$') {
            result.push('$');
            rest = after;
            continue;
        }
        let digits = after.bytes().take_while(u8::is_ascii_digit).count();
        let marker = &rest[i..i + 1 + digits];
        // `+(i || 1)`: no digits is 1; JavaScript reads the digits as a number, so leading zeros do not count and a
        // number past every index keeps the marker
        let n: f64 = if digits == 0 { 1.0 } else { after[..digits].parse().unwrap_or(f64::INFINITY) };
        if n == 0.0 || n > insert.len() as f64 {
            result.push_str(marker);
        } else {
            result.push_str(insert[n as usize - 1]);
        }
        rest = &after[digits..];
    }
    result.push_str(rest);
    result
}

impl EditorState {
    /// cm6's private constructor (`state.ts:42`) for a state that is not a transaction's: every dynamic slot is
    /// computed before it returns.
    fn construct(
        config: Arc<Configuration>,
        doc: Text,
        selection: EditorSelection,
        start_values: Vec<Option<Val>>,
        mode: ComputeMode,
    ) -> EditorState {
        let state = EditorState::under_construction(config, doc, selection, start_values, mode);
        state.compute_slots();
        state
    }

    /// The state cm6's constructor makes before it computes a slot (`state.ts:54-55`): its construction has not
    /// finished, and it is built on the calling thread.
    fn under_construction(
        config: Arc<Configuration>,
        doc: Text,
        selection: EditorSelection,
        start_values: Vec<Option<Val>>,
        mode: ComputeMode,
    ) -> EditorState {
        let n = config.dynamic_slots.len();
        EditorState {
            inner: Arc::new(StateInner {
                config,
                doc,
                selection,
                values: (0..n).map(|_| OnceLock::new()).collect(),
                status: (0..n).map(|_| AtomicU8::new(UNRESOLVED)).collect(),
                building: Mutex::new(Some(Building { mode, start_values, thread: thread::current().id() })),
                absent: Absent::default(),
            }),
        }
    }

    /// The rest of cm6's constructor (`state.ts:59-60`): every dynamic slot is computed, then the construction ends.
    /// When a slot's function panics the construction does not end, so that a state a function kept goes on
    /// computing its slots on demand, as cm6's does (`design.md` §6).
    fn compute_slots(&self) {
        for i in 0..self.inner.config.dynamic_slots.len() {
            ensure_addr(self, i << 1);
        }
        self.end_construction();
    }

    /// Drops what the state holds for its construction (cm6's `this.computeSlot = null`, `state.ts:60`): from then on
    /// the construction has finished.
    pub(crate) fn end_construction(&self) {
        *self.inner.building.lock().unwrap_or_else(PoisonError::into_inner) = None;
    }

    /// After a build of a transaction's state that panicked: the transaction this state computes its slots with is
    /// replaced by a copy that holds no state, so that the state does not hold the transaction whose cell holds it
    /// (Q171, `design.md` §6, `state.cm6.036.d1`).
    pub(crate) fn detach_transaction(&self) {
        let mut building = self.inner.building.lock().unwrap_or_else(PoisonError::into_inner);
        let Some(Building { mode: ComputeMode::Update(tr), .. }) = &mut *building else { return };
        let copy = tr.without_state();
        let original = std::mem::replace(tr, copy);
        drop(building);
        // the original transaction is dropped once the lock is released
        drop(original);
    }

    /// Whether the state's construction has not finished: it is being built, or its build panicked (cm6's
    /// `computeSlot` not null).
    pub(crate) fn is_under_construction(&self) -> bool {
        self.inner.building.lock().unwrap_or_else(PoisonError::into_inner).is_some()
    }

    /// How the state computes its slots, while its construction has not finished; `None` once it has, when every
    /// slot is computed.
    ///
    /// # Panics
    ///
    /// With Ferrum's message `A state under construction is read from a thread that is not building it`
    /// (`design.md` §5, §6) on a thread other than the one that builds the state.
    pub(crate) fn compute_mode(&self) -> Option<ComputeMode> {
        match &*self.inner.building.lock().unwrap_or_else(PoisonError::into_inner) {
            Some(building) if building.thread != thread::current().id() => {
                // no two threads compute one slot, and no slot's function runs twice (Q142)
                panic!("A state under construction is read from a thread that is not building it")
            }
            Some(building) => Some(building.mode.clone()),
            None => None,
        }
    }

    /// The value slot `idx` starts from, while the state is under construction.
    pub(crate) fn start_value(&self, idx: usize) -> Option<Val> {
        match &*self.inner.building.lock().unwrap_or_else(PoisonError::into_inner) {
            Some(building) => building.start_values[idx].clone(),
            None => None,
        }
    }

    /// The value of a facet in this state (cm6's `facet`, `state.ts:194`), as the shared value the slot holds.
    pub(crate) fn facet_value(&self, facet: &Arc<FacetInner>) -> &Val {
        match self.inner.config.address.get(&facet.id) {
            None => self.inner.absent.default_of(facet),
            Some(&addr) => {
                ensure_addr(self, addr);
                get_addr(self, addr)
            }
        }
    }

    /// The value of a field in this state, `None` when the state does not have it (cm6's `field(f, false)`,
    /// `state.ts:68`).
    pub(crate) fn field_value(&self, field: &StateField<AnyValue>) -> Option<&Val> {
        let &addr = self.inner.config.address.get(&field.inner.id)?;
        ensure_addr(self, addr);
        Some(get_addr(self, addr))
    }

    /// cm6's `@internal` `applyTransaction` (`state.ts:96`): builds the transaction's state, stored through `target`
    /// before any of its slots is computed, as cm6's constructor writes `tr._state` (`state.ts:58`).
    ///
    /// # Panics
    ///
    /// With Ferrum's message `A transaction cannot start from a state whose construction has not finished` when this
    /// state's construction has not finished (`state.cm6.100.d2`), before anything else.
    pub(crate) fn apply_transaction<'a>(&self, tr: &Transaction, target: &BuildTarget<'a>) -> &'a EditorState {
        // `state.cm6.100.d2`: cm6 goes on with the `null` it holds for every slot it has not computed; its patch
        // throws at the start of `applyTransaction`, before a field's `update` runs
        if self.is_under_construction() {
            panic!("A transaction cannot start from a state whose construction has not finished");
        }
        let start_config = &self.inner.config;
        let mut reconfigured = false;
        let mut base = start_config.base.clone();
        // `state.cm6.059.d1`: the map is copied before the first write, whatever effects came before it
        let mut compartments = None;
        for effect in tr.effects() {
            if let Some(value) = effect.value(&COMPARTMENT_RECONFIGURE) {
                reconfigured = true;
                compartments
                    .get_or_insert_with(|| start_config.compartments.clone())
                    .set(&value.compartment, value.extension.clone());
            } else if let Some(value) = effect.value(&**StateEffect::RECONFIGURE) {
                reconfigured = true;
                base = value.clone();
            } else if let Some(value) = effect.value(&**StateEffect::APPEND_CONFIG) {
                reconfigured = true;
                // `asArray(base).concat(effect.value)` (`state.ts:111`): an array value is spread
                let mut list = match &*base.inner {
                    ExtensionKind::List(list) => list.clone(),
                    _ => vec![base.clone()],
                };
                match &*value.inner {
                    ExtensionKind::List(more) => list.extend(more.iter().cloned()),
                    _ => list.push(value.clone()),
                }
                base = list.into();
            }
        }
        let (config, start_values) = if reconfigured {
            let compartments = compartments.as_ref().unwrap_or(&start_config.compartments);
            let config = Arc::new(Configuration::resolve(base, compartments, Some(self)));
            let nulls = vec![None; config.dynamic_slots.len()];
            let mode = ComputeMode::Reconfigure(self.clone());
            let intermediate =
                EditorState::construct(config.clone(), self.doc().clone(), self.selection().clone(), nulls, mode);
            let values = intermediate.inner.values.iter().map(|v| v.get().cloned()).collect();
            (config, values)
        } else {
            (start_config.clone(), self.inner.values.iter().map(|v| v.get().cloned()).collect())
        };
        let selection = if *self.facet(&**EditorState::ALLOW_MULTIPLE_SELECTIONS) {
            tr.new_selection()
        } else {
            tr.new_selection().as_single()
        };
        let doc = tr.new_doc().clone();
        check_boundaries(&selection, &doc);
        let mode = ComputeMode::Update(tr.clone());
        let state = target.store(EditorState::under_construction(config, doc, selection, start_values, mode));
        state.compute_slots();
        state
    }
}
