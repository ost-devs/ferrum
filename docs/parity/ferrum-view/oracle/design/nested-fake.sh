#!/bin/sh
# S5 call 14 (design.md §11.1): may the fake surface be a crate inside ferrum-view's tests/, a dev-dependency of the
# crate it depends on and of the crates above? Makes three small crates in an empty directory given as the argument:
# v (the library, with a feature __test its own tests enable), v/tests/fake (implements v's trait) and c (a crate
# above), then runs their tests and lists what `cargo package` takes of v.
#   sh docs/parity/ferrum-view/oracle/design/nested-fake.sh <empty directory>
# 2026-12-30, cargo 1.101.0: the tests of v and c pass; the package holds Cargo.lock, Cargo.toml, Cargo.toml.orig,
# src/lib.rs and tests/a.rs, nothing of tests/fake.
set -e
[ -d "$1" ] && [ -z "$(ls -A "$1")" ] || { echo "usage: nested-fake.sh <empty directory>"; exit 2; }
cd "$1"
mkdir -p crates/v/src crates/v/tests/fake/src crates/c/src crates/c/tests
printf '[workspace]\nresolver="3"\nmembers=["crates/v","crates/v/tests/fake","crates/c"]\n' > Cargo.toml
printf '[package]\nname="v"\nversion="0.1.0"\nedition="2024"\nlicense="MIT"\ndescription="x"\n[features]\n__test=[]\n[dev-dependencies]\nv={path=".",features=["__test"]}\nfake={path="tests/fake"}\n' > crates/v/Cargo.toml
printf 'pub trait S{fn w(&self)->f64;}\npub struct V(pub Box<dyn S>);\n#[cfg(feature="__test")]\npub mod __test{pub fn hid()->u8{1}}\n' > crates/v/src/lib.rs
printf '[package]\nname="fake"\nversion="0.0.0"\nedition="2024"\npublish=false\n[dependencies]\nv={path="../.."}\n' > crates/v/tests/fake/Cargo.toml
printf 'pub struct F;\nimpl v::S for F{fn w(&self)->f64{8.0}}\npub fn view()->v::V{v::V(Box::new(F))}\n' > crates/v/tests/fake/src/lib.rs
printf '#[test]\nfn t(){let x:v::V=fake::view();assert_eq!(x.0.w(),8.0);assert_eq!(v::__test::hid(),1)}\n' > crates/v/tests/a.rs
printf '[package]\nname="c"\nversion="0.1.0"\nedition="2024"\n[dependencies]\nv={path="../v"}\n[dev-dependencies]\nfake={path="../v/tests/fake"}\n' > crates/c/Cargo.toml
printf 'pub fn k(x:&v::V)->f64{x.0.w()}\n' > crates/c/src/lib.rs
printf '#[test]\nfn t(){assert_eq!(c::k(&fake::view()),8.0)}\n' > crates/c/tests/a.rs
cargo test 2>&1 | grep -E '^error|warning|test result|Running'
cargo package -p v --list --allow-dirty 2>/dev/null
