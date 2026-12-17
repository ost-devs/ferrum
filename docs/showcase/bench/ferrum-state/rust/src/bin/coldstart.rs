//! Cold start, the launcher of both sides (`docs/showcase/bench/ferrum-state/method.md`, "Cold start"): it starts
//! the side's process again and again and times each start from outside.
//!
//!     coldstart --side ferrum --bin-dir <dir of cold and empty> --root <tree> --doc <id> --keys <keys file to write>
//!               --out <file.json> --samples <file.txt>
//!     coldstart --side cm6 --node <path of node> --root <tree> --doc <id> --keys <keys file to write>
//!               --out <file.json> --samples <file.txt>
//!
//! Ferrum's process is `<bin-dir>/cold`, cm6's `node cm6/cold.mjs` (from the working directory); the empty process
//! of each runtime is `<bin-dir>/empty` and `node cm6/empty.mjs`. Each start's wall time runs from just before the
//! process is spawned to the moment its first line is read from its standard output; the time inside the process is
//! the one that line reports. The first start of each is reported apart, then STEADY_AT_LEAST more, a started
//! process and an empty one in turn.

use serde_json::{Value, json};
use showcase_ferrum_state::*;
use std::io::{BufRead, BufReader, Read};
use std::path::PathBuf;
use std::process::{Command, Stdio};
use std::time::Instant;

/// One start: the wall time to the first line, the line, and what the process printed after it.
struct Start {
    wall_ns: u64,
    line: Value,
    rest: String,
}

fn start(program: &PathBuf, args: &[String]) -> Start {
    let t0 = Instant::now();
    let mut child = Command::new(program)
        .args(args)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::inherit())
        .spawn()
        .unwrap_or_else(|e| panic!("{}: {e}", program.display()));
    let mut out = BufReader::new(child.stdout.take().unwrap());
    let mut line = String::new();
    out.read_line(&mut line).unwrap();
    let wall_ns = t0.elapsed().as_nanos() as u64;
    let mut rest = String::new();
    out.read_to_string(&mut rest).unwrap();
    let status = child.wait().unwrap();
    assert!(status.success(), "{} exited {status}", program.display());
    let line: Value = serde_json::from_str(&line).unwrap_or_else(|_| panic!("{}: no line {line:?}", program.display()));
    Start { wall_ns, line, rest }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let side = arg(&args, "--side");
    let root = root(&args);
    let id = arg(&args, "--doc");
    let doc = entry(&root, id);
    let file = std::fs::canonicalize(root.join(doc["file"].as_str().unwrap())).unwrap();
    let text = text(&root, &doc);
    let block_entry = block_of(&root, &doc);
    let block = self::text(&root, &block_entry);
    // the keystrokes: the block's grapheme clusters as the typing scenario cuts them (`clusters`), written once,
    // separated by NUL, for the started processes of both sides
    let keys = clusters(&block);
    let keys_path = PathBuf::from(arg(&args, "--keys"));
    std::fs::write(&keys_path, keys.join("\0")).unwrap();
    let keys_path = std::fs::canonicalize(&keys_path).unwrap();
    // where typing starts: the end of the middle line, as the typing scenario types (`middle`), in the side's unit
    let m = middle(&text);
    let (unit, at, doc_length) = match side {
        "ferrum" => ("UTF-8 byte", m.line_to, text.len()),
        "cm6" => ("UTF-16 code unit", text[..m.line_to].encode_utf16().count(), text.encode_utf16().count()),
        _ => panic!("--side ferrum|cm6"),
    };
    let child_args = |script: Option<&str>, cold: bool| -> Vec<String> {
        let mut a: Vec<String> = script.map(|s| std::fs::canonicalize(s).unwrap().display().to_string()).into_iter().collect();
        if cold {
            a.extend([
                "--file".into(),
                file.display().to_string(),
                "--keys".into(),
                keys_path.display().to_string(),
                "--at".into(),
                at.to_string(),
            ]);
        }
        a
    };
    let (cold_prog, cold_args, empty_prog, empty_args) = if side == "ferrum" {
        let dir = std::fs::canonicalize(arg(&args, "--bin-dir")).unwrap();
        (dir.join("cold"), child_args(None, true), dir.join("empty"), child_args(None, false))
    } else {
        let node = std::fs::canonicalize(arg(&args, "--node")).unwrap();
        (node.clone(), child_args(Some("cm6/cold.mjs"), true), node, child_args(Some("cm6/empty.mjs"), false))
    };
    let clock = clock_overhead();
    let n = STEADY_AT_LEAST + 1;
    let (mut c_wall, mut c_inside, mut c_opened, mut c_loaded) = (vec![], vec![], vec![], vec![]);
    let (mut e_wall, mut e_inside) = (vec![], vec![]);
    let mut typed_ok = true;
    for _ in 0..n {
        let c = start(&cold_prog, &cold_args);
        c_wall.push(c.wall_ns);
        c_inside.push(c.line["inside_ns"].as_u64().unwrap());
        c_opened.push(c.line["opened_ns"].as_u64().unwrap());
        if let Some(l) = c.line["loaded_ns"].as_u64() {
            c_loaded.push(l);
        }
        typed_ok &= c.rest.trim() == "{\"typed_doc_ok\": true}";
        let e = start(&empty_prog, &empty_args);
        e_wall.push(e.wall_ns);
        e_inside.push(e.line["inside_ns"].as_u64().unwrap());
    }
    let mut all = Vec::new();
    for s in [&c_wall, &c_inside, &e_wall, &e_inside] {
        all.extend_from_slice(s);
    }
    write_samples(arg(&args, "--samples"), &all);
    let part = |v: &[u64]| json!({"first_ns": v[0], "steady": stats(&v[1..])});
    let env = |k: &str| std::env::var(k).ok();
    // a command as recorded: each path under the tree's root, or under the working directory, written from there
    let tree = std::fs::canonicalize(&root).unwrap().display().to_string() + "/";
    let cwd = std::env::current_dir().unwrap().display().to_string() + "/";
    let shown = |prog: &PathBuf, a: &[String]| -> Vec<String> {
        std::iter::once(prog.display().to_string())
            .chain(a.iter().cloned())
            .map(|x| match (x.strip_prefix(&cwd), x.strip_prefix(&tree)) {
                (Some(r), _) => r.to_string(),
                (None, Some(r)) => r.to_string(),
                _ => x,
            })
            .collect()
    };
    let mut started = json!({
        "program": shown(&cold_prog, &cold_args),
        "wall": part(&c_wall),
        "inside": part(&c_inside),
        "opened": part(&c_opened),
    });
    if !c_loaded.is_empty() {
        started["engine_loaded"] = part(&c_loaded);
    }
    write(
        arg(&args, "--out"),
        &json!({
            "side": side,
            "scenario": "cold-start",
            "document": id,
            "block": block_entry["id"],
            "unit": unit,
            "doc_length": doc_length,
            "at": at,
            "keys": keys,
            "keystrokes": keys.len(),
            "starts": n,
            "started": started,
            "runtime_empty": {
                "program": shown(&empty_prog, &empty_args),
                "wall": part(&e_wall),
                "inside": part(&e_inside),
            },
            "typed_doc_ok": typed_ok,
            "env": {"NODE_OPTIONS": env("NODE_OPTIONS"), "NODE_COMPILE_CACHE": env("NODE_COMPILE_CACHE")},
            "samples": "in ns, one per line: the started process's wall times, then its times inside, then the empty process's wall times, then its times inside; each list in the order of the starts, the first start first",
            "clock_overhead_ns": clock,
        }),
    );
}
