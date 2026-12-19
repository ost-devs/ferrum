> Tradução para leitura de `docs/showcase/bench/ferrum-state/method.md` (commit `28c3675`). O original em inglês é o que vale. Os títulos de seção citados em outros documentos (`Memory`, `Parallel work`, `Clusters on real notes` etc.) seguem o inglês do original. As saídas de sondas e de execuções ficam como o original as mostra.

# O que os runners do `ferrum-state` 0.2.0 medem, em cada lado

O método dos runners da vitrine para o `ferrum-state` 0.2.0 ([`docs/showcase/plan.md`](../../plan-ptbr.md), passos 3 e 5a e as regras permanentes "How it is timed"): para cada medida, o que cada lado conta e por que os dois contam a mesma coisa, com a sonda que o mostra e a sua saída. A página ([`docs/showcase/README.md`](../../README-ptbr.md)) declara as condições de cada cifra a partir daqui.

- **Versões.** Ferrum: `crates/ferrum-state` na tag `ferrum-state-v0.2.0` (be5b6a3); todo `crates/ferrum-state/src/...:line` abaixo é uma linha nessa tag. cm6: o pacote npm publicado `@codemirror/state` 6.7.6 com `@marijn/find-cluster-break` 1.0.4, instalado por `docs/showcase/bench/ferrum-state/cm6/package-lock.json`, no Node v22.23.5. Um `mirrors/cm6/...:line` é uma linha no pin de `mirrors/mirrors.json` (`state` 6.7.6, `view` 6.43.15, `commands` 6.11.1, `language` 6.13.1).
- **As saídas das sondas abaixo** foram feitas em 2026-12-17 a partir do repositório em fd9ac71, com os runners e as sondas do commit deste arquivo, com `--root` o próprio repositório (o seu `crates/` e o seu `docs/showcase/corpus/` são os da árvore da tag: `git diff be5b6a3 fd9ac71 -- crates/` é vazio). Cada sonda rodou num processo próprio, um documento por processo. São execuções de fumaça que mostram o que um runner conta; as cifras que a página mostra vêm das execuções de `tools/showcase.py run`, nunca daqui. As seções que o passo 5c escreveu ou reescreveu ("Correctness: the fixtures `state.imp.001` changes", "Clusters on real notes", e sob "Memory" o seu primeiro parágrafo e a sonda "the five constructions of each document and side") foram rodadas em 2026-12-17 a partir do repositório em 3f74453, do mesmo modo, enquanto um piloto de outros runners rodava na máquina: nenhum tempo nelas é dado.

## Os runners (The runners)

`docs/showcase/bench/ferrum-state/runners.json` guarda vinte e uma entradas, cada uma um comando de shell rodado em `docs/showcase/bench/ferrum-state` da árvore da tag (`$SHOWCASE_TREE`, feita por `tools/showcase.py run`).

| Entrada | Processo | Escreve |
|---|---|---|
| `opening-ferrum`, `typing-ferrum` | `rust/src/bin/scenario.rs`, um processo por documento | `out/<entry>/<document>.json` e as amostras, um tempo em ns por linha, `<document>.txt` |
| `opening-cm6`, `typing-cm6` | `node cm6/scenario.mjs`, um processo por documento | o mesmo |
| `many-cursors-ferrum`, `saving-ferrum` | `rust/src/bin/scenario.rs`, um processo por documento | `out/<entry>/<document>.json` e as amostras `<document>.txt` (para `saving`, os tempos de salvar, depois os tempos de restaurar) |
| `many-cursors-cm6`, `saving-cm6` | `node cm6/scenario.mjs`, um processo por documento | o mesmo |
| `pasting-ferrum` | `rust/src/bin/scenario.rs`, um processo por documento e texto colado | `out/pasting-ferrum/<document>-<block or typical>.json` e as amostras `<document>-<block or typical>.txt` |
| `pasting-cm6` | `node cm6/scenario.mjs`, um processo por documento e texto colado | o mesmo, sob `out/pasting-cm6/` |
| `memory-ferrum` | `rust/src/bin/memory.rs`, um processo por documento | `out/memory-ferrum/<document>.json` |
| `memory-cm6` | `node --expose-gc --no-concurrent-recompilation --no-concurrent-osr cm6/memory.mjs`, um processo por documento | `out/memory-cm6/<document>.json` |
| `g8-ferrum` | `cargo bench -q -p ferrum-state --bench g8` na raiz da árvore | `out/g8-ferrum/rust.jsonl` |
| `g8-cm6` | `docs/parity/ferrum-state/bench/g8.ts` sob `tsx` | `out/g8-cm6/cm6.jsonl` |
| `cold-start-ferrum`, `cold-start-cm6` | `rust/src/bin/coldstart.rs`, que inicia o processo do lado (`rust/src/bin/cold.rs`; `node cm6/cold.mjs`) e o processo vazio do seu runtime (`rust/src/bin/empty.rs`; `node cm6/empty.mjs`) repetidamente, em `typical-latin` | `out/<entry>/typical-latin.json`, as amostras `typical-latin.txt`, e `keys.txt`, as digitações que o processo iniciado digita |
| `parallel-ferrum` | `cm6/g8_word.py`, depois `rust/src/bin/parallel.rs`, um processo por documento | `out/parallel-ferrum/g8-word.json`, e `<document>.json` e as amostras `<document>.txt` para `large-latin`, `large-han` e `g8-100n` |
| `clusters` (lado `both`) | `cm6/clusters_notes.py` uma vez, depois `node cm6/clusters.mjs` e `rust/src/bin/clusters.rs`, cada um um processo para todas as notas do corpus, depois `cm6/clusters_compare.py`; as notas removidas | `out/clusters/cm6.json`, `out/clusters/ferrum.json`, `out/clusters/compare.json` |
| `parallel-cm6-main`, `parallel-cm6-worker`, `parallel-cm6-changes` | `cm6/g8_word.py`, depois `node cm6/parallel.mjs --variant main`, `--variant worker` (com `cm6/parallel-worker.mjs`) ou `--variant changes` (com `cm6/parallel-changes-worker.mjs`), um processo por documento | o mesmo, sob `out/<entry>/` |

Os documentos são `typical-latin` (a manchete), `large-latin`, `typical-han` e `large-han`, e os blocos `block-latin` e `block-han`, lidos por id de `docs/showcase/corpus/documents.json` pelos dois lados (`entry`, `block_of` em `rust/src/lib.rs`; `entry`, `blockOf` em `cm6/common.mjs`); o texto digitado de um documento é o bloco do seu `script`.

**O Ferrum como as aplicações o constroem.** `rust/` é um pacote Cargo próprio (uma tabela `[workspace]` vazia), construído com os padrões do perfil release e o alocador do sistema, o seu `Cargo.lock` commitado e usado com `--locked`. As suas dependências de `ferrum-state` são as do `Cargo.lock` da raiz da tag:

```
$ cargo tree --locked -p ferrum-state -e normal,build --prefix none   # in rust/, and at the root of the tag's tree
ferrum-state v0.2.0
serde v1.0.229
serde_core v1.0.229
serde_json v1.0.154
itoa v1.0.19
memchr v2.8.3
serde_core v1.0.229
zmij v1.0.23
unicode-segmentation v1.13.3
```

As duas saídas são idênticas uma vez que o caminho de `ferrum-state` é deixado de fora (a árvore da tag em `.scratch/showcase/tree-ferrum-state-v0.2.0`, HEAD be5b6a3).

**O cm6 como as aplicações o rodam.** Os runners de cenário e de memória carregam `@codemirror/state` como o Node resolve um `import`: o seu build ES, `dist/index.js` (a sonda `cm6/probes/builds.mjs`, sob "G8").

## A unidade de cada lado (Each side's unit)

O Ferrum conta bytes UTF-8 (D1, [`.claude/rules/decisions.md`](../../../../claude/rules/decisions-ptbr.md)), o cm6 unidades de código UTF-16. Cada saída nomeia a sua unidade (`unit`) e dá comprimentos nela (`doc_length`, `line.length`). O que é posto pelo próprio texto, não por um comprimento, é calculado em code points nos dois lados, para que seja o mesmo lugar: o code point do meio e a linha que o guarda, sob "Typing".

## Abertura (Opening)

**O que é cronometrado.** `EditorState.create` com o texto do documento como o seu `doc` e mais nada: no lado do Ferrum `open` (`rust/src/lib.rs`), `EditorState::create(EditorStateConfig { doc: TextSpec::String(doc), .. })` (`crates/ferrum-state/src/state.rs:559`); no do cm6, `cm.EditorState.create({doc: input})` (`cm6/scenario.mjs`, `opening`). Cada abertura recebe uma string própria, feita antes de o seu relógio partir: no lado do Ferrum uma `String` copiada do texto lido uma vez, movida para dentro da chamada; no do cm6 uma string decodificada dos bytes do arquivo lidos uma vez (`bytes.toString("utf8")`). A primeira abertura do processo é relatada à parte (`first_ns`); pelo menos 1.000 mais se seguem (`STEADY_AT_LEAST`), relatadas como `steady`.

**O que cada lado faz dentro da chamada cronometrada.** O `create` do Ferrum divide a string em suas linhas, copia cada uma para a árvore de linhas, e libera a string que recebeu antes de retornar (`create_checked`, `crates/ferrum-state/src/state.rs:576`; o braço `TextSpec::String(s)` em `:580` é dono da string e a descarta quando termina). O cm6 mantém a string que recebeu: as suas linhas a mantêm viva (a sonda `split`, sob "Memory"). O estado que a chamada devolve é descartado depois que o relógio para, nos dois lados; no lado do cm6 o V8 o libera numa coleta posterior, que cai no que estiver rodando então.

**O mesmo documento nos dois lados.** As execuções de fumaça dos dois lados nos quatro documentos dão a mesma contagem de linhas (`doc_lines`), cada comprimento na unidade do seu lado (`doc_length`):

```
typical-latin lines 49 49 | length 2079 UTF-8 byte 2079 UTF-16 code unit
large-latin lines 2584 2584 | length 116258 UTF-8 byte 115581 UTF-16 code unit
typical-han lines 22 22 | length 2075 UTF-8 byte 841 UTF-16 code unit
large-han lines 751 751 | length 113972 UTF-8 byte 48346 UTF-16 code unit
```

(`scenario opening` e `node cm6/scenario.mjs opening` em cada documento, a cifra do Ferrum primeiro, lida das suas saídas.)

## Digitação (Typing)

**Onde.** O bloco é digitado no fim da linha que guarda o code point do meio do documento: o code point no índice `floor(code points / 2)` do texto do documento, contado do mesmo modo nos dois lados (`middle` em `rust/src/lib.rs` e em `cm6/common.mjs`), convertido para a unidade do lado percorrendo o texto, depois `lineAt` dessa posição. O estado em que se digita é o documento com um cursor no fim dessa linha (`opened`).

**Uma digitação é um cluster de grafemas do bloco,** como o próprio `findClusterBreak` de cada lado o corta a partir do início, para a frente, caracteres de extensão incluídos (`clusters` nos dois lados): o `find_cluster_break` do Ferrum e o `findClusterBreak` do cm6. As duas regras diferem em algum texto (a melhoria adotada `state.imp.001`, D2); nestes dois blocos elas cortam as mesmas teclas, o que as execuções de fumaça comparam (`keys same` abaixo).

**A transação de uma digitação** é a que `@codemirror/view` constrói para texto digitado com um cursor, e para uma quebra de linha a que `insertNewline` constrói:
- *Texto digitado.* `applyDefaultInsert` (`mirrors/cm6/view/src/domchange.ts:226`), para uma inserção no cursor, constrói `startState.replaceSelection(view.state.toText(before + change.insert.sliceString(0, undefined, view.state.lineBreak) + after))` (`:244`; `before` e `after` são vazios quando a seleção é um cursor na mudança) e devolve `startState.update(tr, {userEvent, scrollIntoView: true})` (`:296`), com `userEvent` `"input.type"` (`:286`) fora de composição.
- *Uma quebra de linha.* `insertNewline` (`mirrors/cm6/commands/src/commands.ts:810`): `state.update(state.replaceSelection(state.lineBreak), {scrollIntoView: true, userEvent: "input"})`.
- *O lado do cm6* chama exatamente isto (`keystroke` em `cm6/common.mjs`), e toma o novo estado (`.state`).
- *O lado do Ferrum* faz as mesmas chamadas na tag (`keystroke` em `rust/src/lib.rs`): `state.update(&[state.replace_selection(state.to_text(key)), TransactionSpec { user_event: "input.type".into(), scroll_into_view: true, .. }])`, e para uma quebra de linha `state.replace_selection(state.line_break().to_string())` com `user_event: "input"`; `update` `crates/ferrum-state/src/state.rs:280`, `replace_selection` `:297`, `to_text` `:384`, `line_break` `:636`, `TransactionSpec` `crates/ferrum-state/src/transaction.rs:246` (`user_event` `:268`, `scroll_into_view` `:272`). Depois `tr.state()`.
- *O novo estado é construído quando é lido, nos dois lados:* o `get state()` do cm6 aplica a transação no primeiro acesso (`mirrors/cm6/state/src/transaction.ts:219`), e o `Transaction::state` do Ferrum também o constrói no primeiro acesso (`crates/ferrum-state/src/transaction.rs:453`, `get_or_build` `:691`). A digitação cronometrada de cada lado o lê uma vez.

**O que é cronometrado, e o que é liberado nisso.** Cada digitação sozinha: a especificação, a transação, o novo estado. No lado do Ferrum a chamada também libera o que a digitação deixa, a transação e o estado que ela substitui (`keystroke` descarta `tr` e atribui `*state = next` dentro da chamada). No lado do cm6 o estado antigo e a transação viram lixo que o V8 coleta depois; a pausa de uma coleta cai na digitação ou no intervalo que estiver rodando quando o V8 a inicia, e está no tempo de uma digitação só quando cai dentro de uma (uma dedução de como um coletor por rastreamento libera; não medida aqui). A cifra de cada lado é o que uma aplicação paga naquele lado.

**Com que frequência.** O bloco é digitado a partir do estado aberto, depois de novo a partir do mesmo estado aberto, até pelo menos 1.000 digitações depois da primeira digitação serem cronometradas. A primeira digitação do processo é relatada à parte (`first`, com todo tempo em `first_ns`); `steady` é sobre as outras. O documento final e o cursor de cada digitação são conferidos contra o documento com o bloco inserido no fim da linha (`typed_doc_ok`).

**A sonda: o mesmo lugar e as mesmas teclas nos dois lados.** As execuções de fumaça de `typing` nos quatro documentos, a cifra do Ferrum primeiro:

```
typical-latin | code points 2079 2079 | middle 1039 1039 | line 25 25 cp 66 66 len 66 66 | keys same True 138 | breaks 2 2 | steady 1104 1104 | first 138 138 | ok True True
large-latin | code points 115543 115543 | middle 57771 57771 | line 1235 1235 cp 731 731 len 731 731 | keys same True 138 | breaks 2 2 | steady 1104 1104 | first 138 138 | ok True True
typical-han | code points 841 841 | middle 420 420 | line 15 15 cp 250 250 len 742 250 | keys same True 64 | breaks 0 0 | steady 1024 1024 | first 64 64 | ok True True
large-han | code points 48346 48346 | middle 24173 24173 | line 359 359 cp 61 61 len 61 61 | keys same True 64 | breaks 0 0 | steady 1024 1024 | first 64 64 | ok True True
```

(`code points` é `doc_code_points`; `middle`, `middle_code_point`; `line`, `line.number`; `cp`, `line.code_points`; `len`, `line.length` na unidade do lado; `keys same`, se as duas listas `keys` são iguais, e o seu comprimento; `breaks`, `line_breaks_per_typing`; `steady` e `first`, as contagens; `ok`, `typed_doc_ok`.) A linha em que se digita em `typical-han` tem 742 bytes UTF-8 e 250 unidades UTF-16: os mesmos 250 code points.

**Digitação em Han.** Cada caractere Han de `block-han` é digitado aqui como uma digitação, uma transação. Uma pessoa que digita chinês usa um método de entrada, que compõe uma palavra ou uma frase e a confirma: transações menos numerosas e maiores, que o cm6 marca `input.type.compose` enquanto a composição dura (`mirrors/cm6/view/src/domchange.ts:287` a `:293`). O runner não modela um método de entrada; a página rotula as cifras Han como um caractere por digitação.

## A palavra (The word)

Os cenários de muitos cursores e de salvar selecionam toda ocorrência da palavra do documento ([`docs/decisions/method.md`](../../../decisions/method-ptbr.md), "The many-cursors word in a script without spaces, and what the scenario types"). A palavra é a do corpus: `docs/showcase/corpus/measure.py` (`word`) a escreve na entrada de cada documento de `docs/showcase/corpus/documents.json`, com o seu texto, a sua regra, a sua contagem de ocorrências e o início de cada ocorrência em code points a partir do início do documento. Nenhum dos runners a calcula, de modo que os dois põem as suas faixas nas mesmas ocorrências.
- *Num documento de sistema de escrita dominante latino,* a sequência maximal de letras de quatro ou mais code points mais frequente, comparada exatamente; uma letra é um code point de General_Category L (Lu, Ll, Lt, Lm, Lo), lido do arquivo `DerivedGeneralCategory.txt` do UCD 17.0.0, fixado em `docs/showcase/corpus/sources.json` ao lado dos outros arquivos Unicode que `measure.py` lê.
- *Num documento de sistema de escrita dominante Han,* o par de code points consecutivos do sistema Han (`Scripts.txt`) mais frequente, as suas ocorrências achadas da esquerda para a direita sem sobreposição dentro de cada sequência maximal de code points Han, e contadas do mesmo modo para escolhê-lo.
- *Num empate,* a palavra cuja primeira ocorrência vem primeiro no documento.

Cada lado converte as posições em code points para a sua própria unidade percorrendo o texto, e confere que o texto de cada faixa é a palavra (`word_ranges` em `rust/src/lib.rs`, `wordRanges` em `cm6/common.mjs`). `measure.py --offline` imprimiu, em 2026-12-17 em 461fdca:

```
typical-latin  word 'repository', 10 code points, 16 occurrences
large-latin    word 'class', 5 code points, 193 occurrences
typical-han    word '笔记', 2 code points, 16 occurrences
large-han      word '服务', 2 code points, 270 occurrences
```

## Muitos cursores, colar, salvar: as execuções de fumaça (Many cursors, pasting, saving: the smoke runs)

As saídas citadas nas três seções abaixo foram feitas em 2026-12-17 a partir do repositório em 10226d4 (`git diff be5b6a3 10226d4 -- crates/` é vazio), cada runner de `runners.json` rodado com `$SHOWCASE_TREE` o próprio repositório e o seu `out/` sob `.scratch/`; a sonda JSON sob "Saving and restoring" rodou em 9d1afb8, que acrescenta só os dois arquivos da sonda. Como as sondas acima, elas mostram o que um runner conta; as cifras da página vêm de `tools/showcase.py run`.

## Muitos cursores (Many cursors)

**O estado.** O documento com uma faixa sobre cada ocorrência da palavra, âncora no seu início e cabeça no seu fim, a primeira ocorrência a faixa principal (`selected`: `EditorSelection.create(ranges, 0)` de `EditorSelection.range(from, to)`; `EditorSelection::create(&ranges, 0)` de `EditorSelection::range(from, to, None, None, 0)`). O estado carrega `allowMultipleSelections` nos dois lados (`multiple`: `EditorState.allowMultipleSelections.of(true)`; `EditorState::ALLOW_MULTIPLE_SELECTIONS.of(true)`, `crates/ferrum-state/src/state.rs:605`): sem ele, `create` mantém só a faixa principal (`mirrors/cm6/state/src/state.ts:251`, `selection.asSingle()`; `crates/ferrum-state/src/state.rs:595`).

**Uma digitação** é um cluster de grafemas da palavra (`clusters`, como sob "Typing"), e a sua transação é o `keystroke` do passo 3, sem mudança. Com várias faixas, o texto digitado ainda chega a `applyDefaultInsert`: uma mudança sobre a seleção principal, ou nela, atende a condição em `mirrors/cm6/view/src/domchange.ts:239`, e `:244` constrói `startState.replaceSelection(...)`, que muda toda faixa (`replaceSelection`, `mirrors/cm6/state/src/state.ts:129`, um `changeByRange` sobre todas as faixas; `replace_selection`, `crates/ferrum-state/src/state.rs:297`). A primeira digitação substitui toda ocorrência pelo primeiro cluster da palavra, cada uma seguinte insere em todo cursor, e o documento termina como começou.

**O que é cronometrado, e com que frequência:** como sob "Typing". Cada digitação sozinha; a palavra digitada a partir do estado selecionado, depois de novo a partir do mesmo estado, até pelo menos 1.000 digitações depois da primeira digitação; a primeira digitação à parte (`first`, `first_ns`). Depois de cada digitação o runner confere (`typed_doc_ok`) que o documento é igual ao original, que a seleção tem tantas faixas quantas eram as ocorrências, o seu índice principal 0, e que cada faixa é um cursor no fim da sua ocorrência: um estado que tivesse mantido só a faixa principal terminaria com o mesmo documento, e falha nesta checagem. A saída registra a contagem de cursores do estado selecionado (`cursors`) ao lado da contagem do corpus (`word_count`).

```
typical-latin | word repository count 16 | cursors 16 16 | keys same True 10 | steady 1000 1000 | first 10 10 | ok True True
large-latin | word class count 193 | cursors 193 193 | keys same True 5 | steady 1000 1000 | first 5 5 | ok True True
typical-han | word 笔记 count 16 | cursors 16 16 | keys same True 2 | steady 1000 1000 | first 2 2 | ok True True
large-han | word 服务 count 270 | cursors 270 270 | keys same True 2 | steady 1000 1000 | first 2 2 | ok True True
```

(A cifra do Ferrum primeiro; `count`, o `word.count` de `documents.json`; `cursors`, o `cursors` de cada lado; `keys same`, se as duas listas `keys` são iguais, e o seu comprimento; `steady` e `first`, as contagens; `ok`, `typed_doc_ok`. Lido das saídas por um script em `.scratch/showcase/`, saída `.scratch/showcase/s5a-c/probe-compare.txt`.)

## Colar (Pasting)

**O que é colado, e onde.** Em cada documento, dois textos, cada um num processo próprio: o bloco do sistema de escrita do documento (`--paste block`) e o documento típico desse sistema inteiro (`--paste typical`), no lugar em que o passo 3 digita (o fim da linha do meio, um cursor: `middle`, `opened`).

**A transação** é a que `@codemirror/view` constrói para uma colagem, `doPaste` (`mirrors/cm6/view/src/input.ts:488`), fora do seu ramo por linhas, que roda só depois de uma cópia por linhas no mesmo editor (`:492`, `lastLinewiseCopy`); o `clipboardInputFilter` padrão é vazio, então o texto entra como foi dado ([`docs/decisions/method.md`](../../../decisions/method-ptbr.md), "The transaction of the showcase's paste (Q8 of the showcase)"). `doPaste` converte o texto (`state.toText(input)`, `:490`) e compara a sua contagem de linhas com o número de faixas (`byLine`, `:491`):
- *tantas linhas quantas faixas* (aqui, um texto de uma linha com um cursor): `changeByRange`, cada faixa substituída pela sua linha e um cursor em `range.from + line.length` com `assoc` -1 (`:503` a `:508`);
- *caso contrário*: `replaceSelection(text)` (`:510`);
- despachada com `{userEvent: "input.paste", scrollIntoView: true}` (`:512` a `:514`).

Os dois lados fazem o mesmo teste e as mesmas chamadas (`paste` em `cm6/common.mjs` e em `rust/src/lib.rs`): o `to_text` do Ferrum (`crates/ferrum-state/src/state.rs:384`), `Text::lines`, `change_by_range` (`:338`) com um `RangeChange` cujas mudanças substituem a faixa por `line.text()` e cuja faixa é `EditorSelection::cursor(range.from() + line.len(), -1, None, None)`, ou `replace_selection` (`:297`), depois `update` com `user_event: "input.paste"` e `scroll_into_view: true`. Cada saída nomeia o ramo tomado (`transaction`, de `paste_branch` e `pasteBranch`, calculados fora do relógio com o mesmo teste). `block-han` é uma linha, então toma `changeByRange`; os outros textos tomam `replaceSelection`.

**O que é cronometrado, e com que frequência.** Cada colagem sozinha, a partir do estado aberto: a conversão do texto, a transação, o novo estado, e no lado do Ferrum a liberação do que a colagem deixa, como uma digitação sob "Typing". A primeira colagem do processo à parte (`first`, `first_ns`), depois mais 1.000 (`steady`). O documento e o cursor de cada colagem são conferidos (`typed_doc_ok`): o documento com o texto inserido no fim da linha, um cursor, vazio, depois do texto, com `assoc` -1.

```
typical-latin block | pasted block-latin | lines 3 3 | len 140 138 | cursors 1 1 | replaceSelection replaceSelection | steady 1000 1000 | first 1 1 | ok True True
typical-latin typical | pasted typical-latin | lines 49 49 | len 2079 2079 | cursors 1 1 | replaceSelection replaceSelection | steady 1000 1000 | first 1 1 | ok True True
large-latin block | pasted block-latin | lines 3 3 | len 140 138 | cursors 1 1 | replaceSelection replaceSelection | steady 1000 1000 | first 1 1 | ok True True
large-latin typical | pasted typical-latin | lines 49 49 | len 2079 2079 | cursors 1 1 | replaceSelection replaceSelection | steady 1000 1000 | first 1 1 | ok True True
typical-han block | pasted block-han | lines 1 1 | len 140 64 | cursors 1 1 | changeByRange changeByRange | steady 1000 1000 | first 1 1 | ok True True
typical-han typical | pasted typical-han | lines 22 22 | len 2075 841 | cursors 1 1 | replaceSelection replaceSelection | steady 1000 1000 | first 1 1 | ok True True
large-han block | pasted block-han | lines 1 1 | len 140 64 | cursors 1 1 | changeByRange changeByRange | steady 1000 1000 | first 1 1 | ok True True
large-han typical | pasted typical-han | lines 22 22 | len 2075 841 | cursors 1 1 | replaceSelection replaceSelection | steady 1000 1000 | first 1 1 | ok True True
```

(A cifra do Ferrum primeiro; `lines`, `pasted_lines`; `len`, `pasted_length` na unidade do lado; `cursors`; as duas `transaction`s; `steady` e `first`, as contagens; `ok`, `typed_doc_ok`. Mesmo script e arquivo de saída que sob "Many cursors".) Um bloco Han colado é a colagem de uma frase por uma pessoa, não a composição de um método de entrada: o caminho da colagem é o de cima, seja qual for o sistema de escrita.

## Salvar e restaurar (Saving and restoring)

**O estado salvo** é o estado selecionado do cenário de muitos cursores (toda ocorrência da palavra selecionada, seleções múltiplas permitidas), construído uma vez por processo.

**O que é cronometrado.** Cada sentido sozinho, o primeiro do processo à parte (`first_ns`), depois mais 1.000 de cada (`steady`):
- *salvar* (`save`): o `JSON.stringify(state.toJSON())` do cm6 (`toJSON`, `mirrors/cm6/state/src/state.ts:205`: o documento como uma só string, `sliceDoc()`, e `selection.toJSON()`); o `serde_json::to_string(&state.to_json(&[]))` do Ferrum (`to_json`, `crates/ferrum-state/src/state.rs:453`: os mesmos dois membros);
- *restaurar* (`restore`): o `EditorState.fromJSON(JSON.parse(text), config)` do cm6 (`mirrors/cm6/state/src/state.ts:222`), o `EditorState::from_json(&serde_json::from_str(text)?, config, &[])` do Ferrum (`crates/ferrum-state/src/state.rs:500`), cada um sem campos. `config` carrega `allowMultipleSelections` nos dois lados, já que `fromJSON` constrói o estado por `create` com a configuração que recebe; ela é construída antes de o relógio partir (o objeto `{extensions}` do cm6 em volta de uma extensão feita uma vez; o `EditorStateConfig` do Ferrum com `multiple()`).

O texto e o estado restaurado são descartados depois que os seus relógios param no lado do Ferrum; no lado do cm6 o V8 os coleta depois, como sob "Typing". Depois de cada rodada o runner confere (`restored_ok`) que o documento do estado restaurado é igual ao do salvo e que a sua seleção é igual (`EditorSelection.eq`, `mirrors/cm6/state/src/selection.ts:136`: a contagem de faixas, o índice principal, e a âncora, a cabeça e a coluna-alvo de cada faixa, `:92`; o `PartialEq for EditorSelection` do Ferrum, `crates/ferrum-state/src/selection.rs:417`, os mesmos membros, `:182`).

**Os dois textos guardam o mesmo valor.** As posições do Ferrum são bytes UTF-8 e as do cm6 unidades de código UTF-16, e o texto do Ferrum escreve o `main` da seleção antes de suas `ranges` onde o do cm6 escreve `ranges` primeiro; fora isso os textos guardam o mesmo valor. A sonda `cm6/probes/json-units.mjs` converte cada posição do texto salvo do cm6 para bytes UTF-8 e compara o valor com o texto que o lado do Ferrum salva (escrito por `rust/src/bin/json_text.rs`):

```
$ .scratch/showcase/target/release/json_text --root . --dir .scratch/showcase/s5a-c/json
$ node probes/json-units.mjs --root /ferrum --ferrum /ferrum/.scratch/showcase/s5a-c/json   # in cm6/
typical-latin | bytes cm6 2607 ferrum 2607 | same value, positions in UTF-8 bytes: true | ranges 16 main 0 | keys cm6 ranges,main ferrum main,ranges
large-latin | bytes cm6 126368 ferrum 126378 | same value, positions in UTF-8 bytes: true | ranges 193 main 0 | keys cm6 ranges,main ferrum main,ranges
typical-han | bytes cm6 2556 ferrum 2584 | same value, positions in UTF-8 bytes: true | ranges 16 main 0 | keys cm6 ranges,main ferrum main,ranges
large-han | bytes cm6 122700 ferrum 122924 | same value, positions in UTF-8 bytes: true | ranges 270 main 0 | keys cm6 ranges,main ferrum main,ranges
```

(Saída guardada em `.scratch/showcase/s5a-c/probe-json-units.txt`.) Cada saída registra os bytes UTF-8 do seu texto (`json_utf8_bytes`). O texto de um documento Han é mais longo no lado do Ferrum pelos dígitos das suas posições maiores.

As execuções de fumaça:

```
typical-latin | cursors 16 16 | saving steady 1000 1000 | restoring steady 1000 1000 | restored ok True True
large-latin | cursors 193 193 | saving steady 1000 1000 | restoring steady 1000 1000 | restored ok True True
typical-han | cursors 16 16 | saving steady 1000 1000 | restoring steady 1000 1000 | restored ok True True
large-han | cursors 270 270 | saving steady 1000 1000 | restoring steady 1000 1000 | restored ok True True
```

(A cifra do Ferrum primeiro; `cursors`; as contagens de `saving.steady` e `restoring.steady`; `restored_ok`. Mesmo script e arquivo de saída que sob "Many cursors".)

## Partida a frio (Cold start)

A decisão por trás da medida: [`docs/decisions/method.md`](../../../decisions/method-ptbr.md), "2026-12-16 · Memory, cold start and parallel work in the showcase", item 2. As saídas citadas nesta seção e na próxima foram feitas em 2026-12-17 a partir do repositório em 8354545 (`git diff be5b6a3 8354545 -- crates/` é vazio), cada entrada de `runners.json` rodada sozinha com `$SHOWCASE_TREE` o repositório, o seu `out/` sob `.scratch/showcase/s5b/run/` e o seu build sob `.scratch/showcase/target` (o script `.scratch/showcase/s5b/tools/runone.py`); as três entradas de trabalho paralelo rodaram ao mesmo tempo umas das outras, então os seus tempos não são dados. Como as sondas acima, elas mostram o que um runner conta; as cifras da página vêm de `tools/showcase.py run`.

**O que é uma partida.** Um processo que não fez nada é iniciado; ele lê o documento da manchete (`typical-latin`) do seu arquivo, abre um estado nele com um cursor onde o cenário de digitação digita (o fim da linha do meio, `opened`), digita o bloco do seu sistema de escrita (`block-latin`, 138 digitações, cada uma `keystroke`, a transação do cenário de digitação), e imprime uma linha. As suas primeiras digitações são esta única digitação do bloco: a primeira digitação do cenário de digitação, cujas digitações os runners de digitação registram à parte das estáveis (`first`, `first_ns` contra `steady`), de modo que a página põe os tempos das primeiras digitações contra os das estáveis a partir das saídas de digitação.
- *O processo do Ferrum* é `cold` (`rust/src/bin/cold.rs`): um binário do pacote da vitrine, construído como uma aplicação o constrói. O código do motor é parte do binário, que o sistema mapeia antes de `main` rodar.
- *O processo do cm6* é `node cm6/cold.mjs`: um módulo ES que carrega `@codemirror/state` com um `import` dinâmico depois que o seu relógio parte, do pacote que o `package-lock.json` instala (o `dist/index.js` publicado, como sob "The runners"). Os seus imports estáticos, `node:fs` e `common.mjs` (que não carrega nenhum motor: o motor é passado às suas funções como `cm`), são avaliados antes da sua primeira instrução.
- *Os dois leem a mesma entrada.* O lançador calcula as digitações uma vez, como `clusters` corta o bloco (o `find_cluster_break` do Ferrum; em `block-latin` o `findClusterBreak` do cm6 corta as mesmas 138, a sonda sob "Typing"), e as escreve em `keys.txt`, separadas por NUL; cada processo lê esse arquivo. O lugar do cursor é o `middle` do lançador, dado a cada processo na sua unidade (`--at`: o fim da linha em bytes UTF-8 para o Ferrum, a contagem de unidades UTF-16 do texto antes dele para o cm6, o mesmo code point). Depois da sua linha cada processo confere que o seu documento é o documento com o bloco inserido ali e o cursor depois dele, e imprime o resultado (`typed_doc_ok`).

**O processo vazio de cada runtime** imprime a mesma linha desde a sua primeira instrução e não faz mais nada: `empty` (`rust/src/bin/empty.rs`, um binário do mesmo pacote que não liga nenhum código de `ferrum-state`), e `node cm6/empty.mjs` (um módulo ES que importa `node:fs` e não carrega nenhum motor). As suas cifras são do runtime, rotuladas assim, nunca do cm6 nem do Ferrum.

**O que é cronometrado.** O lançador `coldstart` (`rust/src/bin/coldstart.rs`) é o mesmo programa para os dois lados. Para cada partida ele lê o relógio (`Instant`, sob "Clocks"), cria o processo (`std::process::Command`, entrada padrão vazia, saída padrão um pipe, erro padrão herdado), lê a primeira linha do pipe, e lê o relógio de novo: esse é o tempo de parede da partida (`started.wall`, `runtime_empty.wall`). Depois lê o resto, espera o processo sair, e confere o seu status de saída, fora do tempo. O tempo dentro do processo é o que a sua linha informa, lido pelo próprio relógio do processo desde a sua primeira instrução até logo antes de a linha ser escrita (`inside`): `Instant::now()` no lado do Ferrum, `process.hrtime.bigint()` no do cm6. Cada linha também informa o tempo até o estado aberto (`opened`), e a do cm6 o tempo que o seu `import` levou (`engine_loaded`). Cada processo escreve a sua linha de uma vez: o do Ferrum por um `stdout` travado e descarregado depois da linha, o do cm6 com `writeSync` no descritor 1.

**Com que frequência.** Um processo iniciado, depois um processo vazio, por vez, 1.001 vezes (`starts`: o primeiro à parte, `first_ns`, depois mais `STEADY_AT_LEAST`, `steady`, com as estatísticas de "Statistics"). O arquivo de amostras guarda todo tempo: os tempos de parede do processo iniciado, os seus tempos dentro, os tempos de parede do processo vazio, os seus tempos dentro.

**O que o tempo de parede guarda e o tempo dentro não.** O início de um processo pelo sistema (a criação, o mapeamento do binário, o carregador dinâmico), o início do próprio runtime antes da primeira instrução do programa (o do Rust antes de `main`; o bootstrap do Node e o seu carregamento do módulo e dos seus imports estáticos), e o pipe. O processo vazio guarda as mesmas partes menos o trabalho do próprio programa, então o tempo de parede do processo iniciado menos o do vazio fica perto do tempo dentro; no lado do cm6 ele é mais longo pelo que os imports estáticos de `cold.mjs` custam, que o módulo vazio não carrega (`common.mjs`).

**As condições.** Toda partida lê os seus arquivos pelo cache de arquivos do sistema: depois da primeira partida, e depois do build que precede a entrada, o binário, o Node, o pacote e o documento estão na memória, e esvaziar o cache precisa de root (`/proc/sys/vm/drop_caches`), que as execuções não têm. A cifra é uma partida de um processo numa máquina que já o iniciou antes, não uma partida depois de a máquina ligar. O cm6 roda no Node, não num navegador nem no Electron, cuja partida não é medida (a decisão, item 2). A saída registra `NODE_OPTIONS` e `NODE_COMPILE_CACHE` como o ambiente do lançador os guarda (`env`; `null` quando não definidos), já que qualquer um dos dois muda como o Node carrega um módulo.

**As execuções de fumaça.** Os dois lados leem as mesmas teclas (`cmp` dos dois `keys.txt`: idênticos) e digitam no mesmo lugar:

```
ferrum | starts 1001 | at 1092 UTF-8 byte | keystrokes 138 | typed ok True | wall median: started 1361538 empty 563230 difference 798308 | inside median: started 795929 empty 112 | opened 48979 | engine loaded - | first wall 1432279 first inside 792822
cm6 | starts 1001 | at 1092 UTF-16 code unit | keystrokes 138 | typed ok True | wall median: started 49868771 empty 31008037 difference 18860734 | inside median: started 16969932 empty 940 | opened 7746309 | engine loaded 6679253 | first wall 58108213 first inside 17119089
```

(Em ns; `starts`; `at` e `unit`; `keystrokes`; `typed_doc_ok`; as medianas de `started.wall.steady` e `runtime_empty.wall.steady` e a sua diferença; as medianas de `started.inside.steady`, `runtime_empty.inside.steady`, `started.opened.steady` e `started.engine_loaded.steady`; `started.wall.first_ns` e `started.inside.first_ns`. Saída guardada em `.scratch/showcase/s5b/probe-cold.txt`.) No lado do Ferrum a diferença das medianas de parede e a mediana dentro diferem em 2,4 µs; no do cm6 a diferença das medianas de parede é mais longa em 1,9 ms, que é o que o carregamento dos imports estáticos de `cold.mjs` acrescentaria (uma dedução: são a única parte do módulo iniciado que o vazio não carrega, e não são cronometrados à parte).

## Trabalho paralelo (Parallel work)

A decisão por trás da medida: [`docs/decisions/method.md`](../../../decisions/method-ptbr.md), "2026-12-16 · Memory, cold start and parallel work in the showcase", item 3; por trás do lado do Ferrum, D6 ([`.claude/rules/decisions.md`](../../../../claude/rules/decisions-ptbr.md): todo valor público é imutável, barato de clonar e `Send + Sync`, e nenhum crate da fundação inicia uma thread, então a thread é do cenário).

**Os documentos.** `large-latin` e `large-han`, e o maior documento do G8, `g8-100n`, rotulado como extremo na página: 1.000.000 de linhas, a linha i sendo `line <i> of the document` (`crates/ferrum-state/benches/g8.rs`, `fn lines`, e `fn doc`, a 100 vezes a base `L`; a mesma regra de `docs/parity/ferrum-state/bench/g8.ts`), unidas por quebras de linha. Cada lado constrói esse texto pela regra (`g8_text` em `rust/src/lib.rs`, `g8Text` em `cm6/common.mjs`) e confere o seu comprimento na sua própria unidade contra a contagem que `cm6/g8_word.py` escreve (`utf8_bytes`, `utf16_units`: 27.888.889 cada, sendo o texto ASCII).

**A palavra** é a palavra de muitos cursores (sob "The word"). A de um documento do corpus vem de `documents.json`. `g8-100n` não é nota do corpus, então `cm6/g8_word.py` constrói o seu texto pela mesma regra e chama a própria função de `docs/showcase/corpus/measure.py`, `word(uni, text, "Latin")`, com os arquivos Unicode que `measure.py` fixa (o seu `fetch_ucd`, que confere o sha256 de cada arquivo contra `docs/showcase/corpus/sources.json`, e busca um arquivo em `.scratch/showcase/corpus/` da árvore quando a árvore não o tem); a regra não é escrita de novo em outra linguagem. Cada entrada de trabalho paralelo a roda primeiro e escreve `g8-word.json`, que registra o texto, a regra, os code points e a contagem:

```
$ python3 cm6/g8_word.py --root <tree> --out g8-word.json
"lines": 1000000, "code_points": 27888889, "utf8_bytes": 27888889, "utf16_units": 27888889,
"word": {"text": "line", "rule": "the most frequent maximal run of letters (General_Category L) of four or more code points, ...", "code_points": 4, "count": 1000000, ...}
```

(`line` e `document` ocorrem ambas 1.000.000 de vezes; `line` ocorre primeiro, e a regra toma a primeira num empate.)

**A digitação.** O bloco do sistema de escrita do documento (o de `g8-100n` é `block-latin`) é digitado no fim da linha do meio, uma digitação por cluster de grafemas, cada uma `keystroke`, como sob "Typing"; depois digitado de novo a partir do estado aberto, até pelo menos 1.000 digitações depois da primeira digitação (`first` com todo tempo em `first_ns`, e `steady`, como as saídas de digitação os registram). O último estado de cada digitação é mantido, e conferido contra o documento com o bloco inserido (`typed_doc_ok`) depois da execução, fora da linha do tempo. Voltar ao estado aberto para a próxima digitação é uma mudança do estado como uma digitação, e não é cronometrada.

**O ritmo.** A digitação k (a partir de 1) chega no início mais k vezes o ritmo, 238,66 ms (`pace_ns`, dado por `runners.json`): o intervalo médio entre teclas de um estudo de 168.000 voluntários digitando frases transcritas em teclados físicos, "Average inter-key interval is 238.66 ms (SD = 111.6)" (V. Dhakal, A. M. Feit, P. O. Kristensson, A. Oulasvirta, "Observations on Typing from 136 Million Keystrokes", CHI 2018, https://doi.org/10.1145/3173574.3174220, seção "Inter-key intervals", e a sua Tabela 3). A manchete da página é o documento típico, e este é o ritmo do participante médio. A mesma seção dá os outros extremos: "For fast typists, the average IKI is ~120 ms", e "A lower bound of about 60 ms can be observed". O que um ritmo constante deixa de fora: a dispersão dos intervalos reais (um desvio padrão de 111,6 ms) e rajadas. Uma digitação que chega enquanto a thread principal está ocupada (a digitação anterior, uma fatia da busca, uma cópia para o worker) espera, como um evento de entrada espera na fila de uma aplicação. Neste ritmo um documento de sistema de escrita latino leva 1.242 digitações (nove digitações de 138), cerca de 4,9 minutos, e um de sistema Han 1.088 (dezessete de 64), cerca de 4,3 minutos (o `wall_ns` das execuções de fumaça): cerca de 14 minutos por entrada e por rodada, e cerca de 57 para as quatro entradas.

**A latência** de uma digitação é o tempo da sua chegada até o seu novo estado: do instante em que era devida até o relógio lido depois de `keystroke` retornar. Inclui qualquer espera pela thread principal. Uma thread principal que espera uma chegada lê o relógio num laço e faz o que a sua variante faz entre digitações (abaixo); nunca dorme, em nenhum dos lados, de modo que nenhuma latência guarda o despertar de uma thread.

**A busca.** Toda ocorrência da palavra, achada lendo as linhas de um estado: `iter_lines(None)` (`crates/ferrum-state/src/text.rs:417`) e o `doc.iterLines()` do cm6 (`mirrors/cm6/state/src/text.ts:115`), cada linha buscada por `find_word` (`rust/src/lib.rs`) ou `findWord` (`cm6/common.mjs`): as correspondências da palavra, da esquerda para a direita sem sobreposição (`str::match_indices`; `indexOf` a partir do fim da última correspondência), as suas posições na unidade do lado coletadas numa lista.
- *Latino.* Uma correspondência é mantida quando o code point antes dela e o depois dela, onde há um, não são alfabéticos (o `char::is_alphabetic` do Rust; `/\p{Alphabetic}/u`: a propriedade Unicode Alphabetic, nos dois lados), de modo que é uma sequência inteira de letras. A regra do corpus pede uma sequência de General_Category L; Alphabetic é "Uppercase + Lowercase + Lt + Lm + Lo + Nl + Other_Alphabetic" (o arquivo `DerivedCoreProperties.txt` do UCD 17.0.0, linha 264), que guarda toda letra e mais (números de letra, e as marcas de Other_Alphabetic), e a tabela de cada lado vem da sua própria versão do Unicode. Nestes três documentos as contagens concordam com as do corpus: cada saída registra a contagem que a sua busca achou no estado aberto (`found`) ao lado da contagem da palavra (`word_count`, `found_ok`), e as execuções de fumaça abaixo as mostram iguais.
- *Han.* Toda correspondência é mantida. O corpus conta as ocorrências de um par da esquerda para a direita sem sobreposição dentro de cada sequência de code points Han (`run.find(pair, at + 2)` em `measure.py`, `word`); uma correspondência de um par de code points Han fica dentro de uma sequência, e uma sequência fica dentro de uma linha, então uma busca da esquerda para a direita em cada linha acha as mesmas ocorrências (uma dedução, que as contagens abaixo confirmam em `large-han`).

**Quando uma busca roda.** No início, a busca recebe o estado aberto (versão 0); quando uma busca termina, a próxima recebe o estado mais recente se ele mudou desde que a última recebeu um; caso contrário a próxima mudança inicia uma. Uma busca sempre termina no estado que recebeu. A primeira busca, no documento aberto, dá `found`. Cada saída registra a contagem das buscas e os seus tempos (`searches`).

**Ferrum: uma thread que o cenário inicia** (`rust/src/bin/parallel.rs`). A thread espera num canal (`std::sync::mpsc`) por um estado, o busca com `search` (`rust/src/lib.rs`), o descarta, e devolve a contagem e o seu tempo. A thread principal lhe entrega um clone do estado (`EditorState::clone`, que compartilha as partes do estado: D6), o clone e o envio cronometrados à parte (`handoffs`); entre digitações ela sonda o canal de resposta (`try_recv`).

As três variantes do cm6 são, cada uma, o melhor modo do cm6 na sua thread ([`docs/decisions/method.md`](../../../decisions/method-ptbr.md), "2026-12-17 · cm6's best way on each thread in the parallel-work scenario"): uma cifra que fizesse o cm6 esperar mais do que uma aplicação cuidadosa o faria esperar exageraria o que o Ferrum dá.

**cm6 na sua única thread** (`node cm6/parallel.mjs --variant main`). A busca é cortada em fatias que se seguem sem pausa: uma fatia lê linhas (`Search.step` em `cm6/common.mjs`, um cursor `iterLines` mantido entre fatias) e confere o relógio a cada 64 linhas (`CHECK_EVERY`); ela termina na primeira checagem em que o seu comprimento, 25 ms (`slice_ns`, de `runners.json`), passou ou a próxima digitação é devida, o que vier primeiro (`runSlice` em `cm6/parallel.mjs`). Uma digitação é tratada entre fatias, então espera no máximo pelas linhas lidas entre duas checagens. É assim que `@codemirror/language` termina uma fatia do seu próprio trabalho em segundo plano onde o host informa entrada pendente: o seu callback `work` para em `isInputPending && isInputPending() || Date.now() > endTime` (`mirrors/cm6/language/src/language.ts:624`, `isInputPending` de `navigator.scheduling` em `:574`); aqui o runner compara o relógio com a chegada da próxima digitação, que ele conhece, onde o `isInputPending` de um host informa um evento de entrada uma vez que ele está pendente. A cifra é a thread principal do cm6 no seu melhor, cada fatia cedendo assim que uma digitação é devida. Onde o host não informa entrada pendente, as próprias fatias de `@codemirror/language` duram pelo menos 25 ms (`Work.MinSlice`, `:292`, com `requestIdleCallback`) ou 100 ms (`Work.Slice`, `:294`, sem ele), e uma digitação devida durante uma espera pelo seu fim: isso é código do cm6, não uma espera que este runner mede. Entre digitações a thread principal roda a próxima fatia, ou inicia uma busca quando o estado mudou. Cada saída registra a contagem e os tempos das fatias, e quantas terminaram porque uma digitação era devida antes de o seu comprimento ter passado (`slices`: `count`, `ended_for_keystroke`, `time`), e as linhas entre checagens (`check_every_lines`).

**cm6 num worker que recebe uma cópia** (`node cm6/parallel.mjs --variant worker`). Um worker de `worker_threads` (`cm6/parallel-worker.mjs`, que não carrega `@codemirror/state`) recebe uma cópia do texto do estado, `state.doc.toString()` postado numa porta `MessageChannel`; ele busca a string linha por linha (`searchText`, o mesmo `findWord`) e posta de volta a contagem e o seu tempo. A thread principal recebe a resposta entre digitações com `receiveMessageOnPort`, uma leitura síncrona da porta, de modo que o seu laço tem a forma do do Ferrum. A cópia (`toString` e `postMessage`) é cronometrada à parte na thread principal (`copies`); ela está na latência de uma digitação só quando a digitação chega durante ela. Mostra o que uma cópia custa, que compartilhar um estado evita.

**cm6 num worker mantido atualizado pelas mudanças** (`node cm6/parallel.mjs --variant changes`). Um worker (`cm6/parallel-changes-worker.mjs`) carrega `@codemirror/state` e guarda uma réplica do documento, como o próprio `@codemirror/collab` do cm6 leva edições entre réplicas (um `Update` guarda um `ChangeSet`: `mirrors/cm6/collab/src/collab.ts:4-7`). Antes de o relógio partir ele recebe o texto do documento aberto uma vez e constrói o seu `Text` a partir dele (`Text.of` nas linhas separadas por `/\r\n?|\n/`); a thread principal espera a resposta dele, e o tempo da cópia é registrado à parte (`initial_copy_ns`). Depois do novo estado de cada digitação a thread principal posta as mudanças dessa transação, `ChangeSet.toJSON` (`mirrors/cm6/state/src/change.ts:299`), cronometradas à parte como as cópias (`sends`); a latência de uma digitação é lida antes do post, então um post está na latência de uma digitação só quando a digitação chega durante ele. A digitação é `keystrokeTransaction` (`cm6/common.mjs`), a mesma transação que `keystroke`, com a sua transação devolvida. O runner volta ao estado aberto a cada nova digitação sem uma transação (como em todo lado e variante); para essa volta ele posta as mudanças que uma transação até o estado aberto carregaria, a remoção do bloco digitado, feita uma vez antes de o relógio partir. O worker aplica cada conjunto de mudanças em ordem ao seu `Text` (`ChangeSet.fromJSON`, `:358`, e `apply`, `:207`), conferindo que as versões se seguem; antes de uma busca ele toma toda mensagem já postada (`receiveMessageOnPort`), e busca o seu texto mais recente quando a sua versão não é a que ele buscou por último, com `Search` rodado até o fim (a busca `iterLines` da variante principal), postando de volta a versão, a contagem e o tempo da busca. A thread principal lê as respostas entre digitações. Depois da execução, fora da linha do tempo, o worker posta o seu último texto e a sua última versão, e a saída registra se são iguais ao documento e à versão do último estado (`replica_ok`). Esta é a melhor latência do cm6 fora da thread principal; ela se paga com uma segunda cópia do texto no worker e o código que a mantém em compasso.

**As execuções de fumaça: os dois lados acham toda ocorrência, em todo documento e em toda variante.** As do passo 5b, dos runners que o passo 5d deixou sem mudança (`parallel-ferrum` e `parallel-cm6-worker`):

```
parallel-ferrum large-latin | thread | length 116258 UTF-8 byte lines 2584 | word class count 193 found 193 ok True | keys 138 typings 9 first 138 steady 1104 samples 1242 | typed ok True | searches 1251 median 285910 | handoffs 1251 median 303815 | wall 296416065691
parallel-ferrum large-han | thread | length 113972 UTF-8 byte lines 751 | word 服务 count 270 found 270 ok True | keys 64 typings 17 first 64 steady 1024 samples 1088 | typed ok True | searches 1105 median 143184 | handoffs 1105 median 161033 | wall 259662264800
parallel-ferrum g8-100n | thread | length 27888889 UTF-8 byte lines 1000000 | word line count 1000000 found 1000000 ok True | keys 138 typings 9 first 138 steady 1104 samples 1242 | typed ok True | searches 1250 median 171450324 | handoffs 1250 median 8140 | wall 296416212201
parallel-cm6-worker large-latin | worker | length 115581 UTF-16 code unit lines 2584 | word class count 193 found 193 ok True | keys 138 typings 9 first 138 steady 1104 samples 1242 | typed ok True | searches 1251 median 215227 | copies 1251 median 787096 | wall 296416622540
parallel-cm6-worker large-han | worker | length 48346 UTF-16 code unit lines 751 | word 服务 count 270 found 270 ok True | keys 64 typings 17 first 64 steady 1024 samples 1088 | typed ok True | searches 1105 median 89980 | copies 1105 median 267940 | wall 259662486256
parallel-cm6-worker g8-100n | worker | length 27888889 UTF-16 code unit lines 1000000 | word line count 1000000 found 1000000 ok True | keys 138 typings 9 first 138 steady 1104 samples 1242 | typed ok True | searches 557 median 223124920 | copies 557 median 237861363 | wall 296415853290
```

(`length` e `unit`, `doc_length`; `lines`, `doc_lines`; `word` e `count`, a palavra e a sua contagem de `documents.json` ou `g8-word.json`; `found`, as ocorrências que a busca achou no estado aberto, e `ok`, `found_ok`; `keys`, `keystrokes_per_typing`; `typings`; `first` e `steady`, as contagens; `samples`, as linhas do arquivo de amostras; `typed ok`, `typed_doc_ok`; `searches`, a sua contagem e o tempo mediano em ns; depois `handoffs` ou `copies` (contagem e mediana), e `wall_ns`. Lido por `.scratch/showcase/s5b/tools/parsum.py`, saída `.scratch/showcase/s5b/probe-parallel.txt`.) As três entradas rodaram ao mesmo tempo em quatro núcleos, então os seus tempos não são dados e nada dizem de um lado contra o outro: uma entrega do Ferrum, um clone e um envio, levou 0,9 µs (mediana) em `large-latin` numa execução sozinha a um ritmo de 2 ms antes do commit dos runners (`.scratch/showcase/s5b/out/pf-large-latin.json`), e 0,3 ms aqui, onde a thread de busca acordada só podia tomar o núcleo da thread que a acordou (uma dedução das duas execuções).

As do passo 5d, dos dois runners que ele mudou e acrescentou, cada um rodado sozinho com o seu comando de `runners.json` no commit 8cc7527 (`SHOWCASE_TREE` o repositório, `out/` sob `.scratch/showcase/s5d/smoke/`), as duas entradas ao mesmo tempo nesta máquina, sem mais nada rodando, então os seus tempos também não são dados (lido por `.scratch/showcase/s5d/parsum.py`, saída `.scratch/showcase/s5d/probe-parallel.txt`; as estatísticas estão em ns):

```
parallel-cm6-main large-latin | main-thread | found 193 of 193 ok True | typed ok True | keys 138 typings 9 | steady {"count": 1104, "median_ns": 46720, "p99_ns": 260075, "max_ns": 312475, "mean_ns": 52142.3} | searches 1242 {"count": 1242, "median_ns": 320384, "p99_ns": 375360, "max_ns": 2867207, "mean_ns": 327767.8} | slices 1242 ended_for_keystroke 0 {"count": 1242, "median_ns": 320384, "p99_ns": 375360, "max_ns": 2867207, "mean_ns": 327767.8} | wall 296415791595
parallel-cm6-main large-han | main-thread | found 270 of 270 ok True | typed ok True | keys 64 typings 17 | steady {"count": 1024, "median_ns": 40764, "p99_ns": 105686, "max_ns": 269771, "mean_ns": 44315.7} | searches 1088 {"count": 1088, "median_ns": 114895, "p99_ns": 315049, "max_ns": 1011292, "mean_ns": 120001.6} | slices 1088 ended_for_keystroke 0 {"count": 1088, "median_ns": 114895, "p99_ns": 315049, "max_ns": 1011292, "mean_ns": 120001.6} | wall 259662139315
parallel-cm6-main g8-100n | main-thread | found 1000000 of 1000000 ok True | typed ok True | keys 138 typings 9 | steady {"count": 1104, "median_ns": 100671, "p99_ns": 171010, "max_ns": 1076207, "mean_ns": 103394} | searches 1242 {"count": 1242, "median_ns": 144413144, "p99_ns": 181707494, "max_ns": 201198771, "mean_ns": 147179022.5} | slices 7669 ended_for_keystroke 0 {"count": 7669, "median_ns": 25005067, "p99_ns": 29826084, "max_ns": 43479464, "mean_ns": 23835747.3} | wall 296415858306
parallel-cm6-changes large-latin | worker-changes | found 193 of 193 ok True | typed ok True | keys 138 typings 9 | steady {"count": 1104, "median_ns": 47147, "p99_ns": 235778, "max_ns": 317519, "mean_ns": 51792.7} | searches 1242 {"count": 1242, "median_ns": 327151, "p99_ns": 381821, "max_ns": 4494647, "mean_ns": 337719.9} | initial_copy_ns 929968 | sends 1251 {"count": 1251, "median_ns": 14532, "p99_ns": 28605, "max_ns": 90702, "mean_ns": 14367.1} | replica_ok True | wall 296415843280
parallel-cm6-changes large-han | worker-changes | found 270 of 270 ok True | typed ok True | keys 64 typings 17 | steady {"count": 1024, "median_ns": 39829, "p99_ns": 99523, "max_ns": 297695, "mean_ns": 41595.1} | searches 1088 {"count": 1088, "median_ns": 132010, "p99_ns": 258280, "max_ns": 3077193, "mean_ns": 145414.9} | initial_copy_ns 876254 | sends 1105 {"count": 1105, "median_ns": 12562, "p99_ns": 28410, "max_ns": 264221, "mean_ns": 13396.5} | replica_ok True | wall 259662209999
parallel-cm6-changes g8-100n | worker-changes | found 1000000 of 1000000 ok True | typed ok True | keys 138 typings 9 | steady {"count": 1104, "median_ns": 80959, "p99_ns": 152461, "max_ns": 492587, "mean_ns": 84479.8} | searches 1242 {"count": 1242, "median_ns": 147590361, "p99_ns": 161945122, "max_ns": 185861713, "mean_ns": 148304043.6} | initial_copy_ns 146910877 | sends 1251 {"count": 1251, "median_ns": 22870, "p99_ns": 38576, "max_ns": 390440, "mean_ns": 23656.5} | replica_ok True | wall 296415895765
```

Os campos de saída de `parallel-cm6-main`: `block`, `check_every_lines`, `clock_overhead_ns`, `doc_length`, `doc_lines`, `document`, `first`, `first_ns`, `found`, `found_ok`, `keys`, `keystrokes_per_typing`, `pace_ns`, `samples`, `scenario`, `searches`, `side`, `slice_ns`, `slices`, `steady`, `typed_doc_ok`, `typings`, `unit`, `variant`, `wall_ns`, `word`, `word_count`, `word_from`, `word_rule`; os de `parallel-cm6-changes`, os mesmos sem `check_every_lines`, `slice_ns` e `slices`, com `initial_copy_ns`, `initial_copy_what`, `sends` e `replica_ok`.

- *Toda checagem vale.* `found_ok`, `typed_doc_ok` e, para a variante changes, `replica_ok` são verdadeiros nos três documentos: a réplica do worker acompanhou toda digitação e toda volta ao estado aberto.
- *Nenhuma fatia terminou por causa de uma digitação neste ritmo* (`ended_for_keystroke` 0 nos três documentos). Uma busca começa quando o estado muda, depois de uma digitação, e em `g8-100n` termina antes de a próxima digitação ser devida (buscas: mediana 144,4 ms, a mais lenta 201,2 ms, contra um ritmo de 238,66 ms), então nenhuma digitação chegou durante uma fatia. Que uma fatia termina por causa de uma digitação é mostrado por uma execução do mesmo código a um ritmo de 2 ms antes do commit (`--pace-ns 2000000`, não o de `runners.json`; `.scratch/showcase/s5d/draft/out/main-g8-100n.json`): 1.180 das suas 1.203 fatias terminaram por causa de uma digitação. Uma fatia ainda não é limitada aos seus 25 ms: em `g8-100n` as fatias têm mediana de 25,0 ms, percentil 99 de 29,8 ms e a mais lenta de 43,5 ms; o runner confere o relógio a cada 64 linhas, então uma fatia mais longa guarda uma pausa que a checagem não pode terminar (o coletor do V8, ou o escalonador do sistema; qual deles, a execução não mostra).
- *O custo das mudanças na thread principal.* Um post das mudanças de uma digitação (`sends`) levou uma mediana de 12,6 a 22,9 µs e no máximo 0,39 ms nos três documentos; a única cópia do documento aberto antes do relógio, `initial_copy_ns`, 0,9 ms nos documentos grandes e 146,9 ms em `g8-100n`. A execução de dados dá isto numa máquina ociosa.

## Relógios (Clocks)

Cada digitação, abertura, colagem, salvamento e restauração é cronometrada lendo o relógio antes e depois dela: `std::time::Instant::now()` e `elapsed()` no lado do Ferrum, `process.hrtime.bigint()` no do cm6 (`now` em `cm6/common.mjs`), ambos em ns. Os dois leem o relógio monotônico do sistema: um valor que cada um imprime fica entre duas leituras de `CLOCK_MONOTONIC` feitas em volta do seu processo.

```
$ python3 cm6/probes/clock.py <target>/release/clock
Instant::now(): 29125055373950 ns; within CLOCK_MONOTONIC's readings around it: True; within CLOCK_BOOTTIME's: True (CLOCK_BOOTTIME - CLOCK_MONOTONIC = 534 ns)
process.hrtime.bigint(): 29125081880419 ns; within CLOCK_MONOTONIC's readings around it: True; within CLOCK_BOOTTIME's: True (CLOCK_BOOTTIME - CLOCK_MONOTONIC = 170 ns)
```

Nesta máquina `CLOCK_BOOTTIME` difere de `CLOCK_MONOTONIC` em menos de um microssegundo (ela não foi suspensa), então a sonda não distingue os dois; eles avançam igual enquanto a máquina roda.

**O que uma leitura custa.** Um tempo cronometrado inclui um par de leituras. Cada saída registra o custo mediano do lado para uma região cronometrada vazia em 10.000 (`clock_overhead_ns`, `clock_overhead` e `clockOverhead`); os tempos não são corrigidos por ele. Nas execuções de fumaça acima (`typing`, depois `opening`, a cifra do Ferrum primeiro, a do cm6 em segundo):

```
typical-latin clock 21 64 19 66
large-latin clock 19 66 19 50
typical-han clock 21 65 20 64
large-han clock 21 56 19 49
```

## Estatísticas (Statistics)

Cada saída guarda todo tempo (o arquivo de amostras) e, sobre os tempos estáveis, a mediana e o percentil 99 por posto mais próximo (o valor no posto `ceil(p / 100 * n)`), o mais lento, a média e a contagem (`stats`, a mesma função nos dois lados). A primeira abertura, digitação, colagem, salvamento e restauração do processo ficam à parte: no lado do cm6 elas incluem compilar o código do motor enquanto ele roda.

## Memória (Memory)

**O que a cifra é.** O que só o estado mantém vivo, medido como o que descartá-lo libera ([`docs/showcase/plan.md`](../../plan-ptbr.md), "Memory: what the state alone keeps alive"; as decisões sobre Q6 e Q13, [`docs/decisions/method.md`](../../../decisions/method-ptbr.md), "2026-12-17 · What a memory figure counts" e "2026-12-17 · cm6's memory figure that goes negative: a figure is what dropping the state frees"). Numa construção (`construct` nos dois lados) o runner constrói o estado que guarda o documento, com o seu cursor onde a digitação o põe, depois os estados de uma digitação do bloco (138 para um documento latino, 64 para um Han: `typed_states_kept`), todos mantidos; depois descarta os estados digitados, depois o estado. `typed_states_bytes` é a memória em uso com os estados digitados mantidos, menos a de quando são descartados enquanto o estado de que foram digitados ainda é mantido; `state_bytes` é a memória em uso com o estado mantido, menos a de quando ele é descartado. O que a construção deixa quando tudo é descartado, a memória em uso depois dela menos a de antes, é do motor (código compilado, no V8), registrado por construção em `engine_residue_bytes_constructions`. Num processo o runner faz uma primeira construção e a descarta; o que ela deixa é `first_use_kept_bytes`, o primeiro uso do motor, à parte. Depois cinco construções idênticas, da segunda à sexta, cada uma descartada antes da próxima; cada cifra é a mediana das cinco, e as cinco, na ordem em que foram feitas, estão ao lado dela em `<figure>_constructions` (`constructions`: 5), como a regra permanente diz desde Q7 ([`docs/decisions/method.md`](../../../decisions/method-ptbr.md), "2026-12-17 · cm6's memory figure that moves between constructions, and the pilot's noise"). Uma cifra que não seja maior que zero em alguma construção faz o runner sair com código diferente de zero e não escrever nada (no lado do Ferrum, os bytes mantidos e pedidos e os blocos das duas cifras). As cifras do runtime também ficam à parte: `runtime` (o heap e o conjunto residente antes de o programa ler qualquer coisa) e, no lado do cm6, `engine_loaded_heap_bytes`, o que carregar `@codemirror/state` acrescenta (o runner o carrega com um `import` dinâmico depois das cifras do runtime).

**A contagem de cada lado.**
- *cm6*: o que descartar libera do heap usado do V8 (`process.memoryUsage().heapUsed`), que conta cada objeto inteiro, o seu cabeçalho incluído. Cada leitura força coletas completas (`gc()`, `--expose-gc`) até duas leituras seguidas serem iguais (`heap()` em `cm6/memory.mjs`; `collections_max`, o máximo que uma leitura levou, 5 ou 6 na sonda das cinco construções abaixo). O comando de `memory-cm6` roda os compiladores otimizadores do V8 na thread principal (`node --no-concurrent-recompilation --no-concurrent-osr`, só neste runner): o código compilado em segundo plano é instalado no heap quando o seu trabalho termina, o que pode ser entre duas leituras; as flags mudam quando o código compilado chega, não o que um estado mantém (a decisão de Q13, item 2). Os runners cronometrados mantêm os padrões do V8.
- *Ferrum*: os bytes que o alocador do sistema (o `malloc` da glibc) mantém para os blocos vivos, contados por um alocador global que o envolve (`Counting` em `rust/src/bin/memory.rs`): para cada bloco, o tamanho utilizável que o alocador informa (`malloc_usable_size`) e a sua palavra de cabeçalho, de modo que o cabeçalho e o arredondamento de cada bloco estão incluídos; ao lado, os bytes pedidos (`*_requested_bytes`) e a contagem de blocos (`*_blocks`). Um bloco servido por `mmap` carrega uma segunda palavra de cabeçalho, que é somada a partir da contagem de tais blocos de `mallinfo2` (`*_mmapped_blocks`); não há nenhum em nenhuma construção dos quatro documentos (a sonda das cinco construções abaixo).

**As referências do próprio runner ficam fora.** Nos dois lados o trabalho roda dentro de funções que já retornaram antes de o heap ser lido (`build`, `type_all`/`typeAll`), e a lista que guarda os estados digitados é feita antes de cada linha de base, então nem a cópia do texto do runner nem a sua lista são contadas. No lado do cm6 o estado é mantido numa lista de um elemento (`slot`) que `construct` esvazia para descartá-lo, de modo que nenhum frame de `construct` o mantém. No lado do cm6 o registro do V8 da última correspondência de expressão regular (`RegExp.input`), que mantém vivo o seu sujeito e que `EditorState.create` e `toText` definem quando dividem uma string, é limpo antes de cada coleta por uma correspondência na string vazia (`heap()` em `cm6/memory.mjs`).

**O que o estado mantém da sua entrada é do estado.** Uma linha do cm6 mantém viva a string inteira de que foi separada, então uma aplicação que entrega o seu texto a `EditorState.create` e não guarda cópia paga por essa string por meio do estado; a página declara essa condição. O estado do Ferrum não guarda nenhuma referência à string do chamador.

### Sonda: cada contagem contra blocos ou strings de tamanhos conhecidos (Probe: each count against blocks or strings of known sizes)

A contagem do Ferrum contra 1.000 blocos de cada tamanho (10 de 200.001 bytes, que o alocador serve por `mmap`), numa lista feita antes da linha de base, e o crescimento do próprio relatório do alocador dos seus bytes em uso (`mallinfo2`, `uordblks + hblkhd`):

```
$ memory --probe alloc
alloc size=1 k=1000: requested 1000, blocks 1000, counted held 32000 (32 per block), mallinfo2 in use grew 32000, mmapped blocks grew 0
alloc size=24 k=1000: requested 24000, blocks 1000, counted held 32000 (32 per block), mallinfo2 in use grew 31776, mmapped blocks grew 0
alloc size=25 k=1000: requested 25000, blocks 1000, counted held 48000 (48 per block), mallinfo2 in use grew 47952, mmapped blocks grew 0
alloc size=100 k=1000: requested 100000, blocks 1000, counted held 112000 (112 per block), mallinfo2 in use grew 112000, mmapped blocks grew 0
alloc size=1001 k=1000: requested 1001000, blocks 1000, counted held 1024000 (1024 per block), mallinfo2 in use grew 1024000, mmapped blocks grew 0
alloc size=4000 k=1000: requested 4000000, blocks 1000, counted held 4016000 (4016 per block), mallinfo2 in use grew 4016000, mmapped blocks grew 0
alloc size=200001 k=10: requested 2000010, blocks 10, counted held 2006960 (200696 per block), mallinfo2 in use grew 2007040, mmapped blocks grew 10

$ GLIBC_TUNABLES=glibc.malloc.tcache_count=0 memory --probe alloc
alloc size=1 k=1000: requested 1000, blocks 1000, counted held 32016 (32 per block), mallinfo2 in use grew 32016, mmapped blocks grew 0
alloc size=24 k=1000: requested 24000, blocks 1000, counted held 32016 (32 per block), mallinfo2 in use grew 32016, mmapped blocks grew 0
alloc size=25 k=1000: requested 25000, blocks 1000, counted held 48000 (48 per block), mallinfo2 in use grew 48000, mmapped blocks grew 0
alloc size=100 k=1000: requested 100000, blocks 1000, counted held 112000 (112 per block), mallinfo2 in use grew 112000, mmapped blocks grew 0
alloc size=1001 k=1000: requested 1001000, blocks 1000, counted held 1024000 (1024 per block), mallinfo2 in use grew 1024000, mmapped blocks grew 0
alloc size=4000 k=1000: requested 4000000, blocks 1000, counted held 4016000 (4016 per block), mallinfo2 in use grew 4016000, mmapped blocks grew 0
alloc size=200001 k=10: requested 2000010, blocks 10, counted held 2006960 (200696 per block), mallinfo2 in use grew 2007040, mmapped blocks grew 10
```

- A contagem guarda o arredondamento e o cabeçalho de cada bloco: um pedido de 25 bytes guarda 48, um de 1.001 guarda 1.024.
- Com o cache por thread da glibc desligado (a segunda execução), a contagem é igual ao crescimento de `mallinfo2` para todo bloco de heap. Com ele ligado, `mallinfo2` também conta como em uso os blocos liberados que o cache mantém (24 e 25 bytes: 224 e 48 a menos; uma dedução: os blocos novos reusaram blocos em cache, já contados); a contagem, que segue só blocos vivos, não se move.
- Um bloco servido por `mmap` guarda 8 bytes a mais que o tamanho utilizável e uma palavra de cabeçalho (2.007.040 contra 2.006.960 para 10 blocos): a segunda palavra de cabeçalho que `construct` soma a partir dos `hblks` de `mallinfo2`.

A contagem do cm6 contra k strings planas distintas de 1.000 caracteres de um byte, depois de 1.000 caracteres de dois bytes:

```
$ node --expose-gc cm6/probes/memory.mjs <root> scale
scale one-byte k=100: characters kept 100000 bytes, heap grew 103056, 1.0306 per byte
scale one-byte k=1000: characters kept 1000000 bytes, heap grew 1033992, 1.0340 per byte
scale one-byte k=10000: characters kept 10000000 bytes, heap grew 10162192, 1.0162 per byte
scale two-byte k=100: characters kept 200000 bytes, heap grew 203776, 1.0189 per byte
scale two-byte k=1000: characters kept 2000000 bytes, heap grew 2018552, 1.0093 per byte
scale two-byte k=10000: characters kept 20000000 bytes, heap grew 20163456, 1.0082 per byte
```

O heap cresce pelo que é mantido, com o cabeçalho de cada string: de 1,008 a 1,034 byte por byte de caracteres.

### Sonda: a contagem do Ferrum nos estados do runner, contra o relatório do alocador (Probe: Ferrum's count on the runner's states, against the allocator's report)

O estado e os estados digitados da segunda construção do runner (`--probe state`), cada um contado e contra o crescimento de `mallinfo2`, com o cache por thread da glibc desligado, depois ligado. Cada cifra é um crescimento a partir de uma linha de base (`probe`, a seção `state`, em `rust/src/bin/memory.rs`): o do estado, de antes de o estado ser construído até ele estar construído; o dos estados digitados, daí até todo estado digitado estar mantido. Essa não é a cifra dos dados, que é o que descartar libera (`construct`), então as cifras de estado da sonda não têm o bloco que o estado toma enquanto os estados digitados são construídos e libera quando é descartado (2.048 bytes pedidos, um bloco: o item *Ferrum* sob a sonda das cinco construções abaixo), e as cifras dos seus estados digitados contam esse bloco. A sonda mostra que a contagem é igual ao relatório do alocador, e isso vale para uma diferença entre quaisquer dois pontos que a contagem lê. A sua saída permanece: o consultor a rodou de novo no runner commitado em 093aa15, com o cache desligado, e toda linha deu os mesmos bytes pedidos e blocos, bytes mantidos dentro de 32, e a contagem igual ao crescimento de `mallinfo2` ([`docs/decisions/method.md`](../../../decisions/method-ptbr.md), "2026-12-17 · The showcase's `method.md` \"Memory\" after step 5d").

```
$ GLIBC_TUNABLES=glibc.malloc.tcache_count=0 memory --probe state --root <root> --doc <document>
state typical-latin: the state: counted held 5392, requested 4640, blocks 59; mallinfo2 in use grew 5392, mmapped blocks grew 0
state typical-latin: the 138 typed states: counted held 428352, requested 413944, blocks 1108; mallinfo2 in use grew 428352, mmapped blocks grew 0
state large-latin: the state: counted held 247680, requested 213712, blocks 2832; mallinfo2 in use grew 247680, mmapped blocks grew 0
state large-latin: the 138 typed states: counted held 502128, requested 485704, blocks 1384; mallinfo2 in use grew 502128, mmapped blocks grew 0
state typical-han: the state: counted held 3728, requested 3344, blocks 28; mallinfo2 in use grew 3728, mmapped blocks grew 0
state typical-han: the 64 typed states: counted held 240800, requested 235384, blocks 384; mallinfo2 in use grew 240800, mmapped blocks grew 0
state large-han: the state: counted held 151712, requested 141632, blocks 805; mallinfo2 in use grew 151712, mmapped blocks grew 0
state large-han: the 64 typed states: counted held 214528, requested 207664, blocks 512; mallinfo2 in use grew 214528, mmapped blocks grew 0

$ memory --probe state --root <root> --doc <document>
state typical-latin: the state: counted held 5392, requested 4640, blocks 59; mallinfo2 in use grew 3760, mmapped blocks grew 0
state typical-latin: the 138 typed states: counted held 428128, requested 413944, blocks 1108; mallinfo2 in use grew 442176, mmapped blocks grew 0
state large-latin: the state: counted held 248336, requested 213712, blocks 2832; mallinfo2 in use grew 198112, mmapped blocks grew 0
state large-latin: the 138 typed states: counted held 501984, requested 485704, blocks 1384; mallinfo2 in use grew 536240, mmapped blocks grew 0
state typical-han: the state: counted held 3696, requested 3344, blocks 28; mallinfo2 in use grew 96, mmapped blocks grew 0
state typical-han: the 64 typed states: counted held 240688, requested 235384, blocks 384; mallinfo2 in use grew 204960, mmapped blocks grew 0
state large-han: the state: counted held 152208, requested 141632, blocks 805; mallinfo2 in use grew 59968, mmapped blocks grew 0
state large-han: the 64 typed states: counted held 214704, requested 207664, blocks 512; mallinfo2 in use grew 242944, mmapped blocks grew 0
```

Com o cache desligado a contagem é igual ao relatório do alocador em toda cifra. Com ele ligado, como o runner roda, o relatório do alocador se move com os blocos que o seu cache mantém, enquanto a contagem se move em menos de 1% (uma dedução: qual bloco livre um pedido reusa muda o arredondamento de um bloco). Por isso o runner conta blocos vivos em vez de ler `mallinfo2`. Os bytes mantidos excedem os bytes pedidos em 7% a 16% nos estados e em 2% a 4% nos estados digitados.

### Sonda: uma linha do cm6 mantém a string de que foi separada (Probe: a cm6 line keeps the string it was split from)

O texto do documento dividido em `/\r\n?|\n/`, a sua linha mais longa mantida sozinha, o texto e as outras linhas descartados; medido com `RegExp.input` como `split` o deixa, depois limpo; depois a mesma linha copiada plana:

```
$ node --expose-gc cm6/probes/memory.mjs <root> split <document>
split typical-latin: the text grew the heap 1624; its longest line (84 UTF-16 units) kept alone holds 2120 with RegExp.input the text (2079 units), 2152 with it reset; the same line copied flat holds 424
split large-latin: the text grew the heap 230712; its longest line (998 UTF-16 units) kept alone holds 231240 with RegExp.input the text (115581 units), 231272 with it reset; the same line copied flat holds 1368
split typical-han: the text grew the heap 1232; its longest line (250 UTF-16 units) kept alone holds 1744 with RegExp.input the text (841 units), 1776 with it reset; the same line copied flat holds 856
split large-han: the text grew the heap 96240; its longest line (905 UTF-16 units) kept alone holds 96768 with RegExp.input the text (48346 units), 96800 with it reset; the same line copied flat holds 2184
```

Uma linha de 998 unidades, mantida sozinha, mantém vivo o texto inteiro de `large-latin` (231.272 bytes); copiada plana guarda 1.368. Um estado construído a partir de uma string guarda mais que um construído a partir de cópias planas das suas linhas (cada um medido como o segundo de dois, dentro de uma função):

```
$ node --expose-gc cm6/probes/memory.mjs <root> source <document>
source typical-latin: the text alone 2240; a state from the text, the text dropped, 8408; a state from flat copies of its lines 7488; difference 920
source large-latin: the text alone 231328; a state from the text, the text dropped, 345800; a state from flat copies of its lines 208488; difference 137312
source typical-han: the text alone 1848; a state from the text, the text dropped, 5944; a state from flat copies of its lines 5416; difference 528
source large-han: the text alone 96856; a state from the text, the text dropped, 139440; a state from flat copies of its lines 116416; difference 23024
```

A cifra conta um estado construído a partir da string, como as aplicações o constroem (a decisão de Q6, item 1); um estado a partir de cópias planas é o cm6 que ninguém roda, mostrado aqui só para dimensionar o que a string de origem custa.

### Sonda: o estado do Ferrum não guarda nada da string do chamador (Probe: Ferrum's state holds none of the caller's string)

Um estado criado a partir de um `&str` do texto, o texto mantido, depois descartado (depois de um estado construído e descartado):

```
$ memory --probe source --root <root> --doc <document>
source typical-latin: the text's buffer 2079 bytes; a state from it, the text kept, 6719 requested (7536 held); the text dropped, 4640 requested (5440 held); difference 2079 requested
source large-latin: the text's buffer 116258 bytes; a state from it, the text kept, 329970 requested (364512 held); the text dropped, 213712 requested (248240 held); difference 116258 requested
source typical-han: the text's buffer 2075 bytes; a state from it, the text kept, 5419 requested (5808 held); the text dropped, 3344 requested (3712 held); difference 2075 requested
source large-han: the text's buffer 113972 bytes; a state from it, the text kept, 255604 requested (266000 held); the text dropped, 141632 requested (152016 held); difference 113972 requested
```

Descartar o texto libera exatamente o seu buffer: o estado copiou o que mantém.

### Sonda: as cinco construções de cada documento e lado, o crescimento ao lado, e `RegExp.input` limpo e não (Probe: the five constructions of each document and side, the growth beside, and `RegExp.input` cleared and not)

Cada runner de memória no commit a428bdf com a flag `--growth`, que `runners.json` não passa: ao lado de cada cifra ele imprime o crescimento da memória em uso a partir da linha de base antes da construção (`<figure>_growth_constructions`), a medida que os runners usavam antes de Q13. Quatro documentos, um processo cada no lado do Ferrum e três no do cm6; depois o do cm6 mais uma vez com `--keep-last-match` (`RegExp.input` deixado como o programa o deixa antes de cada coleta). Rodado nesta máquina enquanto o piloto do orquestrador do passo 5b rodava ao lado (não são dados; saídas em `.scratch/showcase/s5d/mem/`):

```
$ memory --root <root> --doc <document> --out <file> --growth
$ node --expose-gc --no-concurrent-recompilation --no-concurrent-osr cm6/memory.mjs --root <root> --doc <document> --out <file> --growth
$ node --expose-gc --no-concurrent-recompilation --no-concurrent-osr cm6/memory.mjs --root <root> --doc <document> --out <file> --keep-last-match
typical-latin ferrum: state 7536 [7520, 7536, 7488, 7536, 7536] growth [5456, 5472, 5424, 5472, 5472]; typed 426000 [426128, 426000, 426016, 425888, 425984] growth [428192, 428064, 428080, 427952, 428048]; residue [0, 0, 0, 0, 0]; first use 2272; mmapped blocks [0, 0, 0, 0, 0] [0, 0, 0, 0, 0]
typical-latin cm6 1: state 7640 [7640, 7640, 7608, 7664, 7944] growth [9160, 7856, 7704, 32064, 7864]; typed 124136 [124136, 124104, 124136, 124136, 124136] growth [128304, 143400, 126648, 143224, 132640]; residue [5688, 19512, 2608, 43488, 8424]; first use 216040; collections at most 6
typical-latin cm6 2: state 7640 [7640, 7640, 7608, 7664, 7944] growth [9160, 7856, 7704, 32064, 7864]; typed 124136 [124136, 124104, 124136, 124136, 124136] growth [128304, 143400, 126648, 143224, 132640]; residue [5688, 19512, 2608, 43488, 8424]; first use 216040; collections at most 6
typical-latin cm6 3: state 7640 [7640, 7640, 7608, 7664, 7944] growth [9160, 7856, 7704, 32064, 7864]; typed 124136 [124136, 124104, 124136, 124136, 124136] growth [128304, 143400, 126648, 143224, 132640]; residue [5688, 19512, 2608, 43488, 8424]; first use 216040; collections at most 6
typical-latin cm6, RegExp.input not cleared: state 7640 [7640, 7640, 7608, 7664, 7944]; typed 124136 [124136, 124104, 124136, 124136, 124136]; residue [5688, 19512, 2608, 43488, 8424]; first use 214944
large-latin ferrum: state 250496 [250416, 250448, 250496, 250576, 250720] growth [248352, 248384, 248432, 248512, 248656]; typed 499936 [500016, 499824, 499888, 500000, 499936] growth [502080, 501888, 501952, 502064, 502000]; residue [0, 0, 0, 0, 0]; first use 2288; mmapped blocks [0, 0, 0, 0, 0] [0, 0, 0, 0, 0]
large-latin cm6 1: state 345424 [345416, 345416, 345424, 345424, 345592] growth [354160, 346832, 338632, 367728, 338808]; typed 182376 [182376, 182344, 182376, 182376, 182376] growth [207704, 216696, 204064, 173072, 223960]; residue [34072, 35768, 14896, 13000, 34800]; first use 213760; collections at most 6
large-latin cm6 2: state 345424 [345416, 345416, 345424, 345424, 345592] growth [354160, 346832, 338632, 367728, 338808]; typed 182376 [182376, 182344, 182376, 182376, 182376] growth [207704, 216696, 204064, 173072, 223960]; residue [34072, 35768, 14896, 13000, 34800]; first use 213760; collections at most 6
large-latin cm6 3: state 345424 [345416, 345416, 345424, 345424, 345592] growth [354160, 346832, 338632, 367728, 338808]; typed 182376 [182376, 182344, 182376, 182376, 182376] growth [207704, 216696, 204064, 173072, 223960]; residue [34072, 35768, 14896, 13000, 34800]; first use 213760; collections at most 6
large-latin cm6, RegExp.input not cleared: state 345424 [345416, 345416, 345424, 345424, 345592]; typed 182376 [182376, 182344, 182376, 182376, 182376]; residue [34072, 35768, 14896, 13000, 34800]; first use 212664
typical-han ferrum: state 5760 [5760, 5760, 5760, 5760, 5760] growth [3696, 3696, 3696, 3696, 3696]; typed 238720 [238768, 238560, 238512, 238720, 238784] growth [240832, 240624, 240576, 240784, 240848]; residue [0, 0, 0, 0, 0]; first use 2272; mmapped blocks [0, 0, 0, 0, 0] [0, 0, 0, 0, 0]
typical-han cm6 1: state 5456 [5488, 5488, 5456, 5456, 5456] growth [6880, 5632, 5552, 27160, 5712]; typed 50544 [50544, 50512, 50544, 50544, 50544] growth [55032, 59544, 53248, 50664, 54616]; residue [5880, 9176, 2800, 21824, 4328]; first use 165320; collections at most 6
typical-han cm6 2: state 5456 [5488, 5488, 5456, 5456, 5456] growth [6880, 5632, 5552, 27160, 5712]; typed 50544 [50544, 50512, 50544, 50544, 50544] growth [55032, 59544, 53248, 50664, 54616]; residue [5880, 9176, 2800, 21824, 4328]; first use 165320; collections at most 6
typical-han cm6 3: state 5456 [5488, 5488, 5456, 5456, 5456] growth [6880, 5632, 5552, 27160, 5712]; typed 50544 [50544, 50512, 50544, 50544, 50544] growth [55032, 59544, 53248, 50664, 54616]; residue [5880, 9176, 2800, 21824, 4328]; first use 165320; collections at most 6
typical-han cm6, RegExp.input not cleared: state 3752 [3784, 3784, 3752, 3752, 3752]; typed 50544 [50544, 50512, 50544, 50544, 50544]; residue [5880, 9176, 2800, 21824, 4328]; first use 165928
large-han ferrum: state 154288 [154128, 154160, 154304, 154480, 154288] growth [152064, 152096, 152240, 152416, 152224]; typed 212608 [212576, 212496, 212672, 212608, 212640] growth [214640, 214560, 214736, 214672, 214704]; residue [0, 0, 0, 0, 0]; first use 2272; mmapped blocks [0, 0, 0, 0, 0] [0, 0, 0, 0, 0]
large-han cm6 1: state 126672 [126672, 126672, 126640, 126640, 126808] growth [129408, 130624, 123240, 161128, 123400]; typed 68976 [68976, 68944, 68976, 68976, 68976] growth [81776, 70192, 71456, 69120, 76432]; residue [15536, 5200, -920, 34632, 4048]; first use 193280; collections at most 6
large-han cm6 2: state 126672 [126672, 126672, 126640, 126640, 126808] growth [129408, 130624, 123240, 161128, 123400]; typed 68976 [68976, 68944, 68976, 68976, 68976] growth [81776, 70192, 71456, 69120, 76432]; residue [15536, 5200, -920, 34632, 4048]; first use 193280; collections at most 6
large-han cm6 3: state 126672 [126672, 126672, 126640, 126640, 126808] growth [129408, 130624, 123240, 161128, 123400]; typed 68976 [68976, 68944, 68976, 68976, 68976] growth [81776, 70192, 71456, 69120, 76432]; residue [15536, 5200, -920, 34632, 4048]; first use 193280; collections at most 6
large-han cm6, RegExp.input not cleared: state 29960 [29960, 29960, 29928, 29928, 30096]; typed 68976 [68976, 68944, 68976, 68976, 68976]; residue [15536, 5200, -920, 34632, 4048]; first use 288896
```

(Cada linha lê uma saída: a mediana, depois `<figure>_constructions`, depois `<figure>_growth_constructions`, de `state_bytes` e `typed_states_bytes`; `engine_residue_bytes_constructions`; `first_use_kept_bytes`; no lado do Ferrum `state_mmapped_blocks_constructions` e `typed_states_mmapped_blocks_constructions`, no do cm6 `collections_max`. Os bytes pedidos e os blocos das cifras estão nas saídas do Ferrum; os seus blocos são os mesmos nas cinco construções de cada documento. A memória externa liberada, `external_bytes_freed`, é 0 em toda construção de toda saída do cm6.)

- *cm6, as cifras.* Os três processos de cada documento dão os mesmos números, ao byte. Dentro de um, as cinco construções se espalham no máximo em 4,4% (o estado de `typical-latin`, 7.608 a 7.944; os outros estados 0,6% ou menos); os estados digitados em 0,07% ou menos. Nenhuma cifra é zero ou menor.
- *cm6, o crescimento ao lado.* O crescimento a partir da linha de base ainda se espalha, o estado da quarta construção o maior em todo documento (`typical-latin` 32.064 contra 7.704 a 9.160). O que uma construção deixa depois de descartada, `engine_residue_bytes_constructions`, é o maior nessa quarta construção em `typical-latin` (43.488), `typical-han` (21.824) e `large-han` (34.632), não em `large-latin`. Uma dedução, como a decisão de Q13 a lê: o crescimento contou o que o V8 alocou durante uma construção e manteve (código compilado), o que descartar o estado não libera; o que cada resíduo guarda não é rastreado. Um resíduo é negativo (o terceiro de `large-han`, −920): o V8 liberou então algo que uma construção anterior deixou.
- *Ferrum.* As suas cinco construções diferem no máximo em 0,64% (o estado de `typical-latin`, 7.488 a 7.536; toda outra cifra 0,23% ou menos), e cada uma não deixa nada (`engine_residue_bytes_constructions` 0). Em toda construção de todo documento o estado libera 2.064 bytes a mais que o seu crescimento a partir da linha de base, e os estados digitados 2.064 a menos; os bytes pedidos do estado são 2.048 a mais do que a sonda `state` mostra para o seu crescimento (`typical-latin` 6.688 contra 4.640), e os seus blocos um a mais: um bloco alocado enquanto os estados digitados são construídos e mantido pelo estado de que foram digitados, que o estado libera quando é descartado. O bloco é rastreado ([`docs/decisions/ferrum-state.md`](../../../decisions/ferrum-state-ptbr.md), "2026-12-17 · Q236"): uma sonda de alocação neste cenário no código da tag, cujos totais são iguais aos bytes pedidos e blocos dos dados nos quatro documentos, o acha como a tabela de facets do estado lida sem provedor, 64 buckets alocados num bloco de 2.048 bytes por `Absent::default_of` (`crates/ferrum-state/src/state.rs:93`), na primeira vez em que o `to_text` do estado, que a transação de cada digitação chama, lê `LINE_SEPARATOR` (`state.rs:385`, por `:439` e `:976`). Todo estado de que uma transação é feita guarda um bloco assim pelo tempo em que vive. Pela regra permanente ele é do estado. Recuperá-lo é a linha do registro `state.imp.028`, scheduled.
- *`RegExp.input` não limpo.* As cifras dos documentos latinos não se movem; os estados dos documentos Han contam menos (`large-han` 29.960 em vez de 126.672, 96.712 a menos, cerca do seu texto, que cresce o heap em 96.856, a sonda `source`). Uma dedução, não medida à parte: com `RegExp.input` deixado, o texto de que o estado foi construído continua vivo por meio dele depois que o estado é descartado, então descartar o estado não o libera. Por que os documentos latinos não mostram isso não foi verificado.
- *Primeiro uso.* O que a primeira construção deixa no lado do Ferrum é de 2.272 a 2.288 bytes mantidos; no do cm6, de 165.320 a 216.040, sem sinal de crescer com o documento.

## Correção: as fixtures que `state.imp.001` muda (Correctness: the fixtures `state.imp.001` changes)

`docs/showcase/bench/ferrum-state/correctness.py` escreve `correctness.json` ao lado dele só a partir de arquivos commitados (os caminhos e o seu sha256 são os seus `sources`): para cada fixture que `docs/parity/ferrum-state/fixtures/improved/state.imp.001.jsonl` guarda, a entrada e a saída gravada do cm6 (`docs/parity/ferrum-state/fixtures/text.jsonl`), e a saída melhorada, que é o que o cm6 dá uma vez remendado pelo patch de referência da linha e aquilo contra o que o replay do Ferrum compara. Se o Ferrum a rodou vem do replay do veredicto reformulado, `docs/parity/ferrum-state/conformance/delta/accepted/report.jsonl` (feito em 38b7d9b; `git diff 38b7d9b be5b6a3 -- crates/ferrum-state` toca só `CHANGELOG.md`, `README.md` e a versão em `Cargo.toml`, e `git diff be5b6a3 3f74453` dos três arquivos lidos é vazio). Os campos de cada entrada: `id`, `item_id`, `behaviors`, `op` (`steps` para um caso gerado de várias chamadas), `note`, `text` (a string de entrada; `{"utf16": [...]}` para uma que uma string Rust não pode guardar), `input` (inteira), `unit` (unidades de código UTF-16: o `encoding` das fixtures, nos dois lados), `cm6`, `reference_patch`, `ferrum` (a saída melhorada onde o replay rodou a fixture inteira ou em parte, `null` onde não rodou nada), `ferrum_replay` (`equal`, `part` ou `none`) e `ferrum_left_out` (os motivos do replay, para `part` e `none`). O script falha quando a saída melhorada de uma fixture é igual à do cm6, ou quando o replay não comparou uma fixture com a saída desta linha.

```
$ python3 docs/showcase/bench/ferrum-state/correctness.py; python3 -c '…print(d["counts"])'
{'fixtures': 133, 'by_replay': {'equal': 36, 'part': 65, 'none': 32}, 'by_op': {'countColumn': 6, 'findClusterBreak': 16, 'findClusterBreak.walk': 2, 'findColumn': 11, 'steps': 98}}
```

As 32 que o replay do Ferrum não rodou em nenhuma parte são entradas de surrogates isolados (`type`, [`docs/parity/ferrum-state/conformance.md`](../../../../../../docs/parity/ferrum-state/conformance.md), a linha de `state.imp.001`); o seu `ferrum` é null, e só `reference_patch` dá o que a regra da melhoria diz. A primeira entrada, lida do arquivo:

```
{"id":"F0022", … "op":"findClusterBreak", "note":"subdivision flag: the tag characters are Extend but at or above U+30000, outside the package's table, so the cluster ends after U+1F3F4", "text":"🏴󠁧󠁢󠁥󠁮󠁧󠁿x", … "unit":"UTF-16 code unit", "cm6":{"ok":2}, "ferrum":{"ok":14}, "reference_patch":{"ok":14}, "ferrum_replay":"equal", "ferrum_left_out":[]}
```

O script escreve os mesmos bytes a cada execução (nenhum tempo, nenhuma máquina no arquivo): rodado de novo depois do seu commit, `git status --porcelain` no arquivo é vazio.

## Clusters em notas reais (Clusters on real notes)

Onde o `findClusterBreak` do cm6 para dentro do que o `find_cluster_break` do Ferrum mantém como um cluster, em toda nota do corpus, pelas duas funções públicas ([`docs/showcase/plan.md`](../../plan-ptbr.md), passo 5c, item (ii)).

- *As notas.* `cm6/clusters_notes.py` lê toda nota como `docs/showcase/corpus/measure.py` a lê, com as suas próprias funções (`fetch_source`, `tree`, `blobs`, `is_note`; uma fonte ausente de `.scratch/showcase/corpus/` da árvore é buscada, o que precisa de rede), na sua ordem, e confere a lista contra o `docs/showcase/corpus/distribution.json` commitado (fonte, caminho e bytes de cada nota, e a sua contagem). Escreve as linhas de cada nota, divididas em `/\r\n?|\n/` como o cm6 divide um documento por padrão (`mirrors/cm6/state/src/change.ts:3`, `DefaultSplit`), com o `dominant_script` da nota de `distribution.json`. O runner escreve o arquivo uma vez, o passa aos dois lados e à comparação, e o remove.
- *Por linha, não por nota.* O cursor de um editor se move dentro de uma linha: as linhas de um documento não guardam quebra (D2, [`.claude/rules/decisions.md`](../../../../claude/rules/decisions-ptbr.md)). Então uma quebra de linha, `\r\n` entre elas, onde o cm6 para dentro do par e o Ferrum não (fixture F0084), não é uma posição que uma pessoa alcança, e não é contada.
- *Cada lado.* `cm6/clusters.mjs` (`findClusterBreak` de `@codemirror/state`, `includeExtending` no seu padrão, true) e `rust/src/bin/clusters.rs` (`find_cluster_break` de `ferrum-state`, `include_extending` true) percorrem cada linha para a frente a partir do seu início e para trás a partir do seu fim, uma chamada por passo, e registram as fronteiras de code point dentro da linha onde o percurso não parou (`joins`), em code points a partir do início da linha: as posições UTF-16 do cm6 e as posições UTF-8 do Ferrum convertidas, e uma parada do cm6 entre as duas unidades de um par de surrogates contada à parte (`stops_inside_code_point`). Os dois registram o que leram (`notes_bytes`, `notes`, `lines`, `positions_read`, `calls_forward`, `calls_backward`).
- *A contagem.* `cm6/clusters_compare.py` lê as duas saídas, falha a menos que tenham lido as mesmas notas, e conta `cm6_stops_inside_ferrum_cluster`: posições onde os dois percursos do Ferrum juntam e um percurso do cm6 para; e o inverso, `ferrum_stops_inside_cm6_cluster`. Conta pelo sistema de escrita dominante da nota, com as notas, linhas e posições lidas de cada um, e pelo Script (Scripts.txt, Unicode 17.0.0, fixado por `docs/showcase/corpus/sources.json`) do code point depois da posição, e lista cada posição com o seu texto em volta.
- *Um runner, os dois lados.* A entrada `clusters` de `runners.json`, lado `both` (`tools/showcase.py` `run`: um runner que não cronometra nada e roda os dois lados juntos), roda os quatro programas nesta ordem: `cm6/clusters_notes.py` escreve as notas uma vez em `out/clusters/notes.jsonl`, `cm6/clusters.mjs` e `rust/src/bin/clusters.rs` as percorrem, e `cm6/clusters_compare.py --notes` compara as suas saídas; um `trap` na saída do shell remove as notas, quer o runner termine ou falhe. As suas saídas: `out/clusters/cm6.json`, `out/clusters/ferrum.json` e `out/clusters/compare.json`. A comparação roda na execução de dados com os dois lados, então a sua saída é commitada com as outras saídas da execução (a decisão sobre Q11, [`docs/decisions/method.md`](../../../decisions/method-ptbr.md), "2026-12-17 · The comparison of the two cluster runners has no step that runs it"). Numa árvore de tag nova `cm6/clusters_notes.py` busca as fontes ausentes de `.scratch/showcase/corpus/`, o que precisa de rede; o passo 6 de [`docs/showcase/plan.md`](../../plan-ptbr.md) o roda uma vez antes da execução de dados por esse motivo.

O runner sozinho no commit b3ab186, com o seu comando de `runners.json` (`SHOWCASE_TREE` o repositório, `out/` sob `.scratch/showcase/s5d/smoke/`, o build sob `.scratch/showcase/target/`); 8 segundos de tempo de parede:

```
clusters exit 0, outputs 3, missing [], notes.jsonl removed
out/clusters/cm6.json fields: ['calls_backward', 'calls_forward', 'function', 'joins', 'joins_backward', 'joins_format', 'joins_forward', 'lines', 'lines_with_joins', 'notes', 'notes_bytes', 'position_unit', 'positions_read', 'side', 'stops_inside_code_point']
out/clusters/ferrum.json fields: ['calls_backward', 'calls_forward', 'function', 'joins', 'joins_backward', 'joins_format', 'joins_forward', 'lines', 'lines_with_joins', 'notes', 'notes_bytes', 'position_unit', 'positions_read', 'side']
out/clusters/compare.json fields: ['about', 'by_dominant_script', 'by_script_after', 'calls', 'cm6_stops_inside_ferrum_cluster', 'ferrum_stops_inside_cm6_cluster', 'lines', 'notes', 'position_unit', 'positions', 'positions_read', 'walks_disagree']
compare: notes 6896, lines 781398, positions_read 29610732, calls {'cm6': 60378648, 'ferrum': 60378648}, cm6_stops_inside_ferrum_cluster 0, ferrum_stops_inside_cm6_cluster 0, walks_disagree 0, by_script_after {}, positions []
by_dominant_script (notes, lines, positions_read, cm6_stops_inside_ferrum_cluster, ferrum_stops_inside_cm6_cluster): {'(none)': (14, 15, 0, 0, 0), 'Cyrillic': (34, 6323, 293780, 0, 0), 'Han': (990, 165155, 7408670, 0, 0), 'Hangul': (72, 3033, 85378, 0, 0), 'Hiragana': (42, 4481, 64956, 0, 0), 'Katakana': (2, 50, 514, 0, 0), 'Latin': (5742, 602341, 21757434, 0, 0)}
```

As duas contagens são 0 em todo sistema de escrita. Os dois lados juntam nas mesmas 1.279 fronteiras nas mesmas 992 linhas (`joins_forward`, `lines_with_joins`, iguais nos dois), e o cm6 não para dentro de nenhum code point. No corpus as duas funções param nos mesmos lugares, e a página mostra essa contagem como ela é (a decisão sobre Q12, [`docs/decisions/method.md`](../../../decisions/method-ptbr.md), "2026-12-17 · On the corpus, cm6 and Ferrum stop at the same places").

*O runner vê uma diferença onde há uma.* Os mesmos dois programas e a comparação, no passo 5c, numa nota de cinco linhas escrita para a sonda (`.scratch/showcase/s5c/cl/probe.jsonl`: uma bandeira de subdivisão, `🏴󠁧󠁢󠁥󠁮󠁧󠁿x`; jamo hangul conjuntos `각 각`; o devanágari `क्षि`; `é a👍🏽 b` com um acento combinante e um tom de pele; a bandeira `🇧🇷`):

```
$ node cm6/clusters.mjs --notes probe.jsonl --out probe-cm6.json; clusters --notes probe.jsonl --out probe-ferrum.json
cm6    joins: [[0, 2, [1, 3], [1, 3]], [0, 3, [1, 5], [1, 5]], [0, 4, [1], [1]]]
ferrum joins: [[0, 0, [1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6]], [0, 1, [1, 2, 5], [1, 2, 5]], [0, 2, [1, 2, 3], [1, 2, 3]], [0, 3, [1, 5], [1, 5]], [0, 4, [1], [1]]]
$ python3 cm6/clusters_compare.py --root <root> --notes probe.jsonl --cm6 probe-cm6.json --ferrum probe-ferrum.json --out probe-compare.json
cm6_stops_inside_ferrum_cluster 10, ferrum_stops_inside_cm6_cluster 0, walks_disagree 0, by_script_after {'Common': 6, 'Devanagari': 1, 'Hangul': 3}
```

O cm6 para depois da bandeira preta da bandeira e depois de cada um dos seus caracteres de tag menos o último (6), entre os jamo e entre a sílaba 가 e o seu jamo final (3), e depois do virama do conjunto (1); o acento, o tom de pele e o par da bandeira juntam nos dois lados.

## G8

G8 é o benchmark do próprio crate de toda operação cronometrada ([`docs/workflow/README.md`](../../../workflow/README-ptbr.md) §1), cujas cifras chegam só a "all measurements". As duas entradas o rodam sem mudança na árvore da tag.

- *Ferrum.* `cargo bench -q -p ferrum-state --bench g8` na raiz da árvore: o alvo de bench do crate (`crates/ferrum-state/benches/g8.rs`) no seu próprio workspace, com o `Cargo.lock` da raiz da tag. Escreve `docs/parity/ferrum-state/bench/rust.jsonl`, que a entrada copia para a sua saída e restaura do git.
- *cm6.* `node cm6/node_modules/tsx/dist/cli.mjs --tsconfig cm6/tsconfig.json $SHOWCASE_TREE/docs/parity/ferrum-state/bench/g8.ts`: o `g8.ts` do crate sem mudança, com `@codemirror/state` resolvido pelos `paths` de `cm6/tsconfig.json` para o build CommonJS do pacote publicado, `dist/index.cjs` (o seu `target`, `module` e `moduleResolution` são os do harness do veredicto, `.harness/state/tsconfig.json`). Escreve `docs/parity/ferrum-state/bench/cm6.jsonl`, copiado e restaurado do mesmo modo.

**O build que `g8.ts` carrega.** `cm6/probes/loaded.cjs`, pré-carregado numa execução parcial de `g8.ts` (uma entrada, um tamanho; `tsx` inicia um processo filho, e o pré-carregamento roda nos dois), imprime os arquivos do pacote que cada processo carregou:

```
$ NODE_OPTIONS="--require ./cm6/probes/loaded.cjs" node cm6/node_modules/tsx/dist/cli.mjs --tsconfig cm6/tsconfig.json <tree>/docs/parity/ferrum-state/bench/g8.ts --size n --entry text.replace
loaded: node_modules/@codemirror/state/dist/index.cjs, node_modules/@marijn/find-cluster-break/dist/index.cjs
loaded: none through require
```

Os runners de cenário e de memória carregam o build ES. Que os dois builds guardam o mesmo código, export por export:

```
$ node probes/builds.mjs          # in cm6/; the repository's path shortened to …
resolved: import file:///…/docs/showcase/bench/ferrum-state/cm6/node_modules/@codemirror/state/dist/index.js, require /…/docs/showcase/bench/ferrum-state/cm6/node_modules/@codemirror/state/dist/index.cjs
exports: 29 in the ES build, 29 in the CommonJS build; source text differs for 3: ChangeDesc, EditorState, findClusterBreak; once module bindings are named alike, for 0
```

Os três que diferem diferem só no modo como um build nomeia uma ligação de módulo (`exports.<name>` e `findClusterBreak$1.findClusterBreak` no build CommonJS).
