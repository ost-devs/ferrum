> Tradução para leitura de `crates/ferrum-state/README.md` (commit `cdce3f8`). O original em inglês é o que vale.

# ferrum-state

O estado do editor do Ferrum: um port de `@codemirror/state` 6.7.6 para Rust. Ele guarda o que um editor sabe à parte da sua view: o documento (`Text`, uma árvore de linhas), a seleção (`EditorSelection`, `SelectionRange`), as mudanças e como as posições são mapeadas por elas (`ChangeSet`, `ChangeDesc`, `MapMode`), as transações com seus efeitos e anotações (`Transaction`, `StateEffect`, `Annotation`), o sistema de extensões que configura um estado (`Facet`, `StateField`, `Compartment`, `Prec`), os range sets para decorações e marcadores (`RangeSet`, `RangeSetBuilder`), e os auxiliares para caracteres e colunas (`find_cluster_break`, `count_column`, `find_column`, `CharCategory`).

## Situação (Status)

**Conformidade: CONFORMANT** ao cm6, aceita em 2026-12-09 ([`docs/parity/ferrum-state/conformance.md`](../../../../docs/parity/ferrum-state/conformance.md)). Todo portão de [`docs/workflow/conformance.md`](../../docs/workflow/conformance-ptbr.md) passa: 261 itens do cm6 com sua contraparte em Rust, 968 comportamentos, cada um nomeado por uma verificação que roda, 172 de 172 casos de teste do cm6 portados, 5.120 fixtures gravadas do cm6 reproduzidas sem nenhuma divergência, 25.830 casos novos do oráculo diferencial sem nenhuma divergência, crescimento em relação ao cm6 medido em 237 itens. Dos 220 itens amostrados e lidos, 166 se comportam como o cm6 e 54 diferem só onde uma decisão registrada o permite ([`docs/parity/ferrum-state/raw/decisions.jsonl`](../../../../docs/parity/ferrum-state/raw/decisions.jsonl)), cada um marcado com `/// cm6 deviation:` no código. Três itens do cm6 não são portados, nenhum com efeito em tempo de execução ([`conformance.md`](../../../../docs/parity/ferrum-state/conformance.md) "Items not ported"). Nenhuma melhoria sobre o cm6 foi feita ainda: elas vêm a seguir, no delta de melhorias do crate ([`docs/parity/ferrum-state/plan.md`](../../../../docs/parity/ferrum-state/plan.md)).

## Como ele difere do cm6 (How it differs from cm6)

- **Posições** são offsets em bytes UTF-8 em que toda quebra de linha conta um, onde o cm6 conta unidades UTF-16 (D1, [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md)).
- **Erros**: onde o cm6 lança uma exceção numa pré-condição, a chamada entra em pânico com a mensagem do cm6, declarada sob `# Panics`; os leitores de JSON (`from_json`) retornam `Result` (D13).
- **Valores**: todo valor público é imutável, barato de clonar e `Send + Sync` (D6); onde um resultado do cm6 depende da identidade JavaScript de algo que é um valor em Rust, a diferença é um desvio registrado (D11 (b)).
- **Nomes** seguem as convenções de Rust onde encontram uma (`len`, `is_empty`, `Display`, `PartialEq`, irmãos `try_`): [`.claude/rules/rust-naming-decisions.md`](../../claude/rules/rust-naming-decisions-ptbr.md).

## Onde ler mais (Where to read more)

- Cada item público, com sua contraparte no cm6: [`src/README.md`](src/README-ptbr.md).
- O design (tipos, contratos, variantes de erro): [`docs/parity/ferrum-state/design.md`](../../../../docs/parity/ferrum-state/design.md).
- A especificação e a evidência: [`docs/parity/ferrum-state/`](../../../../docs/parity/ferrum-state/).
