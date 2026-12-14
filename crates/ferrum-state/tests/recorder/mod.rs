//! A serializer of the tests that records what a `Serialize` writes as a tree, and checks serde's contract that a
//! sequence or a map announces the number of elements it then writes (`docs/decisions/ferrum-state.md`
//! "2026-12-14 · Q221", VB-3 of `docs/parity/ferrum-state/verification.md`). JSON text ignores that length; a binary
//! format writes it, so a view whose announced length is wrong writes JSON right and binary data a reader misreads.
//! The record of a view is compared with the record of the `serde_json::Value` it stands for: every integer is
//! recorded by value whatever its Rust type, so a `u64` of the view and an `i64` or `u64` of a `Value` agree.
//!
//! It records sequences, maps, integers, strings, booleans and `()` (the null of a `Value`); every other method of
//! `Serializer` (floats, chars, bytes, options, tuples, structs, enums) is refused with an error that names it, since
//! neither a `Value` of a change description nor its view is made of them.

use std::collections::BTreeMap;
use std::fmt;

use serde::ser::{self, Impossible, Serialize, SerializeMap, SerializeSeq, Serializer};
use serde_json::json;

/// What a `Serialize` wrote.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Rec {
    /// A sequence: the length it announced (`None` when it announced none) and its elements.
    Seq {
        announced: Option<usize>,
        items: Vec<Rec>,
    },
    /// A map: the length it announced and its entries, each key with its value, in the order written.
    Map {
        announced: Option<usize>,
        entries: Vec<(Rec, Rec)>,
    },
    /// An integer of any Rust type, by value.
    Int(i128),
    Str(String),
    Bool(bool),
    /// `()`, which `serde_json::Value::Null` writes.
    Null,
}

/// Why a value could not be recorded.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Error(pub String);

impl fmt::Display for Error {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.0)
    }
}

impl std::error::Error for Error {}

impl ser::Error for Error {
    fn custom<T: fmt::Display>(msg: T) -> Self {
        Error(msg.to_string())
    }
}

/// The record of what `value` writes, or the first breach of the contract it commits.
pub fn record<T: Serialize + ?Sized>(value: &T) -> Result<Rec, Error> {
    value.serialize(Recorder)
}

fn refused(method: &str) -> Error {
    Error(format!("the recorder refuses {method}"))
}

fn length_check(what: &str, announced: Option<usize>, received: usize) -> Result<(), Error> {
    match announced {
        Some(n) if n != received => Err(Error(format!("{what} announced {n} and received {received}"))),
        _ => Ok(()),
    }
}

struct Recorder;

pub struct SeqRecorder {
    announced: Option<usize>,
    items: Vec<Rec>,
}

pub struct MapRecorder {
    announced: Option<usize>,
    entries: Vec<(Rec, Rec)>,
    key: Option<Rec>,
}

impl Serializer for Recorder {
    type Ok = Rec;
    type Error = Error;
    type SerializeSeq = SeqRecorder;
    type SerializeTuple = Impossible<Rec, Error>;
    type SerializeTupleStruct = Impossible<Rec, Error>;
    type SerializeTupleVariant = Impossible<Rec, Error>;
    type SerializeMap = MapRecorder;
    type SerializeStruct = Impossible<Rec, Error>;
    type SerializeStructVariant = Impossible<Rec, Error>;

    fn serialize_bool(self, v: bool) -> Result<Rec, Error> {
        Ok(Rec::Bool(v))
    }
    fn serialize_i8(self, v: i8) -> Result<Rec, Error> {
        Ok(Rec::Int(v.into()))
    }
    fn serialize_i16(self, v: i16) -> Result<Rec, Error> {
        Ok(Rec::Int(v.into()))
    }
    fn serialize_i32(self, v: i32) -> Result<Rec, Error> {
        Ok(Rec::Int(v.into()))
    }
    fn serialize_i64(self, v: i64) -> Result<Rec, Error> {
        Ok(Rec::Int(v.into()))
    }
    fn serialize_i128(self, v: i128) -> Result<Rec, Error> {
        Ok(Rec::Int(v))
    }
    fn serialize_u8(self, v: u8) -> Result<Rec, Error> {
        Ok(Rec::Int(v.into()))
    }
    fn serialize_u16(self, v: u16) -> Result<Rec, Error> {
        Ok(Rec::Int(v.into()))
    }
    fn serialize_u32(self, v: u32) -> Result<Rec, Error> {
        Ok(Rec::Int(v.into()))
    }
    fn serialize_u64(self, v: u64) -> Result<Rec, Error> {
        Ok(Rec::Int(v.into()))
    }
    fn serialize_u128(self, v: u128) -> Result<Rec, Error> {
        i128::try_from(v).map(Rec::Int).map_err(|_| Error(format!("the recorder cannot hold the integer {v}")))
    }
    fn serialize_f32(self, _: f32) -> Result<Rec, Error> {
        Err(refused("serialize_f32"))
    }
    fn serialize_f64(self, _: f64) -> Result<Rec, Error> {
        Err(refused("serialize_f64"))
    }
    fn serialize_char(self, _: char) -> Result<Rec, Error> {
        Err(refused("serialize_char"))
    }
    fn serialize_str(self, v: &str) -> Result<Rec, Error> {
        Ok(Rec::Str(v.to_string()))
    }
    fn serialize_bytes(self, _: &[u8]) -> Result<Rec, Error> {
        Err(refused("serialize_bytes"))
    }
    fn serialize_none(self) -> Result<Rec, Error> {
        Err(refused("serialize_none"))
    }
    fn serialize_some<T: Serialize + ?Sized>(self, _: &T) -> Result<Rec, Error> {
        Err(refused("serialize_some"))
    }
    fn serialize_unit(self) -> Result<Rec, Error> {
        Ok(Rec::Null)
    }
    fn serialize_unit_struct(self, _: &'static str) -> Result<Rec, Error> {
        Err(refused("serialize_unit_struct"))
    }
    fn serialize_unit_variant(self, _: &'static str, _: u32, _: &'static str) -> Result<Rec, Error> {
        Err(refused("serialize_unit_variant"))
    }
    fn serialize_newtype_struct<T: Serialize + ?Sized>(self, _: &'static str, _: &T) -> Result<Rec, Error> {
        Err(refused("serialize_newtype_struct"))
    }
    fn serialize_newtype_variant<T: Serialize + ?Sized>(
        self,
        _: &'static str,
        _: u32,
        _: &'static str,
        _: &T,
    ) -> Result<Rec, Error> {
        Err(refused("serialize_newtype_variant"))
    }
    fn serialize_seq(self, len: Option<usize>) -> Result<SeqRecorder, Error> {
        Ok(SeqRecorder { announced: len, items: Vec::new() })
    }
    fn serialize_tuple(self, _: usize) -> Result<Self::SerializeTuple, Error> {
        Err(refused("serialize_tuple"))
    }
    fn serialize_tuple_struct(self, _: &'static str, _: usize) -> Result<Self::SerializeTupleStruct, Error> {
        Err(refused("serialize_tuple_struct"))
    }
    fn serialize_tuple_variant(
        self,
        _: &'static str,
        _: u32,
        _: &'static str,
        _: usize,
    ) -> Result<Self::SerializeTupleVariant, Error> {
        Err(refused("serialize_tuple_variant"))
    }
    fn serialize_map(self, len: Option<usize>) -> Result<MapRecorder, Error> {
        Ok(MapRecorder { announced: len, entries: Vec::new(), key: None })
    }
    fn serialize_struct(self, _: &'static str, _: usize) -> Result<Self::SerializeStruct, Error> {
        Err(refused("serialize_struct"))
    }
    fn serialize_struct_variant(
        self,
        _: &'static str,
        _: u32,
        _: &'static str,
        _: usize,
    ) -> Result<Self::SerializeStructVariant, Error> {
        Err(refused("serialize_struct_variant"))
    }
}

impl SerializeSeq for SeqRecorder {
    type Ok = Rec;
    type Error = Error;

    fn serialize_element<T: Serialize + ?Sized>(&mut self, value: &T) -> Result<(), Error> {
        self.items.push(record(value)?);
        Ok(())
    }
    fn end(self) -> Result<Rec, Error> {
        length_check("a sequence", self.announced, self.items.len())?;
        Ok(Rec::Seq { announced: self.announced, items: self.items })
    }
}

impl SerializeMap for MapRecorder {
    type Ok = Rec;
    type Error = Error;

    fn serialize_key<T: Serialize + ?Sized>(&mut self, key: &T) -> Result<(), Error> {
        if self.key.is_some() {
            return Err(Error("a map wrote a key after a key with no value".to_string()));
        }
        self.key = Some(record(key)?);
        Ok(())
    }
    fn serialize_value<T: Serialize + ?Sized>(&mut self, value: &T) -> Result<(), Error> {
        let key = self.key.take().ok_or_else(|| Error("a map wrote a value with no key".to_string()))?;
        self.entries.push((key, record(value)?));
        Ok(())
    }
    fn end(self) -> Result<Rec, Error> {
        if self.key.is_some() {
            return Err(Error("a map ended after a key with no value".to_string()));
        }
        length_check("a map", self.announced, self.entries.len())?;
        Ok(Rec::Map { announced: self.announced, entries: self.entries })
    }
}

// ---- the recorder's own tests (`.claude/rules/rust-crates.md` Tests 4): one per kind of value, one per way it fails ---

/// A sequence, or a map whose keys and values are its elements, that announces `announced` elements whatever it
/// writes; a map may write a key with no value, or a value with no key.
struct Announcing {
    announced: Option<usize>,
    elements: Vec<u8>,
    form: Form,
}

#[derive(Clone, Copy)]
enum Form {
    Seq,
    Map,
    MapKeyAlone,
    MapValueAlone,
    MapTwoKeys,
}

impl Serialize for Announcing {
    fn serialize<S: Serializer>(&self, s: S) -> Result<S::Ok, S::Error> {
        match self.form {
            Form::Seq => {
                let mut seq = s.serialize_seq(self.announced)?;
                for e in &self.elements {
                    seq.serialize_element(e)?;
                }
                seq.end()
            }
            form => {
                let mut map = s.serialize_map(self.announced)?;
                for e in &self.elements {
                    match form {
                        Form::MapKeyAlone => map.serialize_key(e)?,
                        Form::MapValueAlone => map.serialize_value(e)?,
                        Form::MapTwoKeys => {
                            map.serialize_key(e)?;
                            map.serialize_key(e)?;
                        }
                        _ => map.serialize_entry(e, e)?,
                    }
                }
                map.end()
            }
        }
    }
}

fn announcing(form: Form, announced: Option<usize>, elements: &[u8]) -> Announcing {
    Announcing { announced, elements: elements.to_vec(), form }
}

fn ints(values: &[i128]) -> Vec<Rec> {
    values.iter().map(|&v| Rec::Int(v)).collect()
}

// passes against the skeleton: a helper of the tests; it reads no item of the crate
#[test]
fn recorder_records_a_sequence_with_the_length_it_announced() {
    assert_eq!(record(&vec![1u8, 2, 3]), Ok(Rec::Seq { announced: Some(3), items: ints(&[1, 2, 3]) }));
    assert_eq!(record(&Vec::<u8>::new()), Ok(Rec::Seq { announced: Some(0), items: vec![] }));
    assert_eq!(
        record(&json!([1, "a", [true]])),
        Ok(Rec::Seq {
            announced: Some(3),
            items: vec![
                Rec::Int(1),
                Rec::Str("a".to_string()),
                Rec::Seq { announced: Some(1), items: vec![Rec::Bool(true)] }
            ]
        })
    );
    // a sequence that announces no length is recorded so, and a record that announced one differs from it
    let unannounced = record(&announcing(Form::Seq, None, &[1, 2]));
    assert_eq!(unannounced, Ok(Rec::Seq { announced: None, items: ints(&[1, 2]) }));
    assert_ne!(unannounced, record(&vec![1u8, 2]));
}

// passes against the skeleton: a helper of the tests; it reads no item of the crate
#[test]
fn recorder_records_a_map_with_the_length_it_announced() {
    let map = BTreeMap::from([("a", 1u8), ("b", 2)]);
    let entries = vec![(Rec::Str("a".to_string()), Rec::Int(1)), (Rec::Str("b".to_string()), Rec::Int(2))];
    assert_eq!(record(&map), Ok(Rec::Map { announced: Some(2), entries: entries.clone() }));
    assert_eq!(record(&json!({"a": 1, "b": 2})), Ok(Rec::Map { announced: Some(2), entries }));
    assert_eq!(
        record(&announcing(Form::Map, None, &[4])),
        Ok(Rec::Map { announced: None, entries: vec![(Rec::Int(4), Rec::Int(4))] })
    );
}

// passes against the skeleton: a helper of the tests; it reads no item of the crate
#[test]
fn recorder_records_an_integer_by_value_whatever_its_type() {
    assert_eq!(record(&7u8), Ok(Rec::Int(7)));
    assert_eq!(record(&7i32), Ok(Rec::Int(7)));
    assert_eq!(record(&7usize), Ok(Rec::Int(7)));
    assert_eq!(record(&json!(7)), Ok(Rec::Int(7)));
    assert_eq!(record(&-3i64), Ok(Rec::Int(-3)));
    assert_eq!(record(&json!(-3)), Ok(Rec::Int(-3)));
    assert_eq!(record(&u64::MAX), Ok(Rec::Int(u64::MAX.into())));
    assert_eq!(record(&json!(u64::MAX)), Ok(Rec::Int(u64::MAX.into())));
    assert_eq!(record(&i64::MIN), Ok(Rec::Int(i64::MIN.into())));
    assert_eq!(record(&i128::MIN), Ok(Rec::Int(i128::MIN)));
    assert_eq!(record(&(i128::MAX as u128)), Ok(Rec::Int(i128::MAX)));
    assert_ne!(record(&7u8), record(&8u8));
}

// passes against the skeleton: a helper of the tests; it reads no item of the crate
#[test]
fn recorder_records_a_string() {
    assert_eq!(record("é\n"), Ok(Rec::Str("é\n".to_string())));
    assert_eq!(record(&String::new()), Ok(Rec::Str(String::new())));
    assert_eq!(record(&json!("x y")), Ok(Rec::Str("x y".to_string())));
}

// passes against the skeleton: a helper of the tests; it reads no item of the crate
#[test]
fn recorder_records_a_bool() {
    assert_eq!(record(&true), Ok(Rec::Bool(true)));
    assert_eq!(record(&json!(false)), Ok(Rec::Bool(false)));
}

// passes against the skeleton: a helper of the tests; it reads no item of the crate
#[test]
fn recorder_records_null() {
    assert_eq!(record(&()), Ok(Rec::Null));
    assert_eq!(record(&json!(null)), Ok(Rec::Null));
}

// passes against the skeleton: a helper of the tests; it reads no item of the crate
#[test]
fn recorder_fails_on_a_sequence_that_announces_more_elements_than_it_writes() {
    let value = announcing(Form::Seq, Some(3), &[1, 2]);
    // JSON text does not see it
    assert_eq!(serde_json::to_string(&value).expect("JSON text of the sequence"), "[1,2]");
    let failure = Err(Error("a sequence announced 3 and received 2".to_string()));
    assert_eq!(record(&value), failure);
    // inside another sequence, the failure is the record's
    assert_eq!(record(&vec![value]), failure);
}

// passes against the skeleton: a helper of the tests; it reads no item of the crate
#[test]
fn recorder_fails_on_a_sequence_that_announces_fewer_elements_than_it_writes() {
    let value = announcing(Form::Seq, Some(1), &[1, 2]);
    assert_eq!(record(&value), Err(Error("a sequence announced 1 and received 2".to_string())));
    assert_eq!(
        record(&announcing(Form::Seq, Some(0), &[1])),
        Err(Error("a sequence announced 0 and received 1".to_string()))
    );
}

// passes against the skeleton: a helper of the tests; it reads no item of the crate
#[test]
fn recorder_fails_on_a_map_that_announces_another_number_of_entries() {
    assert_eq!(
        record(&announcing(Form::Map, Some(2), &[1])),
        Err(Error("a map announced 2 and received 1".to_string()))
    );
    assert_eq!(
        record(&announcing(Form::Map, Some(1), &[1, 2])),
        Err(Error("a map announced 1 and received 2".to_string()))
    );
}

// passes against the skeleton: a helper of the tests; it reads no item of the crate
#[test]
fn recorder_fails_on_a_map_key_without_its_value() {
    assert_eq!(
        record(&announcing(Form::MapKeyAlone, Some(1), &[1])),
        Err(Error("a map ended after a key with no value".to_string()))
    );
    assert_eq!(
        record(&announcing(Form::MapTwoKeys, Some(1), &[1])),
        Err(Error("a map wrote a key after a key with no value".to_string()))
    );
}

// passes against the skeleton: a helper of the tests; it reads no item of the crate
#[test]
fn recorder_fails_on_a_map_value_without_its_key() {
    assert_eq!(
        record(&announcing(Form::MapValueAlone, Some(1), &[1])),
        Err(Error("a map wrote a value with no key".to_string()))
    );
}

// passes against the skeleton: a helper of the tests; it reads no item of the crate
#[test]
fn recorder_fails_on_an_integer_it_cannot_hold() {
    assert_eq!(record(&u128::MAX), Err(Error(format!("the recorder cannot hold the integer {}", u128::MAX))));
}

// passes against the skeleton: a helper of the tests; it reads no item of the crate
#[test]
fn recorder_refuses_the_methods_no_value_it_records_calls() {
    let refuses = |method: &str| Err(Error(format!("the recorder refuses {method}")));
    assert_eq!(record(&1.5f32), refuses("serialize_f32"));
    assert_eq!(record(&json!(1.5)), refuses("serialize_f64"));
    assert_eq!(record(&'a'), refuses("serialize_char"));
    assert_eq!(Recorder.serialize_bytes(b"a"), refuses("serialize_bytes"));
    assert_eq!(record(&None::<u8>), refuses("serialize_none"));
    assert_eq!(record(&Some(1u8)), refuses("serialize_some"));
    assert_eq!(Recorder.serialize_unit_struct("U"), refuses("serialize_unit_struct"));
    assert_eq!(Recorder.serialize_unit_variant("E", 0, "V"), refuses("serialize_unit_variant"));
    assert_eq!(Recorder.serialize_newtype_struct("N", &1u8), refuses("serialize_newtype_struct"));
    assert_eq!(Recorder.serialize_newtype_variant("E", 0, "V", &1u8), refuses("serialize_newtype_variant"));
    assert_eq!(record(&(1u8, 2u8)), refuses("serialize_tuple"));
    assert_eq!(Recorder.serialize_tuple_struct("T", 1).err(), refuses("serialize_tuple_struct").err());
    assert_eq!(Recorder.serialize_tuple_variant("E", 0, "V", 1).err(), refuses("serialize_tuple_variant").err());
    assert_eq!(Recorder.serialize_struct("S", 1).err(), refuses("serialize_struct").err());
    assert_eq!(Recorder.serialize_struct_variant("E", 0, "V", 1).err(), refuses("serialize_struct_variant").err());
}
