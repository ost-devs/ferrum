# D7 — Quem decide a aparência do texto (rascunho para confirmação)

Consultor, 2026-12-19. É a primeira iteração de uma decisão fundacional (D7), por isso vem até você antes de entrar em vigor. Registro completo do raciocínio: `docs/decisions/ferrum-view.md`, entrada "S1 dispositions (2): the drafts of D7 and D8".

## A pergunta, em termos do que você quer

No cm6, quem marca um trecho de texto (o realce de sintaxe, a busca, o corretor, o "live preview" do Markdown, a sua aplicação) não diz "pinte de azul, 18 px". Diz "este trecho é da classe `cm-header-1`". Outra peça, o **tema**, diz separadamente como cada classe aparece, e o navegador aplica o tema com CSS. É assim que um tema escuro troca a aparência do editor inteiro sem que ninguém refaça a marcação, e que uma extensão (a busca, por exemplo) já vem com uma aparência padrão que o tema da aplicação pode sobrescrever.

O Ferrum não tem navegador nem CSS. A pergunta é: o que substitui essas classes e esse tema, e quem aplica a aparência?

Para o editor de notas que você tem em mente, isso decide, por exemplo: se um tema claro/escuro ou um tema da comunidade (ao estilo do Obsidian) é escrito uma vez e funciona em qualquer superfície (a GPUI agora, a `wgpu` depois); se o "live preview" do Markdown consegue deixar um título maior e outra cor sem saber nada sobre a superfície; e se a aplicação troca de tema em tempo de execução.

## Minha resposta

1. **As classes e os atributos continuam como no cm6.** Uma decoração carrega nomes de classe e atributos (texto). O núcleo os combina como o cm6 combina (duas classes viram "a b"; dois estilos são unidos com ";"; outro atributo substitui o anterior), compara como o cm6 compara e nunca os interpreta. Isso preserva o contrato entre quem marca e quem estiliza, que é uma necessidade de qualquer editor e não do navegador. Também preserva a API que um desenvolvedor do cm6 reconhece.
2. **O tema vira um dado tipado, igual para todas as superfícies.** Como no cm6, um tema é uma extensão do editor (`EditorView.theme`, `EditorView.baseTheme`, a faceta `darkTheme`): é configuração, troca em tempo de execução e tem as variantes clara e escura. Muda o conteúdo. Em vez de texto CSS, o tema traz regras do tipo "classe (com o escopo `&`, `&light`, `&dark` do cm6) → propriedades de estilo", num formato que o `ferrum-view` define e que toda superfície sabe aplicar. A extensão de busca escreve sua aparência padrão uma vez, e ela vale na GPUI e na `wgpu`.
3. **Quem aplica a aparência é a superfície.** O núcleo nunca "lê de volta" uma aparência para tomar decisões. O que a lógica dele precisa saber sobre estilo (altura de linha, largura de caractere, se as linhas quebram, direção do texto) ele pergunta à superfície pelo contrato de layout (D4, decidido mais adiante). O núcleo entrega à superfície, por linha desenhada, o que a árvore de "tiles" do cm6 contém: o texto, as marcas aninhadas como o cm6 aninha, os widgets e onde ficam, os atributos da linha, os blocos que envolvem linhas. Como a superfície reaproveita os próprios nós de desenho é com ela.
4. **O que fica para o design (S5), e não precisa de você:** a lista exata de propriedades de estilo, partindo das que os temas do cm6 e dos pacotes espelhados usam de fato; quais seletores são aceitos; e onde mora a função que diz quais regras valem para cada trecho. A regra de qual tema vence quando dois definem a mesma propriedade será gravada a partir de execuções do cm6 no navegador.

Consequência para o tema base do cm6 (o CSS padrão do editor): ele vira dado nesse formato. Cada regra que só organiza caixas do navegador (por exemplo, `display: flex` no contêiner de rolagem) é descartada com o motivo, regra por regra, no chunk `render`.

## Alternativas e o que cada uma perde

- **Estilo tipado direto na decoração, sem classes** ("este trecho: azul, negrito"). Perde a separação entre quem marca e quem estiliza: cada extensão fixaria cores, um tema escuro exigiria refazer todas as decorações e a API se afastaria muito da do cm6. Pior para quem escreve temas e para o seu aplicativo.
- **Tema inteiro na superfície** (o núcleo só carrega nomes de classe, e cada superfície tem seu próprio formato de tema). Com uma superfície só, funciona. Mas cada tema e cada aparência padrão de extensão teriam de ser reescritos para a `wgpu`, e a troca de tema deixaria de ser configuração do editor. É uma perda que só aparece depois e custa caro para desfazer.
- **Um motor de CSS no núcleo** (cascata, especificidade, estilo computado). Daria a aparência mais próxima do navegador, mas é grande, o comportamento seria uma invenção nossa e não do cm6, e o núcleo continuaria precisando que a superfície meça o texto. É esforço que nenhum objetivo pede.

## Confiança

Alta nos pontos 1 e 3: cada um sustenta uma capacidade que o cm6 já dá (trocar tema sem refazer marcação; o núcleo sem desenhar nem medir). Média-alta no ponto 2: o formato tipado é a forma de levar temas e aparências padrão a várias superfícies, mas o conjunto de propriedades só se mede no S5. O que me faria mudar: descobrir no S5 que os temas reais dependem de seletores que nenhum formato simples expressa (aí o ponto 2 volta para você).

Desfazer: barato até o S5 (nada foi construído); depois da implementação do `ferrum-view`, caro, porque o formato do tema é API pública.

## O que fica esperando por você

Só o que depende disto. A disposição de `docview.ts`, `tile.ts`, `buildtile.ts`, `attributes.ts` e `theme.ts`, e de suas unidades. O chunk `render` do S2, que já estava marcado para rodar por último. As linhas de `editorview.ts` que criam ou leem temas e atributos (`EditorView.theme`, `baseTheme`, `darkTheme`, `editorAttributes`, `contentAttributes`). Todo o resto do S2 segue.

## Texto exato que escrevo quando você confirmar

Em `.claude/rules/decisions.md`, nova linha:

> | D7 | Style. A decoration, a line decoration, a block wrapper, and the editor's and content's attribute facets carry class names and attributes as cm6 does: strings the core combines (`combineAttrs`: `class` joined with a space, `style` with `;`, any other name replaced) and compares (`attrsEq`), and never interprets. What a class or a `style` attribute looks like is given by themes. A theme is an extension value, as in cm6 (`EditorView.theme`, `EditorView.baseTheme`, the `theme` and `darkTheme` facets): rules from a selector over class names, scoped by cm6's `&`, `&light` and `&dark`, to style properties in a typed, surface-neutral form that `ferrum-view` defines (its property set, selectors and resolution decided in its design) and every surface applies. The core never reads a look back for its own logic: what that logic needs from styling (line heights, character width, whether lines wrap, text direction) is an answer of the layout contract (D4). For each drawn line the core gives a surface what cm6's tile tree holds for it (its text, the marks around it nested as cm6 nests them, widgets and their places, the line's attributes, block wrappers); how a surface reuses its own nodes is the surface's | Classes separate who marks text (highlighting, search, lint, an application) from who gives it a look, a need of any editor and not of the browser; a theme as an extension value keeps cm6's runtime theme switching, light and dark variants and an extension's default look, written once for every surface; a look is applied by whoever draws, and what the core's logic needs of it is measured there | `ferrum-view` (decorations, themes, the render model), `ferrum-language` (highlight styles), the surfaces |

Em `docs/foundation/ferrum-foundation.md` §6, a entrada D7 passa a ser: "**D7. Style model. Decided <data> (consultant, confirmed by the maintainer): classes and attributes as in cm6; themes as typed, surface-neutral extension values; the look applied by the surface.** `.claude/rules/decisions.md` D7; record: `docs/decisions/foundation.md`."

Em `docs/parity/ferrum-view/raw/files.jsonl` (disposição e motivo; as unidades de cada arquivo recebem a sua na mesma chamada, pela regra do plano para arquivos divididos):

- `attributes.ts`: `CORE`, split by unit — `combineAttrs`, `noAttrs` and `attrsEq` decide which attributes a line, a mark or a wrapper carries and whether a decoration changed (D7); `setAttrs`, `updateAttrs` and `getAttrs` apply or read attributes on DOM elements and are `DROP`: a surface applies attributes to its own nodes.
- `theme.ts`: `CORE`, split by unit — the `theme` and `darkTheme` facets, the scope class names and `buildTheme`'s selector scoping with its `Unsupported selector` error are kept, as producing the typed rules of D7; the CSS text and the mounting of a `StyleModule` are `DROP`; the base theme is data in D7's form, each of its rules disposed in the `render` chunk (a rule that only arranges browser boxes is `DROP` with its reason).
- `buildtile.ts`: `CORE`, split by unit — what a drawn range holds, computed from the document and the decorations (lines and breaks, marks nested by `ensureMarks`, inline and block widgets and their sides, line attributes by `addLineDeco`, block wrappers and their ranks, the block gaps of the viewport), is the render model of D7; DOM reuse (the tile cache and reuse walkers, cloning, the composition node kept in place), widget buffers, the trailing `<br>` and the 512-unit text chunks exist for the browser's DOM and caret and are `DROP`.
- `tile.ts`: `CORE`, split by unit — the tree's lengths, flags and position arithmetic (`resolveBlock`, `resolveInline`) over the render model are kept; DOM links, `sync` and creation are `DROP`; caret measurement through ranges (`coordsIn`) is `CONTRACT` (D4).
- `docview.ts`: `CORE`, split by unit — which ranges are redrawn (changed ranges, decoration and wrapper differences through `RangeSet.compare`), the precedence of decoration sources, the block gaps outside the viewport and the position arithmetic over the tree are kept; writing the DOM selection, focus and the composition node are `DROP`; measuring heights, text size and direction, and scrolling a target into view, are `CONTRACT` (D4).
