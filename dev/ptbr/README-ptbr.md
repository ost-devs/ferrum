> Tradução para leitura de `README.md` (commit `0a2827b`). O original em inglês é o que vale.

# Ferrum

Um motor de editor de texto nativo e embutível em Rust, cujo núcleo reproduz a arquitetura e o comportamento observável do [CodeMirror 6](https://codemirror.net/), sem navegador.

**Situação.** O trabalho cobre só os quatro crates de fundação (`ferrum-state`, `ferrum-view`, `ferrum-language`, `ferrum-commands`), um de cada vez; nada mais começa antes que eles estejam completos e estáveis. Onde o trabalho está: [`docs/progress/`](../../docs/progress/).

| Crate | Porta | Estado | Evidência |
|---|---|---|---|
| `ferrum-state` | `@codemirror/state` 6.7.6 | implementado; veredito de conformidade `CONFORMANT`, aceito em 2026-12-09; seu delta de melhorias está em andamento | `docs/parity/ferrum-state/conformance.md` |
| `ferrum-view`, `ferrum-language`, `ferrum-commands` | `@codemirror/view`, `@codemirror/language`, `@codemirror/commands` | não iniciados | |

Esta tabela é atualizada a cada veredito aceito ou reafirmado ([`docs/workflow/conformance.md`](docs/workflow/conformance-ptbr.md) §4). Nenhum crate está publicado.

**Objetivos:** paridade de comportamento 1:1 com o CodeMirror 6, com os nomes do cm6 nas convenções de Rust; desempenho nativo; uma API pública estável por meio de um crate fachada. São objetivos, não resultados: cada um só é declarado alcançado junto com a evidência que o prova.

## Documentos

- [`docs/foundation/ferrum-foundation.md`](docs/foundation/ferrum-foundation-ptbr.md): propósito, objetivos, arquitetura, os crates de fundação, decisões em aberto.
- [`docs/foundation/maintainer-intent.md`](docs/foundation/maintainer-intent-ptbr.md) e [`docs/workflow/`](../../docs/workflow/): o que o mantenedor quer, e como o trabalho é conduzido, decidido, medido e aprimorado.
- [`docs/decisions/`](docs/decisions/README-ptbr.md): toda decisão com seu raciocínio.
- `docs/parity/<crate>/`: a especificação, o design, o plano e o relatório de conformidade de cada crate.
- `crates/<crate>/`: o código de cada crate, seu `README.md` e, a partir do primeiro veredito aceito, seu `CHANGELOG.md`.
- [`.claude/rules/`](../../.claude/rules/): regras que toda mudança segue.
- [`dev/maintainer/`](../maintainer/): para o mantenedor, em português do Brasil: como conduzir o trabalho, rascunhos, relatórios.
- [`dev/ptbr/`](./): traduções para leitores em português do Brasil; os originais em inglês vencem.

## Licença

Cada crate declara sua licença. Os crates são [MIT](../../LICENSE-MIT); um crate só é [Apache-2.0](../../LICENSE-APACHE) quando porta ou incorpora código Apache-2.0. O Ferrum porta o CodeMirror 6 (MIT); o aviso dele está em [THIRD-PARTY-NOTICES.md](../../THIRD-PARTY-NOTICES.md).
