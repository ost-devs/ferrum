> Tradução para leitura de `docs/workflow/reviews/method-improvement-delta-roles-and-tools.md` (commit `88facf6`). O original em inglês é o que vale.

# Revisão de coerência: delta de aprimoramentos de `ferrum-state`, parte `roles and tools`

- **Os números de linha se referem a:** 1a88cc9. O HEAD agora é ae947b2, que acrescenta uma linha a [`docs/progress/ledger.jsonl`](../../../../../docs/progress/ledger.jsonl) e nada mais (`git diff --stat 1a88cc9 ae947b2`), de modo que os números de linha valem também em ae947b2.
- **Etapa:** o delta de aprimoramentos de `ferrum-state`. Começa em 619f903 (release 0.1.0) e termina com a revisão que se segue ao seu passo 5. O release 0.2.0 está feito: a tag `ferrum-state-v0.2.0` está no origin.
- **Parte:** roles and tools.
- **Referência lida primeiro:**
  - [`docs/progress/ferrum-state.md`](../../../../../docs/progress/ferrum-state.md);
  - [`docs/parity/ferrum-state/conformance.md`](../../../../../docs/parity/ferrum-state/conformance.md);
  - [`.claude/rules/decisions.md`](../../../claude/rules/decisions-ptbr.md) e [`rust-naming-decisions.md`](../../../claude/rules/rust-naming-decisions-ptbr.md), com seus diffs desde 619f903;
  - toda entrada de [`docs/decisions/method.md`](../../decisions/method-ptbr.md) e [`docs/decisions/ferrum-state.md`](../../decisions/ferrum-state-ptbr.md) escrita desde 619f903 (M67 a M95, Q195 a Q233, a aceitação do veredicto reformulado, e as entradas da parte (a)), cada uma com seu texto vinculante.

As citações abaixo são cortadas com `…` onde uma linha é longa.

## Achados

### R1 (b): o stop-loss de uma continuação, no skill, contra o M95
- **Texto.** [`.claude/skills/ferrum-run/SKILL.md`](../../../claude/skills/ferrum-run/SKILL-ptbr.md)`:26` (item 7): "Stop a step … when a run written from a stopped run's account reaches its report line too (its card says `**Continues:**`, and `card_check` holds the next one to the stop-loss, M81)".
- **Outro lado.**
  - [`docs/workflow/README.md`](../README-ptbr.md)`:118` ("Stop-loss"): "when a run written from a stopped run's account ends with items of its card not committed (a continuation that passes its line with every item committed and its checks passing is merged as any other, its overrun in its row: M95)".
  - A decisão é `docs/decisions/method.md`, "M95". Pelo texto do skill, uma continuação que só chegou à sua linha de relatório para o passo. Pelo M95, é integrada quando todo item está commitado.
- **Situação.** Verificado.

### R2 (b)/(c): quando a marca de release é feita
- **Texto.** `.claude/skills/ferrum-run/SKILL.md:29` (item 10): depois das três partes (a), (b) e (c) da revisão, "Then the release mark (`docs/workflow/conformance.md` §4) where a verdict was accepted or restated. After the review, write the stage report …".
- **Outro lado.**
  - [`docs/workflow/conformance.md`](../conformance-ptbr.md)`:150`: a versão e a entrada são escritas "in one commit … before the next step of the crate starts".
  - [`docs/parity/ferrum-state/plan.md`](../../../../../docs/parity/ferrum-state/plan.md)`:82`: "Then the release mark: the crate's version becomes 0.2.0 … ; then the end-of-stage review".
  - `docs/progress/ferrum-state.md` "Stage": a revisão vem "after the restated verdict (… accepted; release 0.2.0)".
  - A árvore: `git ls-remote --tags origin` lista `refs/tags/ferrum-state-v0.2.0` (1ce07b1). A marca foi feita antes da revisão, como dizem o plano e o roteiro, e não depois da parte (c), como diz o skill.
- **Situação.** Verificado.

### R3 (a): o tamanho do relatório completo do ledger
- **Texto.** `.claude/skills/ferrum-run/SKILL.md:50`: "The full report (`python3 tools/ledger.py report`, about 60,000 characters) is read by a step that needs one entry in full".
- **Outro lado.** `python3 tools/ledger.py report | wc -c` imprime `95012` no HEAD.
- **Situação.** Verificado.

### R4 (b): uma prática que agora é método, mantida nas notas
- **Texto.** [`.claude/skills/ferrum-run/notes.md`](../../../claude/skills/ferrum-run/notes-ptbr.md)`:24`: "A gates run writes its outputs inside the repository (`.scratch/` for what is not committed), never only in the session's scratch directory, and each part's outputs are committed with their README row as soon as that part ends … (M84) (2026-12-14)".
- **Outro lado.**
  - `notes.md:3`: "A practice that becomes method moves to the workflow document it belongs to and is removed here."
  - M84 e M85 (`docs/decisions/method.md`, "M84 and M85") a tornaram método. Está em `docs/workflow/README.md` §5 "Gates runs" (linha 143) e em [`tools/gates.py`](../../../../../tools/gates.py) (seu docstring, linhas 7–12).
- **Situação.** Verificado.

### R5 (b)/(a): o docstring de `tools/at_commit.py` descreve o uso por script, que o M94 substituiu
- **Texto.** `python3 tools/at_commit.py --help` (seu docstring):
  - "The tools take the repository root from their own path, so a gate run at a commit that is not HEAD needs a tree of that commit …";
  - "A gate script calls it once per commit, `w=$(python3 tools/at_commit.py <c> <dir> ... | tail -1)`, and removes the tree with `git worktree remove --force <dir>` at its end."
- **Outro lado.**
  - `docs/workflow/README.md` §5 "Gates runs" (linha 143): uma execução de portões é uma chamada de `tools/gates.py`, nunca um script novo, sempre numa árvore de `at_commit` (a do HEAD quando não há `--at`). Isto é o M94 (`docs/decisions/method.md`, "M94, E180 and the acceptance of ferrum-state's restated verdict").
  - `tools/gates.py:7`: "always in a tree of `tools/at_commit.py` at the commit the outputs name (M94): --at's, or else HEAD's".
  - `tools/gates.py:93`: "always a tree of its own (M94)".
  - `tools/gates.py:381` chama `at_commit.py` em toda execução.
- **Situação.** Verificado.

### R6 (a)/(c): a linha de `at_commit` em `tools/README.md`
- **Texto.** [`tools/README.md`](../../../tools/README-ptbr.md)`:26`, Used in: "every gate run at a commit other than HEAD (a row's code commit, a rerun at an old commit), called by the gate's script".
- **Outro lado.** O mesmo que R5: M94, `tools/gates.py:7`, `:93` e `:381`. Toda execução de portão passa por `gates.py`, que chama `at_commit` também no HEAD, e nenhum script de portão o chama.
- **Situação.** Verificado.

### R7 (b)/(c): a linha de `conf_check` diz que `panics --reach` recusa um ponto num impl de trait alheia
- **Texto.** `tools/README.md:30` (a parte `panics --reach`): "it fails on a public function or a site with no MIR body …, a site inside an impl of a trait the crate does not define, an `open` pair not listed …".
- **Outro lado.**
  - A decisão é `docs/decisions/method.md`, "M78", cuja última parte diz "The refusal of a site inside such an impl goes".
  - `tools/README.md:25` (a linha de `mir_graph`): "a panic site inside such an impl is a site like any other".
  - O código de `panics --reach` (`tools/conf_check.py` por volta de 3375–3440) não tem tal recusa.
- **Situação.** Verificado.

### R8 (b)/(c): a linha de `conf_check` sobre `items` não tem `IMPROVED`
- **Texto.** `tools/README.md:30` (a parte `items`) deriva `DECIDED DEVIATION` "from a deviation row of the item or a `cm6 deviation:` line citing one, or sitting in the doc comment of the item's `cm6:` line", e não nomeia `IMPROVED`.
- **Outro lado.**
  - A decisão é `docs/decisions/ferrum-state.md`, "The restated verdict accepted, with Q233 and the label `IMPROVED`"; seu texto vinculante nomeia `tools/conf_check.py` `items`.
  - `python3 tools/conf_check.py --help`, linhas 105–109: "IMPROVED (a cm6 deviation line in its doc comment citing an adopted row of raw/improvements.jsonl; both: DECIDED DEVIATION + IMPROVED)".
  - O código o deriva (`tools/conf_check.py` por volta de 2165 e 2222).
- **Situação.** Verificado.

### R9 (c)/(b): o docstring de `conf_check` diz que `round --close` falha onde o Q226 faz uma linha
- **Texto.** `python3 tools/conf_check.py --help`, linhas 183–186, sobre `round --close`: "fails on a CLOSED mutant line the runs did not catch, … and on a CLOSED branch or line the coverage lists as missed (M53)".
- **Outro lado.**
  - A decisão é `docs/decisions/method.md`, a entrada Q225/Q226: um ramo ou linha CLOSED que uma cobertura completa ainda lista é uma linha `closed:reopened`.
  - `tools/README.md:30` diz o mesmo ("instead of failing").
  - `tools/conf_check.py:2937–2942` acrescenta a linha `closed:reopened`. `tools/README.md:5` faz do docstring "the reference where the two differ", de modo que os dois dão ao único comportamento duas regras.
- **Situação.** Verificado.

### R10 (c): docstrings que deixam de fora o que uma decisão pôs na ferramenta
`tools/README.md:5`: "each tool's docstring, which `--help` prints, lists them all and is the reference where the two differ". O seguinte falta no que `--help` imprime, enquanto o código e a linha do README o têm:
- **`conf_check mutants-missed --timeouts <path>` (M86).**
  - Falta no uso em `conf_check --help`, linhas 61–67.
  - Está no docstring e no código da função (`tools/conf_check.py:2440`, `:2443`, `:2455`) e na linha do README (`tools/README.md:30`: "`… mutants-missed <dir> … [--rerun <dir>] … [--timeouts <path>]`").
- **`conf_check coverage` (Q226).**
  - `--help` linhas 52–54 não dizem que a cobertura deve vir de uma execução em que os testes `#[ignore]` rodaram.
  - O código o diz em `tools/conf_check.py:2889`.
- **`conf_check recheck --results` (M91/E180, M94).**
  - `--help` linhas 114–125 não dizem que cada concordância nomeia em `settled` toda verificação que sua linha cita.
  - O código falha nisso (`tools/conf_check.py:1332–1335` e `:1757`: "each agreement names in `settled` every check its line cites, read for what it is cited for (M91, E180)").
- **`impl_check tree`, a verificação de `.scratch/` do M68.**
  - `python3 tools/impl_check.py --help`, linhas 8–14, dá `tree` sem a verificação de um caminho `.scratch/` que um clone não tem.
  - `tools/README.md:16` a tem.
- **`impl_check code` e testes ignorados (M69).** `impl_check --help` não dá a regra de um teste ignorado. `tools/README.md:16` dá: "`handoff` no longer fails on an ignored test that gives its reason …".
- **As opções de `impl_check row-gate`.**
  - `impl_check --help`, linha 26, dá `--later` e `--floor` como obrigatórias no uso.
  - A linha do README (`tools/README.md:16`) e a regra de cartão (`docs/workflow/README.md:134`, "with no row … within a delta's batch, with `--later` and `--floor`") as tornam opcionais.

**Situação.** Verificado. Cada item foi lido na saída de `--help` guardada, no código nas linhas citadas e na linha do README.

### R11 (c)/(a): o docstring de `tools/mir_graph.py`
- **Texto.** O docstring de `tools/mir_graph.py`. Suas regras do percurso citam só "ferrum-state's conformance plan, step 5 (a)" e o M77. Diz "Used by `tools/conf_check.py <crate> panics --reach`; not run on its own".
- **Outro lado.**
  - O M78 (`docs/decisions/method.md`, "M78") acrescentou as arestas de leituras estáticas e as entradas por impls de traits alheias. Estão no código em `tools/mir_graph.py` 82–99, 173–181 e 237–238, e o texto vinculante do M78 nomeia `mir_graph.py`. O docstring não nomeia nenhuma delas.
  - `tools/README.md:25` dá um segundo usuário, `conf_check g6 --row`.
- **Situação.** Verificado.

### R12 (d): linhas de `tools/README.md` guardam históricos de tentativas e comportamento substituído ao lado das suas regras
- **Texto.**
  - `tools/README.md:16` (`impl_check`): "`handoff` no longer fails on an ignored test that gives its reason (`#[ignore = "…"]`)". É a regra velha mantida com sua correção.
  - `tools/README.md:24` (`ledger`): "(`--all` prints them: 52,690 bytes against 41,789 on 2026-11-27)".
  - `tools/README.md:25` (`mir_graph`): "`.016` gains `TextIntoIter::next`, an entry the old graph missed; the pilot's, batch A's, `.002`'s and `.021`'s lists are unchanged".
  - `tools/README.md:26` (`at_commit`): "(M75: `run4.sh` failed four times on what such a tree lacked; …".
  - `tools/README.md:28` (`bench_report`): "Tried 2026-12-14 on `docs/parity/ferrum-state/conformance/f/g8/` …: 242 entries each in one group (157 `nativo`, 41 `parecido`, 44 `lento`)". Esta tentativa foi rodada sob a regra de `melhoria` antes de a parte (a) mudá-la.
  - `tools/README.md:29` (`check_refs`): "tried 2026-12-15: a seeded plan …" e "tried 2026-12-15 on a seeded file …".
  - `tools/README.md:30` (`conf_check`): "before the fixes, records of two threads written at once broke a log line …", "before the fixes, a stale `…", e "earlier tries 2026-12-05 in a worktree at 8be659c: …".
- **Outro lado.**
  - `tools/README.md` é a tabela em que um orquestrador e seus workers agem (`.claude/skills/ferrum-run/SKILL.md` item 3; `docs/progress/ferrum-state.md` "Read before acting" nomeia suas linhas de `conf_check` e `ledger`).
  - `bench_report --help` linhas 16–19 dão a regra de `melhoria` como é agora: uma entrada que um aprimoramento tornou mais lenta nunca é `melhoria`.
  - Se um registro de tentativa pertence a uma linha cabe ao consultor classificar.
- **Situação.** Verificado como presente.

### R13 (d): definições de agentes guardam históricos de execuções dentro das suas regras
- **Texto.**
  - [`.claude/agents/implementer.md`](../../../claude/agents/implementer-ptbr.md)`:33`: "Four of five lines of the first improvement stated cases it does not make or left out its limit (M69)." e "A clause of batch B said cm6 "ignores" a skip its author's own run showed it moving (M69, 2026-12-14)".
  - [`.claude/agents/consultant.md`](../../../claude/agents/consultant-ptbr.md)`:45`: "three decisions of `ferrum-state`'s delta step 2 would have failed its gates for a reason the tools' code showed (M67)" e "five calls of that delta read `guard.…`".
  - `.claude/agents/consultant.md:101`: "Six escapes wrote such a fact from memory (Q161, Q165, Q176, Q180, Q181, Q223: …)".
  - `.claude/agents/consultant.md:146`: "`ferrum-state`'s delta step 2 decided seventeen rows and five questions in one call, wrote nothing, and needed two more calls (576,181 tokens, M67)".
  - [`.claude/agents/verifier.md`](../../../claude/agents/verifier-ptbr.md)`:20`: "A batch's verifier wrote that a kind was equal on both while its own two outputs differed on the case it cited, and generalized from one call (Q224)."
- **Outro lado.**
  - `docs/workflow/README.md:133` ("Context") permite que uma regra dê sua razão junto com a instrução (W28). Se uma razão dada como resultado de uma execução é uma razão ou um histórico cabe ao consultor classificar.
  - Cada um é o resultado de uma execução escrito numa definição que roda a cada spawn.
- **Situação.** Verificado como presente.

### R14 (f): `--help` não imprime o docstring de várias ferramentas
- **Texto.** `tools/README.md:5`: "each tool's docstring, which `--help` prints, lists them all".
- **Outro lado.** As saídas no HEAD:
  - `python3 tools/check_refs.py --help` imprime `files 0 findings 0`: toma `--help` como um caminho.
  - `python3 tools/ferrum_pub.py --help`, `tools/src_readme.py --help` e `tools/spec_synth.py --help` terminam num traceback de `IndexError` ou `ValueError`.
  - `python3 tools/spec_facts.py --help` e `tools/oracle_fresh.py --help` terminam num `FileNotFoundError` em `/ferrum/docs/parity/--help/…`.
  - `python3 tools/mir_graph.py --help` não imprime nada.
  - `tools/card_check.py` lê as linhas de uso do docstring de uma ferramenta "(what `--help` prints)" para conferir os comandos de um cartão (`card_check --help`, linhas 28–31). Isso funciona sobre o docstring, não sobre `--help`, de modo que não depende disto.
- **Situação.** Verificado. Toda saída foi guardada e lida.

### R15 (c): o `--label` de `bench_report` na sua linha e no seu docstring
- **Texto.** `tools/README.md:28`: "`[--label before=…,after=…]`".
- **Outro lado.** `python3 tools/bench_report.py --help`, linha 5: "`[--label before=..,after=..,cm6=..]`".
- **Situação.** Verificado. A diferença é pequena: a linha deixa de fora uma chave.

### R16 (f): referências a "plan step 5 (a)…(i)" da conformidade encerrada levam ao passo 5 do delta
- **Texto.**
  - `tools/README.md:16`: "it printed what plan step 5 (g) R says and nothing else".
  - `tools/README.md:30`: "plan step 5 (g)'s input by the runs of "The runs of (g)", Q182", "plan step 5 (g′) item 3", "a C run's estimate is 50,000 plus 1.27 times its figures (plan step 5 (g) "After the pilot")", "plan step 5 (f)", "plan step 5 (b)", "plan step 5 (b) and (g)", e "(plan step 5 (a))".
  - Os docstrings e comentários de [`tools/conf_check.py`](../../../../../tools/conf_check.py) dizem o mesmo, em 174, 967, 1018, 1035, 1347–1379, 2553–2567, 2646–2753, 2833, 2937 e 3375. Exemplos:
    - `:2567`: "`ROUND_FACTOR = {"C": 1.27,  # … (plan step 5 (g) "After the pilot", M47)`";
    - `:3375`: "`panics --reach` (plan step 5 (a) "after (b)", Q151, E73)".
  - [`tools/check_refs.py`](../../../../../tools/check_refs.py)`:165` diz "ferrum-state's plan step 5 (e) had grown to one line …".
- **Outro lado.**
  - `docs/parity/ferrum-state/plan.md:73` agora é "**Step 5. The release mark, the benchmark page and the review.**", o passo 5 do delta, sem subpassos (a) a (i).
  - `grep -c "After the pilot" docs/parity/ferrum-state/plan.md` imprime `0`.
  - O passo 5 da conformidade está no resumo encerrado (`plan.md:201`: "(g) to (g‴), a re-check (h), and the verdict (i)"). Seu texto está só em `git show a512703:docs/parity/ferrum-state/plan.md` (`plan.md:203`), onde "After the pilot" ocorre duas vezes.
  - As linhas do README e as ferramentas não nomeiam esse commit. As referências são anteriores ao delta: a seção foi reduzida em 0a2827b, um ancestral de 619f903. Desde que o delta acrescentou seu próprio Step 5 ao plano, "plan step 5" leva a esse passo.
- **Situação.** Verificado.

### R17 (a)/(c): a coluna "Used in" de `conf_check` e `oracle_patch` contra os papéis que os rodam
- **Texto.**
  - `tools/README.md:30` (`conf_check`), Used in: "conformance step 1, run by the orchestrator".
  - `tools/README.md:32` (`oracle_patch`): "run by the orchestrator, `run` by a worker".
- **Outro lado.**
  - `.claude/agents/implementer.md:33` faz o implementer rodar `python3 tools/conf_check.py <crate> g6 --row <row id> --changed <base>`, e também `run`, `run --plain` e depois `python3 tools/oracle_patch.py <crate> join <patched…>` e `clauses` (M95).
  - [`.claude/agents/rechecker.md`](../../../claude/agents/rechecker-ptbr.md)`:17–19` faz o rechecker rodar `conf_check recheck-derive`, `recheck-reveal` e `recheck-settle`.
  - `tools/README.md:30` mesmo dá `line`, `round-check` e `mutant-probe` como rodados por verifiers.
- **Situação.** Verificado.

### R18 (c), suspeito: onde ficam as sondas do cm6
- **Texto.** `tools/README.md:38`: as sondas "live in `docs/parity/<crate>/oracle/cm6/<chunk>/`".
- **Outro lado.** [`.claude/agents/cm6-researcher.md`](../../../claude/agents/cm6-researcher-ptbr.md)`:22` escreve suas sondas sob `.scratch/cm6-researcher/`.
- **Situação.** Suspeito. Os dois podem descrever sondas diferentes: sondas commitadas da especificação, e execuções descartáveis de um pesquisador. Não achei texto que diga quais sondas vão onde. A diferença também é anterior ao delta.

## Verificados e não achados
- Os cinco pontos de chamada do `consultant.md` contra `docs/workflow/README.md` §7.
- O alcance de `commit_refs` ([`.claude/hooks/commit_refs.py`](../../../../../.claude/hooks/commit_refs.py)`:11`, `:57`).
- A nota do M90 removida das notas.
- A regra de push do M89 no skill.
- A contagem de `lang-cases`.
- Os limites de `part.py`; `--brief` (6.710 bytes).
- A lista de agentes do skill `ferrum`.
- `RECHECK_HIDDEN` de `guard.py` contra `recheck-delta.jsonl`.
- `card_check`, `ledger`, `release` e `gates`: seus helps contra M68, M71, M76, M80, M81, M82, M70 e M84/M85/M94.
- `join` e `clauses` de `oracle_patch` contra o M95.
- O help de `spec_check`.
- As referências aos itens 1–4 do passo 0 e aos itens 1, 3 e 4 do passo 3 de "Improvement delta" do plano em `card_check`, `oracle_fresh`, `impl_check`, `conf_check` e `oracle_patch`. Existem em `plan.md` 17–21 e 28–40 e dizem o que é citado.
- `python3 tools/check_refs.py .claude tools` imprime `files 56 findings 0`.

## Arquivos lidos
- **Lidos por inteiro:**
  - `.claude/agents/`: `consultant.md`, [`coherence-reviewer.md`](../../../claude/agents/coherence-reviewer-ptbr.md), `implementer.md`, `rechecker.md`, `verifier.md`, [`test-writer.md`](../../../claude/agents/test-writer-ptbr.md), [`spec-auditor.md`](../../../claude/agents/spec-auditor-ptbr.md), `cm6-researcher.md`, [`rust-researcher.md`](../../../claude/agents/rust-researcher-ptbr.md), [`translator.md`](../../../claude/agents/translator-ptbr.md);
  - `.claude/skills/ferrum-run/SKILL.md` e `notes.md`;
  - [`.claude/skills/ferrum/SKILL.md`](../../../claude/skills/ferrum/SKILL-ptbr.md);
  - [`.claude/skills/consultant-context/SKILL.md`](../../../claude/skills/consultant-context/SKILL-ptbr.md) e `part.py`;
  - [`.claude/skills/mirrors/SKILL.md`](../../../claude/skills/mirrors/SKILL-ptbr.md) e `package.json`;
  - [`.claude/settings.json`](../../../claude/settings-ptbr.md);
  - os docstrings de `.claude/hooks/commit_refs.py`, `guard.py`, `no_wait_loop.py`, `ptbr_sync.py`, `session_refresh.py` e `stop_line.py`;
  - `tools/README.md`;
  - o docstring ou `--help` de cada ferramenta sob `tools/`: `at_commit`, `bench_report`, `card_check`, `check_refs`, `conf_check`, `ferrum_pub`, `gates`, `impl_check`, `ledger`, `mir_graph`, `oracle_fresh`, `oracle_patch`, `release`, `render`, `spec_check`, `spec_facts`, `spec_synth`, `src_readme`, `trace_diff`, `cm6/setup_harness`.
- **Lidos só em parte:**
  - `.claude/skills/mirrors/fetch_mirrors.py`, `fetch_pages.py` e `fetch_web.py`: seus docstrings e o help do argparse, não cada linha de código;
  - `.claude/skills/mirrors/package-lock.json`: só sua estrutura.
  - Essas partes não têm nenhuma afirmação sobre a qual um leitor aja além dos seus docstrings.
