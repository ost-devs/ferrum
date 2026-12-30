//! The Rust forms of docs/parity/ferrum-view/design.md §9 that rest on the compiler or on a run: each compiles and
//! the assertions of `main` hold. A probe, not the crate's code: bodies are the least that shows the form.
//! Run from the repository root (rustc of rust-toolchain.toml):
//!   d=.scratch/forms; mkdir -p $d/src; cp docs/parity/ferrum-view/oracle/design/forms.rs $d/src/main.rs
//!   printf '[package]\nname="forms"\nversion="0.0.0"\nedition="2024"\n[workspace]\n[dependencies]\nferrum-state={path="../../crates/ferrum-state"}\n' > $d/Cargo.toml
//!   cargo run --manifest-path $d/Cargo.toml
#![allow(dead_code)]

use std::any::{Any, TypeId};
use std::cell::{Cell, RefCell};
use std::collections::HashMap;
use std::marker::PhantomData;
use std::ops::Deref;
use std::panic::{AssertUnwindSafe, catch_unwind};
use std::rc::{Rc, Weak};
use std::sync::{Arc, LazyLock};

use ferrum_state::{
    ByAddress, EditorState, EditorStateConfig, Extension, Facet, FacetConfig, StateCommandTarget, StateEffect,
    StateEffectSpec, StateEffectType, Transaction, TransactionSpec,
};

// ---- the view: a handle that is not Clone, `&self` methods, a weak handle for later work ----

struct ViewInner {
    state: RefCell<EditorState>,
    updating: Cell<bool>,
    destroyed: Cell<bool>,
    plugins: RefCell<Vec<Rc<PluginInstance>>>,
    keys: RefCell<Vec<Rc<AnyHandler>>>,
}

pub struct EditorView {
    inner: Rc<ViewInner>,
}

#[derive(Clone)]
pub struct WeakEditorView(Weak<ViewInner>);

impl WeakEditorView {
    pub fn with<R>(&self, f: impl FnOnce(&EditorView) -> R) -> Option<R> {
        let inner = self.0.upgrade()?;
        if inner.destroyed.get() {
            return None;
        }
        Some(f(&EditorView { inner }))
    }
}

pub enum DispatchSpec {
    Transactions(Vec<Transaction>),
    Specs(Vec<TransactionSpec>),
}
impl From<Transaction> for DispatchSpec {
    fn from(tr: Transaction) -> Self {
        DispatchSpec::Transactions(vec![tr])
    }
}
impl From<TransactionSpec> for DispatchSpec {
    fn from(spec: TransactionSpec) -> Self {
        DispatchSpec::Specs(vec![spec])
    }
}

pub struct ViewUpdate {
    pub view: WeakEditorView,
    state: EditorState,
}

impl EditorView {
    pub fn new(state: EditorState) -> EditorView {
        let view = EditorView {
            inner: Rc::new(ViewInner {
                state: RefCell::new(state.clone()),
                updating: Cell::new(false),
                destroyed: Cell::new(false),
                plugins: RefCell::default(),
                keys: RefCell::default(),
            }),
        };
        let sources: Vec<PluginSource> = state.facet(&VIEW_PLUGIN).clone();
        *view.inner.plugins.borrow_mut() = sources
            .into_iter()
            .map(|source| Rc::new(PluginInstance { source, value: RefCell::new(None), creating: Cell::new(false) }))
            .collect();
        let list = view.inner.plugins.borrow().clone();
        for p in &list {
            p.ensure(&view);
        }
        view
    }
    pub fn weak(&self) -> WeakEditorView {
        WeakEditorView(Rc::downgrade(&self.inner))
    }
    pub fn state(&self) -> EditorState {
        self.inner.state.borrow().clone()
    }
    pub fn dispatch(&self, input: impl Into<DispatchSpec>) {
        let trs = match input.into() {
            DispatchSpec::Transactions(trs) => trs,
            DispatchSpec::Specs(specs) => vec![self.state().update(&specs)],
        };
        assert!(!self.inner.updating.replace(true), "an update is in progress");
        for tr in &trs {
            let next = tr.state().clone();
            *self.inner.state.borrow_mut() = next;
        }
        let update = ViewUpdate { view: self.weak(), state: self.state() };
        // No borrow of a cell of the view is held while application code runs.
        let list = self.inner.plugins.borrow().clone();
        for p in &list {
            p.update(self, &update);
        }
        self.inner.updating.set(false);
    }
    pub fn plugin<V: PluginValue, A: 'static>(&self, plugin: &ViewPlugin<V, A>) -> Option<Rc<V>> {
        let found = self.inner.plugins.borrow().iter().find(|p| p.source.id() == plugin.id()).cloned()?;
        found.ensure(self);
        let value = found.value.borrow().clone()?;
        value.as_any_rc().downcast::<V>().ok()
    }
    pub fn destroy(self) -> EditorState {
        let list = std::mem::take(&mut *self.inner.plugins.borrow_mut());
        for p in &list {
            if let Some(v) = p.value.borrow().clone() {
                v.destroy();
            }
        }
        self.inner.destroyed.set(true);
        self.state()
    }
}

// ---- a plugin: a trait with `&self` methods; `define` takes a constructor function ----

pub trait PluginValue: 'static {
    fn update(&self, _view: &EditorView, _update: &ViewUpdate) {}
    fn destroy(&self) {}
}
trait DynPluginValue {
    fn update(&self, view: &EditorView, update: &ViewUpdate);
    fn destroy(&self);
    fn as_any_rc(self: Rc<Self>) -> Rc<dyn Any>;
}
impl<V: PluginValue> DynPluginValue for V {
    fn update(&self, view: &EditorView, update: &ViewUpdate) {
        PluginValue::update(self, view, update)
    }
    fn destroy(&self) {
        PluginValue::destroy(self)
    }
    fn as_any_rc(self: Rc<Self>) -> Rc<dyn Any> {
        self
    }
}

type Create = dyn Fn(&EditorView) -> Rc<dyn DynPluginValue> + Send + Sync;
type PluginSource = ByAddress<PluginData>;
pub struct PluginData {
    create: Box<Create>,
    id: usize,
}
trait HasId {
    fn id(&self) -> usize;
}
impl HasId for PluginSource {
    fn id(&self) -> usize {
        self.deref().id
    }
}
static VIEW_PLUGIN: LazyLock<Facet<PluginSource, Vec<PluginSource>>> =
    LazyLock::new(|| Facet::define(FacetConfig::default()));

struct PluginInstance {
    source: PluginSource,
    value: RefCell<Option<Rc<dyn DynPluginValue>>>,
    creating: Cell<bool>,
}
impl PluginInstance {
    fn ensure(&self, view: &EditorView) {
        if self.value.borrow().is_some() || self.creating.replace(true) {
            return;
        }
        let value = (self.source.create)(view);
        *self.value.borrow_mut() = Some(value);
        self.creating.set(false);
    }
    fn update(&self, view: &EditorView, update: &ViewUpdate) {
        let value = self.value.borrow().clone();
        if let Some(v) = value {
            v.update(view, update)
        }
    }
}

pub struct ViewPlugin<V, Arg = ()> {
    create: Arc<dyn Fn(&EditorView, &Arg) -> V + Send + Sync>,
    id: usize,
}
impl<V: PluginValue, Arg: Send + Sync + 'static> ViewPlugin<V, Arg> {
    pub fn define(create: impl Fn(&EditorView, &Arg) -> V + Send + Sync + 'static) -> Self {
        static NEXT: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);
        ViewPlugin { create: Arc::new(create), id: NEXT.fetch_add(1, std::sync::atomic::Ordering::Relaxed) }
    }
    pub fn of(&self, arg: Arg) -> Extension {
        let create = self.create.clone();
        let data = PluginData { create: Box::new(move |view| Rc::new(create(view, &arg))), id: self.id };
        VIEW_PLUGIN.of(ByAddress::new(Arc::new(data)))
    }
}
impl<V, Arg> ViewPlugin<V, Arg> {
    fn id(&self) -> usize {
        self.id
    }
}

// ---- a type an application implements, compared with its own type: a trait and a type-erased handle ----

pub trait WidgetType: PartialEq + Send + Sync + 'static {
    fn to_dom(&self, view: &EditorView) -> String;
    fn update_dom(&self, _dom: &String, _view: &EditorView, _from: &Self) -> bool {
        false
    }
}
trait DynWidget: Any + Send + Sync {
    fn eq_dyn(&self, other: &dyn DynWidget) -> bool;
    fn to_dom_dyn(&self, view: &EditorView) -> String;
}
impl<W: WidgetType> DynWidget for W {
    fn eq_dyn(&self, other: &dyn DynWidget) -> bool {
        (other as &dyn Any).downcast_ref::<W>().is_some_and(|o| self == o)
    }
    fn to_dom_dyn(&self, view: &EditorView) -> String {
        self.to_dom(view)
    }
}
#[derive(Clone)]
pub struct AnyWidget(Arc<dyn DynWidget>);
impl AnyWidget {
    pub fn new(widget: impl WidgetType) -> AnyWidget {
        AnyWidget(Arc::new(widget))
    }
    pub fn downcast_ref<W: WidgetType>(&self) -> Option<&W> {
        (&*self.0 as &dyn Any).downcast_ref()
    }
}
impl PartialEq for AnyWidget {
    fn eq(&self, other: &AnyWidget) -> bool {
        Arc::ptr_eq(&self.0, &other.0) || self.0.eq_dyn(&*other.0)
    }
}
impl<W: WidgetType> From<W> for AnyWidget {
    fn from(widget: W) -> AnyWidget {
        AnyWidget::new(widget)
    }
}

#[derive(PartialEq)]
struct Check(bool);
impl WidgetType for Check {
    fn to_dom(&self, _: &EditorView) -> String {
        self.0.to_string()
    }
}
struct Always(u8);
impl PartialEq for Always {
    fn eq(&self, _: &Always) -> bool {
        false
    }
}
impl WidgetType for Always {
    fn to_dom(&self, _: &EditorView) -> String {
        String::new()
    }
}

// ---- events: a typed name, an event that derefs to its data, one entry point, handlers by name ----

pub struct EventType<E> {
    name: &'static str,
    data: PhantomData<fn(&E)>,
}
impl<E: 'static> EventType<E> {
    pub const fn new(name: &'static str) -> EventType<E> {
        EventType { name, data: PhantomData }
    }
    fn key(&self) -> (&'static str, TypeId) {
        (self.name, TypeId::of::<E>())
    }
}
pub struct KeyEvent {
    pub key: String,
    pub key_code: u32,
}
pub struct InputEvent {
    pub input_type: String,
}
pub const KEYDOWN: EventType<KeyEvent> = EventType::new("keydown");
pub const BEFOREINPUT: EventType<InputEvent> = EventType::new("beforeinput");

pub struct Event<E> {
    data: E,
    default_prevented: Cell<bool>,
}
impl<E> Deref for Event<E> {
    type Target = E;
    fn deref(&self) -> &E {
        &self.data
    }
}
impl<E> Event<E> {
    pub fn prevent_default(&self) {
        self.default_prevented.set(true)
    }
}
type AnyHandler = dyn Fn(&dyn Any, &dyn Any, &EditorView) -> bool + Send + Sync;
pub struct DomEventHandlers<This = ()> {
    list: Vec<((&'static str, TypeId), Arc<AnyHandler>)>,
    this: PhantomData<fn(&This)>,
}
impl<This: 'static> DomEventHandlers<This> {
    pub fn new() -> Self {
        DomEventHandlers { list: Vec::new(), this: PhantomData }
    }
    pub fn on<E: 'static>(
        mut self,
        ty: EventType<E>,
        f: impl Fn(&This, &Event<E>, &EditorView) -> bool + Send + Sync + 'static,
    ) -> Self {
        let handler: Arc<AnyHandler> =
            Arc::new(move |this, event, view| f(this.downcast_ref().unwrap(), event.downcast_ref().unwrap(), view));
        self.list.push((ty.key(), handler));
        self
    }
    fn deliver<E: 'static>(&self, ty: &EventType<E>, this: &This, data: E, view: &EditorView) -> bool {
        let event = Event { data, default_prevented: Cell::new(false) };
        for (key, f) in &self.list {
            if *key == ty.key() && f(this, &event, view) {
                return true;
            }
        }
        event.default_prevented.get()
    }
}

// ---- commands ----

pub type Command = dyn Fn(&EditorView) -> bool + Send + Sync;
#[derive(Default, Clone)]
pub struct KeyBinding {
    pub key: Option<String>,
    pub run: Option<Arc<Command>>,
}
pub fn command_from_state(
    command: impl for<'a> Fn(StateCommandTarget<'a>) -> bool + Send + Sync + 'static,
) -> Arc<Command> {
    Arc::new(move |view| {
        let mut dispatch = |tr: Transaction| view.dispatch(tr);
        command(StateCommandTarget { state: view.state(), dispatch: &mut dispatch })
    })
}
fn insert_x(target: StateCommandTarget<'_>) -> bool {
    let tr = target.state.update(&[target.state.replace_selection("x")]);
    (target.dispatch)(tr);
    true
}

// ---- the surface: a trait object, an event delivered from inside one of its methods, later work by a waker ----

type AnswerFuture = std::pin::Pin<Box<dyn Future<Output = Result<u32, String>>>>;
pub trait Surface {
    fn mount(&self, view: WeakEditorView);
    fn focus(&self);
    fn waker(&self) -> std::task::Waker;
}
struct Wakes(std::sync::atomic::AtomicU32);
impl std::task::Wake for Wakes {
    fn wake(self: Arc<Self>) {
        self.0.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
    }
}
/// A platform that reports the focus while it moves it.
struct Fake {
    view: RefCell<Option<WeakEditorView>>,
    wakes: Arc<Wakes>,
}
impl Surface for Fake {
    fn mount(&self, view: WeakEditorView) {
        *self.view.borrow_mut() = Some(view);
    }
    fn focus(&self) {
        let view = self.view.borrow().clone().unwrap();
        view.with(|view| command_from_state(insert_x)(view));
    }
    fn waker(&self) -> std::task::Waker {
        self.wakes.clone().into()
    }
}
/// What `poll()` does with one waiting answer.
fn poll(surface: &dyn Surface, waiting: &RefCell<Option<AnswerFuture>>) -> Option<Result<u32, String>> {
    let mut future = waiting.borrow_mut().take()?;
    let waker = surface.waker();
    match future.as_mut().poll(&mut std::task::Context::from_waker(&waker)) {
        std::task::Poll::Ready(answer) => Some(answer),
        std::task::Poll::Pending => {
            *waiting.borrow_mut() = Some(future);
            None
        }
    }
}

// ---- a function given as a facet input ----

pub type UpdateListener = ByAddress<dyn Fn(&ViewUpdate) + Send + Sync>;
static UPDATE_LISTENER: LazyLock<Facet<UpdateListener, Vec<UpdateListener>>> =
    LazyLock::new(|| Facet::define(FacetConfig::default()));
static ANNOUNCE: LazyLock<StateEffectType<String>> = LazyLock::new(|| StateEffect::define(StateEffectSpec::default()));

// ---- the probe's own plugins ----

/// Its key handler dispatches, which updates the same value while the handler runs.
struct Counter {
    updates: Cell<u32>,
    other_seen: Cell<u32>,
}
impl Counter {
    fn new(_: &EditorView, _: &()) -> Counter {
        Counter { updates: Cell::new(0), other_seen: Cell::new(0) }
    }
}
impl PluginValue for Counter {
    fn update(&self, view: &EditorView, _: &ViewUpdate) {
        self.updates.set(self.updates.get() + 1);
        // Reads its own value through the view while it is being updated, as an `atomicRanges` function would.
        self.other_seen.set(view.plugin(&COUNTER).unwrap().updates.get());
    }
}
static COUNTER: LazyLock<ViewPlugin<Counter>> = LazyLock::new(|| ViewPlugin::define(Counter::new));

struct Selfish(bool);
impl PluginValue for Selfish {}
static SELFISH: LazyLock<ViewPlugin<Selfish>> =
    LazyLock::new(|| ViewPlugin::define(|view, _| Selfish(view.plugin(&SELFISH).is_none())));

fn shared<T: Send + Sync>() {}

fn main() {
    shared::<AnyWidget>();
    shared::<ViewPlugin<Counter>>();
    shared::<KeyBinding>();
    shared::<DomEventHandlers<Counter>>();
    shared::<EventType<Rc<u8>>>();

    let listener = UPDATE_LISTENER.of(UpdateListener::new(Arc::new(|update| {
        let _ = update.state.doc();
    })));
    let state = EditorState::create(EditorStateConfig {
        doc: "ab".into(),
        extensions: vec![COUNTER.of(()), SELFISH.of(()), listener].into(),
        ..Default::default()
    });
    let view = EditorView::new(state);
    assert!(view.plugin(&SELFISH).unwrap().0, "a plugin that asks for itself while it is made finds nothing");

    // A handler that dispatches: the value it was called with is updated under it.
    let handlers = DomEventHandlers::<Counter>::new().on(KEYDOWN, |this, event, view| {
        let before = this.updates.get();
        command_from_state(insert_x)(view);
        event.key == "x" && this.updates.get() == before + 1
    });
    let counter = view.plugin(&COUNTER).unwrap();
    assert!(handlers.deliver(&KEYDOWN, &counter, KeyEvent { key: "x".into(), key_code: 88 }, &view));
    assert!(!handlers.deliver(&BEFOREINPUT, &counter, InputEvent { input_type: "historyUndo".into() }, &view));
    assert_eq!((counter.updates.get(), counter.other_seen.get()), (1, 1));
    assert_eq!(view.state().doc().to_string(), "xab");

    // Equality through the handle.
    let (a, b): (AnyWidget, AnyWidget) = (Check(true).into(), Check(true).into());
    assert!(a == b && a != AnyWidget::new(Check(false)) && a != AnyWidget::new(Always(1)));
    let always = AnyWidget::new(Always(1));
    assert!(always == always.clone() && always != AnyWidget::new(Always(1)));
    assert!(b.downcast_ref::<Check>().unwrap().0);

    // The surface delivers an event from inside `focus`; an answer comes from another thread and wakes it.
    let wakes = Arc::new(Wakes(Default::default()));
    let fake: Rc<dyn Surface> = Rc::new(Fake { view: RefCell::new(None), wakes: wakes.clone() });
    fake.mount(view.weak());
    let slot = Arc::new(std::sync::Mutex::new((None::<u32>, None::<std::task::Waker>)));
    let from = slot.clone();
    let waiting: RefCell<Option<AnswerFuture>> = RefCell::new(Some(Box::pin(std::future::poll_fn(move |cx| {
        let mut slot = from.lock().unwrap();
        slot.1 = Some(cx.waker().clone());
        slot.0.map_or(std::task::Poll::Pending, |n| std::task::Poll::Ready(Ok(n)))
    }))));
    assert!(poll(&*fake, &waiting).is_none());
    std::thread::spawn(move || {
        let mut slot = slot.lock().unwrap();
        slot.0 = Some(7);
        slot.1.take().unwrap().wake()
    })
    .join()
    .unwrap();
    assert_eq!(wakes.0.load(std::sync::atomic::Ordering::Relaxed), 1);
    assert_eq!((poll(&*fake, &waiting), poll(&*fake, &waiting)), (Some(Ok(7)), None));
    fake.focus();
    assert_eq!(view.state().doc().to_string(), "xxab");

    // Later work, and a view destroyed by its own handler.
    let weak = view.weak();
    let owner = Rc::new(RefCell::new(Some(view)));
    let close = owner.clone();
    let seen = weak.with(|view| {
        let last = close.borrow_mut().take().unwrap().destroy();
        (last.doc().to_string(), view.state().doc().to_string(), weak.with(|_| ()).is_none())
    });
    assert_eq!(seen, Some(("xxab".into(), "xxab".into(), true)));
    assert!(weak.with(|_| ()).is_none());

    let _ = ANNOUNCE.of("x".into());
    let _: HashMap<u8, u8> = HashMap::new();
    let _ = catch_unwind(AssertUnwindSafe(|| ()));
    println!("ok");
}
