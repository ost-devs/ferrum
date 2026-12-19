# D8 — Quem decide o que uma digitação, um clique ou um método de entrada fazem; e o que o núcleo expõe para acessibilidade (rascunho para confirmação)

Consultor, 2026-12-19. É a primeira iteração de uma decisão fundacional (D8), por isso vem até você antes de entrar em vigor. Registro completo: `docs/decisions/ferrum-view.md`, entrada "S1 dispositions (2): the drafts of D7 and D8".

## A pergunta, em termos do que você quer

Quando a pessoa digita, clica duas vezes numa palavra, cola um texto de três linhas com três cursores, arrasta uma seleção ou escreve em japonês com um método de entrada (IME: o sistema mostra o texto "em composição", sublinhado, até a pessoa confirmar), alguém decide o que isso faz no documento. No cm6, essa lógica está em `input.ts` e `domchange.ts`, e boa parte dela é editor puro:

- clique duplo seleciona a palavra, clique triplo a linha;
- copiar sem seleção copia a linha inteira, e colar essa linha a insere acima do cursor;
- colar N linhas com N cursores põe uma linha em cada cursor;
- o texto em composição entra no documento marcado como composição, para que desfazer o trate como um passo só;
- uma composição com vários cursores é copiada para todos.

Outra parte só existe porque, no navegador, o texto mora num elemento editável do DOM. O navegador altera esse DOM, e o cm6 o observa, relê o texto, calcula a diferença e corrige dezenas de manias de navegadores específicos.

A pergunta é: qual crate é dono do significado da entrada, e por onde a superfície entrega os eventos do sistema operacional? E também: o leitor de tela, que no cm6 lê o DOM, lê o quê no Ferrum?

Para o seu editor de notas, isso decide se clique, colagem e IME (essencial para quem escreve em chinês, japonês ou coreano, e para acentos no macOS) se comportam como no cm6 em qualquer superfície, e se dá para provar esse comportamento com testes sem janela.

## Minha resposta

1. **O `ferrum-view` é dono do significado.** O efeito de uma tecla, de um gesto de mouse, de colar/copiar/recortar, de soltar algo arrastado, de ganhar ou perder o foco e de uma atualização de texto ou composição é calculado no núcleo, como o código do cm6 calcula a partir do estado e dos dados do evento. Fica tudo no `ferrum-view`: a seleção por número de cliques, a cópia por linha, a colagem por linha, os eventos `input.type.compose`, a faceta `inputHandler`, a inserção padrão, o mapeamento do Android de "Enter digitado como texto" para o comando Enter (sob o sinalizador de sistema que a superfície informa). Os testes do núcleo provam isso sem superfície.
2. **A superfície entrega e executa.** Ela recebe os eventos do sistema e os passa ao núcleo por pontos de entrada que o núcleo define: tecla com os campos que o keymap do cm6 lê, posição do ponteiro nas coordenadas do contrato de layout (D4), conteúdo da área de transferência e do arrasto. E faz o que o núcleo pede: escrever na área de transferência, focar.
3. **Texto e composição entram por um protocolo com a forma do caminho `EditContext` do cm6.** O `EditContext` é a API mais nova dos navegadores para métodos de entrada. Ela não mexe no DOM e entrega chamadas do tipo: "substitua este trecho por este texto, a seleção nova é esta"; "começou/terminou a composição"; "me diga os retângulos destes caracteres" (para posicionar a janela de candidatos do IME); "sublinhe estes trechos". Pelo que sei das APIs nativas (macOS, Windows, Linux), elas falam esse mesmo idioma, mas não verifiquei nesta chamada; o `rust-researcher` confirma no S5. O núcleo trata essas chamadas como o cm6 trata as do `EditContext`. Uma posição que o sistema dá em outra unidade (o macOS e o Windows contam em UTF-16) entra por um conversor que pode recusar (D13).
4. **O caminho do DOM não é portado**: observar mutações, reler texto do DOM, as correções de navegadores, os eventos de teclado sintéticos, as áreas de texto escondidas para a área de transferência, os remendos por motor. Ele existe porque, no navegador, um elemento editável é dono do texto; numa superfície nativa, o dono é o editor.
5. **Acessibilidade.** O núcleo expõe o que o DOM do cm6 dá às tecnologias assistivas: o papel e o estado do editor (os atributos de conteúdo `role`, `aria-multiline`, `aria-readonly`, `aria-label`…), o texto e a seleção, e os anúncios de `EditorView.announce`. Isso sai como estado, facetas e efeitos, e a geometria vem pelo D4. A superfície monta com isso a árvore de acessibilidade do sistema. Registrei uma melhoria candidata (`view.imp.002`): no cm6, o leitor de tela só alcança as linhas desenhadas, porque o resto do documento fora da área visível não está no DOM; num editor nativo, ele poderia ler a nota inteira. Avalio no S5, medindo o custo.

Três perguntas abertas se resolvem com isto (Q26, Q27, Q28, abaixo).

## Alternativas e o que cada uma perde

- **A superfície é dona do significado** (cada superfície implementa clique, colagem e IME). O comportamento poderia divergir entre GPUI e `wgpu`, os testes do cm6 de composição e colagem não rodariam no núcleo, e cada superfície refaria o mesmo trabalho. Pior para a paridade e para a estabilidade.
- **Portar o modelo do DOM** (a superfície mantém uma cópia do texto, o núcleo relê e calcula a diferença). Traz para o nativo um problema que o nativo não tem, custa uma cópia e uma comparação a cada tecla e carrega correções de navegadores que não existem ali. Pior para o desempenho e sem ganho de comportamento.

## Confiança

Alta nos pontos 1, 2 e 4: o que é editor e o que é DOM se separa pelo código do cm6, unidade por unidade (os fatos do S1). Média-alta no ponto 3: a forma das chamadas nativas de IME é o que conheço das APIs dos sistemas, ainda não verificado aqui. Se o `rust-researcher` mostrar no S5 um sistema cujo IME não cabe nesse protocolo, o protocolo cresce, mas o dono do significado continua o núcleo. Média no ponto 5, que depende do contrato de layout e da medição da melhoria.

Desfazer: barato até o S2 do chunk `input` (que roda por último); depois da implementação, caro, porque os pontos de entrada são a API que toda superfície usa.

## O que fica esperando por você

Só o que depende disto:

- a disposição de `input.ts`, `domchange.ts`, `domobserver.ts` e `domreader.ts`, e de suas unidades;
- as três linhas de `MouseSelectionStyle`;
- as linhas de outros arquivos que configuram ou informam a entrada (`domEventHandlers`, `inputHandler`, `mouseSelectionStyle`, os filtros da área de transferência, `focusChangeEffect`, o estado de composição);
- as linhas dos grupos F3 a F5 que tratam eventos: `WidgetType.ignoreEvent` (e o de cada widget), `dropCursor`, `rectangularSelection` (cuja regra já foi decidida no Q18), `crosshairCursor` e os `domEventHandlers` das calhas;
- o chunk `input` do S2, já marcado para rodar por último;
- Q26, Q27 e Q28.

O resto segue.

## Texto exato que escrevo quando você confirmar

Em `.claude/rules/decisions.md`, nova linha:

> | D8 | Input. `ferrum-view` owns what an input does to the editor: what a key, a pointer gesture, a paste, copy or cut, a drop, a focus change and a text-input or composition update do to the state, as cm6's code computes it from the state and the event's data (selection by click count, line-wise copy, paste by line, the `input.type.compose` user events, the `inputHandler` facet, the default insert, the Android mapping of a typed line break or deletion to its key under the operating-system flag the surface gives). A surface delivers its platform's events through entry points the core defines (a key as the fields of a key event cm6's keymap reads, a pointer position in the layout contract's coordinates (D4), clipboard and drop contents) and carries out what the core asks (clipboard writes, focus). Text input and composition enter through one protocol shaped as cm6's `EditContext` path receives them (`EditContextManager`, `mirrors/cm6/view/src/domobserver.ts:558`): a replaced range with its text and the new selection, composition start and end, requests for character bounds, and format ranges that become decorations; a position a platform gives in another unit enters through a reader that returns `Result` (D13). The DOM path (mutation observation, reading text back from the DOM, browser-artifact corrections, synthetic key events, hidden-textarea clipboard fallbacks, engine workarounds) is not ported. Accessibility: the core exposes what cm6's DOM gives assistive technology (the editor's role and state as content attributes, its text and selection, the announcements of `EditorView.announce`) as state, facets and effects, with geometry through D4, and the surface builds its platform's accessibility tree from them | The person editing gets one editing behavior on every surface, shown by headless tests; a native platform delivers text input as replacement calls, as `EditContext` does, not as edits of a DOM the editor reads back; cm6's DOM path exists because a contenteditable element owns the text in a browser | `ferrum-view` (`input`, the entry points of events), the surfaces |

Em `docs/foundation/ferrum-foundation.md` §6, a entrada D8 passa a ser: "**D8. Input, IME and accessibility. Decided <data> (consultant, confirmed by the maintainer): `ferrum-view` owns input semantics; surfaces deliver through entry points and an `EditContext`-shaped text-input protocol; the DOM path is not ported.** `.claude/rules/decisions.md` D8; record: `docs/decisions/foundation.md`."

Em `docs/parity/ferrum-view/raw/files.jsonl` (as unidades de cada arquivo recebem sua disposição na mesma chamada):

- `input.ts`: `CORE`, split by unit — what each gesture, clipboard action, drop, focus change and composition event does to the state (`MouseSelection`'s selection logic, `basicMouseSelection`, `rangeForClick`, `removeRangeAround`, `addsSelectionRange`, `dragMovesSelection`, `doPaste`, `copiedRange`, `dropText`, the focus-change transaction, composition counting and the cross-line deletion at its start, the handler order of `computeHandlers`, tab-focus mode) is D8's semantics; the click count from `detail`, drag thresholds and auto-scroll speed are kept as answers about the gesture the surface reports; DOM listener registration, the textarea fallbacks, iOS and Safari key delays, IE click counting and the Firefox hack are `DROP`.
- `domchange.ts`: `CORE`, split by unit — `applyDOMChangeInner` and `applyDefaultInsert` (the input handler, Android key mapping under the OS flag, composition across cursors, insertion beside atomic ranges) and `findDiff` are reached from the text-input protocol as from `EditContextManager`; `DOMChange`, `domBoundsFor`, reading the DOM selection and `applyDOMChange`'s browser corrections are `DROP`.
- `domobserver.ts`: `CORE`, split by unit — what `EditContextManager`'s handlers do with a text update, a character-bounds request, a format update and composition start and end is the protocol of D8; the context window of 30,000 code units, its syncing, the `MutationObserver`, selection and scroll listeners and the observers of size and visibility are `DROP` (the surface reports size, visibility and scroll through D4).
- `domreader.ts`: `DROP` — reads text back from the DOM, which no native surface asks the core to do.

Em `docs/parity/ferrum-view/raw/inventory.jsonl` e `raw/units.jsonl`, as linhas e unidades de outros arquivos que esperam por isto (S1 dispositions (4)), cada uma no chunk `input`:

- `WidgetType.ignoreEvent` and each widget's (`SpecialCharWidget`, `Placeholder`): `CORE`, which events inside a widget the core's handlers take, as cm6 decides it from the event the surface delivers.
- `dropCursor`: `CONTRACT`, the drop position from the pointer through `posAtCoords` (D4) and the cursor drawn as a layer marker.
- `rectangularSelection`: `CONTRACT`, the rectangle from pointer positions through `posAtCoords` (D4), with the offset mode of `raw/decisions.jsonl` `view.cm6.215.d1` (Q18).
- `crosshairCursor`: `CORE`, the modifier key's state turned into a content attribute (its class's form D7's).
- `LineNumberConfig.domEventHandlers`, `GutterConfig.domEventHandlers`: `CONTRACT`, an event the surface delivers on a gutter element, with the line block under it from the height map.

Em `docs/parity/ferrum-view/raw/decisions.jsonl` e no registro, as três perguntas:

- **Q26** (a expressão regular do contorno para `compositionend` perdido): `DROP` com o contorno. Ele existe porque o `EditContext` de um navegador deixa de disparar `compositionend` (`CHANGELOG.md` 6.44.0; o tópico do fórum citado em `domobserver.ts:623`). No protocolo do D8, o fim da composição vem do sistema; uma superfície cujo sistema perca esse fim protege a si mesma. A expressão não é reproduzida.
- **Q27** (`isEmptyToEnd`): sem efeito; `domreader.ts` é `DROP`.
- **Q28** (`findDiff` corta um caractere ao meio): `findDiff` continua no núcleo, porque estreita uma substituição do protocolo até a parte que mudou. As pontas dele caem em fronteiras de caractere: `from` arredondado para baixo, `toA` e `toB` para cima, cada um na sua string. Isso é igual ao resultado do cm6 sempre que as pontas do cm6 já caem em fronteiras, e o texto resultante é o mesmo. Uma fixture em que a ponta do cm6 cai dentro de um caractere é listada, como manda o D1. Texto da linha: "`findDiff` gives cm6's result wherever its ends fall on `char` boundaries of both strings; where cm6's `from` falls inside a character it is moved down, and `toA` and `toB` up, to the enclosing boundaries of their strings (identical prefixes and suffixes keep both strings' boundaries aligned); a fixture whose cm6 change has an end inside a character is listed under D1", chaveada na linha do inventário pela qual o chunk `input` chega a `findDiff`.
