> Tradução para leitura de `tools/cm6/used_by-trial/used_by.md` (commit `693af054`). O original em inglês é o que vale.

# used_by contra a lista feita à mão do ferrum-state

Escrito por [`tools/cm6/used_by_trial.py`](../../../../../tools/cm6/used_by_trial.py); as fontes lidas são o cm6 como estava em 2026-11-09T19:57:15Z (commit do inventário 98c254b).

| package | same | hand only | tool only | summarized by hand |
|---|---|---|---|---|
| state | 476 | 60 | 168 | 19 |
| other | 2427 | 59 | 379 | 102 |

| side | class | entries |
|---|---|---|
| hand only | o nome de outra declaração: um membro homônimo de outro tipo (`ViewState.update` lido como `EditorState.update`), ou um membro de uma classe que casa com a interface do item sem `implements` (`LayerCursor.next` para `RangeCursor.next`), que o verificador não liga ao item | 56 |
| hand only | uma propriedade de um literal de objeto ou uma declaração própria que o verificador tipa por outro tipo (o retorno de um callback de changeByRange, uma classe que casa com uma interface sem `implements`) | 30 |
| hand only | não nomeado na linha: um valor que passa adiante (um local desestruturado, um objeto config inteiro, um elemento de um array), um auxiliar que chama o item, ou uma chamada implícita (`+` sobre um Text chama toString) | 26 |
| hand only | o receptor é tipado any ou unknown: o verificador não sabe dizer o que é lido (`untyped` de used_by.cjs) | 7 |
| tool only | uma referência que o verificador resolve para o item e que a lista à mão omite | 361 |
| tool only | um pacote que a lista à mão não nomeia: uma referência que o verificador resolve para o item e que a lista à mão omite | 106 |
| tool only | uma referência dentro de um tipo | 44 |
| tool only | o nome de uma sobrescrita ou de uma implementação do item, que findReferences devolve | 34 |
| tool only | um pacote que a lista à mão não nomeia: o nome de uma sobrescrita ou de uma implementação do item, que findReferences devolve | 2 |

Resumos cuja contagem difere da da ferramenta: 25 de 121 ([`used_by-summaries.jsonl`](../../../../../tools/cm6/used_by-trial/used_by-summaries.jsonl)).
