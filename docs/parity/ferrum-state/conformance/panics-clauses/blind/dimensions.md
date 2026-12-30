# Dimensions of `Invalid tab size 0` out of `EditorState::facet`

Lines are the copy's `crates/ferrum-state/src/`. The way from the call to the panic: `facet` (`state.rs:416`), `facet_value` (`state.rs:952`), `ensure_addr` (`facet.rs:1293`), `compute_slot` (`facet.rs:1341`), for each input `provider_slot` (`facet.rs:1423`), `FacetSlot::compute` (`facet.rs:1505`), `FacetSlot::get` (`facet.rs:1495`), `TypedFacet::combine` (`facet.rs:257`), the `combine` of `TAB_SIZE` (`facet.rs:133-138`). The other way to that `combine`, `Configuration::resolve` (`facet.rs:1140`), is not taken by `facet`: it runs before there is a state to call it on.

## Values a branch reads

| Dimension | Read at | Values |
|---|---|---|
| `at`: from where the call is made, which gives whether the construction has ended (`compute_mode`), the thread, and the status of the slot | `facet.rs:1294`, `:1299`, `:1302`, `:1306`; `state.rs:933-939` | `field`: a field's `create` or `update`, listed first; `ro`: the function of an input of `READ_ONLY`, defined before `TAB_SIZE`; `pulled`: the function of an input of an application's facet, which a field's function reads; `late`: the same function, reached in the engine's own order; `input`: the function of the first computed input of `TAB_SIZE`; `dep`: the function of the field the first input depends on; `thread`: a field's function, on another thread; `clone`: a clone a field's function kept, read once the build has ended; `boom`: the same, the build having ended by a panic of a field's function before `TAB_SIZE` is computed; `bang`: the same, by a panic of a function run after `TAB_SIZE` is computed |
| `end`: how the build ended (observed, for `clone`, `boom` and `bang`) | `facet.rs:1302`; `state.rs:893-897` | `done`, `panicked`, `-` for a call made during the build |
| label `read1`, `read2`: the first call from that place, and the same call again once a panic of the first is caught (status `COMPUTING` left by the panic) | `facet.rs:1306-1312` | both, in each case |
| `read`: the facet asked for | `state.rs:953`; `facet.rs:1342`; its own slot's `deps` at `facet.rs:1439`, `:1454` | `tab`; a facet of the application with one computed input: `rd` (its function reads `TAB_SIZE`, declared in `deps`), `r` (reads it, not declared), `d` (declares it, does not read it), `rc` (reads it and catches the panic), `other` (neither) |
| `fnew`: whether that input is new in the reconfiguration | `facet.rs:1452` | 0, 1 |
| `build`: the mode of the computation | `facet.rs:1430`, `:1506`, `:1378` | `create`; `update` (a transaction that does not reconfigure); `reconf` (the intermediate state of a reconfiguration); `after` (the new state after that intermediate one) |
| `inputs`: the inputs of `TAB_SIZE`, in order | `state.rs:954`; `facet.rs:1126`, `:1153`, `:1260`, `:134` | in the first product `none`, `s`, `c`, `f`, `e`, `sc`, `cs`, in the second all: `none`; `s` static; `c` `compute`; `n` `compute_n` with one element; `f` `from`; `e` `compute_n` with none; `ec`, `es`: `e` above `c` or `s`; `sc`, `cs`, `cc` |
| `was`, `now`: what the first input that gives an element is in the start state, and what its function gives now (for a static one, its value before and after the reconfiguration) | `facet.rs:134`, `:1442`, `:1471` | 0, 2 each; `was` is `-` in `create`, and 0 only where another input is above it in the start state (`prov=raised`) |
| `below`: the input below it (`sc`, `cs`, `cc`) | `facet.rs:134` | 0, 2 |
| `prov`: the first input in the configuration before a reconfiguration | `facet.rs:1452`, `:1534` | `kept`, `new`, `raised` (it was below a static 2, which the reconfiguration takes away) |
| `dep`: the `deps` of the first input | `facet.rs:1046-1056`, `:1437-1439`, `:1454-1465` | `none`, `doc`, `sel`, `D` (a facet), `E` (a field), `missing` (a field the state does not have) |
| `tr`: what the transaction changes | `facet.rs:1437-1438` | `no`, `doc`, `sel` |
| `swap`: what the reconfiguration does to `D` or `E` | `facet.rs:1456-1462`, `:1129`, `:1396-1402` | `no`, `same` (replaced, its value equal), `other` (replaced, another value), `appears`, `gone` |

The size of a list of inputs is a fixed point of `inputs`; `0` against another number is the only branch on a value (`facet.rs:134`).

## Functions the application gives that the way calls

| Dimension | Called at | Forms |
|---|---|---|
| the function of an input of `TAB_SIZE` | `facet.rs:1432`, `:1441`, `:1470`, `:1476` | `was`, `now` above |
| the function of the read facet's input | the same lines | `read` above |
| `create`, `update` of the field `E` | `facet.rs:1385`, `:1399`, `:1406` | value changed or not by `tr` and `swap` |
| `deq`: `==` of the type of `D`'s or `E`'s value | `facet.rs:278`, `:1461` | `y` agrees with the default, `n` its negation |
| `dcmp`: the `compare` of `D` or `E` | `facet.rs:1144`, `:1386`, `:1521`, `:1540` | `y`, `n` as above |
| `dcin`: the `compare_input` of `D` | `facet.rs:1442`, `:1471` | `y`, `n` |
| `dcomb`: the `combine` of `D` | `facet.rs:278`, `:1502` | `list` (the default), `own` |

`TAB_SIZE` has no `compare` nor `compare_input` of the application: its values compare as numbers.

## The two products

The caller's side (`at`, `read`, `fnew`) and the input's side (`prov`, `swap`, the functions of `D` and `E`) meet only in the status of the slots, so the probe runs two full products, not their product:

- `P=place`: `build`, `at`, `read`, `fnew`, `inputs`, `was`, `now`, `below`, `prov`, `dep` in `none`, `doc`, `E`, `missing`, `tr` in `no`, `doc`, `swap` in `no`, `appears`, and the functions of `E` in the form that agrees.
- `P=value`: `at=field`, `read=tab`, and every value of all the other dimensions.

A combination no caller can build is left out: a state whose inputs are all static with 0 first (resolving its configuration panics before there is a state), a start state that would itself have a first input of 0. A combination whose place is never reached (a build that panicked before it) makes no call and gives no line; the probe counts both on stderr.
