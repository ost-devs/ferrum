//! Transactions, annotations and effects: cm6's `transaction.ts` (`mirrors/cm6/state/src/transaction.ts`).
//!
//! An [`Annotation`] or a [`StateEffect`] has no type parameter, so that lists of them hold values of any type (cm6's
//! `Annotation<any>`, `StateEffect<any>`); each is made by a typed [`AnnotationType`] or [`StateEffectType`], and its
//! value is read through the type that made it (`design.md` §3).

use std::any::Any;
use std::cell::Cell;
use std::marker::PhantomData;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, LazyLock, Mutex, OnceLock, PoisonError};
use std::thread::{self, ThreadId};
use std::time::{Duration, SystemTime, SystemTimeError, UNIX_EPOCH};

use crate::change::{ChangeDesc, ChangeSet, ChangeSpec};
use crate::extension::{ChangeFilterOutput, TransactionFilterOutput};
use crate::facet::{AnyValue, Extension, Val, down};
use crate::selection::{EditorSelection, SelectionSpec};
use crate::state::EditorState;
use crate::text::Text;

/// The boxed `map` of [`StateEffectSpec`], named for clippy's `type_complexity`; rustdoc shows the type.
pub(crate) type MapFn<T> = Box<dyn Fn(&T, &ChangeDesc) -> Option<T> + Send + Sync>;

/// The erased `map` of an effect type.
type ErasedMap = Box<dyn Fn(&AnyValue, &ChangeDesc) -> Option<Val> + Send + Sync>;

/// The allocation that gives an annotation type or an effect type its identity, with an effect type's `map`.
pub(crate) struct TypeInner {
    pub(crate) map: Option<ErasedMap>,
}

impl TypeInner {
    fn new(map: Option<ErasedMap>) -> Arc<TypeInner> {
        Arc::new(TypeInner { map })
    }
}

/// A tagged value attached to a transaction as metadata (its time, its origin). Its value is read through the type
/// that made it.
///
/// cm6: Annotation
pub struct Annotation {
    pub(crate) ty: Arc<TypeInner>,
    pub(crate) value: Arc<dyn Any + Send + Sync>,
}

impl Annotation {
    /// The annotation's value when it is of type `ty`; `None` when it is of another type.
    ///
    /// cm6: Annotation.value
    pub fn value<T: Send + Sync + 'static>(&self, ty: &AnnotationType<T>) -> Option<&T> {
        if self.is(ty) { Some(down::<T>(&*self.value)) } else { None }
    }

    /// Whether the annotation is of type `ty`: cm6's `annotation.type == ty`.
    ///
    /// cm6: Annotation.type
    /// name: see N12
    pub fn is<T>(&self, ty: &AnnotationType<T>) -> bool {
        Arc::ptr_eq(&self.ty, &ty.inner)
    }

    /// Defines a new type of annotation.
    ///
    /// cm6: Annotation^define
    pub fn define<T: Send + Sync + 'static>() -> AnnotationType<T> {
        AnnotationType { inner: TypeInner::new(None), value: PhantomData }
    }
}

impl Clone for Annotation {
    fn clone(&self) -> Annotation {
        Annotation { ty: self.ty.clone(), value: self.value.clone() }
    }
}

/// The type of an annotation, which creates annotations and reads them from a transaction. `==` compares by
/// pointer.
///
/// cm6: AnnotationType
pub struct AnnotationType<T> {
    pub(crate) inner: Arc<TypeInner>,
    pub(crate) value: PhantomData<fn() -> T>,
}

impl<T: Send + Sync + 'static> AnnotationType<T> {
    /// An annotation of this type holding `value`.
    ///
    /// cm6: AnnotationType.of
    pub fn of(&self, value: T) -> Annotation {
        Annotation { ty: self.inner.clone(), value: Arc::new(value) }
    }
}

impl<T> Clone for AnnotationType<T> {
    fn clone(&self) -> AnnotationType<T> {
        AnnotationType { inner: self.inner.clone(), value: PhantomData }
    }
}

impl<T> PartialEq for AnnotationType<T> {
    fn eq(&self, other: &AnnotationType<T>) -> bool {
        Arc::ptr_eq(&self.inner, &other.inner)
    }
}

/// The specification of an effect type. Each default is cm6's.
///
/// ferrum-only: the type of the spec argument of StateEffect.define, which cm6 does not export, see D14
pub struct StateEffectSpec<T> {
    /// Maps an effect's value through a change; `None` deletes the effect. Default: none, which keeps the value
    /// unmapped.
    ///
    /// cm6: StateEffect^define config StateEffectSpec.map
    pub map: Option<MapFn<T>>,
}

impl<T> Default for StateEffectSpec<T> {
    fn default() -> StateEffectSpec<T> {
        StateEffectSpec { map: None }
    }
}

/// A type of state effect, which creates effects. `==` compares by pointer.
///
/// cm6: StateEffectType
pub struct StateEffectType<T> {
    pub(crate) inner: Arc<TypeInner>,
    pub(crate) value: PhantomData<fn() -> T>,
}

impl<T: Send + Sync + 'static> StateEffectType<T> {
    /// An effect of this type holding `value`.
    ///
    /// cm6: StateEffectType.of
    pub fn of(&self, value: T) -> StateEffect {
        StateEffect { ty: self.inner.clone(), value: Arc::new(value) }
    }
}

impl<T> Clone for StateEffectType<T> {
    fn clone(&self) -> StateEffectType<T> {
        StateEffectType { inner: self.inner.clone(), value: PhantomData }
    }
}

impl<T> PartialEq for StateEffectType<T> {
    fn eq(&self, other: &StateEffectType<T>) -> bool {
        Arc::ptr_eq(&self.inner, &other.inner)
    }
}

/// An effect that goes with a transaction, often an update of a field that a document or selection change does not
/// imply. Its value is read through the type that made it.
///
/// cm6: StateEffect
pub struct StateEffect {
    pub(crate) ty: Arc<TypeInner>,
    pub(crate) value: Arc<dyn Any + Send + Sync>,
}

impl StateEffect {
    /// The effect's value when it is of type `ty`; `None` when it is of another type. `Some` exactly when
    /// [`is`](StateEffect::is) is true.
    ///
    /// cm6: StateEffect.value
    pub fn value<T: Send + Sync + 'static>(&self, ty: &StateEffectType<T>) -> Option<&T> {
        if self.is(ty) { Some(down::<T>(&*self.value)) } else { None }
    }

    /// The effect mapped through a change with its type's `map`; `None` when the mapping deletes it.
    ///
    /// cm6: StateEffect.map
    /// cm6 deviation: the effect holds the value the type's `map` returns even when it is `==` to the old one, which for a signed zero is the other zero where cm6 keeps the old effect, see state.cm6.126.d1
    /// cm6 deviation: an effect of a type without `map` keeps its value through every mapping, where cm6 deletes an effect whose value is `undefined`, see state.cm6.126.d2
    pub fn map(&self, mapping: &ChangeDesc) -> Option<StateEffect> {
        // cm6 gives back the same effect when the mapped value is `==` to the old one (`transaction.ts:81`); an
        // effect has no identity in Ferrum (`design.md` §10), so a mapped value is held as it is
        match &self.ty.map {
            None => Some(self.clone()),
            Some(map) => map(&*self.value, mapping).map(|value| StateEffect { ty: self.ty.clone(), value }),
        }
    }

    /// Whether the effect is of type `ty`.
    ///
    /// cm6: StateEffect.is
    pub fn is<T>(&self, ty: &StateEffectType<T>) -> bool {
        Arc::ptr_eq(&self.ty, &ty.inner)
    }

    /// Defines a new type of effect. cm6's default for `spec`, which the caller writes (D14), is
    /// `StateEffectSpec::default()`.
    ///
    /// cm6: StateEffect^define
    pub fn define<T: Send + Sync + 'static>(spec: StateEffectSpec<T>) -> StateEffectType<T> {
        let map = spec.map.map(|map| -> ErasedMap {
            Box::new(move |value, mapping| map(down::<T>(value), mapping).map(|v| Arc::new(v) as Val))
        });
        StateEffectType { inner: TypeInner::new(map), value: PhantomData }
    }

    /// The effects mapped through a change, those the mapping deletes left out.
    ///
    /// cm6: StateEffect^mapEffects
    /// cm6 deviation: an effect holds the value its type's `map` returns even when it is `==` to the old one, which for a signed zero is the other zero where cm6 keeps the old effect, see state.cm6.126.d1
    /// cm6 deviation: an effect of a type without `map` keeps its value through every mapping, where cm6 deletes an effect whose value is `undefined`, see state.cm6.126.d2
    pub fn map_effects(effects: &[StateEffect], mapping: &ChangeDesc) -> Vec<StateEffect> {
        effects.iter().filter_map(|effect| effect.map(mapping)).collect()
    }

    /// The effect that replaces the root extensions of a state, dropping appended ones but keeping the content of
    /// reconfigured compartments.
    ///
    /// cm6: StateEffect^reconfigure
    /// name: see N6
    pub const RECONFIGURE: &LazyLock<StateEffectType<Extension>> = &RECONFIGURE;

    /// The effect that appends extensions to the root configuration of a state.
    ///
    /// cm6: StateEffect^appendConfig
    /// name: see N6
    pub const APPEND_CONFIG: &LazyLock<StateEffectType<Extension>> = &APPEND_CONFIG;
}

impl Clone for StateEffect {
    fn clone(&self) -> StateEffect {
        StateEffect { ty: self.ty.clone(), value: self.value.clone() }
    }
}

static RECONFIGURE: LazyLock<StateEffectType<Extension>> =
    LazyLock::new(|| StateEffect::define(StateEffectSpec::default()));
static APPEND_CONFIG: LazyLock<StateEffectType<Extension>> =
    LazyLock::new(|| StateEffect::define(StateEffectSpec::default()));
static TIME: LazyLock<AnnotationType<i64>> = LazyLock::new(Annotation::define);
static USER_EVENT: LazyLock<AnnotationType<String>> = LazyLock::new(Annotation::define);
static ADD_TO_HISTORY: LazyLock<AnnotationType<bool>> = LazyLock::new(Annotation::define);
static REMOTE: LazyLock<AnnotationType<bool>> = LazyLock::new(Annotation::define);

/// What a transaction is made from ([`EditorState::update`]). Each default is cm6's.
///
/// cm6: TransactionSpec
#[derive(Clone)]
pub struct TransactionSpec {
    /// The changes to the document, in the coordinates of the start document (or, for a `sequential` spec, of the
    /// document the specs before it produce). Default: none (an empty list).
    ///
    /// cm6: TransactionSpec.changes
    pub changes: ChangeSpec,
    /// The new selection, in the coordinates of the document after the changes. Default `None`: the selection is
    /// mapped through the changes.
    ///
    /// cm6: TransactionSpec.selection
    pub selection: Option<SelectionSpec>,
    /// The effects, in the coordinates of the document after this spec's changes. Default: none.
    ///
    /// cm6: TransactionSpec.effects
    pub effects: Vec<StateEffect>,
    /// The annotations. Default: none.
    ///
    /// cm6: TransactionSpec.annotations
    pub annotations: Vec<Annotation>,
    /// A [`Transaction::USER_EVENT`] annotation to add; the empty string, as in cm6, adds none. Default `""`.
    ///
    /// cm6: TransactionSpec.userEvent
    pub user_event: String,
    /// Whether the selection is scrolled into view. Default false.
    ///
    /// cm6: TransactionSpec.scrollIntoView
    pub scroll_into_view: bool,
    /// Whether change filters and transaction filters run. Default true.
    ///
    /// cm6: TransactionSpec.filter
    pub filter: bool,
    /// Whether this spec's changes are in the coordinates of the document the specs before it produce. Default
    /// false.
    ///
    /// cm6: TransactionSpec.sequential
    pub sequential: bool,
}

impl Default for TransactionSpec {
    fn default() -> TransactionSpec {
        TransactionSpec {
            changes: ChangeSpec::default(),
            selection: None,
            effects: Vec::new(),
            annotations: Vec::new(),
            user_event: String::new(),
            scroll_into_view: false,
            filter: true,
            sequential: false,
        }
    }
}

impl From<&Transaction> for TransactionSpec {
    /// The spec cm6 reads from a transaction given among other specs (`[tr, {changes, sequential: true}]`,
    /// `mirrors/cm6/language/src/indent.ts:394`): its change set, the selection it set, its effects, all its
    /// annotations and `scroll_into_view`; `user_event` empty, `filter` true, `sequential` false (`design.md` §3,
    /// "Types cm6 does not name").
    fn from(tr: &Transaction) -> TransactionSpec {
        let tr = &tr.inner;
        TransactionSpec {
            changes: ChangeSpec::Set(tr.changes.clone()),
            selection: tr.selection.clone().map(SelectionSpec::Selection),
            effects: tr.effects.clone(),
            annotations: tr.annotations.clone(),
            scroll_into_view: tr.scroll_into_view,
            ..TransactionSpec::default()
        }
    }
}

/// What a transaction holds; its new document and state are computed on first use.
pub(crate) struct TransactionInner {
    pub(crate) start_state: EditorState,
    pub(crate) changes: ChangeSet,
    pub(crate) selection: Option<EditorSelection>,
    pub(crate) effects: Vec<StateEffect>,
    pub(crate) annotations: Vec<Annotation>,
    pub(crate) scroll_into_view: bool,
    pub(crate) doc: OnceLock<Text>,
    pub(crate) state: StateCells,
}

/// A group of changes to a state: document changes, a selection, effects and annotations. Immutable; its new
/// document and new state are computed once, on first use (`state.cm6.100.d1`, `state.cm6.036.d1`).
///
/// cm6: Transaction
#[derive(Clone)]
pub struct Transaction {
    pub(crate) inner: Arc<TransactionInner>,
}

impl Transaction {
    /// The state the transaction starts from.
    ///
    /// cm6: Transaction.startState
    pub fn start_state(&self) -> &EditorState {
        &self.inner.start_state
    }

    /// The document changes.
    ///
    /// cm6: Transaction.changes
    pub fn changes(&self) -> &ChangeSet {
        &self.inner.changes
    }

    /// The selection the transaction sets; `None` when it sets none.
    ///
    /// cm6: Transaction.selection
    pub fn selection(&self) -> Option<&EditorSelection> {
        self.inner.selection.as_ref()
    }

    /// The effects.
    ///
    /// cm6: Transaction.effects
    pub fn effects(&self) -> &[StateEffect] {
        &self.inner.effects
    }

    /// Whether the selection is to be scrolled into view.
    ///
    /// cm6: Transaction.scrollIntoView
    pub fn scroll_into_view(&self) -> bool {
        self.inner.scroll_into_view
    }

    /// The new document, computed without computing the new state.
    ///
    /// # Panics
    ///
    /// With `Applying change set to a document with the wrong length` when the length of the changes is not that of
    /// the start document: [`EditorState::update`] does not compare a [`ChangeSet`] given as a spec's changes with
    /// that document, and returns a transaction whose changes are of another length when no merge of its specs
    /// rejects such a set, as for a single spec (`state.cm6.098.d1`); with `Position <pos> is not on a character boundary of the document` when a
    /// change starts or ends inside a character of the start document (D1); with `A text cannot be longer
    /// than isize::MAX bytes` when the document between two of the changes would be longer than `isize::MAX` bytes
    /// (D17): the changes are applied one by one, where [`ChangeSet::apply`] panics, so that document can be longer
    /// than both the start document and the new one.
    ///
    /// cm6: Transaction.newDoc
    /// cm6 deviation: a document between two changes longer than `isize::MAX` bytes panics, see D17
    pub fn new_doc(&self) -> &Text {
        self.inner.doc.get_or_init(|| self.inner.changes.apply(self.inner.start_state.doc()))
    }

    /// The new selection: the one the transaction sets, or the start selection mapped through the changes.
    ///
    /// # Panics
    ///
    /// With `Position <pos> is out of range for changeset of length <length>` ([`Error::PositionOutOfRange`]) when
    /// the transaction sets no selection, its changes change something (a selection is not mapped through changes
    /// that are [empty](crate::ChangeDesc::is_empty), whatever their length) and a position of the start selection is
    /// beyond the length of the changes: a change set given as a spec's changes is not checked against the start
    /// document, and one shorter than it fails here (`state.cm6.098.d1`).
    ///
    /// [`Error::PositionOutOfRange`]: crate::error::Error::PositionOutOfRange
    ///
    /// cm6: Transaction.newSelection
    pub fn new_selection(&self) -> EditorSelection {
        match &self.inner.selection {
            Some(selection) => selection.clone(),
            None => self.inner.start_state.selection().map(&self.inner.changes, -1),
        }
    }

    /// The new state, computed on first use and kept. Called by a field or facet function while this state is being
    /// built, it returns the state under construction (`state.cm6.100.d1`).
    ///
    /// A panic of a field's or facet's function propagates, and the transaction keeps no state: the next call builds
    /// it again (`state.cm6.036.d1`).
    ///
    /// # Panics
    ///
    /// First, with Ferrum's message `A transaction cannot start from a state whose construction has not finished`
    /// when the start state's construction has not finished: a state a field's or facet's function was given while
    /// it was built, kept during that build or after it panicked (`state.cm6.100.d2`, `design.md` §6). Otherwise:
    /// when the effects reconfigure the state ([`StateEffect::RECONFIGURE`], [`StateEffect::APPEND_CONFIG`], a
    /// compartment's `reconfigure`), with `Duplicate use of compartment in extensions` when the new configuration
    /// holds two instances of one compartment (two calls of its `of`), before any field or facet is computed, and with
    /// `Invalid tab size 0` when the first input of [`EditorState::TAB_SIZE`] in the new configuration is 0 and every
    /// input of it is static (`state.imp.012`); where
    /// [`new_selection`](Transaction::new_selection) panics, and then where [`new_doc`](Transaction::new_doc) panics,
    /// among them with `Applying change set to a document with the wrong length` when the length of the changes is
    /// not that of the start document, which [`EditorState::update`] does not check for a [`ChangeSet`] given as a
    /// spec's changes;
    /// with `Position <pos> is not on a character boundary of the document` for a selection position within the new
    /// document that is inside a character of it (D1); and, as the fields and facets are computed, with `Invalid tab
    /// size 0` when the first input of [`EditorState::TAB_SIZE`] is 0 and one of its inputs is dynamic, computed anew
    /// for the new state (`state.imp.012`), with `Field is
    /// not present in this state` when an input made by [`Facet::from`] is computed for a field the new
    /// configuration does not hold, with `Cyclic dependency between fields and/or facets` when a field's or facet's
    /// function reads, directly or through others, the value it computes, or when the construction reaches a field
    /// or facet whose function panicked earlier in the build, read by another field's or facet's function that caught
    /// the panic (`state.Facet.B10`), and with Ferrum's message `Field "<name>"
    /// has no from_json function` (`state.cm6.016.d1`) when a reconfiguration creates a field anew with the
    /// initializer [`EditorState::from_json`] added for a field of its `fields` whose spec has no `from_json`: the
    /// state `from_json` built did not run it, since an `init` of the field at a higher precedence came first, and
    /// the reconfiguration removes that `init`.
    ///
    /// [`Facet::from`]: crate::Facet::from
    ///
    /// cm6: Transaction.state
    /// cm6 deviation: a build that panicked leaves the transaction no state, and the next call builds again where cm6 returns the half-built state, see state.cm6.036.d1
    /// cm6 deviation: a transaction from a state whose construction has not finished panics where cm6 computes with the null of every slot not computed, see state.cm6.100.d2
    /// cm6 deviation: a field a reconfiguration creates anew with the initializer `from_json` added, whose spec has no `from_json`, panics with Ferrum's message where cm6 throws an engine `TypeError`, see state.cm6.016.d1
    /// cm6 deviation: building the new state leaves the start state's compartment map as it was, where cm6 writes a compartment effect that follows a `reconfigure` or `appendConfig` effect into it, so later transactions from the start state read the content it had, see state.cm6.059.d1
    /// cm6 deviation: a first input of `TAB_SIZE` that is 0 in the new state, given by a reconfiguration or computed anew from the transaction, panics with `Invalid tab size 0` where cm6 builds a state whose tab size is 0; an input of 0 below another is ignored as in cm6, see state.imp.012
    pub fn state(&self) -> &EditorState {
        self.inner.state.get_or_build(self)
    }

    /// The value of the transaction's annotation of the given type, if any.
    ///
    /// cm6: Transaction.annotation
    pub fn annotation<T: Send + Sync + 'static>(&self, ty: &AnnotationType<T>) -> Option<&T> {
        self.inner.annotations.iter().find(|ann| ann.is(ty)).map(|ann| down::<T>(&*ann.value))
    }

    /// Whether the transaction changes the document.
    ///
    /// cm6: Transaction.docChanged
    pub fn doc_changed(&self) -> bool {
        !self.inner.changes.is_empty()
    }

    /// Whether the transaction reconfigures the state (through a compartment or a root configuration effect). It
    /// builds the new state.
    ///
    /// # Panics
    ///
    /// Where [`state`](Transaction::state) panics: with `Applying change set to a document with the wrong length`
    /// when the changes do not fit the start document, as a change set given as a spec's changes of another length
    /// does (`state.cm6.098.d1`).
    ///
    /// cm6: Transaction.reconfigured
    /// cm6 deviation: building the new state panics with `Invalid tab size 0` when the first input of `TAB_SIZE` there is 0, where cm6 returns whether the configuration changed, see state.imp.012
    pub fn reconfigured(&self) -> bool {
        !Arc::ptr_eq(&self.inner.start_state.inner.config, &self.state().inner.config)
    }

    /// Whether the transaction's user event is `event` or a more specific event under it (`"select"` matches
    /// `"select.pointer"`).
    ///
    /// cm6: Transaction.isUserEvent
    pub fn is_user_event(&self, event: &str) -> bool {
        // cm6 compares UTF-16 prefixes (`transaction.ts:246`); a byte prefix followed by "." is the same test
        match self.annotation(&USER_EVENT) {
            Some(e) => {
                !e.is_empty()
                    && (e == event
                        || e.len() > event.len() && e.starts_with(event) && e.as_bytes()[event.len()] == b'.')
            }
            None => false,
        }
    }

    /// The annotation holding the time of a transaction, in milliseconds since the Unix epoch, added to every
    /// transaction that does not have one (`state.cm6.105.d1`).
    ///
    /// cm6: Transaction^time
    /// name: see N6
    pub const TIME: &LazyLock<AnnotationType<i64>> = &TIME;

    /// The annotation naming the user interface event that made a transaction, dot-separated (`"input.type"`).
    ///
    /// cm6: Transaction^userEvent
    /// name: see N6
    pub const USER_EVENT: &LazyLock<AnnotationType<String>> = &USER_EVENT;

    /// The annotation saying whether a transaction goes into the undo history.
    ///
    /// cm6: Transaction^addToHistory
    /// name: see N6
    pub const ADD_TO_HISTORY: &LazyLock<AnnotationType<bool>> = &ADD_TO_HISTORY;

    /// The annotation marking a transaction as made by another actor than the user.
    ///
    /// cm6: Transaction^remote
    /// name: see N6
    pub const REMOTE: &LazyLock<AnnotationType<bool>> = &REMOTE;
}

impl Transaction {
    /// cm6's `@internal` `Transaction.create` (`transaction.ts:191`) and constructor: the selection is checked against
    /// the new length, and a time annotation is added when there is none.
    ///
    /// # Panics
    ///
    /// With `Selection points outside of document` when the selection ends beyond the new document.
    pub(crate) fn create(
        start_state: EditorState,
        changes: ChangeSet,
        selection: Option<EditorSelection>,
        effects: Vec<StateEffect>,
        mut annotations: Vec<Annotation>,
        scroll_into_view: bool,
    ) -> Transaction {
        if let Some(selection) = &selection {
            crate::selection::check_selection(selection, changes.new_length());
        }
        if !annotations.iter().any(|a| a.is(&TIME)) {
            annotations.push(TIME.of(now()));
        }
        Transaction {
            inner: Arc::new(TransactionInner {
                start_state,
                changes,
                selection,
                effects,
                annotations,
                scroll_into_view,
                doc: OnceLock::new(),
                state: StateCells::default(),
            }),
        }
    }

    /// A copy of the transaction that holds no state: the same start state, changes, selection, effects,
    /// annotations and new document, with cells of its own (Q171, `state.cm6.036.d1`).
    pub(crate) fn without_state(&self) -> Transaction {
        let tr = &self.inner;
        Transaction {
            inner: Arc::new(TransactionInner {
                start_state: tr.start_state.clone(),
                changes: tr.changes.clone(),
                selection: tr.selection.clone(),
                effects: tr.effects.clone(),
                annotations: tr.annotations.clone(),
                scroll_into_view: tr.scroll_into_view,
                doc: tr.doc.clone(),
                state: StateCells::default(),
            }),
        }
    }
}

/// `Date.now()`: whole milliseconds since the Unix epoch, rounded down (`state.cm6.105.d1`).
fn now() -> i64 {
    epoch_millis(SystemTime::now().duration_since(UNIX_EPOCH))
}

/// The whole milliseconds of a clock's distance to the Unix epoch, rounded down as V8 floors the platform's time:
/// a clock before the epoch (`Err`, which holds the positive distance) gives a count rounded toward negative
/// infinity, so 1.5 ms before it gives −2 (`state.cm6.105.d1`).
fn epoch_millis(since_epoch: Result<Duration, SystemTimeError>) -> i64 {
    match since_epoch {
        Ok(d) => d.as_millis() as i64,
        Err(e) => {
            let d = e.duration();
            let whole = d.as_millis() as i64;
            if d.subsec_nanos() % 1_000_000 == 0 { -whole } else { -whole - 1 }
        }
    }
}

/// Where a transaction keeps its state: cm6's `_state` (`transaction.ts:167`).
///
/// cm6's constructor writes the state under construction to `_state` before it computes its slots, so that a field
/// reading `tr.state` gets it (`state.ts:58`, `state.cm6.100.d1`), and the last state written is the transaction's:
/// a `tr.state` read before the outer build writes its state builds a nested one, which the outer state then
/// replaces (`state.Transaction.state.B12`). Each build stores its state in the first free cell of a chain that
/// only grows, and the transaction's state is the last one stored by a build that did not panic, so a reference to
/// an earlier one stays valid: the cells are never freed before the transaction. cm6 keeps the state of a build that
/// threw; Ferrum keeps none (`state.cm6.036.d1`): the cell is marked failed and the next call builds again, and the
/// failed state computes on demand with a copy of the transaction that holds no state ([`BuildGuard`], Q171), so the
/// cell's state never holds the transaction that holds the cell. Only the thread that builds sees a state under
/// construction (D6): another thread waits for the build.
#[derive(Default)]
pub(crate) struct StateCells {
    head: StateCell,
    /// The thread building a state of this transaction.
    builder: Mutex<Option<ThreadId>>,
    /// Held by the building thread.
    lock: Mutex<()>,
}

#[derive(Default)]
struct StateCell {
    state: OnceLock<EditorState>,
    done: AtomicBool,
    failed: AtomicBool,
    next: OnceLock<Box<StateCell>>,
}

/// Where one build of a transaction stores its state: the first free cell of the transaction's chain, taken when
/// the state is stored, after any nested build of the same transaction has taken its own.
pub(crate) struct BuildTarget<'a> {
    cells: &'a StateCells,
    cell: Cell<Option<&'a StateCell>>,
}

impl<'a> BuildTarget<'a> {
    /// Stores `state`, under construction, as the transaction's state, and returns it.
    pub(crate) fn store(&self, state: EditorState) -> &'a EditorState {
        let cell = self.cells.free_cell();
        self.cell.set(Some(cell));
        cell.state.get_or_init(move || state)
    }
}

impl StateCells {
    fn builder(&self) -> Option<ThreadId> {
        *self.builder.lock().unwrap_or_else(PoisonError::into_inner)
    }

    fn set_builder(&self, builder: Option<ThreadId>) -> Option<ThreadId> {
        std::mem::replace(&mut *self.builder.lock().unwrap_or_else(PoisonError::into_inner), builder)
    }

    /// The state this thread may see: while a build runs, only its own thread sees one, the last state stored by a
    /// build that did not panic, finished or under construction (cm6's `_state`); otherwise the last one stored, every
    /// stored state being then finished or failed.
    ///
    /// The check of the builder and the scan of the cells are one step under the builder's mutex: a build sets its
    /// builder under that mutex before it stores a state and clears it only after its state is marked done or failed,
    /// so another thread never scans while a state under construction is stored (D6).
    fn find(&self, me: ThreadId) -> Option<&EditorState> {
        let builder = self.builder.lock().unwrap_or_else(PoisonError::into_inner);
        if builder.is_some_and(|builder| builder != me) {
            return None;
        }
        let mut last = None;
        let mut cell = &self.head;
        while let Some(state) = cell.state.get() {
            if !cell.failed.load(Ordering::SeqCst) {
                last = Some((cell, state));
            }
            match cell.next.get() {
                Some(next) => cell = next,
                None => break,
            }
        }
        drop(builder);
        last.map(|(_, state)| state)
    }

    /// The first cell that holds no state.
    fn free_cell(&self) -> &StateCell {
        let mut cell = &self.head;
        while cell.state.get().is_some() {
            cell = cell.next.get_or_init(Box::default);
        }
        cell
    }

    fn get_or_build<'a>(&'a self, tr: &'a Transaction) -> &'a EditorState {
        let me = thread::current().id();
        if let Some(state) = self.find(me) {
            return state;
        }
        let nested = self.builder() == Some(me);
        let _lock = if nested { None } else { Some(self.lock.lock().unwrap_or_else(PoisonError::into_inner)) };
        if !nested && let Some(state) = self.find(me) {
            return state;
        }
        let previous = self.set_builder(Some(me));
        let target = BuildTarget { cells: self, cell: Cell::new(None) };
        let guard = BuildGuard { cells: self, target: &target, previous };
        let state = tr.inner.start_state.apply_transaction(tr, &target);
        if let Some(cell) = target.cell.get() {
            cell.done.store(true, Ordering::SeqCst);
        }
        drop(guard);
        state
    }
}

/// Ends a build: on a panic, marks the cell of the state it stored failed, and gives that state a copy of the
/// transaction that holds no state in place of the transaction (Q171).
///
/// The failed state keeps what it holds for its construction, so that a clone a slot's function kept goes on
/// computing its slots on demand on this thread, as cm6's does (`design.md` §6); a transaction from it panics
/// (`state.cm6.100.d2`). The `update` of a slot it computes on demand receives the copy (`state.cm6.036.d1`), whose
/// `state()` builds a state of its own. The state then holds the copy, the copy the start state, and nothing holds
/// the state but the transaction's cell and the clones callers kept: once a caller drops every handle of the
/// transaction, its start state and the kept state, all of them are freed, whatever a slot's function kept or read.
struct BuildGuard<'a, 'b> {
    cells: &'a StateCells,
    target: &'b BuildTarget<'a>,
    previous: Option<ThreadId>,
}

impl Drop for BuildGuard<'_, '_> {
    fn drop(&mut self) {
        if let Some(cell) = self.target.cell.get()
            && !cell.done.load(Ordering::SeqCst)
        {
            cell.failed.store(true, Ordering::SeqCst);
            if let Some(state) = cell.state.get() {
                state.detach_transaction();
            }
        }
        self.cells.set_builder(self.previous);
    }
}

/// cm6's `joinRanges` (`transaction.ts:290`): two sorted lists of `from, to` pairs, merged.
fn join_ranges(a: &[usize], b: &[usize]) -> Vec<usize> {
    let mut result: Vec<usize> = Vec::new();
    let (mut ia, mut ib) = (0, 0);
    loop {
        let (from, to);
        if ia < a.len() && (ib == b.len() || b[ib] >= a[ia]) {
            from = a[ia];
            to = a[ia + 1];
            ia += 2;
        } else if ib < b.len() {
            from = b[ib];
            to = b[ib + 1];
            ib += 2;
        } else {
            return result;
        }
        match result.last_mut() {
            Some(last) if *last >= from => {
                if *last < to {
                    *last = to;
                }
            }
            _ => result.extend([from, to]),
        }
    }
}

/// cm6's `ResolvedSpec` (`transaction.ts:302`).
pub(crate) struct ResolvedSpec {
    changes: ChangeSet,
    selection: Option<EditorSelection>,
    effects: Vec<StateEffect>,
    annotations: Vec<Annotation>,
    scroll_into_view: bool,
}

/// cm6's `mergeTransaction` (`transaction.ts:310`).
fn merge_transaction(a: ResolvedSpec, b: ResolvedSpec, sequential: bool) -> ResolvedSpec {
    let (map_for_a, map_for_b, changes): (ChangeDesc, ChangeDesc, ChangeSet);
    if sequential {
        map_for_a = b.changes.desc();
        // `state.imp.015`: B's own values are in the document B's changes produce; cm6 maps them through the
        // identity of the document before those changes (`b.changes.length`, `transaction.ts:314`)
        map_for_b = ChangeSet::empty(b.changes.new_length()).desc();
        changes = a.changes.compose(&b.changes);
    } else {
        let mapped = b.changes.map(&a.changes, false);
        map_for_b = a.changes.map_desc(&b.changes, true);
        changes = a.changes.compose(&mapped);
        map_for_a = mapped.desc();
    }
    let selection = match b.selection {
        Some(selection) => Some(selection.map(&map_for_b, -1)),
        None => a.selection.map(|selection| selection.map(&map_for_a, -1)),
    };
    let mut effects = StateEffect::map_effects(&a.effects, &map_for_a);
    effects.extend(StateEffect::map_effects(&b.effects, &map_for_b));
    let annotations = if a.annotations.is_empty() {
        b.annotations
    } else {
        let mut annotations = a.annotations;
        annotations.extend(b.annotations);
        annotations
    };
    ResolvedSpec {
        changes,
        selection,
        effects,
        annotations,
        scroll_into_view: a.scroll_into_view || b.scroll_into_view,
    }
}

/// cm6's `resolveTransactionInner` (`transaction.ts:330`).
fn resolve_transaction_inner(state: &EditorState, spec: &TransactionSpec, doc_size: usize) -> ResolvedSpec {
    let mut annotations = spec.annotations.clone();
    if !spec.user_event.is_empty() {
        annotations.push(USER_EVENT.of(spec.user_event.clone()));
    }
    let changes = match &spec.changes {
        ChangeSpec::Set(set) => set.clone(),
        changes => {
            let line_sep = state.facet(&**EditorState::LINE_SEPARATOR).as_deref();
            ChangeSet::of(changes.clone(), doc_size, line_sep)
        }
    };
    let selection = spec.selection.as_ref().map(|selection| match selection {
        SelectionSpec::Selection(selection) => selection.clone(),
        SelectionSpec::Single { anchor, head } => EditorSelection::single(*anchor, head.unwrap_or(*anchor)),
    });
    ResolvedSpec {
        changes,
        selection,
        effects: spec.effects.clone(),
        annotations,
        scroll_into_view: spec.scroll_into_view,
    }
}

/// cm6's `resolveTransaction` (`transaction.ts:343`), with the flag `from_filter` of `state.imp.003`'s reference: the
/// call from `filter_transaction` sets it, and the transaction it resolves is not extended there; the outer call
/// extends the filtered transaction once.
pub(crate) fn resolve_transaction(
    state: &EditorState,
    specs: &[TransactionSpec],
    mut filter: bool,
    from_filter: bool,
) -> Transaction {
    let default = TransactionSpec::default();
    let mut s = resolve_transaction_inner(state, specs.first().unwrap_or(&default), state.doc().len());
    if specs.first().is_some_and(|spec| !spec.filter) {
        filter = false;
    }
    for spec in specs.iter().skip(1) {
        if !spec.filter {
            filter = false;
        }
        let seq = spec.sequential;
        let doc_size = if seq { s.changes.new_length() } else { state.doc().len() };
        s = merge_transaction(s, resolve_transaction_inner(state, spec, doc_size), seq);
    }
    let tr = Transaction::create(state.clone(), s.changes, s.selection, s.effects, s.annotations, s.scroll_into_view);
    if from_filter {
        // `state.imp.003`: cm6 extends here too, so extenders run once more and add their values again
        return tr;
    }
    extend_transaction(if filter { filter_transaction(tr) } else { tr })
}

/// What the change filters together return (`transaction.ts:360`).
enum FilterResult {
    True,
    False,
    Ranges(Vec<usize>),
}

/// cm6's `filterTransaction` (`transaction.ts:356`).
fn filter_transaction(mut tr: Transaction) -> Transaction {
    let state = tr.start_state().clone();

    // Change filters
    let mut result = FilterResult::True;
    for filter in state.facet(&**EditorState::CHANGE_FILTER) {
        match filter(&tr) {
            ChangeFilterOutput::False => {
                result = FilterResult::False;
                break;
            }
            ChangeFilterOutput::Ranges(ranges) => {
                let value: Vec<usize> = ranges.iter().flat_map(|&(from, to)| [from, to]).collect();
                result = match result {
                    FilterResult::Ranges(result) => FilterResult::Ranges(join_ranges(&result, &value)),
                    _ => FilterResult::Ranges(value),
                };
            }
            ChangeFilterOutput::True => {}
        }
    }
    let filtered = match result {
        FilterResult::True => None,
        FilterResult::False => Some((ChangeSet::empty(state.doc().len()), tr.changes().inverted_desc())),
        FilterResult::Ranges(ranges) => {
            let (changes, filtered) = tr.changes().filter(&ranges);
            let back = filtered.map_desc(&changes, false).inverted_desc();
            Some((changes, back))
        }
    };
    if let Some((changes, back)) = filtered {
        let selection = tr.selection().map(|selection| selection.map(&back, -1));
        let effects = StateEffect::map_effects(tr.effects(), &back);
        tr = Transaction::create(
            state.clone(),
            changes,
            selection,
            effects,
            tr.inner.annotations.clone(),
            tr.scroll_into_view(),
        );
    }

    // Transaction filters
    let filters = state.facet(&**EditorState::TRANSACTION_FILTER);
    for filter in filters.iter().rev() {
        tr = match filter(&tr) {
            TransactionFilterOutput::Transaction(filtered) => filtered,
            TransactionFilterOutput::Specs(specs) => resolve_transaction(&state, &specs, false, true),
        };
    }
    tr
}

/// cm6's `extendTransaction` (`transaction.ts:392`).
fn extend_transaction(tr: Transaction) -> Transaction {
    let state = tr.start_state().clone();
    let extenders = state.facet(&**EditorState::TRANSACTION_EXTENDER);
    let mut spec: Option<ResolvedSpec> = None;
    for extender in extenders.iter().rev() {
        if let Some(extension) = extender(&tr) {
            let a = spec.take().unwrap_or_else(|| ResolvedSpec {
                changes: tr.changes().clone(),
                selection: tr.selection().cloned(),
                effects: tr.effects().to_vec(),
                annotations: tr.inner.annotations.clone(),
                scroll_into_view: tr.scroll_into_view(),
            });
            let b = TransactionSpec {
                effects: extension.effects,
                annotations: extension.annotations,
                ..TransactionSpec::default()
            };
            let b = resolve_transaction_inner(&state, &b, tr.changes().new_length());
            spec = Some(merge_transaction(a, b, true));
        }
    }
    match spec {
        None => tr,
        Some(spec) => Transaction::create(
            state,
            tr.changes().clone(),
            tr.selection().cloned(),
            spec.effects,
            spec.annotations,
            spec.scroll_into_view,
        ),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The result of `duration_since` for a clock `micros` microseconds from the epoch, before it when negative.
    fn clock(micros: i64) -> Result<Duration, SystemTimeError> {
        let d = Duration::from_micros(micros.unsigned_abs());
        if micros < 0 { UNIX_EPOCH.duration_since(UNIX_EPOCH + d) } else { (UNIX_EPOCH + d).duration_since(UNIX_EPOCH) }
    }

    #[test]
    fn epoch_millis_rounds_down_before_the_epoch() {
        assert_eq!(epoch_millis(clock(-1_500)), -2);
        assert_eq!(epoch_millis(clock(-1_000_000)), -1000);
    }

    // `conformance-state.jsonl:468`: a whole number of milliseconds with no sub-millisecond residue, and a residue
    // under one millisecond, each rounded down as `state.cm6.105.d1` says
    #[test]
    fn epoch_millis_rounds_down_whole_and_sub_millisecond_distances_before_the_epoch() {
        assert_eq!(epoch_millis(clock(-2_000)), -2);
        assert_eq!(epoch_millis(clock(-500)), -1);
    }

    #[test]
    fn epoch_millis_rounds_down_after_the_epoch() {
        assert_eq!(epoch_millis(clock(1_500)), 1);
    }
}
