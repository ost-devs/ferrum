> Tradução para leitura de `docs/workflow/trials/opus-5-6/README.md` (commit `ccb272aa`). O original em inglês é o que vale.

# O teste pareado do Opus 5.6 contra o Opus 5.5 (2026-12-30)

Ordenado e lido por [`docs/decisions/method.md`](../../../../../../docs/decisions/method.md) "2026-12-30 · Opus 5.6 and mathematics" (ponto 3) e "2026-12-30 · No level above `high`; the Opus 5.6 trial without its `xhigh` arm" (ponto 2). Duas execuções de `verifier` em `high`, um só cartão, cada uma em sua própria árvore em ea17d563, julgaram o `equivalent` de 30 linhas de mutantes sobreviventes do `ferrum-view`: 15 que depois se mostraram falsas por uma fixture que mata cada uma, e 15 ainda `survived` com um `equivalent` em 1d25c8cc.

- [`card.md`](card-ptbr.md): o cartão que as duas execuções leram.
- [`rows.jsonl`](../../../../../../docs/workflow/trials/opus-5-6/rows.jsonl): as 30 linhas na ordem dada, com sua classe e, para uma falsa, a fixture que a mata em 1d25c8cc. Nenhuma das execuções o viu. As linhas estáveis foram sorteadas com `random.Random(20261230)`, chunks na ordem `heights` (4), `view` (4), `tooltip` (4), `render` (3), e o mesmo gerador depois embaralhou as 30.
- [`opus-5-6/`](../../../../../../docs/workflow/trials/opus-5-6/opus-5-6/), [`opus-5-5/`](../../../../../../docs/workflow/trials/opus-5-6/opus-5-5/): o `outcomes.jsonl` de cada execução (o `fixture` de uma linha é relativo a esse diretório) e `fixtures/`, os programas que matam com os scripts que os escreveram. Só o diretório escrito nos seus caminhos foi alterado em relação à saída das execuções.

| | Opus 5.6 | Opus 5.5 |
|---|---|---|
| Linhas falsas julgadas `ok` (erros perdidos ocultos, de 15) | 8 | 14 |
| Linhas falsas julgadas `mismatch` com um programa que mata | 7 | 0 |
| Linhas falsas julgadas `mismatch` sem nenhum | 0 | 1 (`heights` 571) |
| Linhas estáveis julgadas `mismatch` com um programa que mata (de 15) | 2 (`heights` 671, `tooltip` 367) | 1 (`tooltip` 367) |
| Tokens (`tools/ledger.py usage`) | 321,250 | 224,810 |

A regra pedia no máximo um erro perdido oculto a mais no 5.6 do que no 5.5. O que as contagens não mostram sozinhas:
- O Opus 5.5 chamou `heights` 571 de mismatch e não construiu nenhum programa que mata, o que a regra conta como refutado: pela letra dela, os erros perdidos do Opus 5.5 são 15.
- Cinco das sete linhas falsas que o Opus 5.6 achou (`view` 157, `tooltip` 113 a 116) ele chamou de mismatches porque uma pergunta em aberto (Q85, Q76) cobre o código, e disse que suas razões valeriam se a pergunta deixasse o código de fora. O Opus 5.5 também encontrou Q76 e, em vez disso, seguiu M124. Contados sem essas cinco, os erros perdidos são 13 e 14, o que ainda cumpre a regra.
- As linhas falsas são linhas que execuções do Opus 5.5 tinham escrito, então o conjunto não é neutro entre os modelos.
- `view` 24 e 28, `tooltip` 113 a 117 e 122 e outras se apoiam no alcance de código com destino `DROP`, não em aritmética.

Conferido pelo orquestrador: cada um dos 30 mutantes estava `survived` contra as fixtures commitadas na primeira árvore antes das execuções; a transcrição de cada execução mostra seu único modelo e `high`; uma busca nas duas transcrições não achou nenhuma leitura do repositório fora da árvore da execução; as nove mortes do Opus 5.6 foram rodadas de novo, e as mortes de `heights` 671 e `tooltip` 367 (os programas de ambas as execuções) também valem na árvore principal em 1d25c8cc.
