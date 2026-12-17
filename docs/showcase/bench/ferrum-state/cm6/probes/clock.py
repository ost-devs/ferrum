# Probe (docs/showcase/bench/ferrum-state/method.md, "Clocks"): which clock each side's timer reads. Reads
# CLOCK_MONOTONIC and CLOCK_BOOTTIME, starts a process that prints its timer's value (Ferrum: Instant::now(), the
# binary `clock` of ../../rust; cm6: process.hrtime.bigint()), reads both clocks again, and prints whether the
# printed value lies between the two readings of each clock.
#   python3 clock.py <path of the binary clock>
import re, subprocess, sys, time

def bracket(cmd, parse):
    m0, b0 = time.clock_gettime_ns(time.CLOCK_MONOTONIC), time.clock_gettime_ns(time.CLOCK_BOOTTIME)
    v = parse(subprocess.run(cmd, capture_output=True, text=True, check=True).stdout)
    m1, b1 = time.clock_gettime_ns(time.CLOCK_MONOTONIC), time.clock_gettime_ns(time.CLOCK_BOOTTIME)
    return v, m0 <= v <= m1, b0 <= v <= b1, b0 - m0

def instant(out):
    s, n = re.search(r"tv_sec: (\d+), tv_nsec: (\d+)", out).groups()
    return int(s) * 10**9 + int(n)

for name, cmd, parse in [
    ("Instant::now()", [sys.argv[1]], instant),
    ("process.hrtime.bigint()", ["node", "-e", "console.log(String(process.hrtime.bigint()))"], lambda o: int(o)),
]:
    v, mono, boot, gap = bracket(cmd, parse)
    print(f"{name}: {v} ns; within CLOCK_MONOTONIC's readings around it: {mono}; within CLOCK_BOOTTIME's: {boot} "
          f"(CLOCK_BOOTTIME - CLOCK_MONOTONIC = {gap} ns)")
