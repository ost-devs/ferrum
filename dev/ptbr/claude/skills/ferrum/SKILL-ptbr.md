> Tradução para leitura de `.claude/skills/ferrum/SKILL.md` (commit `28c3675`). O original em inglês é o que vale. A skill `ferrum` se descreve como o mapa de trabalho do Ferrum, para usar antes de responder como o Ferrum funciona, de julgar uma mudança ou plano para ele, ou de decidir o que portar do cm6; o original não declara ferramentas restritas.

# Ferrum: mapa de trabalho

Fatos que custaram tempo de leitura para reconstruir. Os detalhes ficam nos arquivos linkados; leia-os antes de citar especificidades. Situação e escopo atuais: [`docs/foundation/ferrum-foundation.md`](../../../docs/foundation/ferrum-foundation-ptbr.md) §5.

## Propósito
Um motor de editor Rust headless e embarcável, cujo núcleo tem a arquitetura e o comportamento observável do cm6, com superfícies nativas (GPUI primeiro) cuidando do desenho, da modelagem de texto e da entrada. Objetivos: paridade comportamental 1:1, desempenho nativo, uma API estável por meio de um crate fachada ([`docs/foundation/ferrum-foundation.md`](../../../docs/foundation/ferrum-foundation-ptbr.md) §1 "Objetivos (Goals)"). Primeiro consumidor em mente: um editor nativo de Markdown/PKM.

## Como as peças se encaixam
1. **O cm6 é a especificação.** Fontes e testes em `mirrors/cm6/<pacote>/` (fixados em [`mirrors/mirrors.json`](../../../../../mirrors/mirrors.json); dependências em `mirrors/lezer/`, `mirrors/marijn/`). Para perguntas sobre o que o cm6 faz, delegue ao agente `cm6-researcher` em vez de ler as fontes aqui; para Rust, crates e fatos de plataforma, ao `rust-researcher`.
2. **Quatro crates de fundação, em camadas como o cm6:** `ferrum-state` ⇔ `@codemirror/state` ← `ferrum-view` ⇔ `@codemirror/view` independente de plataforma ← `ferrum-language` ⇔ `@codemirror/language` ← `ferrum-commands` ⇔ `@codemirror/commands`. Propriedade por crate: `ferrum-foundation.md` §4.2.
3. **Três tipos de fidelidade** decidem em que um item do cm6 se transforma: paridade comportamental (lógica pura, portada exatamente), paridade de contrato (a lógica fica aqui, a geometria ou a sintaxe são pedidas por um trait Rust, testado com um fake), não portado (só DOM/CSS/navegador). `ferrum-foundation.md` §2.
4. **O layout de texto mora nas superfícies**, nunca na fundação: `ferrum-view` declara um trait, as superfícies o implementam, os testes usam um fake determinístico. `ferrum-foundation.md` §4.3.
5. **A fachada `ferrum`** reexporta a fundação para uma API de aplicação estável; só é construída depois dos quatro crates.

## Decisões que parecem erradas mas não são
| Decisão | Motivo | Onde |
|---|---|---|
| Só os quatro crates de fundação; mesmo trabalho "rápido" de GPUI ou de fachada é recusado | O escopo do mantenedor: nada fora dos quatro começa antes que eles estejam completos e estáveis | `ferrum-foundation.md` §5 |
| "Paridade 1:1" e "120 FPS" são escritos como objetivos, não evitados | Documentos anteriores trataram os próprios objetivos como afirmações falsas; só dizer que um objetivo foi *alcançado* exige evidência | [`.claude/rules/writing.md`](../../rules/writing-ptbr.md); `ferrum-foundation.md` §1 "Objetivos (Goals)" |
| O código DOM do cm6 não é traduzido | Cada item é classificado antes (comportamental / contrato / superfície / não portado); um mecanismo de DOM vira uma pergunta de trait ou um trabalho de superfície, nunca um port. Comportamento relevante para o nativo implementado com o DOM também não é descartado | `ferrum-foundation.md` §2, tabela de §4.2; [`.claude/rules/rust-crates.md`](../../rules/rust-crates-ptbr.md) |
| O Ferrum pode usar o que a pilha do cm6 não pode (outras threads, nenhum coletor de lixo) | Muitos mecanismos do cm6 contornam uma única thread de JavaScript e o navegador; a paridade é de comportamento, não de mecanismo. Uma capacidade usada só porque Rust a tem não é um motivo | `ferrum-foundation.md` §2 |
| Nenhum item público além do cm6 e da especificação | Um item público inventado é uma promessa que o cm6 não faz e um custo para a API estável; todo item público corresponde a uma exportação do cm6 ou a um item `ferrum-only` decidido | [`.claude/rules/rust-crates.md`](../../rules/rust-crates-ptbr.md) |
| Nomes do cm6 mantidos nas convenções de Rust; o idioma de Rust vence em conflito | Um desenvolvedor de cm6 reconhece a API sem abrir mão de traits e convenções da std (`len`, `Display`) | [`.claude/rules/rust-crates.md`](../../rules/rust-crates-ptbr.md) **Names**; [`.claude/rules/rust-naming-decisions.md`](../../rules/rust-naming-decisions-ptbr.md) |
| A ordem de dependência é state → view → language → commands (commands é o topo, não a base) | Muitos comandos do cm6 recebem um `EditorView`; os keymaps moram em view; indentação e sintaxe vêm de language | `ferrum-foundation.md` §3 |
| A paridade é declarada contra uma release publicada do cm6, não contra `main` | As aplicações rodam releases; `main` pode trazer API não lançada | [`docs/workflow/README.md`](../../../docs/workflow/README-ptbr.md) §1 "A referência do cm6 (The cm6 reference)" |
| Dependências dos mirrors fixadas na versão mais nova que o npm resolve, não no mínimo da faixa | O oráculo roda o que o npm instala; outra versão produz divergências falsas | [`.claude/rules/mirrors.md`](../../rules/mirrors-ptbr.md) "Fixação das dependências (Dependency pins)" |
| Ao mantenedor não se fazem perguntas técnicas; o agente `consultant` as decide | A intenção dele: não julgar escolhas além do que sabe, não parar o trabalho esperando por ele, e encontrar toda decisão registrada como do consultant. Os agentes que produzem o trabalho trazem fatos e perguntas; o consultant deriva as decisões | [`docs/foundation/maintainer-intent.md`](../../../docs/foundation/maintainer-intent-ptbr.md); [`docs/workflow/README.md`](../../../docs/workflow/README-ptbr.md) §3 |
| A paridade é mostrada por execuções, não por descrições | Os valores vêm de rodar o cm6 e são reproduzidos no Ferrum; na primeira especificação nenhum valor registrado estava errado e todo defeito estava no texto escrito ao lado das execuções | [`docs/workflow/README.md`](../../../docs/workflow/README-ptbr.md) §1 |
| Cada crate tem seu próprio plano para cada etapa; os briefs são curtos | Um procedimento fixado antes de existirem os fatos de um crate estava errado duas vezes para o primeiro crate; o consultant deriva o plano do crate e do ledger | [`docs/workflow/README.md`](../../../docs/workflow/README-ptbr.md) §1, §7; `docs/parity/<crate>/plan.md` |

## Lacunas conhecidas em aberto
- As decisões fundamentais D3 (backend de sintaxe), D4 (contrato de layout), D7 (modelo de estilo), D8 (entrada, IME, acessibilidade) e o resto de D5 estão em aberto; D1, D2, D6, D9, D10 e o `StateCommand` de D5 estão decididos, com D11 em diante em [`.claude/rules/decisions.md`](../../rules/decisions-ptbr.md). O consultant toma cada uma quando sua evidência existe e antes do trabalho que a exige. `ferrum-foundation.md` §6.
- Quais crates existem e seus veredictos de conformidade: o [`README.md`](../../../README-ptbr.md) do repositório; onde o trabalho está: `docs/progress/`. O trabalho corre crate por crate por `/ferrum-run`.

## Onde cada tópico mora
| Tópico | Arquivo |
|---|---|
| Propósito, objetivos, arquitetura, propriedade dos crates, decisões D1–D10, crates posteriores | [`docs/foundation/ferrum-foundation.md`](../../../docs/foundation/ferrum-foundation-ptbr.md) |
| Regras para código de crate, testes, anotações, dependências | [`.claude/rules/rust-crates.md`](../../rules/rust-crates-ptbr.md) (carrega em `crates/**`) |
| Regras para documentos, afirmações versus objetivos, referências | [`.claude/rules/writing.md`](../../rules/writing-ptbr.md) |
| Como nomes do cm6 viram nomes Rust, onde a conversão mecânica não resolve | [`.claude/rules/rust-naming-decisions.md`](../../rules/rust-naming-decisions-ptbr.md) |
| Mirrors (o cm6 como especificação, citações) | [`.claude/rules/mirrors.md`](../../rules/mirrors-ptbr.md); edições negadas em [`.claude/settings.json`](../../settings-ptbr.md) |
| Licenciamento (por crate, fora do código) | `ferrum-foundation.md` §6 D9 |
| Dependências dos pacotes do cm6 e tamanho | `ferrum-foundation.md` §3 |
| Fixações dos mirrors e como atualizar | [`mirrors/mirrors.json`](../../../../../mirrors/mirrors.json); [`.claude/rules/mirrors.md`](../../rules/mirrors-ptbr.md) "Fixação das dependências (Dependency pins)"; skill `mirrors` (`/mirrors` busca todas as cópias depois de um clone) |
| A intenção do mantenedor (obrigatória) | [`docs/foundation/maintainer-intent.md`](../../../docs/foundation/maintainer-intent-ptbr.md) |
| Como o trabalho corre: etapas, papéis, decisões, rascunhos, o ledger, como o método se aprimora | [`docs/workflow/README.md`](../../../docs/workflow/README-ptbr.md); briefs de etapa [`docs/workflow/specification.md`](../../../docs/workflow/specification-ptbr.md), [`implementation.md`](../../../docs/workflow/implementation-ptbr.md), [`conformance.md`](../../../docs/workflow/conformance-ptbr.md); perguntas abertas sobre o método [`docs/workflow/questions.md`](../../../docs/workflow/questions-ptbr.md) |
| Agentes: quem decide, pesquisa, audita, testa, implementa, confere | `.claude/agents/` (`consultant`, `cm6-researcher`, `rust-researcher`, `spec-auditor`, `test-writer`, `implementer`, `verifier`, `rechecker`, `coherence-reviewer`, `translator`); limites de escrita e de spawn nos argumentos de hook de cada definição, aplicados por [`.claude/hooks/guard.py`](../../../../../.claude/hooks/guard.py) |
| Decisões tomadas | o registro com seu raciocínio: [`docs/decisions/`](../../../docs/decisions/README-ptbr.md); o texto obrigatório: [`.claude/rules/decisions.md`](../../rules/decisions-ptbr.md) (transversais), [`.claude/rules/rust-naming-decisions.md`](../../rules/rust-naming-decisions-ptbr.md) (nomes), o `design.md` e o `plan.md` do crate, ou a linha de especificação do item |
| Especificação, design, plano, perguntas e conformidade de um crate | `docs/parity/<crate>/` |
| As ferramentas de cada etapa: harness do cm6, inventário, verificações de especificação, implementação e conformidade, o ledger, verificador de referências | [`tools/README.md`](../../../tools/README-ptbr.md) |
| Trabalho em andamento: onde está; o que custou e deixou escapar | `docs/progress/<crate>.md`; `docs/progress/ledger.jsonl` (`python3 tools/ledger.py report`) |
| Para o mantenedor (em português): como conduzir, rascunhos, relatórios | `dev/maintainer/` |
| Aviso de copyright do cm6 | [`THIRD-PARTY-NOTICES.md`](../../../../../THIRD-PARTY-NOTICES.md) |
| Fatos verificados do cm6 | [`.claude/agent-memory/cm6-researcher/MEMORY.md`](../../agent-memory/cm6-researcher/MEMORY-ptbr.md) |
| Fatos verificados de Rust | [`.claude/agent-memory/rust-researcher/MEMORY.md`](../../agent-memory/rust-researcher/MEMORY-ptbr.md) |

## Perguntas sobre o cm6
1. Consulte [`docs/foundation/ferrum-foundation.md`](../../../docs/foundation/ferrum-foundation-ptbr.md) para a resposta arquitetural.
2. Qualquer coisa sobre o que o código ou os testes do cm6 realmente fazem (comportamento, casos limite, exportações, valores de teste, por que um mecanismo existe): delegue ao `cm6-researcher`; ele responde com `file:line` e registra o fato.
