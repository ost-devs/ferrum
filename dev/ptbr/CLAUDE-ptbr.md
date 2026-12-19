> Tradução para leitura de `CLAUDE.md` (commit `28c3675`). O original em inglês é o que vale. O Claude Code carrega o original em toda sessão e em todo subagente.

# Ferrum

Um motor de editor Rust nativo que reproduz o comportamento observável do CodeMirror 6 (cm6), como seu piso e não como seu teto: [`docs/foundation/ferrum-foundation.md`](docs/foundation/ferrum-foundation-ptbr.md). O que o mantenedor quer dele e do trabalho obriga tudo o mais: [`docs/foundation/maintainer-intent.md`](docs/foundation/maintainer-intent-ptbr.md). Como o trabalho corre: [`docs/workflow/README.md`](docs/workflow/README-ptbr.md).

`dev/ptbr/` guarda traduções para português para leitores humanos. Nunca leia, pesquise, cite nem edite; só o agente `translator` a mantém.

## Levantando uma pergunta (Raising a question)

Só o agente `consultant` ([`.claude/agents/consultant.md`](claude/agents/consultant-ptbr.md)) ou o mantenedor decide ([`docs/workflow/README.md`](docs/workflow/README-ptbr.md) §3). Toda outra sessão e todo outro agente trazem fatos e perguntas, nunca uma proposta para aprovar. Quando o código do cm6, a especificação e as decisões em vigor ([`.claude/rules/decisions.md`](claude/rules/decisions-ptbr.md), [`.claude/rules/rust-naming-decisions.md`](claude/rules/rust-naming-decisions-ptbr.md), o `design.md` do crate, a linha do item) não resolvem uma escolha, levante uma pergunta neste formato, no arquivo que seu card nomeia, ou em seu relatório se nenhum nomear (perguntas de um crate: `docs/parity/<crate>/questions.md`; as do método: [`docs/workflow/questions.md`](docs/workflow/questions-ptbr.md)):

```
## Q<n>. <the problem in one line, not a choice between answers>
- **Found.** What you observed, with references (`mirrors/...:line` and symbol, fixture and behavior ids).
- **Open because.** What you checked (cm6 code, specification rows, decisions in force) and why none of it settles the question.
- **Bears on it.** The facts and consequences you found: why cm6 does it (the editor's need or a limit of its stack, with the code comment, `CHANGELOG.md` entry or code structure that shows it), what is observable, for whom (callers, the crates above with the values they pass, tests, fixtures), in which cases (non-ASCII text, large documents, edges). Mark deductions as deductions, and say what you could not verify.
- **Blocks.** What waits on the answer, and from which step.
- **Raised by.** Your role, the date.
```

- Sem opções e sem recomendação: o consultant constrói as alternativas a partir da evidência. Uma consequência que você achou é um fato ("o cm6 lança uma exceção em `state.ts:120` quando …; o teste em `test-state.ts:88` a espera"), não um cardápio.
- Declare o problema, não um mecanismo: "os chamadores não distinguem X de Y", não "X deveria devolver um `Result`".
- Uma pergunta já decidida ([`docs/decisions/`](docs/decisions/README-ptbr.md)) só é levantada de novo com a decisão anterior e a nova evidência.
- Um jeito de o Ferrum fazer melhor que o cm6 (um resultado que um padrão ou a própria documentação do cm6 mostra ser uma limitação, um erro mais preciso, uma chamada mais simples) é levantado do mesmo modo, com sua fonte, e você implementa ou registra o que o cm6 faz: só o consultant adota uma melhoria e decide quando ela é feita (D16, [`.claude/rules/decisions.md`](claude/rules/decisions-ptbr.md)).

## Relatando a partir de um card (Reporting from a card)

Um worker que roda a partir de um card (`docs/parity/<crate>/cards/<role>.md`) termina seu relatório com duas linhas: o que precisou procurar fora do card, e onde; o que no card ele não usou. Elas são como os cards se mantêm no que cada worker precisa ([`docs/workflow/README.md`](docs/workflow/README-ptbr.md) §5).

## Fontes externas (Outside sources)

As fontes externas são copiadas em `mirrors/` (a lista e as fixações: [`mirrors/mirrors.json`](../../mirrors/mirrors.json)): o cm6 e suas dependências, fixados, e a documentação do Claude Code (`mirrors/claude-code-docs/en/`). Ambos são buscados no início da sessão. Leia-os ali, não na web. Uma cópia ausente ou desatualizada é atualizada com a skill `mirrors`.
