> Tradução para leitura de `tools/cm6/used_by-trial/README.md` (commit `693af054`). O original em inglês é o que vale.

# Os ensaios de [`tools/cm6/used_by.cjs`](../../../../../tools/cm6/used_by.cjs)

Os ensaios dos passos T1 e T1b ([`docs/parity/ferrum-view/plan.md`](../../../../../docs/parity/ferrum-view/plan.md)), rodados pelo orquestrador em 2026-12-18 e
2026-12-19. As listas ao lado deste arquivo são escritas por `python3 tools/cm6/used_by_trial.py --out tools/cm6/used_by-trial`
([`tools/cm6/used_by_trial.py`](../../../../../tools/cm6/used_by_trial.py); [`tools/cm6/used_by-trial`](../../../../../tools/cm6/used_by-trial)) (ensaios 1 e 3), exceto `unreached-view.jsonl` ([`unreached-view.jsonl`](../../../../../tools/cm6/used_by-trial/unreached-view.jsonl); seção 4, uma leitura); o ensaio 2 é uma leitura, registrada aqui. As
saídas que a ferramenta escreve para `ferrum-view`, a partir de [`mirrors/cm6/view`](../../../../../mirrors/cm6/view) na 6.44.3, são
[`docs/parity/ferrum-view/raw/used_by.jsonl`](../../../../../docs/parity/ferrum-view/raw/used_by.jsonl) (as referências das 329 linhas do inventário, `found: false` para nenhuma),
[`docs/parity/ferrum-view/raw/functions.jsonl`](../../../../../docs/parity/ferrum-view/raw/functions.jsonl) (1214 unidades em 34 arquivos: 261 com leitura direta do DOM, 443 que chegam a uma,
3827 entradas de esqueleto, 13 alcançadas por nenhuma linha) e [`docs/parity/ferrum-view/raw/untyped.jsonl`](../../../../../docs/parity/ferrum-view/raw/untyped.jsonl) (1054 leituras de membro
por um receptor tipado any, em todos os pacotes); `python3 tools/cm6/unit_facts.py ferrum-view --files <file,...>`
([`tools/cm6/unit_facts.py`](../../../../../tools/cm6/unit_facts.py)) imprime a parte delas que cabe a uma execução.

## 1. used_by contra a lista feita à mão do ferrum-state

[`used_by.md`](used_by-ptbr.md) (contagens), [`used_by-diffs.jsonl`](../../../../../tools/cm6/used_by-trial/used_by-diffs.jsonl) (uma linha por diferença, com sua classe e, para uma entrada só da lista à mão,
o que o verificador resolve o nome daquela linha), [`used_by-summaries.jsonl`](../../../../../tools/cm6/used_by-trial/used_by-summaries.jsonl) (as entradas à mão que resumem, com
a contagem da ferramenta). A ferramenta leu o cm6 como estava quando a lista à mão foi alterada pela última vez (commit 98c254b, 2026-11-09,
[`old-cm6-pins.json`](../../../../../tools/cm6/used_by-trial/old-cm6-pins.json)): contra os mirrors atuais, `view` (6.43.15 então, 6.44.3 agora) e os pacotes que seguem um
branch mudaram, e uma primeira comparação contra eles mostrou 1357 entradas só à mão em outros pacotes, quase todas
deriva de linhas. Contra as fontes antigas, com a ferramenta como está no T8a: 2903 entradas
iguais, 119 só à mão, 547 só da ferramenta, 121 resumos.

O que são as diferenças, a partir da leitura delas (as classes em `used_by-diffs.jsonl` são dadas por regra; estas notas dizem
o que há por trás de cada uma):

- **Só à mão, outra declaração (56).** A lista à mão ligou por nome, o verificador por tipo. Cerca de 34 são leituras de
  membros de `LayerCursor`, `HeapCursor` e `SpanCursor`, classes que casam com `RangeCursor`
  ([`mirrors/cm6/state/src/rangeset.ts`](../../../../../mirrors/cm6/state/src/rangeset.ts)`:185`) sem `implements` (linhas `state.cm6.195` a `.200`), e 5 dos seus
  campos `startSide`/`endSide` listados sob `RangeValue` (`.172`, `.173`); 8 são usos dos campos de spec de `RangeSet.update`
  pelos locais desestruturados (`.260` a `.264`); o resto são homônimos que a lista à mão tomou pelo item
  (`ViewState.update` e `InputState.update` em [`mirrors/cm6/view/src/editorview.ts`](../../../../../mirrors/cm6/view/src/editorview.ts)`:317`, `:321`, `:469` para
  `EditorState.update`; `ResolvedSpec.selection` em [`mirrors/cm6/state/src/transaction.ts`](../../../../../mirrors/cm6/state/src/transaction.ts)`:351`).
- **Só à mão, uma propriedade tipada por outro tipo (30).** 22 são os `changes` de objetos devolvidos por
  callbacks de `changeByRange`, cujo tipo é o retorno desse callback, não `TransactionSpec` (linha `state.cm6.110`; o que está
  em [`mirrors/cm6/commands/src/comment.ts`](../../../../../mirrors/cm6/commands/src/comment.ts)`:136` e os seis métodos `RangeComparator` de `DecorationComparator` e
  `WrapperComparator`, [`mirrors/cm6/view/src/docview.ts`](../../../../../mirrors/cm6/view/src/docview.ts)`:635` a `:650`, estão ligados desde o T1b, marcados `, implementation`); as chamadas `define` cuja spec a lista à mão cita pela linha da chamada (`.259`).
- **Só à mão, não nomeado na linha (26).** Um valor que passa adiante: `config` entregue inteiro a `EditorState.create`
  (`mirrors/cm6/view/src/editorview.ts:204`), `cmpVal` chamando `eq` (`mirrors/cm6/state/src/rangeset.ts:403`), um
  `RangeSet` construído e devolvido (`RangeSetBuilder.finish`), literais de objeto passados a `RangeSet.spans` (linha
  `state.cm6.209`); e uma chamada implícita: `+` sobre um `Text` chama `toString`
  ([`mirrors/cm6/commands/src/commands.ts`](../../../../../mirrors/cm6/commands/src/commands.ts)`:770`).
- **Só à mão, receptor sem tipo (7).** `(ext as any).extension`, `styles.tabSize` sobre uma declaração CSS tipada any,
  `changes` declarado `let changes = null` em [`mirrors/cm6/collab/src/collab.ts`](../../../../../mirrors/cm6/collab/src/collab.ts)`:97`. São os membros que o worker do S1
  procura com grep (o campo `untyped` da ferramenta lista tais leituras para as unidades do próprio pacote).
- **Só da ferramenta (547).** Referências que o verificador resolve para o item e que a lista à mão deixou de fora (467, das quais 227
  são do T1b, marcadas `structural` (206) ou `implementation` (21) em `used_by-diffs.jsonl` e não lidas uma a uma; das
  outras 240: `this.doc`
  dentro da classe, chamadas estáticas como `EditorSelection.cursor`, atribuições de protótipo em
  `mirrors/cm6/state/src/rangeset.ts:34`; 30 lidas ao acaso, todas reais), 44 referências dentro de um tipo, e 36 nomes de
  uma sobrescrita ou de uma implementação (`TextLeaf.replace` para `Text.replace`), marcados `, declaration` pela ferramenta.
- **Resumos (121).** Comparados só pela contagem: 25 diferem, 15 deles por 1 a 4 no T1 (os 6 a mais desde o T1b, linhas `state.cm6.078`, `.079`,
  `.094`, `.219` duas vezes e `.220`, pelas referências estruturais do T1b); as diferenças maiores (linhas
  `state.cm6.061`, `.110`, `.112`) vêm das mesmas classes (literais devolvidos de `changeByRange`,
  referências em tipos que a contagem à mão deixou de fora).

Durante o ensaio a ferramenta foi alterada onde a diferença era dela: uma propriedade estática que é alias de um valor
de módulo (`static readOnly = readOnly`) agora recebe as referências desse valor; pacotes sem `src/index.ts` (commands,
search, lint, collab e as linguagens) agora estão no programa (antes, seus imports não resolviam: 856 das
922 entradas só à mão de outros pacotes na primeira comparação contra as fontes antigas); o nome de uma sobrescrita ou implementação é marcado `, declaration`.

## 2. Alcance de plataforma, lido contra a fonte

As entradas `dom` da ferramenta para `mirrors/cm6/view/src/docview.ts` (112, em 52 unidades) são cada uma uma leitura do DOM ou do navegador;
[`mirrors/cm6/view/src/heightmap.ts`](../../../../../mirrors/cm6/view/src/heightmap.ts) não tem nenhuma, e sua fonte não tem nenhum token de DOM ou de navegador, de modo que nenhuma das suas 99 unidades
chega ao DOM. Cinco funções lidas inteiras: `InputState.keydown` (`input.ts:143`, 25 entradas),
`scrollRectIntoView` (`dom.ts:134`, 31), `DOMObserver.readSelectionRange` (`domobserver.ts:205`, 2),
`ViewState.measure` (`viewstate.ts:266`, 17), `tooltipPlugin.readMeasure` (`tooltip.ts:268`, 19): nenhuma leitura direta do DOM
faltando. As leituras por um receptor tipado `any` que `dom` não consegue nomear (`input.ts:144`, `:161`, `:171`,
`domobserver.ts:211`, `docview.ts:634`-`635`) fizeram o campo `untyped` da ferramenta, que as lista. Não pegos, por
projeto no T1, como o cabeçalho dizia então: `Date.now()` (declarado em lib.es5, não em lib.dom; contado desde o T1b) e chamadas
por uma interface, uma tabela ou um callback (`tv.getCoords`, `tooltipSpace`; tabelas e algumas interfaces desde o T1b). Os primeiros rascunhos passavam do ponto por um nome de classe usado como valor
(`EditorView.baseTheme(...)` contado como o construtor) e por propriedades de parâmetro; ambos foram corrigidos.

## 3. O esqueleto de branches de @codemirror/state contra seus comportamentos

[`skeleton.md`](skeleton-ptbr.md) (contagens), [`skeleton-unnamed.jsonl`](../../../../../tools/cm6/used_by-trial/skeleton-unnamed.jsonl), [`behaviors-unjoined.jsonl`](../../../../../tools/cm6/used_by-trial/behaviors-unjoined.jsonl). Como a ferramenta está depois do T1b: de 345
unidades alcançadas por uma linha não descartada como DROP, 1028 entradas de esqueleto: 27 nomeadas por nenhum comportamento (`skeleton-unnamed.jsonl`:
`surrogateLow`/`High`, `Configuration.resolve`, laços `forward` de cursor, três defaults de parâmetro), 587 nomeadas por uma
linha citada ou um intervalo de no máximo 3 linhas, 182 só por um intervalo de mais de 10 linhas (um comportamento que cita uma
função inteira nomeia todo branch dela, de modo que a junção mede o que os comportamentos citam, não que cada branch tenha um comportamento
próprio). De 968 comportamentos, 147 não nomeiam nenhuma entrada: 136 citam linhas de unidades onde não cai nenhum branch, 7 só linhas fora de
qualquer unidade (uma declaração, um tipo), 3 só unidades que nenhuma linha alcança (o protocolo de iterador, `ChangeDesc.toString`), 1 nenhuma
linha do pacote. A junção vê os dois defeitos feitos de propósito (`skeleton.md`).

A junção mostrou primeiro um defeito da ferramenta: unidades alcançadas só por um membro abstrato ou de interface
(`TextLeaf.replace` por `Text.replace`, `LineCursor.next` por `TextIterator.next`) contavam como alcançadas por nenhuma
linha. Uma chamada agora alcança toda sobrescrita e implementação, e o início de uma linha inclui suas sobrecargas e o que a
implementa: em `view`, as unidades alcançadas por nenhuma linha caíram de 311 para 224 e as unidades que chegam ao DOM subiram de 424 para
428.

## 4. T1b: as chamadas que o T1 deixou passar

A linha T1b do plano acrescenta quatro tipos de chamada a `calls` e, assim, a `reached_from` (o cabeçalho de `used_by.cjs` os
lista): unidades escritas em código fora de funções (um inicializador de topo, e também o de uma propriedade de classe, onde
fica o `buckets.map(() => [])` de `TileCache`), funções num objeto de topo lido por chave computada (`handlers[type]`),
sobrescritas de um membro de outro pacote (`MarkDecoration.range` para `RangeValue.range`), e os membros de uma classe
cuja instância é passada onde se espera uma interface com a qual ela casa sem `implements` (`NodeBuilder` para
`RangeSet.spans`, `DecorationComparator` para `RangeSet.compare`). Com `Date` em `Date.now()` e `new Date` contados como
leitura de plataforma (mais 8 unidades de `view` com leitura direta; a anotação de tempo de `Transaction` em `state`), `view` vai de
224 unidades alcançadas por nenhuma linha para 14 (E225 esperava no máximo 50), e de 428 unidades que chegam ao DOM para 441; a contagem
mediana de linhas que alcançam uma unidade subiu de 25 para 31. `unreached-view.jsonl` classifica as 14 por leitura: 5 chamadas que o
verificador não consegue ver (métodos `PluginValue` de `LayerView` e `HoverPlugin`, instâncias devolvidas pelo callback de
`ViewPlugin.define`), 4 código que nada chama por grep (`clearAttributes`, `DOMPos.before`, `DOMPos.after`,
`HoverPlugin.tooltip`), 2 que só os testes do cm6 chamam (`__test`), 2 `toString` implícitos, 1 contador de laço na carga do módulo. Em
`state`, 6 continuam não alcançadas: os getters `extension` com que uma `Extension` casa sem `implements` (uma leitura de propriedade, não uma
chamada com argumento), `[Symbol.iterator]`, um `toString` implícito.

O impressor, lido contra `raw/functions.jsonl` para `heightmap.ts`: seus 99 cabeçalhos de unidade batem com o símbolo,
as linhas e as contagens de linhas das unidades, seus 218 branches com o esqueleto das unidades, e os branches de `NodeBuilder.point`
(`mirrors/cm6/view/src/heightmap.ts:643`) batem com a fonte linha a linha.
