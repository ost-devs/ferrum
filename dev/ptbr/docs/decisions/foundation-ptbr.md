> Tradução para leitura de `docs/decisions/foundation.md` (commit `c33e770f`). O original em inglês é o que vale.

# Decisões: foundation

Decisões que vão além de um crate: as decisões fundamentais D1–D10 ([`docs/foundation/ferrum-foundation.md`](../foundation/ferrum-foundation-ptbr.md#6-decisões-fundamentais-antes-de-qualquer-implementação) §6), as regras de código e de nomes ([`.claude/rules/`](../../../../.claude/rules/)). Cada entrada traz a pergunta, a decisão, os motivos, as alternativas que perderam, a confiança e o que a reabriria; o texto que obriga em si está onde a entrada diz ([`docs/decisions/README.md`](README-ptbr.md)). Mais antigas primeiro; uma decisão que substitui uma anterior diz qual, e a entrada anterior permanece.

## 2026-11-08 · a paridade é declarada contra uma versão publicada do cm6 (Q4)

*decidido pelo consultor; registrado no commit `b9f1dbe`.*

Pergunta (Q4, docs/parity/ferrum-state/questions.md): quando um crate está em
conformidade num pin do cm6 e o cm6 continua mudando, qual é a referência,
quando ela se move, e como um veredicto é datado para que "paridade 1:1" continue
verdadeira?

Decisão: a referência é uma versão publicada no npm, nunca um commit não
lançado do main. Os pacotes centrais são fixados em tags de versão; as
especificações e os veredictos nomeiam @codemirror/<pacote>@<versão>. Os pins de
um crate ficam fixos do seu S0 até o veredicto. No S0 de cada crate, o pacote e
os pacotes centrais que ele lê são movidos para a versão mais recente, e todo
crate já em conformidade cujo pacote se moveu recebe um delta de versão
(CHANGELOG mais diff do código entre as tags, cada mudança classificada pelo
consultor, linhas, testes e código tocados refeitos, portões rodados de novo,
veredicto reafirmado). Texto em [`docs/workflow/README.md`](../workflow/README-ptbr.md#1-forma) §1,
specification.md S0, conformance.md §1.

Motivos:
- A quem a paridade serve: as aplicações rodam versões do npm e um
  desenvolvedor de cm6 conhece o comportamento das versões. O main pode carregar
  API não lançada: em 2026-11-08 o pin de view (7b7882d) estava 7 commits à
  frente da tag 6.43.15 (da63d53), entre eles "Move from scrollMargins to
  coveredMargins". Os pins de state, language e commands são iguais às suas tags
  6.7.6, 6.13.1, 6.11.1 (git ls-remote).
- Cadência: o cm6 publica com frequência (view 41, state 10, language 6,
  commands 6 versões de 2025-11 a 2026-10, na maioria correções de bugs). Deltas
  pequenos em cada fronteira de crate custam menos que uma ressincronização
  tardia, e o crate de cima precisa do que suas faixas do npm pedem (view
  6.43.15 exige state ^6.7.0).
- Fixar os pins dentro das etapas de um crate evita especificar um alvo móvel.

Alternativas e por que perderam:
- Seguir o main: especifica API que nenhuma versão tem; paridade com nada que um
  usuário roda.
- Congelar a fundação inteira, ressincronizar uma vez no fim: nessa hora view
  estaria dezenas de versões atrás, e o delta tardio seria grande e misturaria
  crates.
- Ressincronizar a cada versão: interrompe etapas por correções na maioria
  irrelevantes.
- Deixar até o primeiro veredicto: o pin de view já tem API não lançada; decidir
  depois deixa a especificação de state ler valores de consumidores errados.

Confiança: alta nas versões publicadas; média-alta na cadência. Reabrir se um
delta de versão custar mais que um passo de etapa (tokens por passo em
docs/progress/), ou se o cm6 parar de marcar versões.

## 2026-11-09 · D10, nada na fundação é adiado (Q1)

*decidido pelo consultor, confirmado pelo mantenedor; registrado no commit `2b6f964`.*

Pergunta (Q1; ferrum-foundation.md §6 D10): que funcionalidades do cm6 a
fundação pode deixar de fora até a primeira superfície ser reconstruída
(tooltips, panels, dialogs, StreamLanguage eram os exemplos)?

Decisão: nada é adiado. Cada crate de fundação cobre todo item do seu pacote do
cm6; um item só fica de fora pela sua própria disposição (DROP e as outras
disposições de specification.md §3), com um motivo específico do item, e é
listado em todo veredicto. A entrada de D10 em ferrum-foundation.md §6 agora diz
isso e aponta para specification.md §3, que guarda a regra.

Motivos:
- A premissa se foi: ferrum-foundation.md §5 não começa nada fora dos quatro
  crates antes de eles estarem completos e estáveis, então não existe um período
  "antes da primeira superfície" em que um adiamento compraria alguma coisa.
- Um adiamento em bloco é o que a intenção do mantenedor exclui: cada crate
  termina com paridade 1:1 real, e pular um item do cm6 nunca é silencioso. Na
  tentativa anterior, itens adiados foram aprovados um a um e depois deixados de
  fora do veredicto ([`docs/workflow/learnings.md`](../workflow/learnings-ptbr.md) W10).
- O que pode legitimamente ficar de fora (existe só por causa do DOM, do CSS, do
  navegador) já é decidido item a item, com evidência, pelas disposições.

Alternativas e por que perderam:
- Manter D10 para itens de que nenhum crate de fundação nem a primeira
  superfície precisa: não há primeira superfície antes de a fundação estar
  completa; o DROP por item já cobre o que realmente não é preciso.
- Reformular D10 para um ponto posterior (primeira superfície): isso pertence ao
  escopo das superfícies, decidido quando o escopo chegar a elas.

Confiança: alta. Reabrir se o mantenedor mudar o escopo de
ferrum-foundation.md §5 (por exemplo, uma superfície iniciada antes de a
fundação estar completa).

Primeira iteração de uma decisão fundamental: explicada ao mantenedor e
confirmada numa sessão do consultor, 2026-11-09.

## 2026-11-09 · nomes e suas anotações; um arquivo para as decisões de código (Q2)

*decidido pelo consultor; registrado no commit `2595de0`.*

Perguntas:
- Q2 (docs/parity/ferrum-state/questions.md): uma entrada de nomes conta como a
  decisão que [`.claude/rules/rust-crates.md`](../../claude/rules/rust-crates-ptbr.md) Architecture 6 exige para um
  item público que o cm6 não exporta (is_empty ao lado de len), e como se anota
  um item cujo nome em Rust se afasta do cm6?
- Levantada pelo mantenedor, 2026-11-09: um arquivo para as decisões é eficaz, e
  "decisões de nomes" é um conceito claro? Onde moram as decisões que tocam um
  crate só?

Decisões:
1. Uma entrada de nomes é uma decisão. Um item que ela acrescenta leva
   `/// ferrum-only: <motivo>, see N<n>`. Um item cujo nome em Rust não é a
   conversão mecânica do seu nome no cm6 leva o novo qualificador
   `/// name: see N<n>` ao lado da sua linha de correspondência. Não é um
   `cm6 deviation`: comportamento e forma da API não mudam. G1 da conformidade
   agora confere que todo item assim leva o qualificador.
2. O registro de nomes passa para .claude/rules/decisions.md como sua seção
   "Names" (N1-N3 sem mudança), declarado como o que é: como um nome do cm6 vira
   nome de Rust onde a conversão mecânica não resolve.
   rust-naming-decisions.md é apagado; toda referência é reapontada.
3. Onde as decisões moram, explicitado em [`docs/workflow/README.md`](../workflow/README-ptbr.md#3-decisões) §3: um item -> sua
   linha da especificação (as anotações citam seu id do inventário); o projeto de
   um crate -> seu implementation-plan.md; vários crates -> decisions.md
   "Cross-cutting decisions". Uma escolha de projeto que muda comportamento
   observável ou API pública é um desvio e vai para a linha ou para decisions.md,
   onde as anotações podem citá-la.
4. rust-crates.md Code 8 não pede mais "opções" com uma pergunta e nomeia o que
   continua sendo do implementador: uma escolha privada que não muda nada
   observável, mostrada pelos testes. Sua regra Names não pede mais ao agente que
   pergunta que acrescente ele mesmo a entrada no registro.
5. Q3 reformulada no formato de CLAUDE.md "Raising a question" (eu a levantei no
   teste de 2026-11-07; reformulá-la não é decidi-la).

Motivos:
- Um renome silencioso é o tipo escondido de erro: sem um qualificador, um nome
  que se afasta do cm6 não se distingue de um engano pelo G1. O qualificador faz
  cada afastamento apontar para a entrada que o permite.
- Os dois arquivos carregavam exatamente para os mesmos caminhos (crates/**,
  Cargo.toml), para exatamente os mesmos leitores; dois arquivos só compravam um
  segundo lugar para olhar e um conceito pouco claro. A localidade já existe um
  nível abaixo: linhas de item e projeto por crate. Uma decisão que vale para um
  crate só é projeto (implementation-plan.md), a não ser que seja um desvio
  observável, que precisa de um id citável.
- Dividir decisions.md por crate agora economizaria poucas linhas de contexto
  por agente; reconsiderar quando crescer além do que uma leitura custa.

Alternativas e por que perderam:
- Itens renomeados levam só a linha de correspondência: os afastamentos ficam
  invisíveis.
- Itens renomeados levam `cm6 deviation`: confunde uma convenção de nomes
  decidida com uma diferença de comportamento, e o G6 trataria N1 como um desvio.
- Cada acréscimo ganha sua própria decisão fora do registro: repete uma decisão
  de categoria por ocorrência (W12: acréscimos óbvios vieram como ~30 aprovações
  separadas).
- Manter dois arquivos: nenhum leitor se beneficia.

Confiança: alta no qualificador; média-alta na fusão. Reabrir se o G1 não
conseguir calcular a conversão mecânica de forma confiável, ou se o decisions.md
crescer o bastante para que o escopo por crate poupe contexto de verdade.

## 2026-11-09 · nomes mantêm seu próprio arquivo; toda menção declara o conceito

*decidido pelo consultor; registrado no commit `45f4110`.*

Pergunta (o mantenedor, 2026-11-09, esclarecendo a revisão): o problema não era o
arquivo de nomes, mas as menções que diziam só "um nome" sem o conceito. Um
arquivo de nomes separado é melhor, e "um lugar por decisão" está sendo lido como
"toda decisão num lugar só"?

Decisão: desfazer a fusão de 2595de0. .claude/rules/rust-naming-decisions.md é
restaurado, agora abrindo com o que decide: como os nomes do cm6 viram nomes de
Rust onde a conversão mecânica de rust-crates.md Architecture 4 não resolve.
Toda menção (README §3, a definição do consultor, a skill do mapa, CLAUDE.md, as
entradas da especificação) declara esse conceito em vez de "um nome". O README §3
agora diz que as decisões são colocadas por quem age sobre elas: uma decisão em
que só alguns crates agem vai numa regra com escopo pelos caminhos deles. Sem
mudança em relação a 2595de0: o qualificador `/// name: see N<n>` e sua
verificação G1 (Q2), e os lugares por item e por crate.

Premissa que mudou: li a pergunta como sendo sobre o arquivo e fundi com o
argumento de que os dois arquivos carregam para os mesmos leitores. Esse
argumento vale para o carregamento, mas não para o que o princípio do mantenedor
pede: um lugar por decisão, escolhido pelo seu uso, não um lugar para todas. O
arquivo de nomes vai crescer (Q3 sozinha cobre todo membro estático do cm6, e o
ferrum-view repete a categoria em escala) e continua um único conceito que um
agente ou uma pessoa encontra sem ler as decisões transversais; e quando as
decisões transversais forem depois divididas por crate, os nomes (usados por todo
crate) teriam de ser separados de novo.

Alternativas e por que perderam:
- Manter a fusão: um arquivo a menos, mas um arquivo misto contra o princípio, a
  ser dividido de novo depois.
- Dividir decisions.md por crate agora: só D9 existe; dar escopo quando surgirem
  entradas para um subconjunto de crates (regra acrescentada ao README §3).

Confiança: alta. Reabrir se o arquivo de nomes continuar com poucas entradas
depois do projeto do ferrum-view, onde a fusão não custaria nada.

## 2026-11-09 · as entradas de nomes N1-N5, re-derivadas de fatos do cm6 e do clippy

*decidido pelo consultor; registrado no commit `7aae14b`.*

Pergunta (o mantenedor, 2026-11-09): as entradas que já estão no arquivo de
nomes são bem decididas? N1-N3 entraram com 47e3df4, que não traz trailer
Decided-by, e remontavam à tentativa anterior: decisões sem dono
([`docs/workflow/README.md`](../workflow/README-ptbr.md#3-decisões) §3), então re-derivadas aqui a partir de fatos.

Fatos (cm6-researcher, mirrors em state 651084c, view 7b7882d; rust-researcher,
rustc 1.99.1 / clippy 0.1.99, sondas em .scratch/rust-researcher/):
- `length` público: Text, Line, BlockInfo medem o próprio valor;
  ChangeDesc.length é o comprimento do documento antes da mudança, ao lado de
  newLength, e ChangeDesc.empty significa "sem mudanças" mesmo com length > 0
  (change.ts:51; usado em rangeset.ts:384). SelectionRange.empty significa
  anchor == head.
- `toString` público: só Text (o documento inteiro); ChangeDesc.toString é
  @internal mas os testes o comparam com literais (test-change.ts:184).
- `eq` público: Text.eq(other) é igualdade de conteúdo; SelectionRange.eq e
  EditorSelection.eq recebem includeAssoc = false; RangeValue, WidgetType,
  GutterMarker, LayerMarker, Decoration têm eq sobrescrevível com padrões de
  identidade ou false; RangeSet.eq é estático com quatro parâmetros.
- clippy: len_without_is_empty (style, warn) dispara só para um método chamado
  `len`, confere só a assinatura de is_empty; inherent_to_string (warn) e
  inherent_to_string_shadow_display (deny); should_implement_trait (warn)
  dispara para eq(&self, &Self); PartialEq::eq não pode receber um terceiro
  parâmetro (E0050); um eq(&self, &Self, bool) inerente ofusca PartialEq::eq em
  chamadas de método.

Decisões:
- N1 estreitada: len() + is_empty() só para um `length` que mede o próprio
  valor. ChangeDesc.length mantém length() ao lado de new_length(). Antes, N1 se
  aplicava a todo `length`: em ChangeDesc teria feito len() ler como uma
  contagem de mudanças e acrescentado um is_empty() que contradiz o `empty` do
  cm6. Foi um caso de erro escondido.
- N2 mantida (Display), com seu motivo real: os testes portados comparam
  toString() com literais; o clippy faz da forma inerente um warning ou um erro.
- N3 estreitada para um eq não sobrescrevível de um parâmetro.
- N4 nova: getter booleano `empty` -> is_empty() com o significado do cm6.
- N5 nova: eq(other, includeAssoc) -> PartialEq para o padrão mais
  eq_including_assoc(&other); PartialEq compara exatamente o que o cm6 compara.
- Cada entrada agora lista os membros que cobre hoje, e o arquivo diz que um
  membro fora de toda categoria segue a conversão mecânica ou é uma pergunta.
- Levantadas: Q5 (testes portados usam membros @internal: ChangeDesc.toString,
  o HeightMap __test de view) e Q6 (protocolos de eq sobrescrevíveis), ambas
  bloqueando o projeto do S5 do ferrum-state.

Alternativas e por que perderam:
- N1 como antes (todo length -> len): o choque em ChangeDesc.
- N1 para nada (manter length() em toda parte): falha no idioma de Rust para
  Text e Line, onde len() é o que um leitor de Rust procura; não há choque ali.
- N5 como um eq(&self, &Self, bool) inerente: o mais próximo da forma de chamada
  do cm6, mas `a.eq(&b)` deixa de compilar num tipo que implementa PartialEq, o
  que um leitor de Rust não espera. N5 como eq_with(&other, bool): mantém uma
  flag em tempo de execução, mas os chamadores do cm6 passam literais; um
  parâmetro booleano lê pior.
- N3 para todo eq: PartialEq com um padrão `false` faz um valor ser diferente de
  si mesmo, e trait objects não conseguem fazer a verificação de construtor do
  cm6: Q6.

Confiança: alta em N1-N4; média no nome eq_including_assoc. Reabrir se os
chamadores de includeAssoc no ferrum-view passarem uma flag em tempo de execução
com frequência, ou se aparecer outro `length` ou `empty` público cujo
significado as categorias leiam mal.

## 2026-11-09 · as entradas de nomes crescem a partir do inventário no S5, não antes dele

*decidido pelo consultor; registrado no commit `fdf6f67`.*

Pergunta (o mantenedor, 2026-11-09): o arquivo de nomes pode ser estendido agora
com pouco trabalho, ou é um bom ponto de partida estendido sob demanda?

Decisão: nem extensão especulativa agora nem "sob demanda" deixado ao acaso. O S3
escreve names.md, uma lista de fatos de toda linha do inventário cujo nome a
conversão mecânica pode não resolver (membros estáticos, nomes de métodos de
traits da std da tabela should_implement_trait do clippy, convenções da std como
len, iter, from, to_string, serialização, e os membros que as entradas existentes
reivindicam). No S5 o consultor decide uma entrada para todo caso que nenhuma
entrada resolve, antes de escrever o projeto do crate. specification.md §4, §7, §9.

Motivos:
- Um grep em @codemirror/state mostra muitos casos candidatos (next em
  TextIterator e RangeCursor, que o should_implement_trait do clippy sinaliza;
  iter/iterRange/iterLines devolvendo cursores, não iteradores de Rust; static
  of/from/compare/iter; toJSON/fromJSON; RangeSetBuilder.add). A maioria está
  acoplada ao projeto (Text.iter devolve um Iterator de Rust? a serialização é
  serde?) e a Q3 (a forma dos membros estáticos).
- Decidir categorias sem a lista completa de membros é como N1 deu errado
  (7aae14b): o inventário é essa lista, disponível no S0.
- Só sob demanda faria os casos aparecerem apenas quando um implementador para
  num deles, no meio de um módulo, depois de o projeto estar escrito.

Alternativas e por que perderam:
- Estender agora a partir de uma leitura: decide nomes acoplados ao projeto antes
  do projeto e sem a lista completa de membros.
- Só sob demanda: decisões tardias e espalhadas; o projeto do S5 seria escrito
  com nomes ainda em aberto.

Confiança: alta. Reabrir se names.md se mostrar grosseiro demais (muitas linhas
que a conversão mecânica resolve de qualquer modo) ou deixar passar casos em que
os implementadores esbarram.

## 2026-11-13 · D11–D15: as esquisitices são reproduzidas, a entrada sem tipo é excluída pelo tipo, o contrato de erros, formas em Rust de formatos do JavaScript, membros `@internal` para testes

*Decidido pelo consultor no S5 do `ferrum-state` (D11, D12, D13, D14, D15; com Q5, Q47 e a parte geral de Q9, Q12, Q29, Q38, Q57 de `docs/parity/ferrum-state/questions.md`). Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md).*

**Pergunta.** As 52 perguntas do `ferrum-state` são em sua maioria quatro perguntas feitas muitas vezes: o Ferrum reproduz um resultado do cm6 que parece um erro; o que acontece com entrada que só uma linguagem sem tipos pode passar; o que vê quem chama em Rust onde o cm6 lança uma exceção; e como um teste portado alcança o que o cm6 marca como interno. O `ferrum-view` fará cada uma delas várias vezes mais, então elas são decididas uma só vez.

**O que verifiquei.** O código do cm6 por trás de uma amostra das perguntas (`state.ts:96-125`, `rangeset.ts:300-330`, `change.ts:125-155`, `selection.ts`, `charcategory.ts`, `find-cluster-break/src/index.js`); as 74 linhas de `raw/throws.jsonl` (27 throws explícitos, cada um marcado como verificável de antemão exceto cinco que dizem respeito a como as extensões são definidas; 47 `TypeError`s do motor); com rustc e clippy 1.97, os nomes e formas em que as entradas se apoiam. Os fatos gravados por fixtures eu tomei como execuções do cm6.

**D11, esquisitices.** Reproduzir, com três classes de exceção. Motivos: o objetivo é a paridade do que o cm6 faz; um oráculo diferencial com entradas novas encontra toda esquisitice que a entrada tipada alcança (mapeamento que depende de chunk, ordem de empates), e cada exceção custa um filtro nele; ninguém achou uma intenção declarada para nenhum desses resultados, então "bug" seria invenção minha; as correções do upstream chegam por deltas de release. As exceções são o que não pode ser reproduzido ou afirmado: uma chamada que nunca retorna, resultados que precisam de identidade de objeto ou de mutação depois da entrega, e aritmética com `NaN`. *Perdeu:* consertar o que parece errado (cada conserto é uma divergência não registrada em que um desenvolvedor de cm6 tropeçaria, e nenhum objetivo a pede); reproduzir tudo (uma trava não pode ser um teste; o aliasing exigiria estado mutável compartilhado em valores imutáveis).

**D12, entrada sem tipo.** Excluída pelo tipo, nunca aceita por meio de uma API mais larga. *Perdeu:* posições com sinal ou de ponto flutuante para reproduzir essas fixtures (todo chamador paga, por entradas que nenhum consumidor espelhado passa); uma camada de conversão verificada (API além da especificação).

**D13, erros.** Panic onde o cm6 lança exceção, `Result` só para leitores de dados serializados. Os fatos decisivos: todo throw explícito guarda uma condição que quem chama pode testar; o código acima deste crate calcula posições a partir do estado que tem e seus comandos retornam `bool`, então um `Result` ali é desembrulhado em cada uma de centenas de chamadas; e a escolha é de mão única: variantes falíveis podem ser acrescentadas depois sem quebrar ninguém, funções com panic não podem se tornar falíveis. *Perdeu:* `Result` em toda parte (ruído onde a falha é um bug, e ainda um panic em cada unwrap); `Result` só em `update` (uma linha arbitrária: a mesma posição obsoleta chega a `line_at` e `map_pos`). O que abre mão: uma aplicação que passa posições não verificadas vindas de fora (uma resposta tardia de LSP) cai em vez de capturar um erro, a menos que verifique antes. Esse é o caso a vigiar.

**D14, formas.** Parâmetros obrigatórios, structs com `Default`, `PartialEq` para `===`. *Perdeu:* uma segunda forma curta de cada função com padrões (o dobro da API, um nome a decidir para cada uma); builders (não reconhecíveis para um desenvolvedor de cm6).

**D15, internos.** `Debug` para formatos de depuração, uma feature `__test` para o resto. *Perdeu:* torná-los `pub` (viram API); mover os testes portados para dentro de `src/` (o implementador poderia então editá-los).

**Confiança.** Alta em D11, D12, D15. Média-alta em D13 e D14: ambas são certas para o código que consigo ver (`@codemirror/state` e seus chamadores) e ambas são baratas de estender; a evidência que as testaria é o primeiro crate acima e o primeiro consumidor.

**Reabre.** D13: um consumidor que precise sobreviver a posições inválidas vindas de fora e não possa verificá-las antes. D14: o porte de `@codemirror/commands` mostrando um padrão de chamada tão frequente que os parâmetros obrigatórios escondem o sentido do código. D11: uma esquisitice reproduzida que prejudique a pessoa que edita num caso que ocorre na prática.

## 2026-11-13 · N6–N10: membros estáticos, cursores, JSON, um `eq` sobrescrevível

*Decidido pelo consultor (N6, N7, N8, N9, N10; Q3 e Q6 do `ferrum-state`). Texto que obriga: [`.claude/rules/rust-naming-decisions.md`](../../claude/rules/rust-naming-decisions-ptbr.md). Toda linha de `docs/parity/ferrum-state/raw/names.jsonl` está agora resolvida por uma entrada ou pela conversão mecânica.*

**Decisões e motivos.** N6: uma facet, tipo de effect ou tipo de annotation guardado numa propriedade estática é uma constante associada que aponta para um `static` construído de forma preguiçosa. Ele precisa ser um só objeto para o processo e é construído em tempo de execução, e o cm6 tem um getter de instância de mesmo nome ao lado de dois deles (`tabSize`, `readOnly`), com o qual uma função associada colidiria. Compilei e executei a forma. N7: todo outro membro estático é uma função associada com o nome do cm6. N8: cursores mantêm `next` e não implementam `Iterator`: o que retornam depois do fim, e `next(skip)`, são comportamento especificado. N9: `to_json` e `from_json` sobre `serde_json::Value`, sem traits do serde. N10: `RangeValue: PartialEq`. As 77 linhas: os membros `from`, `to`, `size`, `iter`, `add`, `default` mantêm o nome mecânico; rodei o clippy em cada forma e ele está em silêncio.

**Alternativas.** N6 como função associada (`tab_size_facet()`): um sufixo inventado em toda facet do `ferrum-view`. N6 como statics no nível do módulo: perde `EditorState.` e mostra `LazyLock` do mesmo jeito. N8 como `Iterator`: não consegue receber `skip` e esconde o estado final. N9 como `Serialize`/`Deserialize`: uma segunda forma serializada que o cm6 não tem. N10 como um método `eq`: ambíguo ao lado de `PartialEq`.

**Confiança.** Alta em N7, N8, N10; média-alta em N6 (o tipo `&'static LazyLock<T>` aparece nas assinaturas) e N9.

**Reabre.** N6 se as facets do `ferrum-view` precisarem de uma forma que ele não pode dar; N9 se o primeiro consumidor persistir o estado com serde em todo lugar.

## 2026-11-13 · D1, D2, D5 e D6 confirmadas: posições em bytes, o `Text` do cm6, `StateCommand`, valores imutáveis compartilhados

*Decidido pelo consultor, confirmado pelo mantenedor (D1, D5, D6, e a estrutura de `Text` de D2). A regra de cluster de D2 foi delegada de volta ao consultor pelo mantenedor e é decidida em [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), mesma data. A confirmação foi dada na sessão do orquestrador e chegou ao consultor por meio dele; as palavras do mantenedor estão guardadas em `dev/maintainer/instructions/2026-11-13-piso-e-teto.md`. Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D1, D2, D5, D6; `docs/parity/ferrum-state/design.md` §2, §4, §6, §7. Fecha Q8, Q41, Q42, Q43, Q44 e Q54 do `ferrum-state`. Os quatro rascunhos são apagados.*

**D1. O que uma posição conta.** Bytes UTF-8, numa fronteira de caractere, toda quebra de linha um. O cm6 conta unidades UTF-16 porque é assim que o JavaScript indexa uma string; o que o editor precisa é que uma posição indexe texto e árvores de sintaxe diretamente, e em Rust esse índice é o byte (`str`, expressões regulares, tree-sitter, os sistemas de texto das superfícies). A pessoa que edita não vê diferença. A aplicação vê números diferentes dos do cm6 para texto não ASCII. A paridade continua mostrada: todo caso gravado guarda o seu texto, e o replayer converte cada posição através dele; os casos cuja posição cai dentro de um caractere não têm contrapartida e são listados em todo veredicto. *Perdeu:* UTF-16 como no cm6 (uma conversão em toda fronteira com bibliotecas de Rust, milhares por quadro no realce, e ainda assim não consegue guardar os meio-caracteres do cm6); code points (uma linha não pode mais ser indexada sem percorrê-la). *O que abre mão:* constantes de posição não podem ser copiadas de código do cm6; `pos + 1` no cm6 vira "avançar um caractere" nos crates de cima; o JSON das mudanças não é intercambiável com um cliente cm6 para texto não ASCII, então LSP e colaboração com clientes cm6 convertem. *Confiança:* média-alta. *Reabre:* um primeiro consumidor cujo caso central seja trocar mudanças com clientes cm6; uma medição mostrando que a conversão dos casos gravados esconde diferenças. *Difícil de desfazer* depois que existir código: a unidade atravessa os quatro crates.

**D2, a estrutura do documento.** A árvore de linhas do cm6, portada com a sua forma, sem biblioteca. A forma é observável no cm6 (seus testes a leem, o autocomplete a percorre), o texto de uma linha está pronto para entregar aos crates de cima, e o motivo de o cm6 a ter (achar uma linha rápido, reaproveitar o que uma edição não tocou) vale em Rust também. *Perdeu:* `ropey` (guarda chunks de bytes, não linhas, quebra linhas onde o cm6 não quebra, e os casos gravados sobre a forma deixariam de se aplicar). Nada medido mostra a árvore falhando numa meta de desempenho; uma estrutura para linhas muito longas é a candidata `state.imp.010`, avaliada num benchmark. *Confiança:* alta. *Difícil de desfazer:* média.

**D5, o comando de estado.** O contrato do cm6 com os meios do Rust: um comando recebe o estado e uma função dispatch e retorna se foi aplicado. Uma função e uma closure são ambas comandos, e um teste constrói o alvo à mão como os testes do cm6 fazem. *Perdeu:* um comando que retorna a sua transação (no cm6 um comando pode despachar e ainda retornar false, ou despachar duas vezes; 33 comandos seriam reescritos, não portados); uma trait de alvo implementada pela view (os testes usam o literal). *Confiança:* média-alta; o `ferrum-commands` é o que vai exercitá-la. O comando que recebe a view é decidido com o `ferrum-view`.

**D6, compartilhamento.** Todo valor que a fundação entrega é imutável, barato de clonar e legível de qualquer thread; o que uma aplicação fornece (uma função de facet, um valor de campo) também deve ser utilizável de qualquer thread. O estado do cm6 já é imutável, então compartilhar custa um contador atômico por clone; sem isso, o parsing, a busca e a indexação em segundo plano ficam fechados desde a base, e abri-los depois quebra a API. Três comportamentos do cm6 que dependem de mudar um objeto depois de entregá-lo não são reproduzidos, cada um na sua linha. *Perdeu:* uma só thread como no cm6 (uma aplicação pode guardar qualquer coisa nas suas extensões, mas nada pode ler o estado em segundo plano); só o documento compartilhável (a sintaxe precisa de facets e campos). *Confiança:* alta na imutabilidade, média-alta no limite sobre o que as aplicações fornecem. *Reabre:* um primeiro consumidor em GPUI cujos valores essenciais não possam cumprir o limite. *Difícil de desfazer* nas duas direções.

## 2026-11-13 · O cm6 é o piso, nunca o teto: a intenção, D11 revisada, D16

*Decidido pelo mantenedor: o que paridade significa, a regra permanente sobre melhorias, e quem faz o quê (as palavras dele: `dev/maintainer/instructions/2026-11-13-piso-e-teto.md`; dadas na sessão do orquestrador e repassadas por ele). Integrado pelo consultor, a pedido do mantenedor, em [`docs/foundation/maintainer-intent.md`](../foundation/maintainer-intent-ptbr.md) ("The result", "Improvements over cm6", "Who does what", uma linha de "How it is decided") e [`docs/foundation/ferrum-foundation.md`](../foundation/ferrum-foundation-ptbr.md) §1 "Goals" e §2. Decidido pelo consultor: D11 revisada e D16 ([`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md)), o registro (`docs/parity/<crate>/raw/improvements.jsonl`), e como a prova carrega as melhorias ([`docs/decisions/method.md`](method-ptbr.md), mesma data). Ela substitui, na entrada sobre D11–D15 deste arquivo, o motivo dado ali para não consertar o que parece errado ("no goal asks for it").*

**O que o mantenedor corrigiu.** No rascunho de D2 escrevi que a regra Unicode para agrupar caracteres seria melhor do que a do cm6 em algumas escritas, e depois a pus de lado porque "nenhum objetivo pede a diferença" e "paridade pede o mesmo comportamento". Isso lê paridade como imitação. A intenção do mantenedor é que paridade significa que o usuário recebe a qualidade, a capacidade e a estabilidade do cm6, ou melhor. A mesma leitura está em D11 como eu a escrevi, e ela moldou linhas do `ferrum-state` que mantêm um resultado do cm6 que eu não havia mostrado ser bom.

**O que fica de D11.** O resultado do cm6 continua sendo o que o Ferrum faz, a menos que uma decisão diga o contrário, e "parece não intencional" continua não sendo evidência. Isso não é imitação: o piso precisa ser mostrado, o oráculo compara toda entrada, e uma diferença que ninguém decidiu continua sendo um erro. O que muda é que manter o resultado do cm6 não encerra mais a pergunta.

**D16.** Todo jeito de ser melhor é uma linha do registro do crate e tem um de quatro estados: adotada, agendada com o seu momento, candidata com o ponto em que é avaliada, recusada com um motivo que não seja fidelidade ao cm6. O código só vai acima do cm6 sob uma linha adotada cuja referência roda. Os workers não melhoram por conta própria: relatam o que veem, e implementam o cm6.

**Quando.** A regra que derivei: uma melhoria que não poderia ser feita depois sem quebrar a API pública ou dados armazenados pertence ao projeto do crate (D1 e D6 são desse tipo e foram decididas assim); toda outra é feita depois de o crate ser mostrado igual ao cm6, como um delta. Motivos: (1) a diferença entre o código antes e depois do delta é então exatamente a melhoria, de modo que uma regressão introduzida com ela aparece; (2) a primeira etapa de implementação é também a primeira execução do método de implementação, e uma segunda novidade nela confundiria as duas medições; (3) nada é lançado antes de a fundação estar completa, então a pessoa que edita não perde nada com a ordem; (4) feitas crate por crate, logo depois de cada veredicto, as melhorias ficam pequenas e o crate de cima é especificado sobre o que o Ferrum vai entregar, enquanto uma passada tardia sobre quatro crates seria a mudança drástica feita às pressas que o mantenedor não quer.

**Alternativas e por que cada uma perdeu.**
- *Adotar cada melhoria quando achada, durante o porte.* O piso nunca é então mostrado para essas entradas, e um erro no código melhorado só tem a evidência da própria melhoria para pegá-lo.
- *Uma fase de melhorias depois de toda a fundação.* Grande, tardia, e os crates de cima seriam especificados e testados sobre um comportamento que o Ferrum não vai entregar.
- *Manter D11 como era e listar as melhorias num documento de ideias.* Essa é a poda que o mantenedor proibiu: uma lista sobre a qual nada age.
- *Deixar os implementadores melhorarem onde um padrão é claro.* Uma decisão tomada em silêncio por um agente, com valores esperados do seu próprio código.

**O que fiz sobre decisões já tomadas.** Li de novo as 38 linhas de `docs/parity/ferrum-state/raw/decisions.jsonl` e as decisões gerais, perguntando de cada resultado mantido se o Ferrum poderia ser melhor. Dez linhas do registro saíram disso ([`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), mesma data). Nenhuma dessas decisões é revertida agora; cada resultado mantido é o piso da sua linha.

**Confiança.** Alta na leitura da intenção (é a declaração do mantenedor). Média-alta na regra de momento: é raciocinada, e nenhum delta rodou. O E10 do ledger diz o que a confirmará.

**Reabre.** O primeiro delta de melhoria custando mais do que fazer a melhoria durante o porte teria custado (medido no ledger); uma melhoria que se revele precisar de uma mudança de API depois de o projeto do seu crate ter sido implementado; o mantenedor achando que o registro não lhes mostra o que foi deixado passar.

## 2026-11-15 · D12: um `null` que o cm6 trata como ausente é o valor ausente

*Decidido pelo consultor (Q91 do `ferrum-state`; a parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q86 a Q91"). Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D12.*

**Pergunta.** D12 exclui por tipo "`null` para um objeto". O cm6 às vezes dá de propósito a `null` o significado de "ausente": `EditorSelection.cursor` testa `bidiLevel == null` (`mirrors/cm6/state/src/selection.ts:203`) e `SelectionRange.bidiLevel` retorna `null` para "sem nível" (`selection.ts:66`); `ChangeSet.of` testa `!insert` (`mirrors/cm6/state/src/change.ts:335`). Tal `null` é excluído?

**Decisão.** Não. Um `null` que o código do cm6 trata exatamente como um valor ausente (`x == null`, ou um teste falsy cujo resultado é o ausente) é o valor ausente: `None` de um parâmetro `Option` (D14). O replayer o dá ao Ferrum como `None` e cita a linha do cm6. Um `null` que o cm6 lê como objeto, ou compara com `===`, continua excluído.

**Por quê.** A razão de D12 é que entrada sem tipo dá artefatos do motor em que nenhum chamador confia. Um `null` que o cm6 testa de propósito não é um artefato, e os próprios getters do cm6 o retornam, então um chamador o passa de volta sem pensar nele como um valor diferente. Em Rust o chamador escreve `None`. A API pública não muda; muda só quais casos gravados são comparados.

**Perdido.** Mantê-los excluídos: casos comparados em lugar nenhum, e a mesma pergunta em todo `null` de opção de `@codemirror/view`.

**Confiança.** Alta para o `ferrum-state`. **Reabre:** um argumento que o cm6 testa com `== null` num lugar e lê como objeto em outro.

## 2026-11-19 · D12: um valor que o cm6 trata só por uma regra da linguagem é o que essa regra faz dele

*Decidido pelo consultor (Q109 do `ferrum-state`; a parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q105 a Q110"). Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D12. Amplia a entrada de 2026-11-15 sobre Q91.*

**Pergunta.** D12 exclui "um valor do tipo errado", e Q91 tirou disso só um `null` que o cm6 trata como ausente. O cm6 lê outros valores só por truthiness (o que um `compare` retorna, `static`, `require`) ou os trata exatamente como ausentes (um `combine` falsy, um `toJSON` que não é função). Eles são excluídos?

**Decisão.** Não. Um valor que o código do cm6 naquele lugar trata exatamente como o valor ausente (um `null` testado com `== null`, um valor falsy cujo ramo falsy é o ausente, uma não-função cuja chamada lança o mesmo erro que a do valor ausente) é `None`. Um valor que ele lê só pela truthiness, como argumento, como membro de um objeto que recebe ou como o que um callback retorna, é o `bool` desse teste. O padrão de um parâmetro se aplica primeiro, só a `undefined`. Qualquer outra leitura mantém o valor excluído.

**Por quê.** A razão de D12 é que entrada sem tipo dá artefatos do motor em que nenhum chamador confia. Truthiness e ausência são regras da linguagem, iguais para todo valor, e chamadores JavaScript dependem delas (`compare: (a, b) => a && b && …`, `static: flag`). Um chamador Rust escreve o resultado da regra. A API pública não muda; muda só quais casos gravados são comparados, e cada caso assim é comparado contra a saída do próprio cm6, então um site mal lido falha visivelmente.

**Perdido.** Manter os valores truthy excluídos enquanto os falsy já eram dados como ausentes: uma regra inconsistente, e casos comparados em lugar nenhum, também em toda opção booleana de `@codemirror/view`.

**Confiança.** Alta para o `ferrum-state`, onde todo site foi lido. **Reabre:** um site onde o cm6 lê um valor pela truthiness e de outro modo no mesmo caminho.

## 2026-11-19 · D12: um primitivo que o cm6 lê só por conversão para string é essa string

*Decidido pelo consultor no fim da implementação do `ferrum-state` (a parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "O fim do estágio de implementação"). Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D12. Amplia a entrada de 2026-11-19 sobre Q109.*

**Pergunta.** D12 como ampliada em Q109 dá a um valor que o cm6 trata só por truthiness ou como ausente a forma que essa regra faz dele, e exclui toda outra leitura. O `phrase` do cm6 insere seus argumentos por um callback `replace`, que os converte em strings (`mirrors/cm6/state/src/state.ts:327-331`), e todo chamador espelhado que passa um argumento passa um número (`mirrors/cm6/search/src/search.ts:546`, `mirrors/cm6/merge/src/deco.ts:252`). Tal número é excluído?

**Decisão.** Não. Um primitivo (número, booleano, `null`, `undefined`) que o cm6 lê só pela conversão do JavaScript para string (`String(x)`, um template, `+` com uma string, o que um callback `replace` retorna) é a string que essa conversão dá. Um objeto continua excluído: a sua conversão chama os seus próprios métodos.

**Por quê.** A razão de Q109, uma regra adiante: a linguagem define a conversão, chamadores JavaScript dependem dela, e um chamador Rust escreve o seu resultado (`n.to_string()`, que para um inteiro é a string do JavaScript). As assinaturas do Ferrum não mudam; muda só quais casos gravados são comparados, cada um contra a saída do próprio cm6.

**Perdido.** Manter tais valores excluídos: a chamada que todo chamador real faz é comparada em lugar nenhum, aqui e em `@codemirror/view`.

**Confiança.** Alta. **Reabre:** um site onde o cm6 converte um primitivo e também o lê de outro modo no mesmo caminho.

## 2026-11-24 · Q128: quem protege a pessoa que edita de um panic do motor

*Decidido pelo consultor (Q128 do `ferrum-state`, levantada pelo mantenedor em 2026-11-20). Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D13 (emendada); `docs/parity/ferrum-view/questions.md` Q3, onde o projeto do `ferrum-view` a retoma.*

**Pergunta.** D13 faz o Ferrum dar panic onde o cm6 lança exceção numa precondição violada. Uma aplicação embute o Ferrum: quem pode causar um panic desses, e como o autor da aplicação e a pessoa que edita são protegidos de perder a sessão?

**O que encontrei.** O cm6 lança exceções, mas nada que ele lança encerra o editor. `@codemirror/view` captura toda exceção de código que uma aplicação fornece (plugins, update listeners, callbacks de medição, input handlers, tooltips) e a encaminha para `logException` e `EditorView.exceptionSink` (`mirrors/cm6/view/src/extension.ts:91`, com dez chamadores, entre eles `extension.ts:238`, `input.ts:235`, `editorview.ts:336`); um plugin que quebrou é desligado. O que ele não captura, um comando que lança durante um toque de tecla, é contido pelo navegador: a exceção do handler é relatada e a página segue. Em Rust um panic faz unwinding até o topo da thread; um panic que alcança um callback do sistema operacional (o tratador de eventos da superfície, uma função `extern "C"`) aborta o processo desde o Rust 1.81, e a pessoa que edita perde tudo o que não foi salvo. Então D13 como estava escrita ficava abaixo do piso de estabilidade do cm6 para as camadas de cima, embora certa para o `ferrum-state`.

**Quem pode causar o panic.** Código que passa ao motor um valor que não tirou do estado que ele mantém: o próprio código de uma aplicação ou de um plugin (um bug, como no cm6); e dados de fora do programa, que nenhum chamador pode conferir antes: estado serializado (já um `Result`, D13), mudanças de um par em colaboração (chegam serializadas), uma posição que um método de entrada dá em unidades UTF-16, uma posição LSP. Comandos e a view derivam suas posições do estado, como os do cm6.

**Decisão.** D13 mantém o panic para uma precondição violada e acrescenta três regras para as camadas de cima. (1) Dados de fora do programa entram por um leitor que retorna `Result`, e a conversão da posição de uma plataforma ou de um protocolo para a unidade de D1 é um leitor desses. (2) Onde o cm6 captura uma exceção de código de uma aplicação, o Ferrum captura o panic em unwinding no mesmo lugar, com a mesma consequência, e o relata do mesmo jeito. (3) Um panic que escapa de um ponto de entrada pelo qual uma superfície entrega um evento ao motor não encerra a aplicação; o motor segue como o cm6 segue depois de uma exceção não capturada num handler, e o projeto do `ferrum-view` deriva o que isso deixa. Estados imutáveis (D6) são o que torna isso seguro: o estado de antes da chamada está intacto.

**Por quê.** É o piso do mantenedor lido literalmente: a mesma estabilidade do cm6 ou melhor. (2) é paridade de comportamento que o `ferrum-view` precisa portar de qualquer modo; (1) e (3) são o que faz a mesma experiência chegar à pessoa que edita numa pilha nativa. O panic permanece para um bug de quem chama porque a alternativa, um `Result` em cada chamada, é o que D13 já pesou e rejeitou, e as variantes falíveis que serviriam a um chamador com posições de fora são a candidata `state.imp.009`, avaliada na especificação do `ferrum-view`.

**O que o autor da aplicação precisa saber, para a documentação da fachada.** A proteção de (2) e (3) precisa que panics façam unwinding, que é o padrão do Rust; uma aplicação compilada com `panic = "abort"` abre mão dela. Essa frase pertence à documentação da fachada quando ela for escrita (`docs/parity/ferrum-view/questions.md` Q3 a carrega até lá).

**Perdido.** *Mudar D13 para `Result` em toda parte*: todo chamador desembrulha valores que tirou do estado, e um bug se esconde como um `Err` silencioso. *Deixar a proteção a cada superfície*: cada superfície reinventaria onde o cm6 captura, e de modo diferente. *Decidir agora como o `ferrum-view` captura* (`catch_unwind` em quais funções, o que seus plugins se tornam): isso é o projeto dele, feito com a especificação dele.

**Confiança.** Alta nas regras: elas decorrem do código do cm6 e do que um abort custa à pessoa que edita. Média em (3) até o projeto do `ferrum-view` mostrar que estado a view mantém depois de um panic no meio de uma atualização (o cm6 tem a mesma questão, `editorview.ts:303`). **Reabre.** Uma superfície cujo toolkit não consegue fazer unwinding através do seu loop de eventos; um caso em que o cm6 captura e o estado de antes da chamada não é o certo a manter.

## 2026-11-24 · Q129: a API pública durante a fundação

*Decidido pelo consultor (Q129 do `ferrum-state`, perguntada pelo mantenedor em 2026-11-20). Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md#4-etapas-e-suas-aprovações) §4, "A API pública durante a fundação (The public API during the foundation)". O objetivo que ele lê, inalterado: `ferrum-foundation.md` §1, "A stable public API for applications, reached through the facade crate `ferrum` once the foundation is complete".*

**As quatro perguntas do mantenedor, respondidas.**
1. *As APIs públicas dos crates de fundação são provisórias até a fundação estar completa e validada?* Sim. O objetivo coloca a estabilidade na fachada, quando a fundação estiver completa, e nada é lançado antes. A API de um crate em conformidade está provada dar o comportamento do cm6; ainda não está provada ser a forma certa para os crates de cima, que são seus primeiros chamadores de verdade.
2. *Revisões que quebram são permitidas quando aparece um projeto claramente melhor?* Sim, cada uma como uma decisão minha com o que quem chama ganha e o que custa, feita como um passo próprio naquele crate, depois do qual seus portões rodam de novo e seu veredicto é redeclarado. O melhor momento é antes que o crate de cima escreva código contra a forma antiga, e é por isso que o esqueleto de cada crate é aprovado lendo como o crate de cima o chama.
3. *Quando a estabilidade passa a obrigar?* No primeiro lançamento da fachada `ferrum`: dali em diante a API dela segue o versionamento semântico, e os crates atrás dela mudam só atrás dela.
4. *O que justifica manter uma API declarada em vez de uma melhor agora?* Só o custo dela, nunca o fato de estar escrita: os pontos de chamada nos testes e nos crates de cima, o que um desenvolvedor que conhece o cm6 deixa de reconhecer (um objetivo por si), e o risco de uma mudança no meio de uma etapa. Uma melhoria de API que tem esses custos é uma linha do registro do crate (D16), pesada e agendada como qualquer outra (`state.imp.011` é uma).

**Por que não congelar antes.** Congelar a API do `ferrum-state` no seu veredicto tornaria permanente toda forma desajeitada que o `ferrum-view` encontrar, sem nenhum usuário de fora a proteger. *Por que não deixar em aberto sem regra.* Uma mudança feita em silêncio invalidaria o veredicto sem que ninguém rodasse seus portões de novo.

**O que presumi sobre os desejos do mantenedor.** Que nenhuma aplicação, o próprio editor de Markdown dele incluído, depende de um crate de fundação antes de a fachada ser lançada (`ferrum-foundation.md` §5 diz que nada mais começa antes). Se ele quiser que uma dependa, o ponto em que a estabilidade obriga passa para esse dia para os crates que ela usa, e essa decisão é dele.

**Confiança.** Alta. **Reabre.** Um consumidor de fora antes da fachada; uma mudança sob esta regra que custe mais do que seu registro estimou.

## 2026-11-24 · D6: um tipo que só carrega um argumento para dentro de uma chamada

*Decidido pelo consultor (Q130 do `ferrum-state`; a parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q130 a Q134"). Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D6 (emendada).*

**Pergunta.** D6 diz que todo valor público da fundação é `Send + Sync`; D14 deixa sem esses bounds um callback chamado só dentro da sua chamada. Um tipo público que guarda um callback desses (uma config que `define` consome, o alvo de um comando, a especificação de uma atualização) então não é nem `Send` nem `Sync`. Ele é um "valor público" no sentido de D6?

**Decisão.** Não. Um tipo desses não é compartilhado com thread nenhuma: a chamada o consome e não guarda nada dele, e D6 é verificada através do que a chamada guarda, já que todo valor que o crate retorna ou mantém precisa ser `Send + Sync`, e falharia se guardasse um destes. O `design.md` de cada crate nomeia seus tipos desse gênero, e a verificação G1 dele aceita esses e nenhum outro.

**Por quê.** O motivo de D6 é um snapshot lido fora da thread principal (parsing, busca, indexação), o que precisa que os valores que o crate guarda e retorna sejam compartilháveis. O motivo de D14 para o callback vale para o tipo que o carrega: bounds proibiriam o que os chamadores do cm6 escrevem ali (um closure que coleta numa variável local) e não comprariam nada. O `ferrum-view` vai encontrar a mesma forma (a especificação de um plugin, o alvo de um comando), então a regra é escrita uma vez para todo crate.

**Perdido.** Bounds nos callbacks; uma verificação G1 que dispensa um tipo por um teste geral (se alguma função o retorna: construtores retornam).

**Confiança.** Alta. **Reabre.** Um chamador que precise construir um tipo desses numa thread e usá-lo em outra.

## 2026-11-26 · D11 (a) ampliada para uma pilha esgotada, e D17: o domínio de inteiros

*Decidido pelo consultor (a partir de Q138 a Q140 do `ferrum-state`; a parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q137 a Q140"). Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D11, D17.*

**Pergunta.** Três unidades do `ferrum-state` encontraram a mesma forma: um `usize` igual ou acima de 2^63 convertido (cast) para um tipo com sinal dá a volta, ou uma soma de valores dentro do domínio estoura, e nenhuma decisão dizia quais valores cabe ao Ferrum tratar. A mesma verificação achou que o cm6 falha com um estouro de pilha do JavaScript em camadas profundas, onde o Ferrum aborta o seu processo.

**D17.** Um limite que quem chama passa e que o cm6 só compara aceita todo `usize` e dá o resultado do cm6; todo comprimento e posição que o Ferrum guarda é no máximo `isize::MAX`, uma construção em memória que o excederia dá panic nessa construção, e um leitor de dados de fora retorna `Err` para um total além dele; uma posição que o cm6 confere contra o documento mantém o panic de D13. *Por quê.* Chamadores Rust escrevem `usize::MAX` para "até o fim", como chamadores do cm6 escrevem `1e9`, e o cm6 dá um resultado para isso; um wrap dá uma resposta errada que nenhum teste com um documento comum mostra (um filtro de mudanças que não bloqueia nada, dois conjuntos diferentes relatados como iguais). O limite sobre valores guardados não custa nada que um documento consiga alcançar e é o que deixa todo cast posterior dentro da faixa, então a regra pede uma conferência nos poucos lugares que constroem ou leem comprimentos e em nenhum outro. O panic numa construção segue o precedente de que uma precondição falha no argumento que a viola, não onde os dados primeiro a disparam. *Para os crates de cima:* os limites de viewport, alturas e coordenadas do `ferrum-view`, e os leitores de LSP e de método de entrada de D13, encontram os mesmos três casos. *Perdido:* uma precondição em todo limite (um panic onde o cm6 dá um resultado, na chamada mais comum); aritmética checada em toda parte (um custo em todo caminho por valores que nenhum documento alcança).

**D11 (a).** O cm6 falhar porque a pilha do motor se esgotou conta junto com não terminar: a profundidade é do motor (variou entre duas execuções do mesmo programa), e um estouro de pilha em Rust aborta o processo, o que a proteção que D13 dá à pessoa que edita não consegue conter. O Ferrum dá o resultado do cm6 com uma pilha grande o bastante, que é uma referência que roda (`node --stack-size` sob `ulimit -s unlimited`), e torna iterativa a recursão cuja profundidade cresce com um documento ou com dados feitos a partir dele. A recursão sobre uma estrutura que um programa constrói (aninhamento de extensões) fica como o cm6 a tem.

**Confiança.** Alta. **Reabre.** Um limite que o cm6 use em aritmética além de uma comparação; uma plataforma cuja maior pilha não consiga rodar a referência.

## 2026-11-26 · D11 (c): o `undefined` de uma busca que não achou e o `null` de um valor não computado

*Decidido pelo consultor (a partir de Q141 e Q142 do `ferrum-state`; a parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q141 e Q142"). Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D11 (c).*

**Pergunta.** Dois achados do `ferrum-state` encontraram o cm6 usando `null` e `undefined` como substitutos que fluem para um resultado: `==` igualando o `null` armazenado de um campo ao `undefined` que um campo ausente dá, e o `null` que um estado guarda para cada slot que não computou, entregue ao `update` de um usuário. D11 (c) nomeava "calcular com `NaN` ou `undefined`"; se uma comparação é calcular, e se o `null` de preenchimento está coberto, cada verifier teria de adivinhar.

**Decisão.** D11 (c) nomeia os dois: calcular com o `null` que o cm6 guarda para um valor que não computou, e comparar um valor armazenado com o `undefined` de uma busca que não achou nada, que é calcular com `undefined`. Cada caso ainda precisa da sua linha (`raw/decisions.jsonl`) com um patch do cm6 que escreve a regra do Ferrum, para que o oráculo atribua o que ele muda.

**Por quê.** O motivo da classe (c) vale para os dois: os tipos do Ferrum não têm valor para ficar onde fica o substituto do cm6 (o valor de um campo é um `T` do tipo de quem chama, sem `null` próprio), então nenhum valor de Rust reproduz o resultado, e dar um exigiria API que não serve a nenhum chamador. Não é D12: o valor ausente de D12 é o `None` de um tipo que o tem; estes são valores que o tipo de quem chama não tem.

**Até onde alcança.** Todo crate que guarda valores de usuário em slots tipados: os plugins e campos de view do `ferrum-view`, os dados de linguagem e o estado de parse do `ferrum-language`. Onde o cm6 compara um slot desses de forma frouxa ou lê um ainda não computado, a linha nomeia esta classe.

**Perdido.** Deixar o texto como estava (cada verifier levantaria a mesma pergunta por crate). Dobrar estes casos para dentro de D12 (D12 mapeia para um `None` que existe; aqui não existe nenhum).

**Confiança.** Alta. **Reabre.** Um caso em que o tipo de quem chama de fato guarde um valor que o substituto do cm6 significa, e os chamadores dependam do resultado do cm6.

## 2026-11-27 · D1: uma posição além do documento

*Decidido pelo consultor (a partir de Q155 do `ferrum-state`; a parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q155 e Q156"). Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D1 (emendada).*

**Pergunta.** D1 dizia que "uma posição fica numa fronteira de `char`; uma que não fica é uma precondição violada". O `str::is_char_boundary` do Rust é falso para um índice além do fim. Então um crate podia ler D1 como recusando toda posição além do documento, com a mensagem de D1. O `create` do `ferrum-state` fazia exatamente isso para um intervalo que o cm6 aceita (`state:F8449`: anchor 4 num documento de comprimento 3, mantido pelo `checkSelection` do cm6, que compara só `to`).

**Decisão.** A regra de fronteira de D1 se aplica a uma posição dentro do documento. Uma posição além do fim dele não é assunto de D1. Ela é recortada, aceita ou recusada como faz o código do cm6 para aquela chamada, com a mensagem do cm6 onde o cm6 lança (D13).

**Por quê.**
- *Para que serve a regra de D1.* Ela existe porque um byte UTF-8 pode cair dentro de um caractere, o que uma posição UTF-16 do cm6 nunca faz do mesmo modo. Uma posição além do fim não cai dentro de nada.
- *O que o cm6 já decide.* O cm6 decide, por chamada, o que significa uma posição além do fim. `Text.replace` e `slice` a recortam, `lineAt` lança `Invalid position`, `mapPos` lança o seu erro de faixa, e `checkSelection` mantém um intervalo cujo `from` está além do fim. Aplicar D1 ali substitui cada um desses comportamentos por uma só recusa e uma mensagem que nomeia a condição errada.
- *O `ferrum-state` já segue essa leitura.* Suas funções de `Text` recortam e depois conferem a fronteira. A única exceção foi o caso que levantou a pergunta.

**Até onde alcança.** Todo crate que recebe posições de quem chama. Os limites de viewport, os resultados de `posAtCoords` e os intervalos de decoração do `ferrum-view`, e os leitores de LSP e de entrada, que convertem posições de fora e mantêm o `Result` de D13 para essas.

**Perdido.**
- *Ler D1 também como uma conferência de faixa.* Acrescentaria recusas que o cm6 não faz, cada uma uma diferença que nenhuma linha registra. Onde recusar é melhor que o cm6, é uma melhoria com referência própria: `state.imp.004` guarda o caso do `checkSelection`.

**Confiança.** Alta. **Reabre.** Uma chamada em que o cm6 indexa uma string com uma posição além do fim e dá um resultado que é um artefato do motor. Isso é D11 (c), não D1.

## 2026-11-27 · D17: uma posição que um range set guarda, e aritmética com um sentinela

*Decidido pelo consultor (a partir de Q158 do `ferrum-state`; a parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q157 a Q161"). Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D17 (emendada).*

**Pergunta.** D17 diz que todo comprimento e posição que o Ferrum guarda é no máximo `isize::MAX`, mas o seu panic nomeava só um texto e uma descrição de mudanças. Um range set também guarda posições. No `ferrum-state` um intervalo em 2^63 deu a volta ao ser convertido para `i64`. Um primeiro intervalo em `isize::MAX` estourou quando o builder subtraiu o `-1e9` do cm6, embora essa posição esteja dentro do limite.

**Decisão.**
- *O panic cobre também um range set.* Uma chamada que guardaria, num range set, um intervalo cuja posição está acima de `isize::MAX` dá panic nessa chamada, com uma mensagem própria do Ferrum.
- *Aritmética com um sentinela.* Onde o cm6 combina um valor guardado com um sentinela próprio (o ±1e9 de um range set) subtraindo para comparar, o código Rust compara, de modo que todo valor guardado dê o resultado do cm6.

**Por quê.**
- *O alcance da regra é o do seu motivo.* O motivo (nenhum valor guardado além do limite, para que todo cast posterior esteja na faixa) cobre um intervalo guardado exatamente como cobre um texto, e a enumeração no texto dela era mais estreita que o motivo.
- *A frase sobre aritmética presumia algo que não dizia.* "Dentro do limite a aritmética não é conferida de novo" presumia que todo operando está dentro do limite. Um sentinela somado a um valor guardado ou subtraído dele pode sair dele. Comparar em vez de subtrair dá o mesmo resultado e não precisa de conferência.

**Para os crates de cima.** As decorações do `ferrum-view` são range sets, então herdam as duas regras. O heightmap e o viewport dele vão encontrar o mesmo padrão de um valor guardado e um sentinela.

**Perdido.**
- *Um recorte (clip).* É silencioso.
- *Um limite em 1e9, o sentinela de fim do próprio cm6.* É uma recusa que o cm6 não faz, e `state.imp.006` elevaria esse limite em vez de recusar além dele.
- *Aritmética mais larga em toda parte.* Custa a toda operação, por valores que nenhum documento alcança.

**Confiança.** Alta. **Reabre.** Um crate cujas posições guardadas se combinem com um sentinela numa aritmética que não seja uma comparação (uma soma que é saída).

## 2026-12-05 · D17: um valor mais longo que uma chamada constrói no caminho até o seu resultado

*Decidido pelo consultor (a partir de Q187 do `ferrum-state`, depois de Q184; a parte do crate, com o raciocínio: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q186 e Q187"). Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D17 (emendada).*

**Pergunta.** D17 faz panic em "uma chamada que faria um texto ou uma descrição de mudança mais longo". Duas vezes um verifier achou uma chamada cujos argumentos e resultado estão dentro de `isize::MAX` mas que constrói um valor mais longo no caminho: `ChangeSet::apply`, com um documento entre duas mudanças (Q184), e `ChangeSet::of`, com uma parte da sua spec ou as partes compostas até uma delas (Q187). Nas duas vezes o `# Panics` da função nomeava só o resultado, e se D17 cobria o caso ficava para o leitor.

**Decisão.** D17 cobre isso em palavras. A chamada faz panic também quando o valor mais longo é um que ela constrói no caminho até um resultado dentro do limite, e o seu `# Panics` declara essa condição. O motivo dela agora nomeia por quê: o cm6 não consegue guardar um texto perto do limite e conta de modo inexato além de 2^53, então um intermediário além dele não tem resultado do cm6 a igualar.

**Até onde alcança.** Todo crate que constrói um valor em passos a partir de valores do chamador. No `ferrum-view`, um heightmap ou um conjunto de decorações construído em partes. Uma função que preferisse não fazer panic ali é uma melhoria com linha própria (`state.imp.022`, `.023`, ambas recusadas).

**Perdido.** Deixar cada caso para as perguntas do seu crate. Duas rodadas de perguntas sobre uma só leitura é o custo disso.

**Confiança.** Alta. **Reabre.** Um intermediário além do limite que um documento real alcance, ou um em que o cm6 dá um resultado exato.

## 2026-12-08 · D17: um passo além de um valor guardado no limite

*Decidido pelo consultor (a partir de Q191 do `ferrum-state`; a parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Fim do item 4: Q190, Q191 e suas linhas em aberto"). Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D17 (emendada).*

**Pergunta.** D17 dizia "a aritmética sobre valores guardados dentro desse limite não é conferida de novo". `Tree::decompose` soma 1 depois de cada filho, para a quebra de linha que viria depois dele, também depois do último filho. Num documento de exatamente `isize::MAX` bytes, um documento válido, esse passo estoura. Um build de release dá a volta (wrap) e nunca lê o resultado. Um build de debug faz panic.

**Decisão.** Nenhum passo da aritmética sobre valores guardados pode deixar a faixa do seu tipo para um valor no limite. Um passo além de um valor guardado é computado só onde é lido, ou comparado em vez de computado.

**Por quê.** A frase presumia que todo intermediário fica dentro do limite. Um passo além do último valor não fica. O Rust trata um estouro como erro de programa. Um build de debug é o build em que as aplicações testam, e ali é um panic que nenhum `# Panics` declara. É o raciocínio do caso do sentinela de 2026-11-27, aplicado a um passo de um.

**Até onde alcança.** Todo laço sobre filhos, linhas ou chunks que avança uma posição além de cada item. No `ferrum-view` isso é o heightmap e o viewport, que percorrem blocos e linhas até o fim do documento.

**Perdido.**
- *Aritmética mais larga ou com wrap.* Custa a toda operação, ou esconde o caso.
- *Ignorar builds de debug.* Isso deixa um panic no build em que toda aplicação embarcadora roda seus testes.

**Confiança.** Alta. **Reabre.** Um passo cujo valor precise existir além do limite para ser lido. Ele então precisaria de um tipo mais largo, e de decisão própria.

## 2026-12-12 · O texto de D9 depois da mudança do mantenedor

**Pergunta.** O mantenedor removeu "; os crates de fundação são MIT" de D9 em `.claude/rules/decisions.md` (7a1313c); `docs/foundation/ferrum-foundation.md` §6 D9 e `.claude/rules/rust-crates.md` Code 6 ainda diziam que os crates de fundação são MIT (Q199 do `ferrum-state`).

**Decisão.** Os dois textos agora dizem o que o D9 do mantenedor diz: um crate de fundação é MIT a menos que porte ou incorpore código Apache-2.0. O D9 de `ferrum-foundation.md` diz também que `THIRD-PARTY-NOTICES.md` guarda o aviso de toda obra que o repositório porta ou copia, o que agora inclui os dados Unicode (a Unicode License V3, acrescentada para a tabela derivada da UCD do `ferrum-state` e para o arquivo de teste de `state.imp.001`). Decidido pelo mantenedor (D9); integrado pelo consultor. Registro do resto de Q199: `docs/decisions/ferrum-state.md`, "The improvement delta's step 2".

**Confiança.** Alta: o texto segue a mudança do mantenedor palavra por palavra. **Reabre.** Uma nova mudança do mantenedor.

## 2026-12-12 · D2: a regra de clusters depois de `state.imp.001`

**Pergunta.** D2 dizia que os grapheme clusters seguem `@marijn/find-cluster-break`, portado, "até que a melhoria `state.imp.001` … substitua essa regra". Seu commit de código entrou (6c79c13), com os portões do piloto passando.

**Decisão.** D2 agora diz o que vale: os clusters são os extended grapheme clusters da UAX #29 (`unicode-segmentation` na versão que o `Cargo.lock` commitado guarda, Unicode 17.0), com o ajuste e a regra de `include_extending == false` de `state.imp.001`, atrás de uma só função; a regra do cm6 é o piso que a referência dessa linha altera com um patch. Decidido pelo consultor. É o segundo estado que a decisão confirmada de 2026-11-13 planejou (primeiro a regra do cm6, depois a regra Unicode como melhoria), então não há rascunho. Registro: `docs/decisions/ferrum-state.md`, "The pilot of `state.imp.001`".

**Confiança.** Alta. **Reabre.** Uma passagem além do Unicode 17.0 (`state.imp.024`), que reescreve a versão.

## 2026-12-15 · D13: um valor deixado por um panic capturado não é usado de novo por nenhum lugar que captura (Q230 do `ferrum-state`)

*Decidido pelo consultor (Q230 do `ferrum-state`, levantada pelo verifier `delta/P1`). Texto que obriga: `.claude/rules/decisions.md` D13, sua última frase; para o `ferrum-state`, `docs/parity/ferrum-state/design.md` §5. A entrada do crate, `docs/decisions/ferrum-state.md` "Q230", guarda o raciocínio.*

**Pergunta.** D13 faz o `ferrum-view` e as superfícies capturarem um panic e seguirem em frente. Q230 mostrou que um `TextIterator` cujo `next` deu panic dentro de um caractere, uma vez capturado o panic, fica com seu offset movido e sua posição desatualizada, e que chamadas posteriores sobre ele dão panic onde nenhum texto diz que podem dar. O que um lugar que captura pode usar depois da captura?

**Decisão.** Um lugar que captura não usa de novo nenhum valor que a chamada que deu panic estava mutando (um cursor, um builder, uma estrutura que a chamada estava atualizando). Ele segue a partir de valores que a chamada não alcançou, entre eles o estado antes da chamada (D6).

**Por quê.** O Rust não dá a esse valor nenhum estado especificado, só segurança de memória: `&mut T` não é `UnwindSafe`, e alcançá-lo depois da captura exige `AssertUnwindSafe`, a asserção do próprio capturador. O equivalente no cm6 é um objeto JavaScript deixado no meio de uma atualização por uma exceção, sobre o qual o cm6 também não promete nada. Os estados imutáveis de D6 não são tocados por um panic, então o estado antes da chamada é sempre um lugar sólido de onde seguir. A regra importa mais para o `ferrum-view`, cujas estruturas de view (viewport, height map, caches) são atualizadas no lugar: seu design deve dizer quais delas uma captura reconstrói ou descarta.

**Perdido.** *Segurança diante de exceções para todo tipo `&mut` da fundação.* Todo passo no lugar teria de ser ordenado para que um panic deixe um valor consistente, para nenhum chamador que o cm6 tenha e com custo em todo cursor e builder; a garantia também teria de ser provada, por uma checagem que leia todo caminho de mutação.

**Confiança.** Alta. **Reabre.** Um consumidor que precise reusar um valor depois de um panic capturado, o que tornaria a segurança diante de exceções desse valor uma decisão própria.

## 2026-12-19 · D7 e D8 confirmadas

*Decidido pelo consultor, confirmado pelo mantenedor: D8 como redigida, D7 como redigida com duas observações (as palavras dele: `dev/maintainer/instructions/2026-12-19-d7-d8-confirmacao.md`). Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D7 e D8; [`docs/foundation/ferrum-foundation.md`](../foundation/ferrum-foundation-ptbr.md) §6 e §7. O raciocínio das duas respostas, suas alternativas, a confiança e o que as reabre: [`docs/decisions/ferrum-view.md`](ferrum-view-ptbr.md) "Disposições de S1 (2) (S1 dispositions (2))"; as disposições que elas liberam: o mesmo arquivo, "Disposições de S1 (5) (S1 dispositions (5))".*

**Pergunta.** As primeiras iterações de D7 (o que substitui as classes CSS, os atributos e os temas do cm6, e quem aplica uma aparência) e de D8 (quem é dono do que uma entrada faz, por qual caminho uma superfície a entrega, o que o núcleo expõe para acessibilidade), redigidas em 2026-12-19 para o mantenedor.

**Decisão.** Os textos dos rascunhos, sem mudança, em [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md). As duas observações do mantenedor sobre D7 não mudam nenhum dos textos; ficam guardadas assim.
1. *Um motor de CSS, não adotado, mantido como possibilidade.* A terceira alternativa do rascunho (cascata, especificidade e estilo computado no núcleo) fica fora de D7. Ela é registrada em [`ferrum-foundation.md`](../foundation/ferrum-foundation-ptbr.md) §7, entre as possibilidades para depois da fundação, como um front end de CSS (escrito para o Ferrum ou uma biblioteca existente) que produz os temas ou estilos tipados de D7 ao lado deles, para uma aplicação que carregue temas e snippets escritos em CSS. Uma restrição mantém essa porta aberta agora, sem custo: as propriedades tipadas de D7 usam os nomes de propriedade do CSS, com valores para os quais os valores do CSS para a propriedade se mapeiam (escrito para o S5 em `docs/parity/ferrum-view/plan.md`, "Decisions this stage takes"). Os specs de tema do cm6 já usam os nomes de propriedade do CSS, então a restrição é também o que mantém a API familiar para um desenvolvedor de cm6.
2. *Os três modos do primeiro consumidor* (leitura, live preview, fonte, como o Obsidian os tem). Eles são registrados em [`ferrum-foundation.md`](../foundation/ferrum-foundation-ptbr.md) §7, na linha dos crates de linguagem, como o que o primeiro consumidor oferecerá.

**Por que as observações não mudam nenhum texto.**
- *O motor de CSS.* As razões pelas quais ele perdeu continuam valendo: seria grande, seu comportamento seria invenção do Ferrum e não do cm6, e o núcleo ainda precisaria de uma superfície para medir o texto. O mantenedor pede apenas que ele não desapareça. Uma linha de registro de `raw/improvements.jsonl` é para um modo de ser melhor que o comportamento do cm6; esta é outra camada sobre D7, sem resultado do cm6 para comparar, então o lugar dela é a lista de possibilidades posteriores que o mantenedor lê. Onde ele moraria (o núcleo, um crate próprio, um auxiliar de superfície) é decidido se for retomado: um front end que compila CSS nos valores de D7 não precisa do núcleo senão desses valores.
- *Os três modos.* O cm6 não traz nenhum deles: `mirrors/cm6/lang-markdown/src` não tem nenhuma decoração, e o mais próximo no cm6 é o dobramento, que esconde um intervalo atrás de um widget de marcador (`mirrors/cm6/language/src/fold.ts`, `Decoration.replace`). O Obsidian construiu o Live Preview sobre o próprio cm6 (conhecimento público, não verificável aqui: o código do Obsidian é fechado). O que ele precisa do motor está no escopo do cm6 e portanto no da fundação (D10): decorações de substituição que escondem sintaxe, widgets inline e de bloco que desenham a forma renderizada, intervalos atômicos que o cursor pula, a seleção de cada atualização (para mostrar a sintaxe onde o cursor entra), a faceta `editable` e o `readOnly` do estado (para um modo de leitura construído sobre a mesma view), e alturas de linha que variam com os estilos do texto de uma linha (um título). Esconder um intervalo no modo fonte, como o id de uma nota, é a mesma decoração de substituição e o mesmo intervalo atômico; se o id está no texto (onde cópia, busca e desfazer o veem) ou fica fora dele é escolha da aplicação. Um consumidor que não usa nada disso não paga nada por isso: a view calcula decorações só a partir dos valores de faceta que uma extensão dá (`mirrors/cm6/view/src/docview.ts` `updateDeco`), como o cm6. Os modos em si são uma extensão sobre a fundação, no `ferrum-markdown` ou na aplicação, decidida quando esse crate for planejado.

**O que as observações mudaram, no `ferrum-view`.** As unidades que decidem quais widgets sobrevivem a um redesenho (`TileCache`, `TileUpdate.preserve`, `forward`, o `destroy` de um tile de widget) ficam no chunk de renderização como `CONTRACT`, onde o texto do rascunho para `buildtile.ts` tinha descartado inteiro o "DOM reuse": os embeds e as imagens de um live preview dependem de o cm6 manter um widget cujo `eq` vale em vez de reconstruí-lo (Q29). O cartão do S2 pede linhas cuja altura um tema muda; o item de D4 no S5 nomeia alturas por linha.

**Confiança.** Como nos rascunhos: D7 alta nas classes e na aparência aplicada pela superfície, média-alta no formato tipado; D8 alta na posse e no abandono do caminho do DOM, média-alta no formato do protocolo, média na acessibilidade. Alta em que as observações não mudam nenhum dos textos.

**Reabre.** Como em "Disposições de S1 (2)". Para a possibilidade do CSS: uma aplicação que precise de folhas de estilo escritas em CSS, ou um tema de um pacote espelhado que o formato tipado não consiga expressar (encontrado no S5), o que a devolve ao mantenedor.

## 2026-12-27 · D15: o domínio de um interno é o que o próprio código do cm6 lhe dá (Q173 de `ferrum-view`)

*Decidido pelo consultor, numa chamada sobre as perguntas de sobreviventes de `ferrum-view`. Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D15.*

**Pergunta.** `HeightMap.applyChanges` (`mirrors/cm6/view/src/heightmap.ts:192`) pula duas consultas que dão a mesma linha para toda lista de intervalos mudados que os chamadores do cm6 constroem (em ordem, disjuntos). Numa lista fora de ordem, um teste em Rust através de `__test` poderia fazer o pulo mudar o resultado. Uma lista assim é um caso que o Ferrum precisa dar?

**Decisão.** D15 ganha uma cláusula: um membro exposto só através de `__test` toma os valores que o próprio código do cm6 lhe dá (o pacote dele, um pacote espelhado que o chama, os testes do cm6). Uma fixture que passe outro valor é listada e não reexecutada, uma diferença só ali não é caso, e a forma em Rust pode supor o domínio.

**Por quê.** Nenhuma aplicação pode chamar um interno, e `__test` existe só para que os próprios testes do cm6 rodem fora do crate. Um valor que só uma chamada forjada constrói não é entrada que um chamador encontre. D12 não o alcança, já que sua razão são os tipos do JavaScript; esta é o mesmo tipo de regra com sua própria razão, e vale em todo crate.

**Perdido.** Um domínio enunciado na linha de um só item, o que deixaria cada crate perguntar de novo. Especificar o resultado do cm6 em todo valor, o que faria o Ferrum igualar o cm6 fora das próprias invariantes do cm6.

**Confiança.** Alta. **Reabre** se um pacote espelhado chamar um interno com valores que o próprio pacote dele nunca lhe dá: esses valores entram no domínio.

## 2026-12-30 · D13: o que um lugar que captura pode repassar, e destrutores (Q3 de `ferrum-view`)

*Decidido pelo consultor na chamada 2 de S5 de `ferrum-view`. Texto que obriga: [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D13, suas duas últimas frases e sua razão; [`docs/foundation/ferrum-foundation.md`](../foundation/ferrum-foundation-ptbr.md) §7, a linha "Facade". A entrada do crate, [`docs/decisions/ferrum-view.md`](ferrum-view-ptbr.md) "2026-12-30 · S5 call 2 (1)", guarda o design da view.*

**Pergunta.** A regra de D13 de 2026-12-15 diz que um lugar que captura não usa de novo nenhum valor que a chamada que entrou em panic estava mutando. `ferrum-view` precisa portar os catches do cm6, e dois deles fazem exatamente isso: o valor de um plugin que caiu é entregue ao próprio `destroy` dele (`mirrors/cm6/view/src/extension.ts:250`), e a própria view, no meio de uma atualização, continua sendo usada. Q3 também achou que duas falhas encerram o processo mesmo onde o Ferrum captura: um panic num destrutor enquanto outro desenrola, e uma alocação que falha.

**Decisão.** Dois valores ficam fora da regra: um cujo estado depois de um panic o design do próprio crate especifica (a view: `docs/parity/ferrum-view/design.md` §1.3), e um valor de um tipo de uma aplicação que o cm6 entrega à própria limpeza da aplicação. Nenhuma implementação de `Drop` de um crate da fundação tem um ponto de panic próprio nem chama código fornecido por uma aplicação além de soltar o que guarda. A documentação da fachada nomeia o que encerra o processo.

**Por quê.** A razão da regra é que o Rust não dá a um valor deixado no meio de uma mutação nenhum estado especificado. Onde o próprio código do crate especifica o estado (os campos da view seguem a ordem das instruções do cm6, seus blocos `finally` viram guardas, e uma reconstrução que código de aplicação possa interromper só é armazenada quando inteira), a razão não vale. O valor de um plugin é da aplicação: em que estado o próprio panic dele o deixou é coisa que a aplicação sabe, e o cm6 chama o `destroy` dele para deixá-lo limpar, o que é observável (o log do plugin). Um panic dentro de um destrutor durante o desenrolar aborta (a sonda de 2026-12-16), então um `Drop` que rodasse o código de uma aplicação, ou pudesse entrar em panic, transformaria um panic capturado numa sessão perdida.

**Perdido.** *Um `Drop` da view que chame o `destroy` dos plugins*, a limpeza idiomática em Rust: rodaria código de aplicação durante o desenrolar. O próprio cm6 nunca chama `destroy` numa view descartada sem `destroy` (coleta de lixo), então nada do cm6 falta.

**Confiança.** Alta. **Reabre.** Um design que precise do código de uma aplicação no drop de um valor; um panic num destrutor que uma versão posterior do Rust já não transforme em abort.
