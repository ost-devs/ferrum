> Tradução para leitura de `docs/decisions/method.md` (commit `3fede1a`). O original em inglês é o que vale.

# Decisões: method

Decisões sobre o método: como o trabalho é especificado, implementado, conferido, decidido e registrado ([`docs/workflow/`](../workflow/README-ptbr.md)). Cada entrada traz a pergunta, a decisão, os motivos, as alternativas que perderam, a confiança e o que a reabriria; o texto que obriga em si está onde a entrada diz ([`docs/decisions/README.md`](README-ptbr.md)). Mais antigas primeiro; uma decisão que substitui uma anterior diz qual, e a entrada anterior permanece.

## 2026-11-08 · quem produz traz fatos e perguntas; o consultor deriva as decisões

*decidido pelo consultor, confirmado pelo mantenedor; registrado no commit `5b074d1`.*

Perguntas (levantadas pelo mantenedor, 2026-11-08):
1. As opções anexadas a toda pergunta fazem do consultor um escolhedor em vez
   de um decisor?
2. Por que o orquestrador propõe as disposições (e o esboço) para o consultor
   aprovar?
3. Os arquivos carregados por agentes devem continuar apontando para o branch
   bad-start, agora que o workflow é construído a partir dele?
4. Onde mora a instrução para levantar perguntas?

Decisões:
1. Uma pergunta traz o que foi encontrado, por que está em aberto, os fatos e
   consequências que pesam sobre ela, o que ela bloqueia e quem a levantou; sem
   opções, sem recomendação. O formato mora no novo CLAUDE.md, que toda sessão e
   todo subagente carrega, já que qualquer um deles pode levantar uma pergunta;
   [`docs/workflow/README.md`](../workflow/README-ptbr.md#3-decisões) §3, o cartão do spec-auditor e a skill do orquestrador apontam
   para ele. Os pesquisadores relatam várias possibilidades como fatos com
   consequências e nunca recomendam uma.
2. Quem produz (o orquestrador, os workers, os pesquisadores) nunca propõe uma
   resposta. O S1 reúne os fatos de toda linha do inventário (does, platform,
   used_by) e o consultor deriva as disposições, conferindo a premissa de todo
   DROP contra o cm6. O projeto do crate (implementation-plan.md, incluindo
   traits de contrato e fakes) é escrito pelo consultor no S5 a partir dos fatos
   de contracts.md, hazards.md (agora com fatos por throw) e stack.md. A tabela
   de idiomas JS->Rust guarda só o que precisa valer, não um cardápio de "forma
   usual em Rust". Mudanças de método chegam ao consultor como aprendizados que
   põem o método em dúvida, não como mudanças sugeridas.
3. Uma proibição é escrita só para o que um agente plausivelmente faria na sua
   tarefa (novo [`.claude/rules/writing.md`](../../claude/rules/writing-ptbr.md) "Agent-loaded files" 3). bad-start é
   removido das regras, das definições de agentes, das skills, dos roteiros do
   workflow, das ferramentas e de ferrum-foundation.md §5;
   docs/foundation/bad-start-quarry.md é apagado (o próprio texto dele dizia que
   o workflow tinha tomado o que valia). Mantidas: as citações de evidência em
   [`docs/workflow/learnings.md`](../workflow/learnings-ptbr.md) (um registro, não uma instrução) e a conferência cruzada
   de completude do ferrum-state em specification.md §1/§8, lida pelo verifier só
   depois de as linhas existirem e terminando quando a especificação do
   ferrum-state for aprovada.
4. As perguntas em aberto Q1-Q3 devem ser reescritas no novo formato (arquivo de
   progresso).

Motivos:
- Ancoragem: um cardápio enquadra o problema e suas premissas; aprovar uma
  resposta pronta é mais fraco que derivar uma, e um DROP errado passa pela
  conformidade em silêncio. Exemplo encontrado: as três opções de Q4 supunham
  que a referência é um commit do main; nenhuma perguntou sobre versões
  publicadas, o que se mostrou importar (b9f1dbe).
- O que quem levanta a pergunta tem e que o consultor não reconstrói barato são
  os fatos que leu, o que o novo formato mantém ("Bears on it"); as alternativas
  o consultor constrói ele mesmo, e todo commit de decisão já as lista.
- Evidência de que o consultor não precisa de cardápios: Q3 veio sem opções e
  três execuções independentes do consultor a levantaram (teste de 2026-11-07).
- Nomear um branch que um agente nunca encontraria é apontá-lo para lá.

Alternativas e por que perderam:
- Manter opções, acrescentar "considere opções além destas": o enquadramento
  continua.
- Opções num campo separado, lido depois de decidir: um agente lê o arquivo
  inteiro de uma vez.
- O orquestrador continua propondo disposições, o consultor amostra: amostrar é
  mais fraco exatamente na classe de erro escondido (DROP).
- Remover também a conferência cruzada do bad-start: perde uma rede contra
  comportamentos esquecidos do cm6, ao custo de uma menção lida depois do fato;
  mantida com a concordância do mantenedor.

Confiança: alta. Reabrir se perguntas sem opções chegarem ambíguas o bastante
para que o problema errado seja decidido, ou se o contexto do consultor não
conseguir guardar os fatos do S1 de um pacote grande (medir no ferrum-view).

O item da intenção e a definição do consultor foram mudados com a aprovação do
mantenedor numa sessão do consultor, 2026-11-08.

## 2026-11-08 · dev/ptbr é fechado aos agentes e mantido em dia por um agente tradutor

*decidido pelo consultor; registrado no commit `4483420`.*

Pergunta (mantenedor, 2026-11-08): as traduções em dev/ptbr/ são só para leitores
humanos; nenhum trabalho deve lê-las, e elas devem se atualizar sozinhas,
inclusive os documentos novos, com um agente Sonnet.

Decisão:
- Mecanismo, não só texto: [`.claude/settings.json`](../../claude/settings-ptbr.md) nega Read e Edit em
  /dev/ptbr/**. Segundo a documentação do Claude Code (permissions.md,
  settings-reference.md) isso esconde os arquivos dos resultados de Grep/Glob e
  bloqueia Read, Edit e os comandos de arquivo do Bash que ele reconhece, para
  toda sessão e todo subagente. Uma linha em CLAUDE.md cobre o que a negação não
  vê (um `grep -r .` puro no Bash).
- Um hook SessionStart roda .claude/hooks/ptbr_sync.py: sem IA, compara o commit
  do cabeçalho de cada tradução com o histórico do seu original; se algo está
  faltando, desatualizado ou órfão, inicia, em segundo plano, `claude -p --agent
  translator --model sonnet --setting-sources user` (a definição do agente
  passada inline com --agents, já que essa flag também esconde os agentes do
  projeto). Deixar de fora as configurações do projeto levanta a negação só para o
  tradutor e impede o hook de recursar. O agente traduz só o diff (o arquivo
  inteiro quando é novo) a partir do original commitado; o script verifica os
  cabeçalhos, regenera a tabela do índice e commita só os caminhos das
  traduções. Um arquivo de lock impede execuções paralelas.
- Escopo (o mantenedor pediu também todo documento novo): todo .md rastreado mais
  .claude/settings.json, exceto mirrors/, dev/, docs/progress/, docs/parity/
  (estado do trabalho), crates/*/src/README.md (muda com o código), código, e
  textos legais (LICENSE-*, THIRD-PARTY-NOTICES.md: uma tradução não tem força
  legal).
- writing.md não diz mais que as traduções são atualizadas só quando pedido.

Alternativas: instrução só em texto (perdeu: os agentes encontram os arquivos em
toda busca, como observado nesta sessão); um hook PreToolUse que isenta o
tradutor por agent_type (perdeu: não consegue filtrar os resultados de um Grep
no repositório inteiro, o que a negação faz); o modelo fazendo o commit
(perdeu: um script faz commit de forma determinística com caminhos explícitos).

Confiança: alta na negação (comportamento documentado); média na execução em
segundo plano até ser observada em uso. Reabrir se o tradutor deixar passar
arquivos ou se a negação vazar traduções para os resultados de busca.

## 2026-11-08 · os arquivos src/README.md dos crates também são traduzidos

*decidido pelo mantenedor; registrado no commit `2ff4f30`.*

Pergunta (mantenedor, 2026-11-08): o escopo da tradução automática deixou de fora
crates/*/src/README.md porque eles mudam a cada mudança de código. O critério do
mantenedor é a relevância para um desenvolvedor brasileiro que lê o Ferrum, não a
frequência de mudança. Esses arquivos são a lista viva do que cada crate contém,
item por item, de que tal leitor precisa; mudanças frequentes custam pouco
(execuções do Sonnet só sobre o diff). Agora estão incluídos.

Mantidos de fora pelo mesmo critério: docs/progress/ e docs/parity/ (estado do
trabalho e dados de especificação escritos para agentes), mirrors/, código,
textos legais. Reabrir se o mantenedor achar esses relevantes para os leitores.

dev/ptbr/README.md ainda lista a exclusão antiga; os agentes são impedidos de
acessar essa pasta, então o mantenedor edita essa linha.

## 2026-11-08 · o agente tradutor roda em esforço medium

*decidido pelo consultor, confirmado pelo mantenedor; registrado no commit `9e9849e`.*

Pergunta do mantenedor, 2026-11-08: o esforço do tradutor deve ser fixado para
que ele não gaste mais que o necessário (medium)?
Sim: o padrão não é garantido. O alias 'sonnet' pode resolver para um modelo
cujo padrão é high (documentação do Claude Code, model-config.md: só os modelos
5.5 têm medium como padrão), e um nível salvo nas configurações do usuário
poderia aumentá-lo. Traduzir diffs curtos sob regras de forma fixas não precisa
de raciocínio mais profundo, então mais esforço só gasta cota. Fixado onde cada
caminho de lançamento o lê: o frontmatter (effort: medium), a definição inline
de --agents e --effort na chamada claude -p, e CLAUDE_CODE_EFFORT_LEVEL=medium no
ambiente dela, que se sobrepõe a toda outra fonte.

Confiança: alta. Reabrir se as traduções mostrarem erros que mais esforço
corrigiria.

## 2026-11-09 · revisão do método antes da primeira execução

*decidido pelo consultor, confirmado pelo mantenedor; registrado no commit `a3b36a9`.*

Perguntas (a revisão do mantenedor de 2026-11-09, mais o que a revisão achou):
1. Agentes e documentos nomeiam "o consultor" sem dizer que é o agente
   `consultant`.
2. Com o consultor escrevendo o projeto do crate, onde vai uma escolha de projeto
   com diferença observável, o que um contrato de erro precisa dizer, e o que
   acontece com uma oportunidade nativa de impacto observável? Os produtores
   devem receber a análise do consultor para reunir fatos melhores?
3. O orquestrador sabe que precisa refixar os mirrors conforme a decisão de
   versão publicada (b9f1dbe), e os documentos ainda dizem "o commit fixado"?
4. Um tamanho fixo de cartão (cerca de 120 linhas) é o limite certo?
5. O que torna observável "cada agente recebe o que precisa, nem menos nem mais",
   enquanto o orquestrador mantém uma visão ampla?
7. As entradas D1-D9 em aberto de ferrum-foundation.md §6 traziam recomendações
   e cardápios de opções; §4.2 trazia disposições preliminares para view.
8. Quem segue as regras de teste, e o que dizer dos testes unitários dentro de
   src/?
9. O espelho da documentação do Claude Code é atualizado, mas nada aponta para
   ele; ninguém reconfere o README §8 quando o Claude Code muda.
10. Rodar o S1 do próximo crate durante o S2-S5 deste crate, e a especificação do
    próximo crate durante a implementação deste.

Decisões:
1. CLAUDE.md, ferrum-foundation.md §6 e a intenção (esclarecimento aprovado pelo
   mantenedor) nomeiam o agente `consultant` e sua definição.
2. specification.md §7: uma escolha de projeto que muda comportamento observável
   ou API pública é um desvio, registrado na linha do item ou em decisions.md
   (citável), apontado pelo plano, redigido como rascunho para o mantenedor se
   for uma primeira iteração de D1-D10; um contrato de erro declara o que um
   chamador Rust observa onde o cm6 lança e como um teste confere; uma
   oportunidade nativa com impacto observável é um desvio assim. Sem skill de
   análise separada para os produtores: CLAUDE.md "Bears on it" agora pede os
   fatos de que o consultor raciocina (por que o cm6 faz assim, com evidência; o
   que é observável; quem depende, com os valores que passa). README §3: o projeto
   em Rust é uma decisão quando visível fora de um módulo; escolhas privadas que
   não mudam nada observável são do implementador (também rust-crates.md Code 8).
3. specification.md S0 dá os comandos (npm view, pin do /mirrors), a
   re-resolução de dependências (mirrors.md "Dependency pins") e o commit; §1
   nomeia a versão em vez de "o commit fixado". O consultor não pode escrever em
   mirrors/ (hook), então a refixação é do S0.
4. O limite do cartão vira um critério: o que o worker precisa para fazer sua
   atribuição sem os roteiros, nada que ele não possa usar.
5. Todo worker que roda por cartão relata o que consultou fora do cartão e o que
   não usou (CLAUDE.md "Reporting from a card"); o orquestrador registra os dois
   e a retrospectiva os transforma em mudanças nos cartões (README §5, §7). O
   orquestrador lê ferrum-foundation.md §1-§2 no início (ferrum-run), para o
   propósito por trás dos fatos que reúne.
7. As entradas D em aberto declaram a pergunta e só fatos preliminares; o §4.2 de
   view diz o que cada arquivo contém, não sua disposição; "tree-sitter é a
   escolha declarada" virou "o backend considerado até agora".
8. As regras de teste ficam em rust-crates.md, que carrega para todos que tocam
   crates/. Testes unitários em src/ nunca levam `// covers:`; um comportamento
   só é coberto em crates/<crate>/tests/ (regra, implementation.md §3 passo 4,
   conformance G2). A linha duplicada em implementation.md §5 é removida.
9. CLAUDE.md "Outside sources": fontes espelhadas são lidas em mirrors/, não na
   web. README §8: no início de cada etapa o orquestrador compara `claude
   --version` com a versão verificada e reverifica as restrições contra o mirror
   quando diferem. Sem agente dedicado.
10. Um crate e uma etapa por vez (README §1; a frase de sobreposição do S1
    removida de specification.md §9). Uma capacidade encontrada depois faltando
    num crate em conformidade passa de novo pelas etapas desse crate.
Também: learnings.md apontava para o bad-start-quarry.md apagado; a descrição da
definição do consultor é alinhada às decisões confirmadas (aprovado); uma lacuna
do check_refs com mirrors de páginas é anotada no arquivo de progresso.

Motivos:
- 2: o consultor decide, mas um desvio precisa continuar citável pelas anotações
  e visível à conformidade (G1, G6); enterrá-lo num plano o tornaria silencioso.
  Fatos em CLAUDE.md chegam a todo produtor de um só lugar; uma skill separada
  duplicaria isso e puxaria os produtores a julgar.
- 4/5: uma contagem de linhas é um proxy que pode cortar o que um worker precisa;
  os relatórios medem a lacuna real dos dois lados.
- 7: as recomendações ancoravam o consultor exatamente nas decisões de maior
  impacto; os fatos foram mantidos, rotulados como preliminares.
- 9: o mirror é local e atual; um gatilho por versão faz o README §8 continuar
  verdadeiro sem um novo agente a manter.
- 10: estágios sobrepostos rodam o posterior com um método não refinado, exigem
  as decisões de dois consultores de uma vez e complicam os pins de versão; o
  mantenedor pesa a correção mais que a velocidade.

Alternativas e por que perderam:
- 2.1 skill de análise para os produtores: duplica o CLAUDE.md, convida um
  enquadramento pré-decidido.
- 9 agente claude-code-researcher dedicado: necessidade ocasional; um Explore
  sobre o mirror a atende. Reabrir se perguntas sobre o Claude Code se repetirem.
- 10 manter a sobreposição: mais rápido, mas cada sobreposição é uma etapa rodada
  com um método ainda não refinado pela etapa anterior.

Confiança: alta em 1-5, 7, 8; média-alta em 9 e 10. Reabrir 10 se esperar entre
crates virar o gargalo e as retrospectivas mudarem pouco.

O mantenedor confirmou duas partes numa sessão do consultor, 2026-11-09: o
esclarecimento da intenção (decisão 1) e o alinhamento da descrição da definição
do consultor. Todo o resto é decisão do consultor.

## 2026-11-10 · esforço dos workers fixado em high; alavancas de custo para crates maiores (M1, M6)

*decidido pelo consultor; registrado no commit `f46a943`.*

Pergunta M1 (mantenedor): o Opus em medium nos workers daria o mesmo resultado a
menor custo, com a qualidade prevalecendo?
Pergunta M6 (mantenedor): o método pode ficar mais eficaz para crates maiores,
como @codemirror/view?

Decisão M1. Toda definição de worker e de pesquisador fixa effort: high (o
translator continua medium; o consultor já é high). O orquestrador não passa
parâmetro de esforço. Um papel só muda para outro nível numa execução pareada (a
mesma atribuição nos dois níveis, comparada por um verifier contra linhas
verificadas, tokens registrados); verifier e conformance-checker continuam em
high. A primeira execução pareada é o spec-auditor no chunk rangeset no S6, contra
a saída em high do S2 de 479aa74.

Motivos. (1) Não existe comparação (W23: as duas execuções em medium tinham
tarefas diferentes). (2) Uma omissão de um auditor é um erro escondido: a
conformidade compara com as linhas, então um comportamento faltando passa em
silêncio; W18 mostra que auditores de chunk em high ainda deixaram passar pontos
de throw e tags. (3) A documentação do Claude Code (model-config.md "Choose an
effort level") põe high em "trabalho em que a verificação importa ou casos
limite são prováveis" e diz que níveis mais baixos testam menos casos limite e
verificam menos, que é o que o S2 existe para fazer; parte da economia do medium
é plausivelmente menos conferências, não pensamento mais barato (dedução). (4)
Workers sem esforço fixado rodavam no nível da sessão, e as configurações de
usuário do mantenedor põem o Opus 5.5 em medium, então uma sessão nova sem /effort
high teria rodado o verifier do S4 e todo worker seguinte em medium em silêncio;
o parâmetro de esforço por criação da ferramenta Agent sobrepõe a definição do
mesmo modo. Fixar remove os dois caminhos silenciosos.
Alternativas: medium agora para todos os workers (rejeitada: sem evidência, erros
escondidos, a qualidade prevalece segundo o mantenedor); medium só para papéis
mecânicos (rejeitada por ora: nenhum dos papéis é mecânico o bastante para que
sua omissão se revele sozinha; o implementer é o mais próximo e é medido na sua
etapa); deixar a herança (rejeitada: variável não controlada).
Confiança: alta para fixar; a pergunta do medium está aberta por projeto.
Reabre: uma execução pareada em que o medium não deixe de achar nada que a
execução em high achou e não escreva nenhuma linha errada.

Decisão M6. Premissa corrigida: inventory.cjs em view 6.43.15 dá 332 linhas
(state 264); 13 dos 35 arquivos não têm linha (a maquinaria do DOM e
viewstate.ts), então a extrapolação de 12M por linhas de código não é o custo
esperado; o S1 escala com as linhas (~1,1M, dedução), o S2 com os itens no
escopo e os helpers que eles alcançam, conhecidos depois das disposições do S1 de
view. Nenhum passo que produz ou confere evidência é encurtado (specification.md
§10 permanece). Alavancas em vigor: uma ferramenta compartilhada do checador do
TypeScript para used_by (três chunks escreveram cada um a sua; dois usaram grep
com falhas conhecidas: qualidade e repetição); o arquivo de progresso registra o
que cada passo achou na saída de um passo anterior, para que a retrospectiva
diga quais passos se pagam (alimenta também M4). Espera o S0 de view: a
estimativa depois das disposições do S1, e como os valores de referência são
produzidos para itens que precisam de um EditorView.
Suposição sobre os desejos do mantenedor: o custo nunca é cortado reduzindo
cobertura ou verificações ("a qualidade deve prevalecer"); se ele aceitasse
amostragem, seria decisão dele.
Confiança: média-alta. Reabre: contagens de achados por passo mostrando um passo
que não acha nada ao longo de um crate.

## 2026-11-10 · critério para as tags de decisão (deps), reaplicado a todo comportamento (M3)

*decidido pelo consultor; registrado no commit `0cab8fb`.*

Pergunta (M3, docs/progress/ferrum-state.md; learnings W19; verification.md
semente 4101 V5, O1): o cartão do spec-auditor e specification.md §5 não davam
critério para os `deps` de um comportamento. Os auditores do S2 marcaram D1 só
onde uma fixture não ASCII mostrava um efeito; o S3 corrigiu 97 linhas sob uma
regra do briefing do orquestrador ("entrada ou resultado inclui uma posição, um
comprimento ou um deslocamento do documento"), que nenhuma decisão introduziu. A
semente 4101 achou 16 dos 92 comportamentos dos seus 28 itens sem D1 sob essa
regra, 7 marginais, e um D2 faltando. Bloqueia: o passo de correção do S4 e o
cartão do próximo crate.

Decisão.
1. specification.md §5 item 2 "Decision tags": uma tag diz que alguma resposta à
   decisão muda o que o comportamento afirma. Testes por tag: D1 = pôr um
   caractere astral no texto que o comportamento lê ou do qual suas entradas
   foram construídas; marcar se um número ou resultado afirmado difere em bytes
   UTF-8 ou chars em vez de unidades de código UTF-16; não para números só
   carregados sem relação com texto, nem para afirmações sobre identidade, ordem
   ou vazio. D2 = divisão de linhas, contagem de quebras, números e limites de
   linha, reinserção de separadores, limites de clusters de grafemas. D6 =
   identidade observável, reuso, compartilhamento, mutação compartilhada ou
   estado global. D5 = alvo ou assinatura de comando; D3/D4/D7/D8 só quando o
   código mostra. Na dúvida, marcar.
2. §5 item 3: as fixtures que cada tag exige (astral para D1; cada separador
   relevante ou cluster de vários pontos de código para D2).
3. §8 item 1: uma conferência mecânica de que todo comportamento D1/D2 cita uma
   fixture assim; §8 item 2: a amostra confere as tags nos dois sentidos.
4. §8 item 4: uma divergência de uma regra aplicada a toda linha é corrigida em
   toda linha que a regra cobre, não só nas linhas amostradas.
5. Apêndice A: o cartão leva os testes de tag literalmente (condensar a §5 é
   como o critério se perdeu).
6. Para o ferrum-state: todos os 885 comportamentos são re-marcados antes da
   semente 2, um spec-auditor novo por chunk, com arquivos de mudança, as
   fixtures faltantes acrescentadas, as contagens de escala de Q41-Q44
   recalculadas (passos no arquivo de progresso M3).

Motivos. Quem lê `deps`: (a) §5 item 3, que exige uma fixture não ASCII para cada
comportamento marcado; é a única proteção contra uma conversão de unidade errada
mas nunca exercida, um erro que a conformidade não vê porque o G4 reproduz só as
fixtures que existem; (b) o portão de implementação (implementation.md §1),
grosseiro na prática, já que D1 precede todo o código do ferrum-state; (c)
evidência para D1/D2/D6 (Q41-Q44 citam contagens de tags). Para (a) e (c) o que
importa é se a unidade muda o que o comportamento afirma. Uma fixture não ASCII
não faz sentido para números sem texto por trás e para afirmações de identidade
ou de ordem, e o código de conversão vive onde o texto é medido. Medido em
6ec392d: 67 das 209 linhas D1 não citam fixture astral, 39 das 125 linhas D2
nenhuma com CR ou U+2028, então a regra de cobertura tampouco era imposta; a
nova conferência da §8 torna essa lacuna visível. Reaplicar a todas as linhas:
16 de 92 comportamentos amostrados é uma taxa sistemática (cerca de 17%);
corrigir as linhas sorteadas deixaria da ordem de 150 linhas erradas que uma
semente limpa posterior poderia passar por sorte. Verificado: findColumn devolve
deslocamentos UTF-16 avançando por findClusterBreak (column.ts:24-32), então
findColumn.B7-B9 são D1 e B8 também é D2; F0372 insere "B😀" (toB 4) e "\r\nC"
(texto inserido ["", "C"]), então iterChanges.B2 é D1 e D2.

Alternativas. (i) Manter a regra do S3: mecânica, mas marca todo comportamento
cujos valores guardam uma posição (identidade do resultado de EditorSelection.map,
RangeSet.update devolvendo o mesmo conjunto), exigindo fixtures sem sentido,
inflando a evidência de D1, e sua redação "posição no documento" deixou passar
deslocamentos de string (findColumn). (ii) Efeito mostrado por uma fixture
existente (prática do S2): circular, a tag é o que exige a fixture; produziu a
lacuna. (iii) Duas tags D1 (carrega posições / mede texto): uma mudança de
esquema para uma distinção que nenhum consumidor usa, já que as APIs que carregam
posições vêm das assinaturas. (iv) Corrigir só as linhas de V5/O1: rejeitada
acima.

Confiança: alta em reaplicar a toda linha e na conferência mecânica das
fixtures; média-alta nos testes de tag. Reabrir se o verifier da semente 2
encontrar tags contestadas sob os testes em mais que poucas linhas (os testes são
ambíguos), ou se a decisão D1 no S5 precisar de uma lista por comportamento dos
portadores de posição que as assinaturas do inventário não dão.

## 2026-11-10 · a tag D2 conta o texto que o comportamento lê, não números construídos a partir de texto antes da chamada (M7)

*decidido pelo consultor; registrado no commit `61463de`.*

Pergunta (M7, docs/progress/ferrum-state.md): os workers de re-marcação do M3
leram o teste D2 de specification.md §5 item 2 de três jeitos. `rangeset` marcou
D2 em toda posição a jusante de uma inserção que ChangeSet.of dividiu. `state`
marcou D2 onde quer que um CRLF em texto dividido pudesse preceder um número
afirmado, sinalizando cerca de 40 linhas como indefinidas. `change` deixou sem
tag as caminhadas por seções (mapPos, touchesRange, composeDesc). O teste D1 diz
"ou do qual suas entradas foram construídas"; o teste D2 é silencioso. A semente 2
confere as tags nos dois sentidos e bloqueia numa só leitura.

Decisão. Uma construção D2 paralela à de D1, com escopo no texto que o
comportamento lê. Esse texto é uma string que o comportamento divide, mede ou
percorre ele mesmo, ou um documento, Text ou linha que ele lê, tomado como a
string que o cm6 dividiu para construí-lo. Números que o comportamento recebe já
medidos não são D2: os comprimentos de seção de um change set construído antes da
chamada, e as posições numa seleção, range set ou effect mapeados por um deles.
D1 não muda. Passes antes da semente 2 (passos no arquivo de progresso, M7):
- `rangeset` e `state` re-derivam D2 às cegas;
- `change` re-deriva toda tag às cegas, porque seu worker do M3 imprimiu as tags
  atuais antes de derivar;
- as linhas que ganham D2 recebem suas fixtures do §5 item 3;
- `text` e `facet` não precisam de passe, já que todo motivo de D2 ali se apoia em
  texto que a linha lê;
- Q42 ganha um fato contado para a resposta excluída.

Motivos.
- Quais respostas de D2 chegam a um número derivado. Só contar uma quebra de duas
  ou mais unidades de código (CRLF, um "\r\n" configurado) como mais de uma
  posição. LF, CR isolado e U+2028 são uma unidade de código e uma posição, 
  divididos ou não. As regras de cluster só alcançam código que percorre
  clusters. ChangeSet.of mede insLen a partir de Text.of(insert.split(...))
  (mirrors/cm6/state/src/change.ts:335-336). mapPos trabalha só com números de
  seção (change.ts:122).
- Onde uma implementação errada poderia se esconder. Um Text do Ferrum que guarda
  separadores brutos e converte posições converte onde o texto é lido. Leituras
  de texto incluem o comprimento de um documento e posições nele. É por isso que
  conferências de intervalo contra doc.length, sliceDoc e wordAt continuam D2, e
  Facet.compute.B3 (comprimento do doc num getter) também. Uma caminhada por
  seções não lê texto, então uma fixture CRLF ali re-testa aritmética que as
  próprias fixtures D2 de ChangeSet.of já conferem.
- Por que D1 mantém "construídas a partir de". Sua alternativa viva (UTF-8)
  re-expressa toda posição, então cada replay de fixture converte as posições
  esperadas contra o documento certo (antigo ou novo). Texto astral antes delas é
  o único teste dessa conversão. Sob a contagem de quebras do cm6, não existe
  conversão para D2.
- Evidência. A contagem de D2 então mostra onde o modelo de linhas e os clusters
  são exercitados, que é o que a decisão D2 (biblioteca e projeto de Text)
  precisa. A resposta excluída continua visível como um fato contado em Q42.
- Verificabilidade. "O comportamento lê o texto, ou só números medidos a partir
  dele?" pode ser conferido contra o caminho do código. Dois de três workers já
  traçavam a linha perto daí (as linhas de mapeado-por-pré-construído de state e
  de rangeset são as exceções).

Alternativas.
(i) Simétrica a D1, então texto construído-a-partir-de conta. Rejeitada:
- D2 coincidiria quase com D1 em `change`, `state` e `rangeset`;
- exigiria passes sobre `change` e `state` (o próprio state deixou passar
  sliceDoc.B4 e wordAt.B5 sob a sua leitura) mais uma fixture CRLF por linha de
  número derivado;
- essas fixtures não testam nenhum caminho de código que as fixtures D2 de
  ChangeSet.of e de Text deixem sem teste;
- borraria a evidência de D2.
(ii) A mais estreita: só quando o próprio código do comportamento divide, numera
linhas ou percorre clusters. Rejeitada: descarta leituras de um documento cujas
posições um Text de separadores brutos teria de converter (conferências de
intervalo, sliceDoc), que é onde um erro escondido ficaria.
(iii) Manter a leitura de cada chunk. Rejeitada: as divergências da semente 2
mediriam então o chunk, não as linhas.
(iv) Manter as tags D1/D6 de change e contar com a amostra da semente 2 para
pegar a ancoragem. Rejeitada: um worker roda sobre esse chunk de qualquer modo, e
derivar às cegas custa pouco na margem.

Confiança: média-alta. Reabrir se:
- o D2 do S5 pesar contar uma quebra de duas ou mais unidades de código como mais
  de uma posição: re-marcar as linhas de número derivado e acrescentar fixtures
  CRLF antes de implementar;
- o verifier da semente 2 contestar tags D2 em mais que poucas linhas sob o novo
  item.

## 2026-11-13 · método depois da especificação do ferrum-state (M1, M9-M11, M13-M19)

*decidido pelo consultor; registrado no commit `b538d7d`.*

Tomado na sessão do mantenedor com o consultor sobre o método (pauta
dev/maintainer/sessao-consultor-metodo.md, removida por resolvida). Evidência
medida na especificação em 30d5121: learnings W39-W44.

Verificação de uma especificação (M10, M11, M17) - specification.md §8.
Pergunta: o ciclo do S4 "amostrar até ficar limpo" não convergiu (seis amostras,
7,86M de tokens contra 1,7M do S2) e todo verifier reconstruiu os mesmos scripts.
Decisão: (1) as conferências determinísticas são uma ferramenta que o
orquestrador roda, a cobertura do cm6 pelos geradores incluída; (2) um auditor
novo enumera os comportamentos de todo item uma vez e as duas listas são
cotejadas; (3) uma amostra por um verifier mede a taxa por gravidade e não é
repetida até ficar limpa; as correções são classes testadas por script em toda
linha. Motivos: das 29 divergências 13 eram sobre o que o cm6 faz (6 faltando, 7
erradas), achadas nas sementes 1, 4 e 6 e não nas 2, 3 e 5, então uma amostra
limpa de 28 itens diz pouco; as amostras leram no máximo 168 dos 261 itens. A
independência as achou, então é mantida e aplicada a todo item em vez de um décimo
por vez. Perderam: manter o ciclo com um critério de parada por gravidade
(teria terminado na semente 2 e deixado passar V14-V21); abandonar a verificação
porque "os defeitos eram de prosa" (falso: 13 de 29); só cobertura (não teria
mostrado nenhum dos 6 comportamentos faltando: são classes de entrada e efeitos
entre funções, não ramos não percorridos). Confiança: alta em (1), (3) e na regra
de correção; média em (2), cujo custo é uma estimativa (W43).
Reabre: o primeiro chunk do ferrum-view, se a passada de completude custar mais
por divergência alta achada que as sementes do ferrum-state.
O encerramento do S4 pelo mantenedor permanece: as taxas deixam esperados 3-5
comportamentos faltando nos itens não amostrados, e outra semente custa mais de 1M.

Entradas de fixture e linhas derivadas (M15, M9) - specification.md §5 item 3, §6.
A entrada gravada é o programa que o gerador roda pelo interpretador do chunk;
nenhuma linha reafirma uma fixture. Motivos: o chunk com interpretador precisou
de 0 de cerca de 1.700 correções de entrada, os outros todos elas; 627 das 799
linhas de teste repetem fixtures e 116 ficaram desatualizadas. Perderam: uma
redação mais estrita de "a entrada realmente usada" (ainda conferida depois do
fato); manter linhas derivadas com listas geradas (uma cópia que ninguém lê).
Confiança: alta.

Esforço (M1 revisada, M13, M16) - README.md §5.
O nível segue o que mostra os erros de um passo: medium é permitido onde uma
conferência determinística pega todo erro antes da incorporação (correções de
classe testadas por script, código sob testes que seu autor não pode editar);
high onde as omissões são silenciosas. O spec-auditor continua high no S2: o que
ele deixa só é pego pelo passo mais caro. A execução pareada passa para a passada
de completude do S4 do ferrum-view e não é rodada no ferrum-state. Perderam: todos
os papéis em high (paga por profundidade onde uma conferência já protege); esforço
por papel; baixar o auditor porque a verificação pega suas lacunas (o que a
verificação pegou custou 4x a auditoria). Confiança: média-alta; os tokens e as
tentativas registrados dos passos em medium confirmam ou revertem.

Briefing de implementação (M14) - implementation.md, specification.md §7.
O briefing guarda o que a paridade não pode ser mostrada sem (seis linhas); o
procedimento de cada crate é uma seção do seu plano, escrita pelo consultor depois
de ler a especificação, a primeira unidade como piloto medido. Motivo: o briefing
adiantado esteve errado duas vezes para este crate (um teste escrito à mão por
comportamento; um replayer para fixtures das quais 3.015 gravam sua chamada como
texto em JavaScript). Perderam: manter a tabela módulo a módulo como padrão
(enquadra o plano antes da evidência); abandonar o briefing (a independência dos
valores esperados precisa valer para todo crate). Confiança: alta na divisão; o
procedimento em si ainda não tem evidência.
conformance.md: a mesma regra de amostra substituída; cobertura por replay admitida.

Registro e sessões (M18) - README.md §5, §7, skill ferrum-run, notes.md.
Progresso, aprendizados e práticas de operação são escritos quando acontecem, no
commit do trabalho. Uma sessão pode terminar em qualquer fronteira de passo e
precisa terminar numa fronteira de etapa. Perderam: uma sessão nova por passo (o
que se perdeu foi o que não foi escrito, e forçar sessões precisa do mantenedor
presente); resumos de transcrições como registro (um reparo, mantido só como
isso).

Autoaprimoramento, cartões, limites das ferramentas (M19) - README.md §5 "Context", §7, §8.
Os cartões dão o propósito de cada campo e as decisões em vigor; quem confere
nunca recebe o raciocínio do autor. Os limites das ferramentas são lidos no
mirror e testados: esforço por invocação existe; autoMemoryDirectory não é
ignorado em geral a partir das configurações do repositório; mirrors, harness e
regeneração de fixtures funcionam numa sessão na nuvem. Perderam: pré-carregar o
contexto inteiro do consultor nos workers (a maior parte não é acionável para
eles, e os defeitos vinham de não saber para que serve um campo).
As partes que são do mantenedor (a intenção; onde o trabalho roda) estão
redigidas em dev/maintainer/drafts/intencao-e-nuvem.md e não bloqueiam nada.

## 2026-11-13 · O sistema realinhado ao resultado: evidência que roda, um plano por crate, um ledger, registros de decisão, um ciclo que confere as próprias mudanças

*Decidido pelo consultor sob a instrução do mantenedor de 2026-11-13: revisar e realinhar tudo o que for preciso para alcançar o resultado, descartar o que for ineficaz, sem nada intocável, a intenção e a fundação incluídas. O arquivo da intenção foi reescrito por essa instrução. Texto que obriga: [`docs/foundation/maintainer-intent.md`](../foundation/maintainer-intent-ptbr.md), [`docs/workflow/`](../workflow/README-ptbr.md) (README e os três roteiros), `.claude/agents/`, `.claude/skills/ferrum-run/`, `.claude/skills/consultant-context/`, `tools/`. Substitui, onde diferem, as entradas acima sobre esforço (M1), sobre tags de decisão (M3, M7) e a entrada do mesmo dia sobre M1, M9–M11, M13–M19, cujos motivos continuam valendo.*

**Pergunta.** Vista a partir do resultado que o mantenedor quer (o Ferrum dando a seus usuários o que o cm6 resolveu, com paridade que é mostrada, alcançado quase sem o mantenedor e sem dívida), o que o sistema precisa ser, julgado sem consideração pelo que existe?

**O que a evidência diz** ([`docs/workflow/learnings.md`](../workflow/learnings-ptbr.md) W33, W39–W47; `python3 tools/ledger.py report`). A especificação do primeiro crate custou 11,4 milhões de tokens e nenhuma linha de Rust existe. 7,7 milhões deles foram para amostrar e corrigir. Em seis amostras nenhum valor produzido rodando o cm6 estava errado; todo defeito estava em texto escrito ao lado das execuções. Uma ferramenta escrita em 2026-11-13 re-rodou as 4.950 fixtures e mediu a cobertura do cm6 em 84 segundos, sem agente. Então: o que roda é confiável e barato de conferir; o que é descrito não é nem uma coisa nem outra.

**Decisões.**
1. *Prova é o que roda* ([`README.md`](../workflow/README-ptbr.md#1-forma) §1). Fixtures como programas, testes portados, replay, execuções diferenciais com sementes novas, cobertura dos dois lados, mutação. A prosa serve a agentes e a decisões. A tabela da §1 atribui cada tipo de erro ao meio mais barato que o mostra.
2. *Um roteiro traz o que é verdade para todo crate; cada etapa de cada crate tem um plano* (`docs/parity/<crate>/plan.md`), escrito pelo consultor a partir do crate e do ledger, com unidades, verificações, esforço, um orçamento de tokens por passo e um piloto. O projeto em Rust é o `design.md`. Isso estende a decisão sobre o briefing de implementação às três etapas.
3. *Stop-loss.* O orquestrador para um passo em 1,5 vez seu orçamento, na terceira falha de uma verificação numa unidade, ou na terceira rodada de um ciclo de correção, e chama o consultor. Nada questionou o ciclo de verificação do `ferrum-state` por seis rodadas.
4. *Um ledger* (`docs/progress/ledger.jsonl`, `tools/ledger.py`): cada execução, cada defeito que um passo posterior acha na saída de um passo anterior, cada mudança de método com a medição que deveria confirmá-la, e seu resultado. O arquivo de progresso encolhe para onde o trabalho está (tinha crescido para 35 KB carregados em toda sessão).
5. *O ciclo do método* ([`README.md`](../workflow/README-ptbr.md#7-o-trabalho-se-aprimora) §7): medir, revisar em quatro pontos fixos sem ser pedido, mudar, confirmar. Uma mudança que sua medição refuta é desfeita.
6. *Registros de decisão são documentos* ([`docs/decisions/`](README-ptbr.md)), não mensagens de commit. Um clone na nuvem tinha 52 dos 202 commits e mostrava 8 das 21 decisões; mensagens de commit não são traduzidas para o mantenedor e não podem ser citadas nem corrigidas. Os trailers `Decided-by` são abandonados; as 19 decisões anteriores foram movidas para cá.
7. *As tags de decisão (`deps`) são abandonadas* para os crates que vêm. Seus três usos têm cada um um meio mais barato: de quais fixtures um comportamento precisa (as classes de texto de `specification.md` §5 item 3, seja qual for a decisão), quando um item pode ser implementado (todas as decisões de um crate precedem sua implementação; um rascunho nomeia o que espera), evidência para uma decisão (sua pergunta lista os itens). Custaram cerca de 1,5 milhão de tokens de passes de marcação e três das divergências amostradas. M8 cai com elas.
8. *Nenhuma visão commitada repete as linhas* (M2): os esquemas de `specification.md` §4 agora nomeiam todo arquivo que a etapa escreve; as visões são impressas sob demanda.
9. *As conferências que as varreduras faziam à mão são a ferramenta e a leitura de completude* (M4): nenhum passo de varredura separado no S3.
10. *Limites de escrita* (M5, M12): um guarda vê só as ferramentas Write e Edit, então o orquestrador confere `git status --short` contra os caminhos do cartão antes de incorporar; uma conferência de que os campos do consultor não mudaram é acrescentada a `tools/spec_check.py` quando a próxima especificação começar.
11. *Um papel de conferência.* O `conformance-checker` fazia o que o `verifier` faz (uma leitura independente com veredictos); as definições são fundidas. A conformidade ganha cobertura do código do Ferrum pelas verificações e mutação como portões, e seu oráculo roda com sementes que a implementação nunca viu.
12. *Onde o trabalho roda*: a máquina do mantenedor ou uma sessão na nuvem (as três razões para só a máquina foram conferidas e não se sustentam, W44). O hook de início de sessão busca todo mirror.
13. *Removidos por ineficazes*: a skill `consolidate` (registrar enquanto o trabalho acontece a substitui, e ela apontava para a memória automática do mantenedor); `tools/transcript_digest.py` (um reparo para registros não escritos a tempo); a pauta e o rascunho do mesmo dia (aplicados).

**Alternativas e por que cada uma perdeu.**
- *Manter as etapas como eram e só ajustá-las*: o custo estava em verificar descrições; ajustar a amostragem continua pagando pelo objeto errado.
- *Abandonar de vez as linhas de comportamento e manter só execuções*: uma execução não diz qual caso do cm6 ela mostra, as decisões do consultor e a leitura de completude precisam dos casos nomeados, e as perguntas do `ferrum-state` os citam. As linhas ficam, mais enxutas, cada uma ligada a fixtures.
- *Decidir as perguntas fundamentais de cada crate antes da auditoria dele*: a evidência para D1, D2 e D6 veio da auditoria; para os crates seguintes o plano diz que decisões precedem que passo, por crate.
- *Renomear as etapas e mover todo arquivo para um novo layout*: agitação sem efeito no resultado; nomes e caminhos ficam onde o conteúdo pôde ser corrigido no lugar.
- *Manter o raciocínio em mensagens de commit e acrescentar um índice*: dois lugares para um registro, e o índice é a parte que desatualiza.

**Confiança.** Alta em que a prova precisa ser o que roda, nos registros, no ledger e no stop-loss: cada um responde a uma falha medida. Média no plano por etapa e no ciclo como escritos: foram raciocinados a partir de uma etapa de um crate, e nenhuma implementação ou conformidade rodou. As expectativas E1–E6 no ledger dizem o que confirmará ou refutará cada uma.

**Reabre.** Uma expectativa refutada no seu ponto de verificação; uma etapa cujo plano teve de ser abandonado no meio; o mantenedor achando que o que chega a ele (relatórios, rascunhos, registros em português) não o deixa acompanhar o trabalho.

## 2026-11-13 · Programas de fixture numa só linguagem, replay com rastreamento de leitura como a conferência de completude, kinds das ops; passos não medidos registrados como tais

*Decidido pelo consultor na revisão depois do piloto do passo A do `ferrum-state`. Texto que obriga: [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4 (`raw/fixture-ops.jsonl`), §5 item 3, §8 item 1; [`tools/ledger.py`](../../../../tools/ledger.py). O raciocínio, com as medições: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Step A after the pilot". Ledger: E7, E8.*

**Decisões.**
1. As entradas de fixture de todo crate são programas na única linguagem de [`tools/cm6/program.ts`](../../../../tools/cm6/program.ts); o interpretador de um chunk acrescenta suas ops. O replayer de um crate é um só avaliador, não um por chunk.
2. [`tools/spec_check.py`](../../../../tools/spec_check.py) reproduz toda fixture a partir da sua entrada registrada com toda chave lida registrada, e falha numa saída que difere, numa chave não descritiva nunca lida, num literal num template `out`, numa fixture que não chama nenhuma op do cm6, numa op sem kinds. Uma lista de chaves que podem guardar texto não é uma conferência de completude: no piloto ela deixou passar 27 fixtures.
3. Cada op declara o que observa (`api`, `internal`, `identity`, `callbacks`, `harness`), para que o projeto de um crate decida, por op, o que seu replayer faz com fixtures que observam mais que a API documentada do cm6.
4. Um passo cujos tokens não foram medidos é registrado com `tokens=none`, nunca `0`, e o relatório diz quantas execuções não são medidas. Os passos do próprio orquestrador não são medidos hoje: a transcrição guarda o uso por mensagem, mas o formato dela é interno ao Claude Code e muda entre versões (`mirrors/claude-code-docs/en/sessions.md` "Where transcripts are stored").

**Alternativas.** Interpretadores por chunk sem linguagem comum: um dialeto por chunk para o replayer implementar. Ampliar a lista de chaves: a prosa do próximo chunk pode ficar sob mais uma chave. Registrar passos não medidos como `0`: o relatório então os lê como gratuitos.

**Confiança.** Alta em 2 e 4; alta em 1 para o `ferrum-state`, média para os crates seguintes, cujas chamadas (as perguntas de geometria de `view`) podem precisar de formas que a linguagem não tem; elas a estendem na ferramenta, não por chunk.

**Reabre.** E7 ou E8 refutada.

## 2026-11-13 · Como a prova carrega uma diferença de propósito: um piso, um registro e uma referência que roda para cada melhoria

*Decidido pelo consultor, na pergunta que o mantenedor deixou com ele em 2026-11-13 ([`dev/maintainer/instructions/2026-11-13-piso-e-teto.md`](../../../maintainer/instructions/2026-11-13-piso-e-teto.md)): como a validação e a suíte de testes tratam os lugares em que o Ferrum é melhor que o cm6 de propósito, sem falsos erros. Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md#1-forma) §1 ("The floor and what goes above it", "When an improvement is made"), §2, §3; [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4 (`raw/improvements.jsonl`), §7; [`docs/workflow/implementation.md`](../workflow/implementation-ptbr.md) §2 itens 2 e 4, §5; [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) §0, G4, G5, G6, §4; [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) D16; [`.claude/rules/rust-crates.md`](../../claude/rules/rust-crates-ptbr.md) Tests 2, Annotations, Code 7. O princípio a que serve: [`docs/decisions/foundation.md`](foundation-ptbr.md), mesma data. Ledger: E10.*

**O problema.** Toda conferência compara o Ferrum com valores produzidos rodando o cm6. Se o Ferrum é melhor em algum ponto, essas conferências falham ali. As duas saídas fáceis estão erradas: marcar os casos que falham como esperados deixa o comportamento do Ferrum ali conferido por nada (um erro se esconde como melhoria), e mudar à mão os valores esperados põe valores de uma pessoa ou do próprio código do Ferrum onde antes havia valores de uma execução.

**A decisão.** Três coisas, mantidas separadas.
1. *O piso nunca é editado.* Fixtures e testes portados ficam como o cm6 os produziu.
2. *Um registro* por crate (`raw/improvements.jsonl`) guarda toda forma de ser melhor, com seu estado, seu momento e os comportamentos que uma adoção pode mudar.
3. *Uma melhoria adotada tem uma referência própria que roda.* Ela é escrita uma vez como um patch do cm6 no harness. Uma ferramenta reproduz toda fixture e roda os testes do cm6 no cm6 com o patch; os casos cujo resultado muda recebem seu novo valor esperado dessa execução, e a ferramenta falha se muda um caso cujos comportamentos a linha não nomeia. O Ferrum é comparado com o cm6 onde as duas referências concordam e com o cm6 com o patch onde divergem; os relatórios contam as duas separadamente, por melhoria. Onde um padrão define o comportamento melhor, seus dados de teste publicados rodam contra o cm6 com o patch e contra o Ferrum, de modo que o próprio patch é conferido. Uma melhoria que só acrescenta tem testes escritos.

Assim uma diferença de propósito nunca é uma falha (a referência a espera), um erro nunca é desculpado (fora dos casos mudados o Ferrum ainda precisa ser igual ao cm6, dentro deles precisa ser igual ao cm6 com o patch), e a lista do que difere do cm6 é calculada, não declarada.

**O que tentei antes de contar com isso.** Com a ferramenta de replay existente, substituí `findClusterBreak` no harness por um construído sobre `Intl.Segmenter` do Node (UAX #29, Unicode 17.0) para as chamadas dentro do seu domínio, e reproduzi os quatro chunks que hoje são programas: 126 de 3.823 fixtures mudaram, todas no chunk `text`, nenhuma em `change`, `rangeset` ou `facet`; toda fixture mudada nomeia um comportamento da linha `state.imp.001`; 71 das 181 fixtures de `state.findClusterBreak.B9` mudaram, e as outras 110 registram casos em que as duas regras concordam ou chamadas fora do domínio do patch. A execução levou o tempo de um replay normal. O arquivo do harness foi restaurado depois e nada da tentativa está commitado: o patch e a ferramenta são escritos quando a melhoria é feita. Um fato achado no caminho, para o orquestrador: o harness carrega o arquivo construído do pacote (`dist/index.cjs`), não `src/index.js`.

**Alternativas e por que cada uma perdeu.**
- *Uma lista de fixtures a pular por melhoria.* O comportamento do Ferrum nelas fica então sem conferência, e a lista é escrita à mão.
- *Valores esperados para os casos mudados escritos pelo test-writer a partir da descrição da melhoria.* Prosa como fonte de valores é o que a etapa de especificação mostrou ser a parte não confiável ([`docs/workflow/learnings.md`](../workflow/learnings-ptbr.md) W39–W42).
- *Um interruptor no Ferrum (uma feature que restaura o comportamento do cm6) para que a suíte inalterada ainda rode.* Dois comportamentos para manter para sempre, e o que é entregue é o que não é comparado com o cm6.
- *Comparar só em entradas fora de um predicado que descreve o domínio da melhoria.* O predicado é uma segunda descrição que pode estar errada; a execução com patch calcula o domínio.

**Custo.** Um patch por melhoria que substitui um comportamento, uma ferramenta escrita uma vez (`tools/`), mais uma execução do cm6 por caso do oráculo. Os patches das melhorias adotadas de um crate de baixo são carregados quando os crates de cima gravam suas fixtures, de modo que seus casos mudados são achados da mesma forma.

**Confiança.** Alta em que os valores precisam vir de uma execução e em que o piso fica intocado; média-alta no patch como forma geral: serve a uma melhoria local no código do cm6, e uma melhoria que precisasse de uma estrutura diferente no cm6 não tem patch pequeno. Uma assim é decidida com sua própria referência quando aparecer.

**Reabre.** E10 refutada; uma melhoria cujo patch não pode ser escrito no cm6; um caso mudado que a ferramenta não atribui a nenhuma linha.

## 2026-11-14 · O que um replayer deixa de fora é decidido antes de ele ser escrito; as fixtures de um desvio são calculadas num cm6 com patch; resultado de E7

*Decidido pelo consultor no fim do passo A do `ferrum-state`. Texto que obriga: [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4 (`raw/decisions.jsonl` campo `fixtures`, `raw/replay.jsonl`); [`docs/workflow/implementation.md`](../workflow/implementation-ptbr.md) §5; `tools/spec_check.py`; `tools/spec_facts.py`. O lado do crate, com as medições: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "S5, second part". Ledger: E7 revisada, E9 substituída por E12.*

**Decisões.**
1. *Uma fixture não é a unidade do que o Ferrum não consegue reproduzir; uma chamada é.* O replayer deixa de fora as chamadas que não têm contrapartida e compara o resto da fixture. Uma fixture inteira só é deixada de fora quando nada sobra.
2. *As fixtures de um desvio são calculadas.* O desvio é escrito na cópia do cm6 do harness, toda fixture é reproduzida, e as fixtures cuja saída muda são a lista da linha. É o mecanismo já decidido para melhorias, usado nos casos em que o Ferrum difere sem ser melhor. O replayer acha a mesma condição pelo seu lado, e as duas listas precisam ser iguais.
3. *Uma linha por op que observa mais do que a API documentada* (`raw/replay.jsonl`), escrita pelo consultor no S5. `tools/spec_check.py` conta as ops que não têm nenhuma; a contagem não é uma falha, para que um worker que acrescenta uma op não seja bloqueado por um arquivo que ele não pode escrever, e a especificação é aprovada em zero.
4. *O que só as assinaturas decidem é congelado depois da primeira execução.* As entradas que os tipos do Rust excluem não podem ser listadas antes de o esqueleto existir. O replayer escreve cada uma com o seu argumento e valor, o consultor aprova o arquivo, e o replayer então falha diante de qualquer diferença.
5. *`fixtures_to_list` e a parte de `tools/spec_facts.py` que a servia são removidas*: nenhuma linha deve uma lista, e a lista de uma linha agora é calculada pela execução do item 2.

**E7** (passo A depois do seu piloto: orçamentos e execuções da verificação). O custo está confirmado: cada um de A2 a A5 ficou abaixo de 1,5 vez o seu orçamento (1,37, 0,69, 1,17, 0,74) e os quatro custaram 1.055.718 tokens contra 1.250.000. Execuções: A2 duas, A3 três, A5 duas; A4 quatro, das quais duas falharam apenas porque a verificação comparava a forma de uma saída e não o seu valor (Q58), um defeito da ferramenta que o worker não podia corrigir. Registrada como revisada, não confirmada: a expectativa contava toda execução, e o que mede um worker são as execuções que falham na própria saída dele. Um plano posterior a declara assim. Para onde foram os tokens, por fixture: `change` 109, `text` 168, `state` 361, `facet` 446; `state` escreveu as suas extensões no vocabulário que `facet` tinha construído e custou menos por fixture do que `facet`. Cada chunk ainda escreveu ops de harness próprias (`list` duas vezes, as ops aritméticas em `text` e em `state`); se a linguagem de `tools/cm6/program.ts` as absorve é decidido na revisão de fim de etapa (S6), antes de outro crate escrever fixtures.

**Alternativas.** Uma verificação que falha para uma op sem linha: ela bloqueia o worker do passo B num arquivo que só o consultor escreve. Listas escritas à mão: 170 fixtures para uma linha, achadas por uma execução em dois minutos e pela leitura de forma nenhuma. Registrar E7 como confirmada: a quarta execução aconteceu.

**Confiança.** Alta em 1, 2 e 5. Média-alta em 4: apoia-se numa leitura de um arquivo por motivo, que a primeira execução completa do replayer vai dimensionar.

**Reabre.** E12 refutada.

## 2026-11-14 · Fim da etapa de especificação do `ferrum-state`: a revisão, M20, ops do harness para a linguagem, posições escritas com a op, caminhos planejados

*Decidido pelo consultor (M20; a pergunta que a segunda parte do S5 deixou para o S6; a revisão de fim de etapa de [`docs/workflow/README.md`](../workflow/README-ptbr.md) §7), na mesma chamada da aprovação da especificação ([`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "S5, third part"). Texto que obriga: `docs/parity/ferrum-state/plan.md` passo D; [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4 (`raw/positions.jsonl`), §5 item 3; `tools/check_refs.py`, [`tools/README.md`](../../tools/README-ptbr.md); [`.claude/agents/test-writer.md`](../../claude/agents/test-writer-ptbr.md), [`.claude/agents/implementer.md`](../../claude/agents/implementer-ptbr.md). Aprendizados: W48, W49, W50. Ledger: E13, E14, E15, E16.*

**A revisão, a partir do ledger.** A etapa custou 14,4 milhões de tokens medidos antes desta chamada. Mais da metade (7,66 milhões) foi para seis amostras e suas correções, o laço que já foi substituído para o próximo crate (E1, E2, abertas até o `ferrum-view`). O S2 fez 22 dos 29 desencontros que as amostras acharam. Os passos A e B, rodados com um plano com piloto e uma verificação que mostra todo erro, ficaram dentro de 1,5 vez os seus orçamentos e passaram na execução do próprio worker; essa é a forma que o plano de implementação mantém. Trabalho que um agente fez e uma ferramenta poderia fazer: os 13 artefatos de cobertura (M20) e a leitura das marcas de cabeçalho contra o código. O ponto de verificação de nenhuma expectativa é alcançado agora: E1, E2 e E11 esperam o `ferrum-view`, E3 a E6, E8, E10 e E12 esperam a implementação e a conformidade do `ferrum-state`.

**Decisões.**
1. *M20: a ferramenta descarta o artefato de fim de módulo e diz quantos descartou.* O range de contagem zero da última instrução de cada módulo compilado é um fato sobre a build, o mesmo em todo arquivo de todo crate, e um agente o decidiu 13 vezes lendo ranges brutos do V8. A ferramenta é mudada uma vez, pelo orquestrador, e aceita sobre uma verdade de referência que já temos: depois da mudança o `raw/coverage.jsonl` do `ferrum-state` guarda exatamente os 13 sites que não são artefatos, e a contagem de ranges descartados é 13. O descarte é impresso, nunca silencioso. *Perdeu:* uma lista por arquivo de linhas de artefato conhecidas (escrita à mão, errada na próxima versão); ignorar todo site numa linha de declaração (`mirrors/cm6/state/src/char.ts:37` guarda o artefato e uma condicional real); deixar para cada passo de cobertura (13 leituras por crate, 36 no `view`, uma por arquivo de `mirrors/cm6/view/src`). Se os dados do V8 não identificam o range sem uma lista dessas, a pergunta volta com esse fato. O custo por site do passo B (223.199 tokens para 33 sites, cerca de 6.800) é a base do próximo orçamento de cobertura, contado sobre os sites que sobram depois do descarte.
2. *As ops do harness que vários chunks escreveram passam para a linguagem, agora.* Cerca de vinte nomes (`let`, `map`, `record`, `list`, `item`, `ints`, `count`, a aritmética) são registrados por dois ou mais chunks. Passar um para `tools/cm6/program.ts` é provado pela própria verificação: se uma implementação reproduz toda fixture de todo chunk que usa o nome, as ops eram a mesma. O replayer em Rust então escreve cada uma uma vez, e o `ferrum-view` começa de uma linguagem mais completa. Um nome cujos chunks precisam de implementações diferentes fica à parte e diz isso. Nenhuma entrada de fixture muda (E8 se mantém). As ops que chamam o cm6 ficam por chunk: o replayer identifica uma op por chunk e nome. *Perdeu:* decidir no S0 do `ferrum-view` (o replayer do `ferrum-state` já teria lido duas implementações de cada uma e adivinhado quais são iguais); renomear para um só vocabulário (regrava entradas).
3. *As posições são escritas com a op, pelo seu autor.* No `ferrum-state` as marcas eram prosa sem o texto, lidas depois por 272.809 tokens, e a leitura achou 32 números sem marca. A partir do próximo crate as posições de cada op, incluídos resultados e argumentos de callbacks, ganham a sua linha de `raw/positions.jsonl` quando a op é escrita. Se as linhas viram declarações que a ferramenta consegue conferir durante o replay é decidido no plano da especificação do `ferrum-view`, a partir do que o replayer do `ferrum-state` precisou.
4. *Um documento pode nomear caminhos que o trabalho vai criar.* `tools/check_refs.py` reportava os dois caminhos de `design.md` que a implementação cria, e o plano de implementação nomeia mais. Uma linha `<!-- refs:planned … -->` os declara; eles são contados enquanto faltam, e a linha é reportada como obsoleta quando um caminho passa a existir, de modo que ela não sobrevive ao seu motivo. *Perdeu:* `refs:ignore` em cada linha (ele também esconde um caminho errado na mesma linha); não nomear os caminhos (o plano precisa dizer onde mora o replayer).
5. *As definições de `test-writer` e `implementer` não pedem mais sondas de escala*, e apontam para o cartão no que o plano agora define (testes escritos, a parte da unidade em `implementation.md`). O custo é medido contra o cm6 na conformidade (G8); uma sonda cronometrada pelo autor do código não é lida por ninguém.

**O que conferi antes de contar com isso.** A verificação depois das minhas linhas: "ops … without a row of raw/replay.jsonl: 0", "checks passed". `tools/check_refs.py` depois da mudança: 0 achados, os caminhos planejados contados, e uma marca obsoleta reportada quando nomeei um caminho existente. Os números da revisão são recalculados a partir de `docs/progress/ledger.jsonl`.

**Confiança.** Alta em 1, 4 e 5. Média-alta em 2: a prova de igualdade é mecânica, o número de nomes que acabam diferindo é desconhecido. Média-alta em 3: ela move o trabalho para o worker que conhece a op, e uma verificação mecânica das marcas ainda não existe.

**Reabre.** E13 a E16 refutadas.


## 2026-11-14 · Cada tipo de trabalho vai para o que o faz melhor: a intenção, o registro da evolução do método e o executor de fixtures do `ferrum-state`

*O princípio foi decidido pelo mantenedor (as palavras dele: `dev/maintainer/instructions/2026-11-14-ferramenta-e-evolucao-do-metodo.md`, dadas na sessão do orquestrador e repassadas por ele) e integrado pelo consultor a pedido dele. O resto foi decidido pelo consultor; o mantenedor ofereceu o executor como uma linha de raciocínio a avaliar, não como uma ordem. Texto que obriga: [`docs/foundation/maintainer-intent.md`](../foundation/maintainer-intent-ptbr.md) "How it is reached"; [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Tools before agents", §7; [`docs/workflow/evolution.md`](../workflow/evolution-ptbr.md); `docs/parity/ferrum-state/plan.md` "Implementation"; [`.claude/agents/consultant.md`](../../claude/agents/consultant-ptbr.md), [`.claude/agents/test-writer.md`](../../claude/agents/test-writer-ptbr.md), [`.claude/agents/implementer.md`](../../claude/agents/implementer-ptbr.md); [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md); `tools/cm6/lang-cases.ts`, `tools/cm6/replay.ts` (`--trace`), `tools/trace_diff.py`, `tools/spec_check.py`, [`tools/README.md`](../../tools/README-ptbr.md). Ledger: E18, E19, E20.*

**1. A intenção.** Foi acrescentada uma linha a "How it is reached": onde o código faz um passo com mais precisão e a custo menor do que um agente, o orquestrador e o consultor procuram essa automação, e o raciocínio de um modelo fica para julgamento, pesquisa, revisão crítica e síntese; isso é pesado caso a caso, não é uma regra para substituir agentes, e muitas vezes o melhor resultado é os dois. Acrescentei uma frase que o mantenedor não escreveu e que a intenção dele já implica ("cada mudança diz que medição a confirmará"): uma ferramenta é experimentada em dados reais antes de se contar com ela e diz o que a confirmará. Uma ferramenta que ninguém viu falhar é tanto uma crença quanto o resumo de um agente.

**2. O registro da evolução do método: um documento próprio, `docs/workflow/evolution.md`.** Os leitores dele são o orquestrador e o consultor nos momentos em que mudam o método, então ele é feito para esse uso: os níveis pelos quais o trabalho passou (nomeados por quem faz o trabalho e por como um erro é achado), os marcos como antes, depois e por quê com a medição de cada um, os sinais de um atrito, a ordem de perguntas que diz se a resposta é uma ferramenta, um fato que o produtor escreve, uma linguagem pequena ou trabalho mantido num agente, e as regras para construir a ferramenta. Ele não guarda evidência própria: aponta para os aprendizados, os registros e o ledger. A escada do mantenedor é mantida; os degraus são nomeados por função e não pela espécie da metáfora, porque um agente posterior precisa reconhecer a sua própria situação num degrau, e "agentes conferem agentes" pode ser reconhecido onde "Neandertal" não pode.
- *Perdeu:* crescer o `learnings.md` (é um registro datado de observações, 96 linhas longas, lido para revisar um ponto; um texto de treinamento precisa de uma ordem e de uma conclusão); crescer o `docs/decisions/method.md` (registros não são reescritos, e um padrão espalhado por quinze entradas é o que falta ao leitor); uma seção do `README.md` (carregado inteiro por toda sessão, e isto é necessário em quatro momentos).
- Ele é lido nos quatro pontos de revisão e antes de um cartão para um passo que nenhum crate rodou; `README.md` §5 e §7, a definição do consultor e `/ferrum-run` apontam para ele. Não é injetado em toda sessão.

**3. O caso prático: um executor orientado por dados em Rust, ou um gerador, deveria consumir `fixtures/*.jsonl` diretamente?** Sim ao executor, e ele já era o centro do plano de implementação: o replayer lê os arquivos de fixtures, e nenhuma das 4.965 fixtures vira um teste escrito. O que a pergunta do mantenedor me fez fazer foi fazê-la a toda outra peça da etapa. O que achei, e decidi:

- *Os bindings ficam com um agente.* Um gerador precisaria de uma declaração de cada op. Não há nenhuma: uma op é uma função em `interp.ts`, 255 delas tocam o cm6, e a sua forma em Rust precisa das assinaturas do crate (D12, D14), do texto sobre o qual cada posição é medida (`raw/positions.jsonl` o descreve de 126 maneiras diferentes) e do que `raw/replay.jsonl` deixa de fora. Contado hoje a partir de `raw/fixture-ops.jsonl`: 28 ops da linguagem, 36 ops de harness de chunks, 255 que tocam o cm6. O que uma ferramenta pode fazer ali é o join: as ops que o replayer registra contra as ops que as fixtures rodam.
- *O avaliador da linguagem ganha uma referência que roda* (passo R, `tools/cm6/lang-cases.jsonl`). O plano tinha o avaliador, as ops do chunk `text` e 32 testes portados num só passo de 700.000 tokens, com o avaliador testado em literais que o seu autor digitaria, e incapaz de mostrar uma única fixture `equal` até o código existir. Assim as primeiras falhas misturariam três causas possíveis. Agora 47 programas que não tocam nenhum valor do cm6 são gravados com as saídas que o `program.ts` deu, e o núcleo precisa reproduzi-las antes de existir qualquer op de um chunk. É a regra "valores esperados vêm de uma execução" aplicada à única parte da prova que tinha escapado dela.
- *Uma fixture que falha é localizada por uma ferramenta* (`tools/cm6/replay.ts --trace`, `tools/trace_diff.py`). O custo sem limite da especificação eram agentes decidindo por argumento o que uma execução poderia decidir (7,66 milhões de tokens). A mesma forma estava à espera em "A check that is wrong": um implementer e um test-writer, cada um vendo metade. O trace dá a primeira avaliação em que o cm6 e o Ferrum diferem e se essa op toca o crate de algum modo.
- *Toda verificação de um passo é uma só ferramenta* (`tools/impl_check.py`), rodada pelo worker sobre a própria saída. O plano deixava as verificações de cada passo para comandos que o orquestrador comporia. Os passos A e B mostraram que um worker que consegue rodar toda a sua verificação é integrado limpo. A comparação literal dos testes portados, que a conformidade G3 pede, roda quando os testes são escritos, não depois do código deles.
- *O replayer escreve fatos por fixture e a ferramenta conta.* A agregação por comportamento e por linha de decisão sai do Rust que o test-writer escreve e vai para a ferramenta, onde o próximo crate a tem de graça.
- *O diretório de fixtures é um parâmetro*, de modo que o mesmo replayer serve as sementes novas da conformidade e as fixtures melhoradas do delta.

**O que experimentei antes de contar com isso.** O trace foi rodado em fixtures dos chunks `text` e `state` (um programa com `map` aninhado, um throw não capturado, valores de classes do cm6) e num caso de linguagem. `tools/trace_diff.py` foi rodado num trace igual (saída 0) e em dois alterados: um resultado alterado de uma op `api` dentro de um `map`, com as suas consequências cadeia acima, foi reportado na op interna e não nas externas; uma op de harness alterada foi reportada como do replayer. Os 47 casos de linguagem foram gerados, lidos um a um, e um subcaso foi removido porque a sua saída era uma mensagem de erro do V8 (`over.map is not a function`), que um avaliador em Rust não deveria ter de imitar. `python3 tools/spec_check.py ferrum-state` passa com os casos ligados (172 segundos nesta sessão). `tools/impl_check.py` não está escrito: as suas entradas ainda não existem; o plano fixa os seus subcomandos, os formatos que ele lê e como cada verificação é aceita.

**Alternativas e por que cada uma perdeu.**
- *Gerar um teste em Rust por fixture.* 4.965 testes que copiam dados para o código-fonte: a cópia fica obsoleta, e uma fixture nova pede uma nova geração. O executor lê os dados.
- *Gerar os bindings das ops a partir de `interp.ts` ou dos cabeçalhos.* Gerar a partir de código ou prosa é a leitura de um agente sob outro nome; onde ela chutou errado, uma fixture não ASCII falharia e um agente repararia código gerado que não escreveu.
- *Rodar os próprios testes do cm6 e os interpretadores em TypeScript contra o Ferrum por um binding de JavaScript*, sem portar nada. Isso precisa de uma fachada de JavaScript no formato do cm6 sobre todo item público, com callbacks cruzando a fronteira e posições convertidas dentro dela: o mesmo número de bindings que de ops, numa forma que nenhum usuário do Ferrum jamais chamará, mais uma dependência própria. Os testes portados também mostram que a API em Rust consegue expressar o que os usuários do cm6 escrevem, o que uma fachada esconderia.
- *Reproduzir cada fixture com os resultados gravados do cm6 no lugar do Ferrum* para provar o avaliador nos 4.965 programas antes de qualquer código. Isso precisa de um modelo da ordem em que cada op avalia os seus argumentos, por um ganho que os 47 casos e o trace já dão com uma fração do trabalho. Retomada se E18 for refutada.
- *Um crate compartilhado para o núcleo do replayer agora.* O `ferrum-view` lerá a mesma linguagem, mas o que ele compartilha além do avaliador não se sabe. O módulo de linguagem do núcleo não importa nada de `ferrum_state`, o que uma ferramenta confere, então levantá-lo depois é uma mudança de lugar.
- *Deixar o plano como estava.* Ele era sólido no que prova a paridade; deixava para agentes quatro coisas que uma execução ou um join decide.

**Custo.** O passo R acrescenta um contexto: R 250.000 e as verificações de U1 500.000, contra 700.000 antes. A ferramenta da etapa é trabalho do orquestrador antes de U0. Em troca, a parte reutilizável do replayer é medida à parte da parte por chunk, que é o que os orçamentos de U2 a U4 e do `ferrum-view` precisam.

**Confiança.** Alta no texto da intenção e em manter os bindings com um agente. Alta em que os casos de linguagem e o trace estão certos em espécie; média-alta no tamanho deles (47 casos cobrem toda op da linguagem, não toda interação). Média nos orçamentos de R e U1: nenhum passo de implementação foi medido. Média-alta na forma do documento de evolução: o seu teste é se uma revisão posterior usa as suas perguntas.

**Reabre.** E18, E19 ou E20 refutadas; um vocabulário de ops no `ferrum-view` regular o bastante para declarar (então um gerador de bindings é perguntado de novo, com esse fato); uma revisão do método que não use [`docs/workflow/evolution.md`](../workflow/evolution-ptbr.md).

**Levantado por mim, sem ser pedido.** (1) A comparação literal de G3 era um passo de conformidade para um defeito feito no passo das verificações; agora ela roda onde o defeito é feito. (2) O replayer do `ferrum-state` também é o condutor do oráculo diferencial (G5) e do delta de melhorias, então o seu diretório de fixtures precisa ser um parâmetro desde a primeira versão. (3) A pergunta do mantenedor supôs que as fixtures são "100% estruturadas"; as entradas são, os bindings das ops não, e essa fronteira é onde está o trabalho do agente.

## 2026-11-15 · M21: uma linha do ledger nomeia o modelo que serviu a execução

**Pergunta (M21).** Uma linha `step` de `docs/progress/ledger.jsonl` dizia com que esforço uma execução foi feita mas não que modelo a fez, então uma execução do consultor no Fable 5.2 em `medium` era lida como uma execução Opus em `medium`.

**Decisão, do mantenedor** (as palavras dele: `dev/maintainer/instructions/2026-11-15-modelo-no-ledger.md`; executada pelo orquestrador por instrução dele, sem chamada do consultor). Toda linha `step` tem um campo `model`, o id do modelo que serviu a execução (`claude-opus-5-5`, `claude-fable-5-2`), nunca um alias. As linhas já escritas são preenchidas a partir do fato que o mantenedor deu: desde 2026-11-13 o orquestrador e o consultor rodaram no Fable 5.2 em `medium`; toda outra linha é Opus 5.5.

**O que foi mudado.** `tools/ledger.py`: `model` é uma chave obrigatória de `step`, um valor que não é um id de modelo é recusado, e o relatório imprime as execuções por papel, modelo e esforço (visto: uma linha sem `model` e uma linha com `model=opus` são ambas recusadas). `docs/progress/ledger.jsonl`: as 78 linhas `step` levam `model`; as quatro linhas do orquestrador de 2026-11-13, registradas com esforço `none`, agora dizem `medium`. [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "State", [`tools/README.md`](../../../../tools/README.md) e [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md) dizem isso.

**Deixado como registrado, não verificado.** Uma linha do consultor de 2026-11-13 ("A pilot review") diz esforço `high`, onde o fato do mantenedor diz `medium` desde esse dia; o seu modelo é definido como Fable 5.2 e o seu esforço fica inalterado, porque nada aqui mostra qual dos dois está certo para essa execução.

**Pesa sobre revisões posteriores.** E3 e os orçamentos da revisão do piloto comparam linhas por esforço; agora leem o modelo ao lado. O modelo da linha de um worker é o que a sua definição nomeia (`.claude/agents/*.md`), que o orquestrador não vê confirmado no aviso de uma execução terminada; o aviso de uma execução falha o nomeou (`claude-opus-5-5`, passo R, 2026-11-15).

**Texto que obriga.** `tools/ledger.py` (docstring e `KEYS`); [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "State".

## 2026-11-15 · A revisão do piloto da implementação do ferrum-state: o que muda no método

*Decidido pelo consultor na revisão do piloto da implementação do `ferrum-state` ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §7). A parte do crate (Q84, Q85, as entradas deixadas de fora, os orçamentos): [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "A revisão do piloto da implementação". Texto que obriga: `rustfmt.toml`; [`.claude/rules/rust-crates.md`](../../claude/rules/rust-crates-ptbr.md) Code 5; `tools/impl_check.py`; `tools/ledger.py`; [`tools/README.md`](../../../../tools/README.md); `docs/parity/ferrum-state/plan.md` "Ported tests and written tests" e o parágrafo sobre um worker por vez. Ledger: E25 a E29, e os resultados das expectativas do piloto.*

**1. O código é formatado, e a ferramenta de todo passo o confere.** O passo R relatou que `cargo fmt --check` diferia nos testes e em `charcategory.rs`, sem configuração e sem verificação. Código não formatado é dívida que todo diff posterior carrega, e conferi-lo é trabalho de ferramenta, sem tokens. A configuração é aquela em que o crate já estava escrito: com `max_width = 120` e `use_small_heuristics = "Max"`, 28 hunks em 14 arquivos diferem; com os padrões do rustfmt, 311 hunks em 29 arquivos. Então a mudança reformata o mínimo do que existe. `cargo fmt --all -- --check` roda em todo subcomando de `tools/impl_check.py` (visto falhar nos 14 arquivos); os workers rodam `cargo fmt --all` antes das suas verificações. O orquestrador formata a árvore uma vez, num commit próprio, e lista os arquivos de teste como mudados só para `rustfmt.toml`, para que a verificação "checks unchanged since their commit" continue exata. *Perdido:* os padrões do rustfmt (dez vezes a agitação, por uma largura em que ninguém aqui lê); nenhuma verificação (a dívida cresce a cada unidade).

**2. Um modelo de uma unidade escrito pelo seu `test-writer`.** O test-writer de U1, sem ser pedido, escreveu um modelo plano de `Text` em rascunho para rodar suas ops antes de o código existir: 697 fixtures `equal` e a execução de controle em zero contra ele, e o primeiro replay do código real não deu nenhum mismatch. Um modelo não pode fazer um falso positivo: os valores esperados vêm do cm6 seja o que for que os rode, e a execução de controle pega um replayer que compara menos. Seus riscos são custo e contaminação. Então é o meio próprio do worker dentro do seu orçamento, nunca commitado nem mostrado a um implementer, relatado como contagens contra um modelo, e escrito só onde descarta estrutura e mantém valores; onde os valores são o algoritmo (change sets, camadas de range sets, slots de state), é a unidade escrita duas vezes por quem não deve escrevê-la. Nenhum orçamento conta com um, e rodadas de uma verificação errada são orçadas em vez disso. *Perdido:* proibi-lo (comprou o primeiro replay limpo de U1 por uma parte de um orçamento); exigi-lo (para U2 e U4 ele é o código); um modelo compartilhado com o implementer (as verificações seriam então escritas contra o código que verificam). Reabre: três rodadas de uma verificação errada numa unidade.

**3. Um worker por vez**, ao longo do estágio: as razões estão no registro do crate. O que generaliza: uma lição de um passo de código chega às verificações da unidade seguinte só se elas forem escritas depois dele, e um worktree isolado não tem toda entrada não rastreada (`mirrors/`, `.harness/`, `target/`).

**4. O que não tem fixture comparada é classificado pela ferramenta.** `code` e `handoff` imprimem os comportamentos que uma linha da classe `form` nomeia e aqueles cujas fixtures todas precisam de entrada que as assinaturas excluem, e falham nos demais. Uma lista de tais comportamentos nunca é escrita à mão; a lista impressa é lida pelo consultor com o arquivo do que é deixado de fora.

**5. Uma expectativa com vários pontos de verificação recebe um resultado `partial`** (`tools/ledger.py`): o relatório a mostra aberta com a data do resultado parcial. Cinco expectativas deste estágio nomeiam tanto o piloto quanto o fim do estágio; fechá-las no piloto largaria a segunda medição, e reemiti-las cada uma sob um id novo espalharia uma expectativa em duas. Um valor diferente dos quatro resultados é recusado (visto).

**Confiança.** Alta em 1, 4 e 5. Média-alta em 2: uma unidade medida, e a evidência de que ajudou é um replay limpo. Média-alta em 3.

**Reabre.** E27 ou E28 refutadas; um estágio que rode sem corte por limite de uso (3).

## 2026-11-19 · A revisão do fim do estágio da implementação do ferrum-state

*Decidido pelo consultor no fim da implementação do `ferrum-state` ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §7). A parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "O fim do estágio de implementação". Texto que obriga: `tools/ledger.py` (o que `tokens` conta), `tools/impl_check.py` (duas mensagens), [`docs/workflow/evolution.md`](../workflow/evolution-ptbr.md) §2; ledger: os resultados de E4 a E36 cujo ponto era este estágio, E38 a E40.*

**Para onde foram os tokens.** O estágio conta 8.221.508 na unidade do ledger, contra cerca de 6 milhões planejados (E6, refutada). Os passos dos workers somaram cerca de 5,0 milhões, dentro do que a tabela e as rodadas do plano permitiam; as dezesseis chamadas do consultor somaram cerca de 3,2 milhões, 39 por cento do estágio. Rodadas que mudaram verificações depois do seu código: nove do `test-writer`, 325.774, 4,0 por cento (E19). Os passos que fizeram o que um passo posterior achou: as verificações de U4b (7, achados no passo de código de U4), e as minhas próprias decisões deste estágio (quatro escapes baixos, de Q75 a Q78, Q92 e Q93, Q96 a Q99, Q100 a Q104; mais quatro achados nesta chamada: os dois sites que Q109 deixou passar, a lista de uma linha calculada sem D12, e a regra de E26 aceitando comportamentos com uma metade que o Ferrum pode expressar). Então o estouro é do consultor, e é o preço de as perguntas de cada passo serem decididas lendo o cm6 de novo em vez de argumentadas; não faço mudança nisso agora, porque o ledger não distingue o contexto fixo de uma chamada da sua leitura (próximo ponto), e uma mudança sem esse número seria um palpite.

**O que `tokens` do ledger conta.** O número é o `total_tokens` do aviso de conclusão de uma execução. A documentação do Claude Code diz que o `totalTokens` da ferramenta Agent cobre só a última requisição da execução, entrada, saída e cache juntos, e "não é um total sobre toda a execução" (`mirrors/claude-code-docs/en/hooks.md`, a tabela do `tool_response` da ferramenta Agent); um total sobre uma execução de cem requisições seria de dezenas de milhões, não os 200.000 a 560.000 registrados, então o ledger vem contando o contexto com que cada execução terminou. Essa é uma medida consistente de quanto uma execução teve de reter, e todo orçamento e expectativa aqui está nessa unidade, então as suas comparações valem. Não é o que o trabalho consumiu, e uma execução que compactou conta a menos. `tools/ledger.py` agora diz isso, e o orquestrador confirma a fonte. Uma contagem verdadeira precisa dos contadores de uso que `mirrors/claude-code-docs/en/monitoring-usage.md` descreve, que precisam do setup do ambiente; pedida quando uma decisão depender do consumo e não do tamanho. *Perdido:* renomear toda linha (a unidade não mudou, só o seu nome era impreciso).

**Duas mensagens de ferramenta que foram lidas errado.** `handoff` imprimiu "99 of 143" para 99 que valem e 44 que não, e as cinco primeiras fixtures de uma lista de 34; ambas me chegaram como o inverso e como cinco. Cada linha agora imprime as duas contagens e a lista inteira. Uma mensagem que um leitor pode tomar de dois modos é um defeito da ferramenta, como uma exceção silenciosa.

**Uma regra ampliada é aplicada por uma execução sobre o arquivo, não por recordar seus sites.** Q109 disse que todo site foi lido e deixou passar dois (rangeset.ts:290, facet.ts:547); esta aprovação os achou agrupando toda entrada deixada de fora por chunk, op e argumento com seus valores. `handoff` imprime esse agrupamento de agora em diante; a próxima ampliação de D12, e a aprovação do arquivo do que é deixado de fora do `ferrum-view`, o leem.

**Para o plano da implementação do `ferrum-view`, não mudado agora.** Cinco perguntas deste estágio foram uma assinatura que não podia receber o que uma fixture passa (Q87, Q97, Q100, Q110, Q115; E21 esperava no máximo três). `raw/fixture-ops.jsonl` guarda os tipos que cada op passa, então um join desses tipos contra as assinaturas do esqueleto pode rodar antes de o esqueleto ser aprovado. É ponderado quando esse plano for escrito.

**Confiança.** Alta na leitura de `tokens` (a documentação e o tamanho dos números concordam); a confirmação do orquestrador a fecha. Alta nas duas mensagens. Média no agrupamento como guarda: mostrou os dois deslizes aqui, e E40 o mede.

## 2026-11-24 · M22: as verificações de um estágio terminado significam o mesmo em toda sessão

*Decidido pelo consultor (M22, levantada pelo orquestrador). Texto que obriga: `rust-toolchain.toml`; [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Versions"; `docs/parity/ferrum-state/plan.md` "Conformance" passo 1 (o nightly datado); `dev/maintainer/ambiente.md`. Ledger: E44.*

**Pergunta.** Num contêiner novo (node 22.23.5, rustc 1.100.0) `spec_check ferrum-state` falhou em 215 fixtures cuja única diferença era o carimbo `engine.node` (22.23.4 gravado), e `handoff` falhou em 8 avisos de um lint do clippy novo desde 1.97.0 (`chunks_exact` com tamanho constante, `crates/ferrum-state/src/change.rs`). Nada fixava nenhuma das duas versões.

**Para que serve uma verificação decide em qual versão ela deve rodar.** As duas falhas são de tipos diferentes.
- *O Rust* roda as próprias verificações do Ferrum: build, lints, rustfmt, o formato JSON do rustdoc (que `tools/ferrum_pub.py` lê, formato 57 em 1.97), e os dados Unicode do Ferrum (Q7: categorias de palavra vêm do `char` do Rust). Uma toolchain mais nova muda o que essas verificações dizem sobre código que não mudou, então o mesmo commit passa numa sessão e falha na seguinte, e nenhuma falha pode ser distinguida de deriva sem um diff à mão. Essa é uma verificação cujo significado se move; ela é fixada. *Testado:* `rustup toolchain install 1.97.0` levou 18 segundos aqui; o `rustup` instala sozinho a versão de um arquivo de toolchain na primeira chamada de `cargo` (testado com 1.96.0 num diretório de rascunho); com 1.97.0, `python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2` termina "checks passed" neste contêiner no node 22.23.5. `Cargo.toml` já declara `rust-version = "1.97"`. O nightly de que a cobertura precisa é fixado por data no comando do plano (`nightly-2026-11-23`, instalado aqui em cerca de 20 segundos com `llvm-tools-preview`).
- *O Node* roda o cm6, e a sua saída é a referência. Se um Node mudasse um resultado, isso seria um fato sobre a referência, e a verificação de regeneração falhar é o alarme certo. A versão de patch não mudou nenhum resultado aqui: as 215 linhas diferiam só no carimbo. Os outros dois membros do carimbo, `unicode` e `icu`, são os dados da engine de que os resultados dependem (Q7); `node` é uma descrição que nenhum leitor de uma fixture usa (o interpretador e o replayer deixam `engine` de fora). Então o carimbo mantém `unicode` e `icu` e tira `node`, e a versão do Node de cada veredicto é gravada onde `conformance.md` §1 já pede. Fixar o Node em vez disso tornaria o alarme silencioso: uma sessão teria de instalar o Node antigo, e um resultado que muda nas engines de hoje nunca seria visto.

**Decisão.**
1. `rust-toolchain.toml` fixa 1.97.0 (perfil mínimo, clippy e rustfmt); o nightly da cobertura é `nightly-2026-11-23`. Uma mudança de toolchain é um commit próprio, entre estágios, que roda de novo as verificações de todo crate terminado, corrige o que lints novos acham, e compara `char::UNICODE_VERSION` com o `engine.unicode` das fixtures. Os 8 avisos de 1.100.0 são corrigidos então, não agora: o código foi aprovado em 1.97.0, e a conformidade está prestes a lê-lo.
2. Os escritores de `engine` no chunk `text` (`docs/parity/ferrum-state/oracle/cm6/text/gen-category.ts:26`, `probe-category.ts:9`, `s4-tags.ts:237`, e os comentários em `gen-category.ts:8` e `interp.ts:8`) param de escrever `node`; as 215 fixtures de `fixtures/text.jsonl` são regeneradas, diferindo só nesse membro. O orquestrador faz a mudança, já que os geradores são da especificação, e confere que o diff é exatamente os 215 membros `node` e que `spec_check` então passa no Node do contêiner.

**Perdido.** *Fixar o Node* (um `.nvmrc` ou um Node baixado pelo harness): mantém a verificação passando escondendo a única mudança que ela existe para mostrar. *Comparar fixtures ignorando `engine.node` em `spec_check`*: uma exceção na ferramenta para um campo que ninguém lê, onde os dados podem simplesmente não guardá-lo. *Corrigir os lints agora*: muda código aprovado no início da conformidade pela opinião de uma ferramenta, e a próxima toolchain traria os próximos lints de qualquer modo. *Seguir o stable mais novo*: toda sessão poderia achar falhas novas em trabalho terminado.

**Confiança.** Alta no Rust: testado. Alta na parte do Node: o diff mostrou só o carimbo; o que não verifiquei é que nenhum Node de outra versão minor muda um resultado, que é o que a verificação agora relata se acontecer. **Reabre.** Um Node que mude o resultado de uma fixture; uma razão para subir `rust-version` (uma biblioteca, uma feature), que é então o passo de toolchain do item 1.

## 2026-11-24 · M23 e M24: orçamentos como contexto, um stop-loss que consegue parar, e onde o G8 é escrito

*Decidido pelo consultor (M23 e M24, levantadas pelo orquestrador em 2026-11-24 no passo 1 da conformidade do `ferrum-state`). Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets" e "Stop-loss", §8 (a transcrição); [`.claude/agents/test-writer.md`](../../claude/agents/test-writer-ptbr.md) (guarda de escrita); `docs/parity/ferrum-state/plan.md` "Conformance" passo 2. Ledger: E43 (parcial), E48, E49.*

**M23. O passo 0 usou 55.034 tokens de um orçamento de 30.000.** *O que o número é.* O ledger conta o tamanho da última requisição de uma execução (2026-11-19, "O que `tokens` do ledger conta"): o contexto com que o worker terminou, não o que consumiu. Então um orçamento é um tamanho de contexto, e o meu para o passo 0 estava abaixo do que o cartão exigia que ele contivesse: as menores execuções de um `test-writer` ou de um `implementer` neste crate terminam em cerca de 15.000 tokens (14.427, 15.771, 16.198 no ledger), que é a definição, as regras que um arquivo do crate carrega e um cartão; o cartão do passo 0 pedia `driver.rs` (cerca de 740 linhas), `rules.rs`, a docstring e `control()` de `tools/impl_check.py`, e uma execução de ferramenta de 1.123 segundos cuja saída ele guardou. São 50.000 a 60.000 pela mesma aritmética, que é o que ele usou. O estouro é da estimativa, não do worker: terminou numa tentativa e toda verificação passou. *Decisão.* Um orçamento é estimado quando o cartão é escrito, como a menor execução do papel mais os arquivos que o cartão pede para ler inteiros mais a saída de ferramentas que ele guarda mais um terço (`README.md` §5 "Budgets"); o valor do plano é um teto contra o qual a estimativa é conferida, e um cartão cuja estimativa o excede o diz. Os orçamentos dos passos 2 a 4 são estimados desse jeito quando os seus cartões são escritos. *A linha de parada que não conseguia parar.* O orquestrador escreveu que um worker só retorna no seu fim (`learnings.md` W51). Isso vale para o aviso, não para a execução: a transcrição de um subagent em execução guarda o `usage` de toda requisição, e eu li a minha própria enquanto ela rodava (`README.md` §8). O orquestrador a vigia desde a criação e para o worker na linha com `TaskStop`, depois de testar as duas coisas no seu próximo worker. A mesma transcrição dá o que uma execução consumiu (a soma sobre as suas requisições), que falta ao ledger desde 2026-11-19: `tools/ledger.py` ganha uma chave opcional `consumed` ao lado de `tokens`, preenchida a partir da transcrição pelo orquestrador, para que uma decisão posterior sobre custo possa se apoiar no consumo. *Perdido:* subir os valores do plano por um fator (repete o erro em outra escala); tirar a linha de parada para workers que retornam no fim (a linha agora é aplicável). *Confiança:* alta na leitura do número; média na estimativa, que E48 mede nos passos 2 a 4.

**M24. O G8 é de um `test-writer`, e a sua guarda recusou os caminhos.** *Quem o escreve.* Benchmarks são escritos a partir das linhas `cost`, e as suas entradas são escolhidas para mostrar a classe de custo; um autor que leu o código poderia escolher entradas que o favoreçam, então fica o papel que não viu a implementação. *Onde.* `crates/ferrum-state/benches/g8.rs`, um alvo com `harness = false`, cuja entrada `[[bench]]` no manifesto do crate o orquestrador acrescenta (três linhas, antes do cartão); o script do cm6 e os resultados dos dois lados em `docs/parity/ferrum-state/bench/`. A guarda do `test-writer` agora permite `crates/*/benches/**` e `docs/parity/*/bench/**`; `oracle/` continua fechado para ele, já que os seus geradores são da especificação. *Com quê.* `std::time::Instant` e `std::hint::black_box`, a mediana de execuções repetidas, dos dois lados pelo mesmo método: uma classe de crescimento ao longo de um fator de 100 é visível sem as estatísticas que um crate de harness acrescenta, e `design.md` §1 diz "No other" dependência por uma razão que vale também para dev-dependencies (toda dependência é revisada e licenciada). *Quando.* O worker roda cada entrada no tamanho n para vê-la funcionar; a execução cronometrada é do orquestrador, quando mutação e replays não estão dividindo a máquina. *Escopo.* Uma entrada por item que tem um comportamento local ou logarítmico (236 itens), não por comportamento; os 173 comportamentos que nenhum padrão de `conf_check costs` resolve são classificados primeiro pelo worker, e eu leio essa classificação na aceitação. *Perdido:* testes sob `tests/` com `#[ignore]` (construídos em debug por `cargo test`, e um arquivo que `impl_check` contaria como arquivo de teste de uma unidade); um binário em `examples/` (sem entrada no manifesto, mas exemplos são o que uma aplicação lê como uso); criterion (uma árvore de dependências para estatísticas de que a classe não precisa). *Confiança:* alta.

## 2026-11-24 · M25 e M26: como o trabalho de um verifier de conformidade é dividido, e como conta um mutante que dá timeout

*Decidido pelo consultor (M25 e M26, levantadas pelo orquestrador no passo 3 da conformidade do `ferrum-state`). Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets"; [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) §2, G2 "Mutation"; `docs/parity/ferrum-state/plan.md` "Conformance" passos 1 e 3. Ledger: E50, E51.*

**M25. O verifier de U1 não coube no orçamento do seu cartão.** *O que os números dizem.* Terminou em 189.546 tokens contra uma estimativa de 140.000 (1,35 vez, abaixo da linha de parada de 1,5) depois de 67 requisições que consumiram 6.966.849, com 140 veredictos escritos e três partes deixadas: as linhas de cobertura e os resultados de ramo de U1, a leitura do núcleo do replayer, e os hazards rastreados um a um. O seu maior custo foi o que tornou valiosos os seus veredictos de mutante: construiu cada um dos 26 mutantes sobreviventes numa cópia do crate e rodou uma sonda contra ele, o que transformou 20 em achados confirmados com entradas e 6 em equivalentes mostrados (W52), onde uma leitura dá palpites. A estimativa do cartão contava arquivos a ler e veredictos a escrever, não execuções. As outras unidades são maiores: 50, 36, 33 e 66 itens amostrados contra os 35 de U1, e 13, 29 e 16 sobreviventes, com os timeouts ainda a classificar (M26). Um cartão por unidade então estouraria em todo lugar, e uma execução perto de 200.000 tokens é onde partes são largadas por orçamento, como aqui.

*Decisão.*
1. Um orçamento conta toda execução que o cartão pede, ao lado dos arquivos e da saída de ferramentas (`README.md` §5); um cartão cuja estimativa está acima de cerca de 140.000 é dividido pelo tipo de trabalho, para que nenhuma execução retenha o que outra parte precisa.
2. Para este estágio, a verificação de cada unidade são duas execuções: *leituras* (testes escritos, casos amostrados, hazards, a lista do G9, as listas do G7, as leituras do replayer) e *lacunas* (mutantes sobreviventes rodando-os, resultados de ramo perdidos e linhas não classificadas, as divergências de G5 da unidade). Uma unidade cujas duas estimativas somam menos de 140.000 roda como uma. O resto de U1 é uma execução, que também escreve de novo os três veredictos que Q136 resolve.
3. Duas partes do trabalho são determinadas por dados, e vão para ferramentas do orquestrador antes da próxima execução: quais verificações nomeiam o comportamento em que um hazard fica (`conf_check hazards <unit>`, a partir do que `handoff` escreve), e aplicar um mutante, construir uma sonda contra ele e comparar a saída da sonda com a do não mutado (`conf_check mutant-probe`, o script de 23 linhas do verifier de U1 generalizado). O verifier mantém o que precisa de julgamento: se uma verificação exercita o hazard, quais entradas uma sonda deve conter para alcançar um mutante, e qual comportamento uma diferença quebra. A ferramenta de sonda é testada nos 26 mutantes de U1 e deve dar os 20 e 6 do verifier antes de uma execução de lacunas se apoiar nela.

*Perdido.* Um orçamento maior para uma execução por unidade (o contexto passaria de 200.000 em U2 e U4b, e as partes mais provavelmente largadas são as que nenhum passo posterior lê); julgar mutantes só lendo (mais barato, e o que W52 mostra que teria perdido a confirmação de todos os 20); uma divisão por itens (cada execução então lê as mesmas fontes e listas, e as duas metades precisam da sonda). *Confiança:* média-alta; E50 a mede nas próximas execuções. *Reabre:* uma execução dividida que termine muito abaixo da sua estimativa (a divisão não era necessária), ou uma execução de lacunas cuja ferramenta de sonda não reproduza os veredictos de U1.

**M26. Um mutante que dá timeout.** *O que a reexecução mostra até agora.* Às 17:13 UTC, 10 dos 86 mutantes rodados de novo com `--timeout 300` (33 vezes a linha de base de 9 segundos) tinham todos dado timeout de novo, e todo log nomeia testes que rodaram por mais de um minuto: casos portados do cm6 como `test_cm6_state_21_can_split_changes` e `test_cm6_change_12_can_map_a_deletion_over_an_overlapping_replace`, cujos binários de teste terminam em 0,05 segundo sem mutação (`mutants.out/log/baseline.log`). São laços que não terminam, não código lento. *Decisão.* Um timeout não é sobrevivente por padrão, nem pego por padrão; os logs decidem. Um que dá timeout de novo a cerca de trinta vezes a linha de base enquanto o seu log mostra um teste de um binário de menos de um segundo ainda rodando depois de um minuto é pego por travamento, e o veredicto o conta à parte dos pegos. Qualquer outro (esperado só onde o teste de longa duração é o teste de replay, que roda por segundos) é rodado mais uma vez a dez vezes esse limite e conta pelo seu resultado ali, ou como travamento. Um que termina no limite mais longo conta pelo seu resultado, e um sobrevivente vai para o verifier da sua unidade como qualquer outro. `conf_check mutants-missed` imprime a classificação a partir dos logs, para que ninguém leia 86 logs. *Por que um travamento conta como pego.* Uma verificação que nunca termina nunca passa, e um laço que quem edita veria como um editor congelado é o que os testes proíbem: eles esperam um resultado. *Perdido:* contar todo timeout como pego (um mutante que só torna o código mais lento então passaria sem leitura; o segundo limite o separa); contar todo timeout como sobrevivente (72 veredictos de verifier sobre mutantes que os logs já resolvem). *Confiança:* alta na regra; a parcela de timeouts que precisam do segundo limite é a medição de E51. *Reabre:* um timeout classificado como travamento que termine num limite mais longo.

## 2026-11-24 · M27: o que enche o contexto de um verifier, e como o resto do passo 3 roda

*Decidido pelo consultor (M27, levantada pelo orquestrador quando o stop-loss disparou na segunda execução da verificação de U1). Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets" e "Stop-loss"; `docs/parity/ferrum-state/plan.md` "Conformance" passo 3 e "Expected cost"; `docs/parity/ferrum-state/cards/verifier.md` (tipos de execução, as linhas `hazard`, o parágrafo de orçamento); [`docs/workflow/learnings.md`](../workflow/learnings-ptbr.md) W53 (corrigido). Ledger: E48 e E50 refutadas, E54, E55.*

**Pergunta.** O resto de U1 foi estimado em 115.000 pela regra que M25 emendou e foi parado em 178.008 com duas das suas quatro partes feitas. A pergunta leu o estouro como os valores da regra para execuções (10.000) e para o trabalho próprio do worker (um terço) sendo baixos demais.

**O que as transcrições mostram.** Medi as duas execuções de U1 a partir das suas transcrições com um script (por requisição: as quatro contagens de uso, os resultados de ferramenta por ferramenta e pelo que o comando leu, os anexos, a própria saída do worker), e atribuí o crescimento de contexto de cada requisição ao que chegou antes dela.
- *As execuções não eram o custo.* Dos 59 resultados de shell da segunda execução, os que rodaram uma ferramenta, um build ou uma sonda deram cerca de 700 tokens; o resto leu arquivos (`sed` sobre `driver.rs`, `lang/`, `src/`) ou dados (`python3` sobre `raw/*.jsonl`). Na primeira execução, a que julgou 26 mutantes rodando-os, a saída de ferramentas e sondas foi cerca de 8.500 tokens. Então a premissa de M25, de que rodar os mutantes encheu a primeira execução, também estava errada: nas duas execuções a leitura encheu o contexto, e a divisão que M25 fez ainda vale por outra razão (abaixo).
- *Um byte custa cerca de 0,43 token, não 0,25.* Nos sete maiores resultados únicos sem nada mais chegando no mesmo passo, o contexto cresceu um token a cada 2,1 a 2,7 caracteres (um resultado de 14.301 caracteres acrescentou 6.855 tokens; um de 18.366 acrescentou 6.852). O que estes agentes leem é código com números de linha, linhas JSON e Markdown cheio de ids, que tokeniza bem abaixo dos quatro caracteres por token que a regra supunha. A lista do cartão do que ler estava mais ou menos certa em bytes e 1,7 vez curta em tokens.
- *A base estava curta.* A primeira requisição foi 10.494 tokens. A primeira leitura sob `crates/` anexa as regras com escopo ali (`decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`: 34.700 bytes), cerca de 12.000 tokens, que a base de 15.000 da regra (medida em papéis que as tinham) não dava ao verifier; com o seu cartão, cerca de 27.000.
- *Consultas fora do cartão são uma constante do papel.* As duas execuções gastaram cerca de 30.000 tokens lendo o que nenhum cartão listava e toda verificação precisa (`design.md` §10, linhas de decisão, linhas de comportamento extraídas com `python3`, o próprio arquivo de veredictos da unidade).
- *O trabalho próprio é cerca de 0,45 do que ela lê.* Os tokens de saída (raciocínio, que fica no contexto, e as chamadas de ferramenta) foram 48.123 contra 119.383 tokens de entrada acrescentados na segunda execução (0,40), 54.417 contra 121.449 na primeira (0,45). "Um terço" estava perto; o erro estava no que ele multiplicava.
- *O que eram os outros números da pergunta.* O extrato de hazards foi lido uma vez, em três partes de um arquivo (três chamadas `Read`), não seis vezes. A execução parou depois de conter a lista de hazards (cerca de 18.000 tokens) e antes de rastrear qualquer hazard, então nenhuma execução mediu ainda quanto custa rastrear um hazard.

Com os termos corrigidos, o cartão da segunda execução chega a cerca de 180.000 tokens para as suas quatro partes: a linha de parada foi cruzada porque a estimativa estava errada, não porque o worker se desviou.

**Decisão.**
1. *A regra de orçamento* (`README.md` §5): a estimativa é a base do papel (primeira requisição, as regras que os seus caminhos carregam, o seu cartão), mais 1,45 vez o que ele lê ou guarda, a cerca de 2,3 bytes por token, com as consultas do papel fora do seu cartão contadas (cerca de 30.000 para um verifier de conformidade). Um cartão acima de cerca de 140.000 é dividido por tipo de trabalho, depois por grupo de itens; duas partes que cabem juntas rodam juntas.
2. *Uma execução parada na sua linha não é retomada.* Ela contém o que a sua linha permite; retomá-la acrescenta o trabalho restante por cima. Os seus veredictos acrescentados valem e a próxima execução parte do arquivo da unidade. A execução parada de U1 não é retomada.
3. *A verificação de cada unidade é dividida em três tipos* (`plan.md` passo 3): *tests* (G2, G3), *hazards* (hazards do G7 um a um, o G9 e as listas do G7, a leitura do replayer de U4b, as linhas `item`), *gaps* (mutantes por sonda, resultados de ramo e linhas, divergências de G5, sobreviventes da reexecução de timeouts). A divisão de M25 em leituras e lacunas punha os hazards e os testes numa execução; com a leitura custeada certo, as leituras de nenhuma de U2 a U4b cabem em 140.000. O corte é por tipo porque cada tipo lê fontes diferentes: a execução de testes lê arquivos de teste e os testes do cm6, a execução de hazards lê o código da unidade e os hazards, a execução de lacunas lê linhas mutadas e escreve sondas. Onde um tipo ainda está acima de 140.000, é cortado por grupo de itens (classe ou função do cm6), o que mantém um módulo por execução onde a unidade tem dois.
4. *Veredictos de hazard ganham as suas próprias linhas.* O cartão não tinha tipo para um hazard, então uma execução podia rastrear todo hazard e não deixar linha mostrando que o fez, e a completude que E50 pedia não podia ser contada. Cada hazard ganha uma linha de tipo `hazard`, id `<behavior id>:h<n>`, veredicto `EXERCISED` com a verificação ou `FINDING`; a verificação da execução as conta contra a lista da ferramenta.
5. *Duas ferramentas primeiro, porque a saída delas são dados que os verifiers agora juntam à mão.* `conf_check hazards` imprime, por comportamento, o seu texto, as linhas de decisão do seu item, as suas fixtures comparadas por classe de texto e as ops que elas rodam, e os ids de hazard, restritos a grupos de itens; as consultas `python3` dos verifiers sobre `raw/behaviors.jsonl` e `raw/decisions.jsonl` eram quase metade das suas consultas (cerca de 13.400 e 14.100 tokens), e se uma fixture comparada contém texto fora do ASCII resolve a primeira metade de todo hazard de D1. `ledger.py usage` ganha a decomposição que fiz aqui, para que cada piloto recalibre a regra a partir da sua própria transcrição por uma ferramenta, não pela minha leitura.
6. *O resto de U1 é o piloto do rastreamento de hazards*, em duas execuções: `Text` e `Line` (84 hazards, cerca de 140.000), depois os outros grupos (67 hazards) com as três linhas que Q136 resolve (cerca de 120.000). Os veredictos que as duas execuções anteriores escreveram ficam. Depois delas o orquestrador toma os tokens por hazard da decomposição e estima as execuções de hazards de U2 a U4b a partir desse número. Depois U2, U3, U4a, U4b, cada uma testes, hazards, lacunas, com as estimativas que o plano lista. As lacunas de U1 rodam de novo só se a reexecução de timeouts deixar sobreviventes em `char.rs` ou `column.rs`.

**O que custa.** O passo 3 chega a cerca de 2,3 milhões na unidade do ledger (367.554 já gastos em U1), contra os 1,05 milhão planejados. Esse valor soma o contexto final de cada execução. O que as execuções consomem (a soma sobre as suas requisições) não cresce com a divisão: a parte fixa de uma execução (base e consultas) está em toda requisição, qualquer que seja a execução que a faz, e a parte que cresce com o trabalho é quadrática no comprimento de uma execução, então execuções mais curtas consomem menos pela mesma leitura. O valor do ledger sobe porque a base de cada execução é contada de novo; o consumo, que é o que o plano paga, desce. *Não medi isso nestas execuções*; os resultados de E54, com `consumed` gravado por execução, o mostrarão.

**Perdido.**
- *Subir o valor das execuções e o terço*, como a pergunta o lia: teria feito caber a segunda execução corrigindo os termos errados, e falhado na próxima execução que lê mais e roda menos.
- *Retomar a execução parada*: rastrearia 151 hazards por cima de 178.000 tokens.
- *Um orçamento maior por unidade, sem divisão*: uma unidade perto de 300.000 tokens, onde a primeira execução mostrou partes largadas.
- *Rastrear uma amostra de hazards*: o G7 pede que todo hazard tenha uma verificação, todo item com hazard está na amostra por design (todos os 707 hazards estão em itens amostrados), e um hazard sem verificação é exatamente a divergência silenciosa que nada depois acha. Evidência mais fina não é a economia.
- *Deixar as regras de `crates/**` fora do contexto de um verifier*: o verifier confere código contra `decisions.md`; o arquivo de nomes é o único que ele mal usa, cerca de 4.000 tokens por execução, que não valem uma mudança no que carrega onde.

**Confiança.** Alta no diagnóstico: duas transcrições concordam em todo termo, e a regra corrigida reproduz a segunda execução. Média nas estimativas do plano: o valor por byte foi medido no material destes papéis e pode diferir no TypeScript do cm6; o custo de rastrear um hazard não está medido, e é por isso que as duas execuções de U1 são o seu piloto. **Reabre.** Uma execução do resto do passo 3 que termine fora de 0,75 a 1,25 vez a sua estimativa (E54); execuções de hazards cujas consultas fiquem perto de 30.000 depois da mudança na ferramenta (E55).

## 2026-11-26 · M28: estimar uma execução pelo seu tipo, e as regras que uma leitura de shell não carrega

*Decidido pelo consultor (M28, levantada pelo orquestrador no passo 3 da conformidade do `ferrum-state`; observação W54). Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets"; `docs/parity/ferrum-state/plan.md` "Conformance" passo 3 ("Estimates after M28") e passo 4; `docs/parity/ferrum-state/cards/verifier.md` ("Sources", "Budget"). Ledger: E54 resolvida, E56.*

**Pergunta.** Pela regra de M27, as duas execuções de *gaps* de U2 terminaram em 0,73 e 0,59 das suas estimativas e a execução de *tests* de U3 em 0,73, enquanto toda execução de *hazards* terminou dentro de 0,75 a 1,25. A pergunta leu isso como a regra superestimando execuções de lacunas e de testes.

**O que as transcrições mostram.** Rodei `tools/ledger.py usage --breakdown` nas três execuções e nas quatro execuções de hazards de U2 e U3. O tamanho final de uma execução é exatamente a sua primeira requisição mais a entrada que chegou mais a sua própria saída (as três somam a última requisição em cada uma), então cada termo pode ser conferido.
- *A base estava 12.000 a 15.000 alta demais na maioria delas, por acaso.* As regras de `crates/**` só se anexam quando a ferramenta Read, Write ou Edit toca um caminho sob `crates/`; os verifiers leem código com `sed` e `grep`, então se uma execução recebia as regras dependia de ela por acaso usar Read uma vez. Nas treze execuções de verifier deste passo, seis não tinham nenhuma regra de `crates/**` no contexto: os hazards dos outros grupos de U1, os hazards de `EditorSelection` de U2, as duas execuções de lacunas de U2, os testes de U3, os hazards de `RangeSet` de U3. Essas execuções julgaram D11 a D15 a partir de linhas que buscaram com grep (uma linha da tabela é uma linha, então o grep dava o seu texto inteiro, mas só das regras que elas pensaram em consultar). Isso é um defeito do cartão, não da estimativa: um verifier deve julgar contra todas as regras, então o cartão agora nomeia um arquivo para Read primeiro, e a base é então sempre a que a regra supõe.
- *Execuções de lacunas leem pouco e pensam muito.* A execução de lacunas de `change.rs` acrescentou 41.450 tokens de entrada e escreveu 50.020 próprios (1,21 vez); a de `selection.rs` 29.484 e 16.574 (0,56). Elas leem código pelas linhas que um mutante ou um resultado nomeia, nunca os arquivos de teste que a estimativa tinha contado inteiros. Então o seu custo segue o número de mutantes e resultados, não os bytes dos arquivos em que eles ficam: ajustado nas duas execuções, cerca de 27.000 de leitura fixa além da base, cerca de 4.000 por mutante e 3.000 por resultado de ramo, o que reproduz as duas execuções dentro de 2.000. Duas execuções ajustam três números frouxamente; o ajuste é um ponto de partida para a primeira parte de U3, que é o seu piloto.
- *Execuções de testes estavam certas exceto pela base e pelo seu próprio fator.* O seu trabalho próprio foi 0,38 e 0,36 do que leram, não 0,45; com as regras contadas e esse fator, a regra dá 1,07 e 1,15 para as duas execuções de testes.
- *Execuções de hazards já eram estimadas por hazard* (o valor do orquestrador a partir dos dois pilotos de U1) e terminaram entre 0,98 e 1,22; o seu próprio fator variou de 0,30 a 0,65.

**Decisão.**
1. *A base é tornada verdadeira, não baixada:* o primeiro Read de toda atribuição de verifier é `crates/ferrum-state/src/lib.rs`, então as regras carregam uma vez em toda execução (`cards/verifier.md` "Sources"); `README.md` §5 diz que regras de caminho só carregam por essas ferramentas.
2. *A regra é calibrada por tipo* (`README.md` §5): o fator de trabalho próprio é o do tipo, e uma execução cujo trabalho é uma contagem de unidades semelhantes lidas em partes é uma parte fixa mais um valor por unidade, ambos de execuções terminadas desse tipo, sendo a primeira execução assim o piloto. Para este estágio: testes 1,37 vez o que leem; hazards como antes; lacunas 25.000 de base, 27.000 fixos, 4.000 por mutante, 3.000 por resultado ou linha, 15.000 por divergência de G5 (ainda não medido).
3. *As lacunas de U3*, cerca de 240.000 por essa regra, rodam como três partes por região de `rangeset.rs` (cerca de 107.000, 110.000 e 126.000), para que um mutante e os resultados nas mesmas linhas sejam lidos na mesma execução; a parte A é o piloto das outras duas. As lacunas de U4a e U4b rodam como uma, cerca de 136.000. O valor do plano para as lacunas de U3, 130.000, vinha da regra de bytes de M27; reduzi-lo pelo fator que a pergunta viu teria posto as lacunas de U3 perto de 90.000 contra prováveis 240.000: o erro era o termo, não uma escala.
4. *As execuções sem as regras:* os seus veredictos ficam como escritos; o sexto verifier sorteia a sua amostra por execução, as linhas de cada execução pelo menos na sua parcela, para que essas seis execuções sejam reconferidas por um contexto que tem as regras (`plan.md` passo 4).

**Perdido.** Reduzir por 0,7 a estimativa das execuções de lacunas e de testes (cabe nas três execuções e falha em U3, cujos mutantes são duas vezes e meia os de U2); baixar a base ao que as execuções receberam (faria de um acaso a regra); largar a divisão em 140.000 para lacunas porque as duas execuções de hazards de U3 acima dela terminaram inteiras (terminaram, a 1,0 e 1,2 de boas estimativas; a razão da divisão eram execuções que largam partes quando a sua estimativa está errada, e a estimativa de lacunas é a menos medida agora).

**Confiança.** Alta no diagnóstico: todo termo é lido das transcrições e soma exatamente. Média nos valores por unidade: duas execuções, e os cursores de `rangeset.rs` podem custar mais por mutante que `change.rs`. **Reabre.** A parte A de U3 fora de 0,75 a 1,25 de 107.000 (a sua decomposição então dá os valores para B e C), ou uma execução de verifier cuja decomposição mostre nenhuma regra de `crates/**` carregada.

## 2026-11-26 · M29: o que o trabalho próprio de uma execução de hazards segue, e como as execuções de hazards de U4b são cortadas

*Decidido pelo consultor (M29, levantada pelo orquestrador no passo 3 da conformidade do `ferrum-state`; observação W55, corrigida). Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets"; `docs/parity/ferrum-state/plan.md` "Conformance" passo 3 ("Hazards runs after M29"); `docs/parity/ferrum-state/cards/verifier.md` ("Budget"); `tools/ledger.py` (`breakdown`). Ledger: E56 (a sua parte de hazards refutada), E57, E58.*

**Pergunta.** As duas execuções de hazards de U4a terminaram a 1,32 vez as suas estimativas (227.016 contra 172.000; 242.302 contra 183.000), onde as seis anteriores terminaram em 0,98 a 1,22. A pergunta perguntava qual é a base da regra agora que toda execução carrega as regras de `crates/**`, e se o custo por hazard de uma execução cresce com o número de hazards que ela contém.

**O que as oito transcrições mostram.** Rodei `tools/ledger.py usage --breakdown` nas oito execuções de hazards (U1 `a5caab05dbf52b41a`, `a79ba54ecec17f6e0`; U2 `a3d0d74ef05219df2`, `a95b2cb1f6324dc80`; U3 `a56dabdc32dbaa825`, `a17c6facdceec27d7`; U4a `afa5fbf2b46c1d66e`, `acae4faaa02241732`), li o orçamento de cada atribuição, e classifiquei todo resultado de ferramenta pelo que leu.
- *A regra usada não era a que o plano nomeia.* O plano dizia que execuções de hazards são "uma parte fixa mais os tokens por hazard"; toda atribuição calculou em vez disso a regra de bytes de M27 (base 27.000 mais 1,45 vez os arquivos nomeados a 2,3 bytes por token e 30.000 de consultas), e citou o valor por hazard ao lado. Então nenhuma regra ligava a estimativa ao número de linhas que uma execução escreve.
- *O trabalho próprio segue as linhas escritas, não a leitura.* A saída própria foi de 39.547 a 88.716 tokens; contra as linhas de veredicto que cada execução escreveu (59 a 185: hazard, panic, shared, sentinel, item), uma reta a ajusta em cerca de 28.000 mais 324 por linha, dentro de 10% em seis execuções e de 16.000 nas outras duas. Contra a leitura não ajusta (as duas execuções de U4a leram mais ou menos o mesmo e escreveram 81 e 150 linhas; a sua saída própria foi 59.354 e 79.252). É por isso que o erro apareceu agora: um fator de leitura só está certo para execuções cujas linhas são proporcionais à sua leitura, o que as execuções anteriores mais ou menos eram.
- *A leitura além dos arquivos nomeados foi cerca de 50.000, não 30.000:* o que resta da entrada de cada execução depois da sua primeira requisição, das suas regras e dos arquivos nomeados vai de 30.000 a 74.000 (as consultas da execução de `Facet` em registros de decisão, fixtures e no próprio código da ferramenta foram as maiores).
- *Nenhum crescimento por hazard.* A execução com mais linhas (os outros grupos de U3, 185) fica na mesma reta que as demais; nada nas oito mostra um custo por linha que sobe com o número delas.
- *A questão das regras.* A base é a primeira requisição (cerca de 11.000) mais as regras (40.973 bytes, cerca de 17.600 tokens a 0,43 medidos): cerca de 28.600, onde o texto de M28 dizia 25.000. W55 dizia que quatro das seis execuções anteriores não tinham as regras; as decomposições mostram três (os outros grupos de U1, o `EditorSelection` de U2, o `RangeSet` de U3), corrigido em `learnings.md`.
- *Um defeito da ferramenta de decomposição:* uma transcrição pode registrar um resultado de ferramenta duas vezes (3 ou 4 resultados de uma execução; os 61.000 caracteres da execução `Text` de U1 contados em dobro), o que inflava `results_chars_by_tool`; os valores de tamanho, lidos do uso, estavam certos. Corrigido: um resultado é contado uma vez por `tool_use_id`, testado em duas transcrições (258.421 e 299.723 caracteres, os totais distintos).

**Decisão.**
1. *A estimativa de uma execução de hazards* é 57.000 (primeira requisição, regras, a parte fixa do trabalho próprio) mais os seus arquivos nomeados a 2,3 bytes por token, mais 50.000 para cartão e consultas, mais 330 por linha de veredicto que ela vai escrever. Nas oito execuções, com as regras contadas em toda uma, ela dá 0,90 a 1,12 do que terminaram. O README declara o princípio (o trabalho próprio de uma execução que escreve veredictos é uma parte fixa mais um valor por linha); o plano guarda os valores.
2. *Cortar uma execução de hazards.* A linha de 140.000 de M27 não pode ser atendida por uma execução de hazards, cuja parte fixa (base, módulo, hazards, consultas) é cerca de 180.000 antes da sua primeira linha; um corte a mais só repete essa parte. Tal execução é cortada para que a sua estimativa fique dentro da maior execução do seu tipo que terminou inteira (242.302), por grupo de itens, depois por membro (o segundo segmento de um id de comportamento inteiro). Oito execuções acima de 140.000 terminaram inteiras, com toda linha contada pela verificação, então a própria razão da linha (execuções que largam partes) é atendida pela contagem; o que não está medido é se veredictos tardios num contexto longo são mais ralos, o que E58 mede a partir da amostra do sexto verifier.
3. *Os hazards de U4b*, 237 hazards em 66 itens amostrados com 81 entradas de lista e a leitura do replayer, cerca de 1,6 vez U4a, rodam como três: (H1) o membro `EditorState` e o grupo `EditorStateConfig`, 129 linhas, cerca de 227.000; (H2) os membros `EditorState^…`, `Transaction` e `TransactionSpec`, 138 linhas, cerca de 228.000; (H3) os grupos pequenos, toda entrada de lista dos três módulos de U4b e a leitura do replayer, cerca de 120 linhas, cerca de 206.000. As listas vão para H3 em vez de para a execução que lê cada módulo, porque com elas H1 chegaria a cerca de 238.000, no limite do que foi medido. `conf_check hazards` ganha `--members` para o corte.

**Perdido.** *Escalar a regra antiga por 1,32* (cabe em U4a e sobreorça em um quarto ou mais as execuções que escrevem poucas linhas: a execução `Text` de U1 em 1,25, a execução `RangeSet` de U3 em 1,35). *Manter duas execuções de U4b* (cada uma perto de 330.000, além de tudo o que foi medido, e uma execução parada não é retomada). *Quatro ou mais execuções de U4b para ficar perto de 140.000* (impossível: só a parte fixa está acima disso; cada execução acrescenta cerca de 180.000 de leitura sem ganho de evidência). *Um valor por hazard sem linhas* (entradas de lista e linhas de item custam o mesmo que linhas de hazard, e a execução de U4a com 55 entradas de lista é a que o valor por hazard mais errou).

**Confiança.** Alta no diagnóstico (cada termo das transcrições, o ajuste testado nas oito). Média nos valores para U4b: `state.rs` e `transaction.rs` são material novo, e o corte por membro é novo. **Reabre.** Uma execução de hazards de U4b fora de 0,8 a 1,2 da sua estimativa (E57), ou o sexto verifier revertendo mais veredictos nas execuções que terminaram acima de 200.000 do que nas outras (E58).

## 2026-11-26 · M30: o que a reconferência dos veredictos de conformidade amostra, e quanto custa

*Decidido pelo consultor (M30, levantada pelo orquestrador antes do passo 4 da conformidade do `ferrum-state`; observação W56). Texto que obriga: [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) §3; [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets"; `docs/parity/ferrum-state/plan.md` "Conformance" passo 4; `docs/parity/ferrum-state/cards/verifier.md` "Step 4". A parte do crate (a ferramenta de itens, Q143): [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q143, e os veredictos de item". Ledger: E56 resolvida, E59, E60.*

**Pergunta.** O sexto verifier do passo 4 tinha 150.000 tokens, definidos em 2026-11-19, para reconferir um décimo dos veredictos do passo 3 sorteados por execução; o passo 3 escreveu 1.627 linhas em 24 execuções, e toda regra de custo medida desde então (M27 a M29) põe 171 reconferências em quatro a cinco vezes isso.

**Para que serve a amostra.** Comecei pelo que um veredicto errado do passo 3 faz. Um *achado* errado aparece: leio todo achado antes do veredicto (passo 5 do plano), e a rodada que o corrige roda os portões de novo. Uma *aprovação* errada (um hazard dito exercitado por uma verificação que não alcança o seu caso, um mutante dito equivalente, um teste dito equivalente que afirma menos, um resultado dito inalcançável) não aparece em lugar nenhum: todo portão posterior compara contra ela. Então a reconferência é uma medição de quão frequentemente as aprovações estão erradas, por tipo e por execução, e a sua consequência é a de `conformance.md` §3: uma aprovação revertida começa a correção da sua classe em toda linha desse tipo. O décimo do brief é um substituto; o que a amostra precisa é de linhas suficientes por tipo para que uma classe de erro apareça. Três coisas decorrem disso, e cada uma muda o sorteio.
- *Achados saem do conjunto* (187 linhas). Reconferi-los repete a minha leitura no passo 5.
- *Linhas de item saem do conjunto* (186 que passam). O veredicto de um item é definido pelas linhas dos seus comportamentos, pelas suas linhas de decisão e pelos portões (`conformance.md` §0); isso são dados, então uma ferramenta deriva o veredicto de todo item e imprime onde uma linha `item` gravada discorda, em vez de um agente reler 25 delas. Q143 mostrou por que isso importa: dois verifiers sintetizaram a mesma regra de dois jeitos.
- *`replayer:core` sai do conjunto*: a execução de controle exaustiva do passo 1 (207.929 caminhos alterados, nenhum ainda passando) mostra mecanicamente o que essa leitura afirmou.

Isso deixa 1.253 linhas. Por execução, 10% (a razão de M28 para sortear por execução fica); 20% das seis execuções que julgaram sem as regras de `crates/**`; 30% das linhas de hazard, panic, shared e sentinel das outras execuções que terminaram abaixo de 200.000, porque a 10% E58 compararia 74 linhas de execuções longas com 13 de curtas; depois todo tipo completado até 10 linhas. Um teste da regra nos arquivos em 658d643 dá cerca de 200 linhas: hazard 107, test 29, sentinel 22, shared 12, mutant, branch e panic 10 cada. Uma classe de erro que seja 5% do seu tipo é então achada com probabilidade acima de 0,99 entre hazards, cerca de 0,77 entre testes e 0,40 a 0,68 nos tipos pequenos; o veredicto declara esses números em vez de uma taxa única.

**Como uma reconferência lê.** O rechecador deriva cada veredicto a partir das fontes que o verifier do passo 3 tinha (a ferramenta as põe ao lado de cada linha sorteada) antes de ler a linha gravada, e só então compara e roda de novo o que resolve uma diferença. Um worker que confere recebe o propósito e as fontes, nunca o raciocínio que confere (`README.md` §5 "Context"); uma reconferência que lê "exercised by F0345" primeiro tende a confirmar F0345. Custa mais por linha que uma confirmação e dá uma medição que significa algo. O que a reconferência de cada tipo roda de novo está no plano: um teste, uma sonda por `mutant-probe`, uma sonda no cm6, uma entrada para um resultado. A maioria das linhas não tem `repro` para rodar de novo (o campo é para achados), e é por isso que o "re-runs their reproductions" do brief não podia ser seguido à letra.

**O que uma ferramenta faz primeiro.** Testei, nas 1.627 linhas, se as citações resolvem: 2.050 citações de fixture, nenhuma para uma fixture que não existe; todo nome de teste existe menos um citado por um prefixo truncado. A metade mecânica não acha quase nada aqui; o que resta é julgamento, e é por isso que a amostra não fica menor por causa de uma ferramenta. A verificação de citações é mantida na ferramenta de qualquer modo, já que não custa nada e protege crates posteriores; e a contagem dos resultados (por tipo, por execução, para as execuções de M28, acima e abaixo de 200.000) é da ferramenta, a partir de linhas que o rechecador escreve, não prosa em `verification.md`.

**O que custa.** Nenhum princípio novo faltava: `README.md` §5 já diz que uma execução cujo trabalho é uma contagem de unidades semelhantes lidas em partes é uma parte fixa mais um valor por unidade, sendo a primeira execução de um tipo o seu piloto. Os valores são os das execuções de lacunas (cerca de 50.000 fixos; 3.000 por hazard ou resultado, 3.500 por teste, 4.000 por mutante com a sua sonda, 2.500 por entrada de lista) até que a execução de U2, o piloto, meça este tipo. Uma execução por unidade, para que linhas sobre um módulo compartilhem a sua leitura; U1, cujo sorteio é o maior (61 linhas, a maioria das suas execuções curtas de hazards), em duas por tipo. Cada execução fica dentro de cerca de 185.000: a parte fixa de uma reconferência é pequena, então a linha de 140.000 só acrescentaria partes fixas, enquanto ficar abaixo de 200.000 mantém a reconferência fora do regime que E58 está medindo. Ao todo cerca de 0,9 milhão, seis execuções.

**E56.** Resolvida como *revised*. Toda execução de verifier depois de M28 tinha as regras de `crates/**` na sua decomposição; a regra de testes se sustentou (U4a 0,80, U4b 0,88); a regra de lacunas se sustentou por mutante e por resultado (partes B 1,03 e C 0,97, a execução de lacunas de U4 0,86). A sua parte de hazards foi refutada antes e substituída por M29 (E57, confirmada). O 1,29 da parte A é a sua única divergência de G5: a regra lhe deu 15.000, não medido, e a execução terminou 30.818 acima de uma estimativa cujos outros termos as partes B e C confirmam, então uma divergência de G5 custou cerca de 46.000, medida uma vez; o plano o diz.

**Dois fatos da pergunta, corrigidos.** 60726ac e 1d41c6e são duas execuções, não uma retomada: o ledger grava a primeira como parada no limite de uso e não retomada, a segunda como uma execução nova a partir do arquivo da unidade; as 24 execuções da ferramenta estão certas. E as seis execuções de M28 eram citadas por nome no plano mas não por commit; o plano agora nomeia os seus commits.

**Perdido.**
- *Manter 150.000 e reconferir o que couber* (cerca de 30 linhas): duas a quatro linhas por tipo, o que só acha uma classe de erro se ela for comum, e uma aprovação que ninguém relê é o caso silencioso.
- *Uma execução de 171 linhas*: cerca de 0,6 milhão num contexto, além de tudo o que foi medido.
- *Amostrar também os achados*: repete a leitura do passo 5, em que todo achado é lido e um errado aparece.
- *Amostrar linhas de item*: 25 leituras de agente do que uma ferramenta deriva para todos os 220.
- *Deixar o rechecador ler a linha gravada primeiro*: mais barato, e uma medição de concordância com a linha em vez da correção da linha.
- *Não dar mais peso a E58*: E58 decide quão longas podem ser as execuções de hazards do ferrum-view, cujos módulos são várias vezes maiores; 13 linhas no grupo de comparação não respondem nada.

**Confiança.** Alta no que o conjunto contém e por quê. Média nos valores por linha, que são os das execuções de lacunas até o piloto. Baixa no que E58 pode resolver: cerca de 77 linhas contra 41, então só uma diferença de cerca de três vezes ou mais aparece, e o registro do resultado o dirá. **Reabre.** O piloto fora de 0,8 a 1,2 da sua estimativa (E59); uma aprovação revertida num tipo que a amostra sorteou 10 vezes (a sua classe é então lida inteira, e o tamanho dos tipos pequenos é reconsiderado para o `ferrum-view`).

## 2026-11-27 · M32 e M31: a ordem cega da reconferência mantida por ferramentas, e o que `CHANGED` significa

*Decidido pelo consultor (M32 e M31, levantadas pelo orquestrador durante o passo 4 da conformidade do `ferrum-state`; aprendizado W57). Texto que obriga: [`.claude/agents/rechecker.md`](../../claude/agents/rechecker-ptbr.md) (novo); [`.claude/hooks/guard.py`](../../../../.claude/hooks/guard.py) (`blind=recheck`); `tools/conf_check.py` (`recheck-derive`, `recheck-reveal`, `recheck-settle`, `recheck-audit` reescrito, `recheck --results`); [`tools/README.md`](../../tools/README-ptbr.md); `docs/parity/ferrum-state/cards/verifier.md` "Step 4"; `docs/parity/ferrum-state/plan.md` "Conformance" passo 4; [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) §0 (`CHANGED`); [`.claude/agents/verifier.md`](../../claude/agents/verifier-ptbr.md) (descrição). Linhas: `docs/parity/ferrum-state/raw/recheck.jsonl`, `raw/recheck-not-blind.jsonl`. Ledger: E62; E59 parcial.*

**Pergunta (M32).** M30 tornou cega a derivação do passo 4, para que um `agree` meça se uma aprovação do passo 3 está certa e não se um rechecador concorda com ela, e deixou a ordem aos cuidados de cada execução. O novo `recheck-audit` do orquestrador relatou que em todas menos uma de 75 linhas a linha gravada chegou à execução antes de uma chamada de ferramenta conter a própria evidência da linha. A pergunta era como as cinco execuções restantes mantêm a ordem, e quanto pesam as linhas já escritas.

**O que as transcrições mostram, re-derivado.** Li as quatro transcrições chamada por chamada (`aaf134b9aabf0d703` U2, `a685e10c76cc9a80d` U3 parte a, `a5c524e7e8eb0db40` U3 parte b, `ae51f4bbbcfbb2e81` U1 parte a) em vez de tomar a contagem da auditoria.
- *O critério da auditoria perdia derivações escritas de outra forma.* Ela procurava o texto final de `evidence` da linha numa chamada de ferramenta. A U3 parte b escreveu um veredicto curto e uma razão por linha num arquivo de rascunho, depois leu as linhas gravadas do lote, depois escreveu linhas mais completas: a ordem foi mantida e está visível, em 21 das suas 22 linhas (os testes nas linhas 87 e 120 da transcrição, as sentinelas em 169 e 203, os mutantes em 285, cada um antes da leitura que mostrou a linha). A U1 parte a fez o mesmo num arquivo de notas para as suas duas linhas. A sua única falha é `:210`, vista num grep de linhas vizinhas antes de a sua linha ser escrita, como a própria execução disse.
- *U2 e U3 parte a não escreveram uma derivação antes de ler.* U2 leu as linhas gravadas de cada lote depois de ler as fontes e antes de escrever qualquer coisa, e para os seus mutantes antes do resultado da sonda; U3 parte a leu cada linha sozinha, muitas vezes no mesmo comando que o seu último olhar sobre o código. Os blocos de raciocínio das transcrições estão vazios, então nada mostra o que foi concluído antes da leitura.
- Então 23 das 77 linhas (não 79: U2 32, U3 a 21, U3 b 22, U1 a 2) têm a sua ordem mostrada; 4 discordam da sua linha gravada (as três reversões de U2 e a sua decisão posterior); 50 são concordâncias cuja ordem não é mostrada (U2 28, U3 a 21, U3 b 1). U2 tem 28 concordâncias, não 27.
- Uma linha mostrada é o mecanismo funcionando: a U1 parte a derivou `EXCLUDED` para `state.Text.B1:h1`, viu `EXERCISED`, rodou de novo F0885 e achou o veredicto gravado certo. Um rechecador que lê primeiro não poderia ter produzido essa linha.

**Decisão 1: a ordem é mantida por ferramentas, não por cuidado.**
- A reconferência roda como um novo agente, `rechecker`, cujo hook bloqueia toda leitura que lhe mostraria o que ele confere: os arquivos de veredicto, as linhas de reconferência, os documentos que resumem resultados (`verification.md`, `docs/progress/`, `docs/workflow/learnings.md`, este arquivo), buscas recursivas em `docs/`, e histórico (`git show`, `git log -p`). É um agente separado porque o `verifier` do passo 3 escreve esses arquivos; um hook indexado pelo papel, que o Claude Code passa aos hooks como `agent_type` (`mirrors/claude-code-docs/en/hooks.md`), é a forma por agente de um deny de permissão, que se aplicaria à sessão inteira.
- Uma linha gravada só chega ao rechecador por `recheck-reveal`, que recusa uma linha cuja derivação (`recheck-derive`) não está escrita, preenche `recorded` a partir da linha, e congela `derived` e `evidence` por um digest; `recheck-settle` completa a linha, com um texto `settled` que diz o que foi rodado de novo depois da revelação. A verificação falha numa derivação mudada e num `agree` cuja ordem não é mostrada.
- Depois de cada execução `recheck-audit` lê a transcrição com um critério exato: o primeiro resultado de ferramenta que contém a linha gravada deve ser a revelação que a nomeia. Uma linha que falha é retirada e a sua linha refeita pela próxima execução.
- O que isso dá: a cegueira de cada `agree` é um fato dos dados e da transcrição, e o rechecador não escreve mais o seu próprio auxiliar de linhas (cada uma das quatro execuções escreveu um).

**Decisão 2: quanto pesam as linhas anteriores.** As 23 linhas mostradas ficam, com o seu `revealed` nomeando as linhas da transcrição que li. As 4 discordâncias ficam e contam: ler a linha gravada primeiro pode esconder uma discordância, nunca criar uma, e cada uma se apoia na sua reexecução. As outras 50 vão para `raw/recheck-not-blind.jsonl`, mantidas e não contadas, e as suas linhas são conferidas de novo pelas ferramentas novas como as partes `U2-r` e `U3-r`, cerca de 298.000 tokens. Por que refazer em vez de dar-lhes menos peso: M30 já julgou que uma reconferência que lê primeiro mede concordância, e nada desde então mostra o contrário; não há como dizer quanto menos elas pesam; e 22 delas são linhas das seis execuções de M28 (de 34 sorteadas até agora), então sem elas a comparação de M28 se apoiaria em 12 linhas, 10 delas testes. Por que as mesmas linhas em vez de um sorteio novo: os estratos do sorteio (por execução, M28, os grupos de E58) são mantidos exatamente, e a refeitura é cega às linhas anteriores porque elas estão escondidas.

**M31.** Dois textos definiam `CHANGED` de modo diferente: `conformance.md` §0 como "um valor esperado difere por uma causa decidida", o cartão como qualquer diferença à qual um comentário `// literal` dá uma causa decidida. O cartão está certo, e também o G3 no mesmo brief, que compara "literal inputs and expected values". O que o veredicto diz ao seu leitor é se um teste portado é o teste do cm6 como escrito; um teste cujo cenário mudou sob uma causa decidida chamado `EQUIVALENT` afirmaria mais igualdade do que há, e um veredicto relata menos do que é conferido, nunca mais. A §0 agora o diz. Nenhuma linha muda: o passo 3 aplicou o cartão.

**Perdido.**
- *Manter a ordem por cuidado, com a auditoria depois de cada execução:* falhou em duas de três execuções antes de a auditoria existir, e uma auditoria só acha a perda depois que a execução foi paga.
- *Manter as 50 linhas com peso menor:* o peso não pode ser declarado, e a comparação de M28 se perderia.
- *Refazer também as 4 discordâncias:* uma refeitura cega só pode confirmar uma discordância já mostrada por uma reexecução.
- *Um deny de permissão nas configurações:* prenderia o orquestrador e todo verifier do passo 3.
- *Um worktree com os arquivos de veredicto removidos:* as linhas teriam de ser mescladas de volta a partir de uma cópia, pelo que o hook faz no lugar.
- *Dar ao rechecador só as fontes e deixar uma ferramenta comparar veredictos, sem revelação:* `agree, evidence wrong` e toda reexecução que resolve uma diferença precisam da razão gravada no mesmo contexto que derivou.

**Confiança.** Alta no diagnóstico: toda contagem vem das transcrições, chamada por chamada, e as ferramentas dão as mesmas contagens. Alta em que as ferramentas mantêm a ordem. Média no alcance do hook: foi testado em 41 chamadas, incluindo as leituras, buscas e comandos que as quatro execuções fizeram, mas uma leitura por um caminho que ele não nomeia (um `open` de Python de um caminho computado) passa, e é por isso que a auditoria roda depois de toda execução. Não testado ao vivo: se o Claude Code carrega o hook do novo agente. Então a primeira criação é um teste que só confere se o hook bloqueia (passo 4 do plano).

**Reabre.** Uma execução sob as ferramentas com uma linha que a auditoria ache vista cedo (E62); o custo por linha de uma execução fora de 0,85 a 1,15 da regra do piloto (1,29 vez os valores por linha); um bloqueio do hook que pare uma fonte de que uma derivação precisa.

## 2026-11-27 · M33: o que as medições do passo 4 mudaram, e como uma classe é corrigida por menos que uma leitura

*Decidido pelo consultor no fim do passo 4 da conformidade do `ferrum-state` (um ponto de [`docs/workflow/README.md`](../workflow/README-ptbr.md) §7). Texto que obriga: `docs/parity/ferrum-state/plan.md` "Conformance" passo 5; [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) §0 e G8; `docs/parity/ferrum-state/cards/verifier.md`. Registro do lado do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Passo 4 classificado, Q144, Q145, E60 e a rodada do passo 5". Ledger: E58, E60, E62 (resultados), E63 a E66.*

**O que o passo 4 mediu.** 203 linhas reconferidas às cegas. Depois da minha classificação, 9 reversões (1 alta, já um achado do passo 3, então nenhum item que falha passou), 11 decisões posteriores, 183 concordâncias. Os tipos diferem. Hazards: 2 de 110 revertidas. Testes: 1 de 28. Linhas de panic, shared e sentinel: 2 de 43. Linhas de ramo e linhas de mutante: 2 de 10 cada.

**Decisão 1: a correção de classe, pelo tipo de evidência que uma classe pode ter.** `conformance.md` §3 corrige um veredicto errado como classe, por uma ferramenta onde dados o decidem. Cada classe aqui foi ponderada por essa regra:
- *Resultados de ramo `UNREACHABLE` e mutantes `EQUIVALENT MUTANT`.* Uma ferramenta não consegue decidi-los: se alguma entrada alcança uma linha, ou se um mutante muda algo observável, é o julgamento que o veredicto grava. São lidos inteiros: 57 linhas em três execuções cegas de `rechecker`, cerca de 430.000 tokens, com as ferramentas do passo 4 num modo de classe, contados à parte das taxas. E63 declara a faixa de reversões que confirmaria a taxa da amostra.
- *Panics.* Se um `# Panics` declara a condição que dispara é um fato que uma execução mostra. Um hook de panic grava, para todo panic levantado no replay e nos testes, a sua mensagem e a função pública mais externa no backtrace, e uma ferramenta os compara com o texto de `# Panics` dessa função. Substitui uma leitura de 36 linhas, e é testada nas quatro falhas conhecidas antes de se confiar nela.
- *Etiquetas de teste.* `EQUIVALENT` contra `CHANGED` decorre dos comentários `// literal` no corpo do teste, então uma ferramenta a deriva para toda linha de teste.
- *Estado compartilhado.* A única aprovação errada compartilha a sua raiz com 14 linhas não sorteadas, e a evidência delas o diz numa frase. Elas são reetiquetadas juntas e julgadas de novo depois do código que remove a raiz, sem leitura agora.
- *O que uma ferramenta não consegue ligar.* A ferramenta de itens perdia achados em auxiliares privados (E60). Agora os liga pela regra de chamada do seletor de mutação, o verifier escreve os itens onde essa regra não consegue, e um achado não ligado reprova o commit. Uma regra que deixa um item que falha passar é a lacuna que uma amostra não consegue fechar, porque ninguém lê todo item.

*Por que não ler toda classe.* Uma leitura de 197 testes e 36 panics custaria cerca de 970.000 tokens pelos valores da Decisão 3 para responder o que uma execução ou uma contagem de comentários já responde para toda linha, sem evidência mais fina. *Por que não confiar na amostra para os tipos pequenos.* A 2 de 10, o intervalo de 95% da taxa (Wilson) vai de 6% a 51%. Abaixo de 20 linhas uma amostra não consegue distinguir uma classe sólida de uma fraca, e o tipo silencioso de erro, uma verificação que falta, é exatamente o que esses dois tipos escondem.

**Decisão 2: E58.** 3 de 78 revertidas acima de 200.000 contra 0 de 42 abaixo: não resolúvel (p 0,55), como o plano disse de antemão. A margem de M29 fica. O estrato de 30% de execuções curtas comprou uma comparação que só podia resolver uma diferença de três vezes, enquanto a correção de classe da Decisão 1 pega um efeito de comprimento de qualquer modo. O passo 4 do `ferrum-view` não sorteia tal estrato; sorteia pelo menos 20 linhas de qualquer tipo cuja classe possa ler inteira (E63 testa essa regra).

**Decisão 3: os valores de E62.** A regra de 50.000 mais 1,29 vez os valores do piloto estava certa na soma (694.403 contra 675.960) e errada por execução (3 de 8 execuções dentro de 0,85 a 1,15), porque os tipos custam diferente. Execuções pesadas em linhas de panic, shared e sentinel terminaram em 0,71 e 0,80, e um hazard que comparou todo code point Unicode terminou em 1,57. Execuções de reconferência e leituras de classe agora são estimadas em 50.000 mais cerca de 4.300 por hazard, ramo ou linha, 5.200 por mutante, 4.500 por teste, e 2.300 por linha de panic, shared ou sentinel. Esses valores são ajustados nas oito execuções, então as execuções da rodada os testam (E66).

**Decisão 4: o G8 lê aquilo por que o chamador espera.** O tempo plano do cm6 em duas entradas vinha de trabalho que o cm6 entrega ao próximo passo do chamador: o seu array interno, e (por dedução) a cópia diferida de string do V8. Julgado só na chamada, o G8 chamaria a classe do Ferrum de pior quando ela pode não ser pior para nenhum chamador. Julgado no par, a chamada mais esse passo dos dois lados, ele mede aquilo por que um chamador espera. A chamada sozinha ainda é relatada ao lado do par, para que a cópia que uma decisão exige continue visível (`conformance.md` G8; E65).

**Decisão 5: as fixtures de uma rodada vêm de um `spec-auditor`.** O orquestrador escreveu o único gerador de Q135. Cerca de quarenta entradas em cinco interpretadores é leitura de fontes que o orquestrador não deveria guardar ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Context"). O papel que é dono dos geradores os escreve, com uma execução piloto medida primeiro (E66).

**Perdido.** *Uma segunda amostra* (uma amostra mede e não é repetida até ficar limpa, e a única reversão alta não aprovou nenhum item que falha). *Ler toda classe inteira* (Decisão 1). *Manter o estrato de execuções curtas para o ferrum-view* (Decisão 2). *Manter 1,29 vez os valores do piloto* (certo só na soma).

**Confiança.** Alta nas Decisões 1, 2 e 4, cada uma a partir de contagens nos dados. Média nos valores da Decisão 3 (oito execuções, tipos misturados em cada uma) e na Decisão 5 (nenhuma execução do tipo ainda). **Reabre.** E63 fora da sua faixa; um panic que a ferramenta perca e uma leitura ache; uma execução da rodada fora de 0,85 a 1,15 da sua estimativa.

## 2026-11-27 · O que uma ferramenta que substitui uma leitura deve mostrar, e o que um patch escreve

*Decidido pelo consultor (a partir de Q148 e Q149 do `ferrum-state`; a parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q146 a Q149"). Texto que obriga: `docs/parity/ferrum-state/plan.md` "Conformance" passo 5 (b); `docs/parity/ferrum-state/cards/verifier.md` item 6; `tools/oracle_patch.py` (docstring). Ledger: E67.*

**M33 corrigida.** A Decisão 1 de M33 substituiu a leitura das linhas de panic por `conf_check panics` porque "se um `# Panics` declara a condição que dispara é um fato que uma execução mostra". Uma execução mostra a mensagem levantada e a função por que ela passa, não qual condição do texto ela atendeu. Então a ferramenta substitui metade do veredicto, e a metade que ela não cobre era a metade que o passo 4 tinha achado errada. A classe de panics é lida inteira quanto às suas condições (passo 5 (b) do plano). *O que generaliza.* Antes de uma ferramenta substituir uma leitura, escreva por extenso a afirmação do veredicto e confira se a saída da execução decide cada parte dela. Testar a ferramenta em falhas conhecidas é como isto foi visto (o quarto caso do plano). É por isso que toda ferramenta assim é testada nas falhas da amostra antes de alguém confiar nela.

**Um patch escreve só o que o Ferrum guarda.** O patch de uma linha é a referência que diz ao G5 quais casos um desvio cobre. Se ele escreve o mecanismo do Ferrum, e não o resultado observável do Ferrum, muda registros que o replayer deixa de fora (a identidade de um objeto), e o G5 então atribui ao desvio casos que ele não toca. O patch mantém o comportamento do cm6 no que o Ferrum não guarda, e `check` falhar em tais registros significa que o patch escreve demais (`tools/oracle_patch.py`).

**Confiança.** Alta. **Reabre.** Um registro que o replayer deixa de fora ao qual uma decisão posterior dê uma contraparte no Ferrum.

## 2026-11-27 · M34 a M38: os arquivos vivos que toda sessão carrega, onde cada fato vive, e do que um crate reaberto precisa

*Decidido pelo consultor (M34 a M38, levantadas pelo mantenedor em 2026-11-27, 787dc56). Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Where", "State" e "Record as it happens", §7 item 2; [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md) item 6; [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) §1 "Record"; `tools/check_refs.py` (`COUNTER`, `PROGRESS`); `tools/ledger.py` (`report`, `add expect`); `docs/progress/ferrum-state.md`, reescrito. Fatos movidos: [`tools/README.md`](../../tools/README-ptbr.md) (as linhas de `tools/cm6/setup_harness.py`, `tools/impl_check.py`, `tools/conf_check.py`), `tools/impl_check.py` (docstring), [`.claude/skills/ferrum-run/notes.md`](../../claude/skills/ferrum-run/notes-ptbr.md) (última linha). Ledger: E69 a E71.*

**O que conferi, além do que as perguntas leram.** [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 a §7, [`docs/workflow/evolution.md`](../workflow/evolution-ptbr.md), [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md) e `notes.md`, [`tools/README.md`](../../tools/README-ptbr.md), `tools/ledger.py`, `tools/check_refs.py`, `docs/parity/ferrum-state/plan.md` "Conformance" passo 5 e "Improvement delta", `docs/parity/ferrum-state/conformance/README.md`, os títulos de `verification.md`, as linhas do ledger, `.gitignore`, o `package.json` de `@marijn/find-cluster-break` do harness, e os meus próprios arquivos de memória.

**Por que a regra perdeu (M34).** A regra já estava escrita: a §5 dizia que o arquivo de progresso é "curto o bastante para carregar em toda sessão, e guarda só o estado atual: um item terminado é removido, não marcado", e a skill repetia "só o estado atual". O arquivo ainda assim cresceu do tamanho que a decisão de 2026-11-13 deixou para 40.388 bytes em 28 linhas, uma delas de 25.997 bytes. Três causas, cada uma um fato do método, não do cuidado:
1. *A instrução depois de toda execução era "atualize o arquivo de progresso".* A atualização mais barata é uma frase acrescentada ao item aberto, e nada dizia para onde vai o resultado de uma execução em vez disso. Ele já tinha um lugar, a `note` da linha da execução no ledger, que guarda o custo, a razão para a estimativa, as contagens e os cortes de toda execução que amostrei (passo 0, U1-a, a execução de G5, a execução de controle exaustiva, as duas reexecuções de timeouts, C1, C2). Então o arquivo repetia o ledger, execução por execução.
2. *Nada mostrava a deriva.* As duas skills carregam o arquivo com `head -n 200`, uma contagem de linhas que um arquivo de linhas muito longas nunca alcança, e nenhuma ferramenta relata o seu tamanho. E4 mediu que o estado é escrito na hora, e é; ninguém mediu o que essa escrita fez com o arquivo.
3. *Campos que duplicam um valor guardado em outro lugar ficam desatualizados por construção.* Os contadores de ids de dois arquivos de perguntas eram copiados em "Decisions in force" e estavam oito e nove ids atrás (nomeavam Q143 e M30).

**Decisão 1 (M34): campos fixos, um lugar para cada fato, e uma verificação a cada escrita.** O arquivo de progresso tem seis campos, cada um com um trabalho: **Stage**, **Now** (o que está rodando, cortado ou sem commit, e a sua próxima ação exata), **Next, in order** (os ids de passo do plano e as condições entre eles, nunca a sua descrição: o plano a guarda), **Waiting on** (qual pergunta, rascunho ou verificação sabidamente falhando bloqueia qual passo; "Blocked: nothing" não podia dizer que o passo 5 (c) espera uma classificação), **Read before acting**, **Set up a session**. Cada fato é escrito uma vez, onde o seu leitor olha, e o arquivo de progresso aponta para ele. O resultado de uma execução vai na `note` da sua linha do ledger e no seu arquivo de evidência. `tools/check_refs.py`, que o orquestrador já roda depois de toda escrita, agora reprova um campo fora da lista (`PROGRESS`), um arquivo acima de 8.000 bytes, e um arquivo de perguntas cujo próximo id já é usado nele ou no seu registro de decisões (`COUNTER`). Visto falhar no arquivo como estava em 939d78d e no cabeçalho de `docs/workflow/questions.md` voltado para M33. O arquivo reescrito tem 3.249 bytes e mantém o que era atual e não estava em nenhum outro lugar: o estado não cortado de C3, a atribuição de `state.cm6.225.d2` e `.d3` ainda não escrita em `tools/oracle_patch.py`, e as falhas de `items` que Q147 e Q150 explicam.
- *A continuidade a partir de um início frio é verificada por uma execução, não suposta.* Um agente novo só de leitura recebeu só o arquivo reescrito e foi perguntado qual a próxima ação, o que não tocar, o que condiciona (c), quais verificações falham e por quê, e o que fazer se a sessão que o lançou tiver sumido. As respostas dele estão no primeiro `result` de E69.
- *Por que um limite de tamanho, dada a minha própria regra contra substitutos de limites de instrução.* O custo que o tamanho mede é real: toda sessão o paga. O limite não pode empurrar para fora um fato necessário, porque os fatos necessários ocupam menos da metade dele. Quando dispara, diz que algo que não é estado atual entrou, e o achado nomeia para onde tal conteúdo vai. Um substituto está errado quando representa um julgamento. Aqui ele representa a única coisa que a deriva muda.

**Decisão 2 (M35): nenhum log de execução separado.** Toda categoria que a pergunta nomeia já tem um lugar, e amostrei cada uma:
- custo, tentativas, interrupções e contagens: a linha `step` e a sua `note`;
- veredictos e a sua evidência: `raw/conformance-*.jsonl`, `raw/recheck*.jsonl`, `verification.md` para as reconferências, e `conformance/` com o seu README nomeando o comando que escreve cada saída;
- decisões e a evolução dos achados ao longo das rodadas: `docs/decisions/` (a classificação de cada rodada é uma entrada);
- commits intermediários: `git log`, e onde um passo posterior precisa de um (os commits `--since` de `handoff`), o plano e `conformance/README.md`.

Quatro fatos existiam só no arquivo de progresso, e cada um foi para o arquivo daquilo de que trata. O harness carrega `@marijn/find-cluster-break` de `dist/index.cjs` (verificado no seu `package.json`: `require` resolve ali), e o patch de `state.imp.001` deve editar esse arquivo: foi para [`tools/README.md`](../../tools/README-ptbr.md). Um replay de um crate por vez foi para `tools/impl_check.py` e [`tools/README.md`](../../tools/README-ptbr.md). `cargo mutants` roda mutantes de campo de struct que nenhuma config lista: [`tools/README.md`](../../tools/README-ptbr.md). Uma definição de agente nova pode não ser criável na sessão que a escreveu: `notes.md`, citando W58. Tudo o que foi removido do arquivo ainda está no git. Nada que alguém precise achar depois vivia só no arquivo de progresso. Um log separado seria uma quarta cópia das notas do ledger.

**Decisão 3 (M36): a fronteira é quem lê o fato a seguir, e quando.**
- *Uma sessão do passo atual o lê:* o arquivo de progresso.
- *Um passo posterior deste crate o lê:* o plano (sequência, condições), o `questions.md` do crate (perguntas abertas), `raw/improvements.jsonl` (o `when` de cada candidata). O arquivo de progresso nomeia só a posição neles. Q144, `state.imp.001` e `state.imp.012` já estão no passo 5 (d) e (i) do plano e em "Improvement delta".
- *Qualquer crate o lê:* o arquivo daquilo de que trata. O comportamento de uma ferramenta vai em [`tools/README.md`](../../tools/README-ptbr.md) ou na docstring da ferramenta. Uma prática de execução vai nas notas do orquestrador. O que o Claude Code faz vai em [`docs/workflow/README.md`](../workflow/README-ptbr.md) §8 quando o design depende disso, e em `learnings.md` quando põe o método em questão.
- *Ninguém o lê de novo:* removido, porque o que sobreviveu a ele já está numa decisão, no código ou num cartão. Isso cobre as instruções de cartão de U3 e U4, os logs de limite de uso de 2026-11-13 a 2026-11-15, e o item pendente do mantenedor de 2026-11-19, que a decisão sobre Q120 fechou e cuja parte que obriga é uma linha de `notes.md`.

**Decisão 4 (M37): a mesma disciplina para todo arquivo vivo, por uma verificação onde dados mostram a deriva e por uma leitura no fim de cada estágio para o resto.** O que dados mostram agora é conferido: os contadores, os campos e o tamanho do progresso, e um id de expectativa duplicado, que `tools/ledger.py add expect` agora recusa. O relatório do ledger, também carregado por toda sessão, imprimia as 25 expectativas resolvidas por inteiro. Agora imprime as abertas e uma contagem das resolvidas (`report --all` imprime tudo): 52.690 bytes viram 41.789. O que só uma leitura mostra, um precedente substituído ou uma instrução fechada deixada num cartão, é lido na revisão do fim do estágio que eu já faço (a §7 item 2 agora a nomeia). Esse é o ponto em que as próprias mudanças do estágio são conhecidas.
- *A minha memória tinha a deriva que a pergunta nomeia.* Doze ponteiros eram hashes de commit. Duas linhas tinham sido substituídas pela regra de esforço de 2026-11-13, e uma linha de orçamento por M27. Todas estão corrigidas neste commit. Os dois precedentes de `deps` saíram: um generaliza, e é mantido na sua forma geral; o outro só obriga as linhas do `ferrum-state`, e o seu registro é a entrada de M7.
- *O que não li inteiro agora, e por quê.* `.claude/rules/`, `.claude/agents/`, os briefs das etapas, as seções terminadas do plano e os cartões de estágios terminados. Cada um é ou texto que obriga que toda decisão edita no lugar, ou lido só quando o seu passo roda de novo. A revisão do fim do estágio de conformidade os lê, com as mudanças do estágio conhecidas.

**Decisão 5 (M38): o conhecimento dormente de reentrada vive no diretório do crate e nos registros só de acréscimo, nunca num arquivo que toda sessão carrega.** Reabrir um crate se apoia em três coisas. Primeiro, o seu `docs/parity/<crate>/`: `design.md`, o plano, cuja seção de cada estágio terminado fica como o registro de como esse estágio rodou, as linhas, e `conformance/README.md`. Segundo, `docs/decisions/`, cujos parágrafos "Perdido" dizem por que uma abordagem rejeitada foi rejeitada. Terceiro, os valores do ledger para estimar execuções de novo. Escrevo uma nova seção de plano para o estágio reaberto a partir desses, como para qualquer estágio, então nada precisa ser pré-carregado.
- Quando o último estágio de um crate termina, o seu arquivo de progresso mantém dois campos, **Stage** (feito, com o commit do veredicto) e **Reopen** (por onde começar), porque `docs/progress/*.md` carrega em toda sessão de todo crate.
- A memória mantém só o que se aplica ao próximo crate. Um precedente que só obriga os artefatos de um crate terminado é retirado da memória, já que o seu registro é um arquivo achado a partir dos próprios registros do crate.
- *Uma lacuna que isso achou:* os comandos do registro de conformidade devem rodar a partir de um clone novo. `conformance/README.md` dá o comando da mutação com uma config sob `.scratch/`, que não é commitada, e o passo 5 (c) do plano toma tamanhos de `.scratch/verify-text/mprobe`. A §5 "Where" agora diz que uma entrada que um passo posterior lê é commitada ou reconstruída por um comando listado. `conformance.md` §1 "Record" exige que todo comando de portão rode a partir de entradas commitadas, para que uma mudança de toolchain (M22) ou um crate reaberto os rode como escritos.

**Perdido.**
- *Um log separado de execução ou de checkpoint* (Decisão 2). Seria uma quarta cópia, e não falta nada que ele guardaria.
- *Podar à mão de novo, sem verificação.* Essa foi a decisão de 2026-11-13, e se sustentou por dois estágios.
- *Uma contagem fixa de linhas no lugar do limite de bytes.* `head -n 200` é exatamente o limite que escondeu isto.
- *Uma execução periódica de agente de início frio a cada estágio.* Um teste agora testa a reescrita. Depois disso cada sessão nova é um início frio, e um campo desatualizado que engane uma é uma linha de escape.
- *Manter o contexto de crates terminados na memória ou no arquivo de progresso para reentrada* (Decisão 5).
- *Auditar todo arquivo vivo agora.* Os arquivos que enganariam uma sessão no início estão corrigidos e conferidos. O resto é lido na revisão em que as mudanças do seu estágio são conhecidas.

**Confiança.** Alta no diagnóstico: toda causa é um fato dos arquivos e ferramentas nomeados. Alta em que as verificações pegam a deriva que os dados mostram: cada uma foi vista falhar no defeito real. Média em que campos fixos e um limite de tamanho mantenham o arquivo atual entre revisões: eles param o crescimento e os campos errados, não uma frase desatualizada dentro de um campo certo. E69 mede isso.

**Reabre.** Uma sessão que aja sobre um campo de progresso desatualizado (E69). O limite disparando num commit cujo conteúdo é todo estado atual. Um crate reaberto ou uma mudança de toolchain que precise de um fato que nenhum dos lugares da Decisão 5 guardava (E71).

## 2026-11-27 · Uma premissa refutada é levada por busca; os panics de uma função listados por uma ferramenta

*Decidido pelo consultor (a partir da classificação do passo 5 (b) do `ferrum-state`; a parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Passo 5 (b) classificado, Q150, E63 e E67"). Texto que obriga: [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) §3; `docs/parity/ferrum-state/design.md` §5 "Which functions document a panic"; `docs/parity/ferrum-state/plan.md` "Conformance" passo 5 (a). Ledger: E63, E67 (resultados), E72.*

**Uma premissa refutada.** O passo 4 refutou a premissa de que `text_bit` nunca é chamado além do fim de `inserted`. Três linhas se apoiavam nela: as duas que o passo 4 sorteou e reverteu, e uma terceira, o mutante `conformance-change.jsonl:262`. O rechecador até tinha sondado essa terceira linha e anotado DIFFERS. A minha classificação não a levou adiante, e a leitura de classe cega então re-derivou a mesma premissa do mesmo código. A cegueira existe para que um leitor não adote o veredicto gravado. Não protege contra uma leitura errada do código que o leitor compartilha com o primeiro verifier. Então `conformance.md` §3 agora diz que uma reversão que refuta uma premissa é levada a toda linha cuja evidência cita o id ou o lugar da linha revertida, achada por uma busca, e essas linhas são julgadas com o contraexemplo em mãos. Rodada nas 8 reversões do passo 5 (b), a busca acha cinco linhas. Uma é `:262`; as outras se apoiam em segundas razões ou são substituídas por ferramentas. *Perdido:* confiar na leitura de classe para pegá-las (não pegou); uma ferramenta para a busca (um `grep` sobre um campo basta; uma ferramenta se as linhas de um crate a tornarem longa).

**Os panics de uma função.** Todas as 7 reversões de panic do passo 5 (b) eram uma função pública, alcançada pelo código, cujo `# Panics` omite um site. Qual função alcança qual site é um fato do grafo de chamadas. As leituras de classe o enumeraram à mão a cerca de 5.800 tokens por linha, contra 2.300 para uma linha de ramo ou de mutante. A ferramenta dinâmica `panics` só via as funções por que uma execução passa (`Transaction::new_doc` faltava nela). Então a enumeração vira uma lista estática, `conf_check panics --reach`, construída sobre a regra de chamada do seletor de mutação. O julgamento fica com um agente: se as próprias entradas de uma função podem atender a condição, e como a condição é redigida. *O que generaliza.* Onde os erros de uma leitura caem todos numa parte da sua afirmação, pergunte se essa parte são dados. Aqui eram, e a leitura mantém a parte que não é (Q148 é o caso inverso).

**Confiança.** Alta na busca (achou a falha conhecida e nada espúrio). Média em `--reach` até o seu teste (E72). **Reabre.** `--reach` ligando a mais além da leitura (mais de 60 pares abertos que nenhum leitor nomeou); um par omitido achado depois que (f) passar.

## 2026-11-27 · Um grafo de chamadas de código Rust é o do compilador

*Decidido pelo consultor (a partir de Q151 do `ferrum-state`; a parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q151"). Texto que obriga: `docs/parity/ferrum-state/plan.md` "Conformance" passo 5 (a). Ledger: E72 (refutada), E73.*

**O que generaliza.** Três ferramentas da conformidade do `ferrum-state` percorrem chamadas: o seletor de mutação, a ligação de itens e `panics --reach`. Cada uma andava por nome, e cada uma encontrou o mesmo limite: uma chamada de método para outro arquivo era descartada, ou era ligada a toda função desse nome. Os remendos eram por ferramenta: um limite declarado no veredicto, as chaves derivadas à mão de Q150, e um teste que falhou. A causa é uma. O Rust resolve um método pelo tipo do seu receptor, e um percurso sem tipos não consegue. O compilador já resolveu toda chamada. O MIR que a toolchain fixada emite para a biblioteca nomeia cada chamado, em 5 segundos e sem nightly. Sobre ele, `--reach` alcançou todos os 13 pares do seu teste e 72 dos 73 pares pelos quais execuções gravadas levantaram um panic (o que sobra é código do usuário). Onde discordou da regra por nome, as ligações que li não eram chamadas.

**A regra.** Uma ferramenta que precisa saber qual função chama qual, num crate do Ferrum, lê o MIR do compilador, nunca nomes. Chamadas `dyn` e `Fn` genéricas são casadas com as closures e funções do crate usadas como valores pelos tipos de argumento. Código fora do crate não é percorrido, e a ferramenta falha num site que a biblioteca padrão possa chamar sem ser vista. Cada ferramenta assim confere a si mesma contra o que execuções gravadas observaram. O plano de conformidade do `ferrum-view` constrói os seus seletores sobre ela desde o início, onde callbacks `dyn` (plugins, widgets) tornam um percurso por nome ainda pior. No `ferrum-state` as duas ferramentas mais antigas tomam a união com a sua regra antiga a partir do passo 5 (f), para que nada já selecionado seja descartado no meio do estágio.

**Perdido.** Uma correção por ferramenta (três respostas a uma pergunta); o índice do rust-analyzer (não fixado com a toolchain; não testado); a lista baseada em execuções sozinha (só vê aquilo por que uma execução passa).

**Confiança.** Alta. **Reabre.** Uma toolchain cujo MIR as autoverificações não consigam ler; um par que execuções gravadas observem e o grafo perca.

## 2026-11-27 · M39: um piloto que passou da sua linha no seu relatório, e de onde vem a divisão de um piloto

*Decidido pelo consultor (M39, o stop-loss do passo 5 (c) da conformidade do `ferrum-state`; aprendizado W59; a parte do crate, o corte de F2: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Passo 5 (c) depois de F1"). Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets" e "Stop-loss"; `tools/ledger.py` `usage --timeline`; [`tools/README.md`](../../tools/README-ptbr.md). Ledger: E66 (resultado parcial), E74.*

**Pergunta.** F1, a primeira execução de fixtures da rodada de conformidade, foi estimada em 100.000 contra uma linha de parada de 150.000. Terminou em 157.998, numa tentativa, com o seu trabalho inteiro. O seu tamanho era 147.121 quando commitou e 157.998 quando devolveu, então só o relatório cruzou a linha. A pergunta perguntava o que o stop-loss significa aqui, e como F2 deve ser estimada a partir de F1.

**Decisão 1: F1 fica, e o stop-loss não tinha nada a parar.** Uma linha de parada existe para que uma execução não contenha mais do que a sua linha permite antes de o seu trabalho estar feito. O trabalho de F1 estava feito e commitado abaixo da linha. `spec_check` passou na execução dela e de novo na execução do orquestrador, e o replay não deu divergência. Nada na sua saída fica mais fino pelo estouro. O que falhou foi a estimativa (1,58 dela), que E66 grava.

**Decisão 2: um worker que commitou a saída conferida do seu cartão é deixado escrever o seu relatório** (§5 "Stop-loss"). O relatório são alguns milhares de tokens. É também o único lugar onde o worker diz para onde foi cada linha de entrada: F1 mandou cinco delas para outro lugar, com as suas razões. Um `TaskStop` nesse ponto economizaria quase nada e perderia esse encaminhamento. A condição é uma que o orquestrador pode ver, ou seja, o commit do cartão no `git log`. Um worker que commita e depois continua trabalhando além da sua linha é parado como antes, e isso reabriria esta decisão.

**Decisão 3: o custo de um piloto é dividido a partir da sua transcrição, nunca da contagem do próprio worker** (§5 "Budgets"; `tools/ledger.py usage --timeline`).
- *O que o worker contou.* A sua própria divisão foi 50.000, 10.000 e 35.000, cerca de 95.000 ao todo. Isso era 0,60 da execução, e não dava parte fixa.
- *O que a transcrição mostra.*
  - Uma parte fixa de cerca de 38.000: a primeira requisição 9.671; o cartão, o plano e as listagens cerca de 13.700; a verificação final, o commit e o relatório cerca de 14.800.
  - O chunk `text` cerca de 78.000, dos quais o gerador foi cerca de 70.000.
  - O chunk `change` cerca de 42.000, para 17 linhas e uma op nova.
- *Por que a diferença importa.* Escalar a divisão do worker punha cerca de 3.600 em cada linha e previa 215.000 para F2. A transcrição dá cerca de 700 para ler uma linha, cerca de 1.500 por grupo de casos e cerca de 10.000 por op nova. Também dá uma parte fixa por execução, que é o que faz cada corte extra custar algo.
- *Autocontagens são baixas toda vez.* W52 também era baixa.
- *A ferramenta.* O que divide a transcrição são dados. `--timeline` imprime, para cada requisição, o contexto que enviou, a sua própria saída e o que as suas chamadas tocaram. Testei em F1: 56 requisições, e a sua última linha reproduz os 157.998. O orquestrador marca onde as partes do cartão começam, o que é uma leitura de uma lista curta, não uma estimativa.
- *Cartões.* Não pedem mais ao worker quanto cada parte custou. O cartão de F1 era o único que pedia.

**Decisão 4: F2 vira três execuções, um chunk cada,** estimadas a partir destes números. As razões e o encaminhamento estão na entrada do crate.

**Perdido.**
- *Rodar F1 de novo:* a sua saída está inteira e conferida.
- *Subir o teto para que F2 rode como uma:* a cerca de 230.000 ela conteria a leitura de três interpretadores de que nenhuma outra parte precisa.
- *Escalar a divisão do worker:* perde a parte fixa, então poria o corte no lugar errado.
- *Parar na linha o que quer que tenha sido commitado:* isso perde o relatório e não economiza nada.

**Confiança.** Alta nas Decisões 1 a 3. Média nos números, que vêm de uma execução do tipo, até que F2 os meça de novo (E74).

**Reabre.**
- F2 terminando fora de 0,85 a 1,15 da sua estimativa.
- Um worker que commita e depois continua trabalhando além da sua linha.
- Um piloto cujas partes a timeline não consegue separar, porque se intercalam.

## 2026-11-27 · M40: quanto custa uma execução de fixtures, e um desvio decidido comparado com o seu patch

*Decidido pelo consultor (M40, a partir de F2 e F3 do passo 5 (c) da conformidade do `ferrum-state`; com Q154, cuja parte do crate está em [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), mesma data). Texto que obriga: `docs/parity/ferrum-state/plan.md` "Conformance" passo 5 (c) *Runs.* e (f); [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) G4. Ledger: E74 (resultado), E75, E76.*

**Pergunta.** Os números de M39, tirados de F1, davam a F2 115.000 e a F3 110.000. As execuções terminaram em 131.295 (1,14) e 152.020 (1,38). F4 então continha o trabalho de dois chunks. Qual número está errado, e como F4 roda.

**Qual número estava errado.** Dividi as duas transcrições eu mesmo com `usage --timeline`.
- *A parte fixa.* Cerca de 30.000: a primeira requisição cerca de 9.600, o cartão e o plano cerca de 12.000 a 14.000, o fechamento e o relatório cerca de 6.000 a 8.000. Os 38.000 de F1 incluíam a leitura de um parágrafo de plano de 10.000 tokens que os cartões pediam inteiro.
- *Um chunk.* Cerca de 30.000, contra 16.000 nos números: cerca de 20.000 para ler a frio o seu interpretador, auxiliares e linguagem de programa, e cerca de 10.000 para escrever e rodar o seu gerador. F2 gastou 28.700 lendo os de `rangeset`. F3 gastou cerca de 15.000 nos de `facet` e 21.000 nos de `state`.
- *As linhas.* Cerca de 10.000 por execução, contra 4.000. Uma linha corrigida ou escrita a partir do código do cm6 e de uma execução custa cerca de 6.000, contra 2.000. As seis de F2 chegaram a cerca de 37.000.
- *Uma linha de entrada.* Cerca de 800, contra 700, então o número por linha se sustentou.

Com esses números F2 chega a 129.000 e F3 a 148.000, ambos dentro de 3% das execuções medidas. Duas causas fizeram F3 1,38:
- F3 escreveu num segundo chunk que o seu cartão não contava. Dois casos que o chunk `facet` não conseguia exprimir custaram-lhe cerca de 30.000 ali; F4a os teria tomado por cerca de 3.000.
- F3 consultou cerca de 19.000 fora do seu cartão: uma entrada de decisão, e a regra que `tools/spec_check.py` usa para ligar uma fixture ao seu chunk.

**Decisão 1.** Os números do plano são substituídos pelos ajustados. Uma linha cujo caso o chunk da execução não consegue exprimir vai no relatório, com o chunk que consegue exprimi-lo. É escrita na execução desse chunk, nunca num segundo chunk que a estimativa não conta. Um cartão contém a lista de entradas da sua execução, e os fatos que execuções anteriores consultaram fora das suas, para que o worker não leia o parágrafo do plano. *O que generaliza.* Uma execução que escreve programas custa por chunk em que escreve, e o chunk é a unidade pela qual cortar. As execuções de fixtures do `ferrum-view` partem destes números e são reajustadas no seu piloto.

**Decisão 2: F4 são duas execuções.** F4a, chunk `state`, cerca de 134.000. F4b, chunk `text`, cerca de 85.000. As duas estão dentro da linha, e F4b segue F4a. Se F4a terminar fora da faixa, os números são ajustados de novo antes do cartão de F4b.

**Decisão 3: uma linha de desvio com patch é comparada com o seu patch** (G4). Uma fixture que uma linha sem condição lista é `none` o que quer que o crate dê. Nem o replay nem portão nenhum afirmava que o crate dá o valor da linha. Só um teste escrito, onde existia um, o fazia. Um patch do cm6 já escreve o resultado observável do crate (Q149), então fazer o replay do crate contra a saída com patch torna o valor decidido uma afirmação, sem custo de leitura.

Fiz um protótipo nas 13 fixtures listadas das três linhas assim. Ele dá 11 `equal`, e em 2 achou que o Ferrum chama o `update` de um usuário antes de falhar, onde a regra da linha falha primeiro. Nenhuma verificação tinha nomeado essa diferença. O mesmo protótipo achou que o replayer não lê a cópia de `raw/decisions.jsonl` que a atribuição do G5 escreve, embora a ferramenta de atribuição e o plano digam que lê. (d) corrige isso.

**Perdido.**
- *Manter os números de M39 com uma margem.* Uma margem não teria movido o corte para onde o custo está, que é por chunk.
- *Pedir ao worker que fique num chunk sem rota para os outros casos.* Os casos teriam se perdido, ou sido escritos às cegas num chunk que ninguém estimou.
- *Um portão em toda linha de desvio.* Linhas sem patch não têm referência que rode. Ficam `none`, listadas em todo veredicto.

**Confiança.** Alta nas Decisões 1 e 3, que vêm de transcrições e de uma execução. Média nos números fora da amostra, que E75 mede em F4a e F4b.

**Reabre.**
- F4a ou F4b terminando fora de 0,85 a 1,15 da sua estimativa.
- `against` dando uma diferença que o patch da linha, e não o crate, causa (E76).

## 2026-11-27 · Um gerador que o G5 não consegue ressemear

*Decidido pelo consultor (a partir de Q156 do `ferrum-state`; a parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q155 e Q156"). Texto que obriga: [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §5 item 5; `docs/parity/ferrum-state/plan.md` "Conformance" passo 1 G5 e passo 5 (f). Ledger: E77.*

**Pergunta.** `oracle/cm6/text/round-c.ts` sorteava as suas cadeias a partir de um PRNG próprio, portado de uma sonda, com semente 7, e ignorava `ORACLE_SEED_SALT` desde F1 (5290354) até que F4b o salgou (6d42d39; linha de escape do ledger de 2026-11-27). O G5 roda todo gerador com salts novos e conta casos novos por chunk. Um gerador que ignora o salt portanto passa despercebido sempre que os outros geradores do seu chunk levam a contagem a 5.000. O chunk passa no G5 enquanto os casos de um gerador nunca são sorteados de novo.

**Decisão.**
- *A regra.* Geradores sorteiam pelo `rng` de `tools/cm6/oracle-lib.ts`, que o salt ressemeia. Um gerador que precise portar exatamente outro fluxo de sorteios lê `ORACLE_SEED_SALT` ele mesmo. Sem ele definido, a sua semente é a que ele declara. Com ele definido, a semente é uma função injetiva do salt que nunca é o padrão, e a semente usada é escrita nas notas das suas fixtures.
- *A verificação.* Antes do G5, o orquestrador acrescenta uma verificação a `tools/spec_check.py`: um gerador sob `oracle/cm6/` que sorteie de outro modo a reprova. Isso cobre `Math.random`, e um PRNG próprio num arquivo que não lê `ORACLE_SEED_SALT`. A verificação é testada antes de se confiar nela: deve falhar em `round-c.ts` em da29a40 e passar em todo gerador em 6d42d39.

**Por que uma verificação e não uma frase.** O erro é silencioso por construção, já que a contagem do G5 o esconde. Só um gerador do crate tinha PRNG próprio, e a árvore mostra isso em segundos com uma busca. Uma ferramenta o aplica a todo gerador de todo crate posterior, sem custo de leitura.

**Perdido.**
- *Uma verificação em `oracle_fresh.py` de que a saída de cada gerador muda sob um salt.* Os geradores de um chunk escrevem um arquivo, então a ferramenta não consegue atribuir uma fixture ao seu gerador sem um mapeamento que não existe.
- *Só a frase no brief.* O worker de F1 tinha a regra "seeded" e ainda assim escreveu um gerador que o G5 não conseguia ressemear.

**Confiança.** Alta em que a classe está fechada para os casos que a busca nomeia. Média para um PRNG escrito numa forma que a busca não conhece, que as contagens por chunk do G5 ainda não mostrariam.

**Reabre.** Um gerador que o G5 não ressemeie, achado depois que a verificação passar.

## 2026-11-27 · M41: o que acontece com o trabalho de uma execução parada, e como o resto de (d) roda

*Decidido pelo consultor (M41, a partir do passo 5 (d) W1 da conformidade do `ferrum-state`, W60). Texto que obriga: `docs/parity/ferrum-state/plan.md` "Conformance" passo 5 (d) *Runs*, (e) I1 e (f); [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets" e "Stop-loss". Ledger: E78, E79.*

**Pergunta.** W1 de (d) tinha nove itens com no máximo 160.000 e foi parada em 240.877 sem nada commitado. As suas mudanças no replayer e nos benches estão na árvore de trabalho. Três coisas estavam abertas: o que acontece com esse trabalho, como o resto de (d) é cortado, e se `change:F8018`, que diverge nessa árvore, pertence ao conjunto esperado de falhas do teste de replay.

**O que conferi eu mesmo.** Li o diff inteiro (12 arquivos, 382 linhas acrescentadas) contra os itens 6 a 9 do cartão. Rodei as verificações numa cópia da árvore num worktree separado:
- clippy com zero avisos;
- `conf_check tests` passando;
- o replay do chunk `change` com um trace de `F8018`.

Também cronometrei o chunk `text` com o percurso da op nova substituído por um stub, e com as suas 48 fixtures `F7700` a `F7747` separadas do resto.

**Decisão 1: o trabalho de W1 é mantido e commitado sozinho (W1a).** Os itens 6 a 9 fazem o que o cartão pede.
- *Item 6.* `text.sharedNodes` percorre como o cabeçalho de `oracle/cm6/text/interp.ts` declara e compara cada nó por `__test::same_text`. As 45 fixtures pendentes agora comparam sem divergência. `set.invertMapCompose` captura o panic que `design.md` §5 decide, o compara como um `TypeError` da engine, e compara todo outro panic, então nada é absorvido.
- *Item 7.* `encode` percorre um valor da codificação do Ferrum. O teste de literais de `conformance-text.jsonl:162` afirma o que `design.md` §10 diz: um programa que parou antes da condição não é julgado. Os dois predicados de Q136 seguem as frases de `state.cm6.225.d2` e `.d3`, e alcançam o cursor parcial dentro de um cursor de linhas.
- *Item 8.* O driver lê o `decisions.jsonl` ao lado das fixtures quando há um.
- *Item 9.* Os dois pares de Q144 são escritos dos dois lados com nomes iguais.

Dois defeitos, ambos mecânicos, são corrigidos antes do commit:
- `cargo fmt` reformata `rules.rs`.
- Em `tests/replay/change/set_ops.rs` as duas linhas de doc de `map_mode_values` agora ficam acima do novo `NO_TEXT`, então um item carrega a documentação do outro.

A entrada de `implementation.md` que W1 não escreveu grava estes arquivos e mudanças:
- `driver.rs`: `decisions_file`, Q154.
- `lang/json.rs`: o percurso da codificação de um host, `conformance-text.jsonl:163`.
- `text.rs`, `text/cursor.rs`, `text/checks.rs`, `text/host.rs`: `cursor_row` com o predicado de `state.cm6.225.d3`, os `steps` das verificações de modelo aplicando as duas linhas, Q136.
- `text/doc.rs`: a op `text.sharedNodes`, F4b.
- `change/set_ops.rs`, `change/values.rs`: a op `set.invertMapCompose`, F1 e Q152.
- `rules.rs`: os testes de literais.
- `benches/g8.rs`, `bench/g8.ts`: as duas entradas de Q144.

*Por que commitá-lo e não rodá-lo de novo.* Descartá-lo pagaria de novo os cerca de 190.000 que W1 gastou para fazê-lo. Uma execução nova que só o verificasse teria de ler o replayer a frio, que é exatamente o custo que parou W1. As verificações que mostram os seus erros são determinísticas e passam (clippy, as classes do replay, `conf_check tests`). A única coisa que nenhuma ferramenta mostra, se cada mudança faz o que o seu item diz, eu li. O fluxo já dizia que o trabalho de uma execução parada vai para execuções novas. Não dizia quem confere esse trabalho antes de outros construírem sobre ele, nem quando ele é commitado. A regra do stop-loss agora diz as duas coisas.

**Decisão 2: `change:F8018` está no conjunto esperado de falhas até (e) I1.** O trace mostra por que falha:
- O Ferrum entra em pânico com `index out of bounds: the len is 0 but the index is 1` em `to_json` e em `compose`.
- `design.md` §5 decide que ele entra em pânico com `The change set holds no text for one of its insertions` ali (Q152).
- O replayer compara um panic que não conhece, então a fixture diverge.

Isto é um defeito do crate que (e) I1 corrige, não um defeito do replayer. Pela regra de Q155 e Q156, a fixture de um defeito conhecido continua falhando e todo cartão no meio nomeia o conjunto exato. A frase do plano que nomeava só as três de Q155 era minha. Contradizia o próprio texto do plano sobre a op, que dizia que a op só compara quando (e) escrever a mensagem. O conjunto agora é `change:F8018` e as três de Q155 até I1, as três até I2, e nenhuma depois.

**Decisão 3: o resto de (d) é cortado por tipo de trabalho, uma execução depois da outra.**
- *W1b.* Um `test-writer`, os itens 1 a 5 do cartão de W1, cerca de 110.000.
- *W2a.* O achado do replayer `conformance-state.jsonl:409`, cerca de 85.000. O seu cartão nomeia os lugares que a linha cita como a leitura, não os módulos.
- *W2b.* Os testes escritos das unidades `facet` e `state`, cerca de 120.000.

Uma execução que muda o replayer nunca recebe testes escritos no mesmo cartão, nem o inverso. *Por quê.*
- A timeline de W60 põe cerca de 120.000 na leitura de cinco módulos do replayer antes e durante a feitura dos itens 6 a 8. O replayer tem 773 KB, e testes escritos da API nunca precisam dele. Os itens 1 a 5 receberam quase nada da linha de W1.
- Os 160.000 eram um teto que o plano dava sem derivação, e o cartão o tomou como seu orçamento. A regra de [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 já pedia uma estimativa e uma divisão por tipo acima de 140.000. O texto do meu plano tornou fácil pulá-la.

A estimativa de W1b:
- a base e as regras de `crates/**`, cerca de 27.000;
- 1,45 vez cerca de 52.000 de leitura: as 48 linhas do item 2, das quais 37 contêm um achado (32 KB); os scripts de valores e as suas saídas; as partes dos três arquivos de testes escritos e de `design.md` §5; as linhas de decisão; as assinaturas.

*As partes que são dados, dadas a W1b como dados.*
- A lista do item 2 perde as suas 11 linhas `SAFE`.
- Os scripts de valores de W1 já contêm os valores do cm6 para os itens 1 a 4, de execuções. W1b os lê, roda de novo e estende, e não os re-deriva.

**Decisão 4: os valores de testes escritos vêm de scripts commitados.** O cartão de W1 fazia o worker citar um script sob `.scratch/`, que o git ignora. Um verifier posterior não conseguiria então rodar de novo o valor que um teste afirma. Os scripts e as suas saídas vão para `docs/parity/ferrum-state/written/`, e o comentário de cada teste nomeia o script e o rótulo da linha de saída.

W1 escreveu a referência de `state.cm6.189.d2` e `.190.d2` como uma cópia de rascunho do cm6. Ela vira o patch das linhas em `oracle/patches/`, com duas condições:
- `oracle_patch.py check` não dá nenhuma fixture mudada em nenhuma das linhas, já que as suas linhas não listam nenhuma;
- um subcomando `run` roda um script sob o patch de uma linha, e deve reproduzir a saída de W1.

O patch então serve ao G4 e ao G5 como todo outro patch.

**Decisão 5: o escape do bench é fechado pela ferramenta.** O cartão de W1 fazia o worker cronometrar as suas entradas novas. Isso reescreveu `bench/rust.jsonl` e `bench/cm6.jsonl` inteiros (linha de escape, 2026-11-27). Os dois lados do bench vão escrever uma execução dada com `--entry`, ou com menos que os três tamanhos, em `target/g8/<side>-partial.jsonl`, nunca nos registros commitados. A verificação de W1b é o teste: ela roda as duas entradas, depois `git diff --exit-code` nos dois arquivos. Uma frase de cartão sozinha deixaria o próximo cartão livre para repetir o erro.

**Achado, não perguntado: o tempo do teste de replay.** O teste de replay agora leva 39 s onde levava 9 s.
- *A causa não é a op nova.* Com o seu percurso substituído por um stub, o chunk `text` ainda leva 36 s.
- *A causa são as fixtures de F4b.* As 48 fixtures `F7700` a `F7747` eram `pending`, e agora rodam. Levam 29 s no perfil `test`, e o replay inteiro leva cerca de 6 s em release.

Isto custa tempo de relógio em toda verificação e, em (f), em todo mutante. (f) agora cronometra a linha de base primeiro. Acima de 20 s testa um perfil com `opt-level = 1` em 50 mutantes da passada anterior, e só mantém esse perfil se cada um deles terminar como terminou antes (E79).

**Perdido.**
- *Descartar a árvore de W1 e rodar W1 inteira de novo.* Isso paga de novo trabalho que se sustenta, com o mesmo cartão misturado.
- *Um test-writer novo para terminar W1 como está.* Leria o replayer de novo para verificar os itens 6 a 9, e ainda misturaria dois tipos de trabalho.
- *O orquestrador commitando a árvore sem ler.* Nenhuma ferramenta mostra se uma mudança faz o que o seu item diz.
- *Manter W2 como uma execução de 140.000.* Ela contém um achado do replayer e testes escritos, que é a forma de W1.
- *Deixar `F8018` fora do conjunto nomeado.* Ou a fixture seria chamada de regressão, ou alguém editaria o replayer para fazê-la passar.

**Confiança.**
- Alta nas Decisões 1, 2 e 5, que se apoiam nas execuções acima.
- Média nas estimativas, que E78 mede.
- Média em quão completamente li os itens 6 a 9. Conferi cada um contra a frase do seu item, não toda linha de toda função. (g) julga de novo as linhas de achado do replayer nas verificações da rodada (`conformance-text.jsonl:162`, `:163`), mas ninguém lê de novo `text.sharedNodes`, `set.invertMapCompose` ou os benches. Esses só são mostrados pelas suas fixtures comparando e pela execução do G8.

**Reabre.**
- W1b, W2a ou W2b terminando fora de 0,85 a 1,15 da sua estimativa.
- Um defeito nos itens 6 a 9 achado depois, o que significaria que a minha leitura num stop-loss não basta para commitar.
- `change:F8018` divergindo depois de (e) I1.

## 2026-11-27 · M42: os caminhos de escrita de um worker, a guarda que vê duas ferramentas de três, e o script de W2b

*Decidido pelo consultor (M42, levantada pelo orquestrador a partir de W61, 2026-11-27; o mantenedor pediu que fosse decidida antes de qualquer coisa ser movida). Texto que obriga: [`.claude/agents/test-writer.md`](../../claude/agents/test-writer-ptbr.md) (as regras do seu hook e uma linha do seu corpo); [`.claude/hooks/guard.py`](../../../../.claude/hooks/guard.py) (`paths`); [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Commits" e §8; `docs/parity/ferrum-state/plan.md` passo 5 (d) W2b e W2c. Ledger: E81.*

**Pergunta.** M41 pôs os scripts do cm6 dos testes escritos sob `docs/parity/<crate>/written/`, e os cartões de (d) W1b e W2b nomeavam esse diretório e `implementation.md`. A definição do `test-writer` não permite nenhum dos dois. W1b escreveu os dois por Bash, que a guarda não vê, e os commitou. W2b usou Write, foi bloqueado, e deixou o seu script, a sua saída e a sua entrada fora do repositório. Três coisas estavam abertas: quem põe os arquivos de W2b no lugar, se a definição, a guarda ou os cartões mudam, e o que o cartão de W2c nomeia.

**O que conferi eu mesmo.**
- *A guarda.* `guard.py` é um hook `PreToolUse` em `Write|Edit|NotebookEdit`. Um comando Bash não é conferido.
- *O que o Claude Code oferece para Bash.* As regras de escrita do sandbox são da sessão, e um subagent as compartilha (`mirrors/claude-code-docs/en/sandboxing.md`, "Subagents"), então elas não podem dar a um agente os seus próprios caminhos. Um hook de frontmatter pode tomar qualquer evento (`sub-agents.md`, "Hooks in subagent frontmatter"). Um hook de Bash só poderia adivinhar o que um comando escreve, porém: `cp`, um redirecionamento, `python3 -c`, um build.
- *A saída de W2b.* Rodei `.scratch/conformance/ferrum-state/w2b/state.ts` sob o harness com o comando que o seu cabeçalho nomeia, com `/usr/lib/node_modules/tsx/dist/loader.mjs` onde ele diz `<tsx>`. A saída é igual por `cmp` a `state.out`. Todo rótulo que `written_state.rs` cita é uma linha de `state.out`.
- *A verificação nova, testada antes de se confiar nela.* Com as regras antigas, `guard.py paths test-writer --commit aaa3960` relata os 7 caminhos de W1b sob `written/` e `implementation.md`, que é o escape de W61, e os caminhos do cartão de W2b dão os mesmos 2. Com as regras novas, aaa3960, c74a0bd e d3bb89b passam. `src/`, `fixtures/`, `raw/behaviors.jsonl` e `design.md` continuam fora. O `deny-write` do implementer em `tests/` é relatado. Todo caminho de commit dos quatro cartões do `ferrum-state` passa depois de uma correção: um caminho de diretório (`crates/ferrum-state/tests`) não casava com o seu glob `crates/*/tests/**`, já que `match` comparava a base literalmente. Os bloqueios do hook não mudam em Write e Edit.

**Decisão 1: a definição segue a decisão que fez os caminhos.** O `test-writer` pode escrever `docs/parity/*/written/**` e `docs/parity/*/implementation.md`. O seu corpo diz que os seus scripts vão em `written/` com as suas saídas, e que em `implementation.md` ele escreve só a sua entrada sob "Changes to checks after their code". *Por quê.*
- O test-writer é o único produtor desses scripts. M41 os tornou entradas commitadas para que um verifier posterior possa rodar de novo o valor que um teste afirma. A definição era anterior a M41, e não a mudei quando decidi M41. Essa omissão é o defeito que W61 mostra.
- A entrada é o relato do próprio test-writer do que mudou numa verificação depois de o código existir. `impl_check.py` lê essa seção para ver que todo arquivo mudado sob `tests/` está listado. W1b e W2a escreveram as duas as suas entradas ali. Passar a entrada para o orquestrador acrescentaria uma passagem de mão e não ganharia nada: o orquestrador copiaria texto que não escreveu.
- Um glob não consegue prender um escritor a uma seção de `implementation.md`. A verificação de merge abaixo mostra o diff, e eu leio a seção inteira no fim do estágio.

**Decisão 2: a fronteira de registro é o que uma execução deixa, conferido por uma ferramenta.** `python3 .claude/hooks/guard.py paths <agent> …` confere caminhos contra as regras de escrita da própria definição do agente, então as regras têm uma fonte. O orquestrador a roda duas vezes para todo worker:
- nos caminhos de commit do cartão, antes da execução. Um caminho fora vem para mim como pergunta de método;
- no commit da execução com `--commit <rev> --tree`, antes do merge. `--tree` acrescenta o que `git status` lista, que pode incluir o trabalho de outra sessão, para o orquestrador distinguir.

[`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Commits" já pedia uma verificação de `git status` contra os caminhos do cartão. Essa verificação não pegou nada em W1b, porque o cartão era o que estava errado. *Por que não um hook de Bash.* Ele adivinharia os alvos de um comando e poderia perder qualquer um deles. Uma verificação do commit e da árvore vê toda escrita, qualquer que seja a ferramenta que a fez, e roda no ponto que importa: antes de qualquer coisa ser integrada.

**Decisão 3: o orquestrador termina W2b, agora.** Faz isso num commit:
- copia `.scratch/conformance/ferrum-state/w2b/state.ts` e `state.out` inalterados para `docs/parity/ferrum-state/written/`;
- roda o script de novo a partir dali e confere a saída com `cmp`;
- acrescenta a entrada abaixo, literalmente, no fim de `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code";
- roda `guard.py paths test-writer` nos três caminhos.

Esta é a mudança que o worker pediu. É mecânica: o cartão decidiu o conteúdo e o lugar, o worker fez o conteúdo, e eu o conferi acima. Ninguém precisa julgar nada que já não tenha sido julgado. A entrada, como W2b a escreveu:

> Conformance step 5 (d) W2b (`docs/parity/ferrum-state/plan.md` "Conformance", step 5 (d); `cards/test-writer.md` "Conformance step 5 (d), run W2b"). Written tests of unit `state`: `state.cm6.100.d2` in both of its cases (a field's `create` and a facet's computed input calling `update` on the state under construction; a state kept after its build panicked, the inputs of `state:F8400`, `F8401`); the thread guard of `design.md` sections 5 and 6; `state.cm6.126.d1` (the inputs of `state:F8434`, `F8435`); `state.cm6.017.d1` (`state.EditorState^fromJSON.B7`); D1's message on `"aé"` at 2 through `slice_doc`, `language_data_at`, `char_categorizer`, `word_at` and `Transaction::new_doc`; 3000 `appendConfig` transactions on a 96 KiB thread, in a child process (`conformance-state.jsonl:436`). The three `WEAKER` tests (`conformance-state.jsonl:5`, `:6`, `:7`) now have the missing cases: the B9 cases of F1410, F1411, F1412, and goal column, bidi level and assoc on the given ranges. Expected values from the cm6 script `docs/parity/ferrum-state/written/state.ts`, with its output. Files:
> - `crates/ferrum-state/tests/written_state.rs`

*W1b.* Os seus caminhos estão dentro das regras novas, então nada é desfeito.

**Decisão 4: o cartão de W2c.** Ele nomeia o seguinte:
- os seus caminhos: `written_facet.rs`, `written_rangeset.rs`, `written_change.rs`, os arquivos portados que ele reescreve, `docs/parity/ferrum-state/written` e `implementation.md`, só a sua entrada;
- os valores do cm6 de Q158 e Q160, acrescentados a `written/values.ts` sob rótulos próprios, com as linhas anteriores de `values.out` inalteradas quando ele roda de novo;
- os valores da unidade `facet` que uma execução dá, num novo `written/facet.ts`;
- as duas verificações `guard.py paths`;
- a frase de Q162 sobre o que o replay não compara.

O texto que obriga está em `plan.md` W2c.

**Perdido.**
- *O orquestrador escreve todo script e entrada.* Copiaria texto de que não é autor. Também precisaria de uma passagem de mão em toda execução.
- *Scripts sob `docs/parity/*/bench/**`, que já é permitido.* Esse diretório guarda os registros do G8, e misturar os scripts embaçaria o que cada leitor abre.
- *Um hook Bash `PreToolUse` que faça o parse de comandos.* Ele adivinha. As suas falhas seriam silenciosas, e os seus falsos bloqueios travariam execuções como o de W2b travou.
- *O sandbox.* É de toda a sessão, então não consegue prender um agente aos seus próprios caminhos.
- *Deixar os arquivos de W2b para uma execução nova de test-writer.* Isso paga um início frio para copiar dois arquivos.

**Confiança.** Alta nas Decisões 1, 3 e 4, que se apoiam na execução e nas verificações acima. Média-alta na Decisão 2. A ferramenta vê todo caminho que uma execução deixa. Se o orquestrador a roda nos dois pontos só E81 mostra.

**Reabre.**
- Um worker bloqueado num caminho que o seu cartão nomeia depois disto.
- Um caminho fora de uma definição que chegue a um merge.
- Um escritor de `implementation.md` mudando uma seção que não a sua entrada.

## 2026-12-03 · M43: o trabalho próprio de uma execução que escreve código, as regras que um shell nunca carrega, e os orçamentos de (e) I1

*Decidido pelo consultor (M43, levantada pelo orquestrador a partir de W62, 2026-11-27). Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets" (o fator, e a execução mantida inteira) e "Commits" (a verificação das regras); [`.claude/agents/implementer.md`](../../claude/agents/implementer-ptbr.md) e [`test-writer.md`](../../claude/agents/test-writer-ptbr.md) (uma frase cada); `docs/parity/ferrum-state/plan.md` passo 5 (d) W2e e (e) I1. Ledger: E80 (resultado), E82.*

**Pergunta.** As estimativas do passo 5 (d) tomavam a própria saída de uma execução como 0,48 da sua entrada. A de W2d foi 0,82, e duas execuções cruzaram a sua linha de parada depois do seu commit. Três coisas estavam abertas: que fator as estimativas de (e) devem usar, se a linha de parada deve mudar, e qual é o orçamento de I1.

**O que medi.** Passei a transcrição de cada execução por `tools/ledger.py usage --breakdown`. As colunas são o tamanho da execução, depois a estimativa que ela recebeu entre colchetes, depois a primeira requisição, a entrada acrescentada, a sua própria saída, e a saída própria dividida pela entrada:

| Execução | Tamanho (estimativa) | Primeira requisição | Entrada acrescentada | Saída própria | Própria / entrada |
|---|---|---|---|---|---|
| W1b | 170.292 (110.000) | 8.366 | 106.909 | 51.048 | 0,48 |
| W2a | 105.022 (85.000) | 8.334 | 65.089 | 28.624 | 0,44 |
| W2b | 124.018 (110.000) | 8.310 | 69.573 | 42.140 | 0,61 |
| W2c | 140.582 (110.000) | 8.495 | 77.853 | 50.898 | 0,65 |
| W2d | 162.547 (105.000) | 8.467 | 82.857 | 68.004 | 0,82 |

- *O termo de entrada se sustentou.* A estimativa de W2b implicava cerca de 69.000 de entrada, e a execução acrescentou 69.573. W2c acrescentou 13% a mais que a sua estimativa.
- *O fator de saída própria é o que falhou.* Com 0,65 no lugar de 0,48, e a entrada real de cada execução, as cinco execuções caem dentro de 0,91 a 1,10 do seu tamanho.
- *A saída própria não segue as linhas que uma execução escreve.* W2a escreveu 47 linhas por 28.624 tokens próprios, W2d 310 linhas por 68.004, e W2c 724 linhas por 50.898.
- *O que ela segue é o julgamento que o cartão deixa para a execução.* A timeline de W2d mostra as suas maiores saídas (4.800 a 7.200 por requisição) onde ela descobriu como o replayer de fato converte G. Q164 mostra que o meu registro de Q161 descrevia essa conversão errado, então parte do estouro de W2d foi erro meu.
- *W2d nunca conteve as regras de `crates/**`.* Ela leu e escreveu só por heredocs de Bash e Python, então a decomposição mostra `writing.md` e `mirrors.md` carregados, e nenhuma regra dos crates. O seu cartão não nomeava arquivo para Read primeiro, embora M28 peça um. W2a a W2c tocaram um arquivo de crate com Read ou Write, e as suas decomposições mostram as regras. Uma edição por shell também passa fora da guarda de escrita. M42 pega isso no merge, mas nada tinha pegado as regras que faltavam.

**Decisão.**
1. *Uma execução que escreve código, de um test-writer ou de um implementer, é estimada com 0,65 da sua entrada para o seu trabalho próprio.* O valor vai em `README.md` §5 "Budgets", com a dispersão ao lado, e é reajustado nas execuções de (e). *Por que 0,65 e não um modelo por linha ou por item.* Os dados não mostram preditor melhor que a entrada, e 0,65 ajusta as cinco execuções com erro de até 10%. A linha de parada, a 1,5 vez a estimativa, cobre a dispersão: W2d, a 0,82, teria ficado em 1,10 de uma estimativa feita com 0,65.
2. *A linha de parada e o stop-loss não mudam.* Os dois cruzamentos vieram depois do commit do cartão, e o precedente de M39 vale: uma linha cruzada só pelo relatório depois do commit é uma estimativa que falhou, não uma execução que falhou.
3. *As regras de `crates/**` chegam a todo worker que escreve código.* As definições do `implementer` e do `test-writer` dizem por quê: as regras carregam, e a guarda de escrita vê, só por Read, Write e Edit num arquivo do crate. Então o worker abre o seu primeiro arquivo do crate com Read e muda arquivos com Edit ou Write. Antes do merge, o orquestrador confere na decomposição `.claude/rules/decisions.md`, e uma execução sem ela vem para mim. *Por que a definição e não cada cartão.* M28 o pôs nos cartões, e o cartão de W2d o perdeu. Uma frase na definição chega a todo cartão, e a verificação da decomposição mostra a falha como dado.
4. *I1 vira três execuções por módulo.* I1a é `change` e `selection`, estimada em 160.000. I1b é `text`, `column` e `char`, em 125.000. I1c é `rangeset`, em 185.000. Cada linha de parada é 1,5 vez a sua estimativa. Cada cartão nomeia o conjunto exato de testes e fixtures que ainda falham depois da sua execução. As estimativas seguem a regra: os arquivos que cada cartão nomeia, cerca de 49.000 tokens para I1a, 36.000 para I1b e 61.000 para I1c, vezes 1,5, mais as regras, vezes 1,65, mais a primeira requisição.
5. *I1a e I1c ficam inteiras acima da linha de 140.000.* A linha existe para que nenhuma execução contenha o que outra parte precisa. Aqui todo grupo de itens de uma execução edita o mesmo módulo e precisa do seu código, então um corte por grupo só repetiria o módulo e as regras: cerca de 55.000 para `change.rs` e 60.000 para `rangeset.rs`. As execuções de hazards encontraram o mesmo caso (M29), e a regra dali agora está escrita para qualquer execução assim: mantê-la inteira dentro da maior execução do seu tipo que terminou inteira, 316.828 para um implementer aqui (código de U3). Os erros de um implementer aparecem em verificações que ele não pode editar, e essa é a mesma razão pela qual o estágio de implementação deixou as suas execuções de código chegarem a 230.000 a 320.000.

**Perdido.**
- *Manter 0,48.* É refutado por quatro execuções de cinco.
- *Um fator por papel (0,48 para testes escritos, 0,82 para mudanças no replayer).* W2a, uma execução do replayer, mediu 0,44, então o papel não prediz o fator.
- *Uma I1 em 200.000.* Os seus módulos e itens chegam a cerca de 400.000 pela regra como uma execução, então a execução seria parada pela sua linha.
- *Cortar I1a e I1c mais por grupo de itens.* Cada corte repete 55.000 a 60.000 de leitura, e as partes compartilham as funções que editam.
- *Um hook que injete as regras em todo worker.* O Claude Code não tem campo de frontmatter que pré-carregue regras de caminho (`mirrors/claude-code-docs/en/sub-agents.md`, a tabela de campos). A definição mais a verificação da decomposição o cobre sem mecanismo novo.

**Confiança.** Média em 0,65: cinco execuções, dentro da amostra. Alta na verificação das regras, que é um dado. Média nos números de I1, cujos tamanhos de leitura vêm de tamanhos de arquivo e dos itens, não de um piloto.

**Reabre.** E82 fora da sua faixa em W2e ou I1a. Depois de I1a, reajusto o fator na sua transcrição antes de o cartão de I1b ser escrito. Outra execução cuja decomposição não tenha as regras.

## 2026-12-03 · M43 reajustada em W2e e I1a, e os links pelos quais um `# Panics` entrega o seu chamador

*Decidido pelo consultor (o reajuste que M43 pediu antes do cartão de I1b; a ferramenta de Q167 do `ferrum-state`, cujo registro é [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md) "Q165 a Q167, e três leituras depois de I1a"). Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets"; `docs/parity/ferrum-state/plan.md` passo 5 (e); `tools/conf_check.py` `panic_links` e a sua linha em [`tools/README.md`](../../tools/README-ptbr.md). Ledger: E82 (resultado), E83, E84.*

**O reajuste.** Estas são as duas execuções medidas sob M43, tiradas das suas transcrições (`tools/ledger.py usage --breakdown`, `--timeline`):

| Execução | Tamanho (estimativa) | Primeira requisição | Entrada acrescentada | Saída própria | Própria / entrada |
|---|---|---|---|---|---|
| W2e | 112.028 (80.000) | 8.509 | 77.717 | 23.044 | 0,30 |
| I1a | 197.679 (160.000) | 9.586 | 125.421 | 58.329 | 0,47 |

- *Saída própria.* Nas sete execuções que escreveram código nos passos 5 (d) e (e), a saída própria soma 322.087 contra 605.419 de entrada, o que dá 0,53. Com 0,55 e a entrada real de cada execução, as sete caem dentro de 0,84 a 1,15 do seu tamanho. Com 0,65, W2e fica em 1,22. Então o fator é 0,55, e a dispersão fica onde M43 a pôs: a saída própria segue o julgamento que um cartão deixa para a execução.
- *A entrada foi o termo que falhou desta vez.* Chegou a 1,38 do seu termo em I1a e 1,79 em W2e.
  - *I1a.* Estimei-a a partir dos seus dois módulos e dos seus testes, cerca de 49.000. O seu cartão também nomeava como obrigatórios as §1, §2 e §5 do design, os registros de Q152 e de Q157 a Q161, duas linhas de decisão e as 19 linhas de `raw/throws.jsonl` de onde vêm as suas condições. Contando toda fonte que o cartão nomeia pelo seu tamanho (0,43 token por byte), a sua entrada prevista é cerca de 123.700 contra os 125.421 medidos, 0,99. Então a regra da §5 se sustentou. A minha estimativa tinha deixado de fora o que o cartão chamava de obrigatório.
  - *W2e.* A sua maior leitura única foi `git show e1f8ef0`, o diff inteiro de W2d, com 26.047 tokens. O seu cartão apontava para "a regra que W2d aplicou em `change/shared.rs` `units` e `facet/values.rs` `thrown`" pela execução, não pela linha.

**Decisão.**
1. *Uma execução que escreve código é estimada com 0,55 da sua entrada para o seu trabalho próprio* (`README.md` §5).
2. *O termo de entrada conta toda fonte que o cartão nomeia, pelo seu tamanho, as obrigatórias tanto quanto o código.* Um modelo a seguir é dado pelo seu arquivo e linhas, nunca pela execução que o escreveu. Os dois vão no mesmo parágrafo da §5.
3. *As estimativas de (e).*
   - *W3*, a nova execução de test-writer de Q166 e Q167, é 100.000. As suas fontes são cerca de 65.000 bytes: o cartão, `written_change.rs`, `written/values.ts`, três linhas de throws e os casos decididos.
   - *I1b* é 165.000. As suas fontes são cerca de 127.000 bytes: `text.rs`, `char.rs`, `column.rs`, `written_text.rs`, as §1, §2 e §5 do design, oito linhas de throws, as linhas de `state.cm6.216`, e as linhas de `change.rs` de que Q166 precisa. É mantida inteira pela regra 5 de M43, porque os seus grupos compartilham `text.rs`. Um corte repetiria cerca de 30.000 de base e regras para uma parte de cerca de 40.000.
   - *I1c* chega a cerca de 187.000 pela regra, então os seus 185.000 ficam.
   - *I2* chega a cerca de 310.000. Isso não deixa margem abaixo da maior execução de implementer que terminou inteira (316.828), e os seus cinco módulos não compartilham uma leitura. Então antes do seu cartão eu a corto a partir de uma lista dos seus itens por módulo.
4. *A ferramenta que confere textos de `# Panics` segue os links que um texto usa para entregar o seu chamador adiante.* Um link conta quando fica dentro de uma cláusula de `where` a `panic` ou `panics`, na forma inline ou na forma de atalho do rustdoc, e a verificação o segue pelos próprios links assim do chamado. Um link `Type::name` escolhe a função desse tipo. `design.md` §5 do `ferrum-state` diz o mesmo para quem escreve.

**Como a ferramenta foi testada.** No log de panics de e083034:
- `panics` lista 24 funções no lugar de 27. `EditorState::update`, `changes` e `from_json` saem, e cada uma entrega o seu chamador adiante por um link de atalho (`[`ChangeSet::of`]`, `[`EditorState::create`]`) que o padrão antigo perdia.
- `panics --reach` move 22 pares de `open` para `stated`. Conferi cada um: todo caminho passa por uma cláusula `where … panics`.
- `--reach` também move 2 pares de `stated` para `open`: `ChangeSet::compose` e `ChangeSet::iter_changes`, na mensagem de D1. A leitura antiga de um nível os tinha contado como declarados por um link para `invert` que fica numa frase sobre quais sets disparam o panic de Q152, não numa cláusula `where … panics`.
- Uma primeira versão que seguia todo link foi testada e descartada. Encadeada por `compose` → `invert`, contava `ChangeSet::of` como declarando a mensagem de D1.

**Por quê.**
- *O fator.* Sete execuções, juntas, são evidência melhor que cinco, e as duas execuções novas ficaram abaixo de 0,65.
- *A regra de entrada não é nova, mas as minhas estimativas não a tinham aplicado.* O valor de I1a, recalculado com ela, cai em 0,99. Uma regra que se sustenta quando é aplicada é consertada aplicando-a, e dizendo isso onde a próxima estimativa é feita.
- *Os links.* A verificação existe para o propósito de D13: um chamador pode aprender pela entrada de uma função o que testar antes. Um link de atalho do rustdoc é um link que o leitor segue, e uma cadeia deles também. Um link numa frase que não é sobre os panics da função não entrega nada ao leitor, e contá-lo escondia dois pares abertos.

**Perdido.**
- *Manter 0,65.* As duas execuções novas o refutam.
- *Subir o multiplicador de 1,5 para 2,0, o que ajustaria as duas execuções sem mudar o que é contado.* Inflaria todo cartão que nomeia as suas fontes por completo, e deixaria a causa no lugar.
- *Seguir todo link.* Conta uma função como declarada por um link que o texto não entrega adiante, que é o erro escondido que esta verificação existe para mostrar.
- *Pedir a quem escreve que cite toda mensagem em vez de criar link.* Duplicaria condições em muitos textos. Um link para o chamado é o que a §5 já pede.

**Confiança.** Média em 0,55 (sete execuções, dentro da amostra) e em 165.000, que nenhum piloto mediu. Alta na regra de links, que foi testada no log real com todo par mudado conferido.

**Reabre.**
- I1b ou W3 fora de 0,85 a 1,15 da sua estimativa (E83).
- Um par que os verifiers de (g) achem `stated` por uma cadeia cujos textos não declaram a sua condição para essa função (E84).

## 2026-12-03 · M44: registros indexados por uma linha de código, e a forma de I3

*Decidido pelo consultor (M44 de [`docs/workflow/questions.md`](../workflow/questions-ptbr.md), levantada pelo orquestrador com W65; I3 a partir do passo 5 (e) do plano). Texto que obriga: `tools/conf_check.py` `line_now`, `record_line`, `panic_reach`, `item_tie`, e a sua linha em [`tools/README.md`](../../tools/README-ptbr.md); o cabeçalho de `docs/parity/ferrum-state/conformance/panics-unreached.txt`; `docs/parity/ferrum-state/cards/verifier.md` "What you write"; `docs/parity/ferrum-state/plan.md` passo 5 (e) (I3) e (g). Ledger: E85 e E86 (resultados), E87, E88.*

**Pergunta.** M44 perguntava o que indexa uma linha de `panics-unreached.txt`, já que 10 das suas 20 linhas pararam de casar com os seus pares depois que I2b moveu linhas acrescentando comentários de doc. I3 vai escrever muitas linhas assim e editar comentários de doc entre elas, então cada lote tornaria as linhas anteriores desatualizadas.

**O que a pergunta não perguntou.** A mesma causa alcança mais dois leitores, e os dois importam mais que o arquivo listado.
- *As linhas de panic vigentes.* `panics --reach` procura a linha de panic de cada site por `src/<file>:<line>`. Toda linha de panic foi escrita no código de dbc4530, que ficou inalterado até 117b3c9. Depois das edições de (e), 30 dos 45 sites não acharam linha e foram lidos como `PRECONDITION`. Entre eles estavam os sete sites julgados `UNREACHABLE` cujas linhas só tinham se movido: `line_inner`, os dois de `decompose`, o de `map_pos`, o `flush(true)` de `ChangeSet::of`, e o `build` e o `resolve` de `facet.rs`. Juntos guardam 101 pares. Esses são os sites de "invariante interno marcado PRECONDITION" que o orquestrador notou. Lê-los teria custado a I3 cerca de 150.000 tokens para listar pares que nenhuma entrada alcança. O caso oposto é um erro escondido: um número de linha antigo que caia em outro site daria a esse site um veredicto que não é o seu.
- *`items`, a ferramenta de veredicto de (i).* Ela liga cada achado de linha de código a um item pela função que contém a linha agora. Em a8488b1, 33 das 84 linhas de achado cuja linha de código está inalterada eram ligadas a itens diferentes pela leitura antiga. Um achado ligado ao item errado deixa o item certo passar, e nada o teria mostrado. Outras 43 linhas de achado ficam numa linha de código que (e) mudou.

**Decisão.**
1. *Um registro sobre uma linha de código carrega `at`, o commit cujo código o seu número de linha referencia.* A ferramenta leva a linha à árvore de trabalho por `git diff -U0 <at>` (`line_now`). Uma linha inalterada desde `at` mantém o seu registro. Uma linha que foi mudada ou apagada não tem nenhum, e assim volta a ser julgada. Todos os 647 registros de linha de código existentes, em `raw/conformance-*.jsonl` e `raw/recheck*.jsonl`, receberam `"at": "dbc4530"`; o seu código está inalterado de 7efee43 a 36cd774. Um registro de linha de código sem `at` faz a ferramenta sair. Os verifiers escrevem `at` de agora em diante (o cartão).
   - Em `panics --reach`, um site cuja linha de panic mudou desde `at` não tem linha vigente, e a ferramenta imprime essas linhas (11 em a8488b1).
   - Em `items`, uma linha de achado ou `UNVERIFIED` cuja linha de código mudou reprova uma verificação que a lista. (g) julga cada uma delas de novo e substitui a linha pela linha atual e `at`.
2. *`panics-unreached.txt` é indexado por nomes, não linhas.* O site é `src/<file> <holder>`, o nome qualificado da fn mais interna que o contém, com `#<k>` quando essa fn contém vários sites da lista do G9. A função é o seu nome qualificado (`ChangeDesc::map_desc`). `panics --reach` imprime as duas chaves para cada par aberto, e reprova uma linha em outra forma ou dois sites ou funções que compartilhem uma chave (nenhum em a8488b1). As 20 linhas foram convertidas.
3. *A unidade de I3 é a função pública.* Um texto de `# Panics` cobre cada um dos seus pares abertos. Os lotes sobem pelos módulos em ordem de chamada, com `panics --reach` rodado entre eles: I3a (`text`, `char`, `column`, `selection`, `rangeset`, `config`: 12 funções, 19 pares) é o piloto medido, I3b é `change` (15 funções, 30 pares), e depois `state`, `facet` e `transaction` (24 funções, 164 pares) são cortados a partir da medição de I3a. Esses últimos cartões nomeiam cada site repetido, junto com a closure do crate pela qual o caminho entra nele, como um item julgado uma vez. As verificações acrescentam `cargo doc` com avisos negados, porque os textos são links (passa em a8488b1). As estimativas usam 0,40 para o trabalho próprio. O passo 5 (e) do plano tem o detalhe.

**Como foi testado.** Em a8488b1, com o código da árvore:
- *`panics --reach`, antes:* 328 open, 117 stated, 6 discharged, 34 site-unreachable, e 10 linhas listadas que não estavam abertas.
- *Depois:* 233 open (20 listadas, todas `open`, então a verificação de desatualização passa), 117 stated, 135 site-unreachable, e 0 discharged. Os 6 pares antes quitados agora são listados diretamente, porque a listagem que os condicionava é lida de novo.
- *As contagens que o orquestrador perguntou (68 e 66).* As duas estão certas. `direct` significa que algum caminho evita as outras funções públicas. Para dois pares, `EditorState::to_json` e `Transaction::state` em `src/char.rs:116`, o único caminho mais curto que é impresso passa por uma.
- *Reescrever os registros.* Cada uma das 647 linhas reescritas difere da original só pela chave `at` (conferido por script).

**Por quê.**
- *Linhas ancoradas para os registros, nomes para a lista.* Um registro é histórico e é citado por id em outros arquivos: `lists.md`, `coverage.txt`, as reconferências. O seu id não pode mudar, então ele precisa do commit a que o seu id se refere. "A linha inalterada desde" é também a condição certa para um veredicto ser levado adiante: um veredicto sobre uma linha que foi editada é um veredicto sobre outro código.
- *Por que não ancorar também o arquivo listado.* É uma lista viva que cada lote de I3 edita antes de commitar, então as suas linhas seriam escritas contra uma árvore de trabalho que nenhum commit nomeia. Nomes sobrevivem às edições, e as duas chaves são únicas em a8488b1.
- *`at` nos dados, não achado no histórico do git.* O precedente vale: um registro que deve ser achado depois não pode depender de quão fundo vai o histórico de um clone.
- *A função como unidade de I3.* O texto de uma função é uma edição, qualquer que seja o número de pares que cobre. As classes repetidas (os leitores de slot) são muitos pares com um julgamento cada.

**Perdido.**
- *Chaves por nome de função com números de linha atualizados por uma ferramenta.* Isso conserta o sintoma, e perde tanto a consulta vigente quanto `items`.
- *Reindexar os registros por nome.* Os seus ids são citados entre arquivos.
- *Achar o commit de cada registro pelo `git log`.* É implícito, e está errado num clone raso.
- *Uma mensagem na chave do site.* É mais longa, contém backticks, e a ordem dentro do dono basta para manter as chaves únicas.
- *Mapear uma linha mudada para a sua vizinha inalterada mais próxima.* Ligaria achados editados a uma função adivinhada, que é o erro que esta decisão remove.
- *Deixar `src/facet.rs:1311` e `:1351` (40 pares) para (g).* Isso deixaria pares abertos conhecidos até (f), e um site alcançável então precisaria de outra execução de texto depois de (g). I3 os julga uma vez por site e (g) confere o resultado.

**Confiança.** Alta no mapeamento: são dados, foi testado na árvore real, e toda linha reescrita foi conferida. Média nos números de I3, porque nenhuma execução deste tipo foi medida.

**Reabre.**
- Uma linha listada ou linha de panic que a ferramenta não consiga levar embora o seu código esteja inalterado (E87).
- I3a fora de 0,85 a 1,15 de 145.000 (E88).

## 2026-12-03 · I3a e a regra dos 3 em 4: um fato sobre uma função interna é julgado uma vez

*Decidido pelo consultor (passo 5 (e) do plano: a regra dos 3 em 4 de I3a disparou, E73, E88; e o escape que a execução I3a achou em `raw/throws.jsonl`). Texto que obriga: `tools/conf_check.py` `panic_reach` e a sua linha em [`tools/README.md`](../../tools/README-ptbr.md); o cabeçalho de `docs/parity/ferrum-state/conformance/panics-unreached.txt`; `docs/parity/ferrum-state/plan.md` passo 5 (e) (I3) e (g). Ledger: E88 revista, E73 parcial, E89.*

**Pergunta.** I3a (d4a952c) fechou 18 pares de panic abertos: declarou 1 e listou 17 como inalcançáveis. O plano manda um lote de volta para mim quando mais de 3 em 4 dos seus pares são listados em vez de declarados, porque isso significaria que "o grafo liga mais do que uma leitura deveria carregar". O que vem antes de I3b?

**O que li e conferi.**
- *Toda linha listada, e o código em que cada uma se apoia.* `Text::replace`, `slice`, `slice_string`, `append` e `iter_lines`; o `eq` de `Text` junto com `scan_identical` e `RawCursor::next_inner`; todo builder de `EditorSelection` (`new`, `normalized`, `from_json`, `single`, `as_single`); e a chamada de `find_shared_chunks` por `RangeSet::eq` (`src/rangeset.rs:922`, `None`).
- *Uma sonda.* 20.000 documentos aleatórios de linhas multibyte, de 1 a 2.000 linhas para que nós de árvore ocorram, em posições de fronteira aleatórias: `replace`, `slice`, `slice_string`, `append`, `iter_lines` e 60.000 chamadas de `eq` em textos que compartilham estrutura. Nenhuma entrou em pânico.
- *O cm6 no par declarado.* `RangeSet.compare([s], [s, t], ChangeSet.of({from: 2, insert: "x"}, 10), …)`, com `s` guardando 15..20, lança `Position 15 is out of range for changeset of length 10`. Com `s` só no grupo antigo não lança. O texto do Ferrum está certo.

**O que são as 17 linhas** (a minha classificação; a contagem de 7 do worker na sua classe A é 6 pelas linhas):
- *13 se apoiam num invariante que a função estabelece num caminho real.* Seis funções de `Text` conferem D1 antes de cortar. Seis métodos de `EditorSelection` dependem do seu invariante. Um caso é `RangeSet::eq`, que dá `None` a `find_shared_chunks`. O grafo está certo em que cada um desses caminhos existe. O que ele não consegue ver é o valor no caminho, e esse é o trabalho de uma leitura.
- *4 se apoiam num fato, que o `eq` de `Text` nunca fatia uma linha dentro de um caractere.* Três delas (`RangeSet::map`, `compare`, `eq`) alcançam essa função por uma chamada genérica a `T == T` que nenhum bound de `RangeValue` admite. `RangeSet::map` também a alcança por uma closure que é casada pelo seu tipo. Essas arestas são as ligações a mais do grafo. Mas a metade de regra de órfão das razões delas não é uma razão universal: o próprio tipo `RangeValue` de um chamador cujo `eq` compare um `Text` alcança, sim, o `eq` de `Text`. As linhas se sustentam pela sua outra metade.

Então a premissa da regra valia para 4 de 17 linhas. Ela disparou por causa de onde o lote fica. A base da ordem de chamadas contém as asserções internas do crate, e os seus chamadores estabelecem a condição. Listar esses pares ali é o que quita os pares acima deles: 0 estavam quitados antes de I3a e 23 depois.

**O que o disparo mostrou, sim.** O padrão custoso é um fato sobre uma função interna que é escrito de novo para cada chamador público. O `eq` de `Text` foi escrito em 4 linhas. O plano esperava que ele voltasse em I3c como cerca de mais 23 linhas, por `EditorState::facet`, a maquinaria de slots e `from_json`. A ferramenta já conseguia quitar um par só por uma função pública listada, então um fato sobre uma função privada ou uma impl de trait não tinha um lugar único onde viver.

**Decisão.**
1. *Portões internos.* Uma linha de `panics-unreached.txt` pode nomear qualquer fn do crate pelo seu nome qualificado. A sua razão deve valer para toda entrada que os tipos dessa fn permitem, closures incluídas. Ela é então um portão para o seu site, como uma função pública listada: todo par cujos caminhos alcançam todos o site por portões é `discharged`. A ferramenta falha em quatro casos: um portão interno que não fecha nenhum par, um portão interno que contém o seu próprio site (essa afirmação pertence ao `UNREACHABLE` de uma linha de panic), um nome que não é exatamente o de uma fn, e um par público listado que os outros portões já quitam (uma razão por julgamento). Ela imprime cada portão interno junto com os pares que ele fecha.
2. *A listagem convertida* (apliquei isso com a ferramenta, como com M44). As 4 linhas sobre o `eq` de `Text` viraram uma linha, `src/char.rs assert_char_boundary Text::eq`, que fecha 27 pares. A verificação nova achou 8 linhas mais antigas que outras linhas já quitavam: `Text::append` por `Text::replace`, o par `add_inner` de `RangeSet::compare` por `ChangeDesc::iter_gaps`, e 6 das 17 de Q159 por funções de `ChangeSet`. Foram removidas. Em d4a952c: listados 37 → 25, abertos e não listados 172 → 149 (state 107, change 16, transaction 14, facet 12), quitados 23 → 58. Toda verificação passa exceto a que I3 existe para fechar.
3. *A regra dos 3 em 4 é substituída por uma verificação do que ela deveria pegar.* A cada merge, o orquestrador classifica cada nova linha listada pela sua razão:
   - (i) um invariante que a função ou um chamado estabelece;
   - (ii) um valor que nenhum tipo de entrada guarda;
   - (iii) uma aresta do grafo que o código não pode tomar.
   
   Um lote volta para mim quando mais de 1 em 4 das suas linhas novas são (iii), ou quando um fato interno é escrito em mais de uma linha em vez de como portão. (g) julga todo portão interno primeiro, com peso pela contagem de pares que ele fecha. Um portão que (g) reverta reabre cada um desses pares.
4. *Estimativas.* De I3b em diante, o trabalho próprio da execução é contado a 0,30 (I3a mediu 0,26). I3b (`change`, agora 16 pares) segue como planejado.
5. *A linha de throws.* A linha de `change.ts:140` de `raw/throws.jsonl` ganha `RangeSet.compare (findSharedChunks with a textDiff, rangeset.ts:577)` em `public_entry`. O orquestrador a acrescenta com o cartão de I3b, já que linhas não cabe a mim escrever. Os dois casos da execução do cm6 acima vão para `written_rangeset.rs`, com os seus valores de `written/values.ts`, na próxima execução de `test-writer` do estágio, ou numa própria antes de (i). Hoje nenhuma fixture ou teste grava o throw de compare.
   - *Nenhuma varredura das outras linhas.* As funções que um site alcança no Ferrum agora são a saída de `panics --reach`, que é completa sobre o grafo do crate, e o cartão de (g) as toma dali. Uma falha deixada em `public_entry` portanto não muda nenhum veredicto.
   - *Para crates posteriores.* Um `public_entry` escrito por leitura perde alcance transitivo. O plano de especificação do `ferrum-view` decide se o deriva de um grafo de chamadas do cm6 ou de execuções.

**Por quê.**
- *Quais pares um fato julgado fecha é um dado.* O grafo o sabe exatamente. A alternativa do plano era um cartão que nomeia um site repetido "como um item julgado uma vez" cuja razão um worker então copia para cada chamador. Isso custa uma linha por chamador, e cada linha é mais um lugar onde a cópia pode divergir.
- *A correção casa com o portão público.* A razão deve ser universal sobre as entradas do portão, então um par fechado por ele está fechado para qualquer chamador. Um portão interno falso é um erro escondido que pesa mais, e é por isso que (g) o lê primeiro e com peso pela sua contagem.
- *Remover as linhas redundantes* segue a mesma regra: uma linha que um portão carrega é um segundo julgamento da mesma coisa, e se a razão do portão cair, as linhas que dependem dele devem reabrir com ele.

**Perdido.**
- *Manter o limite de 3 em 4 e julgar cada lote à mão.* Ele mede o lugar do lote na ordem de chamadas, não ligações a mais, então dispararia de novo em todo lote cujos sites são asserções internas.
- *Tornar o grafo preciso:* despacho em chamadas genéricas restrito por bounds de trait, e fluxo de dados para closures. Isso cobre 4 de 17 linhas, e o portão as cobre de qualquer modo. Bounds também não removeriam o caminho real pelos próprios tipos de um chamador.
- *Deixar linhas públicas de pé quando outra linha as carrega.* Inofensivo para a correção, mas (g) julgaria 8 linhas à toa.
- *Uma varredura de `public_entry` em todas as linhas.* Nada que decida um veredicto o lê para o alcance do Ferrum.

**Confiança.** Alta na classificação e na ferramenta: toda linha foi lida contra o seu código, os fatos de alcance foram sondados e o cm6 foi rodado, e a ferramenta foi testada na árvore real e em linhas erradas semeadas (um nome desconhecido, um portão ocioso). Média no valor de 0,30, que se apoia numa execução.

**Reabre.**
- Um lote cujas linhas são (iii) em mais de 1 em 4 casos (E89).
- Um portão interno que (g) reverta.
- Um par que (h) ou trabalho posterior ache aberto atrás de um portão.

## 2026-12-03 · O merge de I3b: um fato sobre um valor retornado, e uma declaração carregada por um link

*Decidido pelo consultor (passo 5 (e) do plano: a regra de merge de I3b disparou, E89; a parte do crate, Q172 e Q173, em [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), mesma data). Texto que obriga: `docs/parity/ferrum-state/plan.md` passo 5 (e) (a regra de merge, a estimativa e os cartões de I3c) e (g); `tools/conf_check.py` `panic_reach` (`by`) e a sua linha em [`tools/README.md`](../../tools/README-ptbr.md). Ledger: E89 parcial, E90.*

**Pergunta.** I3b (373aa4e) acrescentou 14 linhas listadas. O orquestrador classificou 3 delas como (iii) e 11 como (i). O lote voltou para mim porque um fato, o limite que `compose_sets` põe nos totais do seu resultado, está escrito em duas linhas (`ChangeDesc::compose_desc` e `ChangeSet::compose` em `change_too_long`), e porque o fato "`mk_set` false" de `compose_desc` fica em duas linhas em dois sites.

**O que conferi.**
- *Cada uma das 14 linhas, contra o código.* A minha classificação concorda com a do orquestrador: 11 são (i), e 3 são (iii). As três linhas (iii) têm uma causa. O grafo casa a closure de `ChangeSet::apply` com a chamada `dyn FnMut` do `iter_changes` interno pelos seus tipos de argumento, enquanto só `apply` passa essa closure.
- *A regra da ferramenta para portões.* Um portão deve ficar em todo caminho da função pública ao site. `compose_sets` retorna seções, e depois `compose_desc` ou `compose` as passa a `create`, que entra em pânico. `compose_sets` não está nesse caminho, então nenhum portão nele pode quitar o par. O worker o disse, e o grafo concorda.
- *As duas linhas em dois sites.* São uma função em dois sites. A ferramenta indexa uma linha pelo seu par, então uma linha por par é a forma, não uma repetição. O fato também não podia ser um portão em `compose_sets`, porque com `mk_set` true, a partir de `compose`, ele alcança, sim, os dois sites.

**Decisão.**
1. *A regra só dispara onde um portão poderia carregar o fato.* Ela agora diz: "quando um fato sobre uma fn que fica em todo caminho dos pares é escrito em mais de uma linha em vez de como o portão dessa fn". Um fato sobre um valor que uma fn retorna à função da linha não pode ser um portão. Exemplos são o limite de `compose_sets`, e `map_set` mantendo inteiras as inserções do outro set, de que I3c vai precisar para `of` e `change_by_range`. Tal fato é escrito uma vez, na primeira linha que precisa dele, e toda outra linha nomeia essa linha, como I3b fez. Se (g) reverter a primeira linha, as linhas que a nomeiam caem com ela.
2. *Uma declaração carregada por um link é achada quando o texto ligado muda.* `panics --reach` marca um par `stated` quando a mensagem aparece no texto da função ou em qualquer texto para o qual ela cria link. Então a condição nova que I3b escreveu em `compose` tornou `of`, `changes`, `change_by_range` e `update` declarados no site de D1, sem ninguém os ler. Para `update` isso escondia um caminho, a composição `sequential`, que nenhum texto descreve (Q172). `reach.jsonl` agora grava `by` para cada par `stated`: os textos que citam a mensagem. (g) julga de novo todo par declarado só por um link para um texto que a rodada mudou. Em 373aa4e há 33 pares assim.
3. *A estimativa e os cartões de I3c.* I3b mediu 145.090 de 120.000, com própria/entrada 0,34. Pela sua timeline, a entrada além do cartão foi:
   - o item (e) do plano, lido inteiro pela sua frase de I3 (14.886);
   - a decisão de I3a (7.886);
   - para Q172, o código-fonte de `conf_check` (12.921) e uma sonda.

   I3c é estimada com 0,34. Os seus cartões citam o que a execução precisa de (e) em vez de mandar a execução ao item.

**Por quê.**
- *Para que a regra servia.* Ela impede que um fato seja julgado uma vez por chamador onde a ferramenta poderia carregá-lo uma vez. Onde a ferramenta não consegue carregá-lo, a próxima forma mais barata é uma linha que contém a razão e linhas curtas que apontam para ela. Foi isso que a execução fez. Uma regra que manda esse lote de volta custa uma execução do consultor e não acha nada.
- *Por que gravar `by` em vez de restringir links na ferramenta.* O erro silencioso é uma condição nova de um chamado que muda o que os que criam link para ele declaram. A ferramenta consegue ver qual texto cita a mensagem, e não consegue julgar a condição. Então grava o primeiro e deixa o segundo para a leitura que seleciona.

**Perdido.**
- *Um portão de valor na ferramenta* (uma fn cujo valor retornado não pode atender a condição do site). Precisa de fluxo de dados de um retorno a uma chamada posterior, para dois fatos até agora.
- *Mover a chamada a `create` para dentro de `compose_sets`.* Isso muda o código para servir a uma ferramenta.
- *Fazer o grafo casar closures por onde foram criadas.* É incorreto aqui: a maquinaria de facets e slots guarda closures que depois rodam a partir de outros caminhos.
- *Deixar a seleção de (g) como estava* ("funções cujo texto a rodada mudou"). Perde cada função cuja declaração mudou por um link.

**Confiança.**
- Alta na classificação e no escopo da regra. Cada linha foi lida contra o seu código, e a condição de portão é a da própria ferramenta.
- Alta em `by`. Rodou na árvore real, e as contagens ficaram inalteradas.
- Média em 0,34 como o valor de I3c. Ele se apoia em duas execuções, e o estouro de I3b teve uma causa particular a ela.

**Reabre.**
- Um lote em que as linhas que apontam cresçam além de algumas por fato. Um portão de valor então se pagaria.
- (g) revertendo uma linha para a qual outras apontam.
- I3c fora de 0,85 a 1,15 da sua estimativa (E89).

## 2026-12-03 · O merge de I3c: uma aresta do grafo que o código não pode tomar é contada uma vez

*Decidido pelo consultor (passo 5 (e) do plano: a regra de merge de I3c disparou, E89; a parte do crate em [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), mesma data, "O merge de I3c, Q174 e o escape de `from_json`"). Texto que obriga: `docs/parity/ferrum-state/plan.md` passo 5 (e) (a regra de merge). Ledger: E89 parcial, E91.*

**Pergunta.** 8 das 15 linhas novas de `panics-unreached.txt` de I3c eram de classe (iii), contra um limite de 1 em 4. As oito se apoiam numa aresta de `tools/mir_graph.py`, um corpo que nomeia uma closure. Dois construtores, `Facet::from` e `StateField::define`, constroem closures e as retornam sem chamá-las, e uma linha é escrita para cada um dos quatro sites que o grafo alcança por eles.

**Decisão.** Linhas (iii) são contadas pela aresta em que se apoiam, não por par. Um lote volta para mim quando uma tal aresta também fica no caminho de um par `open` que um lote posterior vai julgar. O orquestrador acha isso buscando nos caminhos de `reach-open.txt` as duas pontas da aresta. O segundo gatilho, um fato sobre uma fn em todo caminho escrito em mais de uma linha, não muda.

**Por quê.**
- *Para que o limite servia.* Ele devia mostrar quando a imprecisão do grafo custa mais linhas do que uma mudança na ferramenta custaria. Uma mudança só se paga pelos pares que ainda fecharia. Linhas já escritas e julgadas certas custam a (g) uma leitura quer a ferramenta mude ou não.
- *A contagem de linhas media de novo a composição, que é o erro da regra dos 3 em 4.* Um tipo de aresta deu uma linha por site, porque as linhas são indexadas por par. Buscar nos caminhos mede a premissa diretamente. Aqui nenhum par aberto se apoia na aresta.

**Perdido.**
- *Mudar o grafo para que uma closure convertida em `dyn` e guardada não seja alcançada a partir de onde é nomeada.* Precisa de fluxo de dados por `Box` e `Arc`, que o leitor de MIR não faz. Não fecha nada ainda por vir. É incorreto para uma closure entregue a código fora do crate, que só a aresta de nomeação alcança.
- *Manter o limite de linhas e julgar cada disparo à mão.* Dispararia em todo lote cujas funções públicas são construtores.

**Confiança.** Alta em que a regra mede a sua premissa. Para este crate só importa para I3d, o último lote. Ela é levada aos crates de cima, cujos construtores (`ViewPlugin`, decorações) constroem closures do mesmo jeito.

**Reabre.**
- Um par que (g) ache aberto atrás de uma aresta contada uma vez.
- Um crate em que um tipo de aresta se repita entre lotes sem ficar num caminho aberto, se o custo de (g) para essas linhas então exceder uma mudança na ferramenta.

## 2026-12-04 · O merge de I3d: a mensagem de um panic é nomeada no seu site, e o valor para uma execução que muda código

*Decidido pelo consultor (passo 5 (e) do plano: I3d integrada em 9e3a97b, 197.364 tokens de 140.000; a parte do crate, Q175 e os escapes, em [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), mesma data). Texto que obriga: `docs/parity/ferrum-state/plan.md` passo 5 (e) ((O), os valores de W7 e I3e); `tools/conf_check.py` `panic_reach` e a sua linha em [`tools/README.md`](../../tools/README-ptbr.md), escrita pelo orquestrador. Ledger: E89, E91 parcial; E92.*

**Pergunta.** Há três perguntas. Primeiro, Q175 mostrou que um panic cuja mensagem é formatada a partir de um valor que o site não nomeia não pode ser declarado, então `panics --reach` o deixa aberto. Segundo, I3d rodou a 1,41 vez a sua estimativa. Terceiro, um fato sobre um valor, `LINE_SEPARATOR` ser estática, é nomeado por 11 linhas. O "Reabre" de I3b dizia que quando as linhas que apontam crescem além de algumas por fato, um portão de valor se paga.

**Decisão.**
1. *`panics --reach` falha num site da lista do G9 cujo template de mensagem não contém texto literal.* A falha nomeia o site. É testado em 9e3a97b, onde deve nomear exatamente os dois sites de Q175. Isso faz da forma de `design.md` §5, `panic!("{}", Error::…)` com a variante no site, uma verificação na escrita, neste crate e nos crates de cima.
2. *O valor de trabalho próprio é definido pelo tipo de execução, não pelo lote.* Uma execução que só escreve linhas de doc é estimada a 0,30 (I3a 0,26, I3b 0,34). Uma execução que muda código é estimada a 0,55, o reajuste de M43 (I3c 0,53, I3d 0,56). I3d tinha um item de código em duas funções e foi estimada a 0,40. Isso explica a maior parte do seu estouro. O resto é entrada que ela acrescentou além do cartão: 117.511 tokens contra cerca de 66.000 do seu trabalho próprio.
3. *Nenhum portão de argumento em `tools/mir_graph.py` por enquanto.* A condição de reabertura de I3b, linhas que apontam além de algumas por fato, é atendida: são 11. Mas a premissa dessa condição era que uma mudança na ferramenta fecha pares ainda por vir, e neste crate não resta nenhum. Para um crate de cima, o orquestrador conta, antes do seu primeiro lote de panic, os pares abertos cujo caminho entra na maquinaria de slots por uma leitura de uma facet estática. Se forem mais que um punhado de um lote, um portão numa chamada de `facet` cujo argumento é o reader de uma facet estática é escrito e testado primeiro.

**Por quê.**
- *Por que a verificação fica na escrita.* Um texto só pode citar uma mensagem se o site a nomeia. Os crates de cima vão envolver variantes falíveis em funções que entram em pânico (D13), e o conveniente `panic!("{e}")` voltaria toda vez. Nada o mostraria até um lote achar os seus pares impossíveis de declarar, que é o que aconteceu aqui, no fim do último lote do crate.
- *Por que o tipo de execução.* As quatro execuções de I3 caem em dois grupos, e os grupos se dividem por a execução ter mudado código ou não, não por módulo nem por tamanho de lote.

**Perdido.**
- *Ensinar a ferramenta a ler `{e}`*, por fluxo de dados, execuções observadas ou um template por site. A parte do crate dá as razões: cada um confia em algo que diverge sem ser visto.
- *Um valor médio sobre as quatro execuções, cerca de 0,42.* Estaria errado em um terço para os dois tipos.

**Confiança.** Alta em 1: a forma já é a do design e de todo outro site. Média nos dois valores, que se apoiam em duas execuções cada.

**Reabre.**
- W7 ou I3e fora de 0,85 a 1,15 da sua estimativa.
- Um crate de cima cujos sites precisem escolher a sua mensagem em tempo de execução.

## 2026-12-04 · M45: uma verificação que vale a partir do hand-off roda a cada merge dali em diante

*Decidido pelo consultor (M45, a partir de W66; a parte do crate, Q177 e Q178: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), mesma data). Texto que obriga: `tools/impl_check.py` (`tree`, e a varredura de anotações em `code`) com a sua linha em [`tools/README.md`](../../tools/README-ptbr.md); [`.claude/agents/implementer.md`](../../claude/agents/implementer-ptbr.md) e [`.claude/agents/test-writer.md`](../../claude/agents/test-writer-ptbr.md) ("Run the check of your step yourself"); [`docs/workflow/README.md`](../workflow/README-ptbr.md) §2 ("Tools before agents"). Ledger: E94.*

**Pergunta.** Duas verificações de `impl_check handoff` falharam no passo 5 (f) da conformidade. As causas foram escritas um dia e sete dias antes, no passo (d) W1b e no passo (e) I1b e W5. Nenhum cartão de (d) ou (e) nomeava essas verificações. Cada cartão nomeava as verificações do seu próprio resultado. O plano só rodava `handoff` em (f). Nada no método diz quais verificações do hand-off um passo posterior roda de novo.

**Decisão.**
1. *`impl_check <crate> tree`.* É a parte de `handoff` que lê a árvore: a varredura de anotações, os casos portados e os seus literais, os ids de `// covers:`, nenhum `todo!()`, nenhum allow, e `cargo fmt --check`. Não constrói nem roda os testes ou o replay. Em 8d02908 rodou em 2 s com o JSON do rustdoc construído.
2. *Quem a roda.* Depois do hand-off de um crate, toda execução de implementer e de test-writer a roda antes de relatar. Isso está nas definições deles, não em cada cartão, porque os cartões de (d) e (e) são onde ela foi perdida. O orquestrador a roda antes de cada merge que muda `crates/<crate>/`. `handoff` continua um portão de (f), como o todo do que valia no hand-off.
3. *`code` também roda a varredura de anotações.* As linhas de mapeamento valem desde o esqueleto, e antes disto só `skeleton` e `handoff` as conferiam. Então durante a implementação uma linha de mapeamento quebrada de uma unidade também esperava pelo hand-off.
4. *A regra geral* ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §2): uma verificação que vale em todo commit a partir de algum passo roda em toda execução de worker e merge a partir desse passo, não só nos portões.

**Por quê.**
- *Onde o defeito era mais barato de corrigir.* O worker de W5 tinha o texto de cartão que causou a sua linha, e o de I1b tinha Q166 aberta. Cada um poderia tê-lo corrigido ou levantado no seu próprio contexto. O portão o achou uma semana depois, e custou duas perguntas e uma execução do consultor.
- *Por que um subcomando e não "rode `handoff`".* `handoff` leva 308 s e falha no meio de uma rodada por razões que não são do worker: um teste escrito antes do seu código reprova `cargo test`. As verificações da árvore não dependem da ordem da rodada. Valem ou não valem.
- *Por que nas definições.* Um cartão nomeia as verificações do seu próprio resultado. Foi exatamente a seleção do cartão que perdeu estas. Uma definição vale para todo cartão.

**Perdido.**
- *Nomear as verificações em cada cartão.* Essa é a seleção que falhou.
- *Rodar o `handoff` inteiro a cada merge.* Custa cinco minutos, e falha em estados conhecidos e intencionais durante uma rodada, então as suas falhas teriam de ser lidas toda vez.
- *Deixar para os portões e corrigir ali.* Isso faz cada defeito custar uma ida e volta por perguntas.

**Confiança.** Alta. A regra é barata e determinística. A sua premissa, que estas verificações valem em todo commit depois do hand-off, é o que o próprio hand-off afirma.

**Reabre.**
- Uma verificação da árvore que uma rodada precise quebrar de propósito no meio. Então o cartão nomeia o conjunto que falha, como Q155 e Q156 decidiram para fixtures.
- Um portão achando uma falha que `tree` teria mostrado num merge anterior.

## 2026-12-04 · M46: uma regra chega a uma sessão em execução pelo que roda então, e o arquivo de progresso guarda o que resta

*Decidido pelo consultor (M46, levantada pelo orquestrador por instrução do mantenedor de 2026-12-04: "a rewrite does not solve it for good"). Texto que obriga: `tools/check_refs.py` (verificações de conteúdo de `PROGRESS`, `RECORD`, `MEMORY`) e a sua linha em [`tools/README.md`](../../tools/README-ptbr.md); [`.claude/hooks/session_refresh.py`](../../../../.claude/hooks/session_refresh.py) e [`.claude/settings.json`](../../claude/settings-ptbr.md) (`SessionStart`, matcher `compact`); [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md) itens 1, 4 e 6; [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Context", "State", "Record as it happens", §8; [`.claude/agents/consultant.md`](../../claude/agents/consultant-ptbr.md) (o relatório); `docs/progress/ferrum-state.md`, reescrito. A minha memória, dividida em arquivos por tema. Ledger: E69 refutada; três escapes `living-file-drift`; E95.*

**Pergunta.** O arquivo de progresso do `ferrum-state` derivou de novo depois que M34 a M38 tinham fixado os seus campos, definido um limite de tamanho e escrito a regra "o item terminado sai dele" na skill do orquestrador. O mantenedor pediu uma correção que valha em sessões posteriores, para o orquestrador, para mim e para qualquer outra parte com a mesma deriva.

**O que conferi.** Toda versão de `docs/progress/ferrum-state.md` desde 2026-11-27, com um protótipo das verificações abaixo rodado em cada uma. A transcrição da sessão do orquestrador que as escreveu (2026-11-26 a 2026-12-04): as suas fronteiras de compactação e o que o Claude Code reanexou depois de cada uma. `mirrors/claude-code-docs/en/skills.md` "Skill content lifecycle" e `hooks.md` (`SessionStart`, `PreCompact`, `PostCompact`, `FileChanged`, os limites de saída). Um hook testado por um `/compact` real numa sessão `-p`. Depois os outros arquivos vivos: `docs/parity/ferrum-state/plan.md` passo 5, os quatro cartões e como os workers os leem (as suas transcrições), [`.claude/skills/ferrum-run/notes.md`](../../claude/skills/ferrum-run/notes-ptbr.md), os dois arquivos de perguntas, `docs/parity/ferrum-state/conformance/README.md` contra o seu diretório e o seu histórico git, o relatório do ledger, e as três memórias de agente.

**Por que a regra perdeu, de novo.**
1. *A regra nunca chegou à sessão que escreveu o arquivo.* O texto de uma skill entra numa sessão uma vez, renderizado quando a sessão a invoca, e o Claude Code nunca lê o arquivo de novo. A cada compactação ele reanexa essa mesma renderização. A sessão do orquestrador invocou `/ferrum-run` antes de M34 ser commitada (2026-11-27 11:39). Todas as suas doze reanexações, a última em 2026-12-04, contêm o item 6 como "update `docs/progress/<crate>.md` (… current state only)", e também contêm o arquivo de progresso como estava então. A regra mais curta do resumo da compactação, que M46 notou, copia esse texto desatualizado. Ela mesma não perdeu nada.
2. *A sessão obedeceu exatamente o que rodou.* `check_refs` é rodado de novo a cada escrita, então a sessão recebeu, sim, os campos e o limite de tamanho de M34. Ela manteve os campos, e quando o arquivo chegou a 7.859 bytes o cortou para 3.286 (ae67c50). Depois ele cresceu de novo. Texto em vigor mas fora do contexto não obrigava nada. Uma ferramenta obrigava de imediato.
3. *As verificações mediam forma, não conteúdo.* A própria M34 esperava isso: campos e tamanho "param o crescimento e os campos errados, não uma frase desatualizada dentro de um campo certo". O protótipo mostra como o conteúdo derivou. Toda versão contém palavras que relatam trabalho terminado. Os commits nomeados em **Now** vão de 4 a 25, um por commit: o arquivo era um log de merges. A minha própria reescrita de 2026-11-27 já listava execuções terminadas em **Stage** e **Now**, então a forma que deixei convidava ao log.

**Decisão.**
1. *O arquivo de progresso guarda o que roda e o que resta, nunca o que terminou.* Uma lista de tarefas que fica desatualizada falha visivelmente: alguém tenta um passo e o acha feito. Um log do que terminou cresce em silêncio. `check_refs` agora reprova, num arquivo de progresso aberto:
   - uma palavra que relata trabalho terminado (`done`, `merged`, `decided`, `confirmed`, `settled`, …) em **Stage**, **Now** ou **Next**;
   - uma contagem de tokens em qualquer campo;
   - mais de três commits nomeados em **Stage**, **Now** e **Next**;
   - um **Stage** que não nomeia nenhum `step <id>`;
   - quando **Stage** nomeia `step <n> (<x>)`, um subpasso antes de `(<x>)` nomeado em **Now**, **Next** ou **Read before acting**;
   - um arquivo acima de 6.000 bytes (era 8.000).

   Cada achado diz para onde o fato vai em vez disso. Isso faz a verificação carregar a regra no momento da escrita, qualquer que seja o texto que a sessão contém. O orquestrador escreve **Stage**, **Now** e **Next** de novo inteiros a cada escrita em vez de inserir uma frase (item 6 da skill).
2. *Depois de uma compactação, um hook imprime as regras e o estado atuais.* [`.claude/hooks/session_refresh.py`](../../../../.claude/hooks/session_refresh.py), registrado em `SessionStart` com matcher `compact`, imprime duas partes numa sessão do orquestrador, cada uma abaixo do limite de 10.000 caracteres. A primeira é o "How you work" da skill como o arquivo o contém agora, com os commits desde a invocação da sessão que mudaram o método sobre o qual ela age. A segunda são os arquivos de progresso e as notas do orquestrador. Ele diz que onde a cópia reanexada diferir, este texto vale. Qualquer outra sessão não recebe nada.
3. *Entre compactações, o relatório do consultor nomeia o que mudou.* O meu relatório lista cada mudança em texto que o orquestrador contém inalterado (a sua skill e as suas notas, o fluxo, os briefs das etapas), e o item 4 da skill diz ao orquestrador para Read a parte mudada antes do seu próximo passo.
4. *A mesma deriva em outros lugares, conferida onde dados a mostram:*
   - `conformance/README.md` (`RECORD`): todo arquivo do diretório é nomeado por uma linha; uma linha nomeia `at <commit>`, o commit em que o seu comando rodou; uma saída escrita de novo depois da sua linha reprova. Em 297d704 isso dá 47 achados. Vinte e uma saídas não têm linha, incluindo todo o `g5/` menos um arquivo, `g5-trial/`, os arquivos de cobertura, `control-all.txt`, `costs.jsonl` e `sample.jsonl`. `handoff.txt` e os cinco `hazards-*.md` foram escritos depois das suas linhas, e o cabeçalho afirma um commit gravado para todos. Este é o registro que o passo 5 (i) cita (`conformance.md` §1 "Record", E71), então ele vai agora, enquanto os comandos são conhecidos.
   - o índice da minha memória (`MEMORY`, acima de 10.000 bytes). Tinha crescido de 10.051 para 17.404 bytes numa semana, com 42 de 69 linhas acima de 200 caracteres e uma classe repetida quatro vezes numa linha. Os seus precedentes foram movidos literalmente para `precedents-method.md` e `precedents-design.md`, e o índice aponta para o arquivo de cada classe.

**O que achei que se sustenta, e por que fica como está.**
- *Os cartões* acrescentam uma seção por execução. Toda transcrição de worker que li abre só a sua própria seção por intervalo de linhas (`sed -n`, `Read` com `offset`), então as seções antigas são o registro do que cada execução recebeu, e a análise de escapes as cita.
- *Os parágrafos de passo do plano* são o procedimento que obriga. Os seus parênteses do que aconteceu são as razões dele, e os subpassos terminados são um registro (M38).
- *Os arquivos de perguntas* só guardam perguntas abertas, e `COUNTER` os confere.
- *`notes.md`* tem uma linha por prática, nenhuma substituída.
- *O relatório do ledger* é gerado, então não pode ficar desatualizado. O seu crescimento é uma linha por passo.
- *As memórias de `cm6-researcher` e `rust-researcher`* guardam fatos datados num espelho fixado e ficam abaixo do limite.

**Perdido.**
- *Reescrever o arquivo e repetir a regra.* Essa foi a decisão de 2026-11-13 e M34. Duas vezes o texto estava certo e não chegou a quem escreve.
- *Um hook `PreCompact` que instrua o resumo.* Ele molda uma paráfrase. O hook `SessionStart` entrega o próprio texto.
- *Remover `disable-model-invocation` para que o orquestrador reinvoque `/ferrum-run` depois de uma compactação.* Depende de o modelo agir certo logo depois de uma compactação, o exato passo que falhou, e renderiza de novo cerca de 40.000 caracteres a cada vez.
- *Um hook `FileChanged` na skill para mudanças entre compactações.* A sua saída não chega ao modelo (`hooks.md`, stdout simples chega a ele em quatro eventos, não neste).
- *Uma verificação de idade de linha por `git blame`.* Precisa de um fato por linha e não pega nada que a contagem de commits e a verificação de subpasso não pegam.
- *Uma verificação nas linhas de memória de todo agente.* Os índices dos pesquisadores são fatos datados por design, e o limite de tamanho pega o crescimento ali também.

**Confiança.** Alta na causa: a transcrição a mostra a cada compactação. Alta em que as verificações disparam na deriva vista: toda versão do arquivo reprova, e a reescrita passa. Média nos falsos positivos da verificação de palavras em **Next**: uma condição escrita como "after X is decided" reprova, e deve ser escrita "after X". E95 conta qualquer achado que o orquestrador julgue falso.

**Reabre.**
- Um achado das verificações de progresso que o orquestrador levante como falso.
- Uma compactação do orquestrador cuja transcrição não tenha as duas partes do hook.
- O arquivo acima de 4.000 bytes num commit, ou um escape `living-file-drift` em qualquer dos três arquivos (E95).

## 2026-12-04 · A partir de Q182 e Q183: um passo acima do seu valor, e uma mudança no replayer depois da sua leitura

*Decidido pelo consultor (a partir de Q182 e Q183 do `ferrum-state`; a parte do crate, com o raciocínio: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q182 e Q183"). Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets"; [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) G2. Ledger: E98, E99.*

**Decisão.**
1. *Um passo cujos cartões somam mais de 1,5 vez o seu valor vem a mim antes do seu primeiro cartão.* A regra já cobria um cartão acima do valor do plano: o cartão toma a sua estimativa. Não dizia nada de um passo inteiro acima do seu valor. Tal passo de outro modo rodaria cortado e dispararia o stop-loss execução após execução. 1,5 é a razão do stop-loss, então a pergunta surge no ponto em que uma parada a teria levantado de qualquer modo, só que antes, antes de qualquer token ser gasto.
2. *Uma mudança listada no replayer feita depois da sua leitura é lida antes do veredicto.* A leitura é delimitada por dados: o delta de `left_out` entre um replay antes da mudança e um depois dela lista toda comparação que a mudança deixa de fazer. A execução de controle exaustiva só altera o que ainda é comparado, então não consegue mostrar o que uma mudança deixou de comparar.

**Perdido.** Subir os valores do plano por uma margem em vez disso (não corrige um valor adivinhado antes de a entrada existir). Uma leitura de toda mudança no replayer inteira sem o delta (lê o código certo, mas não consegue listar as exclusões que uma mudança faz em dados que nunca vê).

**Confiança.** Alta. **Reabre.** Um passo que volte pela regra 1 embora o valor do seu plano tenha sido calculado a partir de entrada listada (então os valores, não o momento, estão errados).

## 2026-12-05 · M47 e M48: uma execução de (g) parada na sua linha, e um achado que uma verificação agora fecha

*Decidido pelo consultor (M47 e M48, levantadas pelo orquestrador em 2026-12-04, na revisão depois do piloto P1 do passo 5 (g) do `ferrum-state`). Texto que obriga: `docs/parity/ferrum-state/plan.md` "Conformance" passo 5, "The runs of (g)" ("After the pilot"), (h) e (i); `cards/verifier.md` "Step 5 (g)" (veredictos por tipo); `tools/conf_check.py` `ROUND_VERDICTS`. Ledger: E100, E101, E103.*

**M47. O que medi.** Li as transcrições de C2, C3, C4 e P1 (`ledger.py usage --breakdown`, `--timeline`).
- *Os 45.452 tokens de C2 na requisição 6 são a parte fixa, não um diff de toda unidade.* São a base (9.932), o cartão (4.341), `lib.rs` com as linhas (9.951), as linhas vigentes (16.018) e a própria requisição 6 (5.210). A requisição 6 foi `git diff --stat` de `src/` mais o diff só de `change.rs` e `selection.rs`.
- *O que fez C2 custar 7.500 por linha.* As suas 13 linhas de sentinela são os limites de D17, e C2 reconstruiu a evidência de cada uma por uma execução de crate de sonda no limite (requisições 31 a 39). Também gastou cerca de 10.000 lendo `tools/conf_check.py` para aprender o que `moved`, `again` e os veredictos de um tipo significam (requisições 13 a 15 e 40 a 44).
- *C3 leu o mesmo código de ferramenta* (requisições 20 a 27, 46 e 59).
- *Os 50.000 fixos se sustentam.* Com eles, a parte por linha de C3 chegou a 1,26 dos números e a de C4 a 1,27.

**M47. Decisão.**
1. *As seis linhas de C2 vão para uma execução nova `C2r`* do mesmo tipo e módulo, partindo das saídas dos quatro mutantes que C2 deixou. A sua estimativa é cerca de 76.000. Uma execução parada de (g) sempre termina assim ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Stop-loss" já o diz; o plano agora o aplica).
2. *Uma execução C é estimada em 50.000 mais 1,27 vez os valores por linha.* Então C1 é cerca de 163.000 e fica inteira. P2 a P4 mantêm os seus valores. T1 e T4 mantêm os seus a menos que T2 termine fora de 0,85 a 1,15, e T3 terminou em 0,98.
3. *O acréscimo "leia o diff um arquivo por vez" é tirado das atribuições posteriores.* Respondia a uma causa que a transcrição não mostra.
4. *O código de ferramenta que as execuções liam agora está no cartão.* O cartão lista os veredictos de cada tipo, com os de M48.

**M48. O que achei além da pergunta.** `round` classifica como `closed`, e não lista, toda linha de achado que a execução de (f) fecha: 56 linhas na execução de 2026-12-05 (C1 21, C2 11, C3 13, C4 11). Nada as reescreve, então elas mantêm `FINDING`. `items` conta toda linha `FINDING` como aberta. Em (i), então, todo item ligado a uma delas derivaria `NONCONFORMANT`. As quatro linhas de C3 são a parte visível disso.

**M48. Decisão.**
1. *Um veredicto novo, `CLOSED`,* para `mutant`, `branch` e `line`: um achado que uma verificação da rodada agora fecha, com a verificação nomeada na sua evidência. `items` e `round` já tratam qualquer veredicto fora do conjunto de achados como fechado. Isso é testado: `round-check C3` passa com o conjunto alargado.
2. *`conf_check round --close`* (o orquestrador o escreve, e o testa antes de confiar nele) reescreve no lugar cada linha que `round` classifica `closed`:
   - veredicto `CLOSED`;
   - evidência nomeando o resultado da execução (o log do mutante pego, o arquivo de cobertura);
   - `round` `f`;
   - o id atual e `at`.

   Ele roda quando toda execução de (g) tiver sido integrada, porque reescreve os arquivos que as execuções escrevem. Dados decidem estas linhas, então (h) não as sorteia (M30).
3. *Uma execução escreve `CLOSED` numa linha que julga assim.* Para um mutante que nenhuma execução gera mais (o `src/rangeset.rs:1642` de C3), `repro` guarda a emulação do mutante antigo. `round` (o orquestrador acrescenta a verificação) reprova uma linha de mutante `CLOSED` que nomeia um mutante que a execução não pegou, e uma linha de mutante cujo id nenhuma execução gera e cujo `repro` está vazio. A linha 335 de C3 vira `CLOSED` com a sua emulação. As linhas 314, 315 e 339 são fechadas por dados, e `--close` as escreve.

**O meu próprio escape, e a guarda que ele pede.** Para contar as linhas fechadas rodei `conf_check round` enquanto T2, P3 e R estavam rodando. Ele reescreve o arquivo de linhas de toda execução, então os de T2, P3, T3, C2, C3, C4 e P1 mudaram debaixo deles:
- *O que mudou.* T2 recebeu 33 linhas em vez de 30, e o site `src/facet.rs:1228` de P3 recebeu um veredicto vigente diferente.
- *O que restaurei.* Cada um desses arquivos, a partir da cópia que cada worker imprimiu na sua transcrição, comparada depois da restauração. As 88 linhas de R estavam inalteradas, comparadas com a sua transcrição.
- *O que não consegui restaurar.* C1, P2, P4, T1 e T4 não têm cópia anterior. Agora são a saída de `round` em be935e2, e T4 foi de 36 para 30 linhas.

Então `round` só escreve um arquivo de linhas para as execuções nomeadas em `--write <run>[,<run>]`, e de outro modo só imprime (o orquestrador acrescenta isso antes do próximo cartão). Um listador cuja saída é a entrada de workers em execução não deve sobrescrevê-la por padrão.

**Perdido.**
- *Para M47:* acrescentar as linhas de C2 a C1 ou P2. Economiza uma parte fixa, mas mistura tipos, põe um segundo escritor em `-change`, e leva P2 acima de 185.000. Escalar todo valor pelo 1,52 de C2 daria as sondas de D17 de uma execução a todas as execuções.
- *Para M48:* escrever `FINDING` com evidência fechada. `items` lê o veredicto, não a prosa. Reler as 56 linhas em (g) seria uma leitura do que dados já decidem. E `items` poderia consultar a própria execução de mutação, mas isso é uma segunda fonte do mesmo fato, que os arquivos contradiriam.

**Confiança.** Alta na causa do estouro de C2, pela transcrição. Média em 1,27, ajustado em duas execuções que concordam. Alta em M48. **Reabre.** C1 ou C2r fora de 0,85 a 1,15 (E100). Um item que (i) derive `NONCONFORMANT` por uma linha que a execução de (f) fechou (E101). O arquivo de linhas de um worker em execução mudado por um listador (E103).

## 2026-12-05 · M49: uma execução de (g) escreve cada linha à medida que a julga, por uma ferramenta

*Decidido pelo consultor (M49, levantada pelo orquestrador em 2026-12-05, com a execução de C2r acrescentada). Texto que obriga: `docs/parity/ferrum-state/plan.md` "Conformance" passo 5 (g), "The runs of (g)". O orquestrador escreve `conf_check line`, a sua linha em [`tools/README.md`](../../tools/README-ptbr.md), e a frase do cartão quando a ferramenta estiver testada. Ledger: E105.*

**O que achei.** O cartão já o pede: "Judge one row or one function's rows at a time, append or replace its line" (`cards/verifier.md` "Step 5 (g)", "Budget"). Das quatro execuções cuja escrita conheço, nenhuma escreveu cada linha à medida que a julgava:
- C3 escreveu as suas 43 linhas na requisição 65 de 68.
- P3, cortada pelo limite de uso, não tinha escrito nenhuma, e julgou as suas linhas de novo depois do reset.
- C2 tinha escrito 14 de 20 na sua linha de parada.
- C2r não escreveu nenhuma antes do limite de uso e retomou a partir das saídas das suas sondas.

Escrever uma linha à mão é caro: uma substituição no `ref` num arquivo JSONL compartilhado, chaves e veredictos que só `round-check` valida, no fim. Então um worker o guarda para um script no fim. A frase do cartão é texto que uma sessão em execução pesa contra esse custo, e perde. O que custa: toda linha de decisão julgada e não escrita é julgada de novo pela execução nova, sempre que uma execução é parada ou cortada, o que aconteceu com três execuções de (g) até agora (C2, P3, C2r).

**Decisão.**
1. *Uma ferramenta faz da escrita uma chamada conferida.* `conf_check <crate> line <run>` lê linhas pelo stdin e confere cada uma como `round-check` confere uma linha: as suas chaves, um veredicto do seu tipo, `round` a execução, `at`, uma linha de decisão da execução. Ela escreve a linha no `ref` da sua linha de decisão, ou a acrescenta ao arquivo da sua unidade, sob um lock no arquivo. Imprime quantas das linhas de decisão da execução têm a sua linha. Uma linha que falha é recusada na escrita, onde o seu autor ainda tem a razão, não no fim.
2. *Ela é testada antes de um cartão nomeá-la.* Dois processos escrevendo linhas intercaladas em cópias dos arquivos devem dar os arquivos escritos um depois do outro. As linhas de C3, escritas pela ferramenta em cópias dos arquivos como estavam antes do merge de C3 (7765fd0), devem dar os arquivos depois dele.
3. *Toda execução iniciada depois disso escreve só por ela.* Isso significa qualquer execução nova das linhas de uma execução parada, e o verifier de (g′). T1, que começou antes desta decisão, mantém o seu cartão.
4. *Um escritor por arquivo deixa de valer entre execuções que o escrevem todas só pela ferramenta.* Uma substituição é uma por uma e um acréscimo vai no fim, então sob o lock nenhum dos dois move o `ref` de outra execução. Execuções posteriores podem então começar ao lado de uma execução que escreve um dos seus arquivos, em vez de esperar por ela.

**Por que uma ferramenta e não uma frase mais afiada.** Uma regra que deve obrigar uma sessão em execução é uma verificação na escrita, não mais texto (M46). A ferramenta também torna barato o jeito certo, e o orquestrador consegue ver o progresso de uma execução nos arquivos enquanto ela roda.

**Perdido.**
- *Um hook que recuse escritas diretas em `raw/conformance-*.jsonl`.* Teria de reconhecer toda forma de shell de uma escrita. A ferramenta sozinha tira a razão de juntar em lote. Se uma execução ainda juntar em lote por ela, o hook é o próximo passo (E105).
- *Uma escrita parcial em frações fixas do orçamento.* Ainda perde até uma fração das linhas de decisão, e deixa a validação para o fim.
- *Escrever num arquivo de rascunho por execução mesclado no fim.* Isso também é seguro contra um corte, mas acrescenta um passo de mesclagem, e as linhas não chegam aos arquivos que as verificações leem até ele rodar.

**Confiança.** Alta na causa: a frase do cartão estava lá, e as execuções fizeram outra coisa. Média em que a ferramenta sozinha mude o comportamento, o que E105 mede. **Reabre.** Uma execução que escreva pela ferramenta mas ainda num lote no seu fim, ou um erro de lock ou de `ref` no teste da ferramenta.

## 2026-12-05 · M50: quanto (g′) custa, e o que fecha as linhas abertas de (g)

*Decidido pelo consultor (M50, levantada pelo orquestrador em 2026-12-05). Texto que obriga: `docs/parity/ferrum-state/plan.md` "Conformance" passo 5 (g′), itens 1 a 4 e "Its figure", e (i); [`docs/workflow/implementation.md`](../workflow/implementation-ptbr.md) §2 item 5. A parte do crate (o relógio antes da época, a janela da facet): [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "A partir de M50". Ledger: E106, E107.*

**A pergunta.** O plano dava a (g′) cerca de 350.000 em quatro execuções. O orquestrador o recontou a partir das 72 linhas abertas depois de (g) em cerca de 555.000 em cinco execuções, acima das 1,5 vez que mandam os cartões primeiro para mim.

**O que achei.** Li a evidência de toda linha aberta, não um resumo dela.
- *O valor era um palpite.* Escrevi 350.000 antes de (g) ter produzido os seus achados. O meu próprio precedente diz que tal valor está errado, não o escopo, uma vez que a entrada esteja listada (Q182 e Q183).
- *A recontagem precificou o verifier baixo.* Manteve 120.000 para um verifier, embora as execuções de (g) custassem 3.000 a 7.500 tokens por linha julgada. (g′) muda cerca de 30 testes, 13 sites de panic e os pares de alcance de 3 funções, a corrida e o replayer.
- *Das 29 linhas `WEAKER`, 18 não precisam de afirmação nova.* A evidência delas diz o que o teste deixa de fora, e nomeia as fixtures comparadas ou o outro teste que o afirma inteiro. O teste está certo; a sua linha `// covers:` nomeia um comportamento que ele afirma num caso só.
- *Isso veio dos cartões.* Vários cartões de (d) prescreviam `// covers:` com o comportamento inteiro ao lado da decisão de um caso único, por exemplo `state.ChangeSet.compose.B3, D1` para os casos de D1 de Q173. A definição do test-writer já pede uma verificação que "asserts its whole observable result". O cartão a sobrepôs.
- *As outras 11 linhas `WEAKER` caem nas mesmas entradas que linhas de mutante abertas.* Então uma afirmação fecha as duas: os três mutantes de `check_stored` com `:364` a `:366`, os dois drops iterativos com `:363`, o mutante de `totals` com `:288`.
- *25 linhas são decididas por dados.* Os achados de mutante, ramo e linha se fecham quando uma verificação nova pega o mutante ou cobre a linha. Uma execução de mutação e de cobertura decide isso, como M48 já faz para (f).

**Decisão.**
1. *A recontagem fica, corrigida para cima para cerca de 800.000.* São duas execuções de test-writer de cerca de 140.000 por grupo de unidades, o implementer em cerca de 170.000 inteiro, e execuções de verifier precificadas por `round`, esperadas em cerca de 350.000 em três. Toda parte é trabalho de que alguma linha aberta precisa.
2. *Um teste `WEAKER` cuja parte deixada de fora outra verificação afirma inteira é fechado estreitando a sua linha `// covers:`,* sem afirmação nova. O cartão lista os ids a tirar de cada teste, a partir da evidência da sua linha.
3. *A regra que os fez é escrita de onde os cartões são escritos.* `implementation.md` §2 item 5 agora diz que um id de comportamento vai numa linha `// covers:` só onde o teste afirma esse comportamento inteiro. Um teste de um caso nomeia a decisão desse caso. Um cartão segue a mesma regra.
4. *O portão 3 decide o que dados decidem.* Ele muta toda função que uma linha de mutante aberta nomeia, não só as mudadas, e a de `checked_text_length` com os testes ignorados rodados. Depois `round` e `--close` escrevem `CLOSED` no que a execução pega ou cobre.
5. *O verifier é o corte de `round` por tipo do que resta (T, C, P)*, como (g) foi, cada execução na estimativa de `round`, escrevendo por `conf_check line`. Um verifier único de 120.000 não consegue contê-lo.

**Por que o método, e não um escopo menor.** Toda linha aberta é uma verificação que falta, um texto mais largo ou mais estreito que o seu panic, ou um defeito. (i) deriva `NONCONFORMANT` para um item com qualquer um deles, e o mantenedor quer que o que se acha errado seja corrigido, não carregado. Evidência mais fina nunca é a economia. As economias aqui são reais:
- 18 testes estreitados em vez de estendidos;
- 11 afirmações que fecham cada uma duas linhas;
- 25 linhas que uma ferramenta fecha em vez de um agente.

**Perdido.**
- *Acrescentar afirmações a todos os 29 testes `WEAKER`.* Duplicaria o que fixtures já comparam contra o cm6, e custaria uma leitura de cada arquivo de teste inteiro.
- *Manter um verifier e subir o seu orçamento.* Misturaria três tipos de leitura num contexto, o padrão que M25 e Q182 dividiram.
- *Deixar os achados baixos para a lista residual do veredicto.* Essa é a dívida que a intenção do mantenedor exclui. Também faria `items` derivar cerca de 70 itens `NONCONFORMANT`.

**Confiança.** Alta em que o escopo está certo e o valor era o erro. Média em 800.000: o valor do test-writer é a dedução do orquestrador a partir da razão de M43, e o do verifier vem das taxas de (g) numa mistura de linhas que (g) não tinha. **Reabre.** Uma execução de test-writer fora de 0,85 a 1,15 de 140.000. Menos de 20 dos 25 achados de mutante, ramo e linha fechados por `--close` (E106). Um novo `WEAKER` vindo de uma linha `// covers:` (E107).

**Resolvido junto.**
- *E98, refutada em parte.* P1 chegou a 1,00. Mas T1 foi 1,28, C3 1,19, C4 1,18 e C2 parou na sua linha. (g) somou cerca de 2,42 milhões, contra os 1,8 a 2,4 esperados.
- *E100, em parte.* C1 chegou a 0,96; C2r a 1,41, abaixo da sua linha de parada.
- *E102, a cláusula da recontagem refutada.* As suas outras cláusulas esperam por (i).

## 2026-12-05 · M51: uma execução parada na sua linha com o trabalho do seu cartão escrito

*Decidido pelo consultor (M51, levantada pelo orquestrador em 2026-12-05). Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Stop-loss"; [`.claude/skills/ferrum-run/notes.md`](../../claude/skills/ferrum-run/notes-ptbr.md), as duas entradas de 2026-12-05; `docs/parity/ferrum-state/plan.md` "Conformance" passo 5 (g′), "Its figure"; `tools/impl_check.py` e `tools/conf_check.py`, onde leem uma linha `// covers:`. Ledger: E106 (resultado), E108, E109.*

**A pergunta.** A execução W9b do passo 5 (g′) chegou à sua linha de parada com 224.340 tokens, contra 140.000 precificados (1,60). Tinha escrito os itens 1 a 5 do seu cartão, todos compilando, e não commitado nada. Três coisas ficaram: rastrear a única entrada deixada de fora que a sua mudança no replayer acrescentou (`rangeset:F5020`, um segundo `maxPoint` `char` de 16), a entrada para `implementation.md` "Changes to checks after their code", e o commit. Os caminhos de commit do cartão deixavam de fora `fixtures/no-counterpart.jsonl`, de que a mudança precisa. O orquestrador escreveu essa entrada pelas suas notas.

**O que achei.**
- *A saída se sustenta.* Li o diff contra os cinco itens do cartão:
  - item 1: o escopo da regra 11 para um chunk de um set construído por map, e três testes de literais contra `gprime.out`;
  - item 2: o teste do `Err` de Q185;
  - itens 3 e 4: as afirmações e verificações que o cartão nomeia, linha por linha;
  - item 5: as cinco linhas `// covers:` estreitadas aos ids que o cartão mantém.
  Na árvore com o commit de I4, as execuções do orquestrador passam `written_state` 52/52, `written_rangeset` 21/21 e `replay` 94/94, e `conf_check tests`.
- *A entrada de F5020 é o que a regra 11 dá.* Fiz o replay do caso com `FERRUM_REPLAY_TRACE=rangeset:F5020`. Os dois `char` novos estão na camada 0 do set mapeado: o `maxPoint` da sua camada (já `char` antes da mudança) e o seu único chunk. Sob Q186 o primeiro escopo de um chunk mapeado é o chunk com as camadas abaixo dele. Com um chunk na camada, esse é o próprio escopo da camada. Nele, o ponto de 16 bytes (`[21, 35]`, 14 unidades) não é o mais longo na unidade do cm6 entre os pontos de no máximo 16 bytes: `[30, 45]` das camadas 1 e 5 tem 15 bytes e 15 unidades. Então a condição de resposta única falha para o chunk como já falhava para a camada. A classe da entrada (rangeset, `char`, `set.dump`, `maxPoint`) está no arquivo aprovado.
- *`impl_check tree` falhou depois do commit de W9a, em três comentários.* A sua verificação de `// covers:` lia os ids `` ` ``, `line` e `(M50).` de três comentários de W9b que dizem "no `// covers:` line (M50)". As três ferramentas que leem o marcador o casavam em qualquer lugar de uma linha. Todo marcador real no crate abre a sua linha de comentário.
- *Para onde foram os tokens.* Pela timeline da transcrição, o contexto da execução estava em 107.000 na requisição 20, antes da sua primeira edição. Os 140.000 não tinham espaço para isso. Veio de:
  - a seção compartilhada do cartão;
  - as linhas abertas;
  - a regra 11 do replayer e os seus chamadores;
  - o caso de S57.
  Os replays antes e depois em três diretórios acrescentaram mais, com um worktree do replayer antigo construído para o "antes". W9a terminou em 1,41 e I4 em 1,33. O valor que M50 tirou da razão de M43 era baixo para toda execução produtora de (g′), não só para W9b.

**Decisão.**
1. *A saída de W9b é commitada como está, sem execução nova.* O orquestrador escreve a sua entrada para "Changes to checks after their code" a partir do relatório de W9b e do rastreamento acima. Commita essa entrada com os arquivos de W9b, `gprime.ts` e `gprime.out`, e a entrada de F5020 num commit, por caminhos explícitos. Os portões do item 3 rodam os mutantes que os seus itens nomeiam. O verifier do item 4 lê de novo as suas verificações e o delta do que é deixado de fora, como o G2 pede.
2. *Uma execução parada cujas verificações passam e cujos itens estão todos escritos é commitada pelo orquestrador.* Isso vale quando uma leitura por outro contexto no mesmo passo lê toda verificação que a execução mudou antes que qualquer código ou veredicto se apoie nelas. A pergunta de método então trata só do valor. A leitura do consultor antes do commit fica para qualquer outro caso: um item não escrito, uma verificação que falha, ou saída sobre a qual se constrói código a seguir. A regra está em `README.md` §5 "Stop-loss".
3. *Uma mudança no replayer que mova o `left_out` commitado* vem com o rastreamento de cada entrada que acrescenta, e o orquestrador escreve as entradas no commit da mudança quando a classe delas está guardada. Um cartão que pede contagens antes e depois de uma mudança de verificações vem com os relatórios do "antes", que o orquestrador roda. As duas regras estão nas notas do orquestrador.
4. *Um marcador `// covers:` abre a sua linha de comentário.* `impl_check` e `conf_check` agora só o leem ali, para que um comentário que menciona o marcador não nomeie nada. Testado: `tree` passa 84 de 84 nas edições de W9b, onde falhava em 84 de 87, e um id no início de uma linha ainda é lido e conferido.

**Por quê.** A linha de parada está ali para que nenhuma execução continue além do seu orçamento. Não está ali para jogar fora trabalho sólido nem para lê-lo duas vezes. O trabalho de W9b é lido de novo por um verifier independente antes de (i) se apoiar nele. A minha leitura antes do commit só vale o seu custo onde nada depois dela pegaria um defeito antes de se construir código sobre ele. O custo da redundância é real: esta pergunta custou uma execução do consultor pelo que era um commit e um rastreamento.

**Perdido.**
- *Uma execução nova de test-writer para o restante.* Leria o cartão e o replayer de novo, cerca de 100.000 tokens de contexto, por uma entrada de texto e um rastreamento.
- *Reescrever os três comentários em vez de ancorar o marcador.* Isso remove o caso mas não a armadilha. O estreitamento de M50 escreve tais comentários por design.
- *Deixar o test-writer escrever `no-counterpart.jsonl`.* O arquivo aprovado do que é deixado de fora fica fora das mãos de quem muda a comparação.

**Confiança.** Alta em que a saída se sustenta e que a entrada de F5020 decorre da regra 11. Média em que pular a minha leitura antes de tal commit não perca nada, o que E108 mede. **Reabre.** Um defeito que o item 4 ache nas verificações de W9b ou de W9a que as verificações do cartão não podiam mostrar e que mude um veredicto.

**Resolvido junto.** E106, a sua primeira cláusula refutada: W9a 1,41, W9b pelo menos 1,60 (parada), I4 1,33, contra 0,85 a 1,15. As suas cláusulas sobre `--close` e os verifiers esperam pelo item 4.

## 2026-12-08 · M52: um comportamento deixado sem nome só é visto nos portões, e `handoff` falha em testes que o plano pede para ignorar

*Decidido pelo consultor (M52, levantada pelo orquestrador em 2026-12-08; aprendizado W70). Texto que obriga: `tools/impl_check.py` (`tree`, `handoff`) e a sua linha em [`tools/README.md`](../../tools/README-ptbr.md); [`.claude/agents/test-writer.md`](../../claude/agents/test-writer-ptbr.md) e [`implementer.md`](../../claude/agents/implementer-ptbr.md), a verificação depois do hand-off; [`docs/workflow/implementation.md`](../workflow/implementation-ptbr.md) §2 item 5. A parte do crate: [`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "Q188". Ledger: E110, E111.*

**A pergunta.** Duas falhas de `handoff` no passo 5 (g′) item 3 do `ferrum-state`:
- *Um id tirado visto tarde.* Quatro comportamentos ficaram sem verificação por ids de `// covers:` que W9a e W9b tiraram (Q188). As execuções conferiram `cargo test` e `conf_check tests`, e o orquestrador rodou `impl_check tree` a cada merge (M45). Nenhum deles conta os comportamentos que nenhuma verificação nomeia, então a retirada só apareceu nos portões, depois que as duas execuções tinham terminado.
- *Testes ignorados.* `handoff` falhou nos três testes `#[ignore]` que o plano pede. Cada um precisa de cerca de 7 GB e é nomeado por isso. A sua regra contava um teste ignorado como falha, de antes de qualquer plano pedir um.

**O que achei.**
- *A contagem não precisa de replay depois do hand-off.* `handoff` mantém `fixtures/no-counterpart.jsonl` igual ao que o replay deixa de fora. Uma fixture que o arquivo não lista é comparada inteira, já que o hand-off não permite nenhuma divergência e nada pendente. Então os resultados do replay podem ser lidos do arquivo commitado. Fiz `tree` contar desse jeito e testei em árvores reais:
  - em d2e80a1, antes de W9a, ele não acha nenhum comportamento sem nome, com as contagens do `handoff` de (f) (968 comportamentos, 734 inteiros, 152 em parte, 66 `// covers:`);
  - em dbbf1b0, o commit de W9a, acha os três comportamentos que W9a deixou sem nome;
  - em bc13751 acha os quatro do portão, com as contagens do portão.
  Leva 6 s.
- *O test-writer e o implementer já rodam `tree`* depois do hand-off, pelas suas definições. Com a contagem em `tree`, a execução que tira um id vê o que deixa sem nome antes de commitar, e o orquestrador o vê de novo no merge.
- *Os testes ignorados podem rodar no portão.* `cargo test --workspace --release --tests -- --ignored --test-threads=1` roda os três, um de cada vez, a cerca de 6,4 GiB cada. Aqui levou 209 s com o build de release, enquanto um `cargo mutants` rodava; a máquina tem 15 GB. O libtest imprime a razão de um ignore depois de `ignored, `.

**Decisão.**
1. *`tree` conta os comportamentos que nenhuma verificação nomeia* como `handoff` faz, a partir do arquivo commitado do que é deixado de fora, e lista os aceitos só por contagem. As definições dos agentes o dizem.
2. *`handoff` roda os testes ignorados.* Um teste ignorado deve dar a sua razão (`#[ignore = "…"]`): um sem razão reprova. Todo teste ignorado então roda num build de release, um de cada vez. Um que não passe reprova o portão.
3. *A regra que fez a retirada é corrigida na sua origem:* `implementation.md` §2 item 5 (Q188).

**Por quê.**
- *A falha era do cartão, e a ferramenta é o que a mostra.* O orquestrador escreveu o cartão a partir de evidência que estava errada num lugar, sobre os três leitores, e que nomeava uma verificação fora da suíte em outro, sobre B10. Um worker não consegue ver isso pelo cartão. Uma contagem que dados decidem consegue, no passo que tira o id.
- *Por que o portão roda os testes ignorados.* Um teste ignorado que nenhum portão roda é uma verificação que não roda: uma mudança posterior em `checked_text_length` passaria por todo portão. A razão de ignorá-los é memória e tempo na suíte de debug, não que não possam rodar. O portão é o lugar para pagar isso uma vez. A mutação do item 3 já os roda, mas só nas funções que muta.

**Perdido.**
- *Rodar `handoff` a cada execução de test-writer.* Leva 343 s e constrói e faz replay de tudo, para computar o que o arquivo commitado já dá.
- *Aceitar testes ignorados por padrão de nome.* Um nome não é evidência de que o teste passa.
- *Manter os testes não ignorados.* Três testes de 6,4 GiB na suíte de debug paralela precisariam de cerca de 20 GB, em todo `cargo test` de todo worker.

**Confiança.** Alta na contagem de `tree`: reproduziu a do portão em três commits. Alta na execução ignorada aqui. Média em como ela se leva a uma máquina menor: 6,4 GiB no portão é um requisito real, e uma execução de portão onde a memória não está lá falha abertamente em vez de em silêncio. **Reabre.** Uma contagem de `tree` que discorde do próximo `handoff` (E110). Uma máquina que rode os portões e não consiga conter 7 GB.

## 2026-12-08 · M53: um achado de mutante fechado se apoia numa execução das últimas verificações da rodada

*Decidido pelo consultor (M53, levantada pelo orquestrador em 2026-12-08, no passo 5 (g′) item 3 do `ferrum-state`). Texto que obriga: `tools/conf_check.py` (`mutants --closed-mutants`, as verificações de `round` em linhas `CLOSED`) e a sua linha em [`tools/README.md`](../../tools/README-ptbr.md); `docs/parity/ferrum-state/plan.md` passo 5 (g′) item 3. Ledger: E113.*

**A pergunta.** `round` sobre as saídas dos portões de (g′) falhou em três linhas de mutante `CLOSED`: `conformance-rangeset.jsonl:314` e `:315` (`RangeSet::compare`) e `conformance-text.jsonl:26` (`Text::replace_inner`). A execução de (f) tinha pegado os seus mutantes em e39d410. A execução de (g′) só muta as funções mudadas desde e39d410 e as que uma linha aberta nomeia, então não os gera. Nem M48 nem o plano diziam quais execuções `round` recebe depois de (f).

**O que achei.**
- *Os três não são o caso inteiro.* Classifiquei todas as 45 linhas de mutante `CLOSED` contra as três execuções de (g′) e `cargo mutants --list` em 1213865:
  - 18 são geradas e pegas pelas execuções de (g′);
  - uma, `conformance-rangeset.jsonl:335`, nomeia um mutante que não existe mais, e o seu `repro` guarda a emulação, como M48 queria;
  - 26 nomeiam mutantes que `cargo mutants` ainda gera e nenhuma execução de (g′) gerou.
  A verificação passava 23 dessas 26 só porque cada uma mantinha o `repro` do seu `FINDING` antigo, a reprodução do sobrevivente. Isso não é evidência de que algo agora pega o mutante. O substituto da verificação para "nenhuma execução consegue mais gerá-lo" era "nenhuma execução dada o gera". Isso só era exato enquanto a execução dada mutava todo o código da rodada, como a de (f) mutava.
- *As verificações que pegaram essas 26 mudaram desde (f).* W9a e W9b estreitaram linhas `// covers:` e mudaram o replayer (Q186, que deixa de comparar alguns valores na unidade do cm6). W9c e W9d moveram casos entre testes. Nenhuma pretendia enfraquecer uma verificação. Mas (i) lê uma linha `CLOSED` como um achado fechado, e uma mudança de teste que deixasse um destes mutantes viver de novo passaria por todo portão em silêncio.
- *Rodá-los de novo custa minutos, não tokens.* Os 26 são uma config de nomes exatos. No ritmo da passada, cerca de 9 s por mutante com `-j 2`, são a linha de base e cerca de 4 minutos.
- *Toda linha de ramo `CLOSED` é alcançada pela cobertura de (g′).* Há 14 linhas assim, e nenhuma linha `CLOSED` do tipo `line`. A cobertura é do crate inteiro a cada rodada, então esta verificação não custa nada. Até agora nada a conferia.

**Decisão.**
1. *Em que uma linha de mutante `CLOSED` se apoia.* Ela se apoia numa execução dada a `round` que gera e pega o seu mutante nas últimas verificações da rodada. Um `repro` só a substitui quando `cargo mutants --list` não dá mais esse mutante no lugar atual da linha. `round` agora confere exatamente isso, com a lista, o que leva 2 s. Também falha numa linha `CLOSED` de ramo ou de linha cuja linha inalterada a cobertura lista como perdida.
2. *Como uma execução de mutação posterior de uma rodada as cobre.* `conf_check mutants --closed-mutants` acrescenta à seleção o mutante de toda linha de mutante `CLOSED`, pelo seu nome exato. Falha numa linha `CLOSED` cujo mutante não existe mais e que não tem `repro`. Uma execução de mutação de uma rodada depois da sua primeira acrescenta a flag, então o próximo crate não encontra nada disto.
3. *Para esta rodada.* Os 26 rodam como a passada rodou, em `gprime/mutation-closed`. O orquestrador dá esse diretório a `round` como uma primeira passada, depois roda `--close gprime`. Um mutante dos 26 que a execução deixe vivo é reaberto por dados: a sua linha volta a `FINDING`, com a evidência nomeando o resultado, e a execução C do item 4 a lê (passo 5 (g′) item 3 do plano, "M53").

Escrevi as mudanças na ferramenta e as testei em 1213865:
- `round` nos três diretórios de (g′) falha exatamente nas 26 linhas, incluindo as três de M53, e passa `:335` pela sua emulação.
- As 14 linhas de ramo `CLOSED` passam na cobertura de (g′).
- `mutants - --changed e39d410 --open-mutants --closed-mutants` dá a seleção de (g′) mais 30 nomes: os 26, e quatro mutantes `delete field` que a execução de controle de (g′) já gerava.
- `.scratch/conformance/ferrum-state/gprime/mutants-closed.toml` guarda os 26. É a seleção menos todo nome nos resultados das três execuções de (g′).

**Por quê.** A verificação de M48 existe para que (i) nunca conte como fechado um achado que nenhuma verificação fecha. Um achado fechado é uma afirmação sobre as verificações no veredicto, não na execução que primeiro o fechou. Quando as verificações mudam entre as duas, só uma execução sobre as verificações posteriores mostra que a afirmação ainda vale. Aqui essa execução é a evidência mais barata que existe: alguns minutos de máquina e nenhum token. Relaxar a verificação a trocaria por uma crença de que as mudanças nos testes não enfraqueceram nada.

**Perdido.**
- *Dar a `round` também os diretórios de (f).* Os nomes de (f) carregam os números de linha de e39d410, enquanto `round` indexa todo resultado pela linha de hoje. Passadas misturadas comparariam nomes de dois commits, e os resultados ainda seriam os das verificações antes de (g′).
- *Deixar uma linha `CLOSED` numa função que nenhuma execução mutou se apoiar na evidência da sua rodada.* É a mesma afirmação sobre verificações mais antigas. É o caso silencioso para o qual esta verificação existe.
- *Escrever uma emulação no `repro` das três linhas.* Os seus mutantes ainda existem, e uma emulação substituiria uma execução que custa menos.
- *Mutar de novo as funções inteiras das linhas `CLOSED`, com as funções privadas que elas chamam.* Daria mais evidência sobre mutantes que nenhum achado nomeia. Esse é o escopo que o veredicto já declara como seu próprio limite ("mutation only on the named functions and those the round changed"), a um custo de horas.

**Confiança.** Alta em que a verificação e a seleção estão certas; estão testadas nas linhas reais. Alta em que os 26 são pegos de novo (E113). As suas funções (`Chunker::add`, `node_from`, `Text::decompose`, `Text::replace_inner`, `map_set`, `StateField::define`, `EditorState::apply_transaction`, `RangeSet::compare`) estão longe dos valores que Q186 deixou de comparar. **Reabre.** Um dos 26 deixado vivo. Isso significaria que uma mudança em verificações depois do seu código enfraqueceu uma verificação que nenhum portão leu, e os portões sobre tal mudança precisariam de uma mutação do que ela toca.

## 2026-12-08 · M54: o que a rodada lista depois da sua correção, a partir de qual base, e quanto custa

*Decidido pelo consultor (M54, levantada pelo orquestrador em 2026-12-08, no passo 5 (g′) item 4 do `ferrum-state`). Texto que obriga: `docs/parity/ferrum-state/plan.md` passo 5 (g′) item 4 e o seu valor; `tools/conf_check.py` (`round`: `why`, `change`, `--as`, `--join`, `panic:open`, os valores; a cópia de `panics --reach` `reach-<commit>.jsonl`; `--close` sob o lock de `line`) e a sua linha em [`tools/README.md`](../../tools/README-ptbr.md); [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) G2, cobertura. Ledger: E114, E115.*

**A pergunta.** O item 4 pede execuções de verifier "on what `round` then lists". A partir de dbc4530, a base de (g), `round` listava cerca de 1,6 milhão de leitura. A partir de 92507f8, o commit dos cartões de (g′), listava cerca de 1,3 milhão. O plano tinha dito cerca de 350.000. Nada dizia a partir de qual commit a rodada de (g′) conta, nem se um site de panic que (g′) não tocou é lido de novo.

**O que achei.**
- *92507f8 é exatamente a árvore que (g) leu.* Nenhum commit toca `crates/ferrum-state/` entre 1eef705 (W8) e 92507f8. `src/` em 92507f8 é o de e39d410, o `at` do `meta.json` de (g). As linhas de (g) foram escritas depois de 1eef705. Então o que quer que `round` liste a partir de 92507f8, um teste, um texto de `# Panics`, um portão ou uma função do replayer, é algo que (g′) mudou. Toda linha ainda aberta é listada qualquer que seja a base.
- *A partir de qualquer das bases, `round` listava todos os 44 sites.* Listava todo site de `panics --reach`, precificado a 5.800 cada, tivesse algo debaixo dele mudado ou não. Isso estava certo para (g): todo texto e portão era novo desde dbc4530, e o plano escolheu lê-los todos em vez de descobrir quais caminhos de chamada tinham mudado. Depois de uma correção, ele relê o que (g) já julgou. A partir de 92507f8, 23 dos 45 sites não têm nada mudado e nenhuma linha aberta. 56 linhas de portão estão como (g) as leu.
- *Em que o veredicto de um site se apoia pode ser dito por dados.* Ele se apoia na sua linha vigente, nos textos e links marcados `stated` para ele, nas suas linhas de portão, no corpo do seu dono, e nos pares que `panics --reach` lhe dá. Rodei `panics --reach` num worktree em 92507f8 para obter os pares da base. Contra 3b642bf, os pares só diferem em sites cuja linha está aberta: 14 `open` viraram `stated`, 6 viraram `discharged`, 3 `discharged` viraram `stated`, e `EditorState::from_json` saiu de `src/text.rs:504`. As mudanças de corpo de I4 (`EditorState::create`, `create_checked`, `from_json`, `first_inside_a_character`, `StateCells::find`, o relógio) alcançam `src/state.rs:519`, `:562` e as linhas de portão de `src/text.rs:467` e `src/state.rs:952`.
- *`round` tinha um buraco.* Ele só lista linhas de panic como a linha vigente de um site. `conformance-rangeset.jsonl:153` é o achado aberto sobre o texto de `RangeSet::map`, e M50 o nomeia entre os 13. O seu id é um site de chamada, não um site de panic, então nenhuma linha de (g) o carregava, e nenhuma do item 4 o teria carregado. Não era silencioso: `items` o lista, e (i) teria derivado o seu item `NONCONFORMANT`.
- *As linhas de teste contam algumas leituras duas vezes e precificam algumas que não precisam de nenhuma.* Cinco testes mudados também são linhas de achado da sua própria execução. Seis auxiliares são precificados como testes. Sete linhas WEAKER estão em testes que só mudaram em `// covers:` (o estreitamento de W9a) ou não mudaram. O seu novo veredicto decorre da evidência da linha antiga, que diz o que o teste deixa de fora, e das verificações que a rodada acrescentou. O próprio teste não precisa ser lido de novo.
- *Dois tipos de linhas são decididos por dados que o portão de cobertura não coletou.* `src/text.rs:112:8`, `:113` e `src/change.rs:916` só são alcançados pelos testes `#[ignore]`. `handoff` roda esses testes (M52), mas a cobertura do G2 não. Então eles voltam para um verifier a cada rodada. O `cargo-llvm-cov` 0.9.4 aqui tem `--no-report` e `report`, que mesclam duas execuções.
- *De onde vieram os meus 350.000.* Escrevi-os em M50 a partir das linhas abertas, antes de o item 1 e o item 2 existirem. Não contavam nem os 35 testes que W9a a W9d acrescentariam nem os 22 sites cujos textos I4 mudaria. O meu próprio precedente diz que um valor escrito antes de a sua entrada existir é um palpite. Escrevi um mesmo assim.

**Decisão.**
1. *Base 92507f8.* A rodada do item 4 conta a partir do commit dos cartões de (g′). A regra geral: um ciclo posterior de uma rodada conta a partir do commit em que os leitores do ciclo anterior leram.
2. *`round` lista só o que tem algo a ler desde a sua base.* Cada linha de site nomeia por que está listada (`why`). Uma linha de portão que continua como foi lida é contada, não listada. A evidência da nova linha carrega o relato que a linha antiga fazia dela. `panics --reach` agora escreve `reach-<commit of src/>.jsonl` ao lado de `reach.jsonl`, para que a próxima rodada tenha os seus pares de base. Sem esse arquivo, todo par conta como novo, como antes. Linhas de panic abertas que não são site são listadas (`panic:open`).
3. *Linhas de teste dizem o que mudou* (`change`). Um achado num teste que só mudou em `// covers:`, ou não mudou, é julgado pela sua evidência e pelas verificações novas da rodada, a 2.300. Um auxiliar, e um teste mudado que também é uma linha de achado, são contados uma vez. A parte por linha de uma execução T é 1,09, das quatro execuções T de (g) juntas. A leitura de R é precificada a 1,55 token por byte do diff do replayer desde a base, a partir do R de (g).
4. *Rodadas nomeadas, execuções juntadas.* `--as gprime` escreve as linhas em `round/gprime/`, deixando os arquivos de (g). As execuções são nomeadas `gprime/<run>`, que `line` e `round-check` aceitam. `--join` dá as linhas de uma execução a outra, com uma parte fixa. `--close` escreve sob o lock de `line`, então pode rodar enquanto verifiers escrevem.
5. *Seis execuções, cerca de 735.000:* T1 (text e change, 165.000), T2 com R (rangeset e a mudança no replayer de Q186, 110.000), T3 (facet e state, 84.000), C1 (as linhas de código de toda unidade, 92.000), P1 (text a selection, com `panic:open`, 154.000), P3 (facet a transaction, 129.000). Cada uma tem uma parada a 1,5 vez. As execuções T e P podem começar de imediato.
6. *A cobertura roda os testes ignorados.* O G2 agora o diz. O orquestrador o testa antes de as linhas de C1 serem escritas, com um limite de 45 minutos. Se o relatório mesclado alcançar as três linhas, `round --close gprime` as fecha.

Escrevi e testei as mudanças na ferramenta em ddcdd32, fora de `.scratch` por uma cópia de `out_dir`; os valores acima são os dessa execução.

**Por quê.**
- *Um ciclo depois de uma correção lê o que a correção mudou e o que ainda está aberto.* Reler o que o ciclo anterior julgou, sobre código e verificações que não mudaram, é a mesma evidência comprada duas vezes. Estreitar P é o que o plano de (g) já dizia, com as suas próprias palavras: "the UNREACHABLE panic lines whose holder the round's diff changes, or which a public function reaches at the round's commit and did not reach at dbc4530". `round` tinha tornado isso desnecessário listando tudo.
- *Cada condição são dados, então uma ferramenta deve conferi-la.* As linhas de portão, os corpos, os textos e os pares são todos arquivos em dois commits. Um leitor a quem se pedisse "leia só o que mudou" estaria fazendo à mão o que um diff faz exatamente. Aqui os 23 sites deixados de fora são cerca de 133.000 pelos valores de (g).
- *A mudança na cobertura segue o raciocínio de M52.* Um teste ignorado é uma verificação que o portão roda. Um relatório de cobertura que o deixa de fora relata código como não alcançado quando é alcançado. Esse erro é visível, não silencioso, mas é pago a cada rodada.

**Perdido.**
- *Base dbc4530 com tudo listado (1,6 milhão).* Relê 88 linhas de teste e 22 sites que (g) julgou sobre o mesmo código e verificações.
- *Base 92507f8 com `round` inalterado (1,3 milhão).* Ainda lista os 23 sites sem nada mudado, e perde `conformance-rangeset.jsonl:153`.
- *Manter 350.000 e cortar linhas para caber.* Isso trocaria evidência por um valor que escrevi antes de a sua entrada existir.
- *Um verifier decidindo por site se o lê.* Isso é julgamento gasto em dados, e um pulo errado seria silencioso.
- *Um valor para um site de panic que escale com o número de textos.* As execuções P de (g) chegaram a 1,03 juntas nos 5.800 planos, então não tenho dados que digam que o valor plano está errado.

**Confiança.** Alta na base e nas condições de listagem. A comparação de pares em 92507f8 mostra que nenhuma das condições perde um site nesta rodada. Média nos 2.300 para achados de teste só de evidência e no valor de R, cada um ajustado numa execução ou adivinhado: E114 os mede. Média na cobertura mesclada: os testes ignorados precisam de cerca de 6,4 GiB cada, e o seu tempo num build de debug instrumentado não é conhecido (E115).

**Reabre.**
- (h) revertendo um veredicto num site que esta rodada deixou de fora.
- Uma execução do item 4 terminando fora de 0,85 a 1,15 da sua estimativa de um modo que os valores de `change` ou de R expliquem.

## 2026-12-12 · M64 a M66: o plano e os cartões guardam o que está em vigor, a revisão do fim da etapa em três partes, e o contexto do consultor por tipo de chamada

*Decidido pelo consultor (M64, M65, M66, levantados pelo mantenedor em 2026-12-12 e registrados pelo orquestrador em a512703; learnings W78 a W80; os três escapes de `living-file-drift` de 2026-12-12). Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md) §1 (o que um plano guarda), §2 (papéis), §5 "Contexto" (a vida de um cartão) e §7 item 2 (a revisão do fim da etapa); [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) (a abertura, G3, G9, §3, §4 com as marcas de release, §5); [`.claude/agents/coherence-reviewer.md`](../../claude/agents/coherence-reviewer-ptbr.md) (novo); [`docs/workflow/reviews/README.md`](../workflow/reviews/README-ptbr.md) (novo); [`.claude/agents/consultant.md`](../../claude/agents/consultant-ptbr.md) "What to read for the call"; [`.claude/skills/consultant-context/SKILL.md`](../../claude/skills/consultant-context/SKILL-ptbr.md); [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md) itens 2, 4 e 10; [`tools/check_refs.py`](../../../../tools/check_refs.py) (`PLAN`, `CARD`) e sua linha em [`tools/README.md`](../../tools/README-ptbr.md); [`docs/parity/ferrum-state/plan.md`](../../../../docs/parity/ferrum-state/plan.md) e seus quatro cartões, reescritos; o [`README.md`](../../README-ptbr.md) do repositório. Ledger: E70, E95, E142 (resultados), E143 a E147.*

**O que o mantenedor viu.** O plano do `ferrum-state` tinha crescido até 231.104 bytes. Nele, valores superados ficavam ao lado dos atuais, regras corrigidas eram mantidas com as suas correções, e execuções encerradas eram registradas em linha. Ele também nomeava 20 caminhos de `.scratch/` que um clone não tem. O cartão do test-writer tinha chegado a 209.169 bytes, uma seção anexada por execução. O `README.md` do repositório ainda dizia que não existia código Rust. A §5 de `conformance.md` proibia as correções que o próprio passo 5 da etapa fazia. A revisão de 2026-12-09 deixou tudo isso passar, não revisou o método como um todo, e E70 foi registrado ali como confirmado. Cada um destes repete a classe do escape de 2026-12-04, então, por M63, eles reabrem M37 (E70) e M46 (E95).

**Onde o defeito foi produzido (rastreado).**
- *O plano.* M38 e M46 fizeram de `plan.md` ao mesmo tempo o procedimento que obriga e o registro do que rodou. Minhas chamadas de 2026-11-27 a 2026-12-09 anexaram cada decisão ao passo 5 em vez de reescrever o texto que ela mudava, e o orquestrador registrou ali os resultados das execuções. Uma linha do passo 5 (e) chegou a 31.095 bytes. Nada dizia o que o plano guarda, então nada podia falhar nisso.
- *Os cartões.* Nenhum texto dizia quando a seção de uma execução sai do seu cartão. O orquestrador anexava uma seção por execução (42 no cartão do test-writer), e cada execução posterior do papel as lia todas.
- *O alcance da revisão.* O item 2 da §7 do README limitava a leitura do fim da etapa a "cada arquivo vivo que a etapa escreveu". A etapa tornou falsos o `README.md` e a §5 de `conformance.md` sem os escrever. O limite era o defeito, não o cuidado do leitor.
- *A carga da revisão.* Uma chamada do consultor (262.868 tokens) reunia 61 expectativas, os reajustes, as ferramentas e o procedimento do delta. A leitura de coerência veio por último, e foi feita pelo agente que escreveu a maior parte do texto lido. Esse leitor lê o que se quis dizer, não o que está dito.
- *O contexto do consultor.* A correção de 2026-12-09 escolheu o conteúdo da skill pelo que cabe em linha (`part.py`), não pelo que uma chamada precisa. A pergunta de um crate levava o workflow inteiro, enquanto uma revisão de método não tinha `evolution.md` nem o ledger completo.

**Decisão 1 (M64): um plano guarda o procedimento em vigor, as regras permanentes e os resumos das etapas encerradas; um cartão guarda o que as suas execuções compartilham e as execuções ainda não incorporadas.**
- Os três leitores do plano são a etapa que roda, as etapas posteriores do crate que seguem as suas regras permanentes, e o planejador do próximo crate. Nenhum deles é servido por um log: a etapa que roda precisa do procedimento como ele está agora, e os leitores posteriores precisam das regras e de onde achar o histórico. Então uma decisão reescreve o texto que muda. Seus motivos vão para o seu registro, e o resultado de uma execução vai para a sua linha do ledger. No fim da etapa a sua seção vira um resumo que nomeia o que a etapa produziu, suas decisões e `git show <commit>:<plan>` para o texto completo.
- Um log não é proibido em si. Ele pertence a onde o leitor é quem quer história: o ledger, os registros de decisão, a lista de mudanças nas verificações de `implementation.md`, e o git.
- O plano do `ferrum-state` é reescrito assim, de 231.104 para 45.558 bytes. O texto completo está em a512703. As regras permanentes foram lidas contra o código e o design enquanto eu as reescrevia, e sete estavam desatualizadas: a regra da feature de `serde_json` contra Q160, "três" lançamentos implícitos contra seis, passos de U1 e U4 escritos como futuros, o item do rastro que guardava o comportamento sem contraparte, a contagem por comportamento contra a §10 de `design.md`, a execução de controle "no passo de código de cada unidade", e as fixtures melhoradas dadas como um diretório de fixtures. `impl_check.units` lê a nova tabela exatamente como lia a antiga (comparadas como JSON).
- Os quatro cartões são reduzidos aos seus cabeçalhos. Os antigos estão em a512703.
- `check_refs` ganha `PLAN` e `CARD`, que disparam no que os dados podem mostrar: uma linha acima de 6.000 bytes, uma seção encerrada acima de 5.000, um caminho de `.scratch/` fora da seção em vigor, e um cartão acima de 40.000 bytes. Foram vistos falhar no plano e nos cartões de a512703 (17 e 4 achados) e passar nos novos. A leitura do que está desatualizado fica com a Decisão 2; a verificação só pega o crescimento de um log.

**Decisão 2 (M65): a revisão do fim da etapa tem três partes, e a leitura de coerência é a de um leitor novo, sobre todo documento sobre o qual uma sessão age.**
- *(a) o método*: uma chamada do consultor do tipo `method`.
- *(b) a varredura de coerência*: três execuções do `coherence-reviewer` em contexto novo, uma por parte (método; papéis e ferramentas; crate). Cada uma lê seus arquivos inteiros contra os arquivos de progresso, os veredictos, as regras e toda decisão desde o início da etapa, e lista os achados com os dois lados em `docs/workflow/reviews/`.
- *(c) coerência*: uma chamada do consultor do tipo `coherence`. Ela classifica os achados, corrige o texto que lhe pertence ou o entrega ao seu produtor, reduz o plano e os cartões, e confere a marca de release.
- *Por que um agente, e não só uma ferramenta.* Esta é a visão do mantenedor, e a evidência concorda com ela. Dos 13 achados verificados da varredura de método abaixo, `check_refs` poderia pegar no máximo dois: um número de seção errado e um caminho que falta. O resto são afirmações cuja verdade só uma leitura contra as decisões mostra. Uma ferramenta guarda o que os dados decidem; a leitura é do revisor.
- *Por que um agente novo, e não o consultor.* O consultor escreveu a maior parte do texto e lê o que ele quis dizer. Sua chamada é também o contexto mais caro do trabalho (48 chamadas de cerca de 190.000 tokens na conformidade). Um leitor novo com uma atribuição estreita custa menos por arquivo lido. As três varreduras somente de leitura desta chamada custaram 42.234, 241.754 e 222.249 tokens. Uma etapa custa dezenas de milhões, então cerca de 500.000 no fim dela é pouco diante de uma regra desatualizada seguida durante uma etapa inteira.
- *Por que três partes.* Um leitor de cerca de 60 arquivos estouraria seu orçamento ou leria por trechos. Essa é a falha que W79 nomeia.

**Decisão 3: marcas de release** (levantada pelo mantenedor: sem tag, sem changelog, versão 0.0.0). Esta é uma escolha técnica e minha. Ela se apoia numa suposição sobre os desejos dele, declarada aqui: nada é publicado no crates.io até o mantenedor decidir, então `publish = false` continua.
- Um crate recebe `0.1.0` no seu primeiro veredicto aceito. Enquanto for `0.x`, o número menor (minor) cresce a cada veredicto reafirmado que muda um comportamento ou a API pública, e o número de correção (patch) cresce a cada um que não muda nenhum dos dois.
- Cada crate tem um `CHANGELOG.md`, uma entrada por versão: o release do cm6, o commit do veredicto e seu registro, e o que mudou para quem edita e para o código que chama.
- A tag é anotada, `<crate>-v<version>`.
- O orquestrador define a marca a partir do veredicto aceito (`conformance.md` §4). Para o `ferrum-state` isso é `0.1.0` no piso antes do passo 0 do delta, e `0.2.0` no seu veredicto reafirmado.
- *Por que por crate e 0.x.* Os crates são versionados e verificados um de cada vez contra pacotes do cm6 diferentes. Um número para o workspace inteiro não diria que veredicto ele marca. 1.0 é a meta de API estável, que a fachada carrega, então nenhum crate a reivindica antes disso.
- *O que o mantenedor faz.* Ele envia as tags da sua máquina (`git push --tags`), já que este ambiente não tem credenciais.

**Decisão 4 (M66): o contexto do consultor é escolhido por tipo de chamada.**
- A skill agora carrega o que toda chamada precisa: a intenção, a fundação, as decisões em vigor para código, o progresso, o resumo (brief) do ledger, as perguntas de método e os rascunhos. São 69.802 caracteres, contra 164.000 antes.
- A definição lista o que cada tipo lê inteiro (`question <crate>`, `plan <crate> <stage>`, `method`, `coherence`, o mantenedor). O orquestrador nomeia o tipo como a primeira palavra do prompt.
- Cada relatório termina com o que foi lido fora da lista, de modo que as listas são corrigidas pelo uso, como os cartões.
- A entrada de 2026-12-09 rejeitou "reduzir a skill à intenção e ao arquivo de progresso" porque as regras em vigor são o que uma decisão não pode contradizer. Essa premissa continua valendo, e esta decisão a mantém: `decisions.md` fica em toda chamada. As regras de nomes e de código, o design do crate e as suas regras permanentes são lidos inteiros pelos tipos que decidem código. Hoje o design e as regras permanentes não chegam a nenhuma chamada.
- O documento do workflow agora chega às chamadas que mudam o método, junto com `evolution.md` e o ledger completo, que a skill antiga não lhes dava.

**O que a varredura achou além dos casos nomeados**, três execuções `Explore` somente de leitura sobre os documentos do método, os agentes, skills e ferramentas, e os documentos do `ferrum-state`. Cada achado foi classificado aqui.
- *Corrigido:*
  - as regras carregadas por um shell (§5 e §8 do README diziam coisas opostas; a documentação, `tools-reference.md` "Edit tool behavior", diz que um `cat` de um único arquivo conta, não testado aqui, enquanto M28 viu scripts e heredocs não carregarem nenhuma);
  - `#[ignore]` (G3 contra M52);
  - a tabela de papéis, que não tinha `rechecker` e `translator`, e a reconferência dada a "um verifier";
  - E58 citado como se ainda estivesse aberto;
  - as saídas da conformidade, que nomeavam arquivos que não são escritos;
  - `raw/contracts.jsonl` ausente da §4 de `specification.md`;
  - dois ponteiros de seção (o de S1 de `specification.md`, Tests 6 de `rust-crates.md`);
  - `TaskStop` chamado de não testado;
  - retomar um worker (um limite de uso contra uma linha de parada);
  - os pontos de revisão de `evolution.md`;
  - o `README.md` da raiz e a situação da fundação;
  - o multiplicador 1,09 contra o 1,72 da ferramenta (M55);
  - uma célula fora da linha de `spec_check`;
  - `cargo fmt` e os testes ignorados ausentes da entrega e de G9;
  - a descrição da verificação de PROGRESS;
  - o custo do ciclo de verificação, dado como 7,9 milhões num arquivo e 7,66 milhões em outro;
  - o item 2 de `/ferrum-run`, que ainda tinha a verificação de incorporação que M42 substituiu;
  - a skill `ferrum`, que ainda dizia que não havia código e que D1 a D8 estavam em aberto;
  - o hook do rechecker, que deixava o Bash ler `recheck-round.jsonl` e `recheck-i.jsonl` (rodado antes da correção: permitido; depois: recusado);
  - `tools/mir_graph.py` sem linha;
  - as linhas de uso de `ledger.py` e `conf_check.py`, que não tinham opções em uso;
  - o "só na sessão principal" de `setup_harness.py`;
  - a redação do próprio consultor sobre o ponto de 1.000.000 de tokens;
  - o "tokens se conhecido" do `spec-auditor`;
  - duas linhas das notas do orquestrador que o workflow já guarda;
  - a seção do ledger de `/ferrum-run`, que chegava como uma prévia de 2 KB (60.091 caracteres) e agora é `--brief`;
  - no `ferrum-state`: a contagem de melhorias de `design.md`, os 47 lançamentos implícitos (agora 49), a contagem por comportamento, a lista D desatualizada, dois itens públicos que faltavam e o ponteiro de G1.
- *Dado ao passo 4 do delta* (o veredicto reafirmado, do orquestrador): a contagem de G8 precisa do seu limiar (9 de 242 acima de 0,1, 2 acima de 0,25); a evidência de G5 cita as sementes 1 a 62 para 63 a 124; linhas de `conformance/README.md` leem entradas de `.scratch/` escritas por outra linha ou por nenhum comando nomeado; e G8, G9 e G10 rodaram antes do código do veredicto 48e7422. Eles rodam de novo ali.
- *Rejeitado, com o motivo:*
  - as saídas de `.scratch/` de ferramentas que um comando reconstrói (a §5 "Where" do README as permite);
  - as linhas de `.scratch/` de uma incorporação dentro de um passo;
  - valores datados dados como datados (a sonda de 4.950 fixtures, "em 658d643");
  - os ponteiros dos próprios registros de decisão (os registros guardam as referências da sua data);
  - o "passo 4" do rechecker (só suspeito);
  - o mínimo de reconferência por tipo (deixado ao plano de `ferrum-view`, onde M33 já fixa 20 por classe);
  - o "(antes de qualquer implementação)" da fundação (diz quando as decisões devem ser tomadas, o que continua verdadeiro);
  - o `Send + Sync` do README do crate (D6 classifica os cinco tipos como não sendo valores);
  - as linhas do README que listam menos opções que suas ferramentas: uma frase agora faz de cada docstring a referência, em vez de copiá-la de novo para um segundo lugar onde derivaria.
- *Não é defeito:* a confirmação de 2026-12-09 cujo texto que obriga o orquestrador escreveu. O mantenedor o instruiu, e a entrada diz isso.

**Perdido.**
- *Uma ferramenta como resposta principal ao texto desatualizado.* Ela pega tamanho e caminhos. Não pode saber que uma regra contradiz uma decisão posterior.
- *O consultor lendo tudo no fim de uma etapa.* Quem escreve lê o seu próprio sentido, e é o leitor mais caro.
- *Um revisor para todos os documentos.* Estouraria o orçamento, ou leria por trechos.
- *Manter o histórico do plano num arquivo de log separado ao lado dele.* O git já o guarda exatamente, e um segundo log também deriva.
- *Uma versão do workspace.*
- *Pedir ao mantenedor que escolha o esquema de versão.* É um mecanismo; a parte dele é a publicação, que nada muda.
- *Manter `part.py` para o workflow.* Isso mantém o transporte onde a necessidade é por tipo. `part.py` fica para os dois arquivos centrais que podem passar do limite em linha.

**Confiança.**
- Alta no diagnóstico das Decisões 1 e 2: rastreado até commits e até o limite do README, e visto na varredura.
- Média no rendimento da varredura por custo. E144 e E145 o medem.
- Alta na Decisão 3. Só a suposição sobre a publicação é do mantenedor.
- Média nas listas da Decisão 4. E146 e E147 as medem.

**Reabre.**
- Um escape de living-file-drift num documento que a parte de um revisor nomeia, achado depois de uma varredura que o leu.
- Uma varredura cujos achados mantidos são nenhum em dois fins de etapa seguidos.
- Uma chamada que decidiu errado por falta de um arquivo que a lista do seu tipo omite.
- O mantenedor querer os crates publicados, ou uma versão única.

## 2026-12-12 · M67: uma chamada do consultor registra cada decisão à medida que a alcança

**Pergunta (M67, o stop-loss do passo 2 do delta do `ferrum-state`).** Duas chamadas `question ferrum-state` do passo 2 chegaram às suas linhas de relatório sem nada registrado: a primeira (386.251 tokens contra 250.000) decidiu toda linha, Q195 a Q199, a ordem e o valor do passo 3, e não escreveu nada; a segunda (189.930 contra 120.000), uma chamada nova para registrar esse balanço, achou três das suas decisões que as ferramentas dos portões recusariam, e também não escreveu nada. As decisões existiam só em dois balanços sob `.scratch/`. Como o registro do passo 2 é escrito, por quem, a que preço, e o que o caso mostra sobre o método?

**Decisão.**
1. *O passo 2 é registrado por esta chamada,* a partir dos dois balanços, com as correções A, B e C como a segunda as declara: commit 36e431e (registro: `docs/decisions/ferrum-state.md`, "The improvement delta's step 2"). O passo 3 começa de `plan.md` "Improvement delta" passo 3 sem outra chamada. Preço: esta chamada; nenhuma execução nova.
2. *Uma chamada do consultor registra à medida que decide.* `.claude/agents/consultant.md` "Recording" ganha "Record as you decide": cada decisão, ou lote que compartilha seu raciocínio, é escrita e commitada antes de a próxima ser tomada.
3. *A linha de relatório diz ao consultor para registrar o que alcançou.* `tools/ledger.py` `REPORT_LINE`, o texto que `.claude/hooks/stop_line.py` dá a toda execução na sua linha, ganha uma linha para uma execução cuja saída é um registro: uma decisão já alcançada conta como trabalho escrito; registre-a e faça commit, e não assuma nada novo. Ela dizia "não comece nenhum item novo nem nenhuma edição nova", o que um consultor lê como "não escreva nada", já que sua escrita é o próprio registro.
4. *O texto do stop-loss diz o que é o balanço de uma chamada do consultor* (`docs/workflow/README.md` §5, "The account, acted on with no consultant call"): itens não começados são decisões não alcançadas, para uma chamada nova orçada a partir deles; decisões não registradas vão para a chamada de método que o stop-loss levanta, que as registra.
5. *Uma chamada do tipo `plan` lê a ferramenta que lê cada saída que prescreve* (`.claude/agents/consultant.md`, "What to read for the call"), e uma chamada que decide o que um passo posterior faz é desse tipo. As três correções da segunda chamada vieram todas de ler `tools/impl_check.py` `improved_counts` e `tools/conf_check.py` `g6`; ambas as chamadas do passo 2 leram essas ferramentas fora da lista do seu tipo, que é o gatilho de E147, e o registro de M66 nomeava "uma chamada que decidiu errado por falta de um arquivo que a lista do seu tipo omite" como o que reabre suas listas.
6. *A substituição de E146.* A primeira requisição mediu 42.326 contra os 40.000 que E146 esperava (78.592 antes de M66): a mudança é mantida e E146 resolvida como revista; o relatório curto agora imprime só classes de escape com mais de um escape ou um não baixo, e uma contagem do resto (6.184 para 4.928 bytes no `ferrum-state`, testado).
7. *Um tipo de fricção* em `docs/workflow/evolution.md` §3: trabalho guardado num contexto em vez de num arquivo.

**Por quê.**
- *Por que esta chamada registra, e não uma terceira chamada nova.* As decisões são do consultor e já foram conferidas duas vezes; uma terceira chamada pagaria a mesma base e a mesma leitura de novo (cada chamada releu o que o balanço guardava: a primeira rederivou `state.imp.001` depois de uma compactação, a segunda leu 69 KB de arquivos de fatos para escrever notas). O que restava era escrever, e esta chamada já guardava o contexto de método necessário para julgar os balanços. Rederivar as decisões não foi repetido: o raciocínio dos balanços, com as leituras de ferramenta da segunda chamada, é a evidência, e os portões do passo 3 conferirão a referência de cada linha rodando-a.
- *Por que a causa é a forma da chamada, não seu preço.* O plano do passo 2 dizia "numa chamada", e o registro de procedimento do delta perdeu "uma chamada por linha" com o argumento de que uma chamada para todas é mais barata (`docs/decisions/ferrum-state.md`, "The improvement delta's procedure"). Isso só valia se a chamada escrevesse à medida que ia; não escreveu, porque nada lhe disse para escrever, e a mensagem da linha de relatório lhe disse para parar de escrever. Uma estimativa maior não a teria salvo: a primeira chamada compactou e rederivou, e uma chamada que escreve no fim perde tudo para qualquer parada. Registrar por decisão faz uma parada custar só o que não foi alcançado, seja qual for a estimativa.
- *Por que as ferramentas no tipo `plan`.* As três decisões erradas eram da classe que uma correção anterior cobrira só por uma linha da minha memória ("um resultado previsto de verificação é escrito a partir de uma execução da verificação agora"), que uma chamada não segue quando não está prevendo um resultado mas prescrevendo um passo que uma ferramenta vai conferir. O texto que toda chamada `plan` carrega obriga; uma linha de memória não (M63: uma repetição reabre a correção anterior).

**Perdido.**
- *Uma terceira chamada `question` nova com ambos os balanços como seu cartão.* Custaria outra base e sua leitura pela mesma escrita; e poderia parar de novo, o que seria a terceira execução de uma atribuição.
- *O orquestrador escreve o registro a partir dos balanços.* Só o consultor registra decisões (`docs/workflow/README.md` §3), e três delas precisaram de julgamento para ser corrigidas.
- *Dividir todo passo de decisão em uma chamada por item.* Paga a base por item; registrar à medida que vai dá a mesma segurança com uma base.
- *Desfazer M66 por E146.* Ela reduziu pela metade a primeira requisição; a linha era um palpite.

**Confiança.** Alta em registrar este passo aqui e na causa (rastreada até a redação do plano, o texto da mensagem e ambos os balanços). Média em se a nova linha da mensagem é lida como pretendido por uma chamada já a 1,5 vez sua estimativa com várias decisões não registradas: registrá-las pode empurrá-la para seu teto. E150 o mede, e com o item 2 esse caso deve ser raro.

**Reabre.** Uma chamada do consultor que termina com uma decisão alcançada e não commitada (E150); uma chamada que registra na sua linha e alcança seu teto; um escape cuja causa é um portão recusando o que um passo do consultor prescreveu (E151).

## 2026-12-12 · M68: uma verificação commitada cita só o que um clone guarda

**Pergunta.** M68 (`docs/workflow/questions.md`): o cartão de T1 do passo 3 do delta do `ferrum-state` deu os valores de um teste escrito a partir de um script e de saídas que o orquestrador tinha rodado sob `.scratch/`, e seis comentários de teste anteriores citam arquivos de `.scratch/` (`written_text.rs:538`, `:630`, `written_state.rs:1454`, `written_change.rs:896`, `:925`, `:975`). Nenhuma ferramenta lê as fontes citadas por um teste nem as entradas de um cartão contra o que um clone guarda.

**Decisão** [alta].
- *Na escrita:* `impl_check tree` (e assim `handoff`) falha em qualquer caminho `.scratch/` num arquivo do crate (`.rs`, `.toml`, `.md`), com a regra e onde a fonte vai na sua mensagem. Testado em 2d59a42: nomeia exatamente as seis linhas e nada mais.
- *Antes da criação:* `card_check` falha o cartão de um test-writer que nomeia um caminho `.scratch/` que já existe: feito antes do cartão, é uma entrada que um clone não tem, não o scratch próprio da execução. Testado: o cartão de T1 em 818586a falha nas suas duas entradas; os cartões atuais passam. Cartões de outros papéis mantêm entradas `.scratch/` (saídas de sondas de um verifier entregues a um implementer, uma entrada de teste de ferramenta): suas saídas não são verificações cujos valores se apoiam nelas, e a checagem da árvore ainda pega uma citação que alcança o crate.
- *As seis:* cada uma é proveniência, não uma fonte de valores. Lidas uma a uma: `written_text.rs:538` copia o gerador de C1 para o teste e deriva seus valores esperados do `eq` do cm6 (igualdade de string); `:630` e `written_change.rs:925` constroem o texto de P1 no teste e afirmam o panic de D17; `written_change.rs:896` toma seu valor de `values.out` (commitado) e só nomeia onde C2r achou o caso; `:975` constrói sua entrada; `written_state.rs:1454` constrói as entradas de T3 e toma seus resultados da linha. Então nenhum valor precisa de um script commitado; cada comentário é reescrito para citar a linha de conformidade ou a decisão que já nomeia ao lado. O test-writer do lote A faz isso primeiro (`plan.md` "Improvement delta" passo 3 item 2); `tree` falha neles até lá, o conjunto exato de falhas que o orquestrador nomeia em todo cartão antes desse commit.
- *Não alcançados:* `verification.md` e `conformance/README.md` citam sondas `.scratch/` (27 e 11 linhas). A sonda de um verifier é uma reprodução para o leitor do achado, e seu achado é fechado por uma correção e uma verificação que roda de entradas commitadas; o registro em que um veredicto se apoia é mantido a entradas commitadas pelo passo 4 do plano do delta. Ficam como estão.

**Por quê.** Um teste cuja fonte citada nenhum clone guarda não pode ter seus valores rederivados por uma sessão posterior ou um verifier: a evidência então se apoia no comentário. A regra já obrigava o test-writer (`.claude/agents/test-writer.md`), e perdeu porque o cartão é do orquestrador e nenhuma verificação leu nenhum dos dois; uma regra que obriga é uma verificação na escrita (M46). A checagem da árvore vê o resultado seja o que o cartão fez; a checagem do cartão para a causa um passo antes, onde o orquestrador computa valores por si.

**Perdido.** *Uma regra só na skill do orquestrador:* texto de skill não obriga uma sessão em andamento (M46). *Commitar toda sonda de scratch que as seis nomeiam:* elas não guardam valor em que os testes se apoiem, e as sondas são grandes (a de P1 constrói um texto de 2^62 bytes).

**Confiança.** Alta. **Reabre.** Um teste cujo valor só pode vir de uma sonda não commitada; um cartão de outro papel que passe valores por `.scratch/`.

**Texto que obriga.** `tools/impl_check.py` (`tree_checks`); `tools/card_check.py`; suas linhas em `tools/README.md`; `docs/parity/ferrum-state/plan.md` "Improvement delta" passo 3 item 2. Medido por E152.

## 2026-12-12 · M69: o que um cartão listou à mão vira dado, e uma linha de deviation é escrita a partir de execuções

**Pergunta.** M69 (`docs/workflow/questions.md`), do piloto do delta de melhorias do `ferrum-state`: o cartão de I1 listou à mão os itens públicos em que a linha `cm6 deviation:` de `state.imp.001` entra e deixou de fora `try_find_column`, repetindo o escape de 2026-12-09 (14 itens públicos sem sua linha, classe "regra de anotação conferida pelo menos uma vez por linha, não em cada item que mostra a diferença", sem correção registrada); pediu `impl_check code`, que falhou num teste ignorado com seu motivo; quatro das cinco linhas de deviation que I1 escreveu declararam casos que a linha não faz ou deixaram de fora seu limite, repetindo a classe de 2026-12-09 "uma condição parafraseada do código do cm6 em vez de lida dele"; e nenhuma fixture ou teste guardava CR LF com `include_extending == false`, o que só a mutação achou. Nove linhas dos lotes A e B mudam comportamento por código que vários itens públicos alcançam.

**Decisão** [alta para 1, 3, 4; média-alta para 2].
1. *Os itens em que uma linha entra são dado.* `conf_check g6 --row <id> --changed <rev>` lista as funções públicas cujo corpo alcança, no grafo de chamadas do compilador (`tools/mir_graph.py`, o grafo que `panics --reach` constrói), uma função cujas linhas o diff desde `<rev>` toca, e falha em cada uma que nem carrega uma linha `cm6 deviation:` nomeando a linha nem está listada em `conformance/delta/<row dir>/unmarked.txt` com o motivo pelo qual suas chamadas não podem mostrar a diferença (o julgamento do implementer, que o verifier lê). O cartão dá a lista da ferramenta; o implementer a roda antes de relatar; o portão a roda por linha. Prototipado em 2d59a42 (`.scratch/delta/step3/pilot-review/reach_probe.py`): as funções públicas que alcançam `cluster_break` são exatamente `find_cluster_break`, `count_column`, `find_column`, `try_find_column` e `EditorState::word_at`. O orquestrador escreve a opção antes do passo de código do lote A e a testa em 6c79c13 (deve falhar só em `try_find_column`) e 18c511e (passa).
2. *As verificações que um passo roda* são as do passo do plano, copiadas no cartão; a falsa falha era da ferramenta: `impl_check code` agora trata um teste ignorado com seu motivo como `handoff` o trata (uma verificação que `handoff` roda num build release), não como uma falha. Testado em 2d59a42: `impl_check ferrum-state code text --since 6aaba4a`, o comando do cartão de I1, termina em "checks passed" e imprime `text_append_past_isize_max_panics_needs_7_gb` como ignorado com um motivo, rodado por `handoff`.
3. *Uma linha de deviation é escrita a partir de execuções.* `.claude/agents/implementer.md` ganha a regra, como M57 a deu para `# Panics`: para cada tipo de entrada que uma linha diz diferir, uma entrada onde o cm6 e o cm6 sob o patch da linha diferem, e para cada limite uma entrada nele onde concordam, listadas com resultados no relatório; `oracle_patch run` recebe um id de linha de melhoria e `--plain` para que o implementer rode ambos de um só script. O verifier ainda lê toda linha.
4. *Cada cláusula de `better` tem um caso.* O relatório do spec-auditor nomeia, por cláusula do `better` da linha, uma fixture melhorada cuja entrada é um caso dela, ou "none"; cada "none" ganha um teste escrito de um script rodado sob o patch, commitado sob `written/` (`plan.md` "Improvement delta" passo 3 itens 1 e 2).

**Por quê.**
- *1.* Quais itens públicos alcançam uma função mudada é um fato do código; escrito à mão estava errado duas vezes, uma em 14 itens. Se um item que alcança mostra a diferença precisa de julgamento, então a ferramenta força que seja escrito por item em vez de deixar uma linha passar pela linha de melhoria, o que `g6` permitia. O grafo do compilador, não uma caminhada por nome, é o precedente para qual função chama qual (2026-11-27).
- *2.* Um worker que roda a verificação que seu cartão nomeia, e a vê falhar em algo que nenhum defeito causa, gasta sua execução provando isso; fazer `code` concordar com `handoff` remove a falsa falha para todo cartão posterior. Conferir que os comandos de um cartão são de um passo do plano exigiria o plano numa forma que uma ferramenta analisa; não vale por um escape, média-alta porque um segundo o reabriria.
- *3.* Uma linha é lida por um desenvolvedor de aplicação como o contrato da diferença; escrita a partir de prosa, exagerou-a quatro vezes em cinco. A regra de M57 para `# Panics` (sondar cada lado de uma condição) fechou a mesma classe ali.
- *4.* As fixtures commitadas vêm de geradores escritos para o comportamento do cm6, então talvez nunca sorteiem a entrada que uma melhoria muda; o G5 sob o patch usa os mesmos geradores. Só a mutação, depois do código, viu a lacuna; nomear um caso por cláusula move o achado para antes dos testes.

**Perdido.** *Uma lista mais longa à mão no cartão:* o mesmo erro, pela mesma mão. *`g6` falhando em todo item que alcança sem arquivo de exceção:* um helper refatorado forçaria linhas falsas. *Deixar a lacuna para a mutação:* ela a achou, mas depois do código e só onde um mutante sobreviveu.

**Confiança.** Como marcada. **Reabre.** Um item que alcança e que a ferramenta perde ou acrescenta pelas regras do grafo para `dyn Fn`; um lote cujos cartões ainda listam itens à mão; uma linha de deviation que o verifier ache errada com sondas listadas.

**Texto que obriga.** `docs/parity/ferrum-state/plan.md` "Improvement delta" passo 3 itens 1 a 4; `.claude/agents/implementer.md`; `tools/impl_check.py` (`code`); as opções de `conf_check g6` e `oracle_patch run` que o orquestrador escreve, com suas linhas de `tools/README.md`. Medido por E153.

## 2026-12-13 · M70: a marca de release vira um release do GitHub, e quem envia

**Pergunta (M70, `docs/workflow/questions.md`, com a resposta do mantenedor de 2026-12-13: `dev/maintainer/instructions/2026-12-13-tag-release-e-push.md`).** O mantenedor enviou `ferrum-state-v0.1.0` e a achou nua (sua mensagem `0.1.0 · 2026-12-12` e nada mais), não achou nada na sua pasta dizendo para enviá-la, e perguntou se haveria releases. Sua resposta: ninguém usou a tag ainda; querem releases; "só o mantenedor envia" vale só na máquina local deles, já que sessões na nuvem enviam, e uma sessão local deve terminar com os comandos git para colar. A diretiva é deles (o que querem: releases, e como o envio funciona nas máquinas deles); como é realizada é minha.

**Decisão** [alta no que é feito e onde; média na primeira execução do workflow, que nada aqui pode testar].
1. *Um release é feito para toda entrada do changelog, pelo GitHub, a partir de dados commitados.* `tools/release.py` (novo) lê cada entrada de `crates/*/CHANGELOG.md`; o commit que adicionou seu título, que deve guardar a versão do `Cargo.toml` do crate, é o commit da tag; a mensagem da tag é a entrada inteira; o título do release é `<crate> <version>` e suas notas a entrada, marcado como pré-release enquanto a versão for `0.x`. `.github/workflows/release.yml` roda `release.py publish` em todo push para `main` e à mão (`workflow_dispatch`). Faz o que está ausente, e nunca move uma tag: uma que existe com outro commit ou mensagem falha a execução, visivelmente. `release.py plan` mostra em qualquer sessão o que faria.
2. *Nenhuma sessão faz ou envia uma tag.* `docs/workflow/conformance.md` §4: o orquestrador escreve a versão e a entrada num commit; a tag e o release seguem do push.
3. *0.1.0 é feita de novo, uma vez.* A tag nua é apagada localmente e no GitHub pelos comandos do mantenedor, depois a primeira execução do workflow a faz de novo no mesmo commit (619f903) com a entrada como mensagem, e seu release. A sessão que escreve o workflow dá os comandos na sua última mensagem (`plan.md` "Improvement delta", "The release workflow").
4. *Quem envia* (`docs/workflow/README.md` §5 "Commits"; itens 6 e 9 da skill): a sessão envia o branch onde guarda credenciais git (a nuvem); onde não guarda nenhuma (o sandbox local) sua última mensagem termina com os comandos para colar. A nota do orquestrador sobre a mesma prática sai de `.claude/skills/ferrum-run/notes.md`: agora é método, no workflow.
5. *A pasta do mantenedor diz isso* (`dev/maintainer/README.md`, "Enviar ao GitHub, versões e releases").
6. *Escrito e testado nesta chamada.* `plan` nesta árvore: `ferrum-state-v0.1.0: commit 619f903; local tag differs: its message is not the entry; remote tag at its commit`. `publish` num clone descartável (uma cópia bare como `origin`, um stub para `gh`): falha enquanto a tag nua existe; com ela apagada faz a tag em 619f903 com a entrada como mensagem, a envia, e chama `gh release create ferrum-state-v0.1.0 --verify-tag --title 'ferrum-state 0.1.0' --notes-file - --prerelease` com a entrada; rodado de novo, deixa a tag.

**Por quê.**
- *Por que o GitHub faz a tag.* O proxy do GitHub do ambiente na nuvem do Claude Code "rejects branch deletions and pushes of anything other than a branch, such as a tag" (`mirrors/claude-code-docs/en/cloud-environments.md`, "GitHub proxy"), e o sandbox local não tem credenciais git (`/etc/claude-code/CLAUDE.md`). Então uma tag feita por uma sessão só chega ao GitHub pelo terminal do próprio mantenedor, e uma tag feita numa sessão na nuvem se perde com sua máquina. O branch enviado chega ao GitHub dos dois lugares, e um workflow nele guarda o token do próprio repositório. O que a tag marca (o commit que adiciona a entrada) e o que ela diz (a entrada) são ambos determinados por dados commitados, então uma ferramenta os computa; ninguém os digita (`docs/foundation/maintainer-intent.md`, "Each kind of work goes to what does it best").
- *Por que a entrada é a mensagem e as notas.* A entrada foi escrita para exatamente esse leitor: o release do cm6, o commit do veredicto e seu registro, e o que mudou para quem edita e para o código que chama (`conformance.md` §4). Um segundo texto seria uma segunda descrição que fica obsoleta (`docs/workflow/evolution.md` §5).
- *Por que um pré-release.* Até o primeiro release da fachada a API pública de todo crate de fundação é provisória (`docs/workflow/README.md` §4); a marca de pré-release do GitHub diz isso a quem achar a página, que é o que `.claude/rules/writing.md` "Goals and claims" pede de toda afirmação.
- *Por que refazer 0.1.0 não custa nada agora.* Reescrever uma tag enviada a muda para todos que a buscaram; o mantenedor declara que ninguém buscou. Deixá-la nua ao lado de tags posteriores anotadas manteria uma marca de release diferente das outras para ninguém se beneficiar.

**Perdido.**
- *O orquestrador faz a tag e o mantenedor a envia* (o texto antigo): falha numa sessão na nuvem (o proxy) e deixa os releases para serem feitos à mão; o mantenedor precisaria de `gh` e credenciais, o que este arranjo não pode supor.
- *Uma sessão faz o release pela API REST na nuvem* (`gh api` passa pelo proxy): não testado, não funciona localmente, e se o proxy deixa uma chamada de API criar um ref de tag não está documentado.
- *Só um release para a tag existente, a tag deixada nua*: uma marca inconsistente, mantida para nada.
- *Notas de release escritas à parte do changelog*: uma segunda descrição da mesma mudança.

**Confiança.** Alta no design e em refazer 0.1.0. Média na primeira execução: o GitHub Actions pode estar desabilitado no repositório, e um push que adiciona um arquivo de workflow precisa de credenciais com o escopo `workflow` do GitHub; ambos falham visivelmente no push do mantenedor, e E157 o mede.

**Reabre.** O workflow não pode rodar no repositório; um release aparece com notas que diferem da entrada; uma versão cuja entrada é editada depois do seu release (o workflow não atualiza um release, por design: uma entrada mudada é uma pergunta).

**Texto que obriga.** `docs/workflow/conformance.md` §4; `docs/workflow/README.md` §5 "Commits"; `.claude/skills/ferrum-run/SKILL.md` itens 6 e 9; `docs/parity/ferrum-state/plan.md` "Improvement delta" (antes do passo 0, "The release workflow", passo 5); `dev/maintainer/README.md`; `tools/release.py`, `.github/workflows/release.yml` e sua linha de `tools/README.md`. Medido por E157.

## 2026-12-13 · M71: um cartão afirma o que uma execução determina só como a saída dessa execução

**Pergunta (M71, `docs/workflow/questions.md`).** O cartão de TA3 (82e23cf) disse que ambos os testes de `.019` de TA2 falham até o código, e um passa por design; o cartão de IA (9a37101) disse que as únicas falhas na sua base eram um teste escrito e o replay, e mais dois falhavam. Cada worker o achou. O primeiro escape foi registrado `fix=cause` sem nada mudado, e o defeito voltou um dia depois. Q207 (2026-12-13) deu aos cartões de implementer e verifier de um lote a lista da base de `impl_check row-gate` sem linha; a regra geral foi deixada para esta chamada.

**Decisão** [alta na regra; média-alta de que a redação da checagem pega afirmações em prosa sem falsos achados, o que seu teste resolve].
1. *A regra* (`docs/workflow/README.md` §5 "Context"): um cartão afirma o que uma execução determina (uma lista ou contagem de testes que falham, divergências, fixtures, itens) só como a saída dessa execução, com seu comando e seu commit, rodada na base do cartão; nunca a partir de um relatório ou da memória. O que a própria mudança do worker fará falhar ou passar não é listado: o cartão afirma a regra e o worker relata o que rodou.
2. *Os testes que falham na base em todo cartão de test-writer, implementer e verifier*, como `row-gate` os imprime sem linha, dentro de um lote e fora dele (sem `--later`: só lista).
3. *Uma checagem a obriga* (`card_check` `base`): um cartão desses sem o bloco falha; um bloco rodado num commit cujo crate, fixtures ou linhas diferem da base do cartão falha; uma linha fora do bloco que afirma quais testes falham na base falha. O orquestrador a escreve antes do primeiro cartão do lote B, com o teste em `plan.md` "Improvement delta" ("The base's failing tests in a card").
4. *Os registros dos escapes.* A linha de escape de TA3 dizia `fix=cause` sem mudança; a de IA nomeia M71. Esta decisão é a correção de ambos; E158 a mede.

**Por quê.**
- *Para que serve a lista.* Um worker distingue uma falha que sua mudança causa de uma que já estava lá. Uma lista errada ou o manda atrás de uma falha que não é sua ou deixa passar como esperada uma que ele causou. Ambos os workers conferiram aqui; um worker que confie no seu cartão não o faria.
- *Por que a causa é a fonte do cartão, não o cuidado.* Ambos os cartões copiaram uma lista de um relatório anterior (o de TA2) em vez de rodar a suíte na base. É a terceira vez que um cartão listou à mão o que uma execução determina (M69: os itens de uma linha de deviation; Q206: os testes que uma linha quebra). Cada vez, a resposta que valeu foi fazer a lista a saída de uma ferramenta; uma regra que o orquestrador lê uma vez no início da sessão não obriga seu próximo cartão (M46), uma checagem antes da criação obriga.
- *Por que sempre um bloco, não só quando o cartão afirma falhas.* Exigir o bloco só onde o cartão menciona falhas faria a checagem depender de reconhecer prosa, que é onde o defeito vive. Todo cartão desses três papéis tem um worker que roda os testes, então a lista é sempre útil, e a execução custa cerca de 90 segundos de tempo de máquina e nenhum token.
- *Por que a checagem de prosa também.* Uma lista escrita à mão ao lado de um bloco correto ainda enganaria; o teste mostra se uma regra de redação acha os dois escapes sem apontar os outros usos de "fail" dos cartões (ferramentas que falham em linhas posteriores, por exemplo).

**Perdido.**
- *Uma frase só na skill ou no modelo de cartão:* o registro do primeiro escape já dizia que a causa foi corrigida por cuidado, e voltou (M63).
- *O worker roda a base ele mesmo e o cartão não afirma nada:* cada worker pagaria e interpretaria a mesma execução, e um verifier leria uma base que o cartão não fixa; o bloco da ferramenta não custa nada para ler e é o mesmo para todo leitor.
- *`card_check` rodando a suíte de novo:* a comparação de commits mostra obsolescência para os arquivos que a suíte lê, sem um build por checagem de cartão.

**Confiança.** Como marcada. **Reabre.** Um cartão desses papéis cuja lista da base está errada com a checagem passando; um achado `base` que o orquestrador julgue falso (levantado como pergunta de método).

**Texto que obriga.** `docs/workflow/README.md` §5 "Context"; `docs/parity/ferrum-state/plan.md` "Improvement delta" passo 3 item 4 e "The base's failing tests in a card"; `tools/card_check.py` e `tools/impl_check.py` (`row-gate`) com suas linhas de `tools/README.md`, como o orquestrador as escreve. Medido por E158.

## 2026-12-13 · A revisão do método aos 1.000.000 de tokens de execuções de workers (o passo 3 do delta de melhorias do `ferrum-state`)

**O que foi revisado.** As execuções desde a última revisão (M67, 2026-12-12): o piloto de `state.imp.001` e o lote A até seus commits de código, 1.322.000 tokens de workers e 886.000 do consultor (`python3 tools/ledger.py report ferrum-state`, linhas de "step 3 pilot R1 reference" a "step 3 batch A, Q207"); as perguntas abertas M70 e M71 (decididas nas duas entradas antes desta); as expectativas cujo ponto foi alcançado.

**Para onde foram os tokens.**
- *Os workers ficaram perto das suas estimativas:* R1 0,56, T1 0,80, I1 0,76, V1 1,53, RA 0,74, TA1 1,05, RA2 0,97, TA2 0,95, TA3 0,73, IA 0,95. As execuções do spec-auditor ficaram abaixo (mediana 0,74 de três), o que cabe a E137 pesar no seu ponto, não um reajuste agora (M62).
- *O consultor foi 40 por cento do período.* O lote A precisou de quatro chamadas entre suas referências e seu código (649.040 tokens), que o valor do passo, 2,55 milhões, não tinha orçado: Q202 e Q205 corrigiram texto meu (os behaviors de uma linha listados sem execução, uma regra escrita a partir de um só caso visto), Q206 uma lacuna que nenhum passo cobria (os testes que o código de uma linha quebra), Q207 os portões de um lote, que um piloto de uma linha não podia mostrar. Cada chamada sobre uma pergunta custou cerca de 145.000, com estimativa de 100.000 para três delas.

**Qual passo fez os defeitos achados desde então.** Doze escapes: seis em cartões que o orquestrador escreveu (o comando de R1, a entrada de scratch de T1, a lista de itens de I1, os testes de TA2, as falhas de base de TA3 e IA), três no meu texto (o domínio da referência de uma linha, os behaviors de uma linha, a regra de Q202), um numa ferramenta, um em linhas de deviation, uma lacuna de verificação. Todo escape de cartão foi uma afirmação que uma execução determina, escrita à mão; M68, M69, Q206 e M71 cada um transformou uma afirmação dessas em saída de ferramenta com uma verificação antes da criação. Os meus foram cada um uma lista ou domínio escrito a partir do caso à vista, não de uma execução ou de todas as formas como a coisa alcança os portões; minha memória guarda o precedente (M63, "um motivo para reconferir").

**Decisão.**
1. *O valor do passo 3 vira 3,8 milhões* (`docs/parity/ferrum-state/plan.md` passo 3), do que rodou e do que resta, com uma chamada do consultor orçada para o lote B (a que o item 1 já nomeia) e uma chamada de pergunta única orçada em 150.000. O passo fica abaixo de 1,5 vez de `docs/workflow/README.md` §5 com esse valor, então nenhuma pergunta de stop-loss surge; as chamadas do lote B são medidas por E159.
2. *Um piloto tem a forma das execuções que representa* (`docs/workflow/README.md` §1, "Crates and stages"): onde um plano roda unidades em lotes, o piloto é um lote de duas ou mais.
3. *Expectativas resolvidas:* E152, E154 e E155 parciais (as linhas do ledger desta data dizem o que veio e o que continua aberto). A cláusula de E132 sobre workers não está resolvida: V1 passou sua linha de relatório perto do fim e sua nota não diz se terminou com o balanço.

**Por quê.**
- *Por que revisar o valor em vez de levantar um stop-loss.* O valor foi escrito antes de as perguntas do lote A poderem ser listadas (Q182: um valor escrito antes de sua entrada ser listada é um palpite, corrigido a partir da entrada). As chamadas compraram correções que valem para o lote B e para o `ferrum-view` (row-gate, os scripts escritos sob um patch, a regra da linha substituída), então não são desperdício a parar; o que estava errado era o preço.
- *Por que a regra do piloto.* Q207 era uma pergunta que só várias linhas num lote levantam (o commit de uma linha com linhas posteriores adotadas e não codificadas). O piloto de uma linha não podia levantá-la, então ela surgiu no meio do lote, depois de `run.sh` ter lido seus portões à mão. Pilotar um lote move a mesma pergunta para a revisão do piloto, onde o plano deve mudar. O custo é uma segunda unidade no piloto, que roda de qualquer modo.
- *Por que nenhuma mudança na leitura do consultor.* Cada chamada de pergunta única lê a seção de delta do plano (cerca de 35.000 bytes), o design e os registros do crate de que precisa; E147 mede as listas no fim do delta, e nada aqui mostra uma leitura que nenhuma decisão usou.

**Perdido.** *Uma pergunta de stop-loss sobre o passo 3:* o passo não passa de 1,5 vez seu valor corrigido, e nada se decidiria que esta revisão não decida. *Agrupar as perguntas do consultor de um lote numa chamada:* elas surgiram uma depois da outra (Q205 antes do cartão do implementer, Q206 da execução de TA2, Q207 dos portões), cada uma bloqueando o passo seguinte.

**Confiança.** Alta no valor como aritmética; média em o lote B precisar de uma só chamada. **Reabre.** O lote B precisando de mais de uma chamada do consultor antes da sua chamada de fechamento (E159).

## 2026-12-13 · A revisão do método no segundo 1.000.000 de tokens do passo 3 do delta de melhorias do `ferrum-state`; M74

**Pergunta.** A revisão no limite do passo depois de 1.268.800 tokens de execuções de workers desde a última (verifier VA 286.727; RB 236.414; RB2 260.519; RB3 183.172; TB1 191.992; RB4 109.976), conduzida pela chamada sobre Q218 e Q219 (`docs/workflow/README.md` §7 item 2). As referências do lote B passaram por quatro execuções de spec-auditor e quatro chamadas do consultor. M72 a M75 estavam na fila para a chamada de fechamento, e se tomar alguma agora era minha decisão.

**Para onde foram os tokens.** O lote B gastou 1.630.114 tokens até RB4. Desses, 790.081 foram para as referências de cinco linhas (RB a RB4) e 648.041 para três chamadas do consultor, antes desta. As referências do lote A custaram 191.008 em duas execuções e uma chamada de 210.184. Os defeitos que fizeram cada execução depois de RB foram estes: Q211 (os patches de RB alcançaram entrada que D12 exclui), Q213 (o `better` de `.016` lido só dentro do documento), Q216 e Q217 (o domínio declarado por dois exemplos), e Q218 e Q219 (meu próprio texto de referência e a redação da minha regra). Todos foram feitos numa chamada do consultor ou na regra de referência que ela escreveu, e todos foram achados pela execução seguinte do spec-auditor do cm6 ou pela lista mostrada. O passo produtor era meu, e o passo que os achou funcionou.

**Decisão.**
1. *E159 é refutada, e o valor do passo 3 vira 5,6 milhões* (`plan.md` passo 3). É computado dos 4.350.170 tokens que rodaram e das cinco execuções e chamadas que restam. E163 o mede, sem nenhuma chamada do consultor orçada entre esta chamada e a de fechamento.
2. *O autor de uma referência roda uma chamada por valor lido e por classe de D12, antes de commitar* (`docs/workflow/README.md` §1, e `plan.md` passo 3 item 1 para o `ferrum-state`). É a sonda que RB4 rodou (`outside.ts`), que achou Q218. Vai na regra geral porque as primeiras referências do `ferrum-view` serão escritas a partir dela.
3. *M74 é decidida agora.* `tools/check_refs.py` ganha `PYDUP`: um arquivo de `tools/` ou `.claude/hooks/` que define um nome de função ou classe de nível superior duas vezes, atribui um nome que também define, ou não analisa. O orquestrador já roda essa checagem no que escreve, então a duplicata é achada antes de a ferramenta rodar. Foi testada numa cópia de `impl_check.py` com o `shown` de M74 acrescentado (três achados), e num arquivo que não analisa (um achado). A árvore dá 0 achados. E164 o mede.
4. *M72, M73 e M75 ficam com a chamada de fechamento.* Nenhuma bloqueia o lote B. A linha de M72 é corrigida pelo cartão do implementer, o relatório de M73 é devido no fim do delta, e `run4.sh` guarda um arranjo que funciona para M75. Decidi-las agora leria seus arquivos duas vezes.
5. *M76 é levantada*, para a chamada de fechamento junto com M75: o stop-loss de uma terceira rodada ou uma terceira falha foi passado duas vezes no lote B.

**Por quê.**
- *Por que revisar o valor em vez de parar o passo.* O que resta é os testes, o código, o verifier e os portões do lote, orçados a partir de execuções do mesmo tipo. As referências convergiram: as duas perguntas de RB4 não mudaram nenhum patch. Uma chamada de stop-loss não decidiria nada que esta não decida.
- *Por que M74 agora.* Um nome redefinido com a mesma assinatura faria uma checagem rodar outro código e passar em silêncio. É um erro que ninguém veria, que é o caso em que uma ferramenta compensa seja qual for a contagem (`docs/workflow/evolution.md` §5 "Weigh it"). A checagem é uma varredura AST dentro de uma checagem que já roda a cada escrita. Custou uma edição e dois testes, e os passos de fechamento do lote B ainda editam ferramentas (`RUN_ROWS` de `oracle_patch.py`).
- *Por que a sonda vai para o autor e não para uma ferramenta.* Construir uma chamada que alcança as linhas mudadas com um valor fora do domínio precisa de um objeto construído e de uma leitura do código do cm6 (`outside.ts` e `built.ts` de RB4 têm cerca de 20 linhas cada). A ferramenta já guarda o que tem consequência para a prova: a lista mostrada falha uma fixture movida só em chamadas deixadas de fora.

**Perdido.**
- *Uma pergunta de stop-loss sobre o passo 3.* Não decidiria nada que esta revisão não decida.
- *Um hook em Edit e Write de uma ferramenta, em vez de `check_refs`.* Uma edição de shell (um heredoc, `sed`) não o dispara, e o orquestrador edita ferramentas assim também. `check_refs` vê o arquivo seja o que o escreveu.
- *Tomar M75 agora.* Não mudaria nada de que os portões por linha do lote B precisam.

**Confiança.** Alta no valor como aritmética e em `PYDUP` (ambos testados). Média em a regra da sonda fechar a classe: ela pegou a classe uma vez (RB4). **Reabre.** Um escape de domínio numa referência commitada depois desta data (E162). Um nome redefinido que `PYDUP` não relatou (E164).

**Texto que obriga.** O valor e o item 1 do passo 3 de `plan.md`; `docs/workflow/README.md` §1 "The reference of an adopted improvement"; `tools/check_refs.py` `PYDUP` e sua linha em `tools/README.md`; `docs/workflow/questions.md` (M74 removida, M76 acrescentada).

## 2026-12-13 · M77: os itens que uma mudança alcança por uma closure ou um trait object vêm do grafo

**Pergunta.** M77 (`docs/workflow/questions.md`): `state.imp.012` muda o combine da facet `tabSize`, uma closure dentro do inicializador do static `BUILTINS` (`crates/ferrum-state/src/facet.rs:127-128`), que uma facet chama por `Box<dyn CombineFn>` (`:255`). `conf_check g6 --row` semeava o grafo de chamadas só a partir de spans de `fn` e imprimia uma lista vazia, então o passo 3 item 3 do plano (a lista da ferramenta, nunca à mão, M69) e o "toda linha `replaces` adotada é nomeada" de `g6` não podiam valer ao mesmo tempo. A correção do orquestrador 3fe5ab7 fez falhar uma linha tocada não vazia fora de toda função.

**Decisão** [alta na regra do grafo e na semeadura; média-alta no escape para uma linha que nenhum corpo guarda].
1. *Uma linha tocada semeia o corpo MIR mais interno que a guarda*, uma closure incluída, uma no inicializador de um static também: `mir_graph` já dá esse corpo (`site_node`, o que `panics --reach` usa), então `g6_reach` o pergunta em vez do `fn` envolvente.
2. *Uma chamada de um método próprio de um trait object alcança todo impl desse método no crate* (`<dyn FacetOps as FacetOps>::combine`), como uma chamada num parâmetro de tipo já faz. Medido em 3fe5ab7: o crate faz 8 dessas chamadas, todas em `dyn FacetOps`, e nenhuma foi resolvida, então nada alcançava `TypedFacet::combine`, e por ele nenhuma closure de combine.
3. *O que não semeia nada é dito.* Uma linha em branco, de comentário ou `use`, uma linha `.rs` num módulo `#[cfg(test)]` ou `__test`, e um arquivo sob `src/` que não é `.rs` não semeiam nada. Um hunk que remove código semeia o corpo que guarda as duas linhas ao redor, senão é impresso (seus chamadores também mudaram, ou o build falha). Uma linha de código que nenhum corpo guarda (um `const`, um campo, um atributo) falha a menos que `unmarked.txt` a liste como `src/<file>:<line> - <reason>`, que o verifier lê. Um corpo tocado que nenhuma função pública alcança falha: ou é morto ou é uma chamada que o grafo não resolve, e qualquer um é um achado.

**Por quê.**
- A pergunta não é "como uma chamada indireta conta" mas "quais chamadas públicas podem mostrar a diferença", que é um fato do código. O grafo já guarda closures e resolve chamadas `dyn Fn` por assinatura; só faltavam a semeadura e uma classe de chamada. Com ambas, o combine de `tabSize` é alcançado por 24 funções públicas: `EditorState::create`, `from_json`, `Transaction::state` e `reconfigured`, que podem mostrar a recusa, e outras que leem uma facet de um state já construído, mais `Facet::define`, `Facet::from` e `StateField::define`, que forçam os built-ins e assim nomeiam a closure. O implementer julga cada uma, como M69 pede: uma linha, ou um motivo em `unmarked.txt`. Essa é a superaproximação que M69 escolheu contra uma lista à mão que estava errada duas vezes.
- 3fe5ab7 fechou o passe silencioso mas teria falhado o portão de toda linha na sua própria linha `cm6 deviation:` (um comentário de documentação é uma linha não vazia fora de toda função), numa linha `use` e em `src/README.md`: testado numa linha de documentação semeada para `state.imp.002` e em 18c511e, 43 falsos achados ali (escape do ledger de 2026-12-13, classe tool). A regra aqui mantém seu ponto (nada que uma mudança toca é deixado de fora em silêncio) sem esses.
- Testado em 2026-12-13 em dados reais: as sementes de M77 em `make_categorizer`, `from_json` e `PartialCursor` dão as listas que o orquestrador registrou; o teste de M69 dá seu resultado de novo (em 6c79c13 falha só em `try_find_column`, em 18c511e passa com os mesmos cinco); nos commits de código do lote A 4f96503, 0d62eec, 1f8a0d6 e 4a28aa6 a execução das linhas não acha nenhum item público que lhes faltava; um `const` mudado falha, e passa listado; `panics --reach` em 3fe5ab7 imprime a mesma saída com a nova regra e sem ela.

**Perdido.** *Um cartão listando à mão os itens de `.012`* (o único outro caminho da pergunta): o erro que M69 removeu. *Semear um inicializador de static como um todo, com uma aresta de toda função que lê o static:* `BUILTINS` é lido pela maior parte do crate, e ler a definição de uma facet não chama seu combine. *Resolver qual closure um `dyn CombineFn` guarda:* o grafo precisaria de fluxo de dados, por uma precisão que só encurta uma lista cujos itens extras custam cada um uma linha de julgamento. *Falhar em toda linha fora de um corpo sem escape:* um novo campo ou variante de `Error` bloquearia um portão sem nada a corrigir.

**Confiança.** Como marcada. O escape para uma linha que nenhum corpo guarda é o único lugar onde uma mão ainda nomeia alcance (os usuários de um `const` não estão no MIR, que embute o valor); nenhuma linha do lote B é conhecida por mudar um. **Reabre.** Um item público que mostra a diferença de uma linha e falta na lista da ferramenta (E165); uma linha cuja lista o cartão teve de editar; uma mudança de `const` ou campo cujo motivo em `unmarked.txt` o verifier ache errado.

**Texto que obriga.** `tools/conf_check.py` (`touched_lines`, `unbuilt_lines`, `g6_reach`) e `tools/mir_graph.py` (`resolve`), suas linhas em `tools/README.md`; `docs/parity/ferrum-state/plan.md` "Improvement delta" passo 3 item 3. Medido por E165.

## 2026-12-13 · A revisão de M77: `panics --reach` entra nos portões de cada commit de código

**Pergunta.** Achada ao testar a regra do grafo de M77, levantada por ninguém: o delta ainda confere estaticamente que toda função pública que alcança um panic o declara? `.012` acrescenta um panic (`Invalid tab size 0`) que as funções públicas alcançam só pelo combine de `tabSize`.

**Decisão** [alta]. A partir do lote B, `conf_check panics --reach` roda em cada commit de código ao lado de `conf_check panics` (plano passo 3 item 4). O implementer do lote B primeiro o faz passar na sua base, num commit antes do commit de código de `.016`, a partir da saída da ferramenta ali.

**Por quê.**
- `conf_check panics` registra só os panics que os testes e o replay levantam; `panics --reach` é a metade estática (E73), que a conformidade rodou, e nenhum portão do delta o nomeia. Em 3fe5ab7 falha: 15 pares abertos em `is_control`, `is_uax_boundary` e `cluster_break` de `crates/ferrum-state/src/char.rs` (acrescentados por `.001`), duas linhas de `conformance/panics-unreached.txt` nomeando `ChangeSet::iter_changed_ranges` (removido por `.019`), e três pares listados em `inserted_text` que não estão mais abertos (escape do ledger de 2026-12-13, classe check gap). Cada um é um `# Panics` que o piloto ou o lote A deixou sem declarar, ou uma linha obsoleta; a execução leva 16 segundos.
- Com a regra do grafo de M77 o panic do combine será alcançado de `EditorState::create` e das outras funções que computam facets, então a checagem vê o panic que `.012` acrescenta onde um teste pode não levantá-lo (`from_json`, `update`).

**Perdido.** *Deixar para o veredicto redeclarado do passo 4:* as sobras de três linhas e a nova se encontrariam ali, depois do verifier, sem ninguém guardando a mudança que fez cada uma. *Uma rodada de correção agora, antes do implementer:* o implementer já guarda a documentação do crate para o lote B, e as sobras são linhas de documentação.

**Confiança.** Alta. **Reabre.** Um par que `panics --reach` relata e que `# Panics` não consegue declarar com verdade e nenhum motivo lista (uma aresta do grafo que não é uma chamada).

**Texto que obriga.** `docs/parity/ferrum-state/plan.md` "Improvement delta" passo 3 item 4.

## 2026-12-13 · M78 e M79: as chamadas que código fora do crate faz são arestas do grafo, e os throws de um patch são listados antes dos testes

**Perguntas.** M78: `conf_check g6 --row` falhou "todo corpo tocado é alcançado por uma função pública" em corpos que só o std ou uma dependência chama: o inicializador do static `BUILTINS` (`.012`, f3805cd) e os impls `Serialize` das views privadas por trás de `as_json` (`.018`, 859fda0). M79: cinco divergências do replay do piso do lote B (F0210 de `.012`; F0186, F1408, F1411, F1412 de `.021`) eram o mapeamento de erros do replayer, que nenhum commit de código consegue limpar, e foram achadas só nos commits de código.

**Decisão M78** [alta nas regras do grafo, testadas; média no alcance da regra do construtor para crates posteriores].
1. *O que código fora do crate chama é uma aresta do que faz acontecer* (`tools/mir_graph.py`). Uma leitura de um static (o `const {allocN}` do MIR, cuja alocação o nomeia `(static: NAME`) é uma aresta para o static, cujo corpo nomeia seu inicializador. Um método de um impl de um trait definido fora do crate é um `entry` quando seu tipo self é público: qualquer chamador que guarde um valor o chama por um operador, formatação, um `for` ou serde, então `g6 --row` o conta como público. Num tipo privado ele é alcançado de todo corpo que constrói um valor do tipo.
2. *`impl_types` termina um bloco fechado na linha do seu cabeçalho ali* (`impl Eq for Text {}`). Ele dava o bloco seguinte a esse, então `Deref for Facet`, `Display for Text` e o impl inerente de `Compartment` eram lidos como `Eq`, e chamadas a eles não resolviam.
3. *Um static é um portão interno de `panics --reach`* (`src/<file> <site> <STATIC> - <reason>`): com a aresta de leitura, todo leitor de `BUILTINS` alcança os combines que seu inicializador chama sem valores. Uma linha fecha os 10 pares.
4. *O que muda nos portões do lote B*, testado em 2026-12-13 em cada commit de código com as ferramentas do HEAD contra as ferramentas de antes: `.018` passa, sua lista inalterada (2); `.012` alcança seu inicializador e lista mais quatro funções (`Facet::of`, `compute`, `compute_n`, `StateField::init`, por `new_id`), e `panics --reach` seis pares abertos, em f3805cd, 299d039 e 859fda0; as quatro linhas de `conformance/delta/imp012/unmarked.txt` e a linha `src/facet.rs - BUILTINS` de `panics-unreached.txt` são escritas neste commit, e ambos os portões passam em f3805cd com elas; `.016` lista `TextIntoIter::next`, que o grafo antigo perdia (`for s in cursor` chama `TextIterator::next(0)`); `.002`, `.021`, as listas do piloto e do lote A não mudam.
5. *`TextIntoIter::next` é do implementer julgar* (M69: uma linha ou um motivo, escrito a partir de sondas no cm6 simples e com patch de um `for` sobre cada cursor que `.016` muda), num commit depois de 6772b10. O `run.sh` do lote B copia `conformance/delta/imp*/unmarked.txt` do HEAD para cada worktree, acrescenta a linha `src/facet.rs - BUILTINS` do HEAD às cópias de `panics-unreached.txt` em `.012`, `.021` e `.018`, e, se o julgamento for uma linha de documentação, aplica o diff desse commit ao worktree de `.016`.
6. *`panics --reach` conta os entries na chamada de fechamento*, não agora: testado em 8f168f6, seis chaves são compartilhadas (vários impls `From` de um tipo) e precisam de uma forma de chave, e um par aberto aparece (`assert_char_boundary` por `TextIntoIter::next`). Texto que obriga: a chamada de fechamento do passo 3 de `plan.md`.

**Por quê.** A falha foi a checagem fazendo seu trabalho: um corpo tocado que nada alcança é morto ou é uma chamada que o grafo não resolve, e essas eram chamadas que o MIR não mostra. O precedente de M77 vale: um grafo que perde uma chamada é corrigido no grafo, nunca por uma lista à mão. As duas classes são de onde a chamada vem (a primeira leitura de um static; um operador, um `for` ou um genérico de uma dependência num valor do tipo do crate), então a aresta vai de lá. Contar um método de trait estrangeiro num tipo público como público está certo nos seus próprios termos: `==`, `format!` e `for` são chamadas da API. Também achou uma lacuna silenciosa (`TextIntoIter::next` para `.016`), a classe de erro que E165 vigia.

**Perdido.** *Levantar a checagem para esses corpos* (uma linha de `unmarked.txt` por corpo): esconderia a aresta perdida e toda função pública atrás dela. *Largar as arestas do inicializador para suas closures* para manter curta a lista de `.012`: as closures que ele nomeia são chamadas (`define_with_id` chama cada uma sem valores), e uma aresta a mais custa uma linha, uma a menos é silenciosa. *Entries em `panics --reach` agora*: uma forma de chave e um par julgado, num portão cuja última execução neste lote é a da chamada de fechamento.

**Decisão M79** [alta]. `tools/oracle_patch.py <crate> throws <row>…` lista, só de dados commitados, cada throw que o patch acrescenta, remove ou muda, em cada lugar da saída; `improve` o imprime no seu fim. A regra (`docs/workflow/README.md` §1, "The reference of an adopted improvement"): o cartão do replayer de um lote nomeia cada linha a partir dessa saída e faz o mapeamento antes dos testes, com um teste do replayer que passa cada mensagem com patch pelo seu mapeamento. Testado nas dez linhas adotadas: lista as cinco fixtures e `state:F1409`, e os dez de `.019`, que o cartão do replayer do lote A fez; nada para as outras sete.

**Por quê.** Se uma divergência é do replayer é determinado por dados: o erro com patch contra o simples. A falha foi uma lista escrita a partir do caso à vista (meu plano nomeou a sombra `Partial` e as linhas substituídas para o lote B, não os throws). É a classe que minha memória já guarda, e a correção é a saída da ferramenta no cartão (M71).

**Perdido.** *Um replay do piso que pergunta quais divergências o código limpa*: precisa da mensagem do Ferrum antes de seu código existir; a mensagem com patch é essa mensagem (D13), então os dados bastam.

**Reabre.** M78: um item público mostrando a diferença de uma linha fora da lista da ferramenta (E165), ou uma aresta de um build que faz uma lista que nenhum leitor consegue julgar. M79: uma divergência num commit de código que é do replayer (E167).

**Texto que obriga.** `tools/mir_graph.py`, `tools/conf_check.py` (`impl_types`, `g6_reach`, `panic_reach`), `tools/oracle_patch.py` (`throws`), suas linhas em `tools/README.md`; `docs/workflow/README.md` §1; a chamada de fechamento do passo 3 de `docs/parity/ferrum-state/plan.md`; `conformance/delta/imp012/unmarked.txt`, `conformance/panics-unreached.txt`; `docs/workflow/questions.md` (M78, M79 removidas).

## 2026-12-14 · A última parte de M78: `panics --reach` conta os entries, com uma chave própria

**Pergunta.** M78 (2026-12-13, item 6) deixou uma parte para a chamada de fechamento do passo 3 do `ferrum-state`: `conf_check panics --reach` ainda contava só funções `pub` como públicas e recusava todo ponto de panic dentro de um impl de um trait que o crate não define, enquanto `g6 --row` já contava os entries de `mir_graph` (um método de um impl de trait estrangeiro num tipo público) como públicos. Testado em 8f168f6, contá-los deu seis chaves compartilhadas por vários impls (`From`, `Display`, `Debug` num tipo) e um par aberto.

**Decisão** [alta].
- *Entries são públicos em `panics --reach`*, como em `g6 --row`. `==`, `format!`, um `for` e serde os chamam em qualquer valor que um chamador guarde, então um panic alcançado por um deles é alcançado da API.
- *Sua chave é `<Type>::<Trait with its arguments>::<name>`* (`Text::PartialEq::eq`, `Text::From<&str>::from`), para todo método de um impl de trait estrangeiro, entry ou não. É chaveada por nomes, como M44 pede, e dois impls de um trait num tipo diferem pelos seus argumentos.
- *A recusa de um ponto dentro de tal impl sai.* Um ponto ali é alcançado pelo seu entry (um tipo público) ou dos corpos que constroem seu tipo privado (as arestas de M78), então é conferido como qualquer outro.
- *Uma linha de `conformance/panics-unreached.txt` é renomeada* (o portão interno `Text::eq` agora é o par público `Text::PartialEq::eq`, mesmo motivo), e *uma é acrescentada*: `assert_char_boundary` por `TextIntoIter::Iterator::next`. Essa função move seu cursor só com `next(0)`, num cursor cujos limites são fronteiras e cujas chamadas anteriores retornaram. Sondei: 2.164.544 cursores de `iter`, `iter_range` e `iter_lines` sobre 342 documentos de "a", "é", "😀" e quebras, cada um depois de duas chamadas `next(skip)` de -3 a 5 que retornaram, depois coletados por um laço `for`. Houve 0 panics.

**Por quê.** Uma função contada como pública só em uma de duas ferramentas que percorrem o mesmo grafo é uma lacuna: `panics --reach` nunca perguntaria se `Display for Text` ou `==` declara um panic que alcança. A chave por trait e argumentos é a menor forma que é única e legível sem um número de linha. O par listado é um julgamento sobre código, mas determinado por uma sonda que roda; uma execução de implementer por uma linha teria lido o mesmo código para escrever o mesmo motivo.

**Perdido.** *Manter `Type::name` e acrescentar `#k` para duplicatas*: o número dependeria da ordem dos impls num arquivo, então uma edição acima dele mudaria qual impl uma linha nomeia, o que M44 removeu. *Declarar o par sob `# Panics` de `TextIntoIter::next`*: o texto declararia uma condição que nenhuma entrada satisfaz.

**Testado.** Em 6cfc71a com a mudança: toda chave distinta; a linha antiga com chave `Text::eq` falha como "no fn has this name", e passa renomeada; a execução termina com "checks passed" uma vez que o par é listado (12 s).

**Confiança.** Alta. **Reabre.** Um ponto num impl estrangeiro que um teste levanta e o grafo não alcança (a comparação de `sites.jsonl` de `panics` o imprime); uma chave ainda compartilhada.

**Texto que obriga.** `tools/conf_check.py` (`panic_reach`), `tools/README.md` (linha de `tools/mir_graph.py`), `docs/parity/ferrum-state/conformance/panics-unreached.txt`.

## 2026-12-14 · M76: rodadas de uma saída contadas a partir de dados

**Pergunta.** No lote B, o stop-loss de uma terceira rodada foi passado duas vezes sem parar. Quatro execuções do spec-auditor (RB a RB4) refizeram uma saída, sem pergunta de método levantada na terceira. `handoff` falhou seis vezes seguidas num commit em `run4.sh`. A regra é texto no workflow e na skill do orquestrador, e nada marca uma rodada.

**Decisão.**
1. *Rodadas da saída de uma execução.*
   - Toda seção `## ` de um cartão guarda `**Redoes:** none`, ou `**Redoes:** <o passo do ledger da execução cuja saída esta execução refaz>`.
   - Toda linha `step` do ledger carrega `redoes=` com o mesmo valor. `ledger.py add step` recusa uma linha sem ele, ou uma que não nomeia nenhum passo do crate.
   - `card_check` segue a cadeia `redoes` pelo ledger. Falha uma seção que é a terceira execução de uma saída (ou posterior) a menos que a seção nomeie sua pergunta de método, `**Stop-loss:** M<n>`, e essa pergunta exista.
2. *A terceira falha de uma checagem numa unidade.* Nenhuma checagem é acrescentada. As seis falhas foram uma árvore construída num commit antigo, e M75 remove essa causa. Um hook não consegue contá-las: os portões rodaram de scripts em segundo plano, cuja saída chega à sessão como um aviso que nenhum evento de hook carrega. A regra continua do orquestrador (`docs/workflow/README.md` §5).

**Por quê.**
- O precedente de M46: uma regra que deve obrigar uma sessão em andamento é uma checagem na escrita, não texto. O orquestrador reconhece uma repetição sem esforço, já que escreve o cartão *porque* uma saída estava errada. O que falhou foi contar, ao longo de quatro chamadas do consultor e uma compactação.
- Uma linha exigida move a contagem para uma ferramenta que o orquestrador já roda antes de toda criação. O orquestrador não pode esquecer a linha: a checagem falha sem ela. "none" escrito falsamente seria um ato deliberado.
- A cadeia vive no ledger, não nos cartões, porque a seção de uma execução incorporada sai do cartão (M64). O ledger é o único arquivo que guarda toda execução.
- Para as falhas, conferi `mirrors/claude-code-docs/en/hooks.md` "PostToolUseFailure". Ele dispara para uma chamada Bash em primeiro plano que sai com código diferente de zero, com `Exit code N`. Um comando em segundo plano retorna no seu lançamento. Então um hook contaria as falhas baratas em primeiro plano e perderia as longas execuções de portões, onde estava o desperdício. Não construí um hook que perde o caso para o qual serve.

**Perdido.**
- *Inferir rodadas do histórico de cartões* (mesmo papel, caminhos de escrita sobrepostos). Linhas diferentes escritas por execuções sucessivas de um papel se sobrepõem nos seus caminhos (`raw/improvements.jsonl`), então dispararia em execuções que não refazem nada.
- *Uma frase na skill.* É a falha de M46.
- *Um hook de falha em primeiro plano.* Explicado acima.

**Testado.** 2026-12-14, no cartão de RB4 em 615df32, com RB2 → RB e RB3 → RB2 postos numa cópia das linhas do ledger:
- sem a linha, `card_check` falha;
- com `**Redoes:** <o passo de RB3>`, conta a execução 4 e falha sem `**Stop-loss:**`;
- com `**Stop-loss:** M76`, passa;
- sem cadeia no ledger, conta a execução 2 e passa.

`ledger.py add step` recusou uma linha sem `redoes` e uma que nomeia nenhum passo, e o ledger ficou sem mudança.

**Confiança.** Alta para rodadas de um cartão. Média de que cobre todo laço de checagem e correção: um laço que o próprio orquestrador roda, sem worker, não tem cartão.

**Reabre.** Uma terceira rodada de uma saída alcançada sem uma linha `Stop-loss:` (um `none` falso, ou uma cadeia quebrada por um `redoes` faltando numa linha antiga), ou um laço sem cartão que passa três rodadas.

**Medida.** E169.

**Texto que obriga.** `tools/card_check.py` (`redo`), `tools/ledger.py` (`add step`), `tools/README.md` (suas linhas), `docs/workflow/README.md` §5 "Stop-loss".

## 2026-12-14 · M75: um portão num commit mais antigo roda numa árvore que uma só ferramenta faz

**Pergunta.** Um portão rodado de novo num commit antigo roda num worktree desse commit guardando as ferramentas do HEAD. `run4.sh` falhou seis vezes seguidas. Quatro das falhas vieram do que a árvore não tinha: `.harness/`, `mirrors/<source>/`, e um registro mais novo que a ferramenta leu. Cada falta foi achada por uma execução falhada de onze minutos. O `run.sh` do lote B copiou o mesmo arranjo como uma função de shell.

**Decisão.** `tools/at_commit.py <commit> <dir> [--carry <path> ...]` faz a árvore. É esse commit, com:
- as `tools/` do HEAD;
- cada entrada ignorada pelo git de `.worktreeinclude`, ligada à cópia da árvore principal;
- cada registro mais novo que o portão lê, dado por `--carry`.

Falha, antes de qualquer portão rodar, quando uma entrada está ausente da árvore principal, quando um caminho carregado está ausente, ou quando `<dir>` é uma árvore de outro commit. `docs/workflow/README.md` §5 "Tools before agents" o nomeia para todo portão rodado num commit que não é o HEAD. Os scripts do lote A e do lote B ficam como rodaram: são registros.

**Por quê.**
- As quatro faltas são dados. Cada uma está ou na lista que o Claude Code já copia para os worktrees que cria (`.worktreeinclude`, M59) ou num registro que o próprio comando do portão lê. Uma ferramenta que lê essa única lista e a confere antes da execução transforma falhas de onze minutos numa recusa em um segundo.
- Cada delta posterior rodará portões nos seus commits de código (o `row-gate` de Q207), então o arranjo seria de outro modo reescrito por todo script.
- As outras duas falhas eram defeitos de ferramenta (`oracle_patch patched`, `check_refs`), corrigidos em 2026-12-13. Nenhuma árvore as teria evitado.

**Perdido.**
- *Uma opção de cada ferramenta nomeando o commit a fazer checkout no lugar da raiz.* Muda o tratamento de raiz de toda ferramenta, e os testes de toda ferramenta, por um arranjo que vive melhor num só lugar.
- *Deixar a função de shell nos scripts.* Essa é a cópia que derivou entre `run3.sh`, `run4.sh` e `run.sh`.

**Testado.** 2026-12-14, em e4d8261 (o último commit de código do lote B), com `--carry` do README de conformidade. A árvore ligou `.harness`, `mirrors/cm6`, `mirrors/lezer` e `mirrors/marijn`, e `conf_check tests` do HEAD rodou ali e achou as mesmas linhas obsoletas que no HEAD. Um reuso do diretório em 6cfc71a, e um `--carry` de um caminho ausente, cada um falhou antes de qualquer coisa rodar.

**Confiança.** Alta de que remove as quatro faltas. Média nos registros: qual registro mais novo um portão lê num commit antigo continua sendo do autor do script nomear. Um `--carry` faltando aparece como um portão falhado, não antes dele.

**Reabre.** Um portão num commit antigo falhando por algo que a árvore não tem e que nem `.worktreeinclude` nem `--carry` puderam nomear.

**Medida.** E170.

**Texto que obriga.** `tools/at_commit.py`; `tools/README.md` (sua linha); `.worktreeinclude` (seu cabeçalho); `docs/workflow/README.md` §5 "Tools before agents".

## 2026-12-14 · M72: o `src/README.md` de um crate é gerado e conferido, nunca editado à mão

**Pergunta.** Um fato mudado num comentário de documentação (a versão Unicode dos clusters, 4099bc6) continuou declarado do jeito antigo em `crates/ferrum-state/src/README.md`, e só a leitura de um verifier o achou.

**Decisão.**
- O arquivo é o que `tools/src_readme.py` gera a partir dos comentários de documentação, e ninguém o edita à mão.
- `src_readme.py --check` não escreve nada e falha com o diff quando o arquivo commitado difere.
- O implementer regenera o arquivo depois de qualquer mudança num comentário de documentação e o commita com essa mudança (`.claude/agents/implementer.md`, "Done means").
- `--check` roda em todo portão do código de um crate depois da sua entrega.

**Por quê.**
- Toda linha do arquivo é dado derivado: o parágrafo do módulo e cada linha são a primeira frase de um comentário de documentação. A deriva veio portanto de edições à mão, não de julgamento, e uma checagem de regenerar e comparar acha todo caso sem custo de agente.
- O teste confirma. Em 7ffb99c, `--check` imprime duas passagens escritas à mão que diferem dos seus comentários de documentação: o parágrafo do módulo `char` e a linha de `find_cluster_break`, ambas escritas em 6c79c13 (`state.imp.001`). Essas são a classe de M72, achadas onde um verifier não tinha olhado.

**Perdido.**
- *Uma comparação das linhas do README com os comentários de documentação por sentido.* O arquivo é gerado, então uma comparação exata é completa.
- *Texto só no cartão do implementer.* Essa é a falha de M46, e a checagem é o que obriga.

**Confiança.** Alta.

**Reabre.** Um fato que o README declara e que a primeira frase de nenhum comentário de documentação guarda.

**Texto que obriga.** `tools/src_readme.py` (`--check`); `tools/README.md` (sua linha); `.claude/agents/implementer.md` "Done means". O passo 4 do delta do `ferrum-state` regenera o arquivo, porque as duas passagens acima diferem agora.

## 2026-12-14 · M69 reaberta: as cláusulas de uma linha de deviation são lidas da execução, e a referência de uma função acrescentada nomeia seus contratos

**Pergunta.** Ninguém a levantou. M69 (2026-12-12) disse que reabre em "uma linha de deviation que o verifier ache errada com sondas listadas", e VB-1 é esse caso: a linha `cm6 deviation:` de `TextIterator::next` (7a8a0e5, `state.imp.016`) diz que o cursor reverso do cm6 "ignora um skip positivo antes do primeiro `next`", o que só vale onde o limite superior do intervalo é o fim do documento. O ledger registrou primeiro sua causa como "escrita a partir de casos cujo intervalo terminava no fim do documento". Sua expectativa, E153, vencia nesta chamada.

**O que rastreei.** Rodei de novo a própria sonda do implementer no cm6 simples (`python3 tools/oracle_patch.py ferrum-state run state.imp.016 --plain` no `p016.ts` de IB). Ela guarda o caso: `Text.of(["abcdef"]).iterRange(5, 2).next(2)` (seu rótulo D3) dá "cdef", onde o mesmo cursor com skip 0 (S2) dá "cde". Então o skip não é ignorado, e o cursor devolve "f", que fica depois de `to`. A causa registrada era uma suposição, o que M63 proíbe; corrigi a causa, classe e `recurs` do escape no ledger, com uma nota dizendo isso. A causa real: a regra de M69 pedia uma entrada por tipo onde o cm6 e o cm6 com patch diferem, e o implementer a tinha, mas nada pedia que cada cláusula sobre o cm6 fosse lida dessas saídas. A cláusula foi escrita a partir do código do cm6 (`min(skip, to - pos)` com `to - pos` no máximo 0 parece "ignorado"), contra a execução ao lado. Essa é a classe do escape do piloto (V1-2 a V1-5), que M69 devia ter fechado.

**Decisão** [média-alta].
1. *Cada cláusula é lida das saídas.* `.claude/agents/implementer.md` agora diz: o que a linha diz que o cm6 faz é lido das saídas, cláusula por cláusula. Uma cláusula sobre um tipo de entrada vale em todo caso desse tipo que o script roda, e o script varia todo limite e posição que a chamada lê. Uma cláusula que uma saída contradiz, ou que nenhuma saída mostra, não é escrita. A linha diz do cm6 só o que um chamador precisa para saber onde o resultado do Ferrum difere; o relato completo da aritmética do cm6 é o campo `cm6` da linha. O relatório põe cada cláusula ao lado dos seus casos e suas duas saídas.
2. *A referência de uma função acrescentada nomeia seus contratos.* `docs/workflow/README.md` §1: a referência de uma melhoria que só acrescenta nomeia todo contrato que sua assinatura promete e que os valores que ela precisa igualar não conseguem mostrar, cada um sustentado por um teste escrito. O mutante de VB-3 (uma dica de tamanho errada no `Serialize` de `as_json`) sobreviveu porque a referência de `.018`, que escrevi no passo 2, nomeava só o texto JSON, e o texto JSON ignora a dica.
3. *E153 é refutada* na sua cláusula de linha de deviation; sua cláusula de lista de itens valeu, e sua cláusula de mutante valeu só porque os sobreviventes de VB-2 e VB-3 mostram contratos fora do `better` das linhas. E171 mede esta mudança.

**Por quê.**
- Uma linha de deviation é o que um desenvolvedor de aplicação lê como o contrato de uma diferença. Uma cláusula falsa ali passa todo portão: nenhuma ferramenta lê prosa contra o cm6, e só a leitura de um verifier a achou, duas vezes agora.
- A execução existia e contradizia a cláusula, então uma terceira regra pedindo execuções não mudaria nada. O defeito está no passo das saídas para a prosa. Duas coisas agem sobre ele: uma cláusula deve ser conferida contra as saídas antes de ser escrita, e quantas menos afirmações gerais sobre o cm6 uma linha faz, menos podem ser falsas. A linha de `TextIterator::next` guarda oito afirmações sobre a aritmética do cm6, que o campo `cm6` da linha já declara, verificado na referência.
- A listagem do relatório cláusula por cláusula faz a leitura do verifier uma comparação de cada cláusula com duas saídas, não uma rederivação.
- Uma checagem por ferramenta foi pesada: nenhuma ferramenta sabe se uma frase bate com uma saída. Um hook também não. O verifier continua sendo a verificação, e esta mudança torna sua leitura mais barata e o erro do produtor mais raro.

**Perdido.**
- *Linhas que declaram só o comportamento do Ferrum e o id da linha, nada do cm6.* Um chamador que porta código do cm6 precisa saber onde os resultados diferem. A condição da diferença fica na linha; a aritmética detalhada do cm6 não.
- *Reescrever toda linha do delta pela nova regra.* VB leu as quinze contra sondas e achou uma cláusula falsa. Trabalho terminado é reaberto onde há um defeito, e as outras catorze são verdadeiras.
- *Uma regra de que o test-writer teste os limites de D17 na aritmética de toda linha (VB-2).* O test-writer escreve antes do código e não consegue saber que 7a8a0e5 faria o recorte a única guarda de D17. A mutação no fim do lote o achou, que é seu propósito. Os testes são os de Q221.

**Confiança.** Média-alta. A regra age no passo que falhou, mas é texto que um agente lê, e sua forma anterior também era. E171 é a medida, e o verifier ainda lê toda linha.

**Reabre.** Uma linha de deviation escrita depois deste commit e achada falsa sobre o cm6.

**Texto que obriga.** `.claude/agents/implementer.md` ("A `cm6 deviation:` line of an improvement"); `docs/workflow/README.md` §1 ("The floor and what goes above it"). Medido por E171.

## 2026-12-14 · M73: uma página de benchmark ao lado do relatório de uma etapa que termina com o G8

**Pergunta.** O mantenedor pediu, em 2026-12-13, um relatório de benchmark ao lado do relatório do fim do delta (`dev/maintainer/instructions/2026-12-13-relatorio-de-benchmark.md`). Deve comparar o Ferrum com o cm6 e mostrar:
- onde o Ferrum é mais rápido por causa das melhorias;
- onde é mais rápido simplesmente por ser Rust nativo;
- onde é aproximadamente igual, e onde é mais lento.

Sugeriu um relatório com os dados antes do delta e um no seu fim, numa página "feita para ser olhada", com filtros ou campos bem divididos. Quando o orquestrador observou que os dois deviam ser medidos numa só sessão e mostrados lado a lado, concordou, e deixou o como para mim. Levantada pelo orquestrador como M73.

**Decisão** [alta na forma; média na faixa].
- *Uma página, três colunas, uma sessão.* O cm6, o Ferrum no piso (619f903, release 0.1.0) e o Ferrum no código do veredicto redeclarado são cronometrados um depois do outro, sozinhos na máquina, com os próprios benchmarks do G8. O cm6 e o Ferrum depois rodam duas vezes cada, e o Ferrum antes roda uma vez. A execução de 2026-12-04 do passo 5 (f) não é usada como "antes": foi feita em outro dia, e a diferença entre dias nunca foi medida.
- *Grupos, em 100n, o Ferrum depois contra o cm6:*
  - mais rápido por uma melhoria: o item da entrada está numa linha adotada, e seu tempo no Ferrum mudou contra o piso além da faixa, ou a entrada é nova no delta;
  - mais rápido como código nativo;
  - aproximadamente igual;
  - mais lento.

  Uma coluna separada diz se o delta mudou o tempo do Ferrum, para que uma lentidão que uma melhoria causou também apareça.
- *A faixa.* Dois tempos diferem quando sua razão fica fora de `max(1.25, 1 + 2s)`, onde `s` é a maior diferença relativa entre as duas execuções de qualquer lado nessa entrada. Uma diferença menor que um quarto não é uma que uma pessoa editando consiga sentir, e não sobrevive a uma troca de máquina. O dobro do ruído medido impede que uma entrada ruidosa seja classificada por acaso. E173 mede se o ruído é pequeno o bastante para a parte fixa decidir.
- *A página.* `tools/bench_report.py` escreve um arquivo HTML autocontido em português em `dev/maintainer/reports/`. Tem as contagens por grupo, depois uma tabela filtrável por grupo, módulo, item e linha, pesquisável e ordenável, e uma seção final sobre o que não mede: os itens que o G8 não cronometra, por classe de custo, e as condições das execuções. O orquestrador também a publica como uma página de artefato privada. A ferramenta é testada nos dados do passo 5 (f) antes de se confiar nela (`plan.md` "Improvement delta" passo 5).
- *Para toda etapa posterior que termina com o G8* (um veredicto de conformidade, um delta de melhorias ou de versão), a página faz parte do relatório (`docs/workflow/README.md` §6). O mantenedor pediu depois deste delta, e o que pediu para ver (o Ferrum contra o cm6, de propósito e por ser nativo) é a mesma pergunta em cada tal etapa. A ferramenta torna barato respondê-la.

**Por quê.**
- A intenção do mantenedor pede que todo ponto onde o Ferrum é melhor de propósito seja mostrado com evidência que roda. O G8 registra só expoentes de crescimento, e um leitor não vê neles nem onde o Ferrum é mais rápido nem por quanto.
- Medir antes e depois numa só sessão remove a diferença entre dias, que ninguém mediu, da comparação com que o mantenedor se importa: o que o delta mudou. Uma segunda execução de cada lado mede o ruído que resta, em vez de supô-lo.
- O agrupamento é computado de dados (os tempos, os itens das linhas), então é trabalho de ferramenta. O julgamento que ela não consegue fazer é por que uma entrada é mais lenta, e isso está no texto do relatório e nas decisões já registradas (Q144 para `to_json`).
- As entradas são as do G8, então nada novo é benchmarkado e a página declara o que deixa de fora. Estender o G8 a itens lineares é outra pergunta, sobre conformidade, e ninguém a fez.

**Perdido.**
- *Duas páginas, antes e depois, como sugerido primeiro.* Compariam execuções de dias diferentes. O mantenedor concordou com isso.
- *Uma tabela de texto no relatório.* O mantenedor pediu uma página fácil de olhar, e 242 entradas não leem bem como texto.
- *Uma faixa só do ruído.* Uma diferença de 3% entre duas execuções quietas é real mas nada significa para uma pessoa editando. O piso de 1,25 mantém a página sobre diferenças que importam.

**Confiança.** Alta na forma; média no valor da faixa, que E173 mede.

**Reabre.** A dispersão entre duas execuções de um lado acima de 0,125 em mais de um décimo das entradas; o mantenedor achando que a página não mostra o que queria.

**Texto que obriga.** `docs/workflow/README.md` §6; `docs/parity/ferrum-state/plan.md` "Improvement delta" passo 5. Medido por E173.

## 2026-12-14 · M81: uma execução escrita a partir do balanço de uma execução parada continua sua rodada

**Pergunta.** IQ (delta de melhorias do `ferrum-state`, passo 3, Q221 item 2) devia reescrever a linha `cm6 deviation:` de `TextIterator::next`, que IB escreveu e o verifier VB achou falsa numa cláusula (VB-1). IQ parou na sua linha de relatório com a linha não começada. Seu script e tabela ficam em `docs/parity/ferrum-state/conformance/delta/iq/`. O orquestrador escreveu o cartão de IQ2 a partir do balanço de IQ com `**Redoes:**` IQ, como §5 pede. `tools/card_check.py` contou IB, IQ, IQ2 como três execuções de uma saída e falhou o cartão como o stop-loss de uma terceira rodada. IQ2 deve rodar, e como uma execução nova depois de uma parada na linha de relatório deve ser contada?

**O que conferi.**
- *Para que servem os dois stop-losses.* A terceira rodada (M76, de W33) pega um laço de verificação e correção que não converge: uma saída é escrita, uma checagem a acha errada, é refeita, e de novo. A linha de relatório repetida (M62) pega uma execução cujo trabalho, não seu preço, está em dúvida: uma execução orçada de novo que estoura de novo.
- *O que aconteceu aqui.* IB escreveu a linha. VB a conferiu e achou VB-1. IQ é a correção: rodada 2. IQ não escreveu nenhuma linha, e nada conferiu nada entre IQ e IQ2. IQ2 faz os itens de IQ com o script e a tabela de IQ como dado. Ainda é a rodada 2. Contar IQ como uma rodada fez a ferramenta disparar um stop-loss por um laço que girou uma vez. Esta chamada é o custo dessa contagem, sem nada no trabalho da execução em dúvida.
- *O próprio IQ.* Passou da sua estimativa porque o cartão pediu que todo limite e posição fosse variado (M69 reaberta), e IQ enumerou 379.109 sequências nas duas referências antes de escrever. Esse é o trabalho que M69 pede, orçado baixo. A linha de relatório fez o que M62 a construiu para fazer: um balanço, e o trabalho mantido. Uma execução acima da sua estimativa não reabre nenhum valor (M62).
- *O segundo stop-loss não tinha dados.* "A segunda execução nova de um mesmo cartão alcança sua linha de relatório" era texto em §5 e na skill do orquestrador, e nada conseguia contá-la. M46 diz que uma regra que deve obrigar uma sessão em andamento é uma checagem onde a sessão escreve.

**Decisão** [alta].
1. *IQ2 roda como escrita, sem linha `Stop-loss:`.* Sua seção nomeia `**Redoes:**` o passo de IB (a linha na árvore ainda é a de IB) e `**Continues:**` o passo de IQ. `card_check` a passa como execução 2. Mudei essas duas linhas do cartão eu mesmo neste commit.
2. *Uma execução que faz os itens que uma execução parada deixou, a partir do seu balanço, continua a rodada dessa execução.*
   - Sua seção de cartão guarda `**Continues:** <o passo da execução parada>` e o próprio `Redoes` da execução parada.
   - Sua linha do ledger carrega `continues=`. `ledger.py add step` recusa um `continues` que não nomeia nenhum passo, ou cujo `redoes` difere do da execução parada.
   - `card_check` falha uma seção cujo `Redoes` difere do `redoes` da execução continuada.
3. *A linha de relatório repetida é contada dos mesmos dados.* Uma seção que continua uma execução que ela mesma continuou outra falha sem `**Stop-loss:** M<n>`. A redação de §5 vira "uma execução escrita a partir do balanço de uma execução parada alcança sua linha de relatório também". Essa é a leitura da razão de M62: a primeira parada diz que o preço estava errado, e uma execução orçada de novo a partir do balanço que para de novo põe o trabalho em dúvida.
4. *O achado de `card_check` numa terceira execução agora diz o que uma continuação escreve em vez disso.* Um achado ensina na escrita (M46). O orquestrador escreveu `Redoes: IQ` porque nada lhe disse que havia outra forma.

**Por quê.**
- Uma rodada é uma checagem entre duas saídas. Uma execução que não escreveu nada da saída não deu a nenhuma checagem algo para ler. Então uma "rodada" contada por ela mede paradas, não não convergência, e paradas têm seu próprio gatilho.
- Fazer `Continues` uma linha ao lado de `Redoes` mantém ambas as contagens como dados nos dois lugares que as ferramentas já leem: o cartão antes da criação, e o ledger, que guarda toda execução depois que sua seção de cartão sai (M64).
- Exigir o `Redoes` da execução continuada faz as duas linhas concordarem por construção. A contagem de rodadas continua o código de M76, sem mudança.

**Perdido.**
- *Escrever só `Redoes:` IB e nada mais.* A contagem de rodadas estaria certa. Mas o gatilho de parada repetida continuaria texto que nenhuma ferramenta lê, que é como a terceira rodada de M76 foi passada duas vezes.
- *Pular, na contagem de rodadas, toda execução cuja nota do ledger diz que parou na sua linha.* Uma execução parada pode ter escrito parte da saída, e uma nota é texto livre, então a ferramenta estaria analisando prosa.
- *Nomear `M81` como `Stop-loss:` de IQ2 para passar da checagem.* Isso registraria um stop-loss por um laço que girou uma vez, e o próximo cartão depois de uma parada encontraria a mesma contagem falsa.
- *Escrever a linha eu mesmo e o orquestrador aplicá-la (M61).* A linha de M61 foi uma decisão tomada de linhas. Esta linha declara fatos lidos de execuções. Esse é o trabalho do implementer sob M69, e seu relatório cláusula por cláusula é o que o verifier do passo 4 compara.

**Testado.** 2026-12-14, num worktree em c432262 com as ferramentas mudadas:
- o cartão de IQ2 como escrito (`Redoes:` IQ): execução 3, falha, e o achado nomeia `Continues:`;
- `Redoes:` IB com `Continues:` IQ: execução 2, passa;
- `Redoes: none` com `Continues:` IQ: falha;
- `ledger.py add step` aceitou uma linha com os dois valores de IQ2, e recusou `continues=` IQ com `redoes=none`, e um `continues` que não nomeia nenhum passo;
- um cartão continuando essa linha de teste (uma continuação de uma continuação): falha sem `Stop-loss:`, passa com `**Stop-loss:** M81`.

Os outros cartões do `ferrum-state` dão a mesma saída de `card_check` antes e depois da mudança.

**Confiança.** Alta de que a contagem está certa. Média de que o orquestrador escreve `Continues:` sem ser lembrado. O achado numa terceira execução agora lhe diz, e por isso um `Continues:` perdido custa uma edição de cartão, não uma chamada.

**Reabre.** Uma chamada de stop-loss numa terceira rodada onde um elo da cadeia não escreveu saída; ou uma segunda parada de uma continuação que não alcança nenhum stop-loss.

**Medida.** E174.

**Texto que obriga.** `tools/card_check.py` (`redo`), `tools/ledger.py` (`add step`), `tools/README.md` (suas linhas), `docs/workflow/README.md` §5 "Stop-loss" e "The account, acted on with no consultant call", `.claude/skills/ferrum-run/SKILL.md` item 7.

## 2026-12-14 · M80: um vigia que não acha transcrição acorda a sessão

**Pergunta.** O orquestrador iniciou o vigia de TQ com um id de agente digitado errado. O vigia esperou sem saída, porque a transcrição de um worker pode não existir no instante da sua criação. Então a execução não tinha nem sua linha de relatório nem seu teto até o orquestrador ver o erro. Nada distinguia um id errado de um worker ainda não iniciado.

**O que conferi.** `tools/ledger.py` `watch` fazia glob de `~/.claude/projects/*/*/subagents/agent-<id>.jsonl` e dormia enquanto nada casava, sem limite. A transcrição de um worker é escrita desde sua primeira requisição, segundos depois da criação (`sub-agents.md` "Resume subagents" dá o caminho). Um comando em segundo plano que sai acorda a sessão, que é como o teto já a alcança (§5).

**Decisão** [alta]. Quando nada casa depois de `--find` segundos (300 por padrão), `watch` imprime uma linha nomeando o padrão e o que fazer, e sai com 2. A sessão é acordada e reinicia o vigia com o id que a criação devolveu. Uma transcrição achada é vigiada como antes.

**Por quê.** Um vigia que não vigia nada remove a proteção que M62 construiu: uma execução sem linhas é o caso de W33. O custo é um argumento a mais, e um id errado custa no máximo cinco minutos de execução sem vigia em vez de uma execução inteira. Cinco minutos está muito acima do tempo que uma transcrição leva para aparecer, então um worker que começou nunca é relatado como ausente.

**Perdido.**
- *Conferir a forma do id.* Um id digitado errado tem a mesma forma que um real.
- *Procurar o id de uma vez e falhar se ausente.* A transcrição pode não existir ainda na criação (a espera é por design).
- *Uma frase na skill.* Seria texto lido uma vez (M46). A linha da ferramenta alcança a sessão quando importa.

**Testado.** 2026-12-14: `watch a0000000000000000 --estimate 10 --report 15 --stop 20 --poll 1 --find 3` imprimiu a linha e saiu com 2 depois de 3 segundos. Uma transcrição real terminada foi achada, e com `--stop 20` imprimiu a linha de parada e saiu com 0. Com um stop acima do seu tamanho, continuou vigiando além de `--find 2` até `timeout` o terminar.

**Confiança.** Alta.

**Reabre.** Um vigia que acorda a sessão por um worker que começou (os cinco minutos curtos demais), ou uma execução achada sem vigia com o vigia ainda rodando.

**Texto que obriga.** `tools/ledger.py` (`watch`, seu docstring), `tools/README.md` (sua linha), `docs/workflow/README.md` §5 "Stop-loss".

## 2026-12-15 · M90: `mutant-probe` constrói num diretório de trabalho próprio por chamada

*Decidida pelo consultor (M90, levantada pelo orquestrador a partir do relatório do verifier `delta/C1`). Texto que obriga: `tools/conf_check.py` (`mutant_probe`, `mutant_probe_in`); sua linha em `tools/README.md`. A linha de `.claude/skills/ferrum-run/notes.md` que rodava as chamadas uma de cada vez é removida.*

**Pergunta.** `mutant_probe` apagava e reconstruía um diretório compartilhado a cada chamada, então dois verifiers chamando-o ao mesmo tempo podiam apagar a cópia do crate um do outro no meio de um build, e um veredicto podia se apoiar numa execução quebrada. C1 viu isso na lista de processos e copiou o procedimento da ferramenta para um script privado.

**Decisão.** Cada chamada constrói num diretório próprio (`tempfile.mkdtemp` sob `.scratch/conformance/<crate>/`), removido quando a chamada termina. Testado em 2026-12-15: duas chamadas ao mesmo tempo no módulo `__test` com a sonda de R (`.scratch/delta/step4/R/probe`) sobre a execução de mutação do passo 4 deram saídas idênticas (3 sobreviventes, `same_config -> true` e `Chunk::is_empty -> true` diferem, como R achou), em 27 s.

**Por quê.** O defeito está na ferramenta e tem uma causa, o caminho compartilhado; um lock serializaria execuções que o workflow pretende rodar quatro de cada vez, e uma regra nas notas só vale enquanto alguém se lembra (M46). O custo de um diretório por chamada é um build frio a cada vez, que o código antigo também pagava, já que apagava o target a cada chamada.

**Perdido.** *Um lock* (como `conf_check line` tem, M49): faria as chamadas esperarem umas às outras, sem estado compartilhado restante para proteger. *A regra das notas*: só obriga o orquestrador, e só enquanto ele a lê.

**Confiança.** Alta. **Reabre.** Disco enchendo sob vários builds concorrentes.

## 2026-12-15 · M92: a checagem própria de uma execução guarda o que a checagem do fim do passo recusa nas suas linhas

*Decidida pelo consultor (M92, levantada pelo orquestrador a partir de `conf_check tests` no fim do passo 4 do delta de melhorias do `ferrum-state`). Texto que obriga: `tools/conf_check.py` (`round_check`, `round_line`, `removed_test_names`); sua linha em `tools/README.md`.*

**Pergunta.** T4 reescreveu uma linha `cites-removed` nomeando o teste removido pelo seu nome de função. `round-check delta/T4`, a checagem própria da execução, passou; `conf_check tests`, rodado no fim do passo, a recusou, e o worker precisou ser retomado. Quais checagens pertencem à checagem própria de uma execução?

**Decisão.** Toda checagem que uma ferramenta do fim do passo aplica às linhas de uma execução também está na checagem própria da execução, na escrita onde puder. `line` agora recusa, antes de escrever, uma linha cuja evidência nomeia um teste que o crate não define mais (uma linha `replayer:round:` de uma rodada e uma linha `REMOVED` excetuadas) e uma linha de panic `REMOVED` que nomeia nenhuma linha adotada (Q231); `round-check` roda as checagens de obsoleto, citado e `REMOVED` de `tests` nas linhas da execução. Testado em 2026-12-15: a linha de T4 como estava antes de 9b24bc7 falha tanto `line` (nomeando o teste) quanto `round-check`; toda execução da rodada do passo 4 passa no HEAD, e `tests` também.

**Por quê.** Um cartão reafirma só o que seu autor pensou; uma checagem na escrita alcança todo worker, toda vez (M46). A falha veio depois de os workers terem retornado, quando a correção custa uma retomada ou uma execução nova; na escrita custa ao worker uma linha a mais.

**Perdido.** *Uma frase no cartão do verifier.* Cobre o caso encontrado e não o próximo; a regra do cartão já era o motivo de a checagem existir.

**Confiança.** Alta. **Reabre.** Uma checagem de `tests` que não pode ser computada das linhas de uma só execução (uma checagem do histórico de um arquivo inteiro é uma: fica no fim do passo, onde as linhas de todas as execuções estão escritas).

## 2026-12-15 · M91: um fixture citado nomeia seu chunk, e uma reconferência lê para que cada citação é citada

*Decidida pelo consultor (M91, levantada pelo orquestrador a partir do relatório do verifier `delta/T4`). Texto que obriga: `tools/conf_check.py` (`fixture_citation_bad`, chamada por `round_line`); sua linha em `tools/README.md`; `.claude/agents/rechecker.md`, item 3.*

**Pergunta.** `raw/conformance-state.jsonl:172` (`EXERCISED`) creditou `state:F0136` com comparar o que só `state:F0134` compara, e ficou de pé pelo veredicto de conformidade e seu release. Nada lê se uma fixture que uma linha cita mostra o que a linha diz.

**O que medi** (as 1.860 linhas commitadas em 76a3dbc, contra `target/replay/ferrum-state/full.jsonl`):
- Ids de fixture se repetem entre chunks: 1.320 dos 3.017 ids nomeiam uma fixture em mais de um chunk, e 873 linhas citam fixtures por um id simples. Um leitor, ou uma ferramenta, não consegue dizer qual fixture tal citação nomeia sem adivinhar o chunk.
- Nenhuma linha cita um id que seu chunk não tem, onde o chunk está escrito.
- Das citações simples, 162 resolvem só para fixtures que o replay deixa sem contrapartida (`none`) em todo chunk; a maioria está em linhas `EXCLUDED`, onde citar uma fixture sem contrapartida é o ponto. Uma ferramenta que aponte citações de fixtures não comparadas apontaria na maior parte linhas corretas.
- O caso de T4 está fora de qualquer junção: `F0134` e `F0136` compartilham o comportamento `state.EditorState^fromJSON.B3`, então uma junção por comportamento não o teria pegado. Se uma fixture compara o subcaso que a linha afirma é lido nas suas ops.
- O resultado de reconferência `agree, evidence wrong` existe (`RECHECK_OUTCOMES`) e nenhuma linha de nenhum arquivo de reconferência o tem (`recheck.jsonl`, `recheck-class.jsonl`, `recheck-round.jsonl`): o rechecker comparou veredictos, não o que a evidência registrada cita.

**Decisão.**
1. *O que dados decidem vai para uma ferramenta, na escrita* (M92). `conf_check line` recusa uma linha que cita uma fixture sem seu chunk (`state:F0134`) ou uma que seu chunk não tem. As 873 linhas com ids simples ficam como escritas (Q227: nenhuma linha é reescrita por forma) até que uma execução as reescreva por um motivo próprio.
2. *O que precisa de julgamento vai para a reconferência.* Quando o veredicto do rechecker concorda com o registrado, ele lê cada verificação que a evidência registrada cita para o que ela é citada; uma que não o mostra faz o resultado `agree, evidence wrong`, e nenhuma o mostrando o faz `overturn`.

**Por quê.** A parte da ferramenta torna uma citação resolvível, que é a precondição para qualquer um lê-la, e custa ao escritor um prefixo. A parte do julgamento é onde vive o defeito de T4, e a reconferência é o passo que já rederiva uma amostra às cegas; só lhe faltava a instrução de ler a evidência registrada, o que sua contagem zero de `agree, evidence wrong` mostra.

**Perdido.**
- *Uma ferramenta que confira que cada fixture citada é comparada (`equal` ou `part`) no replay.* Medido: apontaria linhas `EXCLUDED` corretas e não teria pegado o caso de T4.
- *Reescrever as 873 linhas com prefixos.* Uma reescrita mecânica de linhas de veredicto cujos números são citados (Q227) por uma forma que um leitor resolve lendo a unidade da linha, ao custo de uma execução.

**Confiança.** Média: a parte da ferramenta com certeza vale; se a leitura da reconferência acha o que T4 achou é medido no passo 4b (E180).

**Reabre.** O passo 4b e a reconferência do `ferrum-view` não achando nenhum `agree, evidence wrong` enquanto um passo posterior acha uma citação errada numa linha sorteada.

## 2026-12-15 · M86: um travamento que o log da primeira passada mostra não é rodado de novo

*Decidida pelo consultor na revisão de método de 2026-12-15 (M86, levantada pelo orquestrador a partir da pergunta do mantenedor). Texto que obriga: `docs/workflow/conformance.md` §2 "Mutation"; `tools/conf_check.py` (`survivors`, `mutants_missed --timeouts`); sua linha em `tools/README.md`.*

**Pergunta.** A nova execução de 92 timeouts a 600 s no passo 4 levou 6 h 38 min, e 63 deles foram depois classificados como travamentos pela linha "running for over 60 seconds" do libtest. A espera era necessária?

**O que medi** (`.scratch/conformance/ferrum-state/delta/step4/`, `hang_of` nos logs): a primeira passada rodou com o próprio limite do cargo mutants (77 s de teste), além da linha de 60 s. Todos os 78 dos seus timeouts levam a linha, e 63 deles nomeiam um teste cujo binário rodou em menos de 1 s sem mutação, o travamento de M26. A nova execução a 600 s deixou cada um desses 63 um travamento: nenhum foi pego ou perdido ali. Então a nova execução dos 63, cerca de 5 h da máquina mantida sozinha, não mudou nenhum resultado.

**Decisão.** Um timeout cujo log, em qualquer execução, mostra o travamento de M26 é um travamento a partir dessa execução, e não é rodado de novo. `mutants-missed --timeouts <path>` escreve o resto como a configuração da próxima nova execução, então um script de portões toma sua lista de nova execução da ferramenta, não do `timeout.txt` do cargo mutants (que é como o script do passo 4 reexecutou todos).

**Por quê.** A regra de M26 é sobre o que o log mostra, não sobre o limite em que foi mostrado: um teste que leva menos de um segundo e ainda está rodando depois de um minuto está num laço que o mutante fez. O propósito da nova execução, dar tempo a um teste lento, não se aplica a ele. A medição mostra que o atalho nada perde aqui.

**Perdido.** *Manter a nova execução para todos os timeouts.* Horas de tempo de máquina sem resultado. *Parar cada nova execução na linha de 60 s* (a própria sugestão de M86): o cargo mutants não tem esse gancho, e classificar antes da nova execução dá a mesma economia sem um.

**Confiança.** Alta. **Reabre.** Um travamento da primeira passada que um limite maior teria visto ser pego ou perdido.

## 2026-12-15 · M93: a passada de mutação em que um veredicto se apoia cobre o crate inteiro

*Decidida pelo consultor na revisão de método de 2026-12-15 (M93, levantada pelo consultor: ninguém pediu). Texto que obriga: `docs/workflow/conformance.md` §2 "Mutation".*

**Pergunta.** A passada de crate inteiro do passo 4 achou seis mutantes sobreviventes que são lacunas reais de teste (o empate de `SelectionRange::extend`, o cursor posterior de `change_by_range`, o lado de `char_categorizer`, a checagem de fronteira de `update`, dois de `PartialCursor::next` além de `isize::MAX / 2`). As quatro linhas de escape do ledger de 2026-12-15 dizem "o que os mutantes da rodada de conformidade dessas linhas eram não é rastreado". Por que o estágio de conformidade não os achou?

**O que rastreei** (`.scratch/conformance/ferrum-state/`, os resultados de toda execução de mutação): o estágio de conformidade mutou as funções que `conf_check mutants <cm6 names>` escolheu dos itens do plano, como §2 dizia ("nas funções que o plano do crate nomeia"). Nenhuma execução desse estágio (`mutation/`, 1.328 mutantes; `mutation-2/`, 121; `gprime/`, `g2prime/`) gerou um único mutante de `SelectionRange::extend`, `EditorState::change_by_range` ou `EditorState::char_categorizer`: nunca foram mutadas. De `src/state.rs` e `src/selection.rs`, essas execuções geraram 49 e 39 mutantes; a passada inteira do delta gerou 111 e 155. `check_boundaries` foi mutada uma vez (`mutation-2/`, então em `src/state.rs:590`) e pega por `a_position_inside_a_character_panics_in_each_function_of_editor_state_that_takes_one`, que ainda existe; por que o mutante de hoje em `:817` sobrevive a ele é o achado de C4 (nenhum teste dá a `update` tal seleção), não rastreado mais. Os mutantes de `PartialCursor::next` foram gerados (`gprime/`, 2 perdidos) e julgados então.

**Decisão.** A passada de mutação em que um veredicto se apoia cobre o crate inteiro, o módulo de suporte a testes de D15 incluído. Um plano restringe a mutação só para uma passada posterior sobre o que mudou (um lote, uma rodada de achados), nunca para a passada do veredicto.

**Por quê.** Uma função que nenhum mutante alcança não tem evidência de que seus testes proíbem algo, e a lacuna passa todo portão em silêncio: o pior tipo de erro aqui. A passada inteira custa horas de máquina, não leitura, exceto pelos seus sobreviventes; no `ferrum-state` foi cerca de 5 h 22 min (2.561 mutantes), com M86 agora cortando suas novas execuções. A seleção por itens poupou essas horas ao custo de quatro funções testadas por ninguém num crate chamado conforme.

**Perdido.** *Mutar só as funções dos itens amostrados* (o texto antigo): a lacuna medida. *Amostrar funções ao acaso*: ainda deixa funções sem prova, por nenhuma economia que importe contra tempo de máquina.

**Confiança.** Alta. **Reabre.** Um crate cuja passada inteira não cabe num dia da máquina, que precisaria de um plano próprio, não de uma amostra.

*Escapes* (ledger, 2026-12-15, as quatro lacunas de verificação de Q232): sua causa é esta seleção; as linhas ficam como escritas (o ledger só acrescenta).

## 2026-12-15 · M89: nenhum comando de push na última mensagem de uma sessão

*Decidida pelo consultor, pela palavra do mantenedor de 2026-12-14 (M89). Texto que obriga: `docs/workflow/README.md` §5 "Commits"; `.claude/skills/ferrum-run/SKILL.md` item 9.*

**Pergunta.** A regra de que uma sessão sem credenciais termina com `git push origin <branch>` e comandos de uma vez só veio da tag de 0.1.0, cujos comandos o mantenedor não tinha (M70). O workflow de release agora faz tags, e o mantenedor envia sem ser avisado. A regra ainda serve a alguma coisa?

**Decisão.** Ela sai. A última mensagem nomeia um comando só quando é um que o mantenedor não rodaria por conta própria: o push com `--force-with-lease` depois de uma reescrita que não pôde ser evitada, que `.claude/skills/ferrum-run/notes.md` guarda.

**Por quê.** O motivo pelo qual foi escrita (uma tag que a sessão não podia enviar e cujos comandos o mantenedor não tinha) acabou; o workflow de release faz a tag a partir do commit enviado. Linhas de que ninguém precisa em toda mensagem final são ruído que o mantenedor lê toda vez, e ele nos disse isso.

**Perdido.** Nada: o caso que ainda precisa de um comando o mantém.

**Confiança.** Alta. **Reabre.** Um passo de release que o workflow não consegue fazer.

## 2026-12-15 · M83: um hook bloqueia o laço de espera `pgrep -f` que se casa a si mesmo

*Decidida pelo consultor na revisão de método de 2026-12-15 (M83, levantada pelo orquestrador a partir da observação do mantenedor). Texto que obriga: `.claude/hooks/no_wait_loop.py`, registrado para Bash em `.claude/settings.json` (PreToolUse); a linha de `.claude/skills/ferrum-run/notes.md` sobre parar comandos em segundo plano.*

**Pergunta.** Dois workers que já tinham relatado deixaram sete laços esperando em `pgrep -f "…"` na sua condição rodando por 15 a 20 horas ao lado de portões cronometrados: o padrão está na própria linha de comando do laço, então ele nunca termina. A prática estava escrita só nas notas do orquestrador.

**Decisão.** Um hook PreToolUse no Bash, nas configurações do projeto, bloqueia um `while` ou `until` cuja condição, antes do seu `do`, roda `pgrep -f`, com uma mensagem que diz para rodar o comando esperado com `run_in_background`. Hooks de configurações disparam dentro de subagentes também (`mirrors/claude-code-docs/en/hooks.md`: hooks de arquivos de configuração "also run inside subagents"), então obriga todo worker sem uma linha em nenhuma definição. Testado nas duas formas observadas (bloqueadas), um `pgrep -f` simples, um laço `while read` seguido de `pgrep -fl`, e um heredoc que só nomeia a forma (permitidos). Sua primeira versão casava qualquer menção da forma e bloqueou o commit deste mesmo registro; o `do` que agora exige é o que distingue um laço de texto.

**Por quê.** Uma regra que deve obrigar um worker em andamento é uma checagem na escrita, não texto (M46); as notas alcançaram só o orquestrador, e os workers eram quem escrevia os laços. O hook não custa nada quando a forma está ausente.

**Perdido.** *Uma linha em cada definição de agente*: obriga só enquanto lida, e faz crescer toda definição. *Um watchdog que mata shells restantes*: age depois de as horas se perderem e não distingue um resto de uma espera viva. Não coberto: um laço cujo corpo, não sua condição, roda `pgrep -f`; nenhum laço assim foi visto.

**Confiança.** Alta. **Reabre.** Um laço restante de outra forma.

## 2026-12-15 · M84 e M85: um executor de portões que commita cada saída quando seu portão termina

*Decididas pelo consultor na revisão de método de 2026-12-15 (M84 e M85, levantadas pelo orquestrador a partir das perguntas do mantenedor). Texto que obriga: `docs/workflow/README.md` §5 "Gates runs"; `docs/parity/ferrum-state/plan.md` "Improvement delta" passo 4 item 1 ("The runner first") e passo 5 item 1. A ferramenta, `tools/gates.py`, é do orquestrador escrever antes da execução de mutação do passo 4a.*

**Pergunta.** Cada execução de portões era um novo script de shell (25 scripts, 803 linhas sob `docs/parity/ferrum-state/conformance/`), e os mesmos defeitos voltavam no seguinte: toda nova execução de timeout a dez vezes o limite antes de classificar travamentos, um resumo copiado depois de o comando que o escreve falhar, worktrees preparados de novo à mão. E uma execução de 13 horas guardou suas saídas no diretório de scratch de uma sessão até o orquestrador copiá-las; o mantenedor pediu que uma saída ou uma sessão nova não perdesse nada.

**Escapes que isto responde** (ledger, 2026-12-14 e 2026-12-15): a nova execução de todo timeout de `delta/step4/run.sh` (classe `tool`); o `mutants-missed.md` obsoleto de c218e4d e o `report.jsonl` parcial guardado como o replay do passo (classe `stale copy`); a cobertura que nunca rodou os testes `#[ignore]` (classe `check gap`, uma linha de script de estágio copiada para o seguinte). Quatro num passo, cada um feito onde um script escreveu de novo o que o último tinha.

**Decisão.** Uma ferramenta, `tools/gates.py`, roda uma lista de portões nomeados, cada um o comando que sua linha de `conformance/README.md` nomeia, no HEAD ou num commit por `tools/at_commit.py`. Escreve a saída de cada portão sob `conformance/<run>/` com sua linha do README e commita ambos quando esse portão termina; pula um portão commitado no mesmo commit; retoma uma passada de mutação a partir dos seus resultados; toma as novas execuções de `conf_check mutants-missed --timeouts` (M86); e guarda só logs de mutação sob `.scratch/`, com seus resultados e resumos commitados. É testada antes de o passo 4a se apoiar nela: seu `--print` para os portões do passo 4 comparado com os comandos de `delta/step4/run.sh`, e um portão feito para falhar de propósito, que deve parar a execução com sua falha escrita e nenhum resumo anterior no seu lugar.

**Por quê.**
- Os defeitos estavam nas partes que cada script reescrevia: a ordem, as novas execuções, onde as saídas vão. Uma correção num script nunca alcançava o seguinte. Uma ferramenta é onde uma correção fica corrigida, que é o que o mantenedor pediu (2026-12-14) e o que sua intenção diz de um defeito que volta.
- Commitar cada saída quando seu portão termina é "registrar na hora" (§5) aplicado a uma execução que não é nem worker nem incorporação. Uma sessão perdida então custa o portão que estava rodando, e a próxima sessão acha todo o resto no repositório, não num caminho de scratch que teria de procurar.

**Perdido.**
- *Um script modelo copiado por passo.* Cópias derivam; os defeitos vieram exatamente disso.
- *Manter scripts por passo e uma lista de verificação.* Uma lista de verificação obriga o leitor que a lê (M46).
- *Commitar os logs de mutação* (296 MB no passo 4): são lidos por verifiers através de `mutants-missed` e `mutant-probe`, cujas entradas são os resultados, e um clone que precise dos logs pode rodar a passada de novo.

**Confiança.** Média-alta: a causa é clara e o remédio é o padrão do método; o custo de escrever o executor (uma execução do orquestrador de talvez 150.000 a 250.000 tokens) é estimado, não medido.

**Reabre.** Uma execução de portões que o executor não consegue expressar sem um script próprio.

## 2026-12-15 · M82: o cartão de uma continuação carrega os resultados da execução parada como saída colada

*Decidida pelo consultor na revisão de método de 2026-12-15 (M82, levantada pelo orquestrador, 2026-12-14). Texto que obriga: `docs/workflow/README.md` §5 "Stop-loss", *The account, acted on with no consultant call*; `tools/card_check.py` `quotes`, com sua linha em `tools/README.md`.*

**Pergunta.** O cartão de IQ2 reafirmou o que as execuções de IQ mostraram a partir do relatório de IQ e alargou uma cláusula ("um intervalo inteiramente no fim do documento ou além" igual em todo caso, o que `conformance/delta/iq/table2.txt` refuta para cursores para frente). §5 "Context" já diz que um cartão afirma o resultado de uma execução só como sua saída, nunca a partir de um relatório; a regra do balanço dizia que o cartão de uma execução nova é "escrito a partir do balanço e do diff", e só o bloco de testes que falham era conferido (M71).

**Decisão.** O balanço diz quais itens restam; o que a execução parada achou chega ao cartão da continuação só como sua saída commitada, colada sob uma linha `From `<path>`:`. `card_check` `quotes` confere que cada bloco desses são linhas adjacentes do seu arquivo, e que uma seção com `**Continues:**` guarda pelo menos um.

**Por quê.** Três dos nove escapes de cartão do delta afirmaram o resultado de uma execução a partir de um relatório ou da memória (M87: TA3, IA, IQ2). A regra de texto existia e não bastou, então vira uma checagem no cartão (M46), da mesma forma que a de M71 para testes que falham. A checagem não vê uma reafirmação escrita ao lado de um bloco colado; faz a saída estar presente e citada, que é o que faltava ao cartão de IQ2, e deixa o resto para a regra de §5. Testado no cartão de IQ2 (ver `tools/README.md`).

**Perdido.** *Pedir ao worker que leia a saída da execução parada ele mesmo, sem citação no cartão*: IQ2 fez isso e acertou, mas o resumo do cartão ainda estava lá para enganar; um cartão que cita torna o resumo desnecessário. *Conferir toda frase de um cartão contra saídas*: nenhum dado diz qual frase é um resultado.

**Confiança.** Média: fecha o caminho que o escape tomou; uma reafirmação ao lado de uma citação ainda é possível e só uma leitura a acha.

**Reabre.** Um escape de cartão do mesmo tipo numa seção que passa `quotes`.

## 2026-12-15 · M87 e M88: por que os cartões e decisões do delta falharam mais, e para que serve a revisão planejada

*Decididas pelo consultor na revisão de método de 2026-12-15 (M87, M88, levantadas pelo orquestrador a partir das perguntas do mantenedor de 2026-12-14). Texto que obriga: `docs/workflow/README.md` §7 item 2 (o propósito da revisão dentro de uma etapa, M88); `.claude/agents/consultant.md` "Recording" e `docs/decisions/README.md` (um parágrafo `**Checked against.**`); `tools/check_refs.py` `CHECKED` (M87).*

**Pergunta (M87).** Os escapes de cartão subiram de 15 em 184 execuções de conformidade para 9 em 56 execuções do delta, os escapes de decisão de 9 para 5. O mantenedor perguntou se a causa é o próprio delta ou os cartões não guardarem mais seu histórico (M64), e observou que o consultor também errou mais.

**O que os escapes mostram** (as linhas do ledger, suas causas lidas):
- *Cartões.* Dos 9 do delta: 3 afirmaram o resultado de uma execução a partir de um relatório ou da memória (TA3, IA, IQ2); 4 encontraram um tipo de trabalho que nenhum passo anterior tinha (TA2, TB2, TB1, I1); 2 eram mecânicos. O passo 4 acrescentou mais 3: uma unidade escrita de `ROUND_UNIT` sem rodar `mutant-probe`, uma lista de achados escrita de relatórios em vez de `conf_check items` (Q232), e uma checagem de execução que não guardava a checagem de nome removido (M92). Nenhuma causa nomeia uma seção anterior faltando: os tipos de cartão do delta não tinham uma seção anterior do seu tipo para guardar. Então M64 não é a causa, e restaurar o histórico não teria evitado nenhum.
- *Decisões.* Depois de a regra de leitura de M67 ser escrita na minha definição (2026-12-12, 16:01), quatro decisões ainda escreveram um passo a partir do caso à mão: Q202 (4bb39a4), Q215 a Q217 (98f68ed), as 1.100 linhas de Q221 (cf912e9), e Q222, que prescreveu uma remoção sem ler `conf_check line` e `round`. A regra era texto lido em toda chamada, e não valeu: o defeito é meu, repetido.

**Decisão.**
- *Cartões a partir de um relatório ou da memória* agora são conferidos no cartão: M71 (testes que falham) e M82 (os resultados de uma continuação, `card_check` `quotes`). A lista de achados do passo 4 é respondida por Q232 (a lista é a saída de `conf_check items`).
- *Cartões para um novo tipo de trabalho* ficam com o piloto e a próxima execução, que achou os quatro; nenhuma checagem sabe de antemão o que um novo tipo precisa.
- *M64 fica*; nenhum histórico volta aos cartões.
- *Minhas decisões.* Uma entrada cujo texto que obriga escreve um passo do plano leva um parágrafo `**Checked against.**` nomeando as funções de ferramenta pelas quais cada passo roda e as saídas de execução em que cada fato se apoia, e `check_refs` falha uma entrada de 2026-12-16 em diante sem um que nomeie um caminho existente. Uma linha não consegue provar que li a função; força o ato no momento de escrever, da mesma forma que M71 força a colagem, e torna um passo não conferido visível a quem lê a entrada. Testado: num arquivo semeado, uma entrada citando `tools/conf_check.py:120` e uma saída passa, uma citando "o código de round" falha, uma cujo texto que obriga não nomeia nenhum plano passa sem conferência; com a data posta em 2026-12-13, todas as 25 entradas desde então que escrevem um passo do plano falham, nenhuma delas guardando o parágrafo.

**Pergunta (M88).** As duas revisões planejadas abriram com para onde os tokens foram e revisaram valores de passos, que o ledger já guarda; uma nomeou meu próprio defeito de escrever a partir do caso à vista e mudou só minha memória, e o defeito voltou (acima).

**Decisão (M88).** `docs/workflow/README.md` §7 item 2 agora diz para que serve a revisão dentro de uma etapa: o que as chamadas de stop-loss deram por acaso, lendo as execuções. Ela toma cada escape desde a última revisão, lê a execução ou o passo que o fez, nomeia o passo produtor e o muda, por uma ferramenta ou uma checagem onde os dados mostram o defeito; um tipo deixado sem mudança é uma pergunta com seu id; os custos entram só onde uma mudança é sobre custo. Esta revisão o fez: o rastreio de M93 (nenhuma passada de mutação da conformidade tinha gerado mutantes das funções que os achados do delta nomeiam), a medição de M86 (63 de 78 timeouts eram travamentos na primeira passada), M82, M90 a M92 e a checagem `CHECKED` acima.

**Perdido.**
- *Restaurar seções incorporadas aos cartões.* Nenhuma causa de escape é a ausência delas, e elas fizeram dos cartões logs (M64).
- *Um segundo leitor de toda decisão antes de ela obrigar.* Pegaria mais que a linha, ao custo de uma chamada por decisão; os escapes acima foram todos achados pela execução seguinte, visivelmente, a uma rodada cada. Pesado de novo se `CHECKED` não parar o tipo.
- *Manter a contabilidade de tokens da revisão.* O ledger é essa contabilidade.

**Confiança.** M88 alta. M87: alta de que M64 não é a causa; média de que `CHECKED` pare meu defeito repetido, já que confere uma forma.

**Reabre.** Um escape de decisão do mesmo tipo numa entrada que guarda um parágrafo `**Checked against.**` (então um segundo leitor é o próximo passo); um escape de cartão cuja causa é uma seção anterior faltando.

## 2026-12-15 · A revisão do método aos terceiros 1.000.000 de tokens do delta do `ferrum-state` (a rodada do passo 4)

*O consultor, mantido na chamada do tipo `question ferrum-state` para Q228 a Q232 (`docs/workflow/README.md` §7 item 2, lido como M88 agora diz). As decisões que tomou têm suas próprias entradas desta data: M90, M92, M91, M86, M93, M89, M83, M84 e M85, M82, M87 e M88.*

**Cada escape desde a última revisão, pelo passo que o fez, e o que mudou ali** (linhas do ledger de 2026-12-14 e 2026-12-15):
- *Minhas decisões* (as 1.100 linhas de Q221 sem execução; a remoção de Q222 prescrita sem ler `conf_check line` e `round`): uma repetição depois de a regra de leitura de M67 ser texto; agora `check_refs` `CHECKED` (M87).
- *Cartões e listas do orquestrador* (os resultados de IQ2 de um relatório; a unidade do passo 4 escrita de `ROUND_UNIT` sem `mutant-probe`; a lista à mão de achados de Q232): o `card_check` `quotes` de M82; Q232 faz dos achados a saída de `conf_check items`; M90 deixa `mutant-probe` rodar ao lado de outras chamadas, então a unidade do cartão pode ser rodada e não suposta.
- *Os scripts de portões* (toda nova execução de timeout a dez vezes o limite; duas cópias obsoletas de um resumo e de um replay; a cobertura que pulou testes `#[ignore]`): M84 e M85, um executor que commita cada saída quando seu portão termina; M86, travamentos classificados a partir da primeira passada.
- *O escopo da mutação do estágio de conformidade* (quatro mutantes gerados pela primeira vez na passada de crate inteiro do delta, em funções que nenhuma passada de conformidade tinha mutado): M93, a passada em que um veredicto se apoia cobre o crate inteiro.
- *Checagens de execução* (`round-check` sem a checagem de nome removido que `tests` guarda): M92. *Citações de fixture que nenhuma ferramenta lia*: M91, lidas na escrita e pelo rechecker.
- *Textos de documentação* (textos `# Panics` que declaram a condição de uma linha, não a computação): o cartão ID do passo 4a.

**Expectativas resolvidas:** E171 parcial, E172 confirmada, E175 parcial, E178 confirmada, E179 confirmada. **Abertas:** E180 a E187.

**Não mudado, e por quê.** Os quatro escapes de cartão de novos tipos de trabalho (M87) são achados pelo piloto ou pela próxima execução; nenhuma checagem conhece um novo tipo de antemão. Nenhuma pergunta fica aberta por esta revisão: M82 a M93 estão decididas.

## 2026-12-15 · M94, E180 e a aceitação do veredicto redeclarado do ferrum-state

*Decidida pelo consultor, na chamada do passo 4 item 4 do delta de melhorias do `ferrum-state` (`docs/decisions/ferrum-state.md`, "The restated verdict accepted, with Q233 and the label `IMPROVED`"). M94 levantada pelo orquestrador (`docs/workflow/learnings.md` W85); a medição de E180 alcançada no passo 4b. Texto que obriga: `docs/workflow/README.md` §5 "Gates runs" (M94), e `docs/parity/ferrum-state/plan.md` "Improvement delta" passo 4 item 4 (a), a mudança de `tools/gates.py` a fazer; `tools/conf_check.py` `recheck_results` e `RECHECK_CITED_EXEMPT`, `tools/README.md` a linha de `conf_check.py`, `.claude/agents/rechecker.md` item 3 (E180).*

**Pergunta.** (M94) Uma execução de portões sem `--at` roda na árvore principal e nomeia no seu cabeçalho o commit em que começou; o cargo mutants copia a árvore uma vez por job, com minutos a horas de intervalo, e o orquestrador incorpora execuções de workers nessa árvore enquanto isso. (E180) M91 pediu ao rechecker, onde concorda, que lesse cada verificação que a evidência registrada cita para o que ela é citada: leu?

**Decisão.**
1. *M94.* Toda execução de portões roda numa árvore de `tools/at_commit.py` no commit que seu cabeçalho nomeia (o do HEAD, sem os commits `gates(...)` desta execução, quando nenhum `--at` é dado), sob o diretório de scratch da execução, removida no fim. Quando a execução não tem `handoff`, `target/replay/<crate>/full.jsonl` e seu carimbo são copiados da árvore principal, para que `items` os leia sob a checagem do carimbo. No fim de cada portão a ferramenta confere que o HEAD da árvore ainda é o commit nomeado e que seus `crates/` e `tools/` estão como `at_commit` os deixou, e falha o portão caso contrário. A checagem de um `crates/<crate>` ou `tools/` sujo na árvore principal fica (`at_commit` copia os `tools/` da árvore principal). O orquestrador faz a mudança (`tools/gates.py` `Run.__init__`, o `self.tree`, a preparação e remoção do worktree em `main`, o docstring) e a testa antes dos portões de aceitação: um commit feito na árvore principal enquanto `handoff` roda não alcança o worktree, e o cabeçalho nomeia o HEAD do worktree.
2. *E180.* Refutada: três linhas sorteadas de `raw/recheck-delta.jsonl` citam fixtures, e nenhum dos seus campos `settled` as nomeia; a transcrição mostra duas delas só na revelação. Li essas citações e ambas valem, então nenhum veredicto se move. A instrução é substituída por uma checagem na escrita (M46): `recheck --results` falha uma concordância (`agree`, ou `agree, evidence wrong`) cujo `settled` não nomeia toda id de fixture e função de teste que sua linha cita. Os quatro arquivos de reconferência escritos antes da checagem são isentos por nome (`RECHECK_CITED_EXEMPT`); `rechecker.md` item 3 diz ao rechecker para completar tal linha com `recheck-settle`.
3. *A revisão do método.* Esta chamada não a conduz: as execuções de workers desde a última revisão (a de 2026-12-15, no início do passo 4a) chegam a cerca de 910.000 tokens pelas linhas `step` do ledger, abaixo dos 1.000.000 de `docs/workflow/README.md` §7; a revisão do fim da etapa do passo 5 vem primeiro.

**Por quê.**
- *M94.* A saída de um portão é evidência só para o commit que ela nomeia (a regra de Q229 para citações, e o `<dir>@<rev>` de `round`). Na árvore principal isso só vale se ninguém incorpora pela duração da execução, que são horas para uma passada de mutação, enquanto as incorporações do orquestrador são o ritmo normal do trabalho. Uma árvore por execução faz o cabeçalho verdadeiro por construção, então nenhuma regra pede ao orquestrador que pare de incorporar. `at_commit` existe e foi testado (M75); o custo é um build por execução num diretório target novo, minutos contra passadas de horas.
- *E180.* Uma instrução que o rechecker não seguiu, num passo cujo uso é pegar o que o produtor perdeu, é o que M46 diz que uma checagem na escrita substitui. A checagem usa os próprios padrões de `recheck_citations`, então lê as citações que essa ferramenta já conta.

**Perdido.**
- *(M94) Uma regra de que o orquestrador não incorpora enquanto um portão roda.* Só vale enquanto lembrada, e para o trabalho por horas.
- *(M94) `--at` só para commits mais antigos, e uma checagem de que o HEAD não se moveu.* Acha o defeito depois da execução, uma passada de horas perdida.
- *(E180) Rodar o rechecker de novo nas duas linhas.* As citações foram lidas e valem; a lacuna é da instrução, para a próxima reconferência.

**Confiança.** Alta em ambas; o custo por execução de M94 é médio (o tempo do build novo não foi medido: E189 o lê).

**Reabre.** (M94) Um portão que não consegue rodar num worktree (um caminho fora da árvore que um portão escreve e outro lê); um build por execução que custe mais de um décimo da execução. (E180) Uma função de teste citada por uma forma que os padrões perdem (`file.rs:line` sozinho), que a checagem então não pergunta.

**Expectativas.** Resolvidas: E135 revista, E180 refutada, E181 parcial. Abertas: E188 (a checagem das verificações citadas), E189 (M94).

**Conferido contra (Checked against).** `tools/gates.py:76` (`Run.__init__`, `self.tree` a raiz do repositório sem `--at`) e `tools/gates.py:332` (`main`, a checagem de sujo e a preparação do worktree só sob `--at`); `tools/at_commit.py` (seu docstring: as `tools/` do HEAD copiadas, `.worktreeinclude` ligado); `tools/impl_check.py:142` (`target`, sob a própria raiz da árvore) e `:295` (`full_report`, o carimbo); `tools/conf_check.py:1730` (`recheck_results`, rodado com `--class D --results` em `raw/recheck-delta.jsonl`: passa pelo seu nome, e numa cópia sob outro nome falha em `conformance-state.jsonl:482`, `conformance-facet.jsonl:189`, `conformance-change.jsonl:331`); `docs/parity/ferrum-state/conformance/delta/step4a/timeouts.txt` (E181); as linhas `step` do ledger desde a revisão de 2026-12-15 (a contagem da revisão do método).

## 2026-12-15 · M95: uma continuação que termina com todo item commitado é incorporada; as cláusulas de uma linha de deviation são conferidas por uma ferramenta

*Decidida pelo consultor, na chamada de stop-loss sobre M95 (levantada pelo orquestrador; `docs/workflow/learnings.md` W86). Texto que obriga: `docs/workflow/README.md` §5 "Stop-loss"; `.claude/agents/implementer.md` (a regra para uma linha `cm6 deviation:` de uma melhoria); `tools/oracle_patch.py` `join` e `clauses`, e sua linha em `tools/README.md`.*

**Pergunta.** O implementer `delta/IQ233b`, que continuou o `delta/IQ233` parado, também passou sua linha de relatório (120.011 contra 70.000) mas terminou com todo item commitado e suas verificações passando. O mesmo par aconteceu na linha de `TextIterator::next` (IQ, IQ2). Isso é um stop-loss, o que custa uma linha assim, e a nova linha de `EditorState::facet` precisa de uma leitura por outro contexto antes do passo 4 item 4 (e) do plano?

**O que li.** As transcrições das duas execuções (`tools/ledger.py usage --timeline`): IQ233 gastou cerca de 20.000 tokens lendo `facet.ts`, 15.000 lendo `oracle_patch.py`, e cerca de 30.000 em scripts de análise próprios (`an2.py`, `model.py` no seu scratch); IQ233b escreveu `an.py` e um `model.py` de cerca de 10.000 tokens para conferir suas cláusulas contra a junção, e leu `facet.ts` de novo. IQ deixou `analyze2.py`, `hyp.py` e `h4.py` (`conformance/delta/iq/`). Quatro execuções, a mesma análise escrita em script quatro vezes.

**Decisão.**
1. *O stop-loss.* Uma continuação que passa sua linha de relatório e termina com todo item commitado e suas verificações passando é incorporada como qualquer outra; seu excesso está na sua linha. O stop-loss dispara quando o balanço de uma continuação deixa itens não commitados, o que `card_check` já conta no cartão da execução que a continuaria (M81). §5 diz isso.
2. *Uma ferramenta para a parte determinada por dados.* `oracle_patch.py join` pareia as duas saídas de um script (uma linha por caso, `{"n", "obs"}`, dimensões no nome); `clauses` confere um arquivo que guarda as cláusulas da linha como expressões sobre essas dimensões: toda cláusula vale em todo caso que seleciona, com seus resultados onde os declara, e toda observação diferente é nomeada por uma cláusula. O implementer escreve o arquivo de cláusulas, roda a checagem até passar, e o commita com a linha; não escreve nenhum script de análise próprio. Um leitor então lê só se a prosa diz o que as cláusulas dizem.
3. *A linha de facet não precisa de leitura adicional antes de (e).* Escrevi suas cláusulas a partir do seu texto, como outro contexto, em `conformance/delta/imp012/tabdep-clauses.txt`, e `clauses` passa em `tabdep-join.tsv`: onze cláusulas, cada uma valendo, e nenhuma das 1.826 observações diferentes sem nome. Minha primeira leitura de "uma entrada lista antes do próximo passo do caminho" estava errada (contei `F[tab,H]` como excetuado); a checagem falhou em quatro linhas, e a própria redação da linha era a certa.
4. *O que uma linha assim custa.* Duas linhas desse tipo, medidas: 220.538 e 255.030 tokens em duas execuções cada, contra um valor do plano de 80.000 que nenhuma execução tinha medido. Um plano que peça uma a orça a partir dessas (dois cartões quando acima de 140.000: o script e suas saídas, depois a linha a partir da junção), até que execuções com a ferramenta deem um novo valor.

**Por quê.** A linha de relatório pega um preço, não uma falha (M62); uma continuação que commita tudo não tem nada em dúvida, então chamar o consultor por ela é a chamada que M81 já removeu para rodadas. A análise que cada execução fez em script é uma junção e uma checagem de predicado: determinada por dados, e feita quatro vezes (W35). Escrever as cláusulas como dados move o fato para o momento em que o autor o sabe (`docs/workflow/evolution.md` §4, pergunta 3), e deixa um segundo leitor conferir a prosa contra um arquivo em vez de rederivar os casos. Uma linha de deviation é o único registro que um chamador tem de que uma diferença é intencional; uma cláusula falsa passaria todo portão em silêncio, que é por que a linha de facet recebeu uma leitura e por que a leitura agora é uma checagem.

**Perdido.**
- *Uma execução de verifier na linha de facet* (cerca de 150.000 tokens). A checagem das cláusulas dá a mesma leitura com uma saída que roda de novo.
- *Deixar o texto do stop-loss e só subir o valor.* A próxima continuação que commita tudo ainda me chamaria.
- *Uma linguagem de predicados com sintaxe própria.* Expressões Python sobre as dimensões bastam, e um nome errado de grafia falha.

**Confiança.** Alta em 1 e 3; média de que a ferramenta baixa o custo de uma linha (E190 o mede).

**Reabre.** Uma linha de deviation cujas cláusulas passam a checagem e cuja prosa um leitor acha falsa; um script cujos casos não podem ser nomeados por dimensões.

**Conferido contra (Checked against).** `tools/card_check.py` `redo` (uma continuação de uma continuação falha sem `Stop-loss:`, M81); `tools/oracle_patch.py` `join` e `clauses`, rodados em `docs/parity/ferrum-state/conformance/delta/imp012/tabdep-join.tsv` com `tabdep-clauses.txt` ("checks passed"); as linhas `step` do ledger de IQ, IQ2, IQ233 e IQ233b.

## 2026-12-15 · A revisão do fim da etapa do delta de melhorias do `ferrum-state`, parte (a)

*Decidida pelo consultor, na parte (a) da revisão do fim da etapa do delta de melhorias, de 619f903 (release 0.1.0) a be5b6a3 (release 0.2.0). Texto que obriga: `tools/bench_report.py` (o grupo `melhoria`) e a página e `entries.json` que ele escreveu de novo; `docs/workflow/README.md` §1 (o custo em tempo de uma melhoria é pesado no veredicto redeclarado) e §5 "Commits" (o hook de commit); `.claude/hooks/commit_refs.py` e `.claude/settings.json`; `tools/release.py` `check` e `docs/workflow/conformance.md` §4; `docs/parity/ferrum-state/plan.md` "Improvement delta" passo 5 item 1; `.claude/agents/consultant.md` "What to read for the call"; `docs/workflow/questions.md` M96; `docs/workflow/evolution.md` §2; a parte do crate em `docs/decisions/ferrum-state.md`, "What the improvement delta cost in time".*

**Pergunta.** O que o delta custou e onde, qual passo fez os defeitos que um passo posterior achou, para que servia cada passo e se o fez ao menor custo, e quais expectativas se confirmaram.

**Para onde foram os tokens.** O delta custou 12.455.158 tokens em 85 execuções, mais que o estágio de implementação (8,79M), por dez linhas adotadas e quinze avaliadas.

Por passo:

| Passo | Tokens |
|---|---|
| passo 3 lote B | 3,45M |
| verifiers do passo 4 | 2,22M |
| passo 3 lote A | 1,89M |
| passo 4a, 4b, item 4 | 1,66M |
| o fechamento e Q221 | 1,18M |
| o piloto | 0,83M |
| passo 2 | 0,73M |
| passo 1 | 0,39M |

Por papel:

| Papel | Tokens | Execuções |
|---|---|---|
| consultor | 4,95M (40%) | 23 chamadas |
| verifier | 2,82M | 17 |
| implementer | 1,53M | 11 |
| test-writer | 1,44M | 12 |
| spec-auditor | 1,08M | 7 |

Minha parte é a maior. A maior parte foi em Q208–Q219, chamadas que responderam dez escapes de linhas, todos feitos pela prosa de referência do passo 2: uma referência escrita a partir da leitura de parte do domínio da linha. Essa causa foi removida em 2026-12-13 (README §1, a regra do domínio). E161 confirma que valeu: nenhum escape de linha posterior teve essa causa. O resto do custo do consultor é a revisão do piloto, as chamadas de stop-loss (M81, M95) e a aceitação do veredicto, que são julgamento.

**Os escapes.** 65 no delta: cerca de 18 feitos por mim (as linhas e referências do passo 2, decisões, o plano), 17 por ferramentas, 16 pelo orquestrador (cartões, registros, scripts, cópias obsoletas), 6 por implementers, 1 cada por um verifier e um test-writer, e 5 trazidos do estágio de conformidade.

Desde a terceira revisão de 1M (E187 pede que cada um seja nomeado com seu passo produtor e sua mudança):

| Defeito | Feito por | Mudança |
|---|---|---|
| a linha de deviation de `EditorState::facet` | IB | Q233, depois IQ233 e a checagem de cláusulas de M95 |
| mutantes abertos do instrumento `__test` | minha decisão M93 | corrigido na causa |
| `recheck_citations` e `REMOVED` | minha decisão Q227 | corrigido na causa |
| `card_check` e `redoes=none` | a ferramenta | corrigido |
| a comparação do `# Panics` de `facet` (de659b8) | ID | ID2 a corrigiu; o verifier V a pegou; M96 levantada |
| `gates.py` copiou `.scratch` | a ferramenta | `NO_IGNORED` |
| `gates.py` `run_timeouts` | a ferramenta | corrigido |
| nomes de arquivo de sobrevivente e rodada | a ferramenta | `@rev` |
| `guard.py` e `git diff` | o hook | corrigido |
| itens nunca derivavam `IMPROVED` | a ferramenta | corrigido |
| contagem de cm6 do item 1 do passo 5 do plano | minha decisão M85 | o texto do passo escrito de novo (esta entrada) |
| o grupo `melhoria` da página | minha definição M73 | `bench_report.py` corrigido na causa (esta entrada) |

Duas classes se repetem:
- *Uma decisão muda o que uma ferramenta ou um estado significa sem ler todo passo e ferramenta que o lê.* Q222, M93, Q227 e M85 fizeram isso. `CHECKED` responde a partir de 2026-12-16 (M87), e E188 o mede. Nada novo é preciso até a medição chegar.
- *Um texto `# Panics` escrito a partir de sondas que cobrem parte da sua condição.* Oito escapes assim no crate, dois no mesmo ponto no delta. Todos foram pegos por um leitor planejado, então nenhum alcançou um release, mas cada um custa um achado de verifier e uma execução de correção. Precisa de um teste antes de uma regra, então é M96, decidida antes do primeiro texto `# Panics` do `ferrum-view`.

**O que achei que nenhum passo tinha.** Lendo `delta/bench/entries.json` para E173:
- A página contava 5 entradas como mais rápidas por uma melhoria. Duas delas, `char.find_cluster_break` e `editor_state.word_at`, foram feitas *mais lentas* por `state.imp.001`: 8,9 para 43,9 ns e 184 para 322 ns em 100n, ambas ainda mais rápidas que o cm6. Minha definição de M73 dizia "mudou contra o piso" sob um nome que diz "mais rápida", e a ferramenta pôs `mais lento` no grupo.
- Mais duas entradas da mesma linha, `column.count_column` (590 para 2.453 ns, cm6 1.830) e `column.find_column` (405 para 1.743 ns, cm6 1.383), são agora mais lentas que o cm6.
- O G8 julga só a classe de crescimento, então passou todas as quatro, e o veredicto redeclarado não as mencionou.

**Decisão** [alta].
1. *O grupo.* `melhoria` toma a entrada de uma linha adotada só quando o delta a fez mais rápida além da faixa, ou ela é nova. O subtítulo da página e a saída da ferramenta agora nomeiam as entradas que o delta fez mais rápidas e mais lentas. A página e `entries.json` foram escritos de novo a partir das mesmas execuções e notas (as de 89a74ef): `melhoria` 3, `nativo` 161, `parecido` 38, `lento` 43; mais rápidas no delta 1, mais lentas 4. A página carrega no Chromium headless com suas linhas e a nova frase. A linha de registro em `conformance/README.md` diz isso.
2. *O custo em tempo de uma melhoria é pesado.* README §1: o veredicto redeclarado lista toda entrada do G8 que o delta fez mais lenta além da faixa, e a aceitação do consultor diz para cada uma por que o custo é aceito ou quando é recuperado. Para este delta fiz isso no registro do crate: aceito, alguns microssegundos por linha contra uma meta de um milissegundo, com a recuperação como a linha do registro `state.imp.026`.
3. *Uma entrada de release é inteira no seu primeiro commit.* O primeiro commit de 0.2.0 (98e49c2) não tinha as sete linhas recusadas e agendadas que o plano nomeava. O orquestrador o refez antes do push. Depois de um push não poderia ter sido refeito: a tag é feita do primeiro commit que adiciona o título e nunca é movida. `tools/release.py check <crate>` falha numa versão que não é a do `Cargo.toml` e numa linha adotada, recusada ou agendada desde a entrada anterior que a entrada não nomeia. Testado: falha em 98e49c2 nomeando essas sete, e passa em be5b6a3. O orquestrador o roda antes do commit de release (`conformance.md` §4).
4. *`check_refs` em todo commit.* Uma linha de plano de 6.069 bytes ficou por cinco commits de dois papéis (E143). A regra "rode-o no que você escreveu" não obriga ninguém no momento de escrever. O hook PreToolUse `commit_refs.py` o roda nos arquivos `.md` e `.py` que um `git commit` registra sob `docs/`, `.claude/`, `tools/` e os READMEs da raiz, e bloqueia o commit com achados. Testado:
   - bloqueia um plano semeado por um `-m` com `;` e `&&`, uma mensagem heredoc, `git -C` e `VAR=… git commit`;
   - passa `git log --grep commit`, `echo git commit` e commits só de `crates/`;
   - um commit de quatro arquivos e um registro de decisão roda em cerca de 0,1 s.
5. *A contagem do plano.* O item 1 do passo 5 agora diz que toda execução do Ferrum cronometra o cm6 ao lado, então o cm6 rodou três vezes e a página lê duas.
6. *Minhas listas de leitura.* `guard.py paths` para os caminhos de escrita de um passo (o tipo `plan`), e os campos de `ledger.py` (o tipo `method`), cada um lido fora de uma lista em cinco ou mais chamadas (E147).

**Julgado pelo propósito.**
- *Passo 2* (as linhas e suas referências) fez os defeitos mais custosos, por referências em prosa. A regra do domínio corrigiu isso.
- *Passo 3* (o código por linha, sob portões por linha) fez o que serve: a mudança de toda linha ficou dentro dos seus behaviors (E10), e os portões nomearam todo teste que falhava (E155).
- *Verifiers do passo 4* (2,22M) pegaram os dois erros de `# Panics` e as linhas de deviation que nenhuma ferramenta conferia. M95 já moveu as linhas de deviation para uma ferramenta; M96 pede o mesmo dos textos de panics.
- *Passo 5* (a página e o release) deu ao mantenedor a comparação pedida, mas nenhum passo a leu em busca de regressões. O item 2 dá essa leitura à aceitação, onde está o julgamento.

**Por quê.**
- O mantenedor julga uma página pelo que ela mostra, então uma que conta uma lentidão como melhoria o engana. Isso é um erro escondido do pior tipo: nenhum portão falha nele.
- Um custo abaixo do cm6 está abaixo do piso de desempenho nativo. Pesá-lo pertence a onde a melhoria é aceita, porque é ali que a troca é feita.
- O hook e a checagem de release põem uma regra que obriga toda sessão onde a escrita acontece (M46), e cada uma foi vista falhar no defeito real.

**Perdido.**
- *Um critério do G8 sobre fatores constantes.* Um limite por entrada falharia por ruído e por trocas que o mantenedor quer, como correção por microssegundos. A pesagem é julgamento, e a ferramenta lhe dá sua lista.
- *O hook só na skill do orquestrador.* Essa é a regra que já falhou em E143.
- *Exigir toda linha do registro em toda entrada de changelog.* Repete linhas antigas em toda versão. As linhas que mudaram desde a entrada anterior são o que um leitor dessa versão precisa.

**Confiança.** Alta em 1, 3, 4 e 5 (cada um testado no caso real). Média no custo de 2 para aceitações posteriores, que E193 mede.

**Reabre.** Um bloqueio de hook julgado um falso positivo (E191); um release cuja entrada ainda precisou de um segundo commit (E192); uma entrada feita mais lenta que um veredicto redeclarado deixa sem nome (E193).

**Expectativas.**
- Resolvidas: E10, E95, E132, E157, E161, E173, E183, E187 confirmadas; E130 refutada; E143, E147, E155, E184 revistas; E150, E189 parciais.
- Abertas: E191 (o hook), E192 (a checagem de release), E193 (o custo em tempo).
- E162, E165, E171, E175 e E181 esperam o `ferrum-view`; E144 é da parte (c).

**Conferido contra (Checked against).**
- `tools/bench_report.py:101` (o grupo, mudado) e a execução dele com os argumentos da própria página ("changed in the delta: faster 1, slower 4").
- `docs/parity/ferrum-state/conformance/delta/bench/entries.json` (as quatro entradas).
- `tools/release.py` `commit_of` (o commit da tag é o primeiro que adiciona o título) e `check`, rodado num worktree de 98e49c2 (saída 1, sete linhas) e na árvore (saída 0, 17 de 17).
- `tools/check_refs.py` `main` (registros de decisão conferidos só por `docs` ou `docs/decisions`, que o hook passa).
- `tools/gates.py:150` (o portão g8 roda `cargo bench` e o `g8.ts` do cm6 num só portão, o fato por trás do passo 5 item 1).
- `python3 tools/ledger.py report ferrum-state` e as linhas de escape depois das de E187.

## 2026-12-15 · A revisão do fim da etapa do delta de melhorias do `ferrum-state`, parte (c): papéis e ferramentas

*Decidida pelo consultor, na parte (c) da revisão do fim da etapa (tipo `coherence`), sobre `docs/workflow/reviews/method-improvement-delta-roles-and-tools.md` (18 achados, números de linha em 1a88cc9). Texto que obriga: `.claude/skills/ferrum-run/SKILL.md` itens 7 e 10 e "What the work cost and missed"; `.claude/skills/ferrum-run/notes.md`; os docstrings de `tools/at_commit.py`, `tools/conf_check.py`, `tools/impl_check.py`, `tools/mir_graph.py` e `tools/ferrum_pub.py`; o `--help` de toda ferramenta de `tools/` que lê `sys.argv`; `tools/check_refs.py` `HELP`; `tools/README.md` (seu cabeçalho e as linhas de `at_commit`, `bench_report`, `conf_check`, `oracle_patch`, `src_readme`, e a linha sobre sondas).*

**Pergunta.** Quais achados do revisor são defeitos, quem corrige cada um, e o que impede cada tipo de voltar.

**Classificados.**

| Achado | Defeito? | Por quê, e o que foi feito |
|---|---|---|
| R1 | sim | O item 7 da skill guardava o stop-loss que M95 substituiu (uma continuação que passa sua linha com todo item commitado é incorporada). Reescrito a partir de §5. |
| R2 | sim | A skill punha a marca de release depois da parte (c); `conformance.md` §4 e README §7 item 2 (c) a fazem na aceitação, antes do próximo passo, e (c) só a confere. Reescrito. A marca está posta: `python3 tools/release.py plan` dá `ferrum-state-v0.2.0` em be5b6a3, tag remota no seu commit, e `release.py check ferrum-state` passa. |
| R3 | sim | Um valor de tamanho (60.000) que cresceu para 95.012. A frase agora declara o limite que importa (acima dos 30.000 que uma skill imprime inline), não um valor. |
| R4 | sim | Uma prática que M84 tornou método (README §5 "Gates runs", `tools/gates.py`) ficou nas notas, que dizem que tal prática as deixa. Removida. |
| R5, R6 | sim | O docstring e a linha de `at_commit` descreviam uma chamada por script de portão, que M94 substituiu por `gates.py` em toda execução. Ambos reescritos; o docstring agora diz o que `gates.py` faz com a árvore (a mantém no `wt` do `.scratch/` da sua execução, remove uma de outro commit), lido de `tools/gates.py:93` e `:378`. |
| R7 | sim | A linha guardava a recusa de M78 de um ponto dentro de um impl de trait estrangeiro, que a última parte de M78 removeu. Removida da linha. |
| R8 | sim | A linha de `items` não tinha `IMPROVED`, que a aceitação de Q233 fez a ferramenta derivar. Acrescentado. |
| R9 | sim | O docstring de `round --close` dizia que falha num ramo ou linha CLOSED que a cobertura lista; desde Q226 isso é uma linha `closed:reopened` (`tools/conf_check.py:2942`). O docstring é a referência, então seu erro era o que obrigava. Reescrito. |
| R10 | sim, seis | `mutants-missed --timeouts` (M86), a regra de `coverage` sobre testes ignorados, o `settled` de `recheck --results` (M91, E180), a checagem de `.scratch/` de `tree` (M68), os testes ignorados de `code` (M69), as opções opcionais de `row-gate`: cada um acrescentado ao seu docstring a partir do código. |
| R11 | sim | O docstring de `mir_graph` não tinha as arestas de M78 e seu segundo usuário, `g6 --row`. Acrescentado. |
| R12 | sim | Catorze linhas de `tools/README.md` guardam registros de teste e comportamento substituído ("no longer fails", "before the fixes"): um log numa tabela que o orquestrador lê em toda etapa (o arquivo tem 88.657 bytes, só a linha de `conf_check` 39.275). Um teste pertence ao registro da decisão que adotou a ferramenta (seu `**Checked against.**`), onde é história; na linha é uma segunda cópia que deriva. O cabeçalho agora diz isso. A varredura das catorze é do orquestrador, antes do S0 do `ferrum-view` (ele escreveu a maioria, das decisões que as citam), e a checagem `TRIAL` (próxima entrada) a guarda a partir de então. |
| R13 | não | O resultado de uma execução dado como motivo de uma regra ("quatro de cinco linhas … declararam casos que ela não faz (M69)") é um motivo com o id do seu registro, verdadeiro como declarado, e README §5 "Context" pede que uma regra dê seu motivo (W28). O que seria um defeito é um valor declarado como estado presente que deriva; nenhuma das linhas citadas é um. |
| R14 | sim | Sete ferramentas quebraram ou não imprimiram nada em `--help` enquanto o README faz de `--help` a referência. Toda ferramenta de `tools/` que lê `sys.argv` agora imprime seu docstring e sai com 0 em `-h` ou `--help` (`ferrum_pub` ganhou um docstring do seu bloco de comentário). `mir_graph` é um módulo, não um comando; sua linha diz isso. Para que a classe não volte, `check_refs` ganha `HELP`: um arquivo Python de `tools/` que lê `sys.argv` e não tem docstring, ou não nomeia nem `--help` nem `argparse`. Testado: antes da correção nomeava doze ferramentas: cinco das sete do revisor que quebravam (a sexta, `check_refs`, não nomeava `--help` em nenhum código então e foi corrigida com elas; a sétima, `mir_graph`, é um módulo e não lê `sys.argv`), e sete que imprimiam seu docstring só por um ramo para argumentos desconhecidos, cinco delas com saída 2; depois da correção, nenhuma, e cada uma das treze sai com 0 em `--help`. |
| R15 | sim | O `--label` da linha não tinha `cm6`. Acrescentado. |
| R16 | sim | "plan step 5 (g)" em linhas, docstrings e comentários de ferramentas apontava para o passo 5 do estágio de conformidade, e desde que o delta escreveu um passo 5 próprio lê-se como o do delta. Uma frase no cabeçalho das ferramentas agora diz que um passo citado de um estágio encerrado é o plano como esse estágio o rodou, no commit que o cabeçalho do plano nomeia (o passo 5 (a) a (i) sendo o do estágio de conformidade), e o cabeçalho do plano nomeia ambos os commits (a entrada do crate do mesmo dia). Reescrever uns quarenta comentários corrigiria o mesmo em quarenta lugares que derivam de novo. |
| R17 | sim | O "Used in" de `conf_check` e `oracle_patch` nomeava só o orquestrador; workers rodam `line`, `round-check`, `mutant-probe`, os comandos de reconferência, `g6 --row`, `run`, `join`, `clauses`. Reescrito a partir das definições. |
| R18 | não | Dois tipos de sonda: as commitadas de um chunk de especificação e as execuções descartáveis de um pesquisador. A linha agora diz qual é qual, e como a execução de um pesquisador chega a uma decisão (a entrada e a saída que seu relatório cita). |

**Por que a varredura é do orquestrador e a checagem vem depois.** O hook de commit roda `check_refs` em todo `tools/README.md` commitado, então uma checagem `TRIAL` commitada antes da varredura bloqueia toda edição do arquivo até a varredura estar feita. Essa é a ordem desejada: a varredura é a próxima edição do arquivo. Fazê-la nesta chamada significaria ler 88 KB de linhas para remover cláusulas cuja substituição precisa das decisões que cada uma cita, que o orquestrador, que as escreveu, lê a custo menor.

**Perdido.**
- *Deixar os registros de teste* como evidência de que cada ferramenta foi testada. A evidência é o `**Checked against.**` da decisão, que `check_refs` `CHECKED` já exige; a cópia da linha é o que derivou (R5, R7, R9 foram cada um uma linha ou docstring que guardava um comportamento anterior).
- *Uma checagem dinâmica de `--help`* que rode toda ferramenta no commit. Rodaria uma ferramenta cujo tratamento de argumentos está quebrado com `--help` como argumento: na execução do revisor, `spec_facts` e `oracle_fresh` o tomaram por um nome de crate e falharam lendo seu diretório, e uma ferramenta que escreve antes de falhar escreveria ali. A checagem estática nomeia a forma, e a correção são as mesmas três linhas em todo lugar.

**Confiança.** Alta em toda classificação (cada uma lida contra o código ou a decisão que cita). Média de que a forma estática de `HELP` nunca perde uma ferramenta que nomeia `--help` sem respondê-lo; a execução de `--help` por um leitor o mostraria.

**Reabre.** Uma ferramenta cujo `--help` falha enquanto `HELP` passa; uma linha de `tools/README.md` que guarda um teste depois da varredura.

**Conferido contra (Checked against).**
- `tools/gates.py:93`, `:378` a `:381` (a árvore da execução).
- `tools/conf_check.py:2926` a `:2942` (`closed:reopened`), `:2436` a `:2460` (`--timeouts`), `:1102` (`coverage`).
- `tools/impl_check.py:1055` a `:1067` (as opções de `row_gate`), `:1023` (a checagem de `.scratch/`), `:975` (os testes ignorados de `code`).
- `tools/mir_graph.py:170` a `:182`, `:232` a `:240` (as arestas de M78).
- `python3 tools/<tool>.py --help` em cada uma das treze ferramentas depois da mudança: saída 0, o docstring impresso.
- `python3 tools/check_refs.py tools`: `HELP` 12 antes da correção, 0 depois.
- `python3 tools/release.py plan` e `python3 tools/release.py check ferrum-state` (a marca de release).

## 2026-12-15 · `check_refs` `TRIAL`: uma linha de `tools/README.md` declara o que a ferramenta faz agora

*Decidida pelo consultor, na parte (c) da revisão do fim da etapa do delta de melhorias do `ferrum-state` (R12 da revisão de papéis e ferramentas; a entrada anterior). Texto que obriga: `tools/check_refs.py` `TRIAL` e seu docstring. Ledger: E194.*

**Decisão.** `check_refs` falha numa linha de `tools/README.md` que guarda "tried" ou "seen to fail". Catorze linhas a falham neste commit, então o hook de commit bloqueia o próximo commit do arquivo até serem varridas. A varredura é do orquestrador, antes do S0 do `ferrum-view`: em cada linha, todo registro de teste e toda cláusula sobre um comportamento que uma mudança substituiu saem (cada um já está no registro que sua decisão escreveu, ou no git), e o que a ferramenta faz agora fica, conferido contra seu docstring onde os dois diferem (o docstring é a referência). Uma linha cuja única declaração de um comportamento está dentro de um registro de teste guarda o comportamento, reescrito como o que a ferramenta faz.

**Por que uma checagem.** A regra "um arquivo vivo guarda o estado atual" já estava escrita (`.claude/rules/writing.md`, M64 para planos e cartões) e não valeu para este arquivo: toda mudança de ferramenta acrescentava seu teste à sua linha, a edição mais barata, e nada mostrava o crescimento (o precedente de M34 a M38). Uma checagem de forma na escrita é o que valeu para planos (`PLAN`) e registros de decisão (`CHECKED`).

**Perdido.** *Um limite de tamanho por linha,* como `PLAN` tem por linha: a linha de `conf_check` é longa porque a ferramenta tem muitos subcomandos, e um limite a dividiria sem remover o que deriva.

**Confiança.** Alta de que a checagem nomeia as cláusulas pretendidas (suas catorze linhas foram lidas por elas); média de que a varredura leva o arquivo abaixo de 70.000 bytes (E194).

**Reabre.** Uma linha que precise de "tried" para declarar o que a ferramenta faz.

**Conferido contra (Checked against).** `python3 tools/check_refs.py tools/README.md`: 14 achados `TRIAL` neste commit, nas linhas 16, 19, 24 a 34 e 36; `tools/check_refs.py` `check_state` (onde a checagem roda) e `main` (o hook passa o arquivo commitado por nome).

## 2026-12-15 · A revisão do fim da etapa do delta de melhorias do `ferrum-state`, parte (c): o método

*Decidida pelo consultor, na parte (c) da revisão do fim da etapa (tipo `coherence`), sobre `docs/workflow/reviews/method-improvement-delta-method.md` (26 achados, números de linha em 1a88cc9). Texto que obriga: `docs/workflow/conformance.md` §2 G5 "Improvements", §4 e Apêndice A; `docs/workflow/implementation.md` §6; `docs/workflow/specification.md` o esquema de `raw/behaviors.jsonl` e o passo S6; `docs/workflow/README.md` §1 "When an improvement is made", a tabela de §3, §5 "Budgets" e "Versions", §7 item 2 (b), §8; `docs/foundation/ferrum-foundation.md` "Status"; `docs/workflow/questions.md` M96; `tools/gates.py` `NIGHTLY`; `docs/parity/ferrum-state/questions.md` Q234; o escape do ledger de 2026-12-15 sobre o critério do G5.*

**Pergunta.** Quais achados do revisor são defeitos, quem corrige cada um, e que regra distingue a história que pertence a texto que obriga da que não pertence.

**A regra para a classe (d).** O resultado de uma execução dentro de texto que obriga é mantido quando é o motivo da regra numa cláusula, verdadeiro como história datada, com o id do seu registro: README §5 "Context" pede que uma regra carregue seu motivo, e um leitor que encontra uma regra sem um não sabe dizer se um caso novo cai dentro dela (W28). É um defeito quando é um valor declarado como estado presente que deriva (um tamanho, uma contagem "do crate"), quando contradiz a regra ao lado, ou quando é uma história mais longa que seu motivo (uma lista de execuções). Por essa regra R11, R12, R13, R14, R15, R18, R19, R20 e R21 são mantidos: cada um é uma cláusula com seu registro, verdadeira sobre a execução que nomeia (os 4.950 fixtures de R21 são a contagem em W39 e W40, que ele cita). R10 e R17 são removidos, e R16 ganha seu registro.

**Classificados.**

| Achado | Defeito? | Por quê, e o que foi feito |
|---|---|---|
| R1, R2 | sim | Os roteiros ainda tinham `src/README.md` escrito à mão depois do veredicto; M72 o fez gerado por `tools/src_readme.py` e conferido em todo portão. Ambos reescritos. |
| R3 | sim | A redeclaração nomeava só G4 a G6; M93 (G2 no crate inteiro) e README §1 (G8 para as entradas feitas mais lentas) precisam dos outros, e o veredicto redeclarado rodou os dez. Reescrito para "todo portão roda de novo no último commit do delta". |
| R4 | sim, meu | O plano do delta escreveu o critério do G5 sem a cláusula do roteiro de que uma melhoria cuja diferença nenhum gerador produziu não passa, e sete das dez linhas adotadas passaram sem nenhum caso novo diferindo. Se a cláusula deveria falhá-las depende do que ela serve, o que nenhuma decisão diz (foi escrita com D16 antes de existir qualquer linha), e as linhas diferem: três recusam uma entrada que geradores que sorteiam chamadas válidas talvez nunca façam, uma muda como um valor é construído, três mudam resultados de chamadas válidas. Isso precisa de fatos ainda não reunidos (a cobertura das linhas com patch pelos casos novos; qual gerador sorteia as chamadas de cada linha), então é levantado como Q234 e não decidido aqui. Enquanto isso a cláusula fica, e o roteiro diz que um veredicto lista cada uma dessas linhas ao lado do G5 até Q234 ser decidida; a linha do G5 do veredicto redeclarado ganha essa lista (o registro do orquestrador). O escape está no ledger (classe `decision`, fix `open`, Q234). |
| R5 | sim | "Toda linha `candidate` é resolvida ali" lia-se como nenhuma candidata sobrevivendo ao delta, enquanto seis candidatas levam um `when` posterior que o G6 aceita. Reescrito: o delta resolve as candidatas cujo ponto é o delta, e o veredicto lista as outras com seu ponto. |
| R6 | sim | S6 descrevia a revisão como uma chamada do consultor; são as três partes de README §7 item 2 desde M65. Reescrito. |
| R7 | sim | `g8_pairs` de `raw/improvements.jsonl` (Q225), que `conf_check g8` e `bench_report` leem, não estava no esquema. Acrescentado depois de `note`, de `tools/conf_check.py:1224` (o que um par deve ser). |
| R8 | sim | Toda linha de `raw/behaviors.jsonl` do `ferrum-state` guarda `deps` (tags D1, D2, D5, D6, D8), que o esquema não lista. Rastreado: M3 (2026-11-10) o fez a tag das decisões fundamentais de que um comportamento depende, lido pelas regras de fixture daquela época; a reescrita de 8f31316 (2026-11-13) substituiu essas regras pelas classes de texto de `specification.md` §5 item 3, uma propriedade do comportamento, e largou o campo do esquema e do cartão. Nenhuma regra o escreve e nenhuma checagem o lê; só `tools/spec_synth.py` o renderiza como uma coluna. Um campo morto em linhas que os auditores do próximo crate leem como exemplos é um campo que podem copiar, então sai: o orquestrador o remove das linhas e da coluna, com `spec_check` passando (as linhas são os dados da especificação, não minhas para escrever). |
| R9 | sim | O modelo de cartão do verifier ainda tinha linhas acrescentadas à mão; `conf_check line` as escreve e confere (M91, M92). Reescrito. |
| R10 | sim | Um tamanho lembrado ao lado da regra que o proíbe. O valor e a história de I7 removidos; o motivo fica como uma cláusula com M61. |
| R16 | sim, baixo | O parêntese nomeava textos que já foram corrigidos; agora cita W78 e W79, onde o estado que descreve é datado. |
| R17 | sim | O parêntese final da regra de orçamentos era uma lista de execuções além do seu motivo (os próprios valores da regra carregam seus registros). Removido. |
| R22 | sim | "D1–D8" na tabela, onde D1 a D10 são fundamentais e D9 é transversal para o código. Reescrito. |
| R23 | sim | A fundação dava o valor do veredicto ao lado do ponteiro para seu único lar, e o valor ficou obsoleto na redeclaração. Agora só aponta. |
| R24 | sim | A reconferência de versão de §8 é "no início de cada etapa"; o delta é rodado como uma etapa (README §7 o revisa como uma) e nenhuma foi registrada no seu início. §8 agora diz que um delta de melhorias é incluído. A reconferência contra 2.1.339 vence no S0 do `ferrum-view`, do orquestrador. |
| R25 | sim | Dois fatos em que o método se apoia não estavam em §8. Acrescentados em 2.1.339: hooks rodam em subagentes (testado aqui: `no_wait_loop.py` bloqueou um laço de espera neste subagente), e a recusa do proxy da nuvem a um push de tag (lido, não testado: nenhuma sessão na nuvem aqui). |
| R26 | sim | O **Blocks** de M96 nomeava sondas que nunca foram commitadas. Agora declara a propriedade que uma sonda precisa e faz a execução que testa a checagem escrevê-la e commitá-la. |

**O nightly (o R12 da revisão do crate).** O nightly datado da cobertura tinha dois lares no papel (README §5 "um plano o nomeia", e `tools/gates.py` `NIGHTLY`) e um de fato. `NIGHTLY` é seu lar; README §5 e o comentário o dizem. A linha de preparação do arquivo de progresso é do orquestrador.

**Perdido.**
- *Decidir R4 agora removendo a cláusula* (G1 e G3 conferem as fixtures e testes das linhas). Escreveria uma condição de passagem a partir do caso à mão, e o caso mostra que o que a cláusula serve é desconhecido; uma remoção errada passa em silêncio em todo delta posterior.
- *Falhar o G5 agora para as sete linhas.* O veredicto foi aceito com sua evidência nomeada; até Q234 dizer o que a cláusula exige, uma falha seria tão infundada quanto a passagem, e a lista ao lado do G5 torna a lacuna visível a todo leitor.
- *Remover todo resultado de execução do texto que obriga* (R11 a R21). Despiria os motivos, para os quais a história do método é guardada (o mantenedor, 2026-11-14); o defeito é o valor que deriva.

**Confiança.** Alta em toda classificação, cada uma lida contra seu outro lado. Média no limite da regra da classe (d) ("mais longa que seu motivo" é julgamento); os achados (d) da próxima varredura mostrarão se é lido do mesmo modo.

**Reabre.** Uma história de uma cláusula mantida que se revele falsa ou derivando; a resposta de Q234, que reescreve a cláusula do G5.

**Conferido contra (Checked against).**
- `docs/parity/ferrum-state/conformance/delta/step4/g5.txt:1-11` (as sete linhas com 0 casos diferindo, 25.830 casos novos) e `git show 3242df0:docs/parity/ferrum-state/plan.md` passo 4 (o critério sem a cláusula).
- `git log -S"no generator produced" -- docs/workflow/conformance.md`: escrita em 58321ee (D16).
- `mirrors/claude-code-docs/en/hooks.md:279` ("Hook locations") e `mirrors/claude-code-docs/en/cloud-environments.md:310` ("GitHub proxy").
- `crates/ferrum-state/src/README.md:3` (gerado) para R1 e R2; `git show 8f31316` (as linhas de esquema e cartão que largaram `deps`), `docs/decisions/method.md` M3, `grep deps tools/*.py` (só `spec_synth.py:56` e usos não relacionados) para R8; `tools/conf_check.py --help` (`line`) para R9; `tools/gates.py:40` para o nightly.

## 2026-12-16 · A vitrine: uma página pública à parte das etapas (substitui a parte da página de M73)

*Decididos pelo mantenedor: o propósito, a língua e o momento. Decidido pelo consultor: o resto. Texto que obriga: [`docs/showcase/README.md`](../showcase/README-ptbr.md); [`docs/workflow/README.md`](../workflow/README-ptbr.md) §1 (o custo de uma melhoria em tempo) e §6 (o relatório de uma etapa que termina com o G8); `docs/progress/ferrum-view.md` "Next". As palavras do mantenedor: [`dev/maintainer/instructions/2026-12-16-vitrine-de-desempenho.md`](../../../maintainer/instructions/2026-12-16-vitrine-de-desempenho.md).*

**Pergunta.** O mantenedor julgou errada, de três maneiras, a página que M73 fez (`dev/maintainer/reports/ferrum-state-desempenho.html`):
- Ela é feia, não responsiva e confusa.
- Ele queria uma vitrine. Ela deve ser pública e prática, mostrar o que muda para quem edita, e cobrir todos os crates numa só página com um seletor. Deve ser construída à parte das etapas, escrita por uma IA, sem exagero e sem mentira. A página atual poderia servir, depois de redesenhada, como seu nível técnico.
- Velocidade não é a única medida de uma melhoria. `state.imp.001` melhora a edição para quem edita a um custo em tempo, e a página não deve ser um passo que conduza o código só para a velocidade, embora a velocidade não deva ser negligenciada.

**O que conferi.**
- *A página.* Abri no Chromium headless com 1280 e 390 pixels de largura.
  - O gráfico tem uma linha para cada um de 40 módulos, em escala logarítmica.
  - A legenda usa `max(1,25; 1+2s)` e expoentes de crescimento.
  - A tabela tem 245 linhas indexadas por ids do inventário.
  - Com 390 pixels o eixo do gráfico colapsa e a tabela rola para o lado.
  - Ela mede só velocidade, de modo que `state.imp.001`, que põe o cursor corretamente em clusters que o cm6 divide, aparece como quatro pontos laranja "mais lento".

  A objeção está certa e não repousa em mal-entendido. Li mal o pedido de 2026-12-13 ([`dev/maintainer/instructions/2026-12-13-relatorio-de-benchmark.md`](../../../maintainer/instructions/2026-12-13-relatorio-de-benchmark.md)) como um relatório interno para o mantenedor anexado a cada etapa, e o entreguei a uma ferramenta sozinha.
- *Se o código foi conduzido pela velocidade.* A única consequência da página para o código é a candidata `state.imp.026`. O próprio campo `better` dela diz que ela recupera a velocidade do piso em texto que não precisa de segmentação "com os mesmos resultados". Ela nunca desfaz `state.imp.001`. A regra de `docs/workflow/README.md` §1 dizia "quando for recuperado" sem outra medida além do tempo do cm6, de modo que sua redação pendia para o lado que o mantenedor teme.
- *Uma razão extrema.* A maior razão da tabela, 8.614 em 100n (`docs/parity/ferrum-state/conformance/delta/bench/entries.json`, `char.find_cluster_break.back_cluster`: cm6 721.318.481 ns, Ferrum 83.739 ns; crescimento 1,98 contra 0,99), vezes uma busca para trás sobre um `a` seguido de 9.999 acentos combinantes (`crates/ferrum-state/benches/g8.rs:253-256`). A diferença é real, mas ninguém digita tal texto. Na frente de uma vitrine enganaria.

**Decisão** [alta sobre a separação e sobre as checagens de honestidade; média sobre a lista de cenários, que as execuções do plano refinam].
1. **Duas coisas, mantidas separadas.**
   - A medida de engenharia do custo em tempo de uma etapa fica dentro das etapas, como dados e listas. São as contagens e listas de [`tools/bench_report.py`](../../../../tools/bench_report.py), que o veredicto redeclarado e o parágrafo do relatório da etapa leem.
   - Nenhuma etapa escreve mais uma página.
   - A vitrine é um trabalho à parte. Ela lê crates numa marca de versão e não é portão: [`docs/showcase/README.md`](../showcase/README-ptbr.md).
2. **O critério para o tempo ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §1).** O custo de uma melhoria em tempo é julgado pelo que uma pessoa pode perceber, contra as metas de [`docs/foundation/ferrum-foundation.md`](../foundation/ferrum-foundation-ptbr.md) §1, e pelo que a linha dá. Ser mais lento que o cm6 numa entrada não é, por si só, motivo para recusar ou adiar uma melhoria. Uma recuperação de tempo nunca desfaz o que uma linha muda. Uma lentidão que ninguém pesou continua sendo um defeito.
3. **O que é a vitrine.**
   - Uma página, em inglês, para cada crate lançado, com um seletor.
   - Uma frente prática construída a partir de cenários de uso real do primeiro consumidor. Cada um roda do mesmo modo no cm6 e no Ferrum e é posto contra as metas de percepção.
   - Mais que velocidade, onde uma execução a mede: correção em texto real, memória e pausas (as digitações mais lentas).
   - Um segundo nível, "todas as medições", reconstruído a partir do cálculo de `bench_report.py`.
   - O design é julgado pelo mantenedor em capturas de tela de desktop e de celular.
4. **A honestidade é checada, não prometida.**
   - Todo número da página está ligado a uma chave de dados commitados, e uma checagem falha diante de qualquer número sem ligação.
   - Um revisor que não seja o redator lê cada afirmação contra seus dados.
   - Nenhuma razão de operação única aparece na frente.
   - A página declara suas condições.

   A prosa e o design pedem julgamento, que é trabalho de agente. Os números e sua procedência são dados, que é trabalho de ferramenta ([`docs/foundation/maintainer-intent.md`](../foundation/maintainer-intent-ptbr.md) "How it is reached").
5. **Quando.** Agora, para o `ferrum-state`, antes do S0 do `ferrum-view` e depois dos dois itens de método já devidos (o mantenedor). A vitrine é então atualizada depois do lançamento de cada crate. Seu plano é escrito numa chamada `plan showcase`, com a leitura desse tipo sobre o harness do cm6 e os executores de benchmark. Esta entrada não escreve passo de plano.
6. **O que é removido.**
   - A exigência de que uma etapa escreva uma página ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §6) é removida agora.
   - O escritor de HTML de `tools/bench_report.py` não é rodado por nenhuma etapa daqui em diante. É removido ou reescrito quando o segundo nível da vitrine o substituir, no passo desse plano.
   - Sua linha em [`tools/README.md`](../../tools/README-ptbr.md) muda na varredura desse arquivo feita pelo orquestrador (E194), já que o hook de commit bloqueia o arquivo até a varredura.
   - A página antiga e seu artefato privado ficam como registro de M73 até lá.

**Perdido.**
- *Manter a página por etapa e só redesenhá-la.* Isso responderia ao primeiro ponto e perderia os outros dois: a página continuaria um relatório interno anexado a um portão e mediria só velocidade.
- *Uma vitrine escrita inteiramente por uma ferramenta.* O mantenedor duvidou de que pudesse ser boa, e concordo: escolher o que mostrar e explicá-lo a um leitor é julgamento. Uma ferramenta mantém os números honestos.
- *Uma vitrine escrita inteiramente por um agente, números inclusos.* Seis escapes deste crate escreveram um fato de memória (Q161 a Q223). Um número numa página pública sem ligação a dados é o mesmo defeito onde um leitor não o vê.
- *Construir a vitrine depois do `ferrum-view`.* Cenários como rolar um documento longo ficariam melhores então. Mas o quadro seria desenhado depois e sem o retorno do mantenedor sobre seu design, e o mantenedor escolheu agora.

**Confiança.** Alta sobre a separação e sobre as checagens. Média sobre os cenários e sobre as medidas além da velocidade: memória e pausas comparadas entre V8 e código nativo precisam de um método que a pesquisa do plano tem de mostrar justo antes de qualquer das duas aparecer.

**Reabre.**
- O mantenedor julgando que a primeira versão ainda não é o que pediu.
- Um revisor achando uma afirmação que os dados não sustentam depois de as checagens passarem.
- Uma medida além da velocidade que não possa ser comparada com justiça; ela é então deixada fora da página com o motivo, não aproximada.

**Conferido contra (Checked against).** Nenhum passo de plano é escrito aqui. Os fatos acima repousam em `docs/parity/ferrum-state/conformance/delta/bench/entries.json` (lido com `python3 -c`), `crates/ferrum-state/benches/g8.rs:253-256`, a linha `state.imp.026` de `docs/parity/ferrum-state/raw/improvements.jsonl`, e nas duas capturas de tela da página tiradas com `/usr/bin/chromium --headless --screenshot` nas larguras 1280 e 390.

## 2026-12-16 · Todos os tamanhos, e os tamanhos que as pessoas editam

*Decidida pelo consultor, sobre a objeção do mantenedor do mesmo dia de que a página de benchmark julgava tudo no extremo, "como se a pessoa na linha gigante fosse o caso mais importante e comum". Texto que obriga: `tools/bench_report.py` (suas listas e docstring); [`docs/showcase/README.md`](../showcase/README-ptbr.md) "The sizes people edit"; a linha `state.imp.027` de `docs/parity/ferrum-state/raw/improvements.jsonl`.*

**Pergunta.** A página agrupava cada uma de 245 entradas do G8 pela sua razão só no último tamanho (100n: de 10.000 a 10.000.000 de elementos, conforme a entrada). A objeção está certa, e o que essa escolha escondeu?

**O que conferi.**
- `compute` de `tools/bench_report.py` lia só `per[-1]`, tanto para o grupo quanto para "deixada mais lenta pelo delta". Os três tamanhos do G8 existem para medir crescimento (`conf_check g8 --growth`); uma pessoa edita, na maior parte, documentos muito abaixo do último tamanho.
- Rodei a ferramenta, alterada para julgar todos os tamanhos, sobre os arquivos do delta (`docs/parity/ferrum-state/conformance/delta/bench/`, os argumentos de `docs/parity/ferrum-state/conformance/README.md:87`):
  - A lista de entradas deixadas mais lentas pelo delta não muda: as mesmas quatro, cada uma nos três tamanhos. A aceitação do veredicto redeclarado ([`docs/decisions/ferrum-state.md`](ferrum-state-ptbr.md), "What the improvement delta cost in time") se mantém.
  - 54 entradas são mais lentas que o cm6 além da faixa em algum tamanho. 11 delas só abaixo do último tamanho, e a página as mostrava como `parecido` ou `nativo`. A pior: `text.of` (construir um documento a partir de suas linhas, o que abrir um arquivo faz), 528.285 ns contra 128.176 do cm6 em 10.000 linhas, e cerca do dobro do cm6 em 1.000.000 de linhas, onde as duas execuções do cm6 diferem o bastante para alargar a faixa a 3,3.
  - 50 das 54 não estão sob `state.imp.026`, estavam todas presentes na 0.1.0 (`floor-rust.jsonl`), e nunca tinham sido pesadas. O registro de 2026-12-15 dizia que ser mais lento que o cm6 está abaixo do piso de desempenho nativo, e no entanto só as quatro do delta ganharam linha.

**Decisão** [alta].
1. **A objeção está certa.** Nenhuma medida é classificada só pelo seu maior tamanho.
   - Para a engenharia, `tools/bench_report.py` lista uma entrada como deixada mais lenta, ou como mais lenta que o cm6, quando o é em qualquer tamanho, e nomeia os tamanhos. Ele imprime a lista de entradas mais lentas que o cm6, para que um veredicto redeclarado e um relatório de etapa possam lê-la.
   - Para a vitrine, os tamanhos são os de notas reais, medidos de um corpus commitado. O documento típico é a manchete, um grande é uma segunda afirmação, e um extremo construído fica no nível de detalhe, rotulado como extremo.
2. **As 51 entradas mais lentas que o cm6 fora de `state.imp.026` são uma linha de registro, `state.imp.027` (`candidate`).** Ela é avaliada nas execuções de cenário da vitrine, que cronometram abrir, digitar e colar em documentos realistas dos dois lados, e no mais tardar no próximo delta de código do `ferrum-state`. As entradas do caminho de edição (`text.replace`, `change_set.apply`, as entradas de transação) são pesadas antes que a implementação do `ferrum-view` as ponha em cada digitação.
   - Uma linha e não 51, porque a pergunta é uma só: se alguma alcança uma escala que uma pessoa percebe num documento realista. A resposta vem dos cenários, não de cada entrada.
   - Não se sabe que alguma seja perceptível. As diferenças do caminho de edição são microssegundos contra a meta de 1 ms por digitação. A diferença de `text.of` é sentida uma vez, ao abrir: cerca de 0,4 ms em 10.000 linhas e cerca de 30 ms em 1.000.000. `long.replace` (4,4 ms contra 136 ns) aparece só numa única linha de 10.000.000 de caracteres, e sua causa no cm6 não foi rastreada.

**Perdido.**
- *Julgar no menor tamanho, ou num intermediário.* Qualquer um só moveria o ponto cego.
- *Um tamanho típico fixado por mim.* Seria um número escrito de memória. A vitrine o mede de notas reais.
- *Uma linha por entrada.* Responderia 51 vezes a uma pergunta que uma execução de cenário responde, com a mesma evidência.
- *Deixar as 50 sem registro como "não do delta".* O piso é o cm6, seja qual for a versão que introduziu uma diferença, e a intenção do mantenedor proíbe passar em silêncio por um modo de ser melhor.

**Confiança.** Alta sobre julgar todos os tamanhos e sobre a linha. Média sobre os tamanhos realistas, que dependem de um corpus que o plano tem de achar e justificar.

**Reabre.** Uma execução de cenário mostrando uma diferença que uma pessoa percebe, o que torna agendado o trabalho da linha; um corpus que não se possa mostrar representativo.

**Conferido contra (Checked against).** `compute` de `tools/bench_report.py` (as listas `slower_cm6` e `slower_before`), rodado sobre `g8-1-cm6.jsonl`, `g8-2-cm6.jsonl`, `g8-1-rust.jsonl`, `g8-2-rust.jsonl` e `floor-rust.jsonl` de `docs/parity/ferrum-state/conformance/delta/bench/`. Saída: "changed in the delta: faster 1, slower 4", cada uma em n, 10n e 100n; "slower than cm6 at some size: 54". `python3 tools/conf_check.py ferrum-state g6` passa com a nova linha. Nenhum passo de plano é escrito aqui.

## 2026-12-16 · Memória, partida a frio e trabalho paralelo na vitrine

*Decididos pelo mantenedor: estes três são mostrados. Decidido pelo consultor: como são medidos e o que se afirma. Texto que obriga: [`docs/showcase/README.md`](../showcase/README-ptbr.md) "More than speed". As palavras dele, em conversa: "considere também incluir memória, partida a frio e trabalho paralelo na vitrine".*

**Pergunta.** Como mostrar memória, partida a frio e trabalho paralelo sem exagerar, dado que um dos lados roda em V8?

**Decisão** [alta sobre o que cada um mede; média sobre se cada comparação se revela justa, o que a pesquisa do plano mostra].
1. **Memória.**
   - O que se compara é o que um documento custa para ser mantido, aberto e editado com seu histórico de estados. O lado do Ferrum são bytes contados por um alocador. O lado do cm6 é o crescimento do heap do V8 depois de uma coleta forçada, que inclui os cabeçalhos de objeto do V8, um custo real para uma aplicação.
   - O custo fixo de um runtime JavaScript é mostrado à parte e rotulado como do runtime. Somá-lo à cifra do cm6 cobraria do código do cm6 o seu hospedeiro. Deixá-lo de fora esconderia o que um embedder paga.
2. **Partida a frio.**
   - A cifra é o tempo de um processo que não fez nada até um estado que guarda o documento e recebeu suas primeiras edições.
   - As primeiras digitações são mostradas contra as estáveis, porque o JavaScript é compilado enquanto roda e uma pessoa sente esse aquecimento no começo de uma sessão.
   - A partida do próprio runtime é à parte e rotulada, pelo mesmo motivo do item 1.
   - Uma partida de navegador ou de Electron não é afirmada a menos que seja medida.
3. **Trabalho paralelo.**
   - A cifra são os tempos das digitações enquanto uma busca ou um índice roda sobre um instantâneo do estado em outra thread.
   - O cm6 é mostrado dos dois modos em que uma aplicação pode fazê-lo: na sua única thread, e num worker que recebe uma cópia do texto, com o custo da cópia. Mostrar só o primeiro seria o exagero.
   - A thread é a do cenário, como seria a de uma aplicação (D6: nenhum crate da fundação inicia uma). O que a página credita ao Ferrum é que um estado pode ser compartilhado sem cópia.
4. **Quando uma comparação não é justa.** Uma medida sem contrapartida justa é mostrada para o Ferrum, com o motivo. Isto substitui o "deixada fora da página" da entrada anterior, já que o mantenedor quer estas medidas mostradas, e uma aproximação continua nunca sendo escrita.

**Perdido.**
- *Comparar o RSS do processo do Node com um binário nativo.* Mistura o runtime com o motor numa só cifra e seria a maior e menos honesta diferença da página.
- *Comparar só o cm6 na thread principal para trabalho paralelo.* Nenhuma aplicação séria de cm6 o deixaria assim num trabalho longo.

**Reabre.** A pesquisa do plano mostrando que o crescimento do heap do V8 depois da coleta não mede o que um documento guarda, por exemplo por causa de strings construídas sob demanda. A medida é então mostrada só para o Ferrum, com esse motivo.

**Conferido contra (Checked against).** Nenhum passo de plano é escrito aqui, e a entrada não repousa em nenhuma execução. Os fatos que cita são D6 em [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md) e [`docs/foundation/ferrum-foundation.md`](../foundation/ferrum-foundation-ptbr.md) §1 ("fast startup").
