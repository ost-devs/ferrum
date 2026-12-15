> Tradução para leitura de `crates/ferrum-state/README.md` (commit `88facf6`). O original em inglês é o que vale.

# ferrum-state

O estado do editor do Ferrum: um port de `@codemirror/state` 6.7.6 para Rust. Ele guarda o que um editor sabe à parte da sua view: o documento (`Text`, uma árvore de linhas), a seleção (`EditorSelection`, `SelectionRange`), as mudanças e como as posições são mapeadas por elas (`ChangeSet`, `ChangeDesc`, `MapMode`), as transações com seus efeitos e anotações (`Transaction`, `StateEffect`, `Annotation`), o sistema de extensões que configura um estado (`Facet`, `StateField`, `Compartment`, `Prec`), os range sets para decorações e marcadores (`RangeSet`, `RangeSetBuilder`), e os auxiliares para caracteres e colunas (`find_cluster_break`, `count_column`, `find_column`, `CharCategory`).

## Situação (Status)

**Conformidade: CONFORMANT** ao cm6, com dez melhorias adotadas, aceita em 2026-12-15 ([`docs/parity/ferrum-state/conformance.md`](../../../../docs/parity/ferrum-state/conformance.md), release 0.2.0, [`CHANGELOG.md`](CHANGELOG-ptbr.md)). Todo portão de [`docs/workflow/conformance.md`](../../docs/workflow/conformance-ptbr.md) passa: 261 itens do cm6 com sua contraparte em Rust, 968 comportamentos, cada um nomeado por uma verificação que roda, 172 de 172 casos de teste do cm6 portados, 5.168 fixtures gravadas do cm6 reproduzidas sem nenhuma divergência (uma fixture que uma melhoria muda em relação ao cm6 é comparada com o cm6 corrigido por essa melhoria), 25.830 casos novos do oráculo diferencial sem nenhuma divergência, crescimento em relação ao cm6 medido em 237 itens. Dos 220 itens amostrados e lidos, 159 se comportam como o cm6, 44 diferem só onde uma decisão registrada o permite ([`docs/parity/ferrum-state/raw/decisions.jsonl`](../../../../docs/parity/ferrum-state/raw/decisions.jsonl)), 10 só onde uma melhoria adotada o diz ([`docs/parity/ferrum-state/raw/improvements.jsonl`](../../../../docs/parity/ferrum-state/raw/improvements.jsonl)) e 7 ambos; cada diferença é marcada com `/// cm6 deviation:` no código. Três itens do cm6 não são portados, nenhum com efeito em tempo de execução ([`conformance.md`](../../../../docs/parity/ferrum-state/conformance.md) "Items not ported").

## Como ele difere do cm6 (How it differs from cm6)

- **Posições** são offsets em bytes UTF-8 em que toda quebra de linha conta um, onde o cm6 conta unidades UTF-16 (D1, [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md)).
- **Erros**: onde o cm6 lança uma exceção numa pré-condição, a chamada entra em pânico com a mensagem do cm6, declarada sob `# Panics`; os leitores de JSON (`from_json`) retornam `Result` (D13).
- **Valores**: todo valor público é imutável, barato de clonar e `Send + Sync` (D6); onde um resultado do cm6 depende da identidade JavaScript de algo que é um valor em Rust, a diferença é um desvio registrado (D11 (b)).
- **Melhorias**: onde o Ferrum faz melhor que o cm6 de propósito (grafemas pelo UAX #29, `wordChars` por caractere, um `compare` preciso, erros na chamada que os causa, e o resto de `conformance.md` "Adopted improvements"), ele segue uma linha adotada de `raw/improvements.jsonl` e é verificado contra o cm6 corrigido para fazer o mesmo.
- **Nomes** seguem as convenções de Rust onde encontram uma (`len`, `is_empty`, `Display`, `PartialEq`, irmãos `try_`): [`.claude/rules/rust-naming-decisions.md`](../../claude/rules/rust-naming-decisions-ptbr.md).

## Onde ler mais (Where to read more)

- Cada item público, com sua contraparte no cm6: [`src/README.md`](src/README-ptbr.md).
- O design (tipos, contratos, variantes de erro): [`docs/parity/ferrum-state/design.md`](../../../../docs/parity/ferrum-state/design.md).
- A especificação e a evidência: [`docs/parity/ferrum-state/`](../../../../docs/parity/ferrum-state/).
