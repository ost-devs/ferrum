> Tradução para leitura de `docs/workflow/implementation.md` (commit `88facf6`). O original em inglês é o que vale; as seções citadas (§3, §5…) seguem a numeração do original.

# Etapa de implementação

Implementa um crate a partir da sua especificação aprovada, de modo que todo item no escopo se comporte como no cm6, mostrado por verificações cujos valores esperados vêm do cm6 e que o autor do código não pode mudar. Conferida depois por [`docs/workflow/conformance.md`](conformance-ptbr.md). Papéis e decisões: [`docs/workflow/README.md`](README-ptbr.md). Regras de código, testes e anotações: [`.claude/rules/rust-crates.md`](../../claude/rules/rust-crates-ptbr.md); este roteiro não as repete.

Este roteiro traz só o que vale para todo crate (§1, §2, §4–§7). Como um crate é implementado não é escrito aqui de antemão: o consultor o deriva da especificação desse crate e o escreve como a seção "Implementation" de `docs/parity/<crate>/plan.md` (§3). O projeto em Rust que o código segue é `docs/parity/<crate>/design.md`.

---

## 1. Pré-condições

O código de um crate só começa quando as três valem:

1. Sua especificação foi aprovada pelo consultor ([`specification.md`](specification-ptbr.md#9-passos) §9 S5), seu projeto (`design.md`) está escrito, e o `plan.md` tem sua seção "Implementation" (§3).
2. Toda decisão em que o projeto do crate se apoia está em vigor. Uma decisão ainda num rascunho para o mantenedor não está; o rascunho nomeia os itens que esperam por ela, o orquestrador os lista em `docs/progress/<crate>.md`, e só eles esperam.
3. Os crates abaixo dele estão em conformidade nas capacidades de que ele precisa (`raw/xc.jsonl`). Um item que precisa de uma capacidade faltando é `BLOCKED` e listado; nunca é aproximado.

## 2. O que vale para todo crate

Cada linha está aqui porque a paridade não poderia ser mostrada sem ela. O plano de um crate pode mudar qualquer outra coisa.

1. **A especificação é a lista de trabalho.** Implemente os itens aprovados no escopo e nada mais. Um comportamento que a especificação deixou passar é acrescentado a `raw/behaviors.jsonl`, com seu `file:line` do cm6, uma fixture e a chave `added` ([`specification.md`](specification-ptbr.md#4-entregáveis-e-esquemas) §4), e é então coberto como todo outro comportamento (item 5).
2. **Nada diverge em silêncio, e nada é melhorado em silêncio.** Um item com nome do cm6 ou se comporta como o cm6 ou carrega um desvio aprovado ou uma melhoria adotada ([`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D16) com sua anotação. Um worker que vê uma forma de fazer melhor que o cm6 a relata como pergunta e implementa o que o cm6 faz; o consultor a registra em `raw/improvements.jsonl` e decide o momento dela ([`docs/workflow/README.md`](README-ptbr.md#1-forma) §1).
3. **Mesmo comportamento, meios de Rust.** Um mecanismo de que o cm6 precisa só por causa da sua pilha pode ser trocado quando isso serve a um objetivo do Ferrum. O projeto do crate lista essas oportunidades nativas. As verificações do item 5 mostram que o comportamento não mudou. Uma mudança de comportamento observável ou de API pública é uma pergunta para o consultor.
4. **Os valores esperados vêm do cm6, e o autor do código não pode tocá-los.** Todo valor esperado é a saída de uma fixture ou o literal de um teste do cm6, nunca um valor tirado do código em Rust. Onde uma melhoria adotada muda um, o valor é a saída do cm6 com o patch da melhoria aplicado (`fixtures/improved/<row id>.jsonl`, escrito pela ferramenta), ou os dados de teste do padrão que a linha nomeia. Quem escreve o código de uma unidade não escreve nem edita seus testes, suas fixtures nem a comparação do replayer: [`.claude/hooks/guard.py`](../../../../.claude/hooks/guard.py) impede o `implementer` de escrever em `crates/*/tests/` e em `docs/parity/*/fixtures/`. Os testes são escritos a partir da especificação e do cm6 por um contexto que não viu o código, são commitados antes do código que conferem, e é mostrado que falham contra o esqueleto: uma verificação que passa sem implementação não confere nada.
5. **Todo comportamento é nomeado por uma verificação que roda.** Uma destas: uma fixture reproduzida contra o crate (o `behaviors` da fixture o nomeia; o replayer relata por comportamento); um teste do cm6 portado; um teste escrito com uma linha `// covers: <id>`. Um comportamento sem nenhuma é relatado, nunca deixado. Uma linha `// covers:` nomeia ids de comportamento e, ao lado deles, ou sozinha para uma regra que o cm6 não tem, a decisão que o teste verifica: uma linha de `raw/decisions.jsonl` ou de `raw/improvements.jsonl`, ou o id de uma entrada de [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) que não tem linha (o limite de D17, a fronteira de D1); um id de decisão não nomeia comportamento. Um id de comportamento vai na linha só onde o teste afirma esse comportamento em toda a sua classe de entrada e em todo o resultado observável ([`docs/workflow/conformance.md`](conformance-ptbr.md) G2, leitura de verificação); um teste de um caso dele nomeia só a decisão que esse caso verifica, se houver uma, e o comportamento continua nomeado pelas verificações que o afirmam inteiro. Um comportamento cujas fixtures a decisão deixa todas fora do replay não tem verificação que o afirme inteiro além do teste escrito dessa decisão sobre as suas entradas: esse teste nomeia o comportamento, e afirma o resultado decidido em toda parte da classe de entrada do comportamento que os tipos do Ferrum podem guardar, e em toda parte do resultado que o Ferrum ainda observa. A comparação contra o cm6 com patch (`conformance.md` G4) verifica o patch da decisão; ela não roda com a suíte, então não nomeia comportamento (Q188). Um cartão que prescreve ids de `// covers:` segue a mesma regra (M50), e depois da entrega `impl_check tree` mostra um comportamento que um id removido deixa sem nome (M52).
6. **Uma pergunta só para o que depende dela.** Os workers relatam perguntas. O orquestrador as enfileira em `docs/parity/<crate>/questions.md` e continua com o resto.

## 3. O procedimento é do próprio crate

O consultor escreve a seção "Implementation" de `plan.md` no S5, depois de ler o que a especificação produziu, e não a partir de um modelo. Uma ordem de passos fixada antes de existir a especificação de um crate estava errada duas vezes para o `ferrum-state`: pedia um teste escrito à mão por comportamento, quando 627 das 799 linhas de teste só repetem uma fixture, e supunha que um único replayer poderia ler toda fixture, quando 3.015 das 4.950 gravam sua chamada como texto em JavaScript ([`docs/workflow/learnings.md`](learnings-ptbr.md) W39, W40). A seção define, cada ponto com seu motivo:

- **Unidades de trabalho e sua ordem**: o que é implementado junto e em que sequência. Uma unidade segue as dependências do crate e não precisa ser um arquivo-fonte do cm6.
- **Quem faz o quê, em que contexto**: que passos uma unidade tem, qual agente roda cada um, o que cada um lê e pode escrever, e quais passos compartilham um contexto. O item 4 da §2 o limita; nada mais o limita.
- **A arquitetura de testes**: quais comportamentos o replay de fixtures cobre e como o replayer lê as fixtures de cada pedaço; quais testes do cm6 são portados à mão; quais comportamentos precisam de um teste escrito (identidade, riscos, custo) e por que uma fixture não os pode mostrar; os fakes.
- **Esforço e orçamento de tokens por passo** ([`docs/workflow/README.md`](README-ptbr.md) §5 "Effort", "Stop-loss").
- **O piloto.** A primeira unidade é rodada como uma medição: tokens por passo, verificações que falharam e em que tentativa, perguntas levantadas, o que cada cartão não trazia ou trazia sem uso. O consultor a lê e ajusta a seção antes de as outras unidades começarem.
- **As verificações de entrega** da §7 que se aplicam, e as que o crate acrescentar.

O orquestrador escreve o cartão de cada worker a partir dessa seção ([`docs/workflow/README.md`](README-ptbr.md) §2) e registra cada execução no ledger ([`docs/workflow/README.md`](README-ptbr.md) §5). O que a seção de um crate mostra valer além dele é movido para cá pelo consultor depois da conformidade desse crate, para que o próximo crate parta daí.

## 4. Itens de contrato primeiro

Itens com disposição `CONTRACT` precisam de um trait antes do código: o contrato de layout (D4) em `ferrum-view`, a abstração de sintaxe (D3) em `ferrum-language`, a interface de comandos (D5) onde os comandos precisam da view.

1. O consultor projeta o trait e seu fake determinístico a partir de `raw/contracts.jsonl`, e os registra no projeto do crate.
2. Eles são escritos no esqueleto. O doc comment de cada método lista os pontos de chamada do cm6 que ele substitui (`file:line`).
3. Uma pergunta encontrada ao escrevê-los vai para o consultor ([`CLAUDE.md`](../../CLAUDE-ptbr.md) "Raising a question").
4. Testes `NEEDS LAYOUT` e `NEEDS GRAMMAR` rodam contra o fake ou contra a gramática decidida em D3.

## 5. Testes

- Nada de relógio real ou aleatoriedade sem uma semente registrada. Comportamento dependente de tempo (agrupamento do histórico, `Transaction.time`) usa tempos explícitos.
- Valores esperados que diferem do cm6 por uma causa decidida (a unidade de D1, os separadores de D2, a gramática de D3) são calculados a partir do texto guardado na fixture, nunca digitados à mão. A causa é escrita ao lado da asserção.
- Os helpers de teste espelham os do cm6, como `raw/tests.jsonl` os especifica, e têm testes próprios.
- O replayer de fixtures lê `docs/parity/<crate>/fixtures/*.jsonl`, roda cada entrada gravada, converte as posições entre UTF-16 e a unidade de D1 usando o texto guardado, compara a saída inteira exatamente, e relata seu resultado por fixture e por comportamento. O que ele não compara é só o que o `design.md` do crate diz não ter contrapartida no Ferrum (uma entrada que os tipos do Rust excluem, uma identidade ou interno do cm6, as chamadas que uma linha de `raw/decisions.jsonl` nomeia): fica de fora por chamada, não por fixture, onde o programa permitir; é escrito num arquivo que o consultor aprova e do qual o replayer então não pode se afastar; e é contado por comportamento, de modo que um comportamento que fique sem nenhuma fixture comparada apareça. Para uma fixture listada em `fixtures/improved/<row id>.jsonl` ele compara com a saída gravada ali, e relata essas fixtures à parte, por melhoria.

## 6. Documentação durante a etapa

Só as anotações de correspondência e os doc comments necessários para usar a API. `src/README.md` é gerado por `tools/src_readme.py` a partir dos doc comments (M72): o implementer o roda depois de qualquer mudança num doc comment, e ninguém edita o arquivo à mão. O README do crate ([`.claude/rules/writing.md`](../../claude/rules/writing-ptbr.md) "Goals and claims") é escrito depois do veredicto de conformidade: ele dá a situação da paridade como o relatório a declara, e uma tabela de tudo o que não foi portado, encontrável pelo nome do cm6.

## 7. Entrega

O crate vai para a conformidade quando todo item no escopo está implementado ou `BLOCKED`, e estas verificações passam:
- a varredura de anotações: todo item no escopo encontrado, todo item público anotado, toda linha de uma classe `deviation-*` de `raw/decisions.jsonl` citada por uma linha `/// cm6 deviation:` (Q143; o passo de código de cada unidade confere suas próprias linhas);
- todo caso do cm6 portado sob o nome do seu teste;
- todo id de comportamento nomeado por uma verificação que roda (§2 item 5), e todo id de `// covers:` existe;
- arquivos de teste e o replayer sem mudança desde o commit que precedeu o código da sua unidade, exceto mudanças que o consultor decidiu, listadas;
- replay das fixtures com 0 divergências;
- [`tools/check_refs.py`](../../../../tools/check_refs.py) limpo;
- `cargo build`, `cargo test` e `cargo clippy` com zero warnings, e `cargo fmt --all -- --check` limpo;
- todo teste com `#[ignore]` nomeia seu motivo e passa quando rodado (o `handoff` de [`tools/impl_check.py`](../../../../tools/impl_check.py) os roda, M52).

## 8. Não faça

- implementar itens fora da especificação aprovada;
- deixar o contexto que escreve o código de uma unidade escrever ou mudar seus testes, suas fixtures ou seus valores esperados;
- aproximar um item bloqueado ou descartado sob um nome do cm6;
- contornar uma decisão; relate por que ela não pode ser implementada;
- juntar vários itens numa única mudança impossível de revisar.
