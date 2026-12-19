> Tradução para leitura de `docs/showcase/cards/showcase-reviewer.md` (commit `28c3675`). O original em inglês é o que vale. Os rótulos de campo do cartão (`Redoes:`, `Stop-loss:`, `Write:`, `Commit:`) ficam em inglês.

# showcase: cartão do showcase-reviewer

As seções das execuções deste papel ainda não incorporadas (merged), e o que toda execução do papel para a versão atual tem em comum ([`docs/workflow/README.md`](../../workflow/README-ptbr.md) §5 "Context"). A seção de uma execução incorporada sai deste arquivo no commit que a incorpora (M64).

**Toda execução da primeira versão (`ferrum-state` 0.2.0).**

**Leia primeiro, inteiros, com a ferramenta Read:** [`docs/showcase/README.md`](../README-ptbr.md) (para que serve a página, suas regras de honestidade, seus níveis), e em [`docs/showcase/plan.md`](../plan-ptbr.md) a seção "Standing rules for every version": são elas que uma afirmação precisa cumprir. A sua definição diz o que você procura; este cartão diz onde.

**A versão que a página mostra.** `ferrum-state` 0.2.0 (tag `ferrum-state-v0.2.0`, commit be5b6a3) contra o `@codemirror/state` 6.7.6 publicado. Fatos sobre o cm6 vêm de [`mirrors/cm6/`](../../../../../mirrors/cm6/) com o seu `file:line`; fatos sobre o crate vêm do seu código-fonte na tag (`git show ferrum-state-v0.2.0:<path>`).

**Relatório.** Termine com: o caminho do arquivo de revisão e o seu commit, suas contagens por letra, e as duas linhas de [`CLAUDE.md`](../../../CLAUDE-ptbr.md) "Reporting from a card" (o que você consultou fora deste cartão e onde; o que neste cartão você não usou).

## Passo 10, execução R10c: a última leitura (M102)

**Redoes:** 9

**Stop-loss:** M102

**O que você lê.** [`docs/showcase/plan.md`](../plan-ptbr.md) "Step 10. The fix.", o item 3 da sua lista, e o parágrafo depois dele: o que esta leitura achar não é corrigido antes da prévia; fica no arquivo de revisão e vai ao mantenedor. Duas coisas, na página [`docs/showcase/site/index.html`](../../../../../docs/showcase/site/index.html) em c1e2279:
- **As afirmações que a execução do writer mudou.** A lista do writer, com cada frase mudada e a chave ou linha de código em que ela se apoia, é `.scratch/showcase/s10b-sentences.md`: lugares para conferir, não achados verificados. Confira cada frase contra os dados a que ela está ligada (`data-k` na página; [`docs/showcase/data/ferrum-state/0.2.0/`](../../../../../docs/showcase/data/ferrum-state/0.2.0/), por rodada onde a frase fala de rodadas) e contra a decisão que ela aplica ([`docs/decisions/method.md`](../../decisions/method-ptbr.md) da linha 4061 até o fim do arquivo, `sed -n`: Q16, Q17, M102; [`docs/decisions/ferrum-state.md`](../../decisions/ferrum-state-ptbr.md) "2026-12-17 · Q236" para R7). A pergunta em aberto Q18 ([`docs/showcase/questions.md`](../questions-ptbr.md)) é a leitura do writer sobre o worker que copia em `g8-100n`: uma frase que não diz mais do que Q18 diz não é um achado.
- **R1 e R13 nas capturas de tela**, nas duas larguras: `.scratch/showcase/shots-10c/index-1280.png` e `index-390.png`, cortadas em ladrilhos em `.scratch/showcase/review-10c/` (Pillow: `PYTHONPATH=.scratch/showcase/pylib`).
As leituras anteriores são as seções do arquivo de revisão; delas leia só R1, R3, R4, R5, R7, R13 e o achado de rótulo do relatório de R10.

**Write:** uma seção anexada "Step 10, the last reading (M102)" no fim de [`docs/showcase/reviews/ferrum-state-0.2.0.md`](../reviews/ferrum-state-0.2.0-ptbr.md): para cada item (Q16, Q17 nas notas grandes, Q17 no extremo, R4, R5, R7, o rótulo, R1, R13), resolvido ou em aberto, com o texto da página citado e os dados do outro lado; um achado novo só onde uma frase mudada afirma mais do que os seus dados. Escreva cada linha quando a confirmar, e faça commit do arquivo assim que metade dos itens estiver escrita, e de novo no fim: na sua linha de relatório, escreva e faça commit do que você confirmou.

**Commit:** `git commit -m 'showcase: step 10, the last reading' -- docs/showcase/reviews/ferrum-state-0.2.0.md`.
