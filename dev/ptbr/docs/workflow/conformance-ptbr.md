> Tradução para leitura de `docs/workflow/conformance.md` (commit `28c3675`). O original em inglês é o que vale.

# Etapa de conformidade

Responde a uma pergunta sobre um crate implementado: **ele faz o que o cm6 faz, como sua especificação aprovada o registra, e nada além disso a não ser as melhorias decididas para ele?** Se não, lista exatamente onde não, com reproduções. Seus portões, verifiers e reconferências relatam achados e nunca os corrigem. Os achados são corrigidos numa rodada que o plano do crate executa dentro desta etapa, pelos papéis da implementação (um `test-writer` para uma verificação, um `implementer` para código, um `spec-auditor` para uma fixture), cada um a partir de um cartão que nomeia o achado; então todo portão que as mudanças da rodada alcançam roda de novo, e o veredicto é dado sobre o código depois da última rodada (M33; passo 5 do `ferrum-state`). Papéis e decisões: [`docs/workflow/README.md`](README-ptbr.md).

Este roteiro traz o que vale para todo crate. Como um crate é conferido (quais portões rodam como ferramentas, as sementes, as unidades lidas por um `verifier`, a rodada de achados, esforço e orçamento) é a seção "Conformance" de `docs/parity/<crate>/plan.md`, escrita pelo consultor quando a implementação é entregue.

---

## 0. O que um veredicto significa

Um crate é `CONFORMANT` quando todo portão da §2 passa. Não há limiar percentual: uma diferença que nenhuma decisão explica o torna `NOT CONFORMANT`. Uma diferença explicada é uma que uma decisão permite ([`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md), ou a linha do item na especificação) e que o código anota ([`.claude/rules/rust-crates.md`](../../claude/rules/rust-crates-ptbr.md) "Annotations"). Uma diferença que é uma melhoria adotada (`raw/improvements.jsonl`, [`docs/workflow/README.md`](README-ptbr.md#1-forma) §1) só é explicada onde a referência dela dá o valor que o Ferrum dá.

**Veredictos de item:**

| Veredicto | Significado |
|---|---|
| `CONFORMANT` | Todo comportamento vale e é provado por um teste que passa; toda fixture é reproduzida exatamente |
| `DECIDED DEVIATION` | Difere só como uma decisão permite (citada); todo o resto está em conformidade |
| `IMPROVED` | Difere do cm6 só como uma melhoria adotada diz (sua linha citada), é igual à referência da melhoria ali e é igual ao cm6 em todo o resto. Um item que difere tanto como uma decisão permite quanto como uma melhoria adotada diz é `DECIDED DEVIATION + IMPROVED`, com suas linhas de cada tipo citadas (`conf_check items`) |
| `NONCONFORMANT` | Um comportamento falha ou não tem teste, ou uma fixture diverge; ids de comportamento e reproduções listados |
| `BLOCKED: <capacidade>` | Precisa de uma capacidade de outro crate que ainda falta |
| `UNVERIFIED` | Não pôde ser conferido (por quê); conta como não passando |

**Veredictos de teste** (um caso do cm6 contra seu teste do Ferrum):
- `EQUIVALENT`: passa;
- `CHANGED`: difere do caso do cm6 em um literal (uma entrada do cenário, um argumento ou um valor esperado), cada diferença com uma causa decidida ao lado, como o G3 confere; passa. Um argumento que o cm6 omite e que a chamada em Rust escreve com o padrão do cm6 (D14) não é diferença: o cenário é o do cm6, e o comentário `// literal` que dá ao valor escrito a sua causa para a verificação de literais do G3 deixa o teste `EQUIVALENT`;
- `WEAKER`, `DIFFERENT`, `MISSING`: falham;
- `REMOVED`: o teste foi removido por uma linha de melhoria adotada (D16). Sua linha fica no seu número, com este veredicto, e sua evidência nomeia essa linha e os testes que sustentam agora o comportamento da linha. `conf_check tests` confere que o teste sumiu e que ambos estão nomeados. Seu número fica porque registros, comentários de código e scripts citam linhas de veredicto como `conformance-<unit>.jsonl:<n>`: nenhuma linha desses arquivos é apagada, inserida ou movida (`conf_check tests`, Q227).

**Um panic removido.** Uma linha `panic` cujo panic uma linha de melhoria adotada removeu junto com seu ponto recebe o veredicto `REMOVED` e fica no seu número. Ela guarda seu id e o `at` em que esse id nomeia o ponto, e sua evidência nomeia a linha, seu commit de código e onde a condição que o panic guardava é sustentada agora. `round-check` e `line` só a aceitam quando sua evidência nomeia uma linha `adopted`; `round` não lhe dá nenhuma linha. O veredicto redeclarado a lista sob a sua linha (Q231 do `ferrum-state`).

**Os itens de um achado.** O veredicto de um item é derivado das linhas (`conf_check items`), então uma linha `FINDING` nomeia os itens a que diz respeito: pelo seu comportamento, pelo `covers` do seu teste, ou pela linha `cm6:` da função que a contém ou das funções públicas cujas chamadas a alcançam. Um achado em código que nenhuma chamada pública alcança, o suporte a testes que um crate expõe sob D15 (`src/__test.rs`), leva como `items` os itens cujas verificações chamam essa função e, onde nenhuma verificação a chama, o item cujo interno ela expõe. Seu item é `NONCONFORMANT` enquanto o achado está aberto: o comportamento pode muito bem valer, mas sua prova tem um buraco que um leitor não vê (Q228 do `ferrum-state`).

**A que se referem as citações de uma linha.** As citações `file:line` de uma linha ao código e aos testes do Ferrum se referem à árvore do seu `at` ou, para uma linha sem ele, do commit que seu id nomeia (`replayer:round:<commit>`). Um commit posterior que remove o que uma linha anterior cita não torna essa linha errada; a linha do próprio commit posterior lê a remoção, e um veredicto redeclarado sobre um código posterior se apoia na última linha de cada assunto (Q229 do `ferrum-state`).

**Todo veredicto lista os itens do cm6 que não foram portados** (`DROP`, ou excluídos por uma decisão), com a decisão que cobre cada um, **e toda linha do registro de melhorias** com seu status e, para uma adotada, o número de fixtures e testes que ela muda: "em conformidade com `@codemirror/<pacote>@<versão>`; N itens não portados, listados; M melhorias adotadas, K agendadas ou em avaliação, listadas".

## 1. Entradas e saídas

**Entradas:**
- a especificação aprovada em `docs/parity/<crate>/`;
- as decisões em vigor;
- o crate num commit registrado.

**Registrar:**
- `cargo --version` e a versão do Node;
- a versão do cm6 (`@codemirror/<pacote>@<versão>`) e o commit do mirror dela, que precisam ser iguais àqueles em que a especificação foi aprovada (`/mirrors check`); o veredicto declara paridade só com essa versão ([`docs/workflow/README.md`](README-ptbr.md#1-forma) §1 "The cm6 reference").
- todo comando que roda de novo um portão no commit do veredicto, cada um lendo só entradas commitadas ou o que um comando anterior da lista escreve (um config editado à mão sob `.scratch/` é commitado ao lado da sua saída): uma mudança de toolchain ([`docs/workflow/README.md`](README-ptbr.md#5-conduzindo-o-trabalho) §5 "Versions") e um crate reaberto os rodam como escritos.

**Saídas:**
- `docs/parity/<crate>/conformance.md`, o relatório da §4, escrito a partir das linhas dos verifiers (`raw/conformance-<unit>.jsonl`, uma linha JSON por veredicto, o apêndice abaixo), das saídas dos portões e de `conf_check items`;
- `docs/parity/<crate>/conformance/`, a saída de cada portão, com sua linha no `README.md`: o comando que a escreve e o commit em que rodou.

## 2. Portões

Os portões mecânicos rodam primeiro, para o crate inteiro, pelo orquestrador, cada um como uma ferramenta. As verificações por leitura vão para workers `verifier` por unidade (cartão: Apêndice A), que não escreveram os testes nem o código que leem.

**G1. Superfície pública.**
- Todo item no escopo tem exatamente um correspondente anotado `/// cm6: <nome>` ou `/// cm6 contract: <nome>`, público no JSON do rustdoc ([`tools/ferrum_pub.py`](../../../../tools/ferrum_pub.py)).
- Todo item público leva exatamente uma linha de correspondência.
- Toda linha `ferrum-only` e todo qualificador `placement` e `name` citam um id de decisão que existe.
- Todo item público cujo nome em Rust não é a conversão mecânica do nome da sua correspondência ([`.claude/rules/rust-crates.md`](../../claude/rules/rust-crates-ptbr.md) Architecture 4) leva um qualificador `name`.
- Nenhum mecanismo `@internal` do cm6 é público a menos que decidido.
- Um item não portado não tem substituto com o nome dele do cm6.

**G2. Comportamentos.**
- Todo id de comportamento é nomeado por uma verificação que passa ([`docs/workflow/implementation.md`](implementation-ptbr.md) §2 item 5): uma fixture reproduzida cujo `behaviors` o lista, um teste do cm6 portado, ou um teste em `crates/<crate>/tests/` com `// covers:`.
- Verificação por leitura, para os testes escritos: o teste realmente afirma o comportamento, na classe de entrada certa e sobre o resultado observável inteiro que o comportamento declara; senão o teste é `WEAKER`. Para o replayer, uma vez: ele roda a entrada gravada e compara a saída gravada inteira, sem pular nenhum campo.
- Arquivos de teste e o replayer sem mudança desde o commit que precedeu o código da sua unidade, exceto mudanças listadas (`git log`). Uma mudança listada no replayer, feita depois da leitura do replayer, é lida do mesmo modo antes do veredicto. A leitura cobre toda comparação que a mudança deixa de fazer e toda conversão que ela acrescenta ou muda. O que ela deixa de comparar vem do `left_out` de um replay antes da mudança e de um depois dela, sobre as mesmas fixtures (`python3 tools/impl_check.py <crate> left-out-diff`). A rodada de controle exaustiva mostra apenas que um caminho ainda contado como comparado é comparado, nunca que um caminho deixado de fora não tem contrapartida (`ferrum-state` Q183).
- **Cobertura do código do Ferrum pelas verificações:** toda linha e todo ramo do crate que nenhum replay de fixture e nenhum teste alcança é listado. Cada um é código pelo qual nenhuma evidência fala: ganha uma verificação, um motivo, ou é removido. Os testes `#[ignore]` são verificações que a entrega roda (`ferrum-state` M52), então a cobertura também os roda, reunidos no mesmo relatório, um de cada vez (M54; tentado primeiro no passo 5 (g′) item 4 do `ferrum-state`). O build de cobertura é um build de debug, com verificações de overflow: um teste que falha ali e passa em release é uma verificação que falha como qualquer outra, um achado do código do veredicto (D17, `ferrum-state` Q191).
- **Mutação** (`cargo-mutants`) sobre o crate inteiro, o módulo de suporte a testes de D15 incluído; um plano a restringe só para uma passada posterior sobre o que mudou, nunca para a passada em que o veredicto se apoia (M93). Um mutante sobrevivente que um comportamento proíbe é uma verificação faltando ou fraca. Um mutante que estoura o tempo e cujo log, em qualquer execução, mostra um teste que sem mutação termina em menos de um segundo ainda rodando depois de um minuto é pego por travamento, contado à parte (M26), a partir da primeira execução que o mostra: ele não roda de novo (M86). Qualquer outro roda de novo com um limite de cerca de trinta vezes a execução dos testes sem mutação, depois mais uma vez com dez vezes esse limite, e conta pelo resultado dele ali ou como travamento. A lista de cada nova execução é a saída de `conf_check mutants-missed … --timeouts <path>`, nunca o `timeout.txt` do cargo mutants.

**G3. Testes do cm6 portados.**
- Todo caso `LOGIC-ONLY`, `NEEDS LAYOUT` e `NEEDS GRAMMAR` tem seu teste `test_cm6_<file>_<nn>_<slug>`.
- As entradas literais e os valores esperados são extraídos dos dois lados e comparados. Toda diferença tem uma causa decidida escrita ao lado da asserção; o verificador recalcula os valores traduzidos a partir do texto da fixture.
- Verificação por leitura: mesmo cenário, mesmas asserções.
- Nenhum `#[ignore]` além dos que o plano do crate pede, cada um com seu motivo no atributo, rodados pela entrega e pela cobertura (M52, G2). `#[should_panic]` só onde o cm6 lança uma exceção e o contrato de erro decidido é um panic.
- A semântica que cada caso `DOM-ONLY` fixa é coberta por algum outro teste.

**G4. Fixtures de referência.** Toda fixture é reproduzida contra o crate, com as posições convertidas para a unidade de D1 e os separadores conforme D2. Uma fixture listada em `fixtures/improved/<row id>.jsonl` é comparada com a saída gravada ali. Uma fixture listada por uma linha de desvio de `raw/decisions.jsonl` que não declara condição para o replayer é `none` no replay, dê o crate o que der; onde a linha tem um patch do cm6 (`oracle/patches/<row id>.patch`), que escreve o resultado observável do crate, suas fixtures listadas também são reproduzidas contra a saída do cm6 com patch, regenerada a partir do patch a cada execução (`tools/oracle_patch.py <crate> against`), e precisam comparar como `equal` ou `part`. Exigido: 0 divergências; o relatório conta as fixtures iguais ao cm6 e, por melhoria, as que diferem dele. Antes do replay, a ferramenta regenera cada arquivo de `fixtures/improved/` a partir do patch, byte a byte, e confirma que toda fixture mudada nomeia um comportamento da sua linha.

**G5. Oráculo diferencial.**
- Todo gerador em `oracle/cm6/` roda de novo com sementes que a implementação nunca viu; o cm6 produz as saídas e o replayer do crate roda as mesmas entradas gravadas. Pelo menos 5.000 casos por grupo de itens. Exigido: 0 divergências depois da conversão de unidade decidida.
- **Cobertura:** contar, por entrada da lista de formas ([`specification.md`](specification-ptbr.md#5-comportamentos-e-evidência) §5), quantos casos a tiveram. Um gerador que nunca produziu uma entrada não passa.
- **Melhorias:** com melhorias adotadas, o cm6 roda cada caso duas vezes, como publicado e com os patches. O Ferrum precisa ser igual ao cm6 publicado onde as duas execuções concordam e ao cm6 com patch onde divergem; os casos que diferem são contados por melhoria, e uma melhoria cuja diferença nenhum gerador produziu não passa (o veredicto redeclarado do `ferrum-state` passou sete dessas linhas pelas suas fixtures e testes; o que essa cláusula exige delas é [`docs/parity/ferrum-state/questions.md`](../../../../docs/parity/ferrum-state/questions.md) Q234, aberta, e até ser decidida um veredicto lista cada uma dessas linhas ao lado do G5). Os dados de teste de um padrão que uma linha nomeia rodam contra o cm6 com patch e contra o Ferrum.
- **Sensibilidade:** numa cópia de rascunho, introduzir um desvio deliberado por grupo de itens (inverter o sinal de um `assoc`, remover uma deduplicação) e confirmar que o oráculo o relata. Um oráculo que fica em 0 não passa.

**G6. Desvios.**
- Todo `/// cm6 deviation:` corresponde a uma decisão ou a uma linha `adopted` de `raw/improvements.jsonl`; nenhuma linha com outro status tem código. Toda linha de uma classe `deviation-*` é citada por pelo menos uma dessas linhas (Q143).
- Toda linha `candidate` nomeia o ponto em que é avaliada, e nenhuma passou dele.
- Toda decisão que exige um desvio é aplicada onde quer que se aplique, por exemplo as conversões de D1 em toda API que recebe posições.
- Nenhuma outra diferença existe.

**G7. Riscos.** Para todo risco registrado num comportamento, uma verificação o exercita, mais uma verificação dirigida:
- identidade mantida onde o cm6 depende dela;
- cálculos com cache calculados uma vez, reentrância como no cm6;
- valores de consumidores passam por toda API sem truncamento;
- todo throw do cm6 tem seu contrato decidido, com um teste;
- ordens de que o cm6 depende são mantidas;
- ids são determinísticos se D6 o exigir.

**G8. Custo.**
- Todo item cuja classe de custo é local ou logarítmica é medido em entradas de tamanho n, 10n e 100n (build release) e comparado com o cm6 nas mesmas entradas, o cm6 cronometrado como seu build publicado da versão fixada, que as aplicações rodam (uma entrada que precisa do que esse build não exporta, ou que o build não consegue carregar sem interface, roda sobre o código-fonte do harness e seu registro o diz; Q235 do `ferrum-state`). Crescimento pior que a classe do cm6 é `NONCONFORMANT`. Onde a chamada do cm6 é plana porque passa seu trabalho para o próximo passo de quem chama (ela devolve um array interno que quem chama então serializa, ou o motor adia uma cópia até o resultado ser lido), a classe é lida na chamada seguida desse passo, cronometrada dos dois lados, e a chamada sozinha é relatada ao lado: o que quem chama espera é o par (Q144).
- Grep atrás de materialização do documento inteiro em operações que o cm6 faz localmente.

**G9. Regras.**
- As dependências seguem o grafo (`cargo tree`); nenhum crate de interface, janelas, shaping ou GPU na fundação.
- Licenças como [`.claude/rules/rust-crates.md`](../../claude/rules/rust-crates-ptbr.md) Code 6 exige.
- `cargo test` e `cargo clippy` com zero warnings, `cargo fmt --all -- --check` limpo.
- Nenhum `unwrap()` ou `expect()` em condições que uma entrada válida pode disparar.

**G10. Entre crates.**
- Toda capacidade que este crate deve aos crates de cima existe e é testada.
- Toda capacidade de que ele precisa está presente, ou os itens dependentes estão `BLOCKED` e listados.

## 3. Amostragem e verificação

- As verificações por leitura cobrem todo item quando o crate tem menos de 100 itens no escopo. Senão cobrem pelo menos 25%, escolhidos com uma semente registrada, mais:
  - todo item com um risco;
  - todo item `CONTRACT`;
  - todo item que um desvio toca;
  - todo item com uma linha de comportamento que tem a chave `added` (escrita ou corrigida durante a implementação, depois da verificação própria da especificação: [`specification.md`](specification-ptbr.md#4-entregáveis-e-esquemas) §4).
- O `rechecker` ([`.claude/agents/rechecker.md`](../../claude/agents/rechecker-ptbr.md)), que não escreveu nenhum dos veredictos, então reconfere pelo menos 10% dos veredictos que fecham uma questão (mínimo 20): os que dão como aprovado um teste, um risco, um mutante, um resultado ou uma entrada de lista. Um achado não está nessa amostra, porque o consultor lê todo achado antes do veredicto, e um errado aparece ali; uma aprovação errada não aparece em nenhum outro lugar. A reconferência deriva cada veredicto das fontes que o primeiro verificador tinha antes de ler a linha gravada, roda de novo a reprodução, e escreve uma linha por linha conferida; uma ferramenta conta a taxa por kind e por execução, e a saída dela vai para `verification.md` (M30, [`docs/decisions/method.md`](../decisions/method-ptbr.md)). Os scripts dos portões são ferramentas que o orquestrador roda; nenhum worker os reescreve.
- Um veredicto errado é corrigido como uma classe: a condição que um veredicto correto cumpre é testada em todo veredicto desse tipo, não nos amostrados. Uma reversão que refuta uma premissa também é levada a toda linha que se apoia nela, achada por uma busca, na evidência de toda linha, pelo id e pelo lugar da linha revertida, e essas linhas são julgadas com o contraexemplo em mãos, não às cegas: um leitor cego deriva de novo a mesma premissa (`ferrum-state`, `conformance-change.jsonl:262`, 2026-11-27). A amostra é uma medição e não é repetida até voltar limpa; uma segunda só é tirada quando a primeira achou um veredicto que deixou passar um item que falha, depois que o portão que o deixou passar é corrigido para todo item ([`docs/workflow/specification.md`](specification-ptbr.md) §8 itens 4–5 dão o motivo).

## 4. Relatório e aceitação

`conformance.md` começa com a tabela dos portões: G1–G10, passou ou falhou, contagens, um link para os achados. Depois dá:
- contagens de itens, comportamentos, testes e fixtures;
- sementes do oráculo, números de casos, resultados de cobertura e de sensibilidade;
- medições de custo;
- toda linha `NONCONFORMANT` e `UNVERIFIED` com sua reprodução (entrada, saída do cm6, saída do Ferrum);
- a lista de itens não portados;
- o registro de melhorias: toda linha com seu status e momento, e por linha adotada as fixtures e os testes que diferem do cm6;
- o resultado da verificação.

O veredicto só é `CONFORMANT` se todo portão passa. Um achado vai para a rodada de achados (a abertura deste roteiro); um veredicto só é `NOT CONFORMANT` onde o consultor encerra a etapa com um achado em aberto, o que devolve o crate à etapa de implementação.

Quando o relatório é `CONFORMANT`, o consultor revisa toda diferença explicada e aceita o veredicto (uma entrada em [`docs/decisions/`](../decisions/README-ptbr.md)). O orquestrador então escreve, em português, para o mantenedor:
- o que o crate agora faz;
- a evidência;
- o que não foi portado e por quê;
- onde o Ferrum agora é melhor que o cm6, onde será e quando, e o que foi recusado e por quê;
- o que o consultor decidiu no caminho e onde ler.

Isso vai em `dev/maintainer/reports/<crate>-conformance.md`. Depois da aceitação, o README do crate é escrito a partir do relatório (seu `src/README.md` é gerado por [`tools/src_readme.py`](../../../../tools/src_readme.py) a partir dos comentários de documentação e conferido em todo portão, nunca escrito à mão: M72), o `README.md` do repositório diz quais crates existem e seus veredictos, e o crate recebe sua marca de release:
- *a versão*, no `Cargo.toml` do crate: `0.1.0` no seu primeiro veredicto aceito; enquanto for `0.x`, o número menor (minor) cresce a cada veredicto reafirmado que muda um comportamento ou a API pública (uma melhoria adotada, uma mudança decidida), e o número de correção (patch) a cada um que não muda nenhum dos dois. `publish = false` continua: nada vai para o crates.io até o mantenedor decidir;
- *`crates/<crate>/CHANGELOG.md`*, uma entrada por versão, a mais nova primeiro: a data, o release do cm6 a que o crate se conforma, o commit do veredicto e seu registro, e o que mudou para quem edita e para o código que chama o crate;
- *a tag e o release*, que nenhuma sessão faz: quando o commit que adiciona a entrada chega à `main` no GitHub, o workflow [`.github/workflows/release.yml`](../../../../.github/workflows/release.yml) roda `python3 tools/release.py publish`, que faz a tag anotada `<crate>-v<version>` nesse commit, com a entrada como sua mensagem, e o release do GitHub da tag, intitulado `<crate> <version>`, com a entrada como suas notas, marcado como pré-release enquanto a versão for `0.x` (a API é provisória até o primeiro release da fachada, [`docs/workflow/README.md`](README-ptbr.md#4-etapas-e-suas-aprovações) §4). Ele nunca move uma tag que existe: falha numa cujo commit ou mensagem difere. `python3 tools/release.py plan` imprime, em qualquer sessão, o que o workflow fará e o que já existe. As tags são feitas no GitHub porque o proxy do GitHub das sessões na nuvem se recusa a enviar uma tag e o sandbox local não tem credenciais git (M70).
A versão e a entrada são escritas pelo orquestrador, a partir do veredicto aceito, num só commit (`release(<crate>): <version>, …`) antes de começar o próximo passo do crate, depois que `python3 tools/release.py check <crate>` passa nelas: a tag é feita a partir do primeiro commit que adiciona a entrada e nunca é movida, então a entrada está inteira ali ou nunca (a checagem falha numa versão diferente da do `Cargo.toml` e numa linha do registro adotada, recusada ou agendada desde a entrada anterior que a entrada não nomeia); o commit chega ao GitHub com o branch ([`docs/workflow/README.md`](README-ptbr.md#5-conduzindo-o-trabalho) §5 "Commits").

Então roda o delta de melhorias do crate ([`docs/workflow/README.md`](README-ptbr.md#1-forma) §1 "When an improvement is made"; o `plan.md` do crate). Quando ele termina, todo portão roda de novo no último commit do delta (a passada de mutação do G2 sobre o crate inteiro, M93; o G8 para as entradas que o delta deixou mais lentas, [`docs/workflow/README.md`](README-ptbr.md#1-forma) §1), o veredicto é redeclarado com as melhorias listadas, o relatório e o README do crate são atualizados, e o crate recebe sua próxima marca de release.

## 5. Não faça

- corrigir código, testes ou fixtures numa execução de um portão, de um verifier ou de uma reconferência, ou fora de um cartão da rodada de achados;
- aceitar uma diferença que nenhuma decisão explica, ou um teste com nome de um caso do cm6 sem comparar o corpo dele;
- confiar num oráculo sem suas verificações de cobertura e sensibilidade;
- contar `UNVERIFIED` como passando.

---

## Apêndice A. Modelo de cartão: `verifier` (conformidade)

```
# cartão do verifier: [crate] conformidade, unidade [unidade]

Portões que você confere lendo: G2 (qualidade das asserções), G3 (cenário e asserções), G7 (testes de riscos) para os itens [ids].
Entradas: as linhas da unidade em docs/parity/[crate]/; crates/[crate]/ no commit [commit]; as decisões [ids].
Escreva uma linha por veredicto com python3 tools/conf_check.py [crate] line [run] (seu --help dá os
campos, e ele recusa uma linha que não consegue conferir); a evidência cita file:line dos dois lados.
Nunca mude código nem testes. Relatório final: contagem de veredictos, cada id que falhou com o motivo em uma linha, ids não conferidos.
```
