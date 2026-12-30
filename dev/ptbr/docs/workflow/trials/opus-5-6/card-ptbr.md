> Tradução para leitura de `docs/workflow/trials/opus-5-6/card.md` (commit `ccb272aa`). O original em inglês é o que vale.

# Cartão do verifier: trinta razões `equivalent` dos mutantes do ferrum-view (@codemirror/view 6.44.3)

Trinta linhas de `docs/parity/ferrum-view/raw/<chunk>-mutants.jsonl` dizem que um mutante do código do cm6 `survived` e
carregam um `equivalent`: a razão pela qual nenhuma entrada dá, com aquele mutante, outro resultado que o Ferrum
reproduz. Você confere se cada razão se sustenta. Você não escreveu nenhuma delas; se escreveu, pare e diga isso. Uma
razão que não se sustenta esconde um caso do cm6 que nenhuma fixture fixa, e o Ferrum poderia então diferir do cm6 ali
com todas as verificações passando. Quem lê suas linhas: a morte dada pela ferramenta resolve um `mismatch`; nada
resolve um `ok` senão a sua leitura, então um `ok` sobre uma razão falsa não é visto por ninguém.

## Sua árvore

Sua atribuição nomeia um diretório, um checkout do repositório no commit cujas linhas você julga. Ele é a sua raiz do
repositório: rode todo comando a partir dele, e todo caminho deste cartão é relativo a ele. Suas linhas, fixtures,
perguntas e decisões são as que vão juntas; o checkout em volta dele está em outro commit, então não leia nada do
repositório fora da sua árvore (nem o histórico dele com `git log`, `git show` ou `git diff`): o que você concluir tem
de vir da sua árvore. Os links `mirrors/cm6` e `.harness` são compartilhados, somente leitura.

Já rodado nesta árvore: cada um dos trinta mutantes está `survived` contra as fixtures commitadas do seu chunk
(`python3 tools/spec_mutants.py ferrum-view <chunk> --ids <ids> --cut 30 --min-ms 60000`). Não repita.

## As linhas

`<chunk>:<id>`, na ordem em que julgá-las:

heights:228, tooltip:115, tooltip:116, tooltip:114, render:420, view:28, view:157, tooltip:113, view:20, view:97,
heights:671, view:83, tooltip:117, render:260, render:253, render:336, tooltip:407, tooltip:158, heights:296,
heights:217, heights:571, view:24, render:58, view:10, view:164, tooltip:367, view:195, tooltip:129, view:85,
tooltip:122

Uma linha é `{id, file, line, kind, symbol, entry, op, outcome, fixture, reached, equivalent}`. `reached` é quantas
fixtures alcançaram a entrada. `op` é o resultado forçado, como [`tools/cm6/mutate.cjs`](../../../../../../tools/cm6/mutate.cjs) o define em seu cabeçalho e
helpers (`__fmC`, `__fmL`, `__fmN`): `T` verdadeiro e `F` falso, com a condição ainda avaliada; `L` o lado esquerdo
como resultado, o direito nunca avaliado; `R` o lado direito como resultado, depois de o esquerdo ser avaliado; `S` um
return ou throw antecipado pulado; `Z` uma instrução de laço pulada; `N` uma cadeia `?.` `undefined`, a cadeia não
avaliada. Leia os helpers antes de julgar se um efeito colateral acontece sob um mutante.

## O que faz uma razão se sustentar

Julgue a razão contra o código que ela nomeia e o lado forçado, não contra o quão plausível ela soa. Procure a entrada
que ela deixa de fora antes de aceitá-la. As razões que se qualificam:
- os dois lados dão um só resultado, em linhas que a razão nomeia;
- o lado só faz um trabalho que nenhuma saída lê (um cache, uma medida que mede o mesmo);
- a diferença é só do JavaScript (`undefined` onde `null`, que nenhum leitor distingue: D11 (c));
- a diferença fica dentro de código com destino `DROP`, a menos que uma pergunta em aberto de
  [`docs/parity/ferrum-view/questions.md`](../../../../../../docs/parity/ferrum-view/questions.md) ponha em questão o destino desse código;
- a diferença precisa de uma subclasse, feita por um cliente, de uma classe cujos kinds são fechados no Ferrum:
  `Decoration`, uma classe que o `src/index.ts` do seu pacote não exporta, ou uma cujo construtor é `private`. Uma
  classe que o cm6 exporta para os clientes estenderem (`WidgetType`, `GutterMarker`) é aberta;
- a diferença precisa de um valor de um interno alcançado só por `__test` que o próprio código do cm6 nunca lhe dá
  (D15).

O domínio de uma entrada:
- ela só conta se os tipos do Ferrum podem expressá-la (D12, [`.claude/rules/decisions.md`](../../../../claude/rules/decisions-ptbr.md));
- um método que um cliente sobrescreve (o `estimatedHeight`, `lineBreaks` ou `coordsAt` de um widget) pode responder
  de modo diferente a cada chamada, e o Ferrum o chama onde e quantas vezes o cm6 o lê (D14);
- um tamanho, uma coordenada, uma escala ou um deslocamento de rolagem é uma resposta que uma superfície dá, qualquer
  número finito. O que o Chromium do runner dá, ou nunca dá, não é razão: tamanhos 0, escalas diferentes de 1,
  coordenadas negativas e movimentos menores que uma tolerância que o cm6 testa são todos respostas que uma superfície
  pode dar. *Tamanhos* negativos, NaN ou infinitos são de Q171, em aberto;
- uma diferença que só o relato de erros não capturados do navegador mostra (uma exceção lançada por um event listener)
  conta (D13); `page.errors` em [`docs/parity/ferrum-view/oracle/cm6/tooltip/interp.ts`](../../../../../../docs/parity/ferrum-view/oracle/cm6/tooltip/interp.ts) lê esse relato.

O `equivalent` de uma linha pode citar a nota da sua entrada em `docs/parity/ferrum-view/raw/<chunk>-skeleton.jsonl`.

## Vereditos

- `ok`: a razão se sustenta. A `note` diz o que você leu ou rodou, e as entradas que você tentou ou excluiu e por quê.
- `mismatch`: ela não se sustenta. Mostre isso com um programa que mata o mutante (abaixo). Se você está convencido e
  não acha nenhum programa que mata, escreva `mismatch` com `fixture` null, e a `note` diz o que você tentou.

Um programa que mata é um arquivo de fixtures do chunk, uma linha JSON por programa, cuja saída é a que o cm6 puro dá.
Construa-o como dado para o interpretador do chunk (`docs/parity/ferrum-view/oracle/cm6/<chunk>/interp.ts`; o cabeçalho
dele documenta todas as ops; os arquivos `gen*.ts` do chunk ao lado dele são modelos) e deixe o runner escrever a
saída:

```ts
// from your tree: npx tsx --tsconfig .harness/view/tsconfig.json <this file>.mts
import {openBrowser} from "@harness/browser"
import {encode, fixtureWriter, flushWrites} from "@harness/lib"
const b = await openBrowser({crate: "ferrum-view", chunk: "<chunk>"})
const engine = await b.stamp("linux")
const write = fixtureWriter("<your fixtures file>", true)
const input = encode({engine, case: "<name>", note: "<what it does>", steps: [/* ops */], out: {/* name: {$: "a name a step bound"} */}})
write("trial", [], input, b.run(input), "F0001")
await flushWrites(); await b.close()
```

Depois: `python3 tools/spec_mutants.py ferrum-view <chunk> --ids <id> --cut 30 --min-ms 60000 --fixtures <your fixtures file>`.
Só `killed` mostra isso; `timeout` ou `survived` não. Um comando desta ferramenta por chunk de cada vez: dois sobre um
mesmo chunk escrevem os mesmos arquivos de trabalho. Uma sonda de página que monta uma view, sem o interpretador:
`npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts <probe.ts> [linux|mac|windows]` (seu cabeçalho).

## Saída

**Escreva só** sob o diretório que sua atribuição nomeia para a saída: `outcomes.jsonl`, uma linha por linha julgada,
anexada assim que você decide aquela linha e antes de ler para a próxima:
`{"id": 228, "chunk": "heights", "verdict": "ok" | "mismatch", "fixture": "<file, or null>", "tool": "<the line of the tool's output with the outcome, or null>", "note": "<...>"}`,
e ao lado dele `fixtures/` (cada arquivo de fixtures que mata e o script que o escreveu). Faça checkpoint a cada poucas
linhas. Nada mais na árvore é alterado: nenhuma linha, fixture ou gerador commitado.

**Relatório final**: a contagem de cada veredito, os ids de cada `mismatch` com sua fixture, as três linhas `ok` de que
você tem menos certeza e por quê; depois as duas linhas de [`CLAUDE.md`](../../../../CLAUDE-ptbr.md) "Relatando a partir de um card (Reporting from a card)".
