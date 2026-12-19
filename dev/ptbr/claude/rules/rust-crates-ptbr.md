> Tradução para leitura de `.claude/rules/rust-crates.md` (commit `28c3675`). O original em inglês é o que vale. Carrega automaticamente quando o Claude toca em `crates/**` ou `Cargo.toml`.

# Alterando os crates do Ferrum

Propósito e arquitetura: [`docs/foundation/ferrum-foundation.md`](../../docs/foundation/ferrum-foundation-ptbr.md). O código-fonte e os testes do cm6 (`mirrors/cm6/`) são a especificação de comportamento; a especificação aprovada e as decisões de um crate são sua lista de trabalho.

## Arquitetura
1. **Direção das dependências**, como no cm6: `ferrum-state` ← `ferrum-view` ← `ferrum-language` ← `ferrum-commands`. Um crate depende só de crates à sua esquerda. Nada na fundação depende de um crate de funcionalidade ou de uma superfície.
2. **Fundação headless (sem interface).** Nenhum framework de UI, biblioteca de janelas ou de entrada, shaper de texto ou biblioteca de fontes (`cosmic-text`, bindings do HarfBuzz), nem biblioteca de GPU. Geometria e entrada só chegam à fundação por traits que a própria fundação define.
3. **O lugar segue o cm6.** Um item mora no crate correspondente ao pacote do cm6 que o define, a menos que uma decisão aprovada diga outra coisa (keymaps ficam em `ferrum-view`).
4. **Nomes: familiaridade com o cm6, Rust idiomático.** Todo nome deve ser reconhecível para quem conhece o cm6 e banal para quem conhece Rust. Em conflito, o idioma de Rust vence; afaste-se do cm6 só o necessário.

   **Conversão mecânica.** Aplique sem perguntar:
   - Tipos, traits e variantes de enum mantêm o nome do cm6 em UpperCamelCase (`EditorState`, `MapMode::TrackDel`).
   - Funções e métodos em snake_case (`cursorCharLeft` → `cursor_char_left`).
   - Constantes e statics em SCREAMING_SNAKE_CASE.
   - Siglas contam como uma palavra em qualquer caixa (`Direction.LTR` → `Direction::Ltr`, `posAtDOM` → `pos_at_dom`).
   - Getters não têm prefixo `get_`.
   - Métodos ficam no tipo que é dono deles no cm6; funções livres ficam no módulo correspondente ao seu pacote do cm6.

   **Casos interpretativos.** Resolva só por [`.claude/rules/rust-naming-decisions.md`](rust-naming-decisions-ptbr.md):
   - Um membro do cm6 que corresponde a um trait da std ou a uma convenção de nomes da std (`length`, `toString`, `eq`, iteração, serialização).
   - A forma de um membro ou propriedade estática do cm6 (const, static, função associada, campo ou método). Definida a forma, o nome segue a conversão mecânica.
   - Qualquer outro nome que se afaste do cm6.

   Num caso interpretativo, aplique a entrada que o cobre. As entradas valem por categoria, não por ocorrência. Se nenhuma entrada cobre o caso, não escolha um nome: levante a pergunta ([`CLAUDE.md`](../../CLAUDE-ptbr.md#levantando-uma-pergunta-raising-a-question) "Levantando uma pergunta (Raising a question)") e deixe o item de lado até que o agente `consultant` tenha acrescentado a entrada.
5. **Não portado:** código que existe só para o DOM, o CSS ou os navegadores. **Não descartado:** comportamento de que um editor nativo precisa e que o cm6 implementa com o DOM; ele vira um contrato (trait) ou trabalho da superfície. Na dúvida, pergunte.
6. **Nenhuma API além da especificação.** Itens públicos só existem se o cm6 os exporta e a especificação os lista, ou se uma decisão aprovada os acrescenta. Itens `@internal` do cm6 ficam `pub(crate)`.
7. A fachada `ferrum` só reexporta, com feature flags que seguem o grafo de dependências. Lógica de aplicação (indexação de PKM, vaults) nunca fica num crate do motor.

## Testes
1. **Um teste portado é o mesmo teste**: mesmo cenário, valores esperados e asserções do cm6. Nunca mude um valor esperado, enfraqueça uma asserção ou acrescente `#[ignore]` para fazer um teste passar; um teste portado que falha é um achado a relatar.
2. Um valor esperado só difere do cm6 por uma causa aprovada (a unidade de posição de D1, uma melhoria adotada de D16), escrita ao lado da asserção. Para uma melhoria, o valor vem da referência da melhoria (`docs/parity/<crate>/fixtures/improved/`), nunca do código Rust nem de uma mão.
3. Testes portados se chamam `test_cm6_<arquivo do cm6>_<nn>_<slug do nome do it()>`. Um teste derivado do código do cm6, porque o cm6 não tem teste para aquilo, é marcado `// derived from cm6 source: <file:line>`.
4. Os helpers espelham os do cm6 (`mirrors/cm6/commands/test/state.ts`: `|` marca um cursor, `<…>` um intervalo selecionado) e têm testes próprios.
5. Uma mudança começa de um teste que falha, derivado da especificação, nunca do código.
6. Testes portados e derivados ficam em `crates/<crate>/tests/`, escritos por um contexto que não viu a implementação; a implementação nunca os edita ([`docs/workflow/implementation.md`](../../docs/workflow/implementation-ptbr.md#2-o-que-vale-para-todo-crate) §2 item 4). Testes unitários dentro de `src/` cobrem só helpers privados e nunca levam `// covers:`: um comportamento só é coberto por um teste em `crates/<crate>/tests/`.

## Anotações
Todo item público leva uma linha de correspondência mais os qualificadores que se aplicam; nomes do cm6 exatamente como o cm6 os exporta. `<decision>` é o id de uma entrada em [`.claude/rules/decisions.md`](decisions-ptbr.md) (`D<n>`) ou em [`.claude/rules/rust-naming-decisions.md`](rust-naming-decisions-ptbr.md) (`N<n>`), ou o id de inventário da linha de especificação do item (`state.cm6.042`) quando a decisão é só sobre aquele item. Para uma diferença que é uma melhoria sobre o cm6, é o id da sua linha em `docs/parity/<crate>/raw/improvements.jsonl` (`state.imp.001`).
- Correspondência: `/// cm6: EditorState.changeByRange`; `/// cm6 contract: <API do cm6 que substitui>` (métodos de trait que substituem uma consulta ao DOM ou ao Lezer); `/// ferrum-only: <motivo>, see <decision>`.
- Um item do cm6 cuja forma em Rust é uma implementação de trait ou um supertrait (`Text.eq` → `impl PartialEq`, `RangeValue.eq` → `trait RangeValue: PartialEq`) é mapeado por uma linha `/// cm6 impl: <item do cm6>, see <decision>` no bloco `impl`, ou no trait quando é um supertrait. Ela é a contrapartida desse item, e é contada ao lado da única linha de correspondência do item que a carrega.
- Um membro que o cm6 herda e cujo resultado depende de o receptor ser a subclasse é um método inerente de mesmo nome na subclasse (o `design.md` do crate decide qual; `ferrum-state` não tem nenhum, `design.md` §3). Ele leva a linha do membro base (`/// cm6: ChangeDesc.iterChangedRanges`) e é uma segunda contrapartida desse item, aceita quando o seu tipo faz deref para o tipo da primeira.
- Qualificadores: `/// cm6 deviation: <o que difere>, see <row>` (o comportamento observável ou a API pública difere), onde `<row>` é o id da linha da decisão em `docs/parity/<crate>/raw/decisions.jsonl` (`state.cm6.032.d3`) ou, para uma melhoria adotada, em `raw/improvements.jsonl`, nunca o id de inventário de um item: um item pode ter várias linhas, e o leitor precisa da que permite a diferença (D11, D16). Toda linha de uma classe `deviation-*` tem esta anotação em cada item público cuja chamada mostra a diferença, ao menos uma; prosa que nomeia a linha não é a anotação, já que nem o join de conformidade nem um leitor que procura `cm6 deviation:` a encontra (Q143); `/// placement: cm6 has this in <pacote>, see <decision>`; `/// name: see <decision>` (o nome em Rust não é a conversão mecânica do nome do cm6).

## Código
1. **Posições** usam a unidade decidida em D1; conversões passam por funções com nome, nunca implicitamente.
2. **Nenhum trabalho escondido no documento inteiro**: nada de `String` do documento, nada de iteração completa, em operações que o cm6 faz numa linha, intervalo ou pedaço. Se uma operação precisa tocar o documento inteiro, documente por quê.
3. **Erros**: o contrato de erro de cada pré-condição vem da especificação e das decisões; onde elas não dizem nada, pergunte. Nada de `unwrap()`/`expect()` em condições que uma entrada válida pode disparar; um panic documentado é listado em `# Panics`.
4. Prefira `src/module.rs` a `src/module/mod.rs`. Comentários explicam o porquê (correspondência com o cm6, casos de Unicode e de borda), nunca narram o código.
5. **Zero warnings** em `cargo build`, `cargo test` e `cargo clippy` no workspace, e `cargo fmt --all -- --check` limpo com o `rustfmt.toml` da raiz (rode `cargo fmt --all` antes das suas verificações). Rode-os depois de toda mudança e relate falhas com a saída.
6. **Dependências**: nenhuma dependência copyleft, direta ou transitiva. Uma nova dependência direta sem licença MIT ou Apache-2.0 precisa da aprovação do mantenedor. O manifesto de um crate declara a licença decidida em D9 ([`.claude/rules/decisions.md`](decisions-ptbr.md)): `MIT`, a menos que o crate porte ou incorpore código Apache-2.0.
7. **Porte o comportamento, não a pilha do cm6** ([`docs/foundation/ferrum-foundation.md`](../../docs/foundation/ferrum-foundation-ptbr.md#2-três-tipos-de-fidelidade-ao-cm6) §2). Um mecanismo de que o cm6 precisa só por causa do JavaScript ou do navegador pode ser trocado por outro que sirva melhor a um objetivo do Ferrum; os testes portados mostram que o comportamento não mudou. Uma troca que muda comportamento observável ou API pública precisa de uma decisão aprovada. Um jeito de fazer melhor do que o cm6 que você vê durante o porte é um fato a relatar como pergunta (`CLAUDE.md` "Levantando uma pergunta"): o cm6 é o piso, não o teto, e se e quando o Ferrum vai acima dele é decidido caso a caso (D16).
8. **Decisões não são suas.** Uma decisão (D1–D10 de [`docs/foundation/ferrum-foundation.md`](../../docs/foundation/ferrum-foundation-ptbr.md#6-decisões-fundamentais-antes-de-qualquer-implementação) §6, um desvio, uma exceção, um projeto ou contrato de erro que a especificação, o projeto do crate e [`.claude/rules/decisions.md`](decisions-ptbr.md) e [`.claude/rules/rust-naming-decisions.md`](rust-naming-decisions-ptbr.md) deixam em aberto) é tomada pelo agente `consultant` ou pelo mantenedor ([`docs/workflow/README.md`](../../docs/workflow/README-ptbr.md#3-decisões) §3). Onde uma regra aqui diz *pergunte*, levante a pergunta como mostra [`CLAUDE.md`](../../CLAUDE-ptbr.md#levantando-uma-pergunta-raising-a-question) "Levantando uma pergunta (Raising a question)", e continue com o que não depende dela. Uma escolha privada que não muda nada observável (um helper, um layout interno de dados) é sua, demonstrada pelos testes.
