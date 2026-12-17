//! Probe (`docs/showcase/bench/ferrum-state/method.md`, "Clocks"): prints `std::time::Instant::now()` as its `Debug`
//! form gives it on Linux (the seconds and nanoseconds of the clock it reads), for `../../../cm6/probes/clock.py`.

fn main() {
    println!("{:?}", std::time::Instant::now());
}
