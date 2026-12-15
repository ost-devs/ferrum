> Tradução para leitura de `docs/workflow/reviews/ferrum-state-improvement-delta-crate.md` (commit `88facf6`). O original em inglês é o que vale.

# Revisão de coerência: `ferrum-state`, delta de aprimoramentos, parte `crate`

- **Commit a que os números de linha se referem:** 1a88cc9 (HEAD na revisão; árvore limpa).
- **Etapa:** o delta de aprimoramentos de `ferrum-state`, de 619f903 (release 0.1.0) até o HEAD (release 0.2.0 e parte (a) da revisão do fim da etapa).
- **Parte:** `crate` ([`.claude/agents/coherence-reviewer.md`](../../../claude/agents/coherence-reviewer-ptbr.md)), pelo `coherence-reviewer`.
- **Referência lida primeiro:** [`docs/progress/ferrum-state.md`](../../../../../docs/progress/ferrum-state.md); [`docs/parity/ferrum-state/conformance.md`](../../../../../docs/parity/ferrum-state/conformance.md); [`.claude/rules/decisions.md`](../../../claude/rules/decisions-ptbr.md); [`.claude/rules/rust-naming-decisions.md`](../../../claude/rules/rust-naming-decisions-ptbr.md); as entradas de `docs/decisions/` acrescentadas desde 619f903 (`git diff 619f903 HEAD -- docs/decisions/`): todo título e toda linha "Binding text", e por inteiro as entradas listadas no fim.
- `python3 tools/check_refs.py <the files of this part> --quiet`: `files 13 findings 0`. Todo achado abaixo é um que a verificação não relata.

## Achados

### R1 (b) — o grupo do plano "faster through an improvement" é a definição que a parte (a) substituiu
- **Texto.** [`docs/parity/ferrum-state/plan.md`](../../../../../docs/parity/ferrum-state/plan.md)`:77`: "*Groups*, from Ferrum after against cm6 at 100n: faster through an improvement (an entry whose `item_id` an adopted row lists, and whose Ferrum time changed against the floor beyond the band or which is new in the delta)".
- **Outro lado.** [`docs/decisions/method.md`](../../decisions/method-ptbr.md) "The end-of-stage review of `ferrum-state`'s improvement delta, part (a)", Decision 1: "`melhoria` takes an adopted row's entry only when the delta made it faster beyond the band, or it is new". [`tools/bench_report.py`](../../../../../tools/bench_report.py)`:103`: `group = "melhoria" if item in imp and change in ("novo", "mais rápido") else "nativo"`. O escape do ledger de 2026-12-15 nomeia este texto do plano como o defeito: "plan.md step 5 item 2 defined the group as an adopted row's entry whose time 'changed against the floor beyond the band'". O texto vinculante da decisão nomeia só `plan.md` passo 5 item 1, e o item 2 ainda guarda a regra substituída.
- **Verificado.**

### R2 (c) — a contagem de linhas feitas no passo 2: "Nine", depois dez listadas
- **Texto.** `docs/parity/ferrum-state/plan.md:25`: "Nine rows are made in step 3, in this order: `state.imp.001` (the pilot); batch A: `.013`, `.019`, `.015`, `.003`; batch B: `.016`, `.002`, `.012`, `.021`, `.018`."
- **Outro lado.** A lista tem dez ids. `docs/parity/ferrum-state/conformance.md:54` dá "*Adopted* (10)", e `raw/improvements.jsonl` tem dez linhas com status `adopted` (`python3 -c` sobre o arquivo: `.001`, `.002`, `.003`, `.012`, `.013`, `.015`, `.016`, `.018`, `.019`, `.021`).
- **Verificado.**

### R3 (a) — o registro de aprimoramentos no veredicto: 25 linhas e 5 candidatos, onde o registro agora tem 26
- **Texto.** `docs/parity/ferrum-state/conformance.md:53`: "25 rows in `raw/improvements.jsonl`."
- **Texto.** `:57`: "*Candidates* (5), each evaluated at the point its row names: `state.imp.009`, `.010`, `.011`, `.024`, `.025`."
- **Texto.** `:16` (G6): "5 candidates, each with a point of evaluation not yet past".
- **Outro lado.** `raw/improvements.jsonl` tem 26 linhas. `state.imp.026` é um `candidate`, acrescentado por [`docs/decisions/ferrum-state.md`](../../decisions/ferrum-state-ptbr.md) "What the improvement delta cost in time: four entries slower, accepted until `state.imp.026`'s point" (2026-12-15), depois do commit do veredicto, 99e3e90.
- **Nota.** Essa entrada também diz "Nothing else changes now. The verdict stands." Este achado é registrado para que o consultor possa dizer se a contagem do registro num veredicto que uma sessão posterior lê (G6, "Improvement register") faz parte do que continua valendo.
- **Verificado** (contagem de linhas; o alcance de "the verdict stands" cabe ao consultor ler).

### R4 (b) — uma instrução de push de uma vez só mantida no plano depois do M89
- **Texto.** `docs/parity/ferrum-state/plan.md:15`: "The workflow's first real run is the maintainer's next push: the orchestrator's next last message to the maintainer gives, in this order, `git tag -d ferrum-state-v0.1.0`, `git push origin :refs/tags/ferrum-state-v0.1.0`, `git push origin main`, then `git fetch --tags`, …"
- **Outro lado.** `docs/decisions/method.md` "M89: no push commands in a session's last message" (2026-12-15): "It goes. The last message names a command only when it is one the maintainer would not run on their own". A entrada da parte (a) resolve o E157 como confirmado, de modo que a execução que esta frase prepara já aconteceu, e o texto é também (d).
- **Verificado.**

### R5 (a) — "what remains" dos passos 3 e 4, com todo item feito
- **Texto.** `docs/parity/ferrum-state/plan.md:46`: "What remains of step 3 is Q221's fixes, in this order".
- **Texto.** `:54`: "What remains, in order (figure for items 1 and 2: about 900,000 tokens of worker runs, …)". Os itens 1 a 4 que se seguem estão escritos como trabalho a fazer.
- **Texto.** O título `:5`, "Improvement delta (in force)".
- **Texto.** `:82`: "then the end-of-stage review …, in which this section is reduced to its summary".
- **Outro lado.** `docs/progress/ferrum-state.md:5`–`:6`: o delta está na sua revisão do fim da etapa, depois do veredicto reformulado e do release 0.2.0. `python3 tools/ledger.py report ferrum-state` tem uma linha de passo para TQ, IQ, IQ2, 4a (TF, ID, V, ID2, V2, 4a-close), 4b (RD), item 4 (a) a (e), passo 5 e a marca de release 0.2.0. O próprio `:82` do plano adia a redução para esta revisão.
- **Verificado.**

### R6 (d) — resultados de execuções e números superados dentro do procedimento
- **Texto.** `docs/parity/ferrum-state/plan.md:27`: "Figure: 5.6 million tokens, set at the method review of 2026-12-13 (Q218, Q219); step 3 ran 6,551,872 through the closing call's first run, and E163 is refuted (the end-of-stage review reads where it went)."
- **Texto.** `:56`: "(ten at the decision; the hand list of Q232 left out `conformance-text.jsonl:370` and `:371`)".
- **Texto.** `:42`: o ensaio do lote A, com "passes at 9a37101 … and fails at 4f96503 when `.019` is left out".
- **Texto.** `:43`: "whose replays the consultant ran on 2026-12-13: every fixture compared at the last code commit mismatches at its base (`.001` 101 of 133, …)".
- **Texto.** `:11`: "the tag first made by hand, whose message was the entry's first line only, is deleted for it".
- **Outro lado.** Cada um é o resultado de uma execução ou uma lista corrigida mantida ao lado da regra sob a qual foi rodada. Os mesmos resultados estão em `docs/decisions/ferrum-state.md` (Q207, Q208, "Q232 and Q228") e `docs/decisions/method.md` (M70, a revisão no segundo 1M de tokens), que são os registros.
- **Verificado.**

### R7 (e) — entradas sob `.scratch/` que o plano pede para abrir, sem comando que as reconstrua
- **Texto.** `docs/parity/ferrum-state/plan.md:38`: "(`.018`: TB2's items 3 and 4, `.scratch/delta/step3/batch-b/tb2/items-3-4.patch`)".
- **Texto.** `:44`: "(the prototype `.scratch/delta/step3/pilot-review/reach_probe.py` gives these five at 2d59a42)".
- **Texto.** `:61`: "against P3's probe (`.scratch/delta/step4/P3/probe`)".
- **Outro lado.** Nenhum comando no plano nem em `conformance/README.md` escreve esses três caminhos. Em contraste, `.scratch/conformance/ferrum-state/fresh/decisions.jsonl` (`:44`) é reconstruído por `oracle_fresh.py`, como essa linha diz.
- **Nota.** O M68 (`docs/decisions/method.md`) é "a committed check cites only what a clone holds". `impl_check tree` e `card_check` o impõem para arquivos do crate e cartões, não para o plano.
- **Verificado** (nenhum comando de reconstrução achado lendo por inteiro o plano e `conformance/README.md`).

### R8 (f) — o design manda o leitor a seções do plano que não guardam mais as regras do replayer
- **Texto.** [`docs/parity/ferrum-state/design.md`](../../../../../docs/parity/ferrum-state/design.md)`:161`: "The "Implementation" section of `plan.md` says who writes it and when".
- **Texto.** `:163`: "read with the rules of `plan.md` "Implementation" ("Positions")".
- **Outro lado.** `docs/parity/ferrum-state/plan.md:185`–`:191`, "Implementation (closed 2026-11-19)", é um resumo que não guarda nem as regras de autoria do replayer nem as regras de "Positions". Elas estão sob "Standing rules for every stage that changes the crate": "The replayer" `:109`, "Positions" `:122`.
- **Verificado.**

### R9 (f) — `design.md` §5 cita o passo 5 (a) de "Conformance" do plano para `panics --reach`
- **Texto.** `docs/parity/ferrum-state/design.md:132`: "The static list of the pairs is `conf_check panics --reach`, on the call graph the compiler resolves (plan "Conformance" step 5 (a))."
- **Outro lado.** `docs/parity/ferrum-state/plan.md:201`, o resumo do passo 5, lista os subpassos (b) a (i) e não tem (a), e nenhuma linha da seção "Conformance" nomeia `panics --reach`. O texto que ele citava está em `git show a512703:docs/parity/ferrum-state/plan.md`, que `:203` nomeia para o procedimento como rodou.
- **Verificado.**

### R10 (c) — as regras de nomes que o design nomeia como vinculantes: N1–N17, com N18 em vigor e citada pelo design
- **Texto.** `docs/parity/ferrum-state/design.md:3`: "What binds beside this file: … `.claude/rules/rust-naming-decisions.md` (N1–N17)".
- **Outro lado.** `.claude/rules/rust-naming-decisions.md` tem N18 (`as_json`, `state.imp.018`), acrescentada por `docs/decisions/ferrum-state.md` "The improvement delta's step 2" (seu texto vinculante nomeia N18). O próprio `design.md:28` cita "(N18)".
- **Verificado.**

### R11 (a) — o cartão do verifier guarda a seção compartilhada da rodada do passo 4, que terminou
- **Texto.** [`docs/parity/ferrum-state/cards/verifier.md`](../../../../../docs/parity/ferrum-state/cards/verifier.md)`:5`–`:44`: "**What every run of step 4's round shares**", com o código "c7a83af", um bloco de base "Run at c5dd940", e linhas e listas da rodada.
- **Outro lado.** O próprio cabeçalho do cartão (`:3`): "a finished stage's sections leave it at the stage's end". Os outros três cartões do crate guardam só o cabeçalho. Toda execução de verifier e rechecker do delta está integrada (linhas do ledger até "4b recheck D"; o último commit que toca o cartão, df84fd6, integra `delta/RD`). O código não é mais só c7a83af: `conformance.md:3` dá "c7a83af's with the doc comments of de659b8, 62bdabc and 5682447".
- **Também (b).** `:40` lista os veredictos de panic como "`panic` `FINDING`, `UNREACHABLE`, `PRECONDITION`". `tools/conf_check.py:2641` (`ROUND_VERDICTS`) dá também `panic` `REMOVED`, que o Q231 acrescentou (`docs/decisions/ferrum-state.md` "Q231", texto vinculante `ROUND_VERDICTS`).
- **Também (e).** `:18` pede que a execução leia `.scratch/conformance/ferrum-state/panics/reach-8b108ea.jsonl`, que nenhum comando no cartão nem em `conformance/README.md` escreve com esse nome.
- **Verificado.**

### R12 (f) — a preparação do arquivo de progresso nomeia "the dated nightly the plan names"; o plano não nomeia nenhum
- **Texto.** `docs/progress/ferrum-state.md:10`: "the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names".
- **Outro lado.** `grep -n nightly docs/parity/ferrum-state/plan.md` não dá nenhuma linha. O nightly é nomeado em `tools/gates.py:40` (`NIGHTLY = "nightly-2026-11-23"`, cujo comentário também aponta para `docs/parity/ferrum-state/plan.md`) e nas linhas de `conformance/README.md` (`:24`, `:35`, `:43`, `:48`).
- **Verificado.**

### R13 (c) — o resumo da especificação declara como "what exists" contagens que a árvore não tem mais
- **Texto.** `docs/parity/ferrum-state/plan.md:181`: "What exists, checked by `python3 tools/spec_check.py ferrum-state`: 264 inventory rows (261 `CORE`, 3 `DROP`), 952 behaviors, 172 cm6 test cases, 4,965 fixtures in 5 chunks".
- **Outro lado.** `wc -l docs/parity/ferrum-state/raw/behaviors.jsonl` dá 968. Os cinco arquivos de chunk têm 1.710 + 1.276 + 426 + 546 + 1.162 = 5.120 fixtures. `conformance.md:12` dá 968 comportamentos e `:14` 5.120 fixtures de chunk. `python3 tools/spec_check.py ferrum-state` termina com "checks passed".
- **Nota.** `plan.md:90` qualifica suas próprias contagens como "those at the specification's approval"; `:181` não tem tal qualificação e está no presente. Baixo: está no resumo de uma etapa encerrada.
- **Verificado.**

## Arquivos lidos por inteiro
- `docs/parity/ferrum-state/plan.md`, `design.md`, `conformance.md`, `questions.md`
- `docs/parity/ferrum-state/cards/implementer.md`, `spec-auditor.md`, `test-writer.md`, `verifier.md`
- `docs/parity/ferrum-state/conformance/README.md`
- `docs/progress/ferrum-state.md`
- [`crates/ferrum-state/README.md`](../../../crates/ferrum-state/README-ptbr.md), [`src/README.md`](../../../crates/ferrum-state/src/README-ptbr.md), `Cargo.toml`, [`CHANGELOG.md`](../../../crates/ferrum-state/CHANGELOG-ptbr.md); o `Cargo.toml` da raiz
- Como referência: `.claude/rules/decisions.md` e `.claude/rules/rust-naming-decisions.md`.
- Como referência, as seguintes entradas de decisão por inteiro:
  - `docs/decisions/ferrum-state.md` de "The closing call of step 3" até "What the improvement delta cost in time";
  - `docs/decisions/method.md` M70, M89, "The method review at the third 1,000,000 tokens" e "The end-of-stage review … part (a)";
  - as entradas de 2026-12 acrescentadas a [`docs/decisions/foundation.md`](../../decisions/foundation-ptbr.md).

## Não lidos por inteiro
- **Entradas de decisão.** Das outras entradas acrescentadas desde 619f903 a `docs/decisions/ferrum-state.md` (passo 2 até Q227) e `docs/decisions/method.md` (M67 a M95, exceto as acima), só o título e a linha "Binding text": cerca de 290 KB juntas. Uma regra do plano ou do design que o corpo de uma delas mude além do que seu texto vinculante nomeia pode ter passado.
- **`docs/parity/ferrum-state/cards/`** não tem `rechecker.md` nem `cm6-researcher.md`, de modo que nenhum foi lido.
- **`src/README.md`** não foi regenerado. `crates/ferrum-state/src` não mudou desde 5682447 (`git log -- crates/ferrum-state/src`), e `delta/accepted/src-readme.txt` passou em 38b7d9b.
