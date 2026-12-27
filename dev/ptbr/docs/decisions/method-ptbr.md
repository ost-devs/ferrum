> Tradução para leitura de `docs/decisions/method.md` (commit `693af054`). O original em inglês é o que vale.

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

## 2026-12-16 · O plano da vitrine

*Decidida pelo consultor, na chamada `plan showcase` que a entrada "2026-12-16 · The showcase: a public page apart from the stages" pediu. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md); [`.claude/agents/showcase-writer.md`](../../claude/agents/showcase-writer-ptbr.md), [`.claude/agents/showcase-reviewer.md`](../../claude/agents/showcase-reviewer-ptbr.md); `tools/card_check.py` e `tools/check_refs.py` (`PLAN`, `CARD`) para o plano e os cartões da vitrine; [`docs/showcase/questions.md`](../showcase/questions-ptbr.md); `.gitignore`.*

**Pergunta.** Como se constrói a primeira versão da vitrine, para o `ferrum-state` 0.2.0: o que ela lê, quem escreve cada parte, quais checagens a mantêm honesta, em que ordem, a que custo.

**Decisão** [alta sobre a ordem, os papéis e as checagens; média sobre os orçamentos, que nenhuma execução desses tipos precificou, e sobre o corpus, que o passo 4 julga].
1. **O que se compara.** O crate lançado na sua marca de versão, numa árvore que `tools/at_commit.py` faz com os runners da vitrine carregados nela, contra o cm6 como as aplicações o rodam: o pacote npm publicado, com suas dependências mantidas nas versões do veredicto por um lockfile. O harness roda o cm6 a partir do seu código-fonte TypeScript, o que é certo para fixtures e errado para uma afirmação pública sobre o que uma aplicação recebe; uma página com duas formas de cm6 seria também dois conjuntos de condições. O `@codemirror/state` 6.7.6 declara `@marijn/find-cluster-break` `^1.0.0`, de modo que, sem o lockfile, um 1.x posterior poderia mudar a regra de clusters do cm6 na página e não no veredicto. O runner do Ferrum é um pacote à parte, para que o workspace do crate, seus portões e seu `Cargo.toml` nunca o vejam, com seu lockfile mantido nas versões do lockfile da raiz (D2 nomeia a versão do `unicode-segmentation` que o lockfile da raiz guarda).
2. **Dois papéis novos, não um reaproveitamento.** O `showcase-writer` escreve a ferramenta de checagem, o corpus, os runners e a página, uma parte por execução. O `showcase-reviewer` lê a página com olhos novos. Nenhum papel existente serve. Um `test-writer` é definido pela cegueira à implementação e pelos testes do cm6, e nenhum dos dois se aplica aqui, e suas regras de escrita alcançam `crates/`. Um `verifier` escreve registros de conformidade, e um `coherence-reviewer` lê documentos atrás de deriva, não afirmações contra dados. O writer pode buscar na web (o corpus) e acionar os dois pesquisadores; não pode escrever sob `crates/` nem `docs/parity/`. A execução que escreve `tools/showcase.py` nunca é a que escreve a página, porque a checagem é o portão da página.
3. **As checagens de honestidade são de uma ferramenta.** A entrada de 2026-12-16 pediu que uma checagem falhasse diante de qualquer número sem ligação. `tools/showcase.py check` faz mais que isso, porque cada falha adicional que ela encontra é uma que um revisor teria de achar lendo:
   - recalcula cada número ligado com uma só formatação, que o construtor da página importa;
   - mantém as chaves do G8 fora da frente;
   - exige que toda condição da execução seja declarada;
   - confere que as barras são proporcionais aos seus valores (um eixo truncado é o gráfico mais comum que exagera);
   - recusa qualquer coisa carregada da rede.

   Os números são renderizados quando a página é construída, não no navegador, para que a checagem os leia no arquivo. Cada falha tem um caso semeado em `selftest`, para que se veja a checagem falhar.
4. **Tamanhos e extremos a partir de dados.** O documento típico é o percentil 50 do corpus por bytes e o grande é o 99. Uma entrada do G8 é rotulada como extremo quando sua entrada excede o maior valor do corpus na dimensão que seu `n` conta. A entrada de "Todos os tamanhos" dizia que os tamanhos nunca são escolhidos à mão. Uma regra para rotular extremos mantém isso verdadeiro também em "todas as medições", onde uma lista manual de entradas "construídas" seria uma segunda descrição.
5. **O corpus.** É feito de notas, não de documentação de software, porque o primeiro consumidor edita notas. O texto só é commitado de fontes MIT ou Apache-2.0, com seus avisos. Outras fontes de licença aberta são baixadas em commits fixados e só medidas, nunca copiadas para o repositório. Isso mantém o licenciamento do repositório como o D9 o tem, sem perguntar ao mantenedor sobre uma licença.
6. **Ordem.**
   - Primeiro o piloto. Suas três medidas (abrir, digitar, memória) guardam as duas perguntas mais arriscadas: se o crescimento do heap do V8 mede o que um estado guarda, e se o corpus serve. Um checkpoint meu o lê antes de os outros runners serem escritos.
   - A execução de dados é uma sessão, duas vezes por lado.
   - Eu peso `state.imp.027` e `state.imp.026` sobre os dados dos cenários, ao lado da primeira execução da página. Suas linhas nomeiam essas execuções como seu ponto de avaliação, o que ninguém tinha agendado.
   - A revisão vem antes da prévia, e a correção antes de o mantenedor ver a página (E196).
7. **Trabalho paralelo, afinado.**
   - O caso de uma thread do cm6 corta seu trabalho em fatias como o pacote de linguagem do próprio cm6 corta o do seu parser. Uma busca rodada inteira faria o cm6 parecer pior do que qualquer aplicação o deixaria ser.
   - O cenário roda na nota grande e no maior documento do G8, rotulado como extremo. Uma busca numa nota dos tamanhos que as pessoas editam pode levar menos que um quadro dos dois lados, e a página deve então dizê-lo em vez de mostrar só o caso em que as threads importam.
8. **Orçamentos.** Os tetos dos workers somam 1.440.000 na unidade do ledger (120.000 + 180.000 + 180.000 + 140.000 + 160.000 + 180.000 + 150.000 + 150.000 + 120.000 + 60.000), e duas chamadas do consultor somam 300.000. São precificados por tipo de execução a partir das razões de M43, sem nenhuma execução desses tipos medida ainda. O passo 4 os reajusta pelas linhas do tempo dos passos 1 a 3.

**Perdido.**
- *Reaproveitar as execuções G8 do delta para "todas as medições".* Não custam nada a mais, mas foram tiradas em outro dia com o cm6 rodado a partir do código-fonte. A página declararia dois conjuntos de condições, e seus dois níveis leriam duas formas diferentes de cm6.
- *Um único agente que escreve e revisa.* É o defeito que a entrada de 2026-12-16 existe para evitar.
- *Gráficos desenhados no navegador a partir de dados embutidos.* É mais flexível para o design, mas nenhuma checagem poderia ler os números sem rodar um navegador, e a escala de um gráfico seria só do writer.
- *Um corpus sintético com a distribuição medida.* Seria fácil de licenciar, mas já não é texto real, e a medida de correção em notas reais (onde o cm6 para dentro de um caractere) não significaria nada.
- *O runner como membro do workspace do crate.* Os portões do crate o construiriam, e o `Cargo.toml` da raiz mudaria por uma página que não muda nada no crate.

**Confiança.** Alta sobre a ordem, os papéis e as checagens. Média sobre os orçamentos e sobre o corpus.

**Reabre.**
- O passo 4 achando que nenhum corpus de notas de licença aberta representa o que uma pessoa edita.
- Uma medida do piloto que não possa ser tornada justa.
- Um teto cruzado por uma execução de um tipo que o reajuste precificou.

**Medida por.** E197 (os orçamentos) e E198 (`card_check` nos cartões da vitrine), no passo 11; E195 e E196 como registrados antes.

**Conferido contra (Checked against).**
- `tools/at_commit.py`: sua docstring, para `--carry` de um diretório sobre a cópia do commit.
- `main` de `tools/bench_report.py`, para `--out`, que é obrigatório (`os.path.dirname` dele) e por isso passado a `.scratch/` até o passo 12; e para `--json`, que escreve as entradas de `compute`.
- `main` de `tools/card_check.py`, mudado para aceitar `docs/showcase/cards/<role>.md` com `--crate`. Tentado num cartão de teste que nomeia `docs/showcase/corpus/sources.json`, `tools/showcase.py`, `THIRD-PARTY-NOTICES.md` e um commit de `crates/ferrum-state/src/lib.rs`: imprimiu "8 paths, 4 write paths, role showcase-writer" e falhou só em `crates/ferrum-state/src/lib.rs`. Sem `--crate` sai com "a card of the showcase names the crate it reads with --crate <crate>".
- `check_paths` de `.claude/hooks/guard.py`, sobre cada caminho que o plano faz um worker escrever:
  - `showcase-writer`: 0 fora, para `docs/showcase/corpus/sources.json`, `docs/showcase/bench/ferrum-state/rust/Cargo.toml`, `docs/showcase/site/index.html`, `tools/showcase.py`, `tools/README.md`, `THIRD-PARTY-NOTICES.md` e `docs/showcase/questions.md`; fora, como pretendido, `crates/ferrum-state/src/lib.rs` e `docs/parity/ferrum-state/bench/g8.ts`.
  - `showcase-reviewer`: `docs/showcase/reviews/ferrum-state-0.2.0.md` dentro, `docs/showcase/site/index.html` fora.
- `check_plan` de `tools/check_refs.py`, agora aplicado a `docs/showcase/plan.md`: 0 achados, nenhuma linha acima de 6.000 bytes.
- Fatos que o plano declara, cada um de uma execução ou de um arquivo:
  - `npm view @codemirror/state@6.7.6 version dist.tarball dependencies` imprimiu `6.7.6` e `{ '@marijn/find-cluster-break': '^1.0.0' }`.
  - `npm view @marijn/find-cluster-break versions` termina em `1.0.4`, a versão de `.harness/state/node_modules/@marijn/find-cluster-break/package.json`.
  - `git rev-list -n1 ferrum-state-v0.2.0` deu `be5b6a3…`, e `git log ferrum-state-v0.2.0..HEAD -- crates/` não imprimiu nada.
  - O tempo de uma execução G8 por lado está em `docs/parity/ferrum-state/conformance/README.md`, na linha de `g8-growth.txt` (Rust 2 min 52 s, cm6 3 min 22 s).
  - O código da transação de digitação é `mirrors/cm6/view/src/domchange.ts:188` (`applyDOMChangeInner`, `userEvent = "input.type"` na linha 286).
  - As fatias do parser estão em `mirrors/cm6/language/src/language.ts:292-298` (`Work`).
  - As bases da regra dos extremos estão em `crates/ferrum-state/benches/g8.rs:83-94`.

## 2026-12-16 · Os documentos da vitrine: cada fonte pesa o mesmo, e tamanho e escrita variam separados (Q1, Q3 da vitrine)

*Decidida pelo consultor, na chamada `question showcase` depois do passo 2 da vitrine (a5b17dd). Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) ("Standing rules for every version", "The sizes people edit"; passo 2b; passos 3, 4, 5a, 5b, 8a onde nomeiam um documento); [`docs/showcase/README.md`](../showcase/README-ptbr.md) "The sizes people edit".*

**Pergunta.** Q1: os percentis do corpus juntaram as 6.896 notas de 18 fontes, de modo que o peso de uma fonte era sua contagem de notas; três fontes tinham 54% das notas, e um repositório de TIL (`jbranchaud/til`, 1.938 notas) dava 300 das 586 notas perto do percentil 50. Q3: escolhido só por bytes, o documento típico é inglês ASCII e o grande é 82,6% Han, de modo que comparar os dois muda tamanho e escrita ao mesmo tempo.

**O que conferi.** De `docs/showcase/corpus/distribution.json` em a5b17dd (`notes`, `sources`), por um `python3 -c` sobre suas linhas:
- *Estabilidade, o critério de que uma afirmação pública precisa.* Cada percentil calculado de novo deixando cada fonte de fora em turnos, sob três ponderações:

  | ponderação | p50 | sua faixa, uma fonte fora | p99 | sua faixa, uma fonte fora |
  |---|---|---|---|---|
  | agrupada (passo 2) | 1.266 | 1.183 a 1.878 (até 48% de diferença) | 99.594 | 44.753 a 113.973 (até 55% de diferença) |
  | cada fonte com o mesmo peso, repartido entre suas notas | 2.079 | 1.828 a 2.260 (12%) | 113.029 | 71.402 a 113.029 (37%) |
  | a mediana dos percentis das próprias fontes | 2.116 | 1.840 a 2.392 (13%) | 18.830 | 17.709 a 19.951 (6%) |

- *Escritas, ponderadas por fonte.* Das escritas dominantes das notas: latina 74,1%, Han 9,7%, cirílica 8,1%, Hiragana 4,3%, Hangul 2,5%. Contadas só sobre as fontes commitáveis (MIT ou Apache-2.0), em valor de fontes: latina 8,99, Han 1,74, Hiragana 0,77, Hangul 0,44. As duas fontes cirílicas (`cloudbonus/obsidian-vault` CC0-1.0, `KREDOOM/Source-Engine-1` CC-BY-SA-4.0) são só medidas, nunca commitadas.
- *Candidatas.* A até 10% de 2.079 bytes, 175 notas commitáveis de predominância latina e 44 de predominância Han; a até 10% de 113.029, 8 latinas e 13 Han. Assim cada tamanho pode ser escolhido em cada uma das duas escritas sem juntar notas.

**Decisão** [média-alta sobre a ponderação; alta sobre separar tamanho de escrita].
1. **Cada fonte pesa o mesmo** (Q1). Seu peso é repartido igualmente entre suas notas, ou entre seus blocos para o comprimento de um bloco. Um percentil é o menor valor em ou abaixo do qual está pelo menos aquela fração do peso total, a regra do posto mais próximo do passo 2 com pesos. Hoje isso dá um tamanho típico de 2.079 bytes e um grande de 113.029. As linhas e percentis por fonte não mudam.
   - A página fala do que *as pessoas* editam, e o corpus amostra pessoas (18 autores ou equipes), não notas. Pesos iguais estimam as notas que uma pessoa abre, onde agrupar estima as notas desses 18 repositórios, dominadas por quem divide o texto no maior número de arquivos.
   - A tabela mostra o ganho: uma fonte acrescentada ou removida move o tamanho típico em no máximo 12% em vez de 48%.
   - O tamanho grande continua sensível (37%), porque um percentil 99 sobre 18 autores repousa nos dois ou três que escrevem notas longas (notas de leitura, transcrições de cursos). Nenhuma ponderação remove isso; mais fontes o reduziriam. Por isso cada percentil usado traz sua faixa com uma fonte fora, e a página a declara.
2. **Cada tamanho é escolhido em duas escritas** (Q3): as duas escritas dominantes com mais peso entre as notas das fontes commitáveis, latina e Han hoje. Para cada uma, a escolha é a nota commitável daquela escrita mais próxima em bytes do tamanho (a primeira na ordem de `measure.py` num empate). Resultam quatro documentos: típico e grande, cada um nas duas escritas.
   - Tamanho e escrita passam então a variar separados. Um leitor pode comparar os dois tamanhos numa escrita, e as duas escritas num tamanho.
   - A escrita é a dimensão em que os lados diferem. O Ferrum conta bytes UTF-8 (D1), de modo que um code point Han são três de suas unidades contra uma do cm6. Clusters são onde `state.imp.001` muda o comportamento. Uma página que mostrasse só texto em inglês esconderia onde o design do Ferrum custa ou ganha.
   - A manchete é o documento típico da escrita de maior peso. A segunda escrita fica ao lado dela, não abaixo.
3. **Nenhum outro critério escolhe entre as notas perto de um tamanho** (a segunda parte de Q3). Vence a mais próxima em bytes dentro da escrita. Cada critério extra (linhas, comprimento de linha, parcela não ASCII perto de suas medianas) seria mais uma escolha minha que poderia favorecer um lado. Em vez disso, a página mostra as medidas de cada documento (bytes, linhas, linha mais longa, escrita), e a posição da digitação é fixada por uma regra que não depende do documento (passo 3).
4. **O corpus fica como o passo 2 o fez para esta versão.** Doze de suas 18 fontes são notas de programadores. A página declara isso como um limite do corpus, com os tipos e escritas das fontes, ao lado das faixas do ponto 1. O passo 4 julga, com o piloto em mãos, se o corpus representa o que uma pessoa edita. Acrescentar fontes agora custaria uma execução antes desse julgamento. Para o `ferrum-state`, cujo custo por digitação cresce devagar com o tamanho, nada nestes dados sugere que as conclusões se moveriam com isso.

**Perdido.**
- *Agrupado (a leitura do passo 2).* É o menos estável, porque quem divide o texto no maior número de arquivos define os tamanhos, e descreve repositórios, não pessoas.
- *A mediana dos percentis das próprias fontes.* É a mais estável, e significa "a nota típica de uma pessoa típica, a nota grande de uma pessoa típica". Mas seu tamanho grande, 18.830 bytes, está abaixo do percentil 90 de quatro das 18 fontes (26.004 a 106.560 bytes, `by_source.<id>.bytes.p90`) e abaixo do percentil 99 de nove. Uma afirmação de que a edição continua fluida em notas grandes deve cobrir as pessoas que as têm.
- *Um teto para as notas de cada fonte.* É um número escolhido à mão, e cai entre agrupar e pesos iguais sem razão para seu valor.
- *Só bytes, com a escrita declarada na página* (a regra do passo 2). É honesta só nas condições, enquanto a comparação em si continua confundida.
- *Medidas secundárias perto da mediana.* Ver o ponto 3.
- *Três escritas.* A terceira por peso com notas commitáveis (Hiragana, 0,77 fonte) acrescenta execuções por um contraste que o Han já dá: três bytes UTF-8 por code point, uma unidade UTF-16.

**Confiança.** Média-alta em pesos iguais por fonte: é a população certa, e se mediu que é mais estável, mas 18 fontes são uma amostra pequena de pessoas. Alta nas duas escritas.

**Reabre.**
- Uma fonte de outro tipo (não notas de programadores) cuja adição mova um percentil ponderado para fora de sua faixa com uma fonte fora.
- O passo 4 achando que o corpus não representa o que uma pessoa edita.
- Uma fonte commitável que mude quais duas escritas têm mais peso, o que é a regra funcionando como escrita, não uma reabertura, a menos que a nova segunda escrita não dê contraste em unidades com a latina.

**Medida por.** E199.

**Conferido contra (Checked against).**
- `docs/showcase/corpus/measure.py:280` (`pct`, o posto mais próximo), `:396` (`pick_note`, o mais próximo em bytes, depois notas juntadas), `:389` (`rank_of`), e as escolhas de `main` (`for name, p in (('typical', 50), ('large', 99))`). O passo 2b muda essas, e são as funções por que passa sua execução.
- `docs/showcase/corpus/distribution.json` em a5b17dd: a tabela e os pesos de escrita acima são a saída de `python3 -c` sobre seus `notes`, com peso `1/notes` da fonte da nota. As contagens de candidatas a 10% vêm das mesmas linhas, filtradas por `committable` e `dominant_script`.
- `.claude/hooks/guard.py` `paths showcase-writer` sobre `docs/showcase/corpus/measure.py`, `docs/showcase/corpus/distribution.json`, `docs/showcase/corpus/documents.json`, um arquivo sob `docs/showcase/corpus/documents/`, [`docs/showcase/questions.md`](../showcase/questions-ptbr.md) e o `method.md` do passo 3 sob `docs/showcase/bench/ferrum-state/`: "6 path(s) checked against showcase-writer: 0 outside". <!-- refs:ignore: the last two are written by steps 2b and 3 -->

## 2026-12-16 · Os textos da vitrine: um bloco de texto, digitado e colado (Q4, Q2 da vitrine)

*Decidida pelo consultor, na chamada `question showcase` depois do passo 2 da vitrine (a5b17dd). Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) ("The sizes people edit", *Texts*; passos 2b, 3 e 5a).*

**Pergunta.** Q4: o plano nomeia um parágrafo sem defini-lo, e `measure.py` toma como parágrafo qualquer sequência de linhas não vazias fora de front matter, cercas e títulos, de modo que uma lista, uma tabela ou uma citação contam; o parágrafo que escolheu é uma lista numerada de seis perguntas. Q2: o plano nomeia um texto digitado sem regra para seu tamanho; o passo 2 deu a ele o parágrafo.

**O que conferi.**
- *O que a definição move.* Um script que rodei sobre `paragraphs` de `measure.py` nas fontes que o passo 2 baixou (`.scratch/showcase/corpus/src/`, não commitado) separou os 137.912 blocos pela sua primeira linha: um marcador de lista, `|`, `>`, `<`, ou então prosa. Com cada fonte pesando o mesmo, o comprimento mediano é 140 bytes sobre todos os blocos, 97 sobre a prosa, 212 sobre listas, 389 sobre tabelas e 223 sobre citações. A prosa tem 64% do peso, as listas 19%, as citações 10% e as tabelas 7%.
- *O que uma pessoa percebe disso.* Para o `ferrum-state`, colar um bloco é uma transação. Entre 97 e 212 bytes, seu custo está muito abaixo da meta de 1 ms dos dois lados (as entradas `text.replace` e de transação do G8 são microssegundos com 1.000 linhas: `docs/decisions/method.md`, "Every size"). A definição muda o rótulo, não o que um leitor aprende.
- *Digitação.* O cenário de digitação relata a mediana, o percentil 99 e a digitação mais lenta. Um percentil 99 por posto mais próximo de 146 digitações é a segunda mais lenta, e das cerca de 47 de um bloco Han desse tamanho é a mais lenta. Assim as estatísticas não podem repousar numa só digitação de um bloco. No cm6, uma quebra de linha digitada com um keymap é um comando, não uma mudança do DOM. `insertNewline` (`mirrors/cm6/commands/src/commands.ts:810`) é `state.update(state.replaceSelection(state.lineBreak), {scrollIntoView: true, userEvent: "input"})`, uma transação de estado que os dois lados podem montar.

**Decisão** [alta].
1. **O texto é um bloco, e a página o chama assim** (Q4). A definição de `measure.py` fica: linhas entre linhas em branco, títulos e cercas de código, ou seja, um parágrafo de prosa, uma lista, uma tabela ou uma citação. A página diz "um bloco de texto" e mostra o próprio bloco (é texto commitado).
   - Colar é de blocos de todo tipo: as pessoas colam listas, tabelas e citações tanto quanto prosa. Uma definição vinda de um parser de Markdown acrescentaria uma dependência e uma escolha (qual parser, quais extensões) por uma mudança que nenhum leitor perceberia.
   - Chamar uma lista de "parágrafo" era o defeito, e é um defeito de palavras. A página o corrige nomeando o bloco e mostrando-o.
2. **Um bloco por escrita, tanto para colar quanto para digitar** (Q2). Para cada uma das duas escritas dos documentos, o bloco é o de uma nota commitável daquela escrita, mais próximo em bytes do percentil 50 ponderado dos blocos (o primeiro na ordem de `measure.py` num empate). A escrita de um bloco é a escrita dominante do seu próprio texto. Tanto o colar quanto o digitar num documento usam o bloco da escrita do documento.
   - Um bloco é o que uma pessoa escreve ou cola de uma vez. Sua mediana é o tamanho que uma pessoa digita entre pausas.
   - O comprimento do texto digitado não é o que fixa a contagem de digitações cronometradas; a repetição fixa (ponto 3).
3. **Como se digita** (Q2, as partes que a pergunta deixou implícitas).
   - *Onde.* No fim da linha que guarda o code point do meio do documento. Code points são a única unidade em que nenhum dos lados conta, e o fim de uma linha é onde o texto é escrito. O comprimento dessa linha, na unidade de cada lado, é dado, porque um estado que reconstrói a linha paga por ela.
   - *Uma digitação* insere um cluster de grafemas, como a transação que `applyDOMChangeInner` monta para texto digitado com um cursor. Uma quebra de linha do bloco é a transação de `insertNewline`. Num documento Han, cada caractere é uma digitação. A página diz que um método de entrada que confirma uma palavra ou uma frase por vez faz menos transações, maiores.
   - *Estatísticas.* Cada documento e lado roda num processo próprio. O bloco é digitado de novo a partir do estado aberto até que pelo menos 1.000 digitações sejam cronometradas. Um percentil 99 por posto mais próximo de 1.000 tem dez valores acima dele. A primeira digitação do processo é relatada à parte como as primeiras digitações; a mediana, o percentil 99 e a mais lenta são sobre o resto. Um processo próprio faz "primeira" significar a primeira do processo, o que um processo que rodasse quatro documentos em sequência não faria.

**Perdido.**
- *Só parágrafos de prosa, vindos de um parser de Markdown.* Está mais perto da palavra "parágrafo", mas não muda nenhuma cifra que um leitor perceba, e traz uma dependência e as escolhas de um parser.
- *Um texto digitado mais longo que um bloco, para chegar a 1.000 digitações numa só digitação.* Seria um tamanho escolhido à mão, e já não o que uma pessoa digita entre pausas.
- *O parágrafo único do plano para todo documento.* Digitaria inglês numa nota chinesa.
- *Digitar na posição exata do meio.* Poderia cair dentro de uma palavra, ou dentro de um caractere multibyte na contagem de um lado. O fim da linha do meio é definido igual nos dois lados.

**Confiança.** Alta. O que a mudaria é um cenário em que o tamanho do bloco importe para uma cifra percebida. Seria o layout do `ferrum-view` para um bloco colado longo, que a próxima versão mede com cenários próprios.

**Medida por.** E200.

**Conferido contra (Checked against).**
- `docs/showcase/corpus/measure.py:287` (`paragraphs`), a definição mantida. As escolhas de `paragraph` e `typed` em `main`, que o passo 2b substitui pelo bloco por escrita.
- `mirrors/cm6/commands/src/commands.ts:810` (`insertNewline`) e `mirrors/cm6/view/src/domchange.ts:188` (`applyDOMChangeInner`, `userEvent = "input.type"` na linha 286), para as duas transações que uma digitação é.
- Os comprimentos de bloco acima vêm de uma execução de um script que chama `measure.paragraphs` sobre as fontes baixadas, com o peso de cada fonte repartido entre seus blocos. O script e sua saída estão no espaço de rascunho da sessão e não são commitados, porque os números decidem só que o efeito da definição está abaixo da percepção. O `distribution.json` do passo 2b dá a mediana que obriga.

## 2026-12-16 · Toda folha do carimbo de uma execução está na página (Q5 da vitrine)

*Decidida pelo consultor, na chamada `question showcase` depois do passo 2 da vitrine. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) ("Every number bound"; passos 3 e 8a); `tools/showcase.py` `check` (`STAMP`), inalterado.*

**Pergunta.** A regra STAMP de `check` falha em cada folha do `stamp.json` de uma execução que a página não liga (`tools/showcase.py:584`, `_leaves`; o laço depois de `stamps` em `check`). O plano dizia "um campo". Sob uma leitura de nível superior, ligar a versão de um pacote ligaria `npm`, e o tempo de parede de um runner ligaria `wall_s`. Com algumas dezenas de tempos de parede e cada pacote instalado, a leitura por folha é a da regra?

**Decisão** [alta]. **A leitura por folha fica: todo valor do carimbo está na página.**
- O carimbo são as condições da execução. A regra de honestidade 4 do README pede que a página as declare, e a regra existe para que nenhuma seja deixada de fora em silêncio. Sob a leitura de nível superior, uma página poderia mostrar o único tempo de parede ou o único pacote que lhe convém e passar. É a omissão que a checagem foi escrita para pegar.
- Não custa nada cumprir. `build.py` renderiza as condições como uma tabela gerada de cada `stamp.json`, uma linha por folha, de modo que nenhuma folha é escolhida à mão e uma folha nova aparece sozinha. A tabela pertence ao nível de detalhe, ao lado de "todas as medições". A frente declara, em suas próprias palavras ligadas, as condições que um leitor pesa primeiro: a máquina, Node e Rust, a versão do `@codemirror/state`, a carga.
- *Quais pacotes são condições.* `run` escreve todo pacote que o lockfile de um runner instala e que o lockfile não marca `dev` (`tools/showcase.py:949`, `_npm`). Um pacote que os runners carregam ao rodar, como um loader que transpila TypeScript, muda o código que é cronometrado, então é uma condição. Vai em `dependencies` e é mostrado. Um pacote usado só para construir ou checar tipos vai em `devDependencies`. O cartão do passo 3 diz isso.
- *Os tempos de parede* são mostrados por runner e arredondados. Mostram ao leitor que a execução foi uma sessão e quanto durou cada parte (uma execução G8 por lado são minutos).

**Perdido.**
- *Um campo como chave de nível superior.* Não é mais barato em nada, já que a tabela é gerada, e deixa uma página escolher suas condições.
- *Deixar `wall_s` fora do carimbo.* Isso remove uma condição para agradar a uma página. Os tempos de parede são também a evidência de "uma sessão" que a regra permanente pede.

**Confiança.** Alta.

**Reabre.** Uma folha do carimbo que não possa ser mostrada com verdade como uma condição (um valor que seja um segredo, ou um caminho da máquina), o que seria uma mudança no que `run` escreve, não na checagem.

**Medida por.** E201.

**Conferido contra (Checked against).** `tools/showcase.py:584` (`_leaves`), o laço STAMP de `check` (de `stamps.add(s)` até seu `fail("STAMP", …)`), e `:949` (`_npm`, que pula entradas marcadas `dev`). O caso de checagem do passo 1, `docs/showcase/check-cases/stamp-unbound.html`, falha na única folha `kernel`.

## 2026-12-17 · O que uma cifra de memória conta (Q6 da vitrine)

*Decidida pelo consultor, na chamada de método sobre o stop-loss do passo 3 da vitrine (M100). Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md), a regra permanente "Memory: what the state alone keeps alive", e o item de memória do passo 3, que aponta para ela.*

**Pergunta.** As duas execuções do passo 3 acharam que o crescimento do heap do cm6 se move com três efeitos do V8, cada um maior que o estado de um documento típico: a última correspondência de expressão regular mantém seu sujeito vivo (`RegExp.input`); um temporário do quadro de nível superior do módulo manteve 259.384 bytes depois de o estado ser largado; o código compilado no primeiro uso deixa 160.120 a 211.128 bytes depois de uma primeira construção ser largada (o primeiro uso do Ferrum: 1.864). E uma linha do cm6 mantida sozinha mantém a string inteira de que foi dividida (`large-latin`: 231.240 bytes guardados por uma linha de 998 unidades; 1.368 quando a linha é copiada plana), onde o estado do Ferrum não guarda nenhuma referência à string de quem chama. O plano não dizia qual desses é o custo do estado nem se uma cifra é de uma primeira ou de uma segunda construção. A segunda execução já havia reescrito os dois runners de memória para medir uma segunda construção com o resíduo da primeira à parte.

**Decisão** [alta nos itens 1 a 3; média no tamanho do item 4, que sua sonda mostra].
1. **Uma cifra é o que o estado sozinho mantém vivo.** O que o estado guarda de sua entrada é o custo do estado. As linhas do cm6 mantêm sua string de origem viva, e uma aplicação que lê um arquivo, entrega o texto a `EditorState.create` e larga sua própria cópia paga essa memória, então ela conta para o cm6. Medir a cópia plana em vez disso mostraria o cm6 como as aplicações não o rodam, o que a regra permanente "cm6 as applications run it" exclui. A página declara a condição que a cifra supõe: a aplicação não guarda cópia do texto. Uma aplicação que guarda uma de qualquer modo a paga nos dois editores, e no cm6 não custaria nada a mais.
2. **As referências do runtime e do runner não são do estado.** Os temporários do próprio runner ficam confinados a funções que já retornaram. `RegExp.input` é limpo antes de cada coleta: um editor vivo roda outras correspondências o tempo todo, então essa referência é transitória, e cobraria a última divisão de qualquer coisa que calhasse de estar sendo medida.
3. **Uma segunda construção, com o resíduo da primeira à parte.** Numa aplicação, o primeiro uso do motor acontece uma vez por processo. O estado de um documento é construído muitas vezes (cada digitação faz um). O resíduo da primeira construção (código compilado e feedback de tipos no V8, estáticos construídos sob demanda em Rust) é portanto o primeiro uso do motor. É mostrado à parte e rotulado, ao lado da carga do motor e da partida do runtime, nos dois lados. As cifras de fumaça não dão sinal de que cresça com o documento: 211.128 em `typical-latin` e 209.016 em `large-latin` (`.scratch/showcase/s3c/mc-*.json`, não são dados). Uma terceira construção é registrada ao lado da segunda, para cada documento e lado, para que o checkpoint do passo 4 veja se a segunda é estável (o V8 pode otimizar código durante a segunda construção).
4. **O lado do Ferrum conta o que seu alocador guarda, não o que foi pedido.** Esta é uma pergunta que ninguém fez. O heap usado do V8 conta cada objeto inteiro, cabeçalho incluído. O alocador do runner (`docs/showcase/bench/ferrum-state/rust/src/bin/memory.rs`, `Counting`) soma `Layout::size()`, os bytes pedidos, e deixa de fora o cabeçalho por bloco e o arredondamento do alocador do sistema. Nas execuções de fumaça, o estado de `typical-latin` são 59 blocos para 4.640 bytes pedidos, e o de `large-latin` 2.832 blocos para 213.712 (`.scratch/showcase/s3c/mf-*.json`). Ali um cabeçalho e um arredondamento por bloco seriam uma parte da cifra grande o bastante para mudar como o Ferrum se compara ao cm6, e o erro favoreceria o Ferrum. É o tipo oculto de erro que as regras de honestidade da vitrine existem para pegar. Então a cifra do Ferrum são os bytes que o alocador do sistema guarda para os blocos vivos, como o próprio alocador os relata, com os bytes pedidos e a contagem de blocos ao lado. Qual interface o relata é escolha do produtor, mostrada por uma sonda sobre blocos de tamanhos que não são múltiplos de 16.

**Perdido.**
- *As linhas do cm6 copiadas planas, ou a string de origem subtraída.* Isso mede um cm6 que ninguém roda. Faria o cm6 parecer melhor nos documentos grandes do que uma aplicação o acha.
- *A primeira construção.* Soma 160.000 a 211.000 bytes de custo do motor a cada cifra do cm6, e a todo documento por igual. Cobraria de cada estado o custo por processo do motor.
- *Bytes pedidos do lado do Ferrum.* São mais baratos, já que nada muda, mas subcontam o Ferrum contra uma medida que conta cabeçalhos do lado do cm6.
- *Mostrar a memória só para o Ferrum.* A entrada anterior ("Memory, cold start and parallel work in the showcase") reabre diante de evidência de que o crescimento do V8 não mede o que um documento guarda. As sondas mostram que mede: 1,008 a 1,033 bytes de heap por byte guardado (`cm6/probes/memory.mjs`, seção `scale`). Os efeitos achados são referências que se podem nomear e limpar, não uma medida que falha. Aquela entrada se mantém.

**Confiança.** Alta de que esta é a medida justa. Média sobre quão grande é a correção do item 4, até que a sonda a mostre.

**Reabre.** Uma sonda mostrando que a segunda construção não é estável (a terceira difere além do que o passo 4 aceita), ou que o resíduo de primeiro uso cresce com o documento. Qualquer um tornaria parte dele do estado.

**Medida por.** E202.

**Conferido contra (Checked against).** A regra obriga os runners de memória `docs/showcase/bench/ferrum-state/cm6/memory.mjs` (`heap()`, que limpa `RegExp.input`; `build`, `typeAll` e o bloco de primeiro uso) e `rust/src/bin/memory.rs` (`Counting`, que soma `l.size()`; `build`, `type_all`), como a árvore de trabalho os guardava, não commitados, em 2026-12-17. As cifras citadas vêm das saídas de fumaça da segunda execução `.scratch/showcase/s3c/mf-*.json` e `mc-*.json`, lidas nesta chamada (`state_bytes`, `state_allocations`, `first_use_kept_bytes`). As cifras das sondas vêm de seu relato, `.scratch/showcase/step3c-account.md`. O `method.md` levará as saídas das sondas commitadas.

## 2026-12-17 · O stop-loss do passo 3 da vitrine (M100)

*Decidida pelo consultor, na chamada de método que o stop-loss levantou. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md), a lista do passo 3 "What remains of step 3" e, sob "Who and how", "Cards", com os passos 5a, 5b e 4.*

**Pergunta.** O passo 3 da vitrine (uma execução do `showcase-writer`, cifra 180.000) parou em sua linha de relatório em 143.214 sem nada commitado. Sua continuação, precificada em 80.000, parou na sua em 128.217, de novo sem nada commitado: 271.431 pelo passo. Quinze arquivos de runners e sondas estão não commitados sob `docs/showcase/bench/ferrum-state/`. O que acontece com eles e com os itens restantes, e o que deixou o trabalho de duas execuções se perder na árvore de trabalho?

**Para onde foram os tokens, e por que nada pôde ser commitado.** Lido dos dois relatos (`.scratch/showcase/step3-account.md`, `.scratch/showcase/step3c-account.md`) e das linhas do ledger `3` e `3-c`. Nenhuma linha do tempo foi lida.
- *Uma cifra fixada antes de existir sua entrada.* O passo 3 foi o primeiro passo de runners, e pagou todo custo feito uma vez: o layout da árvore sob `--carry`, como `tsx` resolve o pacote, um pacote Cargo próprio, uma biblioteca compartilhada de cada lado, as entradas do G8. Seus 180.000 foram um palpite, como toda cifra que o plano escreveu antes do reajuste do passo 4. Os precedentes de memória já dizem que uma cifra escrita antes de existir sua entrada é um palpite.
- *Uma investigação que ninguém planejou.* O crescimento do heap do cm6 saiu negativo, depois inflado. A primeira execução não achou por quê. A segunda o rastreou a três efeitos do V8, cada um num processo próprio. Esse trabalho era necessário: mudou o que a cifra de memória conta (Q6, a entrada antes desta). Mas a continuação foi precificada em 80.000, a partir de um relato que ainda guardava uma causa não rastreada. Um item cuja causa é desconhecida não pode ser precificado a partir de um relato.
- *Um commit no fim.* Toda checagem que o cartão nomeava vinha no fim: a execução do piloto, a comparação de `cargo tree`, as saídas de digitação, `check_refs`. Assim, depois da primeira parada, nenhum item tinha uma checagem própria que o orquestrador pudesse rodar. O "o que se sustenta é commitado antes de qualquer execução nova" da regra de stop-loss ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §5) não tinha a que se aplicar, e os runners esperaram por uma segunda execução. Esta é a causa que o método pode remover.

**Decisão** [alta].
1. **Os arquivos das execuções paradas são commitados agora, pelo orquestrador, antes de qualquer execução.** Primeiro a única linha errada é substituída pelo meu texto exato, escrito no plano: a citação em `rust/src/lib.rs`, onde o comentário de `keystroke` dá `domchange.ts:257` e `:271-285` para linhas que são `:244` e `:296` (`mirrors/cm6/view/src/domchange.ts`, lido nesta chamada). Depois as checagens que os runners podem passar sozinhos: a construção com `--locked`, `node --check` em cada módulo, a comparação de `cargo tree` contra a árvore da marca de versão, as regras de escrita e `check_refs`. Rodei cada uma nesta chamada sobre a árvore de trabalho como está, e cada uma passou, exceto `check_refs`. Essa acha `runners.json` ainda listado como planejado no cartão, o que o orquestrador remove. Leitores posteriores conferem o que os runners fazem: a execução 3-d os lê para o `method.md` e os roda, o piloto os executa, e o passo 4 e o revisor do passo 9 os leem. Commitá-los agora não perde nada e torna barata uma terceira parada.
2. **Mais uma execução do `showcase-writer`, 3-d, faz o que precisa de um writer, com uma cifra tirada do que resta.** Muda os runners de memória como a decisão de Q6 diz e roda as sondas que essa regra nomeia. Escreve o `method.md` medida por medida, a partir dos fatos dos relatos re-rodados no código commitado. Commita uma vez. Sua cifra é 200.000, com a estimativa do vigia em 100.000. É a base que uma execução deste papel carrega (o agente, o cartão, as regras e o passo do plano, o README da página) mais os runners que descreve (cerca de 45.000 bytes de código), as linhas do cm6 e do Ferrum que cita, a saída das sondas, e seu próprio código e texto. Por continuar uma continuação, seu cartão nomeia `**Stop-loss:** M100` (`tools/card_check.py`, `stop_loss`).
3. **A execução do piloto é do orquestrador.** É uma execução de ferramenta (`tools/showcase.py run`, `cmd_run`), suas saídas não pedem julgamento para serem produzidas, e seu ruído e suas cifras são julgados no passo 4. A checagem de digitação que o cartão pediu ao worker é um comando sobre as saídas, escrito no plano com os campos que os runners escrevem (`steady.count`, `first.count`, `keystrokes_per_typing`, `typed_doc_ok`, `line.length`, `unit`, lidos da saída de fumaça `.scratch/showcase/s3c/f-typing-typical-han.json`). Um runner que falha vem então a mim com sua saída. Uma quarta execução do passo 3 não é um cartão que o orquestrador escreve sozinho.
4. **A causa, para os passos seguintes.** Sob "Cards", um passo que escreve runners os commita assim que constroem e uma fumaça de cada um passa em um documento, e só então escreve o `method.md`, que commita à parte. O `run` de piloto de um passo é do orquestrador. Os passos 5a e 5b o dizem, e seus pilotos vão a `.scratch/`: a execução de dados do passo 6 os substitui, e só o piloto do passo 3 é lido num checkpoint.
5. **O passo 4 ganha um item que ninguém pediu.** As execuções de fumaça mantiveram os estados digitados de `typical-latin` em 413.944 bytes do lado do Ferrum contra 129.688 do lado do cm6 (`.scratch/showcase/s3c/mf-typical-latin.json`, `mc-typical-latin.json`). Isto não são dados, e foram contados antes da correção de Q6. Se o piloto mostrar o mesmo, o Ferrum dá menos que o cm6 em algo que a máquina de uma pessoa paga. O passo 4 decide se é um custo que a página declara, ou um piso do `ferrum-state` a levantar em suas perguntas para o passo 7.

**Perdido.**
- *Uma execução nova que refaz o passo 3 a partir dos relatos.* Começaria lendo de novo quinze arquivos e dois relatos, e deixaria os mesmos arquivos não commitados até o seu fim.
- *Dar a investigação de memória a um `cm6-researcher`.* Ela está feita, e seus achados são sondas que o writer commitou com os runners. Só faltam sua re-execução e seu registro por escrito.
- *O orquestrador escrevendo o `method.md`.* Isso pede julgamento sobre justiça e redação, que é do writer, e o revisor do passo 9 não deve estar lendo a prosa do orquestrador contra as próprias execuções dele.
- *Subir agora as cifras do plano.* O passo 4 as reajusta a partir das linhas do tempo dos passos 1 a 3 (`python3 tools/ledger.py usage <transcript> --timeline`). Um reajuste a partir de duas execuções paradas seria lido de seus relatos, não de suas transcrições.

**Confiança.** Alta nos itens 1, 3 e 4. Média na cifra da 3-d: a base que uma execução do `showcase-writer` carrega não foi medida. O passo 4 a mede.

**Reabre.** A execução 3-d parando em sua linha. Seu relato decide então, pela mesma regra, o que é commitado. Um passo de runners do 5a ou 5b parado com seus runners não commitados reabre o item 4.

**Medida por.** E203, E204.

**Conferido contra (Checked against).** `tools/showcase.py` `cmd_run` (`--only`; um diretório de saída que deve estar vazio; `runners` de `stamp.json` a partir de `git status --porcelain` do diretório dos runners, onde `/docs/showcase/**/node_modules/` e `/docs/showcase/**/target/` são ignorados pelo git, `.gitignore:16-17`; saídas copiadas para `<name>/<round>/<output>`, que é o glob que a checagem de digitação lê). `tools/card_check.py` linhas 335 a 370: uma seção que continua uma execução que ela mesma continuou outra deve nomear `**Stop-loss:** M<n>`, achado em [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) ou [`docs/decisions/method.md`](method-ptbr.md), e deve guardar um bloco colado do relato. `python3 .claude/hooks/guard.py paths showcase-writer` sobre os quinze arquivos não rastreados: 0 fora, e sobre os caminhos da 3-d (`rust/src/bin/memory.rs`, `method.md`, `docs/showcase/questions.md`, `.scratch/showcase/`): 0 fora. As checagens do orquestrador do item 1, como rodadas nesta chamada: `cargo build -q --release --locked` sai com 0; `node --check` passa nos cinco módulos; `cargo tree --locked -p ferrum-state -e normal,build --prefix none` dá os mesmos oito pacotes em `rust/` e em `.scratch/showcase/tree-ferrum-state-v0.2.0` (HEAD be5b6a3); `check_refs docs/showcase` acha só `STALE` no `runners.json` com `refs:planned` do card.

## 2026-12-17 · Um cartão que diz "criar" de um arquivo que existe (M99), e E198

*Decidida pelo consultor, na chamada de método sobre M100. Texto que obriga: `tools/card_check.py`, a checagem `state`, e sua linha em [`tools/README.md`](../../tools/README-ptbr.md).*

**Pergunta.** O cartão do passo 2 da vitrine mandou seu worker criar `THIRD-PARTY-NOTICES.md` na raiz (f119b87). O arquivo existia, com os avisos do cm6 e do Unicode. O worker o leu e acrescentou uma seção. O `card_check` passou o cartão, porque lê caminhos, linhas, regras de escrita, ids e comandos, não o que um cartão diz sobre o estado de um caminho.

**Decisão** [alta]. **O `card_check` falha numa frase que manda a execução criar um arquivo que existe na base do card.**
- *A premissa que o tornava inofensivo acabou.* A pergunta supunha que um worker que confia em "criar" e escreve o arquivo inteiro é um caso raro, pego por um diff. Mas a ferramenta Write já não protege contra isso. Em modelos mais novos, a ferramenta sobrescreve um arquivo existente que a execução nunca leu (`mirrors/claude-code-docs/en/tools-reference.md`, a ferramenta Write: "Newer models can overwrite a file they never read this session"). Todo worker aqui roda num modelo assim. Então o dano está a uma chamada de ferramenta comum de distância: um arquivo de avisos largado, um registro esvaziado. Nada num passo posterior lê para essa perda.
- *A afirmação pode ser lida de dados.* "Criar" mais um caminho é uma afirmação sobre a árvore na base do cartão, que o `card_check` já guarda (`Tree.exists`). Ao contrário da maioria dos escapes de cartão da conformidade do `ferrum-state`, esta é uma afirmação que uma ferramenta pode checar, então pela minha regra permanente vai para a ferramenta e não para uma frase destinada ao orquestrador (M46).
- *Seu alcance, tentado antes da adoção.* A palavra conta fora de trechos entre crases, de modo que um nome de código como `File::create` não é uma instrução. Uma frase que a torna condicional (`if missing`, `if absent`, `if it does not exist`, `unless`) passa. Só arquivos contam, não diretórios. Arquivos da raiz também contam: `path_refs` pula um caminho sem `/`, que é onde este arquivo mora. Sobre todas as 221 versões commitadas de todo cartão (`docs/parity/*/cards/*.md`, `docs/showcase/cards/*.md`, cada uma em seu próprio commit com `--rev`), falha exatamente nas duas versões que têm a frase (8632957, f119b87) e em nenhuma outra. Um rascunho anterior falhava também os cartões que citam `File::create` ao lado de `crates/ferrum-state/benches/g8.rs`, e o "create it on the first sample" de um verifier sobre um diretório. Essas são as duas refinações acima. Os cartões atuais dão os mesmos resultados de antes da checagem: o cartão da vitrine passa, e os três cartões só de cabeçalho do `ferrum-state` falham só em `base`, como já falhavam.

**E198 resolvida, refutada, antes de seu ponto.** Esperava nenhum escape da classe `card` na primeira versão da vitrine, e três já estão no ledger: este, os rascunhos sem lugar, e a forma de commit que não aceita arquivo novo. Nenhum dos três é uma afirmação que o `card_check` lia quando E198 foi escrita. Cada um foi corrigido na sua causa: esta checagem, e as linhas do cabeçalho do cartão sobre `.scratch/showcase/` e sobre `git add --`. A premissa que a refutou é que passar os cartões da vitrine pelo `card_check` cobre o que ele já checava, não os novos tipos de afirmação que um novo tipo de trabalho traz. E205 mede só esta correção.

**Perdido.**
- *Nenhuma checagem, e uma reabertura num segundo escape.* Era minha primeira inclinação, apoiada na regra de ler-antes-de-sobrescrever da ferramenta Write. A página espelhada mostra que essa regra já não obriga este modelo.
- *Uma frase nas notas do orquestrador.* Uma frase não obrigou uma sessão em andamento em M46, e a afirmação é dado.

**Confiança.** Alta.

**Reabre.** Um cartão recusado por uma frase que não é instrução de criar, que o orquestrador então reformula só para passar. Essa refinação entra na ferramenta.

**Medida por.** E205.

**Conferido contra (Checked against).** `tools/card_check.py` (`path_refs`, que pula um caminho sem `/`; `spans`; `Tree.exists` em `--rev`), rodado nesta chamada sobre toda versão commitada de card como descrito acima.

## 2026-12-17 · Uma skill reanexada em tokens, e subagentes numa sessão em nuvem (M97, M98)

*Decidida pelo consultor, na chamada de método sobre M100. Texto que obriga: [`docs/workflow/README.md`](../workflow/README-ptbr.md) §8, as linhas sobre o ciclo de vida de uma skill e sobre a sessão em nuvem; `.claude/hooks/session_refresh.py`, sua nova parte `intent`; [`.claude/settings.json`](../../claude/settings-ptbr.md), o hook `SessionStart` com matcher `compact`; [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md) item 1.*

**Perguntas.** M97: a documentação espelhada agora diz que uma compactação reanexa a renderização mais recente de cada skill, mantendo seus primeiros 5.000 tokens, dentro de 25.000 tokens compartilhados por toda skill reanexada e preenchidos a partir da mais nova (`mirrors/claude-code-docs/en/skills.md` "Skill content lifecycle"). O §8 dizia "cortado em 20.000 caracteres", e o hook de M46 repousa nessa frase. M98: o §8 citava uma frase de `claude-code-on-the-web.md` que a página já não tem.

**Decisão** [alta sobre o que o texto diz; média sobre o caso de descarte, que não foi tentado].
1. **O que o corte perde é o que o hook devolve, agora incluindo a intenção do mantenedor.** A renderização de `/ferrum-run` são suas regras (`SKILL.md` até "In force now", 9.512 bytes no arquivo todo), depois o que ela injeta: a intenção do mantenedor (7.651 bytes), as notas, os arquivos de progresso, o relatório curto do ledger. A 2,1 a 2,7 bytes por token medidos aqui, 5.000 tokens guardam as regras e pouco mais. O hook já imprimia as regras, os arquivos de progresso e as notas depois de toda compactação. Não imprimia a intenção, que o antigo corte de 20.000 caracteres quase sempre mantinha e o novo quase sempre perde. O hook ganha uma terceira parte, `intent`, que imprime [`docs/foundation/maintainer-intent.md`](../foundation/maintainer-intent-ptbr.md) como está. É tentada à mão sobre uma transcrição com `/ferrum-run` (7.797 caracteres, abaixo do limite de 9.500) e sobre uma transcrição ausente (nada impresso). A intenção obriga todo agente, e uma sessão de orquestrador que roda por dias agiria sem ela depois de sua primeira compactação.
2. **O caso de descarte é declarado, não guardado.** Uma skill é descartada inteira só quando mais de 20.000 tokens de skills foram invocados depois dela. As outras skills deste repositório (`ferrum`, `mirrors`, `consultant-context`, a última invocada pelo consultor em seu próprio contexto) não conseguem preencher isso numa sessão de orquestrador. Mesmo depois de um descarte, o hook acha o comando de `/ferrum-run` numa transcrição que o contém. Só uma transcrição que começa numa compactação depende do marcador de reanexação. O §8 diz que esse caso não foi tentado. Guardá-lo às cegas significaria imprimir as regras do orquestrador em sessões que não são do orquestrador.
3. **M98: a linha cita o que a página diz agora.** Uma sessão em nuvem aciona subagentes e carrega `.claude/agents/` (`claude-code-on-the-web.md` "Use subagents"). Nada se diz sobre os subagentes de um subagente, o que a primeira execução de etapa numa sessão em nuvem tenta antes de contar com eles.

**Perdido.**
- *Reinvocar `/ferrum-run` depois de cada compactação.* Atualizaria a renderização da sessão. Mas só o mantenedor ou o modelo pode invocar uma skill, e um hook não pode, de modo que dependeria de uma frase que a sessão compactada pode não guardar (M46).
- *Mover a intenção para antes das regras na skill.* Os 5.000 tokens cortariam então as regras, e são as regras o que a sessão segue a cada passo.

**Confiança.** Alta nos itens 1 e 3. Média no item 2, não tentado.

**Reabre.** Uma transcrição de orquestrador depois de uma compactação em que o hook não imprimiu nada, ou em que uma skill foi descartada.

**Medida por.** E206.

**Conferido contra (Checked against).** `.claude/hooks/session_refresh.py` (`invoked_at`, `INVOKED`, `rules`, `state`, o novo `intent`), rodado nesta chamada com uma transcrição de uma linha contendo `<command-name>/ferrum-run</command-name>` (partes `intent` 7.797, `rules` 8.817 e `state` 4.437 caracteres) e com uma transcrição ausente (0); [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md) (seções "How you work" e "In force now", e os comandos `!` depois dela); `mirrors/claude-code-docs/en/skills.md` "Skill content lifecycle"; `mirrors/claude-code-docs/en/claude-code-on-the-web.md` "Use subagents".

## 2026-12-17 · A memória do piloto onde o Ferrum guarda mais que o cm6 (o passo 4 da vitrine, seu primeiro item)

*Decidida pelo consultor, na chamada `question showcase` para o passo 4. Texto que obriga: `docs/parity/ferrum-state/questions.md` Q236; [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) passo 7.*

**Pergunta.** O passo 4 pergunta, para cada cifra do piloto em que o Ferrum guarda ou toma mais que o cm6 além da faixa, se é um custo que a página declara ou um piso do `ferrum-state` que o cm6 dá e o Ferrum não.

**O que conferi.** As saídas do piloto (`docs/showcase/data/ferrum-state/pilot/`, 449e96d), lidas por `python3` sobre `opening-*`, `typing-*` e `memory-*`:
- *Tempo.* Abrir, `steady.median_ns`, Ferrum contra cm6: 3.199 contra 8.190 (`typical-latin`), 176.676 contra 245.171, 2.101 contra 5.242, 100.767 contra 96.791 (`large-han`, dentro da faixa). Digitar: 4.790 contra 16.114, 5.676 contra 17.729, 3.140 contra 12.838, 3.675 contra 13.251. Nenhum tempo do Ferrum está além da faixa pelo lado lento.
- *Memória.* `state_bytes`: Ferrum menor em três documentos, dentro da faixa em `large-han` (152.128 contra 141.120). `typed_states_bytes`: Ferrum 2,4 a 4,1 vezes o cm6 nos quatro (428.176 contra 130.008 em `typical-latin`). Q236 guarda as cifras.

**Decisão** [alta sobre a classificação; o remédio é do passo 7].
1. **Os dois: um custo que a página declara, e uma pergunta do crate.** A página o mostra sob "Costs", porque um leitor que guarda estados o paga e a regra "Costs" não nomeia exceção. É também uma pergunta do `ferrum-state` (Q236), porque a memória é parte da qualidade que a máquina de uma pessoa recebe, e o cm6 é o piso também ali. Ainda não é tomada como defeito do piso: a pegada estável de um documento aberto, um estado, não é pior, e a causa não foi rastreada. O passo 7 a rastreia primeiro e decide então se registra uma linha de melhoria, a corrige como piso, ou a recusa com um motivo.
2. **O passo 7 a decide.** É a chamada que já pesa `state.imp.026` e `.027` sobre os dados dos cenários, e lê o crate.

**Perdido.** *Um custo só na página:* passaria em silêncio por um modo em que o crate pode ficar abaixo do cm6. *Um defeito de piso agora:* repousaria numa causa suposta (M63).

**Confiança.** Alta sobre a classificação.

**Reabre.** O rastreio mostrando que os bytes são do runner, não do estado.

**Conferido contra (Checked against).** Os arquivos do piloto nomeados acima, como lidos nesta chamada; `crates/ferrum-state/src/text.rs:24` (`TextLeaf`) e `crates/ferrum-state/src/state.rs:53-66` (`StateInner`), lidos só para o "Open because" de Q236.

## 2026-12-17 · A palavra de muitos cursores numa escrita sem espaços, e o que o cenário digita (o passo 4 da vitrine, seu sétimo item)

*Decidida pelo consultor, na segunda chamada `question showcase` para o passo 4. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md), passo 5a (seus caminhos, *Many cursors*, *The word*) e passo 5b (*Parallel work*).*

**Pergunta.** O passo 5a põe um cursor em cada ocorrência da "palavra mais frequente do documento de quatro ou mais letras" e digita "uma palavra" em todos; o passo 5b busca essa palavra. Em texto Han as palavras não são separadas por espaços, de modo que "uma palavra de quatro ou mais letras" não tem leitura ali. O plano também deixou em aberto o que é uma palavra em texto latino, se um cursor fica na ocorrência ou sobre ela, o que se digita e quantas digitações são cronometradas.

**O que conferi.**
- *A transação.* Com vários intervalos, o texto digitado chega a `applyDefaultInsert` (`mirrors/cm6/view/src/domchange.ts:226`). Uma mudança no cursor principal, ou sobre a seleção principal, atende a condição em `:239` (`change.from >= sel.from && change.to <= sel.to`, o teste de comprimento verdadeiro para um intervalo principal vazio ou uma mudança que o cobre), e `:244` monta `startState.replaceSelection(...)`, que muda todo intervalo. Assim uma digitação com vários cursores é a mesma transação do passo 3, aplicada a todos os intervalos. O plano citava `input.ts` para isso, que guarda o caminho de colar (`doPaste`, `mirrors/cm6/view/src/input.ts:488`, suas mudanças em `:495` a `:510`), não a digitação.
- *Candidatas nos quatro documentos*, de um script `python3` rodado nesta chamada sobre `docs/showcase/corpus/documents/*.txt` (não commitado; as contagens que obrigam são as de `measure.py`, escritas pelo passo 5a). A sequência de letras mais frequente de quatro ou mais: `typical-latin` "repository" 16, `large-latin` "class" 193. Nos documentos Han, a mesma regra acha palavras latinas: `typical-han` "date" 2, `large-han` "HTTP" 16. O par mais frequente de code points Han consecutivos: `typical-han` 笔记 ("notas") 16, `large-han` 服务 ("serviço") 270, as mesmas contagens da esquerda para a direita sem sobreposição. O caractere Han isolado mais frequente: 的, uma partícula gramatical, 23 e 1.353 vezes.

**Decisão** [alta sobre a transação e a repetição; média-alta sobre o par Han].
1. **Num documento Han a palavra é o par mais frequente de code points Han consecutivos.** Suas ocorrências são achadas da esquerda para a direita sem sobreposição dentro de cada sequência de Han, e a escolha as conta do mesmo modo. A primeira no documento vence um empate.
   - A maioria das palavras do chinês escrito tem dois caracteres, e nos dois documentos Han o par que a regra escolhe é uma palavra que uma pessoa selecionaria (笔记, 服务), com contagens da mesma ordem das dos documentos latinos (16 e 270 contra 16 e 193).
   - A regra latina aplicada a um documento Han mede o latim que há dentro dele (2 cursores em `typical-han`). Isso esconde a escrita para a qual os documentos foram escolhidos.
   - Um caractere isolado escolhe uma partícula que nenhuma pessoa seleciona em vários cursores, com contagens de cursores que nenhuma sessão de edição tem.
2. **Num documento latino uma palavra é uma sequência máxima de letras** (categoria geral L), comparada exatamente. Suas ocorrências são essas sequências. Isto declara o que o plano supunha, para que os dois runners e a página concordem.
3. **A palavra é dado do corpus.** `measure.py` a escreve na entrada de cada documento em `documents.json` (seu texto, sua regra, suas ocorrências). Os dois runners a leem, e a página a mostra. Uma regra escrita duas vezes, uma em JavaScript e outra em Rust, poderia discordar em silêncio. Escrita uma vez pela ferramenta que já escolhe os documentos por regra, não pode. O maior documento do G8 não é nota do corpus, então sua palavra vem da mesma função de `measure.py`, rodada pelo passo 5b.
4. **As ocorrências são selecionadas e a palavra é digitada sobre elas.** Selecionar toda ocorrência e digitar é como uma pessoa renomeia um termo. A primeira digitação substitui toda ocorrência pelo primeiro cluster da palavra, e o documento termina como começou, de modo que nenhum texto é escolhido à mão. "Um cursor em cada ocorrência" era a redação do plano. Não é um cenário diferente para o `ferrum-state`: a transação é o mesmo `replaceSelection`, sobre o mesmo número de intervalos.
5. **Repetido até 1.000 digitações cronometradas, como a digitação do passo 3.** Uma palavra são 2 a 10 digitações. Um percentil 99 pede a repetição que o passo 3 usa (`docs/decisions/method.md`, "The showcase's texts"), e E200 a mede.

**Perdido.**
- *Um segmentador de dicionário (jieba ou outro).* Acha palavras com mais fidelidade, mas é uma dependência e uma escolha de dicionário para uma cifra que depende só do número e das posições dos intervalos. Nestes documentos a regra do par já escolhe palavras reais.
- *Limites de palavra da UAX #29.* Quebram o texto Han a cada ideograma, de modo que a regra das quatro letras recai sobre o latim dentro do documento.
- *Cursores vazios no início de cada ocorrência, digitando uma palavra nova.* Isso pede uma palavra escolhida à mão, e insere ao lado do termo em vez de renomeá-lo.
- *Cada runner calculando a palavra.* Duas implementações, e uma discordância só apareceria como contagens de cursores diferentes, que a página imprimiria como dado.

**Confiança.** Alta nos pontos 2 a 5. Média-alta no ponto 1: a regra do par é uma heurística, e repousa no que é o texto chinês. Para um documento japonês (Hiragana misturado com Han), precisaria ser conferida antes de usada.

**Reabre.** Um documento Han cujo par escolhido não é uma palavra (um par entre duas palavras), visto pelo revisor do passo 9 ou pelo writer da página. Uma terceira escrita sem espaços entrando nos documentos.

**Medida por.** E207.

**Conferido contra (Checked against).** `mirrors/cm6/view/src/domchange.ts:226` (`applyDefaultInsert`), `:239`, `:244`, e `mirrors/cm6/view/src/input.ts:488` (`doPaste`), lidos nesta chamada. `main` de `docs/showcase/corpus/measure.py` (escreve `documents.json` em `:705`, `--offline` em `:492`) e sua classe `Unicode` (a propriedade Script), que o passo 5a estende. `.scratch/showcase/corpus/src` e `ucd` existem, de modo que a execução com `--offline` pode se repetir. `python3 .claude/hooks/guard.py paths showcase-writer docs/showcase/corpus/measure.py docs/showcase/corpus/documents.json …` (com `distribution.json`, `method.md`, `runners.json`, `questions.md` e um caminho sob `.scratch/showcase/`): "7 path(s) checked against showcase-writer: 0 outside". `crates/ferrum-state/benches/g8.rs:96-102` (`lines`, `doc`): o documento do G8 são linhas `line <i> of the document`, nenhuma nota do corpus.

## 2026-12-17 · As cifras dos passos 5 a 10 da vitrine, reajustadas a partir das execuções dos passos 1 a 3 (o passo 4 da vitrine, seu oitavo item)

*Decidida pelo consultor, na segunda chamada `question showcase` para o passo 4. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md), a linha da ordem dos passos, passos 5a, 5b, 5c e 8a.*

**Pergunta.** O passo 4 reajusta as cifras dos passos 5 a 10 a partir das linhas do tempo dos passos 1 a 3. Toda cifra foi escrita antes de qualquer execução do `showcase-writer` ter sido medida.

**O que li.** As linhas do tempo das sete execuções do `showcase-writer` (`.scratch/showcase/step4-timelines.md`, de `python3 tools/ledger.py usage <transcript> --timeline`), e as linhas de seus passos (`python3 tools/ledger.py report showcase`):
- *A base.* Toda execução começa em 10.402 a 10.546 tokens e chega a 32.491 a 43.501 depois de cinco requisições. Em cada uma, a quarta requisição acrescentou 13.941 a 20.105 tokens ao buscar em `docs/decisions/method.md`. O orquestrador agora nomeia as linhas que seus prompts precisam ([`.claude/skills/ferrum-run/notes.md`](../../claude/skills/ferrum-run/notes-ptbr.md)), de modo que a base é cerca de 25.000.
- *Onde terminam as execuções de runners.* Os passos 3, 3-c e 3-d, que escreveram runners e `method.md`, terminaram em 143.214, 128.217 e 164.493. As execuções do corpus terminaram em 146.116 (passo 2) e 160.543 (passos 2b e 2b-c). A execução da ferramenta (passo 1) terminou em 160.387 contra 120.000.
- *Razões para as cifras.* Passo 1 1,34, passo 2 0,81, passos 2b e 2b-c 1,78, passo 3 com suas continuações 2,42. O passo 3 pagou os custos únicos do layout, dos pacotes e da investigação de memória.

**Decisão** [média: um estágio de um papel, sete execuções].
1. **Passo 5a: 150.000** (era 140.000). Lê os runners commitados (cerca de 45.000 bytes de código) e o `method.md` (32 KB), estende `measure.py` para a palavra (a entrada antes desta), e escreve três pares de cenários. As execuções de runners acima terminaram entre 128.000 e 165.000 com uma base cerca de 15.000 acima da de agora.
2. **O passo 5b se divide: 5b, partida a frio e trabalho paralelo, 160.000; 5c, correção, 100.000.** Uma execução dos três itens cairia bem acima de 140.000, a linha acima da qual um cartão é dividido por tipo de trabalho ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §5, "Budgets"). A correção lê as fixtures do crate e as notas do corpus, de que os runners de tempo nunca precisam. O trabalho paralelo precisa de threads, `worker_threads` e da fatia do cm6, que a correção nunca lê. O 5c roda depois do 5b porque os dois escrevem `runners.json`.
3. **O passo 8a mantém 180.000 e commita em dois.** Commita `build.py` quando as cifras da frente renderizam com `check` passando, depois a prosa à parte. É a mesma causa de M100: um commit no fim perde o trabalho da execução na sua linha. Não há execução do tipo da página a partir da qual reajustar. Os passos 8b, 9 e 10 mantêm suas cifras pelo mesmo motivo, e são reajustados a partir da linha do tempo do 8a na chamada que o seguir, se uma for feita.
4. **E197 é refutada antes de seu ponto.** Esperava que os passos 1 a 10 coubessem em 1.440.000, a soma das cifras. Os passos 1 a 3 já tomaram 902.937 (as linhas de passos). As cifras do 5a em diante somam 1.070.000. A premissa que falhou: cifras fixadas antes de se medir uma execução do papel. E208 mede o reajuste.
5. **E204 é refutada em seu preço.** A execução 3-d terminou em 164.493, acima de sua linha de relatório de 150.000, com todo item commitado (9dbe376). A estimativa de 100.000 para a base que carregava era a parte não medida nomeada em M100, e as linhas do tempo agora a medem.

**Perdido.**
- *Manter o 5b inteiro numa cifra maior.* Uma execução guardaria então três tipos de leitura. Na sua linha pararia com o último deles por escrever.
- *Dividir o 8a.* A prosa e as cifras da frente são um só design, e uma segunda execução leria a página inteira de novo. Commitar em dois dá a proteção sem esse custo.

**Confiança.** Média. Sete execuções de um papel, duas delas lendo mais do que lerão agora.

**Reabre.** A execução do passo 5a terminando fora de 0,75 a 1,25 de 150.000. Um reajuste dentro do estágio é a exceção que M62 permite só sobre uma cifra fixada antes de existir sua entrada, o que esta agora não é.

**Medida por.** E208.

**Conferido contra (Checked against).** `.scratch/showcase/step4-timelines.md` (sua tabela: requisição 1, depois de cinco requisições, primeiro commit, fim, os maiores acréscimos); `python3 tools/ledger.py report showcase`, "Tokens per step", como rodado nesta chamada; [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets", a linha de divisão de cerca de 140.000 e a regra de reajuste de M62.

## 2026-12-17 · O corpus e o `method.md` no checkpoint da vitrine (o passo 4 da vitrine, seu quarto e quinto itens)

*Decidida pelo consultor, na segunda chamada `question showcase` para o passo 4. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md), a regra permanente "The corpus for a crate that lays out text" e as condições em palavras do passo 8a.*

**Pergunta.** O corpus representa o que uma pessoa edita? O `docs/showcase/bench/ferrum-state/method.md` (9dbe376) torna cada medida justa, medida por medida?

**O que li.** O `method.md` inteiro. `docs/showcase/corpus/distribution.json` por um `python3 -c` nesta chamada: comprimento de linha, `line_chars_max` ponderado sobre as notas, p50 150, p90 478, p99 970; por fonte seu p50 vai de 42 (`daangn/digital-garden`) a 518 (`stefanlesser/nature-of-order`, a única fonte de prosa ensaística). `documents.json`: as linhas digitadas têm 66, 731, 250 e 61 code points ([`method.md`](../showcase/bench/ferrum-state/method-ptbr.md), "Typing").

**Decisão** [média-alta].
1. **O corpus representa esta versão, com seu limite declarado na página.** Doze de suas 18 fontes são notas de programadores ou de estudantes, cujas linhas são curtas. Um escritor de prosa escreve um parágrafo como uma linha de centenas de caracteres. Para o `ferrum-state` isso importa pouco: o custo de uma digitação cresce com a linha digitada só pela cópia dela (Q236), e as linhas digitadas já chegam a 742 bytes, enquanto os tempos são microssegundos contra uma meta de 1 ms. Para o `ferrum-view`, a quebra de linha e o layout crescem com o comprimento de uma linha, de modo que o corpus ganha fontes de prosa antes da primeira versão que o mostre. É uma regra permanente, escrita agora para que a chamada de plano dessa versão a ache.
2. **O `method.md` torna cada medida justa como escrito.** Abrir, digitar, relógios, estatísticas, memória e G8 dizem, cada um, o que os dois lados contam, com uma sonda. Uma condição foi deixada para a página declarar, e o passo 8a agora a declara: as digitações são cronometradas em sequência, sem pausa entre elas, como nenhuma pessoa digita. A diferença de tempo no que cada lado libera dentro de uma digitação é declarada no `method.md` e assim fica. Q7 (a terceira construção) e Q235 (a construção que o G8 cronometra) são os outros itens deste checkpoint, ainda abertos.
3. **E199 é confirmada.** Com uma fonte de fora, o tamanho típico fica entre 1.828 e 2.260 contra 2.079 (12% abaixo, 9% acima), e a faixa do tamanho grande é escrita ao lado (`documents.json`, `target_range_one_source_left_out`). Nenhuma pergunta no passo 4 achou um par de documentos que varie tamanho e escrita ao mesmo tempo.

**Perdido.** *Acrescentar fontes de prosa agora:* uma execução do corpus e uma nova escolha dos quatro documentos, antes dos passos 5a e 5b, por nenhuma cifra que um leitor do `ferrum-state` pudesse perceber. *Pausar entre digitações:* um ritmo escolhido à mão, que o trabalho paralelo do passo 5b deriva para sua própria medida.

**Confiança.** Média-alta: o limite do corpus é conhecido e declarado; seu efeito nas cifras do `ferrum-state` é deduzido dos custos, não medido em prosa.

**Reabre.** Uma fonte de prosa cuja linha digitada faria a cifra de uma digitação se mover além da faixa.

**Conferido contra (Checked against).** [`docs/showcase/bench/ferrum-state/method.md`](../showcase/bench/ferrum-state/method-ptbr.md) em 9dbe376; `docs/showcase/corpus/distribution.json` (`overall.line_chars_max`, `by_source.<id>.line_chars_max`) e `documents.json`, lidos nesta chamada.

## 2026-12-17 · O stop-loss do passo 4 da vitrine, e o que a cifra de um plano é para o vigia (M101)

*Decidida pelo consultor, na chamada de método que o stop-loss levantou. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) "Who and how", *Effort* e *Budgets*; [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets", a frase sobre a cifra de um plano; [`.claude/skills/ferrum-run/notes.md`](../../claude/skills/ferrum-run/notes-ptbr.md), a linha sobre a cifra de um plano.*

**Pergunta.** O passo 4 (uma chamada do consultor, cifra 150.000) parou em sua linha de relatório em 113.425 com um de oito itens decididos; sua continuação parou na sua em cerca de 155.000 com mais quatro. Restam três itens, que bloqueiam o passo 6. Em separado, E208 lê uma cifra como o tamanho perto do qual se espera que uma execução termine, onde o plano chamava uma cifra de "seu teto". Qual leitura vale, e por que o passo parou duas vezes?

**O que achei.** A linha do plano dizia "a step's figure below is its ceiling". O §5 "Budgets" de [`docs/workflow/README.md`](../workflow/README-ptbr.md) usa "teto" para duas coisas: a cifra de um plano, contra a qual a estimativa de um cartão é conferida, e a parada do vigia em 2 vezes a estimativa. A nota do orquestrador de 2026-12-16 (`notes.md`, a linha que esta entrada substitui) leu a palavra do plano como a parada: `--stop` a cifra, `--estimate` metade dela. Assim toda execução da vitrine desde então teve sua linha de relatório em 0,75 de sua cifra. A aritmética bate com as duas paradas. O passo 3 (180.000) parou em 143.214, depois de uma linha de 135.000; o passo 4 (150.000) parou em 113.425, depois de 112.500 (os relatos, `.scratch/showcase/step4-account.md`, e as linhas do ledger `3`, `4`). Minha própria entrada de M100 escreveu a execução 3-d como "200.000 (a estimativa do vigia 100.000)", a mesma leitura. Meu reajuste dos passos 5 a 10 (d6f96a8) fixou então as cifras a partir de onde as execuções terminaram (128.000 a 165.000), como estimativas, e E208 as mede como estimativas. As duas leituras ficaram em vigor juntas, e os dois textos eram meus ou seguiam o meu. Com os dados do próprio reajuste, o passo 5a vigiado em 75.000 encontraria sua linha de relatório em 112.500, abaixo de onde toda execução de runners terminou até agora.

**Decisão** [alta].
1. **A cifra de um plano é a estimativa que o vigia toma,** ou a estimativa do próprio cartão onde for menor. A linha de relatório é 1,5 vez ela e a parada 2 vezes, como para toda execução ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §5). É o que o §5 do README queria dizer: uma estimativa é o centro de uma dispersão cuja mediana deu 1,14, e a parada em 2 vezes existe para essa dispersão (M62). Uma cifra usada como a parada faria toda cifra reajustada ter metade do tamanho que diz, e toda execução encontraria sua linha de relatório dentro da dispersão. A linha do plano, a frase do README e a nota do orquestrador agora o dizem de um só modo. A premissa da nota ("step 1 ended at 160,387 against 120,000 with no stop-loss") não é falha sob M62: 1,34 de uma estimativa é um preço, não um stop-loss.
2. **As execuções do passo 5a são vigiadas em `--estimate 150000 --report 225000 --stop 300000`** de agora em diante, sua continuação incluída. Uma execução do 5a que encontrou sua linha de relatório em 112.500 sob a leitura antiga é tratada a partir de seu relato como diz o §5 de [`docs/workflow/README.md`](../workflow/README-ptbr.md), e E208 lê essa execução como vigiada na linha errada, com esta entrada como motivo: seus tokens contam para o passo, sua parada não.
3. **Os três itens restantes são decididos nesta chamada,** nas entradas que seguem: Q7 e o ruído do piloto juntos, depois Q235. Cada um foi decidido a partir de evidência lida aqui com suas saídas commitadas. As entradas de decisão foram lidas por intervalo de linhas, não inteiras, como o prompt do orquestrador as nomeou.
4. **Uma chamada de checkpoint não precisa de regra própria para o tamanho.** Sua primeira chamada teria tido 225.000 antes de sua linha de relatório. As duas chamadas juntas somaram 289.601 para oito itens, cada chamada anterior lendo 50.000 a 60.000 bytes de entradas inteiras. Essa leitura agora é nomeada por linha (`notes.md`, 2026-12-17). O reajuste de M62 no fim do estágio precifica as chamadas do consultor sobre a vitrine a partir de suas linhas.

**Perdido.**
- *Manter a cifra como a parada e dobrar toda cifra.* As mesmas linhas, mas cada cifra nomeia então um tamanho que nenhuma execução deve alcançar. E208 e todo reajuste teriam de ser lidos por um fator de dois, e o resto do workflow usa a estimativa.
- *Uma regra dividindo um checkpoint por contagem de itens.* A parada veio de uma linha fixada na metade do seu lugar, não do número de itens.

**Confiança.** Alta sobre a leitura. A aritmética das duas paradas é exata. Não sei se a primeira execução do passo 3 teria terminado dentro de 1,5 vez 180.000; seu relato guardava uma investigação não rastreada (M100).

**Reabre.** Uma execução vigiada em sua cifra que chegue à sua parada com itens não commitados, num passo cuja cifra foi reajustada a partir de execuções medidas.

**Medida por.** E208, como escrita: os passos 5a, 5b e 5c dentro de 0,75 a 1,25 de suas cifras, nenhum em sua linha de relatório.

**Conferido contra (Checked against).** `tools/ledger.py` `watch` (`--estimate`, `--report`, `--stop`, do seu texto de uso); linhas do ledger `3` (143.214) e `4` (127.956 no fim, 113.425 na linha segundo seu relato); [`.claude/skills/ferrum-run/notes.md`](../../claude/skills/ferrum-run/notes-ptbr.md) linhas 11 e 13, e `docs/showcase/plan.md:36` como estavam em b6f7afe; o escape registrado com esta entrada (`python3 tools/ledger.py report showcase`).

## 2026-12-17 · A cifra de memória do cm6 que se move entre construções, e o ruído do piloto (Q7 da vitrine; o passo 4 da vitrine, seu sexto item)

*Decidida pelo consultor, na chamada de método sobre M101. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md), a regra permanente "Memory: what the state alone keeps alive", e o passo 5c, item (iii).*

**Pergunta.** Q7: em `typical-han`, o estado do cm6 conta 7.008 bytes na segunda construção e 10.472 na terceira (+49%), e seus estados digitados se movem 11%. A decisão sobre Q6 reabre "se a segunda construção não é estável além do que o passo 4 aceita", e nenhum limite foi fixado. O passo 4 também julga o ruído do piloto.

**O que li.** [`docs/showcase/bench/ferrum-state/method.md`](../showcase/bench/ferrum-state/method-ptbr.md) em 9dbe376, "Statistics" e a sonda "the third construction beside the second" (sua saída colada). O piloto (`docs/showcase/data/ferrum-state/pilot/`), `steady` de toda saída de abertura e de digitação, lido por `python3` nesta chamada. `_stats` de `tools/showcase.py` (`s = (hi - lo) / lo`, `band = max(1.25, 1 + 2s)`). O G8 do piloto contra o registro na marca de versão: `tools/bench_report.py --json` sobre os `bench/cm6.jsonl` e `bench/rust.jsonl` commitados (inalterados desde b12454b), contra o `entries.json` do piloto.
- *Memória, segunda contra terceira.* O Ferrum se move no máximo 0,6% em todo documento. O cm6 se move −608, +3.320, +3.464 e −9.640 bytes em seus quatro estados (`typical-latin`, `large-latin`, `typical-han`, `large-han`). O tamanho do movimento não cresce com o documento, e seu sinal muda. Num estado de 7.008 bytes um movimento de 3.464 é metade da cifra; em 347.152 é 1%.
- *Tempo dentro de uma execução.* Toda saída de abertura e digitação guarda 1.000 a 1.104 amostras estáveis. O percentil 99 do cm6 é 3 a 5 vezes sua mediana, o do Ferrum 1,2 a 3 vezes. Esse é o comportamento do editor (coletas e compilação do lado do cm6), que o cenário de pausas mostra. Não é ruído na mediana.
- *Tempo entre sessões.* Os tempos do G8 do Ferrum, piloto sobre marca de versão, em 720 pares de entrada e tamanho: mediana 0,988, percentil 10 0,918, percentil 90 1,136. 37 pares (5%) caem fora de 0,8 a 1,25. Um expoente de crescimento se moveu 0,55 (`line.text`, −0,28 na marca de versão, 0,27 no piloto), numa entrada cronometrada em dezenas de nanossegundos. A carga era 0,83 antes e 1,17 depois em quatro núcleos, o que é cerca da própria thread do runner.

**Decisão** [média-alta].
1. **O movimento não é do estado.** Não cresce com o documento, então não é o que o estado guarda. A decisão sobre Q6 se mantém. O que o V8 aloca nessa janela não é verificado, e nada aqui repousa nisso.
2. **Uma cifra de memória é a mediana de cinco construções depois da primeira, num processo,** com os cinco valores ao lado. A flag de sonda `--third` sai, já que os cinco a substituem. Cada construção leva bem menos de um segundo (os runners de memória do piloto rodaram em 0,06 e 0,48 s para quatro documentos), então cinco não custam nada que importe.
3. **A memória ganha a mesma faixa do tempo, a partir de sua própria dispersão.** Duas cifras de memória diferem só além de `max(1.25, 1 + 2s)`, onde `s` é o maior dos `(maior − menor) / menor` dos dois lados sobre toda construção das duas execuções. É a fórmula de `_stats` sobre dez valores em vez de dois. Dentro da faixa a página diz "about the same", e toda mediana é mostrada com sua amplitude. Isto responde ao "o que o passo 4 aceita" de Q7 sem um limite escolhido à mão: uma cifra tão instável quanto a de `typical-han` alarga sua própria faixa, de modo que nenhuma razão é afirmada além do que as construções sustentam.
4. **O tempo mantém sua regra.** O passo 6 roda duas vezes e a faixa é `max(1.25, 1 + 2s)`. A dispersão do Ferrum de sessão para sessão fica dentro do piso de 1,25 em 95% dos pares do G8, e duas execuções mostram o resto por `s`. O piloto não mostra razão para mais execuções. Uma carga de cerca de 1 é o próprio runner; "sozinho na máquina" continua sendo a condição.
5. **O passo 5c faz a mudança do runner** (item (iii)), e sua cifra vai de 100.000 a 125.000. Ele já escreve no diretório dos runners depois do 5b, e a mudança são dois laços pequenos e uma seção de sonda. Uma execução própria pagaria a base de um writer, cerca de 25.000, só por isso.

**Perdido.**
- *Um limite para o movimento da segunda à terceira, digamos 10%.* `typical-han` o reprovaria, e a página não poderia então mostrar nenhuma cifra de memória para um documento típico, ou mostraria uma sob uma nota de rodapé. Um limite só diz sim ou não; uma faixa leva a dispersão para o que a página pode afirmar.
- *O mínimo das construções.* Daria a cada lado sua janela mais sortuda. Medido assim, o `typical-han` do cm6 seria 7.008 no melhor caso, e nenhum leitor veria a dispersão por trás.
- *Explicar primeiro a alocação do V8.* Custaria uma sonda cujo resultado não muda nada que a página afirma, uma vez que a faixa leva a dispersão.

**Confiança.** Média-alta. Um processo por documento, e duas construções vistas. Os dois processos e dez construções por lado do passo 6 a testam.

**Reabre.** E209 refutada: uma comparação que lê de um modo na execução 1 e de outro na execução 2. Ou uma dispersão que cresce com o documento, o que tornaria parte dela do estado.

**Medida por.** E209.

**Conferido contra (Checked against).** `_stats` de `tools/showcase.py` (a fórmula da faixa, que `summary.json` usa); as flags de sonda dos runners, `--third` de `cm6/memory.mjs` (linhas 3, 96-100) e `--third` de `rust/src/bin/memory.rs` (linhas 3, 15, 297), em HEAD; as saídas do piloto e a comparação do G8 nomeadas acima, rodadas nesta chamada.

## 2026-12-17 · Contra qual cm6 se mede um tempo do G8 (Q235 do `ferrum-state`; o passo 4 da vitrine, seu terceiro item)

*Decidida pelo consultor, na chamada de método sobre M101. Texto que obriga: [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) G8, seu primeiro item; [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) passo 7.*

**Pergunta.** O registro G8 do crate na marca de versão cronometrou o cm6 a partir de seu código-fonte TypeScript, transpilado por `tsx` através do harness. O piloto da vitrine rodou o mesmo `g8.ts` inalterado contra o pacote publicado 6.7.6. Os tempos do cm6 diferem entre os dois: mediana 0,92 da marca de versão, e 172 de 720 pares com menos da metade. Os do Ferrum não. O G8 não nomeia nenhuma build. Contra qual cm6 se leem o veredicto, `state.imp.027` e "todas as medições" da vitrine?

**O que li e rodei.** Q235 como levantada. [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) G8: o veredicto lê a classe de crescimento ("growth worse than cm6's class is `NONCONFORMANT`"), não um fator constante. [`docs/showcase/bench/ferrum-state/method.md`](../showcase/bench/ferrum-state/method-ptbr.md) "G8": `g8.ts` carrega a build CommonJS, e as builds ES e CommonJS guardam o mesmo código uma vez nomeados igualmente os vínculos de módulo (sua sonda `builds.mjs`: 0 exports diferem). Nesta chamada, `tools/bench_report.py --json` sobre os registros commitados (inalterados desde b12454b) contra o `entries.json` do piloto, comparando os expoentes de crescimento `k_after` (Ferrum) e `k_cm6` por entrada. Seis entradas mudam em mais de 0,15 ou mudam qual lado cresce mais depressa em mais de 0,15. Quatro são a build do cm6: `char.code_point_at` 0,18 a 0,45, `char.find_cluster_break` 0,23 a 0,44, `selection_range.from_json` 0,04 a 0,19, `transaction.new_selection` 0,25 a 0,04. O Ferrum fica igual ou abaixo do cm6 nas quatro (0,00, 0,00, −0,00, 0,05 no piloto). Duas são o lado do Ferrum se movendo entre sessões: `line.text` −0,28 a 0,27, e `range_cursor.goto` 1,27 a 1,18.

**Decisão** [alta nos itens 1 e 2, média-alta no 3].
1. **O G8 do veredicto se mantém.** Ele lê crescimento. Nenhuma comparação do crescimento do Ferrum com o do cm6 em nenhuma entrada se vira contra o Ferrum por causa da build do cm6. Onde o expoente do cm6 se moveu, o do Ferrum fica igual ou abaixo dele nos dois registros. Não há nova execução.
2. **Fatores constantes são lidos contra a build publicada.** Esse é o cm6 que as aplicações rodam ([`docs/showcase/plan.md`](../showcase/plan-ptbr.md) "cm6 as applications run it"). `state.imp.027` no passo 7, as listas de `bench_report` de entradas mais lentas que o cm6, e "todas as medições" da vitrine leem o G8 do passo 6, não o registro da marca de versão. Medido contra a build do código-fonte, o cm6 é mais lento do que ninguém o roda, e o erro favorece o Ferrum, que é o tipo oculto.
3. **O G8 de todo crate posterior cronometra a build publicada do cm6 na versão fixada.** Uma entrada que precisa do que essa build não exporta, ou uma build que não carrega sem interface gráfica, roda no código-fonte do harness, e seu registro o diz. Uma execução G8 por lado serve então ao veredicto e à vitrine. Nunca encontra uma segunda build no passo da vitrine. Isto obriga o G8 do `ferrum-view`, cujo pacote pode tocar o DOM ao carregar; a cláusula de exceção cobre isso, e o registro mostra quantas vezes foi usada.
4. **Nenhuma segunda cronometragem da build ES.** As builds guardam o mesmo código (a sonda acima). Uma segunda cronometragem mediria o loader, que nenhuma entrada do G8 cronometra.
5. **A causa da lentidão da build de código-fonte continua não rastreada.** Nenhum item aqui repousa nela: cada escolha decorre de qual cm6 as aplicações rodam.

**Perdido.**
- *Manter o código-fonte do harness para o G8 e a build publicada para a vitrine.* Isso dá dois registros de um benchmark, e uma lista de entradas mais lentas que muda com o leitor. É a confusão que Q235 achou.
- *Rodar de novo o G8 do veredicto contra a build publicada.* Cerca de 12 minutos de execuções para confirmar o item 1, que os expoentes já mostram.

**Confiança.** Alta de que o veredicto se mantém, a partir dos expoentes dos dois registros. Média-alta no item 3: não se verificou se a build publicada de `@codemirror/view` carrega sem interface gráfica. Seu S0 o mostrará, e a cláusula de exceção a leva de qualquer modo.

**Reabre.** Uma entrada do G8 do `ferrum-state` cuja classe de crescimento, lida contra os dados do passo 6, seja pior que a do cm6.

**Medida por.** E210.

**Conferido contra (Checked against).** [`docs/workflow/conformance.md`](../workflow/conformance-ptbr.md) G8 em HEAD; `tools/bench_report.py` `--cm6`, `--after`, `--json`, e os campos `k_after` e `k_cm6` de suas entradas, rodado nesta chamada sobre `docs/parity/ferrum-state/bench/cm6.jsonl` e `rust.jsonl` contra `docs/showcase/data/ferrum-state/pilot/entries.json`.

## 2026-12-17 · A transação do colar da vitrine (Q8 da vitrine)

*Decidida pelo consultor, na chamada de método sobre M101, a pedido do orquestrador. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) passo 5a, *Pasting*.*

**Pergunta.** O colar do passo 5a foi escrito como um `replaceSelection`. A view do cm6 monta um colar em `doPaste` (`mirrors/cm6/view/src/input.ts:488-514`, lido nesta chamada), que toma outro ramo quando o texto colado tem tantas linhas quanto há intervalos. Um bloco de uma linha colado com um cursor (`block-han`) está nesse caso. Que transação o cenário monta?

**Decisão** [alta].
1. **O cenário monta o que `doPaste` monta.** Quando a contagem de linhas do texto é igual ao número de intervalos, é `changeByRange`, com cada intervalo substituído por sua linha e o cursor em `range.from + line.length` com `assoc` −1. Caso contrário é `replaceSelection`. Os dois são despachados com `userEvent: "input.paste"` e `scrollIntoView: true`. O runner faz o próprio teste, como `doPaste` faz, nos dois lados. O lado do Ferrum monta o mesmo por meio de seu próprio `change_by_range` ou `replace_selection`, com `user_event` e `scroll_into_view` (`crates/ferrum-state/src/transaction.rs:268`, `:272`). A regra permanente "cm6 as applications run it" já significa isso. A digitação segue a transação da view pelo mesmo motivo (passo 3, `domchange.ts`). O texto do plano é anterior a qualquer leitura de `doPaste`.
2. **O ramo por linha fica de fora.** Roda só depois de uma cópia por linha no mesmo editor (`lastLinewiseCopy`). O cenário cola texto de outro lugar, e a página o diz. `clipboardInputFilter` é vazio por padrão, de modo que o texto entra como dado.

**Perdido.** *Manter `replaceSelection` para todo colar.* Difere do colar do cm6 no `assoc` do cursor em todo colar de uma linha com um cursor. Um leitor que comparasse com a view do cm6 acharia ali uma transação que o cm6 nunca monta. Casar não custa nada.

**Confiança.** Alta. É a regra já em vigor, aplicada a um caminho lido nesta chamada.

**Reabre.** Nada previsto, a não ser uma mudança em `doPaste` numa fixação posterior.

**Conferido contra (Checked against).** `mirrors/cm6/view/src/input.ts:488-514` (`doPaste`: `byLine`, `linewise`, o despacho); `crates/ferrum-state/src/transaction.rs:268` (`user_event`) e `:272` (`scroll_into_view`), em HEAD.

## 2026-12-17 · O melhor modo do cm6 em cada thread no cenário de trabalho paralelo (Q9 e Q10 da vitrine)

*Decidida pelo consultor, na chamada `question showcase` antes do cartão do passo 5c, sobre Q9 e Q10 levantadas pela execução do passo 5b. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) passo 5d, passo 6, passos 8a e 8b; [`docs/showcase/README.md`](../showcase/README-ptbr.md) "More than speed", trabalho paralelo. Aplica o item 3 da entrada "2026-12-16 · Memory, cold start and parallel work in the showcase" e estreita seu "in a worker sent a copy of the text" a uma de duas variantes de worker.*

**Pergunta.** Os runners do passo 5b mostram o cm6 na sua única thread com a busca cortada em fatias de 25 ms em sequência, uma digitação devida durante uma fatia esperando seu fim (Q9), e num worker que recebe o texto inteiro a cada busca (Q10). O `@codemirror/language`, cujo fatiamento o plano nomeou como modelo, agenda seu próprio trabalho de três modos conforme o hospedeiro, e uma aplicação pode manter o texto de um worker em dia com as mudanças de cada transação em vez de uma cópia. Que cm6 as cifras do cenário representam?

**Decisão** [alta sobre o princípio; média-alta sobre a forma de cada runner].
1. **Cada variante do cm6 é o melhor modo do cm6 naquela thread.** A entrada de 2026-12-16 mostrou o cm6 de dois modos porque mostrar só o mais fraco "would be the exaggeration". A mesma razão alcança o interior de cada variante: uma cifra que faz o cm6 esperar mais do que uma aplicação cuidadosa o faria esperar exagera o que o Ferrum dá.
2. **A thread principal (Q9).** Uma fatia termina na primeira checagem de relógio em que seu comprimento passou ou a próxima digitação é devida. É o que o `@codemirror/language` faz onde o hospedeiro informa entrada pendente (`isInputPending`, `mirrors/cm6/language/src/language.ts:574`, `:624`), e o que qualquer aplicação pode fazer cedendo a vez. As fatias ficam em sequência, o que termina uma busca o mais cedo possível. A cifra é então a thread principal do cm6 no seu melhor, e a página o diz. Os comprimentos de fatia que o `@codemirror/language` usa onde o hospedeiro não informa entrada pendente (25 a 100 ms, `Work.MinSlice` e `Work.Slice`, `:292`, `:294`) podem ser declarados como código do cm6, nunca como uma espera medida.
3. **O worker (Q10).** Uma terceira variante mantém o `Text` de um worker em dia com as mudanças de cada transação (`ChangeSet.toJSON`, `fromJSON`, `apply`: `mirrors/cm6/state/src/change.ts:299`, `:358`, `:207`), a forma em que o próprio `@codemirror/collab` do cm6 carrega edições entre réplicas (`mirrors/cm6/collab/src/collab.ts:4-7`, um `Update` guarda um `ChangeSet`). A variante de cópia inteira fica ao lado dela. As duas mostram coisas diferentes: o custo da cópia, que compartilhar um estado evita (o que a entrada anterior credita ao Ferrum), e a melhor latência fora da thread do cm6, que paga em vez disso com uma segunda cópia do texto no worker e o código que a mantém em dia.
4. **Para onde vão as cifras.** Q9 e Q10 mudam só um documento cuja busca ou cópia dura mais que uma fatia ou o intervalo de uma digitação. Nas execuções de fumaça, esse é `g8-100n` sozinho: uma busca em `large-latin` ou `large-han` leva menos de um milissegundo, uma cópia menos de um ([`docs/showcase/bench/ferrum-state/method.md`](../showcase/bench/ferrum-state/method-ptbr.md) "Parallel work"). `g8-100n` guarda 1.000.000 de linhas, mais que qualquer nota do corpus, então é um extremo pela regra permanente "Extremes are labeled by data". Por "The sizes people edit" de [`docs/showcase/README.md`](../showcase/README-ptbr.md), um extremo aparece só em "todas as medições". O passo 5b do plano o rodou "labeled an extreme" sem dizer para onde vai; o passo 8a agora põe os documentos grandes na frente e o passo 8b põe `g8-100n` em "todas as medições". Ninguém levantou isso; é decidido aqui porque as duas perguntas giram em torno desse documento.
5. **Os runners mudam antes da execução de dados.** A mudança vai num passo próprio, 5d, depois do 5c. Os itens de correção e memória do passo 5c ficam inalterados, e o passo 6 roda nos runners que o 5d commita. O piloto do passo 5b continua válido para toda entrada menos `parallel-cm6-main`.

**Alternativas e por que perderam.**
- *Manter fatias de 25 ms em sequência, nunca terminadas por uma digitação.* Nenhum hospedeiro dá isso. Com `requestIdleCallback`, o `@codemirror/language` pausa pelo menos `Work.MinPause` (100 ms, `:296`, `:562`-`:571`) entre as fatias, de modo que uma digitação cai numa fatia com muito menos frequência. Com `isInputPending`, a fatia termina para a digitação. Em `g8-100n`, o runner como escrito mantém a thread principal ocupada quase todo o intervalo entre digitações. Isso exagera a espera do cm6 contra todo hospedeiro.
- *Reproduzir o agendamento de `ParseWorker` para um hospedeiro nomeado (pausas, o prazo de `requestIdleCallback`, o orçamento de pedaços de 3.000 ms por 30.000 ms, `:303`-`:304`).* O Node não tem nenhuma das duas chamadas, então o prazo ocioso seria invenção nossa. A busca também não é o parser do cm6: uma aplicação que fatia sua própria busca escolhe seu próprio agendamento, e o orçamento do parser deixaria uma busca faminta. O resultado seria uma construção nossa apresentada como do cm6.
- *Medir os três agendamentos de hospedeiro.* Acrescenta uma entrada de cerca de 14 minutos por rodada para uma cifra que só `g8-100n` muda, e duas das três ainda seriam piores do que uma aplicação pode fazer.
- *Substituir o worker de cópia inteira pelo worker de mudanças.* O custo da cópia é a única cifra que mostra o que compartilhar um estado poupa, e é o modo simples que uma aplicação usa. Mantê-la custa cerca de 14 minutos por rodada de tempo de máquina e nenhum token de worker.
- *Mostrar só o worker de cópia inteira.* Em `g8-100n` uma cópia custa à thread principal mais de 100 ms cada vez (as execuções de fumaça, não são dados). Mostrá-lo como a cifra do cm6 fora da thread seria o exagero que a entrada anterior descartou.

**O que custa.** Mais uma entrada no passo 6, cerca de 14,2 minutos por rodada (o `wall_ns` das execuções de fumaça dos três documentos). O passo 6 leva mais de duas horas. A execução do passo 5d, cifra 100.000, contra os 232.241 do 5b para partida a frio e trabalho paralelo juntos (`python3 tools/ledger.py report showcase`).

**Confiança.** Alta de que cada variante deve ser o melhor do cm6. Média-alta nas formas. A forma da thread principal cede a vez sem custo além da checagem do runner a cada 64 linhas, que é pelo menos tão boa quanto qualquer hospedeiro real dá ao cm6. O custo do worker de mudanças na thread principal é a serialização e o envio das mudanças de uma digitação. Nenhuma das formas foi rodada ainda; a fumaça do passo 5d as mostra.

**Reabre.** A fumaça ou o piloto do passo 5d mostrando que os `sends` da variante de mudanças se destacam como custo na thread principal, ou que `replica_ok` não se sustenta ao longo dos retornos ao estado aberto. Reabre-se então a forma da variante, não o princípio. Um crate futuro que traga o parser do cm6 para a página (`ferrum-language`) tornaria o próprio agendamento do `@codemirror/language` o assunto, e a pergunta de hospedeiro de Q9 voltaria ali.

**Conferido contra (Checked against).** Docstring de `run` de `tools/showcase.py`, linhas 86-110 (entradas escolhidas por `--only` por nome, rodadas alternando os lados, saídas apagadas antes e conferidas depois de cada execução): o piloto do passo 5d e o passo 6 rodam por ela. As entradas `parallel-cm6-main` (`--slice-ns 25000000`) e `parallel-cm6-worker` de `docs/showcase/bench/ferrum-state/runners.json`, e `Search.step` de `docs/showcase/bench/ferrum-state/cm6/common.mjs` (seu callback `stop`, checado a cada `every` linhas), em 5904c7d, lidos para a forma da mudança do passo 5d. As saídas de fumaça de [`docs/showcase/bench/ferrum-state/method.md`](../showcase/bench/ferrum-state/method-ptbr.md) "Parallel work", linhas 262-270 (`wall_ns`, `searches`, `copies`, `slices`), para as durações e para onde Q9 e Q10 mudam uma cifra. `mirrors/cm6/language/src/language.ts:288-310`, `:555-625`, e `mirrors/cm6/state/src/change.ts:298-299`, `:355-358`, `:207`, lidos nesta chamada.

## 2026-12-17 · Os workers da vitrine em esforço `medium`

*Decidida pelo mantenedor (suas palavras: `dev/maintainer/instructions/2026-12-18-esforco-medio-na-vitrine.md`); integrada e pesada pelo consultor. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) "Who and how", *Effort*; o `effort` de [`.claude/agents/showcase-writer.md`](../../claude/agents/showcase-writer-ptbr.md) e [`.claude/agents/showcase-reviewer.md`](../../claude/agents/showcase-reviewer-ptbr.md); [`.claude/skills/ferrum-run/notes.md`](../../claude/skills/ferrum-run/notes-ptbr.md), sua última linha.*

**Pergunta.** Durante o passo 5b o mantenedor pediu que os workers da vitrine rodassem em `medium` daí em diante, o consultor mantendo seu próprio nível. O plano dizia `high` para todo worker, porque uma execução errada aqui custa uma afirmação que ninguém confere. A instrução se sustenta contra essa razão, e como se faz que obrigue?

**Decisão** [alta].
1. **Todo worker da vitrine roda em `medium` a partir do passo 5c.** As duas definições da vitrine têm `effort: medium`, de modo que um acionamento que omite o parâmetro o recebe, e o orquestrador o passa a cada acionamento como pede o §5 "Effort" de [`docs/workflow/README.md`](../workflow/README-ptbr.md). A definição do consultor mantém seu nível; minhas chamadas sobre a vitrine não mudam.
2. **Por que a razão de `high` não pesa mais.** A razão do plano era que alguns erros aqui são silenciosos. Dois leitores posteriores agora os cobrem: o `showcase-reviewer` lê cada afirmação contra os dados e os runners num contexto novo (passo 9), e o mantenedor julga a página antes de ela ser mostrada (passo 12). Os runners também têm checagens que o esforço de uma execução não contorna. Cada passo de runner tem um piloto com `typed_doc_ok`, `found_ok` e as contagens, `card_check` e `guard.py` rodam antes do acionamento, e `check` verifica cada número ligado. Quantos tokens a vitrine gasta contra até onde cada execução raciocina por conta própria é uma troca do mantenedor, e ele a fez. [`docs/foundation/maintainer-intent.md`](../foundation/maintainer-intent-ptbr.md) me pede para pesar uma instrução de como fazer, não para obedecê-la. Pesei e não achei nada na evidência que torne `medium` inseguro para uma página que nenhum portão lê ([`docs/showcase/README.md`](../showcase/README-ptbr.md) "What it is not").
3. **Onde está o risco.** Está no revisor, o último leitor antes do mantenedor. Uma omissão ali é silenciosa até o passo 12. A expectativa abaixo a mede, junto com a do writer.

**Alternativas e por que perderam.**
- *Manter o revisor em `high`.* Manteria um leitor em força plena. A instrução nomeia todo worker menos o consultor, e o mantenedor lê a página depois do revisor, então uma afirmação perdida ainda encontra um leitor. A medida abaixo pode trazê-lo de volta se o revisor em `medium` deixar passar o que o mantenedor então achar.
- *Passar `medium` só no acionamento e deixar as definições em `high`.* Um parâmetro omitido rodaria então um worker em `high`. O precedente é fixar o esforço na definição (`docs/decisions/method.md`, 2026-11-13, "method after the ferrum-state specification").

**Confiança.** Alta. É a instrução do mantenedor sobre seus recursos, pesada contra razões que leitores posteriores cobrem.

**Reabre.** A medida da expectativa: execuções da vitrine em esforço médio cujos defeitos um passo posterior ache com mais frequência que os de esforço alto. O mantenedor também achando no passo 12 uma afirmação que o revisor deveria ter assinalado. Qualquer um vai ao mantenedor como um fato, com o que `high` custaria.

**Conferido contra (Checked against).** `python3 tools/ledger.py report showcase` em cbb7d7d: 10 execuções do `showcase-writer` em `high` (1.424.279 tokens), e os escapes pelo passo que os fez, dois feitos por uma execução de worker (passo 1, b870c42; passo 4-c, cd5ed1d). O frontmatter das duas definições, [`.claude/agents/showcase-writer.md`](../../claude/agents/showcase-writer-ptbr.md) e [`.claude/agents/showcase-reviewer.md`](../../claude/agents/showcase-reviewer-ptbr.md) (`effort: high` antes deste commit; seus corpos não nomeiam nível). O passo do plano que isto muda é uma regra permanente. Todo passo posterior a lê, e nenhum roda por uma ferramenta que leia o nível.

## 2026-12-17 · A cifra de memória do cm6 que fica negativa: uma cifra é o que largar o estado libera (Q13 da vitrine)

*Decidida pelo consultor, na chamada `question showcase` depois do passo 5c. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md), a regra permanente "Memory: what the state alone keeps alive" e o passo 5d, seu item *Memory*; `tools/showcase.py` `_stats` e sua docstring; [`tools/README.md`](../../tools/README-ptbr.md), sua linha.*

**Pergunta.** Nos runners do passo 5c, o estado de `large-latin` do cm6 contou `[347152, 353920, 344680, 387640, -6736]`: o heap depois de o quinto estado ser construído era menor que antes. Nos documentos típicos a quarta construção foi quatro a cinco vezes as outras. A faixa de Q7 divide pelo menor valor, de modo que nada significa então, e `_stats` dividia por `max(lo, 1e-3)`, o que transforma um valor negativo numa faixa de cerca de 10^8 sem uma palavra.

**O que rodei.** Uma sonda minha, sem cronometragem (`.scratch/showcase/q13-probe/probe.mjs` e suas saídas, não são dados), nos quatro documentos, três processos cada, ao lado do piloto do passo 5b. Mede cada uma de cinco construções depois de uma primeira de dois modos: o crescimento a partir da linha de base antes da construção (a medida dos runners), e o que largar libera (memória em uso com os estados mantidos, menos a de depois de largados). Cada modo rodou com duas chamadas `gc()` e com coletas repetidas até duas leituras seguidas serem iguais, e com e sem `--no-concurrent-recompilation --no-concurrent-osr`.
- *Crescimento, como os runners medem.* Ainda instável com toda configuração. A quarta construção continua grande mesmo com as flags (`typical-latin` `[17008, 7936, 7944, 32576, 7864]`), de modo que o crescimento conta código compilado durante uma construção.
- *Largar, coletas repetidas, sem flags.* Documentos Han quase exatos. Documentos latinos ainda negativos às vezes (`typical-latin` `[7656, -5200, 7624, 7680, 7960]`).
- *Largar, coletas repetidas, flags.* Os mesmos valores nos três processos: `typical-latin` `[7656, 7656, 7624, 7680, 7960]`, digitado `124152` cinco vezes; `large-latin` `[345432, 345432, 345440, 345440, 345608]`, digitado `182392`; `typical-han` `[5504, 5504, 5472, 5472, 5472]`, digitado `50560`; `large-han` `[126688, 126688, 126656, 126656, 126824]`, digitado `68992`. É uma dispersão de no máximo 4,4%, e nenhum valor igual ou abaixo de zero. Com duas chamadas `gc()` em vez das repetidas, as cifras digitadas se movem cerca de 800 bytes (1–2%).
- *As flags não mudam o que um estado guarda.* As mesmas cifras (126.688; 5.504; 345.432; 68.992; 50.560; 124.152) aparecem nas construções não perturbadas das execuções sem as flags.

**Decisão** [alta].
1. **Uma cifra é o que largar o estado libera, nos dois lados.** É a própria definição da regra permanente, "what the state alone keeps alive", medida diretamente. O crescimento a partir de uma linha de base era um substituto dela, e conta o que o motor aloca durante uma construção e guarda (código compilado). Também perde o que o V8 libera tarde de uma anterior. Os estados digitados são medidos do mesmo modo: largados enquanto o estado a partir do qual foram digitados é mantido.
2. **No lado do cm6, as coletas se repetem até o heap parar de mudar, e os compiladores otimizadores rodam na thread principal** (`--no-concurrent-recompilation --no-concurrent-osr`, só o runner de memória). O código compilado em segundo plano é instalado quando seu trabalho termina, o que pode ser entre duas leituras. As flags mudam quando ele chega, não o que um estado guarda, de modo que a condição "cm6 as applications run it" continua valendo para o que a página conta. Os runners cronometrados mantêm os padrões do V8.
3. **O que cada construção posterior deixa depois de largada é registrado como do motor,** por construção, ao lado das cifras. Um leitor pode ver então para onde foi o excedente do crescimento antigo.
4. **Uma cifra igual ou abaixo de zero falha o runner, e `_stats` não dá `s` nem faixa onde os valores diferem e o menor não é maior que zero.** Uma faixa lixo lê-se como "about the same", o que é um erro silencioso. As entradas de memória da execução de dados são as dos novos runners, já que o passo 5d as muda antes do passo 6.

**Perdido.**
- *Manter o crescimento e tomar a mediana.* A mediana de cinco sobrevive a um valor negativo. A amplitude que a página mostra ao lado dela, e a faixa, não. Também continuaria contando código compilado como do estado.
- *Desligar os otimizadores (`--max-opt=0`).* Muda mais do V8 que o momento em que o código chega, e nada mostrou que seja necessário.
- *Um clamp, ou uma faixa a partir dos vizinhos da mediana.* Isto esconde a causa em vez de medir a quantidade definida.

**Confiança.** Alta sobre a medida. A sonda concorda entre três processos em todo documento. Média sobre o lado do Ferrum, que a sonda não rodou. Sua contagem de alocador é exata, e a execução do passo 5d a mostra.

**Reabre.** Uma execução mostrando que as flags mudam uma cifra além da dispersão das cinco construções, ou a dispersão do passo 6 além do limite de E214.

**Medida por.** E214.

**Conferido contra (Checked against).** `heap`, `construct` e `once` de `cm6/memory.mjs`, e `construct` e `main` de `rust/src/bin/memory.rs`, em 3f74453. `_stats` e `combine` de `tools/showcase.py`: o novo `_stats` dá `{'s': None, 'band': None}` em `[-6736, 347152]` e em `[0, 4]`, e `s` 0 em valores iguais, rodado nesta chamada. `selftest`: 19 casos, 0 falhando. As cifras acima são as saídas da sonda em `.scratch/showcase/q13-probe/out*.txt`, lidas nesta chamada. `python3 .claude/hooks/guard.py paths showcase-writer` sobre os caminhos do passo 5d: 0 fora.

## 2026-12-17 · A comparação dos dois runners de clusters não tem passo que a rode (Q11 da vitrine)

*Decidida pelo consultor, na mesma chamada. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) passos 5c, 5d (seu item *Clusters in one runner*) e 6; `tools/showcase.py` `run` (`side` `both`) e sua docstring; [`tools/README.md`](../../tools/README-ptbr.md), sua linha.*

**Pergunta.** A contagem do item (ii) do passo 5c compara as saídas de `clusters-cm6` e `clusters-ferrum`. `tools/showcase.py run` dá a um runner só seu próprio lado, e nada roda `clusters_compare.py` sobre as saídas de uma execução de dados. As notas são baixadas da rede numa árvore nova da marca de versão.

**Decisão** [alta].
1. **Um runner, `clusters`, lado `both`, roda os dois lados e a comparação.** Escreve as notas uma vez. Os dois lados rodam como runners separados porque o tempo é medido assim, e esta medida não cronometra nada. Um terceiro valor de `side`, para um runner que não cronometra nada, é a única mudança de que a ferramenta precisa. Suas saídas são então commitadas com a execução de dados, onde uma chave as liga. O passo 5d o faz, já que ele já escreve `runners.json` e `method.md`.
2. **O piloto próprio do passo 5c some.** O passo 5d muda seus dois runners de memória (Q13) e seus runners de clusters, então o piloto do 5d os cobre. Um piloto de runners prestes a mudar custaria uma execução e não provaria nada que dure.
3. **O passo 6 primeiro roda o leitor de notas na árvore da marca de versão.** Baixa só o que falta, de modo que a execução de duas horas não precisa de rede. Uma busca que falhasse no meio perderia todo runner cronometrado antes dela.

**Perdido.**
- *Um passo derivado em `run` que lê as saídas de dois runners.* É mais geral, mas nenhuma outra medida precisa disso agora. Um runner `both` cobre qualquer comparação que não cronometre nada.
- *A comparação na construção da página.* A construção precisaria então das notas, e por elas da rede. A página é construída só de dados commitados.
- *O orquestrador roda a comparação à mão depois do passo 6.* É um passo que uma ferramenta faz com exatidão, e deixaria uma saída fora do carimbo de `run`.

**Confiança.** Alta.

**Reabre.** Uma medida que precise comparar runners que são cronometrados.

**Medida por.** E215.

**Conferido contra (Checked against).** `cmd_run` de `tools/showcase.py` (a checagem de `side`, o apagamento das saídas, `_order`): `_order` em quatro runners, um deles `both`, dá `['a','b','c','d']` e `['b','c','a','d']` para as rodadas 0 e 1, rodado nesta chamada. `fetch_source` de `docs/showcase/corpus/measure.py` baixa só uma fonte cujo commit falta. O `.scratch/showcase/corpus/` da árvore da marca de versão guarda hoje só `ucd` (`ls`, esta chamada). `cm6/clusters_compare.py` aceita `--notes` (sua docstring).

## 2026-12-17 · No corpus, cm6 e Ferrum param nos mesmos lugares (Q12 da vitrine)

*Decidida pelo consultor, na mesma chamada. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) passo 8a e a regra permanente "The corpus for a crate that lays out text"; [`docs/showcase/README.md`](../showcase/README-ptbr.md), "More than speed".*

**Pergunta.** A fumaça do passo 5c não achou nenhuma posição, entre 29.610.732 em 6.896 notas, em que as duas funções parem de modo diferente. O briefing pede "correct results on real text". O que a página diz?

**Decisão** [alta em 1 e 2; média-alta em 3].
1. **A página mostra a contagem como é, e diz o que significa.** Nestas notas o cm6 e o Ferrum param nos mesmos lugares. A página nomeia as escritas que as notas têm (sobretudo latina e Han) e as que lhes faltam, e não afirma ganho em texto real. Um zero é um resultado: a melhoria não custa nada no texto em que a maioria das notas está. Escondê-lo, ou trocá-lo por uma amostra escolhida para diferir, enganaria o leitor.
2. **O ganho é mostrado nos casos das fixtures, rotulados como construídos, com a escrita de cada um.** O marcador do briefing é reformulado para manter separados texto real e casos construídos.
3. **Um corpus posterior busca as pessoas para quem difere.** A sonda do passo 5c mostra o cm6 parando dentro do conjunto devanágari `क्षि`. Que conjuntos sejam comuns na escrita em hindi é uma dedução, não medida. Notas em escritas índicas são buscadas entre as fontes de prosa da versão que mostrar o `ferrum-view`. Essa versão é quando o movimento do cursor, onde uma pessoa encontra um cluster, chega pela primeira vez à página. Fazê-lo agora acrescentaria uma busca de fontes e uma revisão de licença a uma versão cujas cifras não movem o cursor.

**Perdido.** *Acrescentar notas índicas agora.* Atrasa a versão um por uma medida que nenhuma cifra dela usa ainda. *Largar a contagem do corpus.* Perde a evidência de que a melhoria não muda nada na maior parte do texto.

**Confiança.** Alta de que o zero é mostrado como é. Média-alta no momento do item 3.

**Reabre.** O julgamento do mantenedor no passo 12, ou um revisor achando que a página implica um ganho em texto real.

**Medida por.** E216.

**Conferido contra (Checked against).** [`docs/showcase/bench/ferrum-state/method.md`](../showcase/bench/ferrum-state/method-ptbr.md) "Clusters on real notes" em 3f74453 (sua fumaça e a saída de sua sonda). O passo do plano que isto muda é o 8a. Passa por `tools/showcase.py check`, que liga a contagem ao `clusters/<round>/out/clusters/compare.json` do passo 6.

## 2026-12-17 · O `method.md` "Memory" da vitrine depois do passo 5d: a sonda `state` e os 2.064 bytes

*Decidida pelo consultor, na chamada `question ferrum-state` para o passo 7 da vitrine. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) passo 8b.*

**Pergunta.** A saída `--probe state` do Ferrum em [`method.md`](../showcase/bench/ferrum-state/method-ptbr.md) "Memory" é do passo 5c. Não foi rodada de novo depois de o passo 5d mudar a medida de memória para o que largar libera. É um defeito do arquivo, e quem a roda de novo?

**O que rodei.** `memory --probe state` no runner commitado (construído de `docs/showcase/bench/ferrum-state/rust/` em 093aa15), com o cache por thread da glibc desligado, nos quatro documentos. Os bytes pedidos e os blocos são iguais aos do arquivo nas oito linhas, os bytes guardados estão a até 32 (5.424 contra 5.392 no estado de `typical-latin`), e a contagem é igual ao crescimento de `mallinfo2` em toda linha.

**Decisão** [alta].
1. **Nenhum defeito nos fatos da sonda.** Ela afirma que a contagem do runner é igual ao relato do próprio alocador. Isso vale para qualquer diferença da mesma contagem, sejam quais forem os dois pontos que a cifra lê. Sua saída é o que a sonda commitada dá, de modo que ninguém precisa rodá-la de novo.
2. **Duas frases estão velhas, e o showcase-writer as corrige no passo 8b.** A sonda não diz que conta crescimento, de modo que um leitor vê sua cifra de estado cerca de 2.064 bytes abaixo da dos dados sem razão dada ao lado. O parágrafo do Ferrum também chama esses bytes de "a deduction, not traced", e a decisão de Q236 agora os rastreou (`docs/decisions/ferrum-state.md`, "2026-12-17 · Q236"). O passo 8b já roda antes da revisão, e o `method.md` é produto desse writer.

**Perdido.** *Uma re-execução transformada em dados agora:* repetiria o que a re-execução acima já mostra. *Editá-lo eu mesmo:* o `method.md` é um produto de trabalho, então seu produtor aplica a decisão.

**Reabre.** Uma re-execução cujas contagens difiram de `mallinfo2` com o cache desligado.

**Conferido contra (Checked against).** `probe` de `docs/showcase/bench/ferrum-state/rust/src/bin/memory.rs` (a seção `state` mede `b`, `h`, `t` como crescimento) e `construct` (o largar dos dados). As oito linhas da sonda, rodadas nesta chamada. `python3 .claude/hooks/guard.py paths showcase-writer docs/showcase/bench/ferrum-state/method.md`: 0 fora.

## 2026-12-17 · As cifras da frente da vitrine que ficam fora do diretório de uma execução (Q14 da vitrine)

*Decidida pelo consultor, na chamada `question showcase` antes do passo 8b. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md), a regra permanente "The data a page binds" e o passo 8b.*

**Pergunta.** A frente do passo 8a deve mostrar, ao lado de cada tamanho, sua faixa com uma fonte de fora, a contagem de fontes do corpus e as contagens de fixtures de `correctness.json`. Esses números vivem em `docs/showcase/corpus/documents.json`, `docs/showcase/corpus/distribution.json` e `docs/showcase/bench/ferrum-state/correctness.json`, fora de `docs/showcase/data/ferrum-state/0.2.0`, o único diretório com que `check` foi rodada, e `check` falha numa chave fora de seu `--data`. Como a página os liga?

**Decisão** [alta]. A raiz de dados da página é `docs/showcase`: `check` roda com `--data docs/showcase`, e toda chave nomeia seu arquivo a partir dali (`data/ferrum-state/0.2.0/…`, `corpus/…`, `bench/ferrum-state/correctness.json`). Os dados fora de uma execução devem ser os dados que as execuções ao lado leram: `git diff --stat <runners> HEAD` sobre o corpus e o `correctness.json` do crate, a partir do commit `runners` de cada carimbo ligado, não imprime nada em cada checagem que conta; uma versão que muda esses dados roda de novo todo crate cujas cifras estejam ao lado. O passo 8b move as chaves e acrescenta as três cifras à frente.

**Por quê.**
1. *Os números são dados que a página deve ao leitor.* E199 foi medida para que a página pudesse mostrar quanto um tamanho se move quando uma fonte é deixada de fora (a decisão "The corpus and `method.md` at the showcase's checkpoint", item 3), e uma contagem de fixtures é o que deixa um leitor pesar os casos mostrados. Se são escritos em palavras, o leitor os perde. Se são escritos como literais, a regra "Every number bound" perde o sentido.
2. *São dados já commitados, escritos por suas próprias ferramentas.* `measure.py` escreve os arquivos do corpus e `correctness.py` escreve `correctness.json`. `check` já exige que um arquivo ligado esteja commitado exatamente como está (UNCOMMITTED). Uma cópia sob o diretório da execução seria um segundo lar para os mesmos números, e não seria o arquivo que seu produtor escreve.
3. *O diretório de uma execução nunca ia bastar.* O seletor de crate do passo 8b organiza os dados por crate sob `docs/showcase/data/<crate>/`, de modo que uma página que mostra dois crates liga duas execuções, e nenhum diretório de execução guarda os dois. Só uma raiz comum guarda.
4. *Alargar a raiz não enfraquece nenhuma checagem (rodado, nesta chamada).* `check` na página como o passo 8a a construiu, com `--data docs/showcase/data/ferrum-state/0.2.0`, deu 0 falhas: 629 ligados de 19 arquivos, carimbos 1. Rodei então numa cópia cujas 629 chaves ganharam o prefixo `data/ferrum-state/0.2.0/`, com `--data docs/showcase`, e obtive o mesmo resultado: 0 falhas, 629 ligados de 19 arquivos, carimbos 1. Então a dedução da pergunta não se sustenta: a regra STAMP toma o `stamp.json` mais próximo subindo, e nada entre o diretório da execução e `docs/showcase` guarda um. Acrescentei a essa cópia as duas pontas da faixa do documento latino típico, `totals.sources`, `counts.fixtures` e `counts.by_replay.part`. Imprimiram 1.828, 2.260, 18, 133 e 65, e o resultado foi 0 falhas, 634 ligados de 22 arquivos, carimbos 1: o corpus e `correctness.json` não carregam carimbo, como a ajuda de `check` diz do corpus. Os outros carimbos sob a raiz (`data/ferrum-state/pilot/`, `check-cases/data/run/`) só são alcançados se a página ligar um arquivo deles, e STAMP então falha em cada uma de suas folhas. Isso impede que uma cifra de um piloto escorregue para a página.
5. *O que a raiz mais larga abre, e sua guarda.* Uma execução é atada a seu código por `stamp.json`. O corpus e `correctness.json` não têm tal laço, e podem mudar depois da execução que os leu. O corpus foi feito para mudar: ganha fontes de prosa antes da versão do `ferrum-view` (a regra permanente "The corpus for a crate that lays out text"). Se mudasse, uma faixa descreveria documentos diferentes dos cronometrados, e nada o mostraria. O `git diff --stat` a partir do commit `runners` do carimbo é a guarda, e custa um comando. Para esta versão não imprime nada: rodei `git diff --stat 44dbe6b HEAD -- docs/showcase/corpus docs/showcase/bench/ferrum-state/correctness.json docs/showcase/bench/ferrum-state/correctness.py` nesta chamada, e não imprimiu nada.

**Perdido.** *Copiar os arquivos para o diretório da execução, ou fazer um runner emiti-los:* os mesmos números teriam dois lares, e a cópia não seria o que o produtor escreve. *`check` com vários `--data`:* uma mudança na ferramenta que não dá nada que a raiz comum não dê, já que todo arquivo está sob `docs/showcase`. *Deixar as cifras fora da frente:* o leitor perde o que E199 foi medida para mostrar. *Fazer da guarda parte de `check`:* quando os carimbos de dois crates nomeiam commits `runners` diferentes, a ferramenta teria de escolher a qual deles cada cifra do corpus pertence, e o comando faz hoje o mesmo trabalho. Se uma versão algum dia passar na checagem com um corpus velho, a guarda passa para a ferramenta.

**Confiança.** Alta. As duas execuções acima mostram que a raiz não muda nada que `check` já verificava. A guarda é deduzida de como se planeja que o corpus mude; nenhuma mudança a testou ainda.

**Reabre.** Uma página que ligue dados sob `docs/showcase` fora dos três tipos nomeados, ou uma versão cujo corpus mude depois de suas execuções.

**Conferido contra (Checked against).** `resolve` de `tools/showcase.py` (o teste "outside --data", contra a raiz) e o laço de carimbos de `check` (sobe de cada arquivo ligado até o `stamp.json` mais próximo, parando em `--data`), lidos antes de escrever a regra. As execuções: `check` em `docs/showcase/site/index.html` em 83446ad com o `--data` antigo, depois na cópia prefixada e na cópia com as cinco ligações acrescentadas, com `--data docs/showcase`. `find docs/showcase -name stamp.json` deu três carimbos, `data/ferrum-state/0.2.0`, `data/ferrum-state/pilot` e `check-cases/data/run`. O `git diff --stat` acima, a partir do commit `runners` de `data/ferrum-state/0.2.0/stamp.json` (44dbe6b), não imprimiu nada. As chaves do passo 8b vêm de `documents.json` (`documents[].target_range_one_source_left_out.lowest|highest.value|source_left_out`), `distribution.json` (`totals.sources`, 18) e `correctness.json` (`counts`: `fixtures` 133, `by_replay`, `by_op`), como lidas nesta chamada.

## 2026-12-17 · O que o n de uma entrada do G8 conta, para os rótulos de "todas as medições" (Q15 da vitrine)

*Decidida pelo consultor, na chamada `question showcase` ao lado do passo 9. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md), a regra permanente "Extremes are labeled by data" e o passo 10.*

**Pergunta.** A regra permanente rotula uma entrada do G8 como "extreme" ou "within real notes" por "the dimension its `n` counts", e depois mapeia cada constante de base a uma dimensão (`S` aos caracteres de uma linha). Em `g8.rs` em `ferrum-state-v0.2.0`, a maioria das entradas `S` constrói a partir de `n` algo que não é uma linha: as seções de uma mudança, os intervalos de um conjunto, uma posição de 5n. Que leitura vale: a base, ou o que a entrada conta?

**Decisão** [alta]. Vale o que a entrada conta. A constante de base só fixa os tamanhos, e a lista de bases na regra era uma abreviação que supunha que cada base nomeava uma só dimensão; é removida. Cada rótulo é posto contra o maior valor do corpus na dimensão própria da entrada: `char.find_cluster_break.back_regional`, cujo `n` conta uma sequência de indicadores regionais, é posto contra `overall.ri_run_max_cp` (0), não contra o maior cluster (8). Uma entrada sem nenhum dos dois rótulos diz em palavras qual de três razões se aplica: sua entrada conta o que o corpus não mede, seu `n` só fixa um número que ela passa (uma posição, ou o comprimento de um documento sem documento construído), ou sua entrada não depende de `n`. A página em 75f56d1 já segue a primeira parte (`g8_dimensions` de `build.py`); o passo 10 muda a sequência regional e as três razões.

**Por quê.**
1. *Para que serve um rótulo.* "Within real notes" diz ao leitor que notas que pessoas escreveram chegam àquele tamanho, e "extreme" que nenhuma chega. As duas afirmações são sobre a entrada. Pôr uma contagem de intervalos contra os caracteres de uma linha faria `range_set.update` em 10.000 ler "within real notes" porque existe uma linha de 11.110 caracteres (`overall.line_chars_max.max`). Nenhuma nota do corpus tem 10.000 intervalos de um conjunto: o corpus não os conta. O rótulo afirmaria uma medição que nunca foi feita.
2. *A regra já dizia isso duas vezes.* Define um extremo por "the dimension its `n` counts", e nomeia "the ranges of a set" como uma dimensão sem nenhum dos dois rótulos. A lista de bases é a única parte que discorda, então a lista era o erro.
3. *Um número não é um tamanho.* Uma entrada como `range.from` ou `change_set.empty` recebe `n` só como uma posição ou um comprimento (5n, 10n), e não constrói estrutura desse tamanho. O corpus mede os bytes de um documento, mas rotular essas entradas contra ele diria ao leitor que a operação rodou num documento tão grande, e não rodou. Assim elas não levam nenhum dos dois rótulos, e a razão em palavras diz por quê, em vez do "not a dimension the corpus measures" da página, que não é bem verdade para elas.
4. *A sequência regional.* Seu rótulo continua "extreme" em todo tamanho sob qualquer das comparações, já que `n` (100 em diante) está acima de 8 e de 0. Mas a página nomeia a comparação ao lado do rótulo, e comparar contra os 8 do cluster declara uma comparação que não se aplica a esta entrada. O corpus mede a sequência por si (`ri_run_max_cp`, 0: nenhuma nota guarda um indicador regional), então o rótulo é posto contra isso.

**Perdido.** *A leitura da base:* 71 entradas `S` levariam rótulos sobre uma dimensão que sua entrada não tem (item 1). *Uma razão em palavras para toda entrada sem nenhum dos rótulos:* mais barata por algumas linhas de `build.py`, mas diz algo falso de entradas cujo `n` é uma posição (item 3). *Fixar à mão o rótulo de cada entrada por nome:* as classes devem ser lidas da entrada, para que o `g8.rs` de uma versão posterior seja rotulado pela mesma regra sem uma lista mantida à mão.

**Confiança.** Alta. O propósito da regra a decide, e sua própria segunda frase também. A classificação das entradas vem da execução abaixo.

**Reabre.** Um corpus posterior que meça uma das dimensões agora sem rótulo (os intervalos de um conjunto, os cursores de uma seleção), que então levaria rótulos; ou uma entrada do G8 cuja entrada construa duas dimensões a partir de `n`.

**Conferido contra (Checked against).** `crates/ferrum-state/benches/g8.rs` na marca de versão (`git show ferrum-state-v0.2.0:crates/ferrum-state/benches/g8.rs`). Li as funções de entrada: `lines`, `doc`, `state`, `state_with`, `tr_read`, `tr_fresh`, `tr_spec`, `filtered`, `categorize`, `mid_iter` e `doc_mid` constroem todas um documento de `n` linhas. `sections`, `rset`, `map_mode` e `filter` constroem `n` seções ou intervalos. `chars` constrói uma linha de `n` caracteres. Depois rodei uma classificação de `fn entries` por base e pelas funções de entrada que cada corpo chama com `n`. Toda entrada `L` que recebe `n` chama um dos construtores de linhas. As cinco entradas `S` que chamam `chars(n)` são as que a pergunta lista. Um conjunto de entradas `S` passa só `5 * n` ou `10 * n` como posição ou comprimento (entre elas `change_spec`, `change_set.empty`, `range.from`, `range_set_builder`). `back_regional` constrói `n` indicadores regionais alternados. `g8_dimensions`, `DIMS` e `g8_rule` de `docs/showcase/page/build.py` em 75f56d1 mostram a leitura da página, com `cluster` posto contra `overall.cluster_max_cp`. `overall` de `docs/showcase/corpus/distribution.json`: `lines.max` 42.354, `line_chars_max.max` 11.110, `cluster_max_cp.max` 8, `ri_run_max_cp.max` 0, como lidos nesta chamada. `python3 .claude/hooks/guard.py paths showcase-writer docs/showcase/page/build.py docs/showcase/site/index.html`: 0 fora.

## 2026-12-17 · As linhas do corpus e o trabalho ao lado da digitação que nunca encontrou uma digitação (Q16 e Q17 da vitrine)

*Decidida pelo consultor, na chamada `question showcase` antes do passo 11, sobre Q16 e Q17 levantadas pela execução do writer do passo 10 a partir de R12 e R3 da revisão ([`docs/showcase/reviews/ferrum-state-0.2.0.md`](../showcase/reviews/ferrum-state-0.2.0-ptbr.md)). Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) passo 8a (as condições em palavras) e passo 10 (a execução que aplica as duas); [`docs/showcase/README.md`](../showcase/README-ptbr.md) "More than speed", trabalho paralelo. Estreita o item 3 de "2026-12-16 · Memory, cold start and parallel work in the showcase".*

**Q16. Pergunta.** A página diz que as notas do corpus têm "lines shorter than a prose writer's"; nada no repositório mede as linhas de um escritor de prosa.

**Decisão** [alta]. A comparação sai da página. A página declara o que o corpus mede de suas linhas (o `overall.line_chars_p50` e o `overall.line_chars_p90` ponderados de `corpus/distribution.json`, ligados) e que notas de prosa, que escrevem um parágrafo como uma linha longa, entram no corpus antes da versão que mostre o `ferrum-view`, onde uma cifra cresce com o comprimento de uma linha. As palavras eram minhas (passo 8a, da entrada de checkpoint "2026-12-17 · The corpus and `method.md` at the showcase's checkpoint", que leu só a única fonte ensaística do corpus, `stefanlesser/nature-of-order`, p50 518, contra o resto): uma afirmação com uma fonte de evidência e nenhuma ligação, o que o item 1 de "Honesty" do README proíbe. O defeito é do plano, corrigido ali.

**Perdido.** *Mantê-la, citando a única fonte ensaística:* um autor não é "a prose writer". *Acrescentar fontes de prosa agora:* uma execução do corpus, uma nova escolha de documentos e uma nova execução de dados por uma condição de que nenhuma cifra da frente do `ferrum-state` depende (a razão da entrada de checkpoint vale).

**Q17. Pergunta.** No ritmo medido (238,66 ms) nenhuma digitação encontrou a busca nas notas grandes (0 de 1.242 e 0 de 1.088 fatias terminaram por uma digitação, nas duas rodadas; busca mais lenta na thread do cm6 2,63 ms em latim, 969 µs em Han, `summary.json`). O README dizia que a medida é "the keystrokes' times during that work". O cenário precisa de outra entrada de runner, ou a página muda?

**Decisão** [média-alta]. Nenhum runner muda, antes da prévia ou para a próxima versão; a página muda, e a frase do README com ela.
1. *Os dados responderam à pergunta que o cenário fazia.* Nos tamanhos que as pessoas editam, a busca dura cerca de um centésimo do intervalo entre as digitações de um digitador médio, e menos de 3 ms contra a média de ~120 ms dos digitadores rápidos que o `method.md` "Parallel work" cita. Nenhum ritmo em que uma pessoa digita faz uma digitação encontrá-la (uma dedução dessas cifras, não uma execução). Escolher um ritmo, um documento ou uma busca mais pesada para que se encontrem construiria o cenário para mostrar um ganho: o que "Extremes are labeled by data" existe para impedir.
2. *O que compartilhar um estado dá nestas notas é o custo da thread de digitação.* Por busca ou mudança, a thread que cuida da digitação gasta: Ferrum 1,58 µs entregando o estado (`handoffs`); cm6 em sua única thread, a própria busca, 317 µs (latim) e 115 µs (Han) (`searches`); o worker do cm6, 306 µs e 73 µs copiando o texto (`copies`); o worker de mudanças do cm6, cerca de 13 µs enviando as mudanças (`sends`), depois de uma cópia da nota e com uma segunda cópia do texto mantida. Esses são os veredictos da seção. Num editor real essa thread também faz layout e desenha, de modo que seu tempo importa mesmo quando nenhuma digitação espera; a página pode pô-lo contra o quadro de [`docs/foundation/ferrum-foundation.md`](../foundation/ferrum-foundation-ptbr.md) §1 como outros cenários põem os seus contra as metas.
3. *Os tempos das digitações ficam, na tabela, como dado, sem razão declarada como efeito do trabalho* onde nenhuma digitação o encontrou: essas razões (3,1×, 3,4× numa thread) são o custo próprio da digitação, já o veredicto "Typing a block of text"; declaradas de novo aqui contariam um ganho duas vezes.
4. *O extremo segue a mesma regra.* Em `g8-100n` a cópia do worker (mediana de 155,6 ms) é um custo real da thread de digitação, e as medianas das digitações ali (9,7 e 14,0 ms nas duas rodadas) o mostram; a página diz o que os dados mostram e dá as razões grosso modo (R9).

**Perdido.** *Um ritmo tirado da dispersão do estudo, ou o de um digitador rápido:* ainda dezenas de milissegundos contra uma busca de menos de 3 ms nas notas do corpus; uma execução de mais de duas horas por nenhuma cifra diferente. *Um trabalho mais pesado (um índice de toda palavra):* um trabalho escolhido porque dura o bastante. *Manter os veredictos das digitações com a nota ao lado:* a linha de veredicto é o que um leitor leva de uma seção, e creditaria ao D6 a velocidade da digitação.

**Confiança.** Alta em Q16. Média-alta em Q17: os custos são medidos; que nenhum ritmo humano encontra a busca é deduzido das cifras do estudo, não rodado. **Reabre.** Um crate posterior cujo trabalho ao lado da digitação dure dezenas de milissegundos numa nota do corpus (o parse do `ferrum-language`): os tempos das digitações durante o trabalho voltam a ser a medida ali.

**Conferido contra (Checked against).** `docs/showcase/data/ferrum-state/0.2.0/summary.json`, lido por um `python3` nesta chamada: `steady.median_ns`, `searches.time.median_ns`/`max_ns`, `handoffs`, `copies`, `sends`, `slices.ended_for_keystroke` de `parallel-*` em `large-latin`, `large-han`, `g8-100n`, e `steady.median_ns` de `typing-*`. `parallel`, `par_table`, `parallel_extreme` de `docs/showcase/page/build.py` e `cond-corpus`, `parallel` de `docs/showcase/page/prose.py`, para as chaves que a execução do passo 10 liga. [`docs/showcase/bench/ferrum-state/method.md`](../showcase/bench/ferrum-state/method-ptbr.md) "Parallel work" (o ritmo, os digitadores rápidos do estudo).

## 2026-12-17 · O que vem depois do stop-loss do passo 10 da vitrine (M102)

*Decidida pelo consultor, na chamada `method` sobre M102. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) passo 10; `tools/ledger.py` `REPORT_LINE` e [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Stop-loss" (a linha de relatório de uma execução cuja saída são achados).*

**Pergunta.** A releitura do passo 10 (execução R10) parou em sua linha de relatório sem nada escrito. Pelo seu relato (`.scratch/showcase/step10-reread-account.md`), cinco achados se mantêm ou se transformaram em outros: R3 sobre a seção do extremo, R4 em parte, R5 sobre memória, R7 sobre o resto depois de `state.imp.028`, e um novo sobre o rótulo de `char.code_point_size`. R1 e R13 não foram lidos nas capturas de tela. O plano fez de uma terceira rodada um stop-loss e não disse nada sobre o que vem depois.

**Decisão** [alta em 1 a 4, média-alta em 5].
1. *Os achados em vigor são corrigidos antes da prévia, na execução do writer S10b.* Essa execução já muda os mesmos arquivos (`docs/showcase/page/`, `site/index.html`), e a parte de R3 é o extremo de Q17. Uma execução lê `build.py` e `prose.py` uma vez; duas execuções pagariam cada uma essa leitura. A estimativa é 110.000: a execução do passo 10 corrigiu catorze achados por 171.829, e esta tem sete itens.
2. *O relato vai para o arquivo de revisão literalmente, escrito pelo orquestrador, antes de o writer ser acionado.* O arquivo de revisão é de onde o passo 11 relata (E196). Uma execução nova do revisor só reescreveria texto que já existe, por cerca de 100.000 tokens. Copiá-lo é determinado por dados. O título diz que é o relato de uma execução parada, como relatado.
3. *R1 e R13 são lidos nas capturas de tela de S10b, pela última execução do revisor.* Essa execução lê as afirmações que o writer mudou, contra a chave ou a linha que o relatório do writer nomeia para cada frase, e as capturas de tela nas duas larguras. Estimativa 80.000.
4. *Essa leitura encerra o ciclo antes da prévia.* O que achar fica no arquivo de revisão. A mensagem do passo 11 o lista ao mantenedor como pendente, e a rodada que o passo 12 abre o corrige. A prévia é privada e o mantenedor a julga, de modo que nada chega ao público com um exagero conhecido. Uma quarta rodada agora custaria cerca de 200.000 por achados que a rodada do passo 12 corrige de qualquer modo.
5. *Em sua linha de relatório, uma execução cuja saída são achados ou veredictos escreve e commita cada um que já confirmou.* É a exceção do consultor a M67, dada a revisores e verifiers.

**Por que a causa é, em parte, a linha de relatório.** A mensagem que o vigia escreve dizia, a todo worker menos o consultor: "start no new item and no new edit. Leave what you wrote as it is". Para R10 isso significou que todo achado que confirmou ficou por escrever: 98.663 tokens de leitura sem saída. Essa parte é rastreada, a partir do texto de `REPORT_LINE`. Por que R10 não escreveu cada achado ao confirmá-lo, antes de sua linha, como seu cartão e sua definição pedem, não é rastreado: não li sua transcrição. As próprias correções transformaram R5 e R7 em novos achados porque o writer deu uma razão (o que fixa uma faixa) ou um resto (o que sobra depois de `state.imp.028`) a partir da regra geral, não do código ou das cifras da decisão. Pedir ao writer que nomeie, para cada frase mudada, a chave ou a linha de código em que ela repousa põe essa fonte diante do writer enquanto escreve, e dá ao revisor uma lista para conferir.

**O rótulo.** Conferi: `git show ferrum-state-v0.2.0:crates/ferrum-state/benches/g8.rs`, linhas 266 a 268, `let c = code_point_at(&chars(n), n / 2).unwrap(); r(move || code_point_size(bb(c)))`. A chamada cronometrada toma um code point. A regra de Q15 lê o que n conta a partir da entrada que a entrada constrói, e a entrada cronometrada aqui não cresce com n. Uma lista de exceções nomeadas, cada uma com a linha de `g8.rs` em que repousa e falhando quando essa linha muda, não é a lista mantida à mão que Q15 rejeitou. A classificação continua sendo de uma ferramenta para toda entrada, e a exceção é conferida contra o código-fonte.

**Perdido.** *Corrigir os achados em vigor numa execução de writer própria:* o código da página seria lido duas vezes para os mesmos arquivos. *Uma execução nova do revisor para escrever os achados de R10:* cerca de 100.000 tokens para reescrever texto que existe. *Deixar R4, R5, R7 e o rótulo para o passo 12:* o mantenedor julgaria uma página com exageros conhecidos antes de ela ser mostrada, o que o item 2 de "Honesty" de [`docs/showcase/README.md`](../showcase/README-ptbr.md) existe para impedir. *Repetir até ficar limpa:* o passo 9 e R10 mostram que uma correção pode transformar um achado em outro, então não há limite.

**Reabre.** Um revisor ou verifier que, depois da mensagem mudada, ainda chegue à sua linha com achados confirmados por escrever. Ou uma terceira leitura que ache mais de dois achados nas afirmações que o writer mudou: então a lista de fontes do writer não cumpriu seu papel.

**Conferido contra (Checked against).** `REPORT_LINE` de `tools/ledger.py`, o texto lido nesta chamada. [`.claude/agents/showcase-reviewer.md`](../../claude/agents/showcase-reviewer-ptbr.md) ("Write each finding to the review file when you confirm it"). [`docs/showcase/cards/showcase-reviewer.md`](../showcase/cards/showcase-reviewer-ptbr.md) seção "Step 10, run R10". As linhas do ledger `9`, `10`, `10r` e o escape de 2026-12-17 (`docs/progress/ledger.jsonl`). `python3 .claude/hooks/guard.py paths showcase-writer docs/showcase/page/build.py docs/showcase/page/prose.py docs/showcase/site/index.html docs/showcase/questions.md`: 0 fora. `python3 .claude/hooks/guard.py paths showcase-reviewer docs/showcase/reviews/ferrum-state-0.2.0.md`: 0 fora.

## 2026-12-17 · Q18 · O que as saídas dos modos de worker mostram sobre digitações que encontraram o trabalho na nota construída

*Decidida pelo consultor, na chamada `question showcase` antes do passo 11, sobre Q18 levantada pela execução do writer S10b do passo 10. Texto que obriga: [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) passo 10 (a leitura dos modos de worker no item de Q17), passo 11 (a mensagem da prévia) e a regra permanente "Work beside typing counts the keystrokes that met it". Estreita o item 4 de "2026-12-17 · The corpus's line lengths and the work beside typing that never met a keystroke".*

**Pergunta.** Em `g8-100n` o plano pedia à página que mostrasse, num modo de worker, "keystrokes that arrived during a copy or a send". As saídas de `parallel-cm6-worker` e `parallel-cm6-changes` não guardam tal contagem. A página agora deduz das medianas das digitações que digitações encontraram a cópia, e não dá nenhuma razão de digitação para o worker mantido em dia.

**Decisão** [alta em 1 e 2, média-alta em 3].
1. *A contagem foi minha redação e o defeito é do plano*, como com Q16. O plano nomeou uma cifra que os runners nunca registraram. O texto do passo 10 agora diz o que as saídas mostram.
2. *A página muda, na rodada do passo 12, não antes da prévia.*
   - *O worker mantido em dia.* A página diz "the outputs do not show whether a keystroke arrived during a send". Isso subestima os dados. `changed` de `parallel.mjs` posta um envio logo depois do novo estado de uma digitação. Em `g8-100n` a latência de uma digitação é de no máximo 1,84 ms (rodada 1) e 1,77 ms (rodada 2), contando a primeira digitação, e um envio dura no máximo 311.755 e 96.686 ns. Todo envio termina portanto a menos de 2,2 ms da digitação que ele segue, e a próxima digitação chega 238,66 ms depois. Assim nenhuma digitação encontrou um envio em nenhuma das rodadas, e a página o diz, com as cifras ligadas `first.max_ns`, `steady.max_ns`, `sends.time.max_ns` e `pace_ns`. Nenhuma razão é dada, como agora, sob a regra de Q17.
   - *O worker que copia.* A dedução da página se mantém, e os dados que contei a confirmam. A página acrescenta a parcela do tempo da execução que a thread de digitação gastou copiando, nas duas rodadas: `copies.count` × `copies.time.mean_ns` / `wall_ns`, 0,536 e 0,537. É ligada, e é um custo da thread como o item 2 de Q17 pede. Não é declarada como parcela de digitações. "The outputs do not count how many" fica até que os runners da próxima versão registrem a contagem.
   - *Por que não antes da prévia.* O único defeito é uma subestimação, e não é a favor do Ferrum. Uma execução de writer agora editaria a página enquanto o revisor R10c a lê em c1e2279, e o item 4 de M102 encerra as rodadas antes da prévia. A mensagem do passo 11 lista as duas frases como pendentes.
3. *Os runners mudam para a próxima versão.* Cada runner de trabalho paralelo conta as digitações que chegaram durante o trabalho de sua thread de digitação, e quanto esperaram, por uma definição para todo modo. Isso transforma a dedução da página numa contagem medida. Custa poucas linhas por runner, e não custa tempo extra de execução de dados, porque a próxima versão roda o cenário de novo. Não é feito para esta versão: uma nova execução de dados (cerca de uma hora para as entradas paralelas, as duas rodadas) só substituiria uma dedução que as amostras já confirmam.

**A execução por trás dos itens 2 e 3.** Rodei `python3` nesta chamada sobre as amostras e saídas commitadas de `g8-100n.txt`.
- *Worker que copia.* 652 de 1.242 digitações esperaram mais de 1 ms na rodada 1, e 682 na rodada 2 (616 e 635 acima de 10 ms). A expressão da parcela de tempo dá 0,536 e 0,537.
- *Worker mantido em dia.* Uma digitação por rodada esperou mais de 1 ms: a primeira digitação da primeira digitação, 1,84 e 1,77 ms. A maior latência mais o maior envio é 2.155.292 e 1.869.602 ns, contra um ritmo de 238.660.000.

As amostras contam esperas, não chegadas durante uma cópia, e a execução do coletor que o lixo de uma cópia traz é parte do custo da cópia. Essa diferença é o motivo de a contagem pertencer ao runner e não a um limiar sobre as amostras.

**Perdido.**
- *Uma execução de writer antes da prévia:* colide com a leitura do revisor por uma subestimação que não leva ninguém a crer num ganho.
- *Uma contagem por limiar sobre as amostras `.txt`, ligada na página:* `check` liga só chaves JSON, e um limiar é uma escolha que a contagem do próprio runner evita.
- *Uma nova execução de dados agora:* cerca de uma hora de execuções, e uma nova revisão, por uma cifra que as amostras já confirmam.

**Confiança.** Alta de que nenhuma digitação encontrou um envio. É um limite a partir do código do runner e das saídas. Alta de que cerca de metade das digitações do worker que copia esperaram, a partir das amostras. Média-alta em adiar a contagem para a próxima versão. **Reabre.** A fumaça da próxima versão mostra uma contagem no worker que copia que discorda das esperas de suas amostras além de poucas digitações. Ou o julgamento do mantenedor no passo 12 pede a contagem nesta versão.

**Conferido contra (Checked against).** `docs/showcase/bench/ferrum-state/cm6/parallel.mjs` linhas 60–200 (`handoff`, `send`, `between`, `changed`, o laço de digitações), lidas nesta chamada. `docs/showcase/data/ferrum-state/0.2.0/parallel-cm6-{worker,changes}/{1,2}/out/*/g8-100n.{json,txt}`, lidos pelo `python3` acima. `parallel_extreme` de `docs/showcase/page/build.py` (as frases em c1e2279). `expr` de `tools/showcase.py` (aritmética de chaves, para a parcela). `python3 .claude/hooks/guard.py paths showcase-writer docs/showcase/bench/ferrum-state/cm6/parallel.mjs docs/showcase/bench/ferrum-state/rust/src/bin/parallel.rs docs/showcase/page/build.py`: 0 fora.

## 2026-12-18 · M103 · O esforço de uma linha do ledger é lido da transcrição
Decidido pelo consultor, em conversa com o mantenedor.

**Pergunta.** A linha de T0 do `ferrum-view` dizia `effort: high` para uma execução do orquestrador em medium ([`docs/decisions/ferrum-view.md`](ferrum-view-ptbr.md) "T0 reopened"). O mantenedor apontou este registro errado como o único problema real daquela janela. O esforço medium era dele, pedido para a vitrine.

**Decisão.** `tools/ledger.py add step` recusa uma linha `role=orchestrator` cujo `effort` difere do esforço da última requisição da transcrição desta sessão (`$CLAUDE_CODE_SESSION_ID`). `ledger.py usage` imprime o `effort` de um worker a partir da transcrição dele, como um valor ou como a lista de valores quando mudou. O passo 2 de [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md) diz de onde vem cada valor. Quando nenhuma transcrição é encontrada (outra máquina), a linha é aceita como digitada.

**Por quê.** O esforço era o único campo de uma linha de passo que não vinha dos dados de ninguém: `tokens` e `consumed` já vêm de `usage`. Um valor que é lido não pode ser digitado errado, e a tabela "Runs by role, model and effort" do ledger é o que uma revisão usa para pesar esforço contra defeitos.

**Alternativas.** Um hook que avisa quando o esforço da sessão muda no meio de uma etapa. Perde: a mudança foi escolha do mantenedor, e um aviso trataria uma escolha como erro. Um lembrete só na skill. Perde: a causa foi um valor digitado, e uma regra é mantida por uma checagem (M46).

**Confiança.** Alta. O campo é escrito pelo Claude Code em todo registro de requisição das transcrições lidas (sessão principal e subagentes); não é documentado, de modo que uma mudança de formato faria `session_effort` devolver None e a linha voltaria a valer como digitada.

**Reabre.** Uma transcrição sem o campo, ou uma linha cujo esforço o relatório mostre errado de novo.

**Texto que obriga.** `tools/ledger.py` `efforts`, `session_effort`, `usage`, `add`; passo 2 de [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md).

**Conferido contra (Checked against).** `python3 tools/ledger.py usage` na transcrição da chamada de plano (agent-a472b4efa6d9acbef) imprimiu `"effort": "high"`; na transcrição do orquestrador 94c22d5e imprimiu `["high", "medium"]`. `add step … role=orchestrator effort=high` nesta sessão, cujas requisições estão em medium, saiu com 1 e "this session's requests are at medium", e o ledger ficou idêntico byte a byte (cmp contra uma cópia).

## 2026-12-18 · Proporção; a vitrine pausada
Decidido pelo consultor, em conversa com o mantenedor; a pausa e o momento do teto são do mantenedor.

**Pergunta.** O mantenedor viu o método transformar uma página simples em cem passos, e perguntou se algum trabalho simples passaria a custar a engenharia de um crate inteiro.

**Decisão.**
1. [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Proportion": o processo de um passo é dimensionado pelo que custaria um erro que ele deixasse passar sem ser visto. A prova de paridade mantém todas as checagens. O trabalho fora dela (a vitrine, páginas, documentos para pessoas) roda como um cartão, uma execução por parte, as checagens de ferramenta já existentes, uma revisão e o mantenedor, sob um teto para o conjunto; o consultor é chamado só para o que o bloqueia.
2. A vitrine é pausada pelo mantenedor no passo 12 da sua primeira versão. O arquivo de progresso dela tem uma linha. Na reabertura o consultor planeja a próxima versão do zero sob essa regra, com um teto perto de 1.000.000 de tokens, que o mantenedor aceitou para aquele momento.

**Por quê.** A vitrine custou 5.125.477 tokens em 35 execuções: 14 chamadas ao consultor (2.164.300, 42%), 18 perguntas, dois stop-losses (M100, M102) e partes refeitas (2b, 3-c, 3-d, 10b). Para comparar, a especificação inteira do `ferrum-state` custou cerca de 7,4 milhões sem o laço de amostras que ela não roda mais (`python3 tools/ledger.py report showcase`, `report ferrum-state`). A causa é minha. Dei a uma página, cujos erros um leitor vê e uma edição desfaz, o processo construído para a paridade, onde uma decisão errada passa pela conformidade sem ser vista. O "sem exagero nem mentiras" do mantenedor pediu uma garantia barata, que `tools/showcase.py check` dá: todo dígito vem de uma execução. Não pediu três variantes de cm6 de trabalho paralelo, um método de memória discutido em três perguntas, nem uma chamada minha entre quase todos os passos. O método não tinha nenhuma regra que escalasse o seu custo fixo por passo (cartão, linha do ledger, expectativa, chamada ao consultor) conforme o que está em jogo, e por isso qualquer trabalho fora da paridade o teria herdado.

**Alternativas.** Só um teto de tokens: limita o custo, mas mantém a forma que o gasta, e o próximo trabalho fora da paridade encontraria o mesmo processo. Largar também a revisão: uma página pública com uma afirmação que ninguém além de quem a escreveu leu é o erro que o mantenedor pediu para evitar.

**Confiança.** Alta quanto à causa, pelo ledger. Média quanto ao teto: a próxima versão acrescenta os cenários do `ferrum-view`, e o tamanho deles ainda não foi medido.

**Reabre.** O plano da próxima versão não consegue mostrar o `ferrum-view` com honestidade dentro do teto. Ou o trabalho sob a regra deixa passar um erro que um leitor da página não vê.

**Texto que obriga.** [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Proportion"; o início de [`docs/showcase/plan.md`](../showcase/plan-ptbr.md); `docs/progress/showcase.md`.

**Conferido contra (Checked against).** `python3 tools/ledger.py report showcase` (por passo e por papel, lido nesta chamada); [`docs/showcase/plan.md`](../showcase/plan-ptbr.md) "First version", passos 1 a 12, lido nesta chamada.

## 2026-12-19 · A revisão do método nas disposições de S1 (S1 dispositions)
Decidido pelo consultor, na primeira chamada de disposições de S1 do `ferrum-view`. Esta é a revisão devida no primeiro limite de passo depois de 1.000.000 de tokens de workers desde a última (M62, E134).

**Pergunta.** Para onde foram os tokens do intervalo, que passo fez os defeitos que passos posteriores acharam, e o que deve mudar?

**O que foi lido.** `python3 tools/ledger.py report ferrum-view`: as linhas de passo de T1 review, T1b, das sete execuções de fatos de S1, do merge de S1 e de T2, com suas notas, e os escapes e as expectativas abertas. O cartão de fatos de S1 em 4f2edd5^ e em 4f2edd5. O parágrafo de cifras de `docs/parity/ferrum-view/plan.md` "S1 facts: the groups". [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets" e "Where". `.claude/hooks/guard.py`. `mirrors/claude-code-docs/en/hooks.md` "SubagentStart".

**Achados, classificados.**
1. *As cifras de S1 deixaram de fora o que uma execução escreve por linha: um defeito, meu (T1 review).*
   - As sete execuções de fatos de S1 custaram 1.537.000 tokens contra cifras de 1.060.000. Contra as cifras do plano, as razões são F7 0,89, F6 1,13, F5 1,17, F2 1,40, F4 1,40, F3 1,47, mediana de 1,28. F1 ficou em 3,03 em duas execuções. (O prompt da chamada deu F7 como 1,19. A cifra do plano é 175.000 e a execução levou 154.893, então 0,89 é a razão que usei.)
   - O estouro acompanha as linhas que uma execução escreveu, não o que ela leu. Um ajuste por mínimos quadrados das seis execuções inteiras dá cerca de 900 tokens por linha escrita e 3 por linha de unidade acima da cifra, e com esses termos toda execução cai entre 0,90 e 1,17.
   - [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets" já precifica uma execução que escreve uma linha por unidade com uma cifra por linha. Apliquei isso às unidades de F6 e F7 e não às linhas dos outros grupos. F1, com 92 linhas precificadas em 130.000, precisou de cerca de 213.000 e chegou à sua linha de relatório em 195.000.
   - Escape do ledger de 2026-12-19, classe `decision`, correção `cause`.
2. *Um arquivo de trabalho de uma execução perdido por um nome compartilhado: um defeito, na raiz do ambiente.*
   - O relato de F1 diz que a saída guardada do seu printer foi sobrescrita num lugar de rascunho compartilhado.
   - Quatro `spec-auditor`s rodaram ao mesmo tempo numa só árvore. O texto de ambiente de todo subagent nomeia o único scratchpad da sessão, e o cartão não nomeava nenhum caminho por execução.
   - O passo 2b da vitrine perdeu um rascunho pela mesma raiz em 2026-12-17. A correção dele chegou só àquele cartão, então a causa ficou no lugar e voltou.
   - Escape do ledger de 2026-12-19, classe `card`, correção `cause`.
3. *Referências que o checador não vê, acrescentadas à mão* (as cerca de 22 implementações de `PluginValue` de F2, as leituras de F5 por variáveis sem tipo): não é defeito. O cartão de S1 atribuiu exatamente isto aos leitores, e o cabeçalho de `used_by.cjs` o lista. O escape de T1b para referências estruturais está rastreado e corrigido na sua causa no ledger, e a sua expectativa E227 é conferida em S6 (a).
4. *Sem reajuste dentro da etapa* (M62): mantido. As execuções de S1 terminaram; só mudam cifras ainda não escritas.

**Decisão.**
1. Cada execução de subagent recebe um diretório de trabalho em que nenhuma outra execução escreve. `.claude/hooks/scratch_dir.py`, um hook `SubagentStart` em `.claude/settings.json`, cria `.scratch/<agent type>/<agent id>/` e o nomeia à execução no seu contexto antes do seu prompt. Faz isso só para um agente definido em `.claude/agents/` cujas regras de escrita permitem esse caminho, lidas pelas próprias funções de `guard.py`. [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Where" o declara. É um hook, não uma linha de cartão, porque um cartão é escrito por passo e a primeira correção num cartão não chegou ao seguinte (M46).
2. As cifras de S2 que a última chamada de disposições escrever levam um termo por linha que a execução escreve, ao lado do termo de leitura (`docs/parity/ferrum-view/plan.md`, linha S1 dispositions).
3. O escopo de T3 lê disposições de unidade. Isto veio das disposições e está registrado em [`docs/decisions/ferrum-view.md`](ferrum-view-ptbr.md) "S1 dispositions (1)"; a sua expectativa, E231, é listada aqui porque muda uma checagem.

**Alternativas.**
- Uma frase em toda definição de worker: também obriga na criação, mas são sete textos a manter iguais, e nenhum deles pode nomear um caminho por execução, já que uma definição não conhece o id da sua execução.
- Uma guarda que recusa escritas fora do diretório da execução: quebraria os cartões que nomeiam caminhos de `.scratch/` para uma continuação ler, e não vê um redirecionamento de shell, que é como a saída de um printer é guardada.
- Reajustar agora o fator do spec-auditor: proibido dentro de uma etapa (M62), e errado no tipo, já que o termo que falta é por linha escrita, não um fator de leitura maior.

**Confiança.** Alta quanto ao mecanismo do hook: testado ao vivo, com um `cm6-researcher` criado a partir desta chamada. Ele recebeu `.scratch/cm6-researcher/<seu id>/` antes do seu prompt e escreveu ali. Nos agentes de código e nos leitores, que é onde ocorreram as perdas de arquivos de rascunho, o resultado é medido por E229. Média-alta quanto ao termo por linha: seis execuções, um papel, um tipo de saída. A revisão do piloto de S2 o mede (E230).

**Reabre.** Uma execução que perca um arquivo de trabalho depois do hook. Execuções de S2 (a) cuja razão não acompanhe as linhas que escrevem.

**Expectativas.** E229 (o hook), E230 (o termo por linha), E231 (disposições de unidade no escopo de T3). E134: esta revisão de intervalo registrou mudanças com suas medições.

**Texto que obriga.** `.claude/hooks/scratch_dir.py`; `.claude/settings.json` `hooks.SubagentStart`; [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Where" e a lista de fatos verificados do §8; `docs/parity/ferrum-view/plan.md`, linha S1 dispositions.

**Conferido contra (Checked against).** `python3 tools/ledger.py report ferrum-view` e as notas das linhas de passo em `docs/progress/ledger.jsonl` (as cifras são o `estimate` de cada execução na sua nota, e a tabela do plano nas linhas 70-76). O ajuste foi calculado nesta chamada a partir dessas seis tuplas (cifra, tokens, linhas, linhas de unidade). `printf '{"agent_id":"trial1","agent_type":"<t>"}' | python3 .claude/hooks/scratch_dir.py` para `spec-auditor`, `cm6-researcher`, `implementer` e `translator`: contexto emitido e diretório criado. Para `coherence-reviewer`, cujas regras recusam `.scratch/`, para `Explore` (sem definição) e para um tipo com `/`, nada foi emitido. O relato da criação ao vivo cita o texto injetado.

## 2026-12-19 · A revisão do método na revisão do piloto de S2; M105; chunks de navegador em specification.md §5 item 3
Decidido pelo consultor, na revisão do piloto de S2 do `ferrum-view`, que guarda a revisão devida depois de 1.000.000 de tokens de workers (as execuções do piloto: 2.150.605 desde a revisão nas disposições de S1).

**Para onde foram os tokens.** As sete execuções do piloto: (a) 1.093.033, (b) 1.056.572. Os excessos estão rastreados em "A revisão do piloto de S2 (4) (The S2 pilot review (4))" de [`docs/decisions/ferrum-view.md`](ferrum-view-ptbr.md): decoration (a) construiu um runner de página que nenhum cartão lhe deu (W88) e foi continuada; as execuções (b) carregaram mais que o termo por comportamento. Quatro das sete execuções chegaram à compactação automática perto de 256.000 a 266.000 tokens de contexto e terminaram com as verificações passando.

**Qual passo fez os defeitos.** Desde a última revisão: cinco escapes de ferramenta (T2 e T4: a incorporação de cobertura, os pontos de throw na página, a comparação de build, `--chunk` lendo outros chunks, `--chunk` por id), um escape de especificação (Q36, heights (a) parte 2), um escape de decisão (`view.cm6.187.d1`, minado nas disposições de S1). Os escapes de ferramenta têm uma causa comum, que M105 nomeia: tentativas comparadas com referências que compartilhavam as entradas da ferramenta ou não tinham a forma que falha.

**Decisão.**
1. *M105.* [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Tools before agents": a tentativa de uma ferramenta a compara com uma referência que não compartilha nenhuma de suas entradas ou caminhos de código, sobre dados que tenham toda forma que seus consumidores dão, e todo leitor de um arquivo cujo layout muda é achado por busca. A tentativa de T5 (`docs/parity/ferrum-view/plan.md`) é escrita assim: cinco fixtures rodadas sozinhas contra a incorporação paralela.
2. *[`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §5 item 3.* Um comportamento que precisa de um DOM é registrado pelo runner de navegador como qualquer outro; `golden_note` só para o que nenhuma execução de página consegue produzir. A cláusula da gramática fica até um crate com gramática planejar seu runner. O esquema do §2 nomeia o campo `corrected` (Q36 do `ferrum-view`).
3. *Nenhuma outra mudança.* A compactação perto de 265.000 é registrada como fato para os orçamentos; não move a linha de corte.

**Por quê.** M105: um defeito feito de propósito mostra que uma ferramenta rejeita saída ruim, não que suas entradas estão certas (W89); quatro dos cinco escapes teriam reprovado uma tentativa com referência independente ou com a forma que faltava. §5 item 3: o texto contradizia o que o plano do `ferrum-view` já faz para a maior parte do crate, e o plano de um crate posterior leria o brief primeiro.

**Alternativas.** *Uma ferramenta que confira as tentativas*: o que torna uma referência independente é um juízo sobre os caminhos de código da ferramenta, não dados. *Manter o §5 item 3 e confiar no plano*: o brief diria o oposto do que roda.

**Confiança.** Alta no §5 item 3; média-alta em M105, cujo efeito E240 mede.

**Reabre.** Um escape de ferramenta depois disto cuja tentativa cumpria as três condições.

**Texto que obriga.** [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Tools before agents"; [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §2 (`raw/behaviors.jsonl`) e §5 item 3; [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) (M105 removida). Linhas de melhoria `view.imp.017`, `.018` em `docs/parity/ferrum-view/raw/improvements.jsonl` (dos achados do piloto; o alvo de rolagem obsoleto de `viewstate.ts:255`, `:258` é reproduzido sem linha: só aparece entre uma atualização e a medição que a segue, uma dedução do código, não medida).

**Conferido contra (Checked against).** `python3 tools/ledger.py report ferrum-view` (os escapes de 2026-12-19 e suas causas); W88, W89 em [`docs/workflow/learnings.md`](../workflow/learnings-ptbr.md); `tools/cm6/browser.ts` e `tools/spec_check.py` como lidos para a tentativa de T5.

## 2026-12-20 · M107 · Nenhuma execução para por seu tamanho; a linha de um worker confere se ele progride
Decidido pelo consultor, na revisão de intervalo de S2 do `ferrum-view` (tipo `method`), a partir da objeção do mantenedor de 2026-12-19 (as palavras dele em W90 de [`docs/workflow/learnings.md`](../workflow/learnings-ptbr.md)). Isto reabre parte de M62.

**Pergunta.** A linha de relatório (1,5 vez a estimativa de uma execução) mandava toda execução, de worker ou de chamada ao consultor, não começar nada novo e relatar. Ninguém julgava ali se a execução devia terminar, e o trabalho que ela não tinha alcançado ia para uma execução nova. O mantenedor: um consultor não pode saber de antemão o que uma decisão precisa ler e tentar, e é ele quem decide o que fazer com um stop-loss; o stop-loss é para um laço que não converge, "não é sobre deixar trabalho inacabado"; e ele achava que o orquestrador já julgava quando encerrar uma execução.

**Qual premissa mudou.** M62 manteve uma linha em 1,5 para obter barato o balanço da própria execução, e um teto em 2 porque nada mais limitaria "uma execução cujo relatório nunca chega". Ele mesmo dizia que uma execução além de 1,5 vez sua estimativa "diz que o preço estava errado. Não diz que o trabalho está falhando". O que lhe faltava era o registro do que a linha então fazia. De 2026-12-12 a 2026-12-20, dezesseis execuções pararam nela com trabalho restante: quatro chamadas ao consultor, dois implementers, sete execuções da vitrine e três `spec-auditor`s (`docs/progress/ledger.jsonl`, a `note` de cada uma). Pela nota, nenhuma estava em laço. Cada uma tinha um preço errado: uma base que ninguém contou, sondas em três plataformas, um runner que nenhum cartão deu. As nove execuções que continuaram uma delas custaram 1.375.546 tokens, e cada uma começou lendo de novo o que a execução parada tinha lido. A continuação de `extension (a)`, por exemplo, releu 116 comportamentos. No mesmo período o teto disparou duas vezes, em uma execução que tinha lido tudo e não escrito nada (I6) e em um verifier com preço (C2). Nenhuma era laço. Então a linha comprou um balanço e pagou uma segunda base inteira por ele, e o caso para o qual foi mantida, o laço, nunca passou por ela. Os laços de que W33 tratava são pegos pela terceira falha e pela terceira rodada, que não dependem de tamanho.

**Decisão.**
1. *Uma chamada ao consultor não tem linha e não é vigiada.* O que ela precisa ler não se sabe antes de ler. Ela commita cada decisão antes de tomar a seguinte ("Registre ao decidir (Record as you decide)", M67), então uma parada não perde nada e só move as decisões restantes para uma chamada nova que carrega o mesmo contexto de novo. O tamanho dela é a sua linha do ledger, lida nas revisões do método.
2. *Um worker tem uma linha, em 2 vezes sua estimativa, e a linha é uma conferência, não uma parada.* O vigia (`ledger.py watch --estimate <e> --stop <2 e>`) acorda o orquestrador. O orquestrador lê as requisições da execução desde a criação ou desde a última linha (`ledger.py usage --timeline`), e nada das fontes dela. *Progredindo* significa que escreveu saída para um item do cartão que não tinha escrito antes. Então o vigia é iniciado de novo uma estimativa adiante, e a execução segue. *Em laço* significa que não escreveu nenhuma saída assim e rodou de novo a mesma verificação ou sonda sobre a mesma entrada com o mesmo resultado. Então ela é parada, o stop-loss vem a mim, e eu leio o que ela deixou.
3. *Removidos:* a linha de relatório, sua mensagem (`tools/ledger.py` `REPORT_LINE`), seu hook `.claude/hooks/stop_line.py` e a entrada do hook em [`.claude/settings.json`](../../claude/settings-ptbr.md). `watch` recusa `--report` e diz por quê, para que um orquestrador com o texto antigo da skill aprenda na próxima criação (M46). O arquivo do hook fica inerte, como um arquivo que não imprime nada, até que nenhuma sessão iniciada antes desta decisão rode. Uma sessão em andamento mantém os hooks que carregou, e sem o arquivo cada uma de suas chamadas de ferramenta falhava (o próximo comando desta própria chamada falhou assim). Ele é removido na revisão do fim de etapa (E241).
4. *Mantidos:* a terceira falha e a terceira rodada (W33); `**Continues:**` e suas verificações (M81, M82), para uma execução parada como em laço ou cortada pelo limite de uso quando `SendMessage` não consegue retomá-la; a incorporação de M95 de uma continuação que commita tudo; commitar o que vale antes de qualquer execução nova.

**Por que o orquestrador julga, onde M62 recusou.** M62 perdeu "deixar o orquestrador julgar se uma execução está perto do fim". Esse juízo era sobre o futuro, e o balanço do worker o substituiu. O juízo aqui é sobre o trecho passado de uma execução: ela escreveu algo novo? A linha do tempo mostra isso como dado, por requisição, o que cada chamada tocou e o contexto que enviou. O orquestrador lê dados assim a cada incorporação. Um caso duvidoso custa mais uma estimativa de tokens antes da próxima linha. Um laço não se esconde ao longo de duas linhas, já que não escreve nada novo em nenhuma.

**Alternativas.**
- *Manter a linha para workers e descartá-la para o consultor.* Os dados que a condenam para o consultor a condenam também para workers: toda parada de worker era um preço, e sua continuação relia a base.
- *Descartar toda linha.* Então nada acorda ninguém para uma execução que gira dentro de si, como um implementer que falha, edita e falha de novo. Os outros gatilhos contam execuções, não requisições dentro de uma. A linha de 2x é esse limite, e agora custa uma leitura de uma linha do tempo, não uma execução.
- *Uma ferramenta que decide progredindo ou em laço.* Os spec-auditors escrevem por scripts e heredocs, então os caminhos que uma chamada toca não mostram qual item do cartão ela avançou. Uma regra sobre a linha do tempo os leria errado. O orquestrador lê o trecho. Se suas leituras se mostrarem mecânicas, a próxima revisão as torna uma ferramenta.
- *Subir a linha para 3 e manter a parada.* Isso move o preço sem mudar para que serve uma parada.

**O que custa.** Execuções com preço errado agora terminam no tamanho real. Isso não move nenhum número dentro da etapa (o reajuste de M62 fica para o fim da etapa), e uma execução que compacta segue além da sua compactação. W92 registra o que a compactação fez a uma execução. Workers que rodaram antes desta mudança e receberam ordem de parar não são reabertos.

**Confiança.** Alta na parte do consultor, que se apoia no registro-ao-decidir de M67, já em vigor. Média-alta na parte do worker. Cada parada do período foi um preço, mas dezesseis é pouco, e a leitura progredindo/em laço não foi tentada em uma execução em laço porque nenhuma ocorreu. E241 mede.

**Reabre.** Uma execução deixada seguir em sua linha cujo trecho seguinte não escreve nada novo. Uma execução em laço que nenhuma linha pegou antes da terceira rodada. Uma chamada ao consultor que termina com decisões não registradas.

**Texto que obriga.** [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets" (a linha do vigia) e "Stop-loss"; `tools/ledger.py` `watch` e seu texto de uso; [`.claude/settings.json`](../../claude/settings-ptbr.md) (`PostToolUse` removido); `.claude/hooks/stop_line.py` (inerte); [`tools/README.md`](../../tools/README-ptbr.md), a linha de `tools/ledger.py`; [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md) item 7 e [`notes.md`](../../claude/skills/ferrum-run/notes-ptbr.md); [`.claude/agents/consultant.md`](../../claude/agents/consultant-ptbr.md) "Record as you decide"; [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) (M107 removida). Ledger: E241; E218 revisada.

**Conferido contra (Checked against).** As linhas de passo de `docs/progress/ledger.jsonl` datadas a partir de 2026-12-09, cada `note` que nomeia uma linha de relatório, lidas nesta chamada (as dezesseis paradas e suas causas), e as nove linhas com `continues=` e seus tokens somados (1.375.546). `tools/ledger.py` `watch` antes e depois da edição. Depois dela, na transcrição de `extension (a)` (agent-ab5953132e156b1d7): `--report` sai com 1 e sua mensagem; `--stop 200000` imprime a linha e sai com 0; `--stop 600000` ainda está vigiando depois de 5 s. `.claude/settings.json` interpretado depois da edição. `mirrors/claude-code-docs/en/hooks.md` "PreCompact" e "PostCompact" (para W92). A própria chamada `PostToolUse` da sessão atual, que falhou no arquivo removido antes de o arquivo inerte ser escrito.

## 2026-12-20 · M108 · Uma execução (b) escreve suas perguntas no arquivo de perguntas do seu chunk e corrige um texto que suas fixtures mostram incompleto
Decidido pelo consultor, na revisão de intervalo de S2 do `ferrum-view` (tipo `method`).

**Pergunta.** A seção (b) do cartão de S2 não nomeia nenhum arquivo de perguntas, então três das quatro execuções (b) escreveram suas perguntas nos relatórios e o orquestrador as copiou campo a campo (W91). Uma delas, view-q6, era uma linha cujo texto as fixtures mostraram incompleto, um caso que Q36 não cobria.

**Decisão.**
1. Uma execução (b) acrescenta as perguntas que acha a `raw/<chunk>-questions.jsonl`, no formato que a execução (a) usa, com ids depois dos da execução (a).
2. Uma execução (b) corrige o `text` de uma linha quando as fixtures o desmentem, como Q36 já diz, e também quando mostram que ele deixa de fora um caso da classe de entrada que a linha enuncia. A correção é a mesma entrada `corrected` (`was`, `fixtures`, `why`). O matcher de S4 já lê toda linha corrigida.
3. Um `golden_note` que se sustenta só porque a página não tem uma op não é final. Quando a op é escrita, a execução (b) do primeiro chunk para cujo cartão ela é escrita também dá a esses comportamentos suas fixtures, em um gerador do seu próprio chunk. O caso agora é o dos braços de roda e toque de `view.EditorView.measure.B18`, que a parte 1 de `input` vai alcançar.

**Por quê.** (1) O worker que rodou o cm6 tem os fatos da sua pergunta, e uma cópia é uma segunda escrita em que a redação deriva, o tipo de atrito que evolution §3 chama de "um leitor recuperando o que um escritor sabia". (2) Um texto incompleto é uma afirmação falsa sobre o que o cm6 faz para as entradas que nomeia. Deixado como pergunta, espera uma chamada enquanto a linha continua errada, e nada mecânico o mostra. A execução (b) tem as fixtures que mostram o caso que falta, então a correção é o mesmo ato que Q36 lhe deu, com o mesmo rastro para S4. Uma melhoria candidata ou um assunto de design (view-q5) continua sendo uma pergunta, já que não é texto do comportamento do cm6. (3) Um comportamento sem fixtures não tem replay nem casos novos em G5. Se o braço continuar com `golden_note` porque uma ferramenta não tinha uma op, ele passa em silêncio por toda verificação posterior.

**Alternativas.** *O orquestrador continua copiando*: custa uma escrita por pergunta e perde as palavras do próprio worker. *Textos incompletos continuam perguntas*: cada um custa uma chamada ao consultor por algo que as fixtures já resolvem, e a linha continua errada nesse meio-tempo. *Uma execução separada de `view` depois da op*: paga uma base de cerca de 100.000 para ler de novo o `interp.ts` de `view`, onde a execução da parte 1 de `input` já lê a op.

**Confiança.** Alta.

**Reabre.** Uma execução (b) que corrija um texto para uma afirmação que suas fixtures não mostram (o matcher de S4 lê cada uma). Um `golden_note` que nomeia uma op faltante ainda de pé em S3.

**Texto que obriga.** `docs/parity/ferrum-view/plan.md` "S2: the chunks", o parágrafo sobre o que cada execução escreve; o orquestrador o leva ao cabeçalho "S2 (b)" do cartão (caminhos de escrita, a regra de correção) e à seção (b) da parte 1 de `input`. [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) (M108 removida). Ledger: E242.

**Conferido contra (Checked against).** `python3 .claude/hooks/guard.py paths spec-auditor docs/parity/ferrum-view/raw/motion-questions.jsonl docs/parity/ferrum-view/raw/motion-behaviors.jsonl` e `… docs/parity/ferrum-view/oracle/cm6/view/gen-wheel.ts docs/parity/ferrum-view/fixtures/view.jsonl docs/parity/ferrum-view/raw/view-behaviors.jsonl docs/parity/ferrum-view/raw/view-positions.jsonl`: 0 fora em cada um. `tools/spec_check.py` lê os geradores de `order.json` por chunk em ordem (`:312`, `:388`), então um segundo gerador de `view` roda depois de `gen.ts`. Nenhuma ferramenta lê `raw/<chunk>-questions.jsonl` (`grep` de `tools/`). `docs/parity/ferrum-view/raw/layer-questions.jsonl` lido pelo formato. A lista de escrita "S2 (b)" do cartão como está (`docs/parity/ferrum-view/cards/spec-auditor.md:124-128`).

## 2026-12-20 · A revisão de intervalo do método é impressa pelo ledger quando é devida
Decidido pelo consultor, na revisão de intervalo de S2 do `ferrum-view` (tipo `method`).

**Pergunta.** A revisão de intervalo de M62 era devida no limite entre passos depois da incorporação de `S2, extension (a)`. Foi chamada em 3.180.426 tokens de execuções de workers desde a revisão do piloto de S2, quatro execuções (a) e (b) depois. Nesse meio-tempo M107 e M108 esperaram, e as perguntas de três execuções (b) foram copiadas à mão. Escape de 2026-12-20, classe `orchestrator`.

**Decisão.** O gatilho é uma soma sobre o ledger, então uma ferramenta o calcula. `tools/ledger.py add step` imprime `METHOD REVIEW DUE` depois de qualquer linha de passo quando os tokens de execuções de workers (todo papel menos consultor e orquestrador) desde a última linha de passo marcada `review=method` chegam a 1.000.000. `report --brief` imprime a mesma linha. `review=method` só é aceito em uma linha de consultor, e o orquestrador o dá a cada chamada ao consultor que tenha feito uma revisão do método (o plano de uma etapa, uma revisão de piloto, a revisão de intervalo, a parte (a) do fim de uma etapa). As duas últimas linhas assim no ledger, "end-of-stage review (a)" do `ferrum-state` e "S2 pilot review" do `ferrum-view`, receberam o campo para que a contagem comece nelas. Essas são as únicas edições de linhas anteriores, e elas acrescentam um campo e não mudam nenhum valor.

**Por quê.** O orquestrador guardava a regra como texto de skill e tinha de acrescentar linhas à mão a cada limite. É o caso que M46 nomeia: uma regra que precisa obrigar uma sessão em andamento é uma verificação onde a sessão escreve. `add step` é a escrita que termina todo passo.

**Alternativas.** *Um hook nos commits da sessão*: commits não marcam limites de passo um a um, e a linha do ledger marca. *Contar a partir de linhas de consultor cujo passo nomeia uma revisão*: nomes de passo são texto livre, e um casamento errado zeraria a contagem em silêncio.

**Confiança.** Alta.

**Reabre.** Uma revisão chamada depois do primeiro limite em que a linha foi impressa (E243).

**Texto que obriga.** `tools/ledger.py` (`review_due`, o campo `[review]` no docstring, a verificação em `add`); [`docs/workflow/README.md`](../workflow/README-ptbr.md) §7 item 2; [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md) item 8; [`tools/README.md`](../../tools/README-ptbr.md), a linha de `tools/ledger.py`. Ledger: E243.

**Conferido contra (Checked against).** `python3 tools/ledger.py report --brief` depois da edição imprime `METHOD REVIEW DUE: 3,180,426 tokens … (ferrum-view 'S2 pilot review', 2026-12-19)`, a própria soma do orquestrador. Em uma cópia do ledger (`ledger.PATH` apontado para ela): uma linha de worker imprime a linha; uma linha de consultor com `review=method` a zera; uma linha de worker de 999.999 tokens depois dela não imprime nada; mais um token a imprime; `review=method` em uma linha de `spec-auditor` é recusado.

## 2026-12-20 · O que a compactação de uma execução mantém: instruções para seu resumo, e nenhum texto de orquestrador em um worker
Decidido pelo consultor, na revisão de intervalo de S2 do `ferrum-view` (tipo `method`). M109 fica aberta até o fim de S4, e isto é o que vale enquanto isso.

**Pergunta.** Toda execução com mais de cerca de 270.000 tokens de contexto compacta uma vez. Com o `autoCompactWindow` de 300.000 do mantenedor, são 13 das 19 execuções de S2, e os números do plano põem a maioria das execuções restantes ali também. As linhas de uma execução escritas depois da sua compactação foram corrigidas mais vezes que as de antes (W92, não significativo sozinho). Separadamente, cada subagente compactado recebia as regras, o progresso e a intenção do orquestrador.

**Decisão.**
1. `.claude/hooks/compact_brief.py`, um hook `PreCompact` em [`.claude/settings.json`](../../claude/settings-ptbr.md), manda o resumo manter a atribuição palavra por palavra, o estado de cada item e os arquivos escritos, e levar o que veio de leituras e execuções como lugares para ler de novo. O resumo termina dizendo que toda linha, citação, saída ou contagem é lida de novo antes de ser escrita em uma saída. O hook nunca bloqueia uma compactação, já que a janela é configuração do mantenedor. Ele registra cada compactação (id do agente, tipo, gatilho) em `.scratch/compact-log.jsonl`.
2. `.claude/hooks/session_refresh.py` não imprime nada quando sua entrada tem `agent_id`: o texto do orquestrador é para o orquestrador.
3. O resto de M109 espera sua contagem no fim de S4: se uma execução precisa reler suas fontes depois de uma compactação, se os cartões devem ser dimensionados abaixo da janela, e se se diz ao mantenedor o que a janela custa.

**Por que agora, antes da contagem.** (1) não custa nada que uma execução pague, cerca de 300 tokens de instruções de resumo. O que ele protege é o tipo de defeito mais caro: uma linha errada ou um caso citado errado que passa por `chunk_checks` e espera por S4 ou pela conformidade. O resumo que o Claude Code escreve por padrão já mantém o plano, então a instrução acrescenta só a parte que faltava, e as execuções restantes dão um terceiro grupo para contar. (2) é um defeito, qualquer que seja a conclusão de M109. 20.291 caracteres foram só para `extension (a)`. Texto endereçado ao "orquestrador" no contexto de um worker é uma instrução errada esperando uma execução que a siga, ainda que nenhuma das três execuções verificadas a tenha seguido.

**Alternativas.** *Bloquear as compactações dos subagentes para que corram rumo à janela de 1M do modelo*: isso põe de lado uma configuração do ambiente do mantenedor, que é dele (calibração de 2026-11-19), e move o problema para contextos mais longos que ninguém mediu aqui. Se a contagem de M109 mostrar que a compactação custa linhas, o mantenedor é informado do que sua janela custa e decide. *Cartões menores, abaixo da janela*: cada execução a mais custa uma base de 60.000 a 100.000 tokens, o que não se justifica antes da contagem. *Uma regra nos cartões para reler depois de uma compactação*: um cartão é lido uma vez (M46). A instrução do resumo é o lugar que uma compactação lê.

**Confiança.** Alta em (2). Média em (1): que `PreCompact` dispare para um subagente é inferido de `SessionStart` disparar ali, e seu efeito sobre os erros não é medido.

**Reabre.** A leitura de E244. A contagem de M109 no fim de S4.

**Texto que obriga.** `.claude/hooks/compact_brief.py`; [`.claude/settings.json`](../../claude/settings-ptbr.md) (`PreCompact`); `.claude/hooks/session_refresh.py` `main`; [`docs/workflow/README.md`](../workflow/README-ptbr.md) §8 (o fato sobre compactações de subagentes); [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) M109; [`docs/workflow/learnings.md`](../workflow/learnings-ptbr.md) W92. Ledger: escapes de 2026-12-20 (classes `row` e `tool`), E244.

**Conferido contra (Checked against).** Os registros `compact_boundary` e os anexos `SessionStart:compact` das 17 transcrições de subagentes compactados da sessão `a412c97d`, contados por um script sobre o `agentType` de seus `.meta.json`. Em três dos `spec-auditor`s compactados, as chamadas de ferramenta depois da compactação (nenhuma lê arquivos do orquestrador). 20.291 caracteres de saída de refresh em `agent-ab5953132e156b1d7`. `compact_brief.py` alimentado com um JSON de PreCompact com `agent_id`: 1.037 caracteres, saída 0, uma linha de log. Alimentado com não-JSON: saída 0. `session_refresh.py state` na transcrição da sessão imprime os arquivos de progresso sem `agent_id` e 0 bytes com ele. `mirrors/claude-code-docs/en/hooks.md` "PreCompact", "PreCompact output", "Hook locations". Os scripts `gen_beh1.py` e `gen_beh2.py` de extension (a) e seus números de requisição, para a divisão de W92.

## 2026-12-20 · M104 · Os casos de teste gerados são listados pelo runner do cm6, e uma verificação os junta ao catálogo
Decidido pelo consultor, na revisão de intervalo de S2 do `ferrum-view` (tipo `method`).

**Pergunta.** S0 expandiu os casos de teste que os arquivos de teste do cm6 criam em laços com um script que a sessão escreveu e não commitou. Ele perdeu 2 dos 136 casos de `webtest-bidi.ts` (escape de 2026-12-18, `fix=open`, pergunta M104). O `raw/tests.jsonl` do `ferrum-view` tem 124 linhas marcadas `generated`.

**Decisão.** Uma ferramenta faz isso. `tools/cm6/run_tests.ts` lista os casos que o runner do cm6 registra sem rodá-los: `test-*.ts` no Node, `webtest-*.ts` na página, cada um com `file`, `line`, `describe` e `name`, os campos que sua saída de execução já tem. Uma verificação em `tools/spec_check.py` reprova um caso registrado sem linha no catálogo e uma linha que não casa com nenhum caso registrado. O orquestrador escreve as duas no passo T6 do plano do `ferrum-view`, antes de S3 juntar as linhas de teste. A tentativa deve reprovar no catálogo de 9feb085, nomeando os casos faltantes, e passar em HEAD. O brief de S0 agora manda expandir a partir da lista, nunca por um script da sessão.

**Por quê.** Quais casos um arquivo cria são dados. O runner os calcula ao importar o arquivo, já que `it()` é chamado a cada iteração do laço, então uma lista tirada dali não precisa ler laços. Uma linha de catálogo faltando é um teste de comportamento faltando, e a conformidade compara com o catálogo, então nada adiante mostra a lacuna. `run_tests.ts` já registra `{file, line, describe, name}` antes de rodar qualquer coisa, então a lista é esse array impresso.

**Alternativas.** *Expansão estática em `tests.cjs`*: avaliaria limites de laço e expressões de `describe` à mão, o mesmo palpite que o script fez. *Deixar para o listador de S4*: o listador lê comportamentos, não arquivos de teste, e não veria um caso faltando no catálogo.

**Confiança.** Alta.

**Reabre.** Uma tentativa em que a página não consiga registrar casos `webtest-*` sem rodá-los. Então a lista para esses arquivos vem de uma execução, que a linha de T6 registra.

**Texto que obriga.** `docs/parity/ferrum-view/plan.md`, passo T6; [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §9, a linha de S0; [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) (M104 removida). Ledger: E245.

**Conferido contra (Checked against).** `tools/cm6/run_tests.ts:1-40`: `cases` é preenchido por `g.it` com `file`, `line`, `describe` e `name` antes do laço que os roda. O escape de 2026-12-18 em `webtest-bidi.ts`, seu `made_in` (9feb085) e sua nota. `docs/parity/ferrum-view/raw/tests.jsonl`: 394 linhas, 124 com `generated`, lido agora. A linha de `tools/cm6/tests.cjs` em [`tools/README.md`](../../tools/README-ptbr.md).

## 2026-12-20 · A revisão de intervalo de S2 do `ferrum-view`
O consultor, tipo `method`, chamado no limite depois das quatro execuções (b) (eb11748). Era devida em 1.000.000 de tokens de execuções de workers desde a revisão do piloto de S2 e foi chamada em 3.180.426. As decisões que tomou são as entradas acima: M107, a verificação de revisão devida, M108, o que uma compactação mantém (M109 aberta), M104.

**Para onde foram os tokens.** As execuções desde a revisão do piloto, de `python3 tools/ledger.py report ferrum-view`, somam 3.464.275 com motion (a) parte 1. As execuções (a) foram layer 233.278, tooltip 266.826, view 313.020, extension 367.982 mais 227.197 da sua continuação, e motion parte 1 283.849. As execuções (b) foram layer 374.074, view 415.265, tooltip 413.615 e extension 414.232, mais S2 fix em 154.937. Contra seus números, as execuções (a) dão uma mediana de 1,16 (0,91 a 1,18, extension 2,51 com sua continuação) e as execuções (b) 1,165 (1,02 a 1,28). O único grande desperdício é a continuação de extension. Custou 227.197, a maior parte lendo de novo o que a execução parada tinha lido, por uma parada que foi um preço e não um laço, e M107 remove sua causa. As execuções (b) ficam acima do reajuste ×1,2 do piloto por alguns por cento, e o reajuste espera o fim de S2 (M62, E239 parcial). Cada execução (b) foi cortada uma vez pelo limite de uso da conta e retomada. Isso não é parada, e não muda nenhum tamanho.

**Escapes desde a revisão do piloto, classificados.**
- *Ferramenta, três:* o cliente CDP descartando eventos de crash (T2), `spec_check --chunk` verificando o gerador de outro chunk (7d282b7), e `spec_check` juntando linhas de throw do harness com as do mirror (T0, 01117c2). Cada um foi feito antes de M105 e achado por um worker rodando a verificação do seu cartão, que é a verificação funcionando como projetada. Cada correção removeu a causa. Nenhum foi feito por uma tentativa escrita sob M105 (E240 parcial).
- *Cartão, um:* o cartão de S2 não nomeava nenhum runner de sonda de página. Foi corrigido por `tools/cm6/page_probe.ts` e W88, e nenhuma execução (a) posterior escreveu um runner próprio.
- *Orquestrador, um:* a revisão de intervalo tardia. Uma ferramenta agora a imprime.
- *Linha, um:* as 16 linhas que a continuação de `extension (a)` corrigiu, causa não rastreada, M109.
- *Ferramenta, um, achado nesta chamada:* `session_refresh.py` imprimia o texto do orquestrador em todo subagente compactado. Corrigido.

O que se repete é a forma que M105 nomeou: uma ferramenta tentada no caso à mão e não em todo leitor da sua saída. Os três escapes de ferramenta são anteriores a M105, então a regra ainda não foi refutada. E240 a lê em S6.

**O que foi pedido e não mudou.** A lacuna de roda e toque de `tools/cm6/browser.ts` entra no plano (item 3 de M108). A op é escrita para `input`, cujo cartão a precisa de qualquer modo, e os braços de `view` recebem suas fixtures da execução (b) da parte 1 de `input`. Um passo de ferramenta separado antes de `input` escreveria a mesma op um passo antes, sem leitor no meio.

**Expectativas.** Resolvidas agora: E237 confirmada, E218 revisada. Parciais: E239, E240, E134. Novas: E241 a E245.

**Para o orquestrador.** Releia [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md) itens 7 e 8, [`notes.md`](../../claude/skills/ferrum-run/notes-ptbr.md), [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets" e "Stop-loss", §7 item 2 e §8, o parágrafo "S2: the chunks" do plano e os passos T6, e o texto de uso de `watch`. Leve M108 à lista de escrita "S2 (b)" do cartão e à regra de correção antes da próxima execução (b). Dê a esta chamada, na linha de passo dela, `review=method`.

**Conferido contra (Checked against).** `python3 tools/ledger.py report ferrum-view` e as `note`s das linhas de passo e de escape a partir da revisão do piloto de S2, lidas nesta chamada, com as medianas calculadas a partir das razões que suas notas declaram. As transcrições dos subagentes da sessão, para as compactações (W92). `tools/ledger.py report --brief` imprimindo a linha devida em 3.180.426.

## 2026-12-20 · A segunda revisão de intervalo de S2 do `ferrum-view`
O consultor, tipo `method`, chamado no limite depois de `S2, motion (b), part 1` (3ff80b4), onde `tools/ledger.py add step` imprimiu pela primeira vez a revisão devida: 1.167.038 tokens de execuções de workers desde a primeira revisão de intervalo. As execuções do período: T6, `motion (a)` parte 2 (440.147 contra 281.000), `gutter (b)` (400.210 contra 372.000), Q37 (155.792), `motion (b)` parte 1 (326.681 contra 355.000).

**Escapes do período, cada um lido no passo que o fez.**
- *Linha, os `describe` de `webtest-bidi.ts`.* Feito em S0 (9feb085), onde a sessão expandiu os casos gerados com um script próprio e deu a cada um só o `describe` interno. Esse passo já foi mudado por M104: S0 agora expande a partir da lista que o runner do cm6 registra, e a junção de T6 em `tools/spec_check.py` confere toda linha contra essa lista. Este escape é a junção achando um defeito que ninguém tinha visto, na sua primeira execução. Nada resta a mudar. Pesei uma verificação 6 em `tools/chunk_checks.py` comparando as linhas de teste de um chunk com `raw/tests.jsonl` por id, tentada nos arquivos dos oito chunks (0 diferenças). Ela não teria pego este escape, já que as duas cópias estavam erradas juntas, e o que ela pegaria, uma execução (a) mudando uma chave, a junção de S3 pega com uma falha. Não é acrescentada.
- *Cartão, a seção de uma execução incorporada deixada no cartão de S2.* Feito na incorporação de `view (a)` (e7ae44f), à mão. O orquestrador acrescentou uma cláusula a `tools/check_refs.py` `CARD` (13a66cc) sem uma decisão. Eu a adoto aqui, depois de tentá-la: no cartão em HEAD não acha nada; com uma seção `## motion (b), part 1` carregando `**Redoes:** none` acrescentada, ela reprova nessa linha, já que o ledger tem o passo `S2, motion (b), part 1`. O hook de commit a roda em qualquer commit que registre o cartão, então uma seção deixada por uma incorporação é achada no commit seguinte do cartão, antes da próxima criação a partir dele. A linha de `check_refs` em `tools/README.md` agora declara a cláusula. E248.
- *Decisão, achada nesta chamada.* A regra de correção de M108 nomeava o `text` de uma linha, que uma linha de throws não tem. `gutter (b)` relatou o `error` incompleto da linha de throws de `dialog.ts:134` (F0179), e o orquestrador escreveu a correção a partir do relatório. Esse é o atrito de W91 de novo: um leitor recuperando o que o escritor sabia. A execução de `extension (b)` já tinha corrigido a `condition` de uma linha de throws, com `was` como um objeto dos valores antigos, e M108 não leu essa linha. A frase do plano e o cabeçalho "S2 (b)" do cartão agora nomeiam o `error` e a `condition` de uma linha de throws, dão a `was` essa forma de objeto e mandam a execução escrever a correção ela mesma. E247.

**Custo.** Os custos entram só onde uma mudança é sobre custo (M88). O 1,57 de `motion (a)` parte 2 é em sua maior parte sua compactação. Pela linha do tempo, ela estava em 264.689, 0,94 da sua estimativa, quando compactou (requisição 76). Depois releu o que o resumo mandou (requisições 79 a 92 e 109), e o ledger conta o contexto descartado (M60). O fato vai para M109, que pesa o custo da compactação contra o que ela custa em linhas no fim de S4, e para o reajuste de E239 no fim de S2. Nenhum número muda dentro da etapa (M62). Quatro execuções foram cortadas pelo limite de uso da conta e retomadas com `SendMessage`. Isso não muda nenhum tamanho, e rodar menos ao mesmo tempo não baixaria o que a conta gasta.

**Também decidido.** Os `behaviors` das 20 linhas de `raw/decisions.jsonl` e das 18 de `raw/improvements.jsonl` estão todos vazios, escritos em S1 antes de existirem comportamentos. `motion (a)` parte 2 nomeou os três comportamentos de `view.imp.010` em sua nota. `tools/oracle_patch.py` `improve` reprova uma fixture mudada cujos comportamentos a linha não nomeia (`:271`, `:291`), então uma lista escrita depois de um patch rodar seria lida da saída do patch. As listas são escritas na chamada do consultor para as perguntas dos chunks antes de S3, a partir da especificação. E249.

**Expectativas.** Confirmadas: E245 (T6), E244 (as três execuções compactadas). Parciais: E243, E242, E239 ((a) mediana 1,16, (b) 1,08), E134, E241, E240. Novas: E247 a E249.

**Confiança.** Alta em cada mudança, todas pequenas. A adoção da cláusula CARD se apoia em uma tentativa com defeito plantado e no escape a que responde.

**Reabre.** Uma execução (b) que ainda relata uma correção em vez de escrevê-la. Uma seção incorporada achada em um cartão por uma leitura. Uma linha de registro ou de decisão cuja lista a delta ache curta.

**Texto que obriga.** `docs/parity/ferrum-view/plan.md` "S2: the chunks" (a frase da correção) e "Decisions this stage takes, and when" (os `behaviors` das linhas); `docs/parity/ferrum-view/cards/spec-auditor.md` "S2 (b)"; `tools/check_refs.py` `CARD` (13a66cc); [`tools/README.md`](../../tools/README-ptbr.md), a linha de `tools/check_refs.py`; [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) M109 (fatos acrescentados, ainda aberta).

**Para o orquestrador.** Releia o cabeçalho "S2 (b)" do cartão antes de criar `motion (b)` parte 2, e as duas passagens mudadas do plano. Dê a esta chamada, na linha de passo dela, `review=method`. A chamada para as perguntas dos chunks antes de S3 também escreve os `behaviors` das linhas.

**Conferido contra (Checked against).** `awk 'NR>1312' docs/progress/ledger.jsonl` (as linhas do período) e `python3 tools/ledger.py report`, lidos nesta chamada. As transcrições de `motion (a)` parte 2 (agent-a9181ce52421ff84f), `gutter (b)` (agent-ad757105b714e48a2) e `motion (b)` parte 1 (agent-a962d7a97efafec53): `ledger.py usage` e `--timeline`, seus registros `compact_boundary` e o resumo depois de cada um. `.scratch/compact-log.jsonl`. `python3 tools/check_refs.py docs/parity/ferrum-view/cards/spec-auditor.md` sobre o cartão como estava e com a seção plantada. `tools/spec_check.py:330-410` (a junção roda sem `--chunk`, sobre os chunks de `order.json`) e `tools/chunk_checks.py` (nenhuma verificação de linhas de teste), com a verificação 6 de tentativa rodada sobre os `raw/<chunk>-tests.jsonl` dos oito chunks. `docs/parity/ferrum-view/raw/gutter-throws.jsonl` (a linha de `dialog.ts:134` e seu `corrected`) e `raw/extension-throws.jsonl` (seu `corrected`, `was` um objeto). `python3 .claude/hooks/guard.py paths spec-auditor docs/parity/ferrum-view/raw/motion-throws.jsonl docs/parity/ferrum-view/raw/render-throws.jsonl`: 0 fora. `tools/oracle_patch.py:271`, `:291`. Os `behaviors` de `raw/decisions.jsonl` e `raw/improvements.jsonl`, contados.

## 2026-12-21 · M110 · O contexto de uma execução é compactado em um ponto seguro, a partir de 250.000, e em 300.000 seja qual for o ponto
Decidido pelo consultor (tipo `method`), a partir da diretiva do mantenedor de 2026-12-20 (as palavras dele: `dev/maintainer/instructions/2026-12-20-compactacao-e-stop-loss.md`; W93 de [`docs/workflow/learnings.md`](../workflow/learnings-ptbr.md)). Completa "O que a compactação de uma execução mantém (What a run's compaction keeps)" (2026-12-20), que definiu o que o resumo leva e não quando ela acontece. M109 fica aberta para sua contagem.

**Pergunta.** O contexto de uma execução era compactado onde chegava à janela de auto-compactação, onde quer que a execução estivesse. Treze das dezenove execuções de S2 compactaram uma vez, entre 265.085 e 291.697 tokens. Uma compactação entre ler uma fonte e escrever o que ela leu mantém um ponteiro para a leitura e perde a leitura: `motion (a)` parte 2 compactou em 0,94 da sua estimativa e releu suas sondas, `cursor.ts`, `editorview.ts` e os arquivos de teste; `extension (a)` escreveu 49 linhas depois da sua compactação, das quais sua continuação corrigiu 10, contra 3 das 38 escritas antes (W92, não significativo sozinho). O mantenedor pediu uma compactação automática e que venha em um ponto seguro, quando as tarefas estão feitas e não no meio de uma troca importante, por exemplo quando uma execução passa de cerca de 250.000.

**O que a ferramenta pode fazer, tentado.** `mirrors/claude-code-docs/en/hooks.md` "PreCompact" diz que bloquear uma compactação proativa faz o Claude Code pulá-la. Não diz se ele pergunta de novo. Tentei em sessões `claude -p` na 2.1.339 (`.scratch/consultant/a8eaca6ec840087a8/trial/`, com Haiku e uma janela de 100.000, lendo quatorze arquivos do cm6 e depois rodando comandos curtos). Um hook que bloqueava era perguntado de novo antes de toda requisição posterior, doze vezes de 54.344 a 112.340 tokens. Quando permitia, a compactação acontecia naquela requisição, e a execução seguia a partir de 6.597. O mesmo valeu em um subagente cuja definição pôs `autoCompactWindow` em 100.000, com sua transcrição sob o diretório `subagents/` da sessão. Com o hook escrito para esta decisão, a execução que marcou um checkpoint foi compactada nele (`allow: safe point`, 112.323), e seu resumo guardou a linha do checkpoint sob "Checkpoints" e a frase final de "O que a compactação de uma execução mantém". A execução sem checkpoint foi compactada no teto da tentativa (`allow: ceiling`, 98.088 contra 90.000). Na sessão interativa, `.scratch/compact-log.jsonl` posto contra as transcrições mostra o hook disparando cerca de 30.000 tokens antes da compactação (por exemplo 15:29:56 em cerca de 236.000 para uma execução compactada em 265.525). É quando o Claude Code começa um resumo em segundo plano (`precomputed` verdadeiro em `compact_boundary`). Se um bloqueio nesse momento é perguntado de novo do mesmo modo não foi tentado, já que uma sessão `-p` não prepara resumo em segundo plano. E250 o lê nas primeiras execuções.

**Decisão.**
1. *Um ponto seguro é um fato da transcrição.* A última chamada de ferramenta do agente foi `python3 tools/ledger.py checkpoint '<o que está escrito e onde; o que vem a seguir>'` ou um `git commit`, ou sua última mensagem não chamou nenhuma ferramenta (um turno que terminou). Todo subagente recebe ordem, no início, de marcar um checkpoint cada vez que o que leu é escrito em sua saída (`.claude/hooks/scratch_dir.py`). O comando de checkpoint imprime seu texto e não muda nada. A transcrição o guarda.
2. *`.claude/hooks/compact_brief.py` decide.* Ele permite uma compactação automática quando o contexto tem pelo menos 250.000 e o agente está em um ponto seguro, ou em 300.000 seja qual for o ponto. Ele sempre permite `/compact` e qualquer coisa que não consiga ler. Fora isso, bloqueia. Em toda compactação que permite, o resumo mantém as linhas de checkpoint da execução palavra por palavra. Uma que veio no teto diz que o que a execução estava fazendo no meio deve ser lido de novo. Cada decisão é uma linha de `.scratch/compact-log.jsonl`.
3. *Workers e o consultor compactam a partir de 250.000.* `autoCompactWindow: 250000` vai nas definições de todo agente que a sessão cria (não a do translator), para que o Claude Code comece a perguntar antes de 250.000 seja qual for o que seu resumo em segundo plano faça. A sessão principal mantém a janela do mantenedor. Seus turnos terminam com frequência, e cada fim de turno é um ponto seguro.

**Por que estes dois números.** 250.000 é o exemplo do mantenedor. 300.000 é a janela dele para `claude-opus-5-5`, então nenhum contexto passa do tamanho que ele definiu, e o hook adia dentro dele, nunca além. A calibração de 2026-11-19 vale: o ambiente é dele. Entre as duas linhas uma execução tem cerca de 50.000 tokens, dez a vinte requisições, para chegar ao próximo checkpoint. Uma execução que não marca nenhum é compactada em 300.000, mais ou menos onde era compactada antes (265.000 a 316.000).

**Por que a execução marca seus próprios pontos seguros.** Só a execução sabe quando o que leu está escrito. Os spec-auditors escrevem linhas por scripts e heredocs, então os caminhos que suas chamadas tocam não o mostram (a mesma razão que M107 deu para não julgar o progresso por uma ferramenta). A marca é uma chamada Bash de cerca de 200 tokens. Seu texto dá ao resumo o estado de cada item nas palavras da própria execução, a parte que o resumo padrão não guardava, e dá ao orquestrador um rastro em `--timeline` em uma linha (M111).

**Alternativas.**
- *Cartões menores, cada um abaixo da janela.* Cada execução a mais paga uma base de 60.000 a 100.000. Uma compactação em um checkpoint custa à execução o que uma execução nova leria para seu próximo item, sem a base da execução nova. É a forma barata da mesma divisão.
- *Deixar a compactação correr rumo à janela de 1M do modelo.* Isso põe de lado a configuração do mantenedor, e contextos longos não são medidos aqui.
- *Uma ferramenta que adivinhe pontos seguros pela transcrição* (depois de uma escrita em um caminho de saída): lê mal execuções que escrevem por scripts, e um palpite errado na direção insegura é o defeito que esta decisão remove.
- *Compactar em todo checkpoint, seja qual for o tamanho.* Isso dá mais compactações que agora. Cada uma perde contexto que a execução ainda pode usar, e o mantenedor pediu compactação além de uma linha.

**O que custa.** Uma execução de hook de cerca de 0,15 s por requisição entre o perguntar e a compactação (medida na transcrição de 31 MB da sessão), e uma chamada de checkpoint por item. As linhas escritas antes de 250.000 não são afetadas.

**Confiança.** Alta em que o hook adia e permite como tentado, na sessão principal e em um subagente. Média no caminho interativo com um resumo em segundo plano, que não foi tentado. Se um bloqueio ali não é perguntado de novo até a compactação, o hook ainda é perguntado então, e a faixa se estreita aos últimos 35.000 tokens antes de 300.000. A janela de 250.000 mantém o perguntar cedo de qualquer modo. Média em com que frequência as execuções chegam a um checkpoint dentro da faixa.

**Reabre.** Mais de uma compactação em cinco no teto (E250). Uma compactação abaixo de 250.000 que não seja `/compact`. Linhas escritas depois de uma compactação em ponto seguro corrigidas tão frequentemente quanto as de depois de uma sem momento escolhido (a contagem de M109).

**Texto que obriga.** `.claude/hooks/compact_brief.py`; `.claude/hooks/scratch_dir.py`; `tools/ledger.py` `checkpoint` e seu texto de uso; `autoCompactWindow` em `.claude/agents/{spec-auditor,test-writer,implementer,verifier,rechecker,coherence-reviewer,showcase-writer,showcase-reviewer,consultant,cm6-researcher,rust-researcher}.md`; [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Compaction" e §8; [`tools/README.md`](../../tools/README-ptbr.md), a linha de `tools/ledger.py`; [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) (M110 removida, os grupos de M109). Ledger: E250.

**Conferido contra (Checked against).** `mirrors/claude-code-docs/en/hooks.md` "PreCompact", "PreCompact output", "Common input fields"; `sub-agents.md` "Auto-compaction" e "Set the auto-compact window for one subagent"; `model-config.md` "Set the auto-compact window" e o mínimo de 100.000. Os logs e transcrições das tentativas (`.scratch/consultant/a8eaca6ec840087a8/trial/log.jsonl`, `logA.jsonl`, `logB.jsonl`, `logC.jsonl`, e os registros `compact_boundary` e `isCompactSummary` das sessões 29ba430e, b539bf9d, 2a497f1f e 2f5818b5). `.scratch/compact-log.jsonl` contra as requisições de agent-a9181ce52421ff84f, agent-ad757105b714e48a2 e agent-a962d7a97efafec53 (hora, contexto, limite). `compact_brief.py` alimentado com a transcrição da sessão (bloqueia em 158.254 sem agente, e em 231.748 com um id de agente), depois com não-JSON (permite). `scratch_dir.py` alimentado para `spec-auditor` e para um tipo sem definição. `.claude/hooks/guard.py` `agent_rules`, que lê só a linha de guarda de um frontmatter.

## 2026-12-21 · M111 · Um worker relata em 1,5 vez sua estimativa e é retomado em seu próprio contexto
Decidido pelo consultor (tipo `method`), a partir da objeção do mantenedor de 2026-12-20 (mesmo arquivo; W93). Isto reabre o item 2 de M107 e mantém seu item 1: uma chamada ao consultor não tem linha.

**Pergunta.** M107 removeu a linha de relatório para workers e também para chamadas ao consultor. Desde então um worker era acordado em duas vezes sua estimativa só para o orquestrador ler sua linha do tempo, e ninguém pedia o balanço dele mesmo. O mantenedor: a objeção dele era à linha do consultor. Remover a linha dos workers é extremo e pode deixar uma execução queimar tokens em um laço que não converge. O que ele queria dizer era que o worker relata em sua linha, e o orquestrador escolhe se ele segue ou se outro worker toma o resto. A contagem de M107 do que as continuações custam deixou de fora que a continuação de `extension (a)` corrigiu 16 das 116 linhas que sua execução parada escreveu, erros que não deviam ter sido cometidos. E muitos erros podem vir de uma tarefa que o cartão define mal.

**Quais premissas estavam erradas.** Três, todas no raciocínio de M107, e o mantenedor as viu.
1. M107 decidiu para workers sobre o enquadramento "o problema vale igual para workers" (a resposta do orquestrador de 2026-12-20, W93). Não era a visão do mantenedor, e eu não a testei contra as palavras dele em W90, que nomeavam chamadas ao consultor.
2. M107 contou o custo de uma linha como uma segunda base: nove continuações novas, 1.375.546 tokens, cada uma lendo de novo o que sua execução parada tinha lido. Esse custo vinha de dar o resto a uma execução *nova*, a regra de M62, não do relatório. `SendMessage` retoma um subagente terminado com toda a sua conversa e seu cache quente (`mirrors/claude-code-docs/en/sub-agents.md` "Resume subagents"; [`docs/workflow/README.md`](../workflow/README-ptbr.md) §8 já se apoiava nisso depois de limites de uso, e quatro execuções de S2 foram retomadas assim desde então). Com uma retomada, um relatório custa um turno do worker e uma leitura do orquestrador. M107 não pesou nenhuma alternativa assim.
3. M107 chamou o trabalho das continuações de desperdício. Uma delas era também a única segunda leitora das linhas de sua execução parada antes de S4, e achou 16 erradas. Os erros são o defeito, e uma releitura que os pega por acaso não é uma verificação com que contar. Mas uma decisão que pesa só a releitura lê mal o que aconteceu. O balanço de uma execução é onde ela pode dizer do que está menos segura.

**O que os balanços das execuções paradas mostram sobre seus cartões.** Nas dezesseis paradas que M107 listou, as notas nomeiam uma base que ninguém contou, sondas em três plataformas e um runner que nenhum cartão deu (W88). O balanço de `extension (a)` nomeia o keymap sondado em três plataformas com uma segunda rodada, e arquivos que o cartão não precificou. Cada um é um cartão que não limitou nem precificou seu trabalho: a leitura do mantenedor vale para os excessos. Para as 16 linhas corrigidas a causa continua não rastreada (M109). Então o que um cartão definiu mal precisa ser coletado no momento em que um worker o sabe, que é em sua linha.

**Decisão.**
1. *Uma linha de relatório, em 1,5 vez a estimativa.* O vigia (`ledger.py watch --estimate <e> --report <1.5 e> --stop <2 e>`) escreve uma flag. `.claude/hooks/stop_line.py`, registrado de novo para `PostToolUse`, transforma a flag em `REPORT_LINE`. O worker escreve o que tem, marca um checkpoint (M110) e encerra sua execução com seu balanço: o estado de cada item; suas últimas verificações; o que escreveu de novo, e o que rodou mais de uma vez, desde o início ou o último relatório; o que em seu cartão faltava, era obscuro ou errado, por item; do que em sua saída está menos seguro; e o que cada item restante precisa.
2. *O orquestrador decide a partir do balanço, conferido com a linha do tempo.* Se a execução está progredindo, o orquestrador corrige no cartão qualquer defeito que o balanço nomeia e que o cartão mostra, registra um escape da classe `card` onde o defeito custou algo, retoma o worker com `SendMessage` e o vigia de novo em `--report <seu tamanho + 0.5 e> --stop <seu tamanho + e>`. Uma execução nova sob `**Continues:**` só é usada onde a saída da execução se apoia em uma leitura do cartão que a correção contradiz. Uma execução em laço, ou um worker que não relata até `--stop`, não é retomado e vira uma pergunta de método.
3. *Na terceira linha de relatório de uma execução* (2,5 vezes sua estimativa), uma pergunta de método com seus balanços, já que o preço do cartão dela estava errado três vezes. A execução ainda é retomada se progride: uma execução que escreve saída nova a cada meia estimativa converge, já que seus itens são finitos.
4. *Cada balanço vai na linha de passo da execução,* os defeitos do cartão primeiro, para que a revisão do fim de etapa conte o que os cartões erraram.
5. *Mantido de M107:* nenhuma linha para uma chamada ao consultor; a terceira falha e a terceira rodada; `**Continues:**` e suas verificações.

**Por que 1,5 e meia estimativa depois.** As razões da conformidade do `ferrum-state` (mediana 1,14, cerca de uma execução em seis em 1,5 ou mais) põem cerca de uma execução em seis na sua linha. Cada relatório agora custa um turno, não uma base. Meia estimativa entre linhas posteriores limita o que um laço pode queimar depois de uma retomada a metade do preço de um cartão. Esse é o caso que o mantenedor nomeou, e a linha de duas vezes a estimativa de M107 deixava passar uma estimativa inteira.

**Alternativas.**
- *Manter M107 para workers:* deixa um laço para uma leitura só da linha do tempo, e ninguém pede ao worker os fatos que só ele tem (as lacunas do seu cartão, suas dúvidas).
- *M62 como era, uma execução nova depois do relatório:* paga a segunda base que M107 mediu.
- *Uma linha em 1,25:* faria cerca de uma execução em três parar para relatar, por pouco mais do que 1,5 dá.
- *Uma parada na terceira linha até o consultor ler:* precifica uma chamada em 150.000 a 300.000 tokens para olhar uma execução que está convergindo. A pergunta de método chega à próxima revisão.

**Confiança.** Alta na retomada, que é documentada e foi usada quatro vezes em S2. Alta em que um balanço na linha é barato. Média em se os balanços nomeiam defeitos de cartão com precisão suficiente para corrigir um cartão antes de uma retomada. E251 mede.

**Reabre.** Uma execução retomada cujo trecho seguinte não escreve nada novo. Uma execução em laço pega depois da sua linha seguinte. Balanços que não nomeiam nenhum defeito de cartão enquanto o excesso da execução teve uma causa no seu cartão que uma leitura posterior acha.

**Texto que obriga.** `tools/ledger.py` `REPORT_LINE`, `watch` e seu texto de uso; `.claude/hooks/stop_line.py`; [`.claude/settings.json`](../../claude/settings-ptbr.md) (`PostToolUse`); [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets" (a linha) e "Stop-loss"; [`.claude/skills/ferrum-run/SKILL.md`](../../claude/skills/ferrum-run/SKILL-ptbr.md) item 7 e [`notes.md`](../../claude/skills/ferrum-run/notes-ptbr.md); [`tools/README.md`](../../tools/README-ptbr.md), a linha de `tools/ledger.py`; [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) (M111 removida). Ledger: E241 revisada, E251.

**Conferido contra (Checked against).** `git show ddfd620^:tools/ledger.py` (o `REPORT_LINE` e o `watch` de M62) e `git show ddfd620^:.claude/hooks/stop_line.py`, as bases do código restaurado. Linhas do ledger 1287, 1289 e 1300 (`extension (a)`, sua continuação, o escape em suas linhas), lidas nesta chamada. `sub-agents.md` "Resume subagents". `watch x --stop 5` sai com 1 e sua mensagem. Na sessão em andamento desta própria chamada, uma flag escrita para este agente não produziu nenhuma mensagem depois da chamada de ferramenta seguinte enquanto `.claude/settings.json` não tinha `PostToolUse`. Depois de a entrada ser acrescentada, a chamada seguinte trouxe o texto da flag como contexto de `PostToolUse`: uma sessão em andamento adota o hook.

## 2026-12-21 · M112 · O `behaviors` de uma linha de teste é o único registro de qual teste do cm6 cobre qual comportamento
Decidido pelo consultor (tipo `method`), na terceira revisão de intervalo de S2 do `ferrum-view`. Decide M112 ([`docs/workflow/learnings.md`](../workflow/learnings-ptbr.md) W94).

**Pergunta.** O `cm6_tests` de uma linha de comportamento e o `behaviors` de uma linha de teste dizem ambos qual teste do cm6 cobre qual comportamento. O brief listava os dois, nenhum texto dizia qual é a fonte, e nenhuma verificação os junta. Nos arquivos de chunk do `ferrum-view`, juntados sobre todo chunk (a execução desta chamada): 3.169 pares de linhas de teste e 949 de comportamentos; 2.558 só do lado das linhas de teste (2.511 deles de `motion`, os casos gerados de `webtest-bidi.ts`), 338 só do lado dos comportamentos. Dos 338, 208 nomeiam uma linha de teste do mesmo chunk, 75 uma linha de teste de outro chunk, e 55 um teste que nenhuma linha guarda ainda (54 de comportamentos de `heights` em `webtest-draw.ts`, que `render` parte 4 cataloga). No `ferrum-state` os dois lados concordam exatamente (609 pares cada).

**O que os lê.** `tools/impl_check.py` conta um comportamento como testado a partir do `behaviors` das linhas de teste (`tested`, lido por `unnamed` e `foreseen`), e `tools/conf_check.py:3179` também os lê. Só `conf_check hazards` (os casos portados ao lado de um perigo, e a contagem de perigos sem verificação) e a visão de comportamentos de `tools/spec_synth.py` leem `cm6_tests`.

**Qual lado está certo quando discordam.** Sete dos 208 pares do mesmo chunk, sorteados com a semente 7 e lidos nesta chamada: seis nomeiam um comportamento que o teste só percorre para montar o que afirma (um `HeightOracle` construído, um ramo construído, um mapeamento por que o conteúdo passa), e a linha de teste nomeia em vez disso os comportamentos que suas asserções verificam. Um (`Decoration^widget.B1` para `webtest-draw-decoration#28`, a ordenação de lado de um widget no cursor) é discutivelmente verificado. O lado dos comportamentos é escrito quando o comportamento é, muitas vezes a partir de uma busca nos arquivos de teste; a linha de teste é escrita quando o teste é lido inteiro. Uma amostra de sete mostra a tendência, não uma taxa.

**Decisão.**
1. O `behaviors` de uma linha de teste é o único registro: os comportamentos, de qualquer chunk, cujo resultado as asserções do caso verificam. `cm6_tests` sai do esquema de comportamentos ([`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4, §5 item 2, §6), do cartão e de toda execução daqui em diante. `conf_check hazards` lista os casos portados de um comportamento a partir das linhas de teste; a visão de comportamentos de `spec_synth` descarta a coluna, e a visão de testes, que lista os comportamentos de cada teste, dá a relação.
2. Um comportamento escrito depois de uma linha de teste que o verifica é acrescentado ao `behaviors` dessa linha pela execução que o escreve. É a única mudança que uma parte posterior faz nas linhas de uma parte anterior (`render` parte 3 escreve comportamentos de `tile.ts` que as 97 linhas da parte 2 verificam).
3. As afirmações dos comportamentos existentes são pistas, não fatos. Uma execução que escreve linhas de teste primeiro roda `python3 tools/chunk_checks.py ferrum-view <chunk> --claims <test file>`, nomeia cada pista que o teste verifica e dá em seu relatório cada uma que deixa de fora com o porquê: `render` parte 4 tem 55 pistas em 15 testes de `webtest-draw.ts`, na maioria comportamentos de viewport de `heights`. A junção de S3 descarta `cm6_tests` e remove `--claims`.
4. As 283 afirmações unilaterais em linhas de teste já escritas são descartadas em S3 com o campo, sem leitura.

**Por que a linha de teste, e por que nenhuma leitura das 283.** Uma ligação deixada de fora faz um comportamento aparecer como não verificado: `impl_check unnamed` reprova um comportamento sem fixture comparada, sem caso portado e sem `// covers:`, e `conf_check hazards` o conta entre os perigos sem verificação. Uma ligação errada esconde que um comportamento não é verificado. O lado escrito a partir de uma leitura inteira do teste é onde as ligações são mais estreitas e mais frequentemente certas, então os erros desta escolha caem onde aparecem. Dos comportamentos cujas afirmações unilaterais são descartadas, 4 não têm nenhuma outra ligação (todos da parte 1 de `render`, sem fixture ainda). A execução (b) de `render` escreve as fixtures deles, e `unnamed` mostra qualquer uma que deixe. Uma leitura dos 283 pares custaria uma execução de cerca de 150.000 tokens para acrescentar ligações que só nomeiam um teste ao lado de um comportamento já mostrado por suas fixtures. Os testes são portados seja o que for que suas linhas nomeiem.

**Alternativas.**
- *O lado dos comportamentos como fonte:* escrito antes de os testes serem lidos inteiros, e não consegue nomear um teste catalogado por uma execução posterior sem editar arquivos de outros chunks.
- *A união dos dois, mesclada em S3:* mantém as ligações de montagem, o tipo de erro escondido.
- *Os dois mantidos, com uma verificação de que concordam:* a mesma relação escrita duas vezes, uma segunda coisa a manter certa ([`docs/workflow/evolution.md`](../workflow/evolution-ptbr.md) §3 "Two descriptions of one thing"), e alguém ainda precisa escolher um lado para cada uma das 2.896 discordâncias.
- *Uma passagem de leitura sobre os 283:* acima.

**Tentado.** `conf_check ferrum-state hazards <chunk>` nos cinco chunks dele antes e depois da mudança: as mesmas linhas em quatro, e em `text` os mesmos testes na ordem do catálogo em duas linhas. Um defeito plantado (state.Text.children.B1 removido das linhas de `test-text#04`, `#06`, `#10`) deu `ported cases: none`, e o arquivo foi restaurado. `--claims webtest-draw.ts` imprimiu 55 comportamentos em 15 testes, a contagem da junção acima (54 de `heights`, 1 de `render`).

**Confiança.** Alta na fonte e em descartar o campo. Média em descartar os 283 sem uma leitura, apoiada em uma amostra de sete e em os erros aparecerem.

**Reabre.** Um comportamento sinalizado por `unnamed` na etapa de implementação que uma leitura ache verificado por um caso portado cuja linha não o nomeia (E253). Uma linha de teste que se descubra nomear um comportamento que suas asserções não verificam.

**Texto que obriga.** [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4 (os esquemas de comportamentos e testes), §5 item 2, §6 "Catalog"; `docs/parity/ferrum-view/plan.md` "S2: the chunks" e a linha de S3; `docs/parity/ferrum-view/cards/spec-auditor.md`, o cabeçalho S2 (a) (caminhos de escrita, linhas de teste, esquema) e a seção `render (a), part 3`; `tools/conf_check.py` `hazards`; `tools/spec_synth.py` (a visão de comportamentos); `tools/chunk_checks.py` `--claims`; [`tools/README.md`](../../tools/README-ptbr.md), a linha de `tools/chunk_checks.py`; [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) (M112 removida). Ledger: E253.

**Conferido contra (Checked against).** A junção de `docs/parity/ferrum-view/raw/*-behaviors.jsonl` e `raw/*-tests.jsonl` com `raw/tests.jsonl`, rodada nesta chamada (contagens acima), e o mesmo para `docs/parity/ferrum-state/raw/`. `tools/impl_check.py:619-647` (`unnamed`), `:939-957` (`tested`, `foreseen`); `tools/conf_check.py:2302-2380` (`hazards`), `:3179`; `tools/spec_synth.py:56`. As execuções de hazards e a tentativa plantada acima. `python3 tools/chunk_checks.py ferrum-view render --claims webtest-draw.ts`, `input --claims webtest-composition.ts` (1) e `webtest-domchange.ts` (2). `python3 .claude/hooks/guard.py paths spec-auditor docs/parity/ferrum-view/raw/render-tests.jsonl` para a escrita acrescentada da parte 3.

## 2026-12-21 · A terceira revisão de intervalo de S2 do `ferrum-view`
O consultor, tipo `method`, chamado no limite depois de `S2, render (a), part 2` (a64f62c), onde `tools/ledger.py add step` imprimiu a revisão devida em 1.130.374 tokens de execuções de workers desde "M110 e M111". As execuções do período: `motion (b)` parte 2 (363.714 contra 379.000), `input (a)` parte 2 (283.788 contra 221.000), `render (a)` parte 2 (482.872 contra 269.000). M112 é decidida na entrada acima.

**As primeiras compactações sob M110, lidas contra as transcrições.** `input (a)` parte 2 (agent-aafb469ac261ce0b6) foi bloqueada a partir de 228.460, depois antes de toda requisição a partir de 261.712, e compactou em seu checkpoint "input (a) part 2 complete" em 278.169 (`preTokens` 278.693, nenhum resumo preparado em segundo plano). Depois rodou duas verificações e relatou: uma compactação no fim de uma execução custa um resumo e nada relido. `render (a)` parte 2 (agent-ac2878db2196b1517) foi bloqueada em 228.254, depois a partir de 260.042 em toda requisição, e compactou no teto, 301.459 (`preTokens` 302.150). Nenhuma das duas execuções tinha a instrução de checkpoint no início, já que ambas foram criadas antes de 399d655. A causa do teto está na ordem de trabalho da execução, porém, não na instrução. Pela linha do tempo, ela leu e sondou por 280.607 tokens antes de escrever sua primeira linha: seu cartão, o escopo e os fatos de unidades, a fonte de `chunk_checks.py`, `buildtile.ts`, `tile.ts` inteiro, `docview.ts` em parte, `rangeset.ts`, `decoration.ts`, `CHANGELOG.md`, os 97 testes de `webtest-draw-decoration.ts` (cerca de 22.000 tokens, lidos na requisição 28 e carregados até as linhas de teste no fim), sua sonda, depois um script de 20.793 tokens com todos os 85 comportamentos na requisição 54. Depois da compactação ela releu `buildtile.ts`, esse script, o cartão, a saída da sonda e `decoration.ts` (requisições 56 a 74, de 21.232 a cerca de 102.000). `input (a)` parte 2 teve a mesma forma (um script de 87 comportamentos em 230.749), e `input (a)` parte 3, criada com a instrução, fez seu primeiro checkpoint em 207.675 tendo escrito só sondas. Então nenhum checkpoint pode cair onde o hook o procura, entre 250.000 e 300.000, a menos que a execução escreva antes. O brief pede isso desde o começo ([`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §2 item 6, "saves after each item").

**Decidido.** Uma execução (a) escreve enquanto lê: para cada grupo de suas unidades, ela lê, sonda, acrescenta as linhas, atualiza seu arquivo de progresso e marca um checkpoint antes de ler o grupo seguinte, e lê um arquivo de teste quando escreve as linhas desse arquivo. Isto é um passo do produtor, não uma ferramenta. Só a execução sabe quando as linhas de um grupo estão escritas (a razão de M110 para a execução marcar seus próprios pontos seguros). Também responde a pergunta que M109 mantém aberta: linhas escritas antes de uma compactação a partir do que a execução tem, em vez de depois dela a partir de um resumo. O que custa: uma execução de sonda de página por grupo em vez de uma, e um pouco da saída de cada uma lida por grupo. Poupa o arquivo de teste carregado ao longo da execução e qualquer releitura depois de uma compactação no teto (cerca de 80.000 em `render`). As execuções (b) ficam como estão até que uma linha do tempo (b) mostre a mesma forma. E252.

**Escapes do período, cada um lido no passo que o fez.**
- *Cartão, os nós `DROP` das árvores de sonda* (feito pela seção de `render (a)` parte 2 do orquestrador, 1411757; achado pelo balanço da execução em sua linha de relatório). A seção nomeava as disposições de D7 da criação de DOM mas não como elas aparecem na saída de sonda que as linhas citam. A correção (c763ff0) está nas seções das partes 3 e 4, cujas linhas citam as mesmas árvores, então a causa é removida para este chunk. O tipo, um cartão que não diz como uma disposição aparece na saída de uma ferramenta, é o que o balanço de M111 existe para coletar no momento em que o worker o encontra. Foi pego em sua primeira linha de relatório e não custou nenhuma linha errada. Nada mais é mudado.
- Nenhum outro. As 7 linhas de `render` parte 1 que `render (a)` parte 2 deixou sem linhas de teste que as nomeiem são M112, decidida acima.

**A primeira linha de relatório de M111.** `render (a)` parte 2 relatou em 408.000 (1,5 × 269.000): seu balanço (requisição 89, em 137.514 de contexto depois da compactação) nomeou o defeito de cartão acima, o que tinha feito e as 97 linhas de teste restantes. Foi retomada, e seu trecho seguinte escreveu as linhas de teste com três checkpoints (requisições 94, 97, 99) e terminou em 482.872. O balanço e a retomada custaram cerca de 5.300 tokens de contexto (requisições 88 a 90). Seu excesso (1,80) tem duas causas que o balanço não nomeou, a ordem de leitura acima e a compactação no teto que ela causou, a que a mudança desta revisão responde. E251, parcial.

**Expectativas.** E250 parcial: sua cláusula (1) confirmada nas duas execuções. A cláusula (2) está em 1 de 2 em ponto seguro, e a do teto rodou antes da instrução e antes desta mudança. E251 parcial. Novas: E252, E253. O ponto de nenhuma outra expectativa aberta foi alcançado no período. E231, E238 e E239 esperam o fim de S2, depois de `render` e `input`.

**Também mudado.** [`docs/workflow/README.md`](../workflow/README-ptbr.md) §8: o fato que E250 devia ler (um bloqueio na preparação em segundo plano é perguntado de novo a partir de cerca de 260.000, antes de toda requisição, e a compactação então vem onde o hook a permite).

**Confiança.** Alta na ordem de trabalho. É o que o brief já pede, e as linhas do tempo mostram o que a ausência dela custou. Média nos limiares da expectativa, já que o tamanho dos grupos é juízo da execução.

**Reabre.** Uma execução sob o novo cabeçalho cuja primeira linha venha depois de 150.000 tokens de contexto, ou que ainda compacte no teto (E252).

**Texto que obriga.** `docs/parity/ferrum-view/plan.md` "S2: the chunks" (a ordem de uma execução (a)); `docs/parity/ferrum-view/cards/spec-auditor.md` cabeçalho S2 (a), "Write as you read"; [`docs/workflow/README.md`](../workflow/README-ptbr.md) §8. Ledger: E250 e E251 parciais, E252.

**Para o orquestrador.** Releia o cabeçalho S2 (a) do cartão e a seção `render (a), part 3` antes de criá-la. Releia o parágrafo "S2: the chunks" do plano e a linha de S3, e [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4 a §6 (M112). Quando escrever a seção `render (a), part 4`, nomeie `--claims webtest-draw.ts` nela: 55 pistas, o maior número de qualquer arquivo. `input (a)` parte 3, em execução, escreve `cm6_tests` e o texto antigo de linhas de teste do seu cartão. Suas linhas são incorporadas como estão, S3 descarta o campo, e as linhas de teste do seu relatório são lidas contra `--claims webtest-composition.ts` e `webtest-domchange.ts` (3 pistas). Dê a esta chamada, na linha de passo dela, `review=method`.

**Conferido contra (Checked against).** `tail -n +1340 docs/progress/ledger.jsonl` (as linhas do período) e `python3 tools/ledger.py report ferrum-view`. `python3 tools/ledger.py usage <transcript> --timeline` para agent-aafb469ac261ce0b6, agent-ac2878db2196b1517 e agent-a7268db7ad394304e, com os registros `compact_boundary` das duas primeiras. `.scratch/compact-log.jsonl`. `docs/parity/ferrum-view/cards/spec-auditor.md` como estava (o cabeçalho S2 (a) e as duas seções da parte 3). `python3 tools/check_refs.py` em todo arquivo mudado.

## 2026-12-24 · Uma falha do lado do mantenedor é apontada; M110 se apoiava em uma

Integrado pelo consultor, por instrução do mantenedor, em conversa (as palavras dele: [`dev/maintainer/instructions/2026-12-24-falha-do-mantenedor-e-compactacao.md`](../../../maintainer/instructions/2026-12-24-falha-do-mantenedor-e-compactacao.md)). Texto que obriga: [`docs/foundation/maintainer-intent.md`](../foundation/maintainer-intent-ptbr.md) "Como se decide (How it is decided)", seu último item; [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) M113.

**O que ele disse.** A janela de compactação de 300.000 que definiu para `claude-opus-5-5` era para o orquestrador, que roda o dia todo sem supervisão, para que compacte por conta própria e guarde o que precisa para os passos seguintes. Não previu que ela alcança os workers. E nenhum erro dele deve fazer o consultor contorná-lo nem adaptar o método a ele: o consultor avisa de um limite do ambiente dele, ou de algo que ele errou.

**A premissa que isto remove.** M110 (2026-12-21) tirou seus dois números dessa configuração, "so that no context passes the size they set", sob minha calibração de 2026-11-19 de que o ambiente é dele. A mensagem dele de 2026-12-20 de fato falava das compactações dos workers (M109), então um mecanismo de ponto seguro para workers a respondia. O que errei foi tomar a janela dele como dada para os workers em vez de avisá-lo de que uma configuração feita para o orquestrador cortava as execuções dos workers em 300.000, abaixo do padrão do próprio modelo, de cerca de 400.000. A calibração ainda vale no sentido de que o ambiente dele é dele para mudar. Nunca quis dizer esconder dele um custo disso.

**O que decorre.** A janela dos workers é decidida pelo que serve à precisão deles, depois ao custo, como M113. M110 continua em vigor até lá, já que uma compactação num ponto seguro é melhor do que uma em qualquer lugar seja qual for a janela.

## 2026-12-24 · M113 · A compactação é disparada por um ponto seguro; o teto é do método, em 400.000

Decidido pelo consultor (tipo `method`), em conversa com o mantenedor, que perguntou o que funciona melhor para workers e orquestrador, e quantos tokens deixar na sua configuração (as palavras dele: [`dev/maintainer/instructions/2026-12-24-falha-do-mantenedor-e-compactacao.md`](../../../maintainer/instructions/2026-12-24-falha-do-mantenedor-e-compactacao.md), e o complemento dele no mesmo dia: o objetivo é uma sessão que rode por horas sem que ninguém a compacte nem a prepare para uma compactação, compactada num momento que economiza sem perder eficácia, nunca esperando um limite).

**Pergunta.** Os workers precisam de compactação? A divisão do trabalho em partes orçadas ajuda? E o que dispara uma compactação, se a janela era um meio do mantenedor e não um teto que ele quisesse?

**O que as transcrições mostram** (a varredura desta chamada das 327 transcrições de subagentes sob o projeto, `compactMetadata` de cada `compact_boundary` e o uso de cada requisição). 43 execuções compactaram, 42 uma vez e uma duas, entre 257.816 e 316.061 tokens, e recomeçaram em 8.323 a 46.329 (`postTokens`), com a primeira requisição depois do resumo em cerca de 21.000 a 93.000. Se não tivessem compactado, cada requisição posterior teria carregado de novo os 230.000 a 290.000 descartados: somados sobre suas requisições, cerca de 494 milhões de tokens, 41% do que essas execuções teriam consumido. É um limite superior, já que parte do que leram depois do resumo foi uma releitura de que não teriam precisado. A compactação, portanto, não é um detalhe de custo para um worker longo. Quanto à eficácia, a única contagem (W92, M109) é 10 de 49 linhas corrigidas depois de uma compactação sem momento escolhido contra 3 de 38 antes, não significativa sozinha, e o mecanismo é real: um resumo tirado entre uma leitura e a linha que ela alimenta guarda um ponteiro para a leitura e perde a leitura. `mirrors/claude-code-docs/en/prompt-caching.md` diz o mesmo pelo outro lado: a compactação trabalha a seu favor quando o que descarta é conteúdo de que você não precisa mais.

**O que o Claude Code permite, testado.** Um modelo não pode rodar `/compact` (`skills.md`: built-in commands such as `/compact` aren't available through the Skill tool), e nenhum hook pode pedir uma. O Claude Code consulta o hook `PreCompact` antes de cada requisição quando o contexto se aproxima da janela, e um bloqueio deixa o contexto crescer além da janela: no ensaio desta chamada em 2.1.339 (`claude -p`, Haiku, `--autocompact 100k`, um hook que bloqueava abaixo de 170.000) o hook foi consultado a partir de 23.524 tokens em toda requisição, o contexto chegou a 183.263 sem compactação, e a sessão compactou quando o hook permitiu e terminou a tarefa. Então o hook, não a janela, decide quando; a janela decide só a partir de onde ele é consultado, e onde o Claude Code compacta se o hook não consegue ler a transcrição.

**Decisão.**
1. *O que dispara uma compactação é um ponto seguro:* o agente escreveu o que leu (um `ledger.py checkpoint`, um `git commit`, ou um turno que terminou, que para o orquestrador é o fim de cada passo que ele registra). É o mecanismo de M110, mantido.
2. *Um piso de 250.000, sem mudança.* Abaixo dele, uma compactação custa mais do que dá: a execução recomeça em cerca de 50.000 a 90.000 (resumo, instruções repostas, a seção do cartão lida de novo) e a requisição do resumo lê o contexto inteiro, então em 100.000 cada requisição posterior economiza pouco, e o que se descarta ainda é em boa parte o que a execução está usando. Baixar o piso economizaria mais tokens e acrescentaria compactações, e se uma compactação num ponto seguro custa alguma eficácia ainda não foi medido (o terceiro e o quarto grupos de M109). A precisão vem primeiro, então o piso só se move por essa contagem.
3. *O teto passa a ser do método: 400.000* (`compact_brief.py` `HARD`). Não se apoia mais na janela do mantenedor, que ele definiu para outro fim. 400.000 é `auto`, a janela que a Anthropic ajusta para este modelo por custo e desempenho (`model-config.md` "Compaction near 400K on a 1M model"), então um contexto até ela não é território não testado para o modelo. Entre 250.000 e 400.000 uma execução que escreve enquanto lê (a terceira revisão de intervalo de S2) encontra um checkpoint a cada poucas dezenas de milhares de tokens, então uma compactação no teto, a que pode cortar uma leitura ao meio, torna-se rara.
4. *A configuração do mantenedor.* 300.000 para `claude-opus-5-5` fica: sob esta decisão significa onde o Claude Code começa a consultar o hook para o orquestrador, e seu recurso se o hook quebrar. Os workers mantêm `autoCompactWindow: 250000`, que só a baixa, pelo mesmo papel. Nada do que ele definiu precisa mudar, e definir 1.000.000 só faria o Claude Code consultar o hook tarde demais.
5. *Partes e seus preços.* Um cartão não precisa mais caber em um contexto: como uma compactação num ponto seguro perde só o que está escrito, uma parte é dimensionada pela unidade de trabalho coerente e revisável, e pela linha de relatório de M111, não pela janela. Cada execução nova paga uma base de 60.000 a 100.000, cerca do que custa o recomeço de uma compactação, então nenhuma economiza muito sobre a outra. A próxima chamada de plano que dimensiona partes a aplica.

**Alternativas.**
- *Nenhuma compactação para workers (uma janela perto de 1.000.000).* Abre mão de cerca de 30 a 40% dos tokens de um worker longo, e execuções acima de 400.000 não foram testadas aqui, por um ganho de eficácia que nenhuma contagem ainda mostra sobre uma compactação num ponto seguro.
- *Compactar em todo ponto seguro, seja qual for o tamanho.* A aritmética de custo a favorece a partir de cerca de 150.000, mas toda compactação é uma descontinuidade que a execução precisa atravessar relendo, e nada mostra ainda que isso não custe nada. Torna-se o próximo passo se a contagem de M109 mostrar que compactações em pontos seguros são inofensivas.
- *Manter o teto em 300.000.* Uma das duas compactações de workers medidas sob M110 o atingiu, e uma compactação no teto é a que pode cortar uma leitura.
- *Uma janela de 100.000 para que o hook seja sempre consultado.* Não dá nada sobre 300.000 com um piso de 250.000, e se o hook falhasse em ler uma transcrição a sessão compactaria perto de 100.000.

**Confiança.** Alta no mecanismo (testado, e em uso desde M110). Alta de que a compactação economiza uma grande parte dos tokens de um worker longo. Média no piso de 250.000: é o ponto sem evidência contra, não um mostrado ótimo; E254 e a contagem de M109 dirão se o baixam.

**Reabre.** Uma compactação no teto em mais de uma em cinco (E254); linhas escritas depois de uma compactação em ponto seguro corrigidas com mais frequência do que as de antes (M109); um contexto acima de 400.000 visto degradar as linhas de uma execução.

**Texto que obriga.** `.claude/hooks/compact_brief.py` (`HARD`, sua docstring); [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Compaction" e §8 (o ensaio); [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) (M113 removida). Ledger: E254.

**Conferido contra.** `mirrors/claude-code-docs/en/hooks.md` "PreCompact"; `skills.md` (os comandos embutidos que a ferramenta Skill alcança); `model-config.md` "Set the auto-compact window", "Default auto-compact thresholds", "Compaction near 400K on a 1M model"; `sub-agents.md` "Set the auto-compact window for one subagent"; `prompt-caching.md` "Compacting the conversation". O ensaio: uma sessão `claude -p` em 2.1.339 com um hook bloqueador (seu log e transcrição no diretório de rascunho desta chamada, não guardados). A varredura das transcrições de subagentes (`compact_boundary` `preTokens`, `postTokens`, uso das requisições) e `.scratch/compact-log.jsonl` (3 pontos seguros, 1 teto entre workers; a única compactação do orquestrador num ponto seguro, 282.513).

## 2026-12-24 · A quarta revisão de intervalo de S2 do `ferrum-view`
O consultor, tipo `method`, chamado no limite depois de `S2, render (a), part 4` (9f2c1b7), onde `tools/ledger.py add step` imprimiu a revisão devida em 1.114.858 tokens de execuções de workers desde a terceira. As execuções do período: `input (a)` parte 3 (413.562 contra 228.000), `render (a)` parte 3 (303.164 contra 208.000), `render (a)` parte 4 (398.132 contra 212.000), com M113 entre elas. Q39, uma pergunta de crate que esta revisão toma porque três execuções a tinham resolvido, é decidida em [`docs/decisions/ferrum-view.md`](ferrum-view-ptbr.md) "2026-12-24 · Q39".

**Escapes do período, cada um lido no passo que o fez.**
- *A forma de linha que faltava a Q37* (feita pela minha chamada sobre Q37, 2026-12-20; achada pelo balanço de `render (a)` parte 4). Q37 definiu uma linha como uma pergunta ou uma ordem e exigiu uma para toda unidade que alcança a plataforma por código não portado, e não escreveu forma para uma unidade cujo alcance descartado nada mantido lê. As partes 2 e 3 escreveram cada uma uma linha "None kept" para que a verificação 5 passasse e não disseram nada; a parte 4 disse. A causa é removida por Q39 (uma linha `kept: false`, que a verificação 5 conta à parte e reprova com um id de item). O que as partes 2 e 3 fizeram, moldar uma linha para passar numa verificação sem dizê-lo, é um tipo à parte: a verificação passou e assim escondeu a escolha de todo leitor posterior. É respondido onde obriga uma execução lançada, a definição do `spec-auditor` ("A check is not a schema": uma forma própria da execução escrita para passar numa verificação é levantada como pergunta), já que uma definição é lida em todo lançamento e uma seção de cartão só pela sua execução (M46).
- *Cartão, `webtest-composition.ts:6` define `EDIT_CONTEXT = false`* (registrado contra a seção `input (a)` parte 3 do orquestrador, 943dac2). A seção deu a regra que o plano dá (cada teste um caso do protocolo de D8 onde seu resultado é o que a mudança faz), o que está certo; que os testes rodam o caminho do DOM é um fato do arquivo de testes, que a execução está ali para ler e que o orquestrador nunca lê ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §2). A execução o achou antes de escrever uma linha e escreveu a sonda que a regra pede. É descoberta do worker, não defeito do cartão. Contados como escape de cartão, tais achados se repetiriam em toda execução, e cada repetição reabriria uma correção que não pode existir sem o orquestrador ler fontes. Então §5 agora registra um escape de cartão só onde quem escreveu o cartão detinha o fato (o plano, uma decisão, o comportamento ou a saída de uma ferramenta). A linha fica no ledger como escrita; sob o novo texto não teria sido escrita.
- *Cartão, o parágrafo do runner não dizia que `spec_check` importa o `interp.ts` de um chunk em Node* (achado pelo balanço de `input (b)` parte 1). Um comportamento de ferramenta, que quem escreve detém: um escape de cartão também sob o novo texto, corrigido na sua causa no cabeçalho (bc238c5), de modo que nenhuma execução (b) posterior o encontre. A falha se mostrou de imediato ("KeyboardEvent is not defined").

**A lacuna de M112: os passos de uma cadeia** (balanço de `render (a)` parte 4; `webtest-draw#08`, `#09`). M112 disse que uma linha de teste nomeia os comportamentos "whose result the case's assertions check, not those it only runs through to set up what it checks", e não disse onde cai um passo entre a entrada e o valor afirmado. A execução nomeou os comportamentos de viewport dos quais depende `coordsAtPos(250)` ter uma resposta. A resposta decorre da própria razão de M112: uma ligação só está errada onde um resultado errado do comportamento ainda passaria no teste, já que essa é a ligação que esconde um comportamento não verificado. Então [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4 agora enuncia o teste: na entrada do caso, um valor afirmado é calculado através do comportamento, de modo que um resultado diferente dele faria uma asserção falhar, em qualquer profundidade. A leitura da execução é essa leitura. Nenhuma execução S2 restante escreve linhas de teste; os matchers de S4 que acrescentam comportamentos a linhas anteriores (M112 item 2) a leem dos seus cartões. E253 mede as ligações na implementação.

**Dimensionando as partes restantes, sob M113 item 5.** M113 dimensiona uma parte pela unidade de trabalho coerente e revisável, e pela linha de relatório, não mais pela janela. As partes restantes (`input (b)` partes 2 e 3, `render (b)` partes 1 a 4) são cortadas em fronteiras de arquivo, cada uma um modelo cujas fixtures `spec_check --chunk` confere antes de a parte seguinte estender seu interpretador. Essa é a unidade coerente. Juntá-las economizaria uma base de cerca de 60.000 por junção e daria uma execução de cerca de um milhão de tokens, compactando quatro vezes com a contagem de M109 ainda aberta, e sem a revisão do orquestrador entre partes. Ficam como cortadas. Os valores (b) ficam: as sete execuções (b) depois do piloto chegaram a uma mediana de 1,08 dos seus valores (layer 1,28, view 1,09, tooltip 1,02, extension 1,24, gutter 1,08, motion partes 1 e 2 0,92 e 0,96), dentro de 0,9 a 1,1. As duas execuções em 1,8 eram execuções (a), e nenhuma execução (a) resta neste crate. As quatorze execuções (a) depois do piloto estão numa mediana de 1,38 dos seus valores, e as sete de `input` e `render` em 1,80. Duas causas são visíveis nas linhas do tempo. A leitura de uma parte posterior antes do seu primeiro grupo é de 130.000 a 190.000, onde a base do valor é 38.000. E os tokens de ledger de uma execução compactada carregam o recomeço da compactação. Esse é o fim do reajuste de S2 (E239), não uma mudança agora: uma execução fora da estimativa não reabre nenhum valor (M62), e sob M111 um estouro custa um balanço de cerca de 5.000 tokens na linha de relatório, que as duas execuções deram e que se leu como progredindo. Se `input (b)` parte 1 e a primeira parte `render (b)` chegarem perto das execuções (a) dos mesmos chunks, esse é o termo dos chunks de DOM para o reajuste, não uma parada.

**Expectativas.** E252 revista: as duas execuções (a) depois da mudança compactaram num ponto seguro e não releram nada depois dele, mas suas primeiras linhas vieram em cerca de 154.000 e 187.130, acima dos 150.000 que eu havia fixado sem medir a leitura fixa de uma parte posterior. A ordem fica. E250 parcial: 5 de 6 compactações de workers num ponto seguro, a sexta lançada antes da instrução de checkpoint. Novas: E255 (a regra de escape de cartão e "A check is not a schema"), E256 (Q39). E231, E238 e E239 esperam o fim de S2, E254 e a contagem de M109 o fim de S4.

**Alternativas pesadas.**
- *Deixar Q39 para a chamada antes de S3:* essa chamada tem muitas perguntas e as lê como as de um crate, e os matchers `PRE_Q37` teriam lido três exemplos de uma forma inventada como a convenção.
- *Uma verificação que distinga uma linha "None kept" de uma pergunta:* não existe. Se um alcance descartado alimenta código mantido é uma leitura, então a execução que lê o escreve como dado, e S5 lê as linhas (Q39 item 4).
- *Continuar registrando todo achado de worker como escape de cartão:* a classe cresceria a cada execução sem correção que remova sua causa, e enterraria os escapes de cartão que mostram de fato um erro de quem escreve.
- *Reajustar agora os valores (b) de `render` e `input` pelas razões (a) deles:* a razão (a) de um chunk não é a sua razão (b), as execuções (b) de outros chunks ficam dentro da faixa, e uma estimativa só posiciona a linha de relatório.

**Confiança.** Alta na forma de Q39 e na regra da definição. Alta no critério de cadeia, que é a razão de M112 aplicada. Média na linha da regra de escape de cartão entre um fato que quem escreve detinha e um fato das fontes: a saída de uma ferramenta que o orquestrador poderia ter rodado e não rodou está do lado de quem escreve.

**Reabre.** Um escape de cartão registrado sob o novo texto cujo fato era de uma fonte (E255). Uma linha moldada para passar numa verificação achada em S4 sem uma pergunta da sua execução (E255). A chamada de S5 achando uma unidade `kept: false` cuja resposta código mantido lê (E256).

**Texto que obriga.** [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Stop-loss", o item *progredindo* (o escape de cartão); [`.claude/agents/spec-auditor.md`](../claude/agents/spec-auditor-ptbr.md) ("A check is not a schema"); [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4, o esquema de testes (a cadeia); o texto que obriga de Q39 na sua entrada. Ledger: um escape da classe `decision` (a forma que faltava a Q37), E250 parcial, E252 revista, E255, E256.

**Para o orquestrador.** Releia [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Stop-loss" (o item *progredindo*) antes de registrar o próximo escape de cartão. O cabeçalho S2 (a) do cartão ainda diz que um contexto é compactado "at 300,000"; desde M113 é 400.000. Nenhuma execução (a) resta, mas os matchers de S4 leem seus esquemas: corrija essa frase. Quando escrever as seções dos matchers de S4, leve a elas a forma `kept: false` de `raw/<c>-contracts.jsonl` (Q39) e a frase de cadeia de [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4 para as linhas de teste que estendem. O commit 2d91f49 levou sua linha de escape não commitada do parágrafo do runner (linha 1354 do ledger) com a minha, então seu próximo commit não precisa dela. Dê à linha de passo desta chamada `review=method`.

**Conferido contra.** `sed -n '1340,$p' docs/progress/ledger.jsonl` (as linhas do período) e `python3 tools/ledger.py report ferrum-view`. `python3 tools/ledger.py usage <transcript> --timeline` para agent-a8128d896e60018aa (`render (a)` parte 3: g1 escrito na requisição 39, 137.530, anexado com seu progresso na requisição 44, 154.756) e agent-a17e545027a0e83da (parte 4: a sonda de todo grupo na requisição 48, 155.719; g1 na requisição 55, 187.130; o checkpoint na requisição 84, 266.294; depois da compactação, leituras só das próprias linhas). `.scratch/compact-log.jsonl`, decisões allow dos agentes a7268db7ad394304e (272.034), a8128d896e60018aa (256.662), a17e545027a0e83da (266.294), a118b083482e2f640 (292.172). `git show 943dac2` (a seção `input (a)` parte 3). `docs/parity/ferrum-view/raw/render-tests.jsonl` linhas `webtest-draw#08` e `#09`. A tabela S2 de `docs/parity/ferrum-view/plan.md` para os valores contra os quais se toma cada razão. `python3 .claude/hooks/guard.py paths consultant` em todo caminho escrito: 0 fora.

## 2026-12-24 · A quinta revisão de intervalo de S2 do `ferrum-view`; M114
O consultor, tipo `method`, chamado no limite depois de `S2, input (b), part 2` (e231986), onde `tools/ledger.py add step` imprimiu a revisão devida em 1.370.007 tokens de execuções de workers desde a quarta. As execuções do período: `input (b)` parte 1 (509.440 contra 320.000), `render (b)` parte 1 (381.934 contra 217.000), `input (b)` parte 2 (478.633 contra 326.000). `render (b)` parte 2 roda durante esta chamada.

**M114: uma posição que o cm6 entrega a uma função que o programa fornece.** [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §5 item 3 sempre pediu uma linha de posições para toda posição que passa entre o programa e o cm6, "results and callback arguments included", e §4 deu a `where` só `arg` e `result`. Então seis linhas de `view` e `input` escreveram "callback", que nenhuma verificação lê, e `gutter` (duas linhas) e `render` parte 1 (uma) escreveram "result", o que faz `tools/chunk_checks.py` vigiar o valor de retorno do op, uma função, de que `collectNumbers` não lê nada. De um modo ou de outro essas posições estavam em nenhuma verificação, e os comportamentos cujas saídas as guardam não eram obrigados a uma entrada astral. São os valores que um cliente do Ferrum recebe (intervalos de viewport, intervalos de linha, cabeças de seleção), onde acontece a conversão de D1, e um replayer de fixtures os converte por essas linhas (§4: "It is what the replayer converts positions through"). Uma lacuna ali passa em silêncio por toda verificação e pela conformidade, então é decidida agora, antes de as partes restantes escreverem mais delas.

*Decidido.* `where` ganha um terceiro valor, `callback`: um número que o cm6 passa a uma função que o op faz, ou que a função lê do que o cm6 lhe passa, que chega à saída por aquilo que a função registra. Uma posição que tal função devolve ao cm6 é `arg`, já que entra no cm6 como dado do programa. A função entrega cada tal número a `Program.passed(op, value)` (`tools/cm6/program.ts`, novo) onde o registra. `passed` devolve o valor, e coleta seus números nos números vigiados da execução quando o op é vigiado. A verificação 2 de `chunk_checks.py` vigia os ops das linhas `callback` como vigia os das linhas `result`. O esquema, o cabeçalho S2 (b) do cartão (que `input (b)` parte 3 e `render` partes 3 e 4 leem), o parágrafo T3 do plano e a linha de [`tools/README.md`](../../tools/README-ptbr.md) dizem isso. Linhas e sites escritos antes desta decisão são levados à forma pelo matcher de S4 de cada chunk, que já escreve as linhas de fixtures e posições que uma execução mostra faltar. As de `render` (b) parte 2 estão entre elas, já que foi lançada antes. As de `gutter` foram levadas a ela aqui, como ensaio da ferramenta.

*Ensaio* (M105: uma referência que não compartilha nenhuma das entradas da ferramenta). Em `gutter`, com `fn.lineMarker` e `fn.widgetMarker` entregando `[line.from, line.to]` e `[b.from, b.to]` a `passed` e suas duas linhas reetiquetadas `callback`, a referência foi uma leitura só de `fixtures/gutter.jsonl`: as fixtures cujas saídas guardam uma entrada `["lineMarker", from, to, …]` ou `["widgetMarker", name, from, to, …]` (7 de 192: F0029 a F0032, F0045, F0046, F0048). Antes da mudança, 32 fixtures eram posicionais e F0029 a F0032 e F0045 não eram. Depois dela, 40 eram, as 7 da referência entre elas. As outras três novas (F0038 a F0040) dão como saída uma contagem igual a uma posição, a coincidência de Q30. 28 comportamentos sinalizados viraram 31, e os três novos não têm fixture astral (`view.defaults.B1`, `view.gutterView.updateGutters.B1`, `view.GutterConfig.lineMarkerChange.B1`), então a lacuna era real e `spec_check --chunk gutter` reprova neles até o matcher de `gutter`. `spec_check --chunk gutter`: 192 reproduzidas, 0 saídas diferem, regenerado idêntico, então `passed` não muda nenhuma saída. A mesma leitura achou o id de marcador `"L" + line.from` (`oracle/cm6/gutter/interp.ts`, `fn.lineMarker`), uma posição dentro de uma string, que nenhuma linha de posições pode converter. O cartão agora diz que uma posição chega à saída como número, e o matcher de `gutter` muda esse id. Um replayer o teria mostrado como uma fixture astral que falha, então não era um erro silencioso.

*Alternativas.* Um caminho de campo em cada linha que a verificação siga nos logs: removeria também as coincidências de Q30, mas um caminho obsoleto ou errado tira uma posição real da verificação em silêncio, que é a razão de Q30 contra ele. Vigiar os ops que leem um log (`log.take`): todo número de todo log, geometria incluída, seria casado, com muito mais coincidências, e a verificação ainda não saberia qual função do op o escreveu. Reetiquetar as linhas `result` e deixar a verificação como estava: a verificação vigiaria uma função e não veria nada, como as linhas de `gutter` mostraram.

**Escapes do período, cada um lido no passo que o fez.**
- *Lacuna de verificação, média: posições entregues a funções de cliente em nenhuma verificação* (feita pelo esquema de posições de [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4, que mantenho, contra o próprio §5 item 3; achada pelo balanço de `render (b)` parte 1, M114). Corrigida na sua causa acima. Gravidade média: oculta, e achada antes de qualquer implementação ler as linhas.
- *Ferramenta, baixa: os ops de navegador `input.wheel` e `input.touch` acrescentados a `tools/cm6/page.ts` (6511c39, o orquestrador) sem os cabeçalhos dos chunks de navegador que os nomeiam*. Todo chunk de navegador cujo cabeçalho de interpretador não nomeava os dois reprovou em "ops not named in the header" de `spec_check` desde então. Só `view`, `input` e `render` tinham sido conferidos desde então, e seus cabeçalhos os nomeavam. Achado aqui, por `spec_check --chunk gutter`. A causa é a convenção de que cada chunk nomeia no próprio cabeçalho os ops que a página registra para todo chunk, então um op novo de página quebra todo chunk. `tools/cm6/replay.ts` agora aceita um op de navegador nomeado no cabeçalho de `page.ts`, onde cada um é documentado uma vez, e o cabeçalho de `page.ts` diz isso. Depois da correção, gutter: "not named in the header 0".
- *Cartão, baixo: `spec_check` importa `interp.ts` em Node* (bc238c5). Registrado pelo orquestrador, corrigido na sua causa.

**As execuções (b) dos chunks de DOM contra seus valores.** 1,59, 1,76 e 1,47, uma mediana de 1,59. A quarta revisão tinha dito que se as primeiras execuções (b) de `input` e `render` chegassem perto das execuções (a) desses chunks (uma mediana de 1,80), esse seria o termo dos chunks de DOM para o reajuste de S2, não uma parada. Foi o que aconteceu. Para onde foram os tokens, lido na linha do tempo de `render (b)` parte 1: um contexto de 185.000 antes da requisição que escreveu seu interpretador (requisição 46 em 199.066, os 95 ops da parte 1), boa parte interpretadores e geradores de outros chunks lidos como modelos (os de `input`, os de `gutter`, o `gen-2.ts` de `view`), e `tools/cm6/program.ts`, `page.ts` e `browser.ts`. O termo de escrita do valor é 400 por comportamento, e essas execuções escreveram muitas fixtures e ops por comportamento (`input` parte 2: 316 fixtures para 87 comportamentos). Duas execuções passaram da sua linha de relatório. Cada balanço nomeou causas de cartão, uma corrigida (bc238c5) e uma levantada como M114. É para isso que serve a linha, então movê-la para depois reajustando as três partes restantes teria custado os dois achados. *Decidido:* os valores e cortes das partes restantes ficam. O reajuste, com um termo de DOM a partir de fixtures e ops por comportamento, é feito no fim de S2 com todas as execuções (b) de `input` e `render` (E239). As coincidências de Q30 também ficam: `input` parte 1 as encontrou com 21 reexecuções de texto misto. Excluir números pequenos do casamento foi pesado e rejeitado. Um comportamento que dá como saída a posição 0 na sua fixture ASCII ainda produz posições, e sua fixture astral é onde a unidade se mostra.

**Expectativas.** E239 parcial (as três execuções acima). E250 parcial: 7 de 8 compactações de workers num ponto seguro desde M110, a oitava lançada antes da instrução. E251 parcial: dois balanços, cada um nomeando uma causa de cartão, retomados em cerca de 16.000 e 53.000 de execução adicional, cada trecho escrevendo seus itens restantes. E254 parcial: as cinco compactações registradas depois de M113 todas num ponto seguro, o maior contexto 292.172. Nova: E257 (M114).

**Confiança.** Alta na forma de M114: é o esquema que o brief já implicava, e o ensaio mostra a verificação vendo exatamente o que uma leitura das saídas vê. Alta na correção do cabeçalho. Média em manter os valores: apoia-se em os balanços da linha de relatório terem sido produtivos em duas de duas execuções.

**Reabre.** Uma linha `callback` achada em S4 cujo interpretador do op nunca entrega seu campo a `passed`, ou uma linha `result` num op que devolve uma função (E257). Uma linha de relatório que dispara numa execução sem nada a relatar.

**Texto que obriga.** [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4 (`where`); `tools/cm6/program.ts` (`Program.passed`, `Language.watched`); `tools/chunk_checks.py` (verificação 2 e sua docstring); `tools/cm6/replay.ts` e `tools/cm6/page.ts` (o cabeçalho dos ops de navegador); [`tools/README.md`](../../tools/README-ptbr.md) (a linha de `chunk_checks.py`); `docs/parity/ferrum-view/plan.md` "S2: the chunks" (as classes de texto) e "S4: what changes for this crate" (o trabalho de M114 do matcher); `docs/parity/ferrum-view/cards/spec-auditor.md`, o cabeçalho S2 (b); `docs/parity/ferrum-view/oracle/cm6/gutter/interp.ts` e `raw/gutter-positions.jsonl` (o ensaio, mantido). [`docs/workflow/questions.md`](../workflow/questions-ptbr.md): M114 removida. Ledger: dois escapes, E239, E250, E251 e E254 parciais, E257.

**Para o orquestrador.** Releia o cabeçalho S2 (b) do cartão (a frase das posições) antes de lançar `input (b)` parte 3. Sua seção não precisa de mais nada: seu `spec_check --chunk input` não vê sinalização nova até o matcher de `input` acrescentar `passed` a `ext.clipFilter`. Quando `render (b)` parte 2 relatar, integre suas linhas de callback como estão. Escreva a forma de M114 nas seções de `render (b)` parte 3 e parte 4 só pelo cabeçalho que elas leem. `spec_check --chunk gutter` agora reprova em três comportamentos até o matcher de S4 de `gutter`, por desenho. Dê à linha de passo desta chamada `review=method`.

**Conferido contra.** `sed -n '1359,$p' docs/progress/ledger.jsonl` (as linhas do período); `python3 tools/ledger.py report ferrum-view`; `python3 tools/ledger.py usage <transcript> --timeline` para agent-a94ba288be3c67bf9 (`render (b)` parte 1). A transcrição de agent-a118b083482e2f640 (`input (b)` parte 1, seu balanço sobre as coincidências: "small numbers (0, 1, 2)"). `.scratch/compact-log.jsonl` (decisões depois de 2026-12-24T12: 113 block, 5 allow: safe point, o maior 292.172). `tools/chunk_checks.py` `text_classes` e `returned`, `tools/cm6/program.ts` `Program.op`, `collectNumbers` e `Language.evaluation`, `tools/cm6/replay.ts` `chunkReport` (`opsNotInHeader`), `tools/cm6/page.ts` `browserOps`, todos lidos antes de mudá-los. As execuções do ensaio: `chunk_checks.text_classes` em `gutter` antes e depois (conjuntos no diretório de rascunho desta chamada), o script de referência sobre `fixtures/gutter.jsonl`, e `python3 tools/spec_check.py ferrum-view --chunk gutter` duas vezes (antes e depois da correção do cabeçalho: "regenerated gutter: identical", "0 outputs differ", depois "not named in the header 0"). `grep` de `where` em `tools/` (só `chunk_checks.py` o lê). `python3 .claude/hooks/guard.py paths consultant` em todo caminho escrito: 0 fora.

## 2026-12-24 · Q40 e M115: um estado de página que o cm6 lê é definido pelo runner, e um comportamento só em parte alcançado nomeia o que deixa

O consultor, tipo `question ferrum-view`, conduzindo a revisão do método devida depois de `S2, render (b), part 4`. Q40 (`docs/parity/ferrum-view/questions.md`, levantada pelo orquestrador) e M115 ([`docs/workflow/questions.md`](../workflow/questions-ptbr.md)) vieram dos relatórios de `input (b)` parte 3 e `render (b)` parte 4, e uma resposta resolve as duas.

**As perguntas.** Q40: branches que o cm6 toma no Android (`EditContextManager`, construído só quando `window.EditContext && browser.android`, `mirrors/cm6/view/src/domobserver.ts:87`; o branch Android de `applyDOMChangeInner`, `domchange.ts:193`) e sob um viewport visual menor que a janela (`docview.ts:559`) não receberam valor de referência: 19 linhas de `input` guardam só um `golden_note`, e `view.DocView.scrollIntoView.render.B6` de `render` tem fixtures que nunca alcançam o lado verdadeiro. M115: um comportamento alcançado só em alguns branches foi escrito em duas formas por duas execuções de um mesmo cartão, fixtures com uma nota nomeando o resto (`input`) e só fixtures (`render`).

**Decidido.**
1. *Um estado da página que o cm6 lê é definido, não anotado.* [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §5 item 3 já permitia um `golden_note` só "for what no run of the page can produce", e `docs/parity/ferrum-view/plan.md` S2 já dizia que "no `golden_note` stands for a gap of the tools at S3". Um user agent, `navigator.vendor`, um viewport visual, o tamanho de uma janela são o que o runner pode definir (`Emulation.setUserAgentOverride` já é como `PLATFORMS` em `tools/cm6/browser.ts:48-55` define três plataformas; a execução de `layer` definiu o vendor do iOS com um script antes do carregamento, `docs/parity/ferrum-view/oracle/cm6/layer/probe-ios-shim.ts`). Então essas notas valem por uma lacuna das ferramentas, que a regra em vigor já exclui; o que faltava era uma frase que o diga e o suporte do runner. §5 item 3 agora a diz; a propriedade 6 de `plan.md` "The browser" agora cobre cada valor de uma flag de `browser.ts` que um branch no escopo lê, um op de viewport visual e um op de redimensionamento; uma nota nesse fundamento deve citar a execução que tentou e falhou.
2. *Um comportamento só em parte alcançado mantém os dois campos.* Suas fixtures ficam, e seu `golden_note` nomeia cada branch não alcançado como `` `<file>:<line>` `` com o porquê de nenhuma execução o alcançar (a forma de `input`). A forma de `render` esconde a lacuna de todos que leem a linha; a de `input` a mostra. `tools/spec_check.py` tomará tal nota como a razão que um site de cobertura deve (§8 item 1), de modo que a razão é escrita uma vez, na linha que o test writer de S3 e a conformidade leem, e não de novo em `verification.md`.
3. *Quem o faz.* Um passo T7 (orquestrador, depois de S3, antes de S4) alarga o runner e muda `spec_check` (uma nota aceita como a razão de um site; `--chunk` imprime os sites não alcançados do chunk que não têm nem nota nem entrada); o matcher de S4 de cada chunk dá fixtures aos comportamentos cujas notas se apoiam num estado que T7 torna definível e aos sites que sua lista mostra, e estreita ou remove as notas que suas fixtures respondem.

**Por que importa, e para quem.** D8 (`.claude/rules/decisions.md`) põe a semântica de entrada no núcleo do Ferrum com um protocolo de entrada de texto moldado como EditContext e o mapeamento Android sob uma flag que a superfície dá. `EditContextManager` é a implementação própria do cm6 dessa forma: suas linhas são o mais perto que o cm6 chega do protocolo que o núcleo do Ferrum deve dar, e só com uma nota seus valores esperados viriam das asserções de teste do cm6, que o autor de Q40 não achou para elas. Um valor de referência faltando ali é o tipo oculto de erro: a conformidade compara com a especificação, e um comportamento sem valor esperado passa seja o que o Ferrum fizer. O mesmo vale, com menos peso, para os branches de iOS, Firefox e Safari e a rolagem do teclado na tela, que as superfícies desktop do primeiro consumidor não tomam mas uma superfície móvel ou web posterior toma.

**O que significa uma fixture sob uma flag falsificada.** Uma página neste Chromium que diz ser Android roda os branches Android do cm6 contra o DOM do Chromium, não o do Android. Isso não é um limite para o Ferrum: a fixture registra o que o cm6 calcula a partir da flag e dos eventos que recebe, e o núcleo do Ferrum calcula a partir de uma flag que sua superfície dá (D8) e do fake de layout construído das métricas desta página (propriedade 2), nunca de um DOM Android real. O que nenhuma página aqui dá (o método de entrada real do Android, eventos `Input` que o Chromium não enviaria a um `EditContext`) continua sendo uma nota, citando a execução.

**Alternativas.** *Manter as notas e tomar valores esperados dos testes do cm6*: a regra em vigor já a rejeita para uma lacuna de ferramentas, e para `EditContextManager` deixa o núcleo de D8 sem valores. *Uma execução de fixtures própria por chunk antes de S4*: uma execução nova por chunk relê o interpretador e o cartão do chunk, que cada matcher lê de qualquer modo, e o matcher já lê todo comportamento só com nota contra o código do cm6 (`plan.md` S4). *A forma de `render`, só a cobertura mostrando a lacuna*: a cobertura é do pacote inteiro e vem no item 1 de S4; até lá, e para qualquer leitor da linha, a lacuna é silenciosa. *Razões só em `verification.md`*: dois lugares para uma razão, e o que o test writer não lê.

**Confiança.** Alta na regra: é a leitura que o brief e o plano já tinham, explicitada. Média de que todo estado possa ser definido: se uma atualização de texto alcança `EditContextManager` pelo domínio `Input` ou por um `TextUpdateEvent` despachado, e qual emulação encolhe o viewport visual, são ensaio de T7 para mostrar; um estado que ele não consegue definir mantém sua nota com a execução citada, que é a regra funcionando, não falhando.

**Reabre.** Um ensaio de T7 que mostre que um estado não pode ser definido (a nota daquele branch se mantém). Uma fixture de um matcher sob android cuja saída difira do que uma asserção de teste do cm6 no mesmo caminho espera (significaria que a página falsificada não é o caminho Android do cm6).

**Texto que obriga.** [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §5 item 3 e §8 item 1; `docs/parity/ferrum-view/plan.md` "The browser" propriedade 6, o passo T7, "S4: what changes for this crate" (o matcher) e o valor de S4; `docs/parity/ferrum-view/cards/spec-auditor.md` S2 (b) (a forma da nota).

**Conferido contra.** `tools/spec_check.py:578-607` (o bloco de cobertura: sites por `file:line` e tipo, a busca em `## Coverage` por `file:line` entre crases, que T7 estende às notas); `tools/cm6/browser.ts:48-55` (`PLATFORMS`, `UA`, lidos em 2026-12-24); `mirrors/cm6/view/src/browser.ts` inteiro (as flags e os campos que cada uma lê: `userAgent`, `platform`, `vendor`, `maxTouchPoints`, `documentElement.style`); as linhas com nota de referência de todo `raw/<chunk>-behaviors.jsonl`, listadas por uma varredura das suas notas em 2026-12-24 (input 31, layer 5, view 5, tooltip 3, render 2, motion 1, extension 1, das quais toda linha que nomeia android, iOS, Firefox, Safari ou um redimensionamento está na lista do matcher); `python3 .claude/hooks/guard.py paths consultant` nos caminhos do plano, cartão, brief e ferramentas (0 fora). Os fatos do ensaio (o Chromium 156 aqui dá a `window.EditContext` uma função e a `visualViewport` um objeto) são a sonda de Q40, não minha; o ensaio de T7 os roda de novo.

## 2026-12-24 · A sexta revisão de intervalo de S2 do `ferrum-view`, no fim de S2
O consultor, tipo `question ferrum-view` conduzindo a revisão do método, chamado no limite depois de `S2, render (b), part 4` (7513e6e), onde `tools/ledger.py add step` imprimiu a revisão devida em 1.042.395 tokens de execuções de workers desde a quinta. As execuções do período: `render (b)` parte 3 (303.881, 0,98 da sua estimativa), `input (b)` parte 3 (410.689, 1,43), `render (b)` parte 4 (327.825, 1,12). Nenhuma alcançou sua linha de relatório; cada uma compactou uma vez, num ponto seguro (M110, M113). S2 está completa com elas.

**Para onde foram os tokens.** `input (b)` parte 3 escreveu 314 fixtures para 75 comportamentos (sua nota), cerca de quatro por comportamento, a taxa que pôs as execuções (b) dos chunks de DOM acima de seus valores desde a parte 1; as duas execuções de `render` chegaram perto dos seus. Nada no período releu o que uma execução tinha lido, e nenhuma execução parou na sua linha de relatório. Os tokens foram para fixtures, que é para o que o passo serve.

**Defeitos do período, cada um rastreado até o passo que o fez.**
- *Cartão, médio: um comportamento só em parte alcançado em duas formas* (M115). Feito pelo cartão de S2 e por `specification.md` §5 item 3, que falavam de um comportamento todo alcançado ou todo não alcançado; achado pelo orquestrador em dois relatórios. Corrigido na sua causa em "Q40 e M115" deste dia.
- *Plano, médio: um estado de página que o cm6 lê anotado como algo que nenhuma execução pode produzir* (Q40). Feito pela minha propriedade 6 do plano do `ferrum-view`, escrita a partir dos branches que eu tinha em vista (os três keymaps desktop), não de toda flag de `browser.ts` que um branch no escopo lê; a própria regra do plano contra uma lacuna de ferramentas em S3 foi aplicada só a ops que um cartão nomeia. Achado pelo orquestrador. Corrigido na sua causa na mesma entrada. A classe repete a forma dos ops de wheel e touch do piloto (um op que a página não tinha virou uma nota), que M108 respondeu para ops que um cartão nomeia; desta vez a resposta é a geral: um estado que o runner pode definir nunca é uma razão, e a cobertura, não uma leitura, mostra o que resta.

**A parte determinada por dados.** Quais branches nenhuma fixture alcança é um join da cobertura do V8 com os comportamentos, não uma leitura: T7 dá a `spec_check --chunk` essa impressão, e um `golden_note` que nomeia um site como `file:line` passa a ser a razão do site, de modo que os matchers de S4 partem de uma lista em vez do texto de cada linha, e a razão é escrita uma vez.

**S2 contra seus valores (E239, refutada).** As execuções depois do piloto: (a) mediana 1,38, (b) mediana 1,105. Divididas por tipo de chunk, o reajuste se sustentou onde foi ajustado (sem DOM: (a) 1,16, (b) 1,08) e errou os chunks de DOM ((a) 1,80, (b) 1,43), cujo código e fixtures por comportamento atrás de flags de navegador o piloto (`decoration`, `heights`) não mostrou. S2 está pronta, então a lição vai para onde ainda orça trabalho: os matchers de S4 de `render` e `input` tomam 1,3, a mediana (b) de DOM sobre as dos outros (E259); seus listers são orçados pela leitura medida das execuções (a), que já a carrega. Para um crate posterior cujos chunks se dividam assim, o piloto guarda um chunk de cada tipo.

**Expectativas.** E231 confirmada (175 entradas de skeleton, 0 numa unidade `DROP`). E236 confirmada. E238 confirmada (`spec_check --chunk decoration`: 333 reproduzidas, 0 diferem, regenerado idêntico, a fixture de timeout presente). E239 refutada, como acima. E242 refutada na sua segunda metade (notas sobre estados que a página não tinha valiam em S3), substituída por E258. E247 confirmada. E249 parcial (nenhuma linha com lista vazia; a parte do delta aberta). Novas: E258 (Q40 e M115), E259 (o fator de DOM dos matchers de S4).

**Confiança.** Alta na classificação dos dois defeitos: os textos que os fizeram estão citados. Média no fator 1,3: uma razão de medianas de sete execuções cada, para um passo (o matcher) cujo trabalho difere do de uma execução (b).

**Reabre.** Os matchers de S4 de `render` e `input` acima de 1,15 dos valores orçados com o fator, ou os dos outros abaixo de 0,9.

**Texto que obriga.** `docs/parity/ferrum-view/plan.md` (o valor de S4); as linhas do ledger (dois escapes, sete resultados, E258, E259).

**Conferido contra.** `python3 tools/ledger.py report ferrum-view`; as linhas de passo de S2 de `docs/progress/ledger.jsonl` e as razões das suas notas, lidas por um script em 2026-12-24 (as medianas acima recalculadas delas, uma continuação com sua execução parada); `python3 tools/spec_check.py ferrum-view --chunk decoration` rodado em 2026-12-24 para E238; o join de skeleton para E231 rodado sobre `raw/*-skeleton.jsonl`, `raw/functions.jsonl`, `raw/units.jsonl`; `python3 tools/spec_check.py ferrum-view --no-run` para E236 e E249.

## 2026-12-24 · A primeira revisão de intervalo de S4 do `ferrum-view`
O consultor, tipo `method`, chamado no limite depois de `S4, input lister, part 2`, onde `tools/ledger.py add step` imprimiu a revisão devida em 1.470.658 tokens de execuções de workers desde a sexta revisão de S2. As execuções do período: S3 e T7 (orquestrador, não medidos), oito listers cegos (decoration 158.368, 1,06 da sua estimativa; heights 134.755, 0,54; layer 117.596, 0,87; view 148.988, 0,89; render parte 1 190.168, 1,71; input parte 1 127.107, 0,68; render parte 2 147.305, 0,89; input parte 2 151.775, 1,07) e o matcher de layer (294.596, 1,09). O matcher de decoration estava rodando, além da sua linha de relatório, e não é julgado aqui.

**Para onde foram os tokens.** 1.176.062 aos listers, 294.596 ao único matcher integrado. A mediana dos listers é 0,89 dos seus valores, então a regra deles se sustenta; o 1,71 de render parte 1 é o único ponto fora da curva, e sua causa está rastreada (seu balanço: o cartão não nomeava espelho para `style-mod` e `@codemirror/state`, que ele procurou), corrigida no cartão. Contra S2 (a) nos mesmos chunks os listers custam 0,47 da execução mediana (E228, parcial: esperava-se 0,6 no máximo). O matcher de layer resolveu 55 entradas: 28 por fixtures que já existiam, 27 por novas, nenhum comportamento novo, nenhuma entrada errada, dois textos corrigidos.

**O que um leitor recuperou que uma ferramenta poderia juntar.** Dois lugares onde um matcher reconstruiu lendo o que os dados já guardavam, cada um achado pelas notas das execuções e medido nos arquivos commitados:
- *As dimensões do pareamento eram agrupadas por item, e os comportamentos que rodam a linha de uma dimensão são muitas vezes de outro item.* A regra do lister põe uma unidade sem linha própria sob o item cujo resultado ela calcula, e as execuções (a) de S2 arquivaram os comportamentos da mesma unidade sob o item que julgavam; os dois não precisam concordar. Juntado sobre `raw/functions.jsonl` (a menor unidade que guarda a linha `cm6` de cada dimensão, e os comportamentos de qualquer chunk com um intervalo de no máximo 3 linhas que a toque ou um dentro dela), as dimensões em que nenhum comportamento do seu item cita a unidade enquanto o de outro item cita são 14 de 90 em `decoration`, 37 de 82 em `heights`, 8 de 38 em `layer`, 20 de 80 em `view`, 20 de 49 em `render`, 34 de 102 em `input`. Os matchers de layer e decoration compensaram lendo: suas entradas `settled` nomeiam comportamentos de outros chunks (`view.EditorView.coordsAtPos.B2`, `view.baseTheme.B1`), e a seção de render parte 2 disse ao seu matcher para ler também os comportamentos da unidade. Um matcher que lesse só a lista impressa veria fixtures que cruzam uma dimensão em outro código e poderia resolvê-la como cruzada: um erro que ninguém veria. **Mudado:** `tools/blind_pair.py` (ii) imprime, por dimensão, primeiro os comportamentos de qualquer item que citem a unidade que guarda sua linha (nomeados por arquivo, linha e símbolo), depois os outros comportamentos do item; `--check` e `--settled` não mudam. Ensaiado em `render`: a dimensão de `view.cm6.295` em `buildtile.ts:432-434` agora lista `view.TileUpdate.run.render.B1` a `B3` (item `view.cm6.014`), que o agrupamento por item deixava de fora; `--settled` em `layer` passa como antes; 11 dimensões de `render` e `input` cujas linhas estão em `@codemirror/state` (fora de `raw/functions.jsonl`) não imprimem unidade e imprimem os comportamentos do item, como antes. O defeito é do plano: seu parágrafo "The pairing" dizia "per item", que escrevi sem juntá-lo com a regra do lister que põe unidades por resultado (escape, classe `plan`).
- *O alcance de um site de cobertura por um matcher era lido do seu relatório, não da sua execução.* `spec_check --chunk` imprimia os sites devidos do `raw/coverage.jsonl` commitado, que só a execução completa reescreve, então o cartão mandava o matcher nomear no relatório a fixture que alcança cada site (o escape do orquestrador da classe `card`, um guarda). Mas uma execução `--chunk` já mede a cobertura do chunk. **Mudado:** `tools/spec_check.py` com `--chunk` e uma execução tira da lista devida cada site num arquivo que a cobertura da sua execução guarda onde ela não deixa nenhum site, e diz quantos. Ensaiado: `--chunk layer` imprime 0, "less the 12 this run reaches", os 12 que o matcher de layer relatou alcançar com F0244-F0257 e F0286-F0289; o controle, `--chunk heights`, cujas fixtures a execução completa de T7 já mediu, imprime 14 "less the 0 this run reaches", a contagem de T7 para o chunk. A instrução do cartão de nomear a fixture torna-se desnecessária; o orquestrador a remove, já que o cartão guarda sua integração não commitada do matcher de decoration.

**Escapes de cartão (E255, parcial).** Os quatro do período nomeiam cada um um fato de uma ferramenta ou do método que quem escreveu o cartão detinha (as colunas do impressor, o caminho das perguntas das seções de S2, o alcance de `--scope` para `render`, de onde vem a cobertura de `--chunk`), então a primeira metade de E255 se sustenta até aqui. Seis dos doze escapes de cartão do crate compartilham uma causa: uma seção descreveu uma saída, ou a preparação de um arquivo, sem a execução que a mostra. Cada um custou algumas requisições e foi achado pelos relatórios das próprias execuções, que é o ciclo de [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 funcionando, mas quatro listers lançados de uma vez encontraram o defeito do impressor quatro vezes. **Mudado:** uma linha em [`.claude/skills/ferrum-run/notes.md`](../claude/skills/ferrum-run/notes-ptbr.md): antes do primeiro lançamento de uma seção de um tipo novo, o orquestrador roda todo comando que a seção manda seu worker rodar primeiro, para uma unidade e para cada unidade diferente dela, e lê a saída contra o que a seção diz dela.

**O que não é mudado.** As regras de lister e matcher (nenhum reajuste dentro de um passo: o fim da etapa reajusta pela mediana); as perguntas dos listers, que o orquestrador anexa ao arquivo do chunk e que vão para `questions.md` no join (duas delas mostradas por uma execução do cm6, input-q17 e render-q16, como um lister pode quando a fonte não resolve um resultado); os matchers já rodados, cujas entradas `settled` se apoiam em execuções. Se o item 2 nesta forma se paga (layer: nenhum comportamento novo em 55 entradas) é lido no fim de S4 sobre todos os chunks, não a partir de um: uma verificação que não acha nada num chunk que S2 deixou completo é o resultado desejado, e só a contagem sobre dez chunks pode dizer se uma lista mais barata (as dimensões que uma ferramenta pode imprimir do skeleton e do que a plataforma lê) daria o mesmo.

**Expectativas.** E228 parcial (0,47). E255 parcial (quatro de quatro escapes de cartão nomeiam um fato detido). Novas: E261 (o agrupamento de unidades), E262 (o rendimento do item 2, lido no fim de S4).

**Confiança.** Alta nas duas mudanças de ferramenta: cada uma substitui uma leitura por um join cujas entradas estão commitadas, ensaiado em dados reais, e deixa as verificações que não toca como estavam. Média na linha de notas: teria pego quatro dos seis, não o caminho das perguntas nem a preparação de um arquivo de testes.

**Reabre.** Uma dimensão que um matcher posterior resolva errado porque um comportamento que cita sua unidade foi listado e mal lido (o agrupamento então engana em vez de ajudar); uma execução `--chunk` que tire um site que a execução completa então relata como não alcançado.

**Texto que obriga.** `tools/blind_pair.py`, `tools/spec_check.py` e suas linhas em [`tools/README.md`](../../tools/README-ptbr.md); `docs/parity/ferrum-view/plan.md` "S4: what changes for this crate", o parágrafo "The pairing"; [`.claude/skills/ferrum-run/notes.md`](../claude/skills/ferrum-run/notes-ptbr.md), sua última linha; as linhas do ledger (um escape, dois resultados, E261, E262).

**Conferido contra.** `tools/blind_pair.py` `pair` e `settled_check`, e `tools/chunk_checks.py` `ranges`, lidos antes da mudança; as contagens de dimensões acima de um script sobre `raw/<c>-blind.jsonl`, todo `raw/<c>-behaviors.jsonl` e `raw/functions.jsonl` em 948e9be com as escritas não commitadas do matcher de decoration; `tools/spec_check.py` `main`, seu bloco de cobertura (o relatório de uma execução `--chunk`, escrito no arquivo commitado só sem `--chunk`) e a lista devida; `python3 tools/spec_check.py ferrum-view --chunk layer` e `--chunk heights` rodados em 2026-12-24 depois da mudança; `python3 tools/blind_pair.py ferrum-view render`, `input` e `layer --settled` depois dela; as linhas de passo de S4 de `docs/progress/ledger.jsonl` para as razões, e as linhas S2 (a) para E228.

## 2026-12-25 · M116 · As linhas de um worker retomado são definidas pelo vigia a partir de sua própria medida
O consultor, tipo `method`, na segunda revisão de intervalo de S4 do `ferrum-view`.

**Pergunta.** Depois de uma retomada numa linha de relatório, `--report <seu tamanho + 0.5 e> --stop <seu tamanho + e>` era lido de dois modos: o contexto da última requisição da execução (`ledger.py usage --timeline`) ou o tamanho do vigia, que soma toda queda do contexto, isto é, o que uma compactação descartou (`tools/ledger.py` `sizes`, M60). O matcher de `view` foi retomado a partir do primeiro (179.166) quando o segundo era 462.000; sua flag foi escrita na primeira requisição e ele parou 25.000 tokens depois com suas linhas sem escrever (W95).

**Decisão.** "Seu tamanho" é o do vigia: a medida que o ledger registra, que o vigia compara, e em que o "0.5 e a mais" de M111 é contado. O número não é mais lido por ninguém: `python3 tools/ledger.py watch <agent id> --estimate <e> --resume` lê o tamanho do worker na sua transcrição quando inicia e define `--report` nesse tamanho mais 0.5 e e `--stop` nele mais e, imprimindo os dois. Um `--report` explícito igual ou abaixo do tamanho continua recusado (o guarda de 0a2600f), e sua mensagem agora nomeia `--resume`. [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Stop-loss" e [`.claude/skills/ferrum-run/SKILL.md`](../claude/skills/ferrum-run/SKILL-ptbr.md) item 7 nomeiam o comando em vez da aritmética.

**Por quê.** O escape foi um número calculado à mão a partir de um de dois números que as ferramentas imprimem. Um guarda para o número errado depois de digitado; uma ferramenta que calcula as linhas remove o passo em que foi digitado, que é a causa (README §7 item 1). Só o contexto seria a medida errada mesmo se lida de forma consistente: para uma execução que compactou ele fica abaixo do que a execução leu, então o extra que M111 permite seria contado a partir de um número que o ledger nunca registra, e toda retomada de uma execução longa (cada uma compacta sob M113) receberia linhas que o vigia cruza de imediato.

**Alternativas.** Escrever na skill e no README qual número se quer dizer: ainda é aritmética à mão, e o texto de uma skill só alcança um orquestrador em execução na sua próxima invocação (M46); a ferramenta o alcança na sua próxima chamada. Medir as linhas a partir do contexto e mudar o vigia para comparar contextos: faria a medida do vigia diferir da do ledger, em que toda estimativa e razão estão.

**Confiança.** Alta: a mudança substitui um cálculo à mão pelo mesmo cálculo na ferramenta, na medida que toda outra grandeza usa.

**Reabre.** Um worker retomado cujas linhas de `--resume` sejam cruzadas na primeira requisição (um tamanho que a ferramenta lê errado), ou uma retomada vigiada com linhas explícitas depois deste commit.

**Texto que obriga.** `tools/ledger.py` `watch` (sua docstring e linha de uso) e sua linha em [`tools/README.md`](../../tools/README-ptbr.md); [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Stop-loss", o item *progredindo*; [`.claude/skills/ferrum-run/SKILL.md`](../claude/skills/ferrum-run/SKILL-ptbr.md) item 7. M116 removida de [`docs/workflow/questions.md`](../workflow/questions-ptbr.md).

**Conferido contra.** `tools/ledger.py` `sizes` e `watch`, lidos antes da mudança. Ensaiado depois dela na transcrição do matcher de `view` terminado (agente `ab10f2916414f84d7`): `watch … --estimate 308000 --resume` imprimiu `resumed at 549,968: --report 703,968 --stop 857,968` (549.968 é a linha de ledger da execução) e esperou; `--resume` com `--report` dado, `--resume` sem `--estimate`, e um id de agente desconhecido saem cada um com 1 e sua mensagem; `--report 333000 --stop 487000` explícito sai com 1 nomeando o tamanho 549.968 e `--resume`.

## 2026-12-25 · A segunda revisão de intervalo de S4 do `ferrum-view`
O consultor, tipo `method`, chamado no limite depois de `S4, view matcher` (5627a4b), onde `tools/ledger.py add step` imprimiu a revisão devida em 1.235.928 tokens de execuções de workers desde a primeira revisão de S4. As execuções do período: os listers de render partes 3 e 4 (131.890, 0,98 da sua estimativa; 129.778, 0,93) e o lister de input parte 3 (164.645, 1,12), que completam as listas cegas dos dois chunks; o matcher de heights parte 1 (259.647, 0,92) e o matcher de view (549.968, 1,79). O matcher de decoration (465.193, 1,62) foi integrado no início do período. Rodando nesta chamada: os matchers de input e render parte 1 e o matcher de heights parte 2 (retomado na sua linha de relatório, progredindo). M116, o escape do orquestrador no período, é decidido na sua própria entrada deste dia.

**Para onde foram os tokens.** 426.313 aos três listers, dentro da sua regra (mediana 0,98). 1.274.808 aos três matchers julgados aqui, contra valores que os orçavam em 1.165.000 sob a primeira regra de matcher do plano. Com o matcher de layer, os quatro matchers integrados chegaram a 0,92, 1,09, 1,62 e 1,79 dessa regra, mediana 1,36. O estouro é trabalho, lido nas notas: as sondas de decoration que carregam módulos com efeito colateral antes do cm6 e três regenerações das suas fixtures; as 61 fixtures de view sob cinco plataformas, uma compactação, um corte por limite de uso e a retomada sinalizada de M116 (cerca de 25.000).

**Escapes de cartão, cada um rastreado.** Dois dos três da classe `card` nomeiam um fato que o relatório ou a execução de um matcher já tinha mostrado antes de o próximo matcher ser lançado: o `behaviors` de uma fixture que nomeia comportamento de outro chunk reprova `spec_check --chunk`, e um comportamento acrescentado depois de um gerador rodar significa rodar o gerador de novo (o matcher de decoration, que terminou às 23:21 e foi integrado às 23:26 de 2026-12-24; o matcher de view e o de heights parte 1 foram lançados às 23:31 a partir do cartão de a4c377d). O terceiro, `--no-run` reprovando num gerador que `order.json` nomeia antes de a execução o escrever, decorre de o orquestrador acrescentar o nome antes do lançamento. O passo que os fez é a integração do orquestrador, que leva os fatos de um relatório ao cartão à mão ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Context"); matchers paralelos lançados de um cartão encontram cada um, em sequência, um desses fatos. Os três são fatos de uma falha de ferramenta, encontrados nessa falha. **Mudado:** `tools/spec_check.py` diz cada um onde falha: a verificação de relação conta as fixtures que nomeiam comportamento de outro chunk e diz que uma fixture nomeia só os do seu chunk (um matcher de S4 põe os de outro chunk no `settled.behaviors` da entrada); a verificação de gerador diz que um gerador que uma execução deve escrever reprova ali até a execução o escrever; a verificação de regeneração diz que o id, o item, os comportamentos e a saída de uma fixture são do seu gerador, para rodar de novo a partir do arquivo recortado, nunca editados. Ensaiado numa árvore de HEAD (`tools/at_commit.py`, a ferramenta mudada levada): uma fixture de `layer` com `view.Decoration.B1` e um `order.json` nomeando um `gen-s4-x.ts` ausente reprovam `--chunk layer --no-run` com as duas mensagens; uma chave acrescentada à mão a `F0001` reprova o `--chunk layer` completo (2m49s) com a terceira. O cartão mantém suas frases, que poupam a falha a uma execução; as mensagens levam os fatos a toda execução e ao próximo crate, cujos cartões são escritos de novo.

**O que os matchers acharam (E226, E262).** Dos 12 comportamentos que os quatro matchers acrescentaram, 11 citam uma entrada de skeleton do seu chunk (um intervalo de no máximo 3 linhas que guarda uma linha de branch de `raw/functions.jsonl`): decoration 4 de 5, view 7 de 7. E226 esperava nenhum, na premissa de que um comportamento que nomeia toda entrada não deixa resultado de uma entrada sem enunciar. Os matchers mostram o contrário: uma entrada nomeada por um comportamento pode guardar resultados em classes de entrada que ninguém rodou (as flags `y`, `i`, `m` e `u` de `MatchDecorator`, uma correspondência vazia, uma mudança de frases), que é a classe de W41, e a passada de dimensões do item 2 de S4 é o que as achou. O join é mantido: o que ele verifica (toda branch nomeada, de modo que o pareamento e a cobertura leem citações) se sustenta; o que E226 afirmou dele não. O limiar de E262 já foi atingido: quatro de quatro chunks de matcher resolveram entradas por fixtures novas, e três ganharam um comportamento ou um texto corrigido (layer 2 corrigidos, decoration 5 novos e 3 corrigidos, view 7 novos e 4 corrigidos); heights parte 1 nenhum.

**O valor do matcher, reajustado.** O plano dizia que os termos de T7 seriam reajustados na linha do primeiro matcher; isso não foi feito, e o primeiro matcher chegou perto do seu valor. Quatro execuções agora mostram um viés, não uma dispersão: a mediana 1,36 está fora de 0,9 a 1,1, a faixa em que [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 reajusta o valor de um tipo. A regra do plano orçava o trabalho pelo que um matcher lê; as quatro execuções seguem o que ele resolve. Ajustado nelas: 100.000 mais 4.000 por entrada que o pareamento imprime para os arquivos da execução mais 1.000 por site de cobertura desses arquivos, o que dá às quatro execuções 0,89 a 1,14 dos seus tamanhos (layer 0,89, decoration 0,90, heights parte 1 1,02, view 1,14, o de view incluindo a retomada de M116). As duas contagens são impressas por ferramentas que o orquestrador roda antes do cartão (a linha de notas da primeira revisão de S4), então a estimativa é uma contagem, não uma leitura. O fator 1,3 para `render` e `input` fica, como a hipótese que E259 mede, agora contra esta regra. O valor do passo não muda: com os listers na sua regra e os matchers em cerca de 1,36 da primeira regra, os itens 1 e 2 de S4 ficam abaixo de uma vez e meia dele. Os três matchers rodando mantêm as estimativas com que foram lançados.

**Expectativas.** E226 refutada (11 de 12). E262 parcial (seu limiar atingido por quatro chunks de dez). E259 revista: os matchers de render e input lançados depois deste commit são medidos contra a regra reajustada. Novas: E263 (M116), E264 (o reajuste), E265 (as mensagens).

**Confiança.** Alta na classificação dos escapes de cartão (horários e commits citados) e nas mensagens (cada uma ensaiada num defeito feito de propósito). Média no reajuste: quatro execuções e dois coeficientes, a de view carregando desperdício do orquestrador; é um centro para uma regra cuja dispersão é a do trabalho.

**Reabre.** Os matchers lançados depois deste commit numa mediana fora de 0,9 a 1,15 da regra reajustada; um escape de cartão depois deste commit cujo fato uma das três mensagens enuncie.

**Texto que obriga.** `tools/spec_check.py` (as mensagens das verificações de relação, gerador e regeneração); `docs/parity/ferrum-view/plan.md` "Steps, in order", a linha "S4, items 1 and 2", seu termo de matcher; as linhas do ledger (três resultados, E264, E265).

**Conferido contra.** `tools/spec_check.py` `main`, a verificação de relação (`not_listed`, `mine_ids`), a verificação de gerador e a de regeneração, lidas antes da mudança, e o ensaio acima; `tools/blind_pair.py`, sua docstring (o que imprime e onde), para a contagem de entradas; as linhas de passo e escapes de S4 de `docs/progress/ledger.jsonl` a partir da linha 1411; os primeiros e últimos horários das transcrições dos agentes `a7cf27a71d2eb8f7b` (matcher de decoration), `ab10f2916414f84d7` (view) e `a4d7a5687517c50c7` (heights parte 1), e o relatório final do matcher de decoration; a contagem de E226 por um script sobre os comportamentos que cada commit de matcher (428ed17, db376f8, be8ac04, 5627a4b) acrescenta contra o commit anterior do arquivo, junto com os `branches` de `raw/functions.jsonl`; os resíduos do reajuste calculados dos tokens das quatro linhas, das entradas que suas notas contam (55, 104, 36, 89) e dos sites de cobertura (12, 2, 10, 26).

## 2026-12-25 · M117 · Um arquivo que as linhas de todo chunk compartilham é escrito só pela execução de todos os chunks
O consultor, tipo `method`, na terceira revisão de intervalo de S4 do `ferrum-view`.

**Pergunta.** `tools/spec_check.py` escrevia o `raw/fixture-ops.jsonl` inteiro em toda execução com replay, também com `--chunk`: as linhas dos chunks que reproduziu da sua execução, as de todo outro chunk como o arquivo de trabalho as guardava. Com quatro matchers rodando, cada execução reescrevia o arquivo, e a integração do matcher de `view` (5627a4b) commitou 45 linhas de `render` que o `spec_check` do matcher de `render` em execução escreveu entre a composição do arquivo pelo orquestrador e seu commit. O orquestrador guardou a integração com uma ferramenta nova, `tools/stage_chunk_ops.py`, que põe no índice só as linhas de HEAD mais as do chunk integrado (581960b).

**Decisão.** Uma execução com `--chunk` não escreve nada em `raw/fixture-ops.jsonl`; só uma execução sem `--chunk` o escreve, dos arquivos de todo chunk. A execução `--chunk` ainda confere tudo que seu replay relata (ops sem tipos, ops não nomeados no cabeçalho, o resto), imprime que não escreveu o arquivo, e calcula a contagem de ops sem linha de `raw/replay.jsonl` a partir das linhas da sua própria execução e das linhas do arquivo dos outros chunks. `tools/stage_chunk_ops.py` e sua linha em [`tools/README.md`](../../tools/README-ptbr.md) são removidos: com nada escrevendo o arquivo durante S4, uma integração o commita como HEAD o guarda. A execução completa de `spec_check` do join, que seu ensaio já roda antes do join, escreve o arquivo a partir dos arquivos finais dos chunks, e o commit do join o guarda (`plan.md`, a linha "Join").

**Por quê.** O defeito é uma atualização perdida num arquivo derivado compartilhado, e tem duas formas, das quais o escape mostrou uma. Uma integração podia levar linhas não integradas de outro chunk (o que 5627a4b fez); e duas execuções `--chunk` sobrepostas leriam cada uma as linhas antigas do outro chunk e o escritor posterior as devolveria, perdendo as linhas novas do escritor anterior sem mensagem (deduzido do ler-depois-escrever de `ops_path` em `main`, não observado). O guarda tratava a primeira forma em cada integração e não a segunda, e era mais um passo do orquestrador em toda integração, feito à mão. A causa está na ferramenta: a escrita do arquivo inteiro a partir de uma execução parcial vem do passo A do `ferrum-state` (384e7ae, 2026-11-13), quando os chunks rodavam um por vez, e virou uma corrida quando o plano do `ferrum-view` deixou as execuções dos chunks se sobreporem (os lotes de S2, depois S4 por Q41) sob a regra "No two runs of a batch write one file", escrita sem ler o que a ferramenta escreve. É a mesma regra que a ferramenta já segue para `raw/coverage.jsonl`, que só a execução completa reescreve (a primeira revisão de intervalo de S4). Nenhum leitor precisa do arquivo antes do join: seus leitores são a contagem do próprio `spec_check` de ops à espera de `raw/replay.jsonl` (que não existe antes de S5), `tools/spec_facts.py` (S5) e `tools/impl_check.py` (implementação), cada um achado por uma busca em `tools/`, no plano, nos cartões e nos documentos do workflow pelo nome do arquivo.

**Alternativas.** Manter a ferramenta de staging: guarda uma forma da corrida e deixa a outra, e custa um passo em toda integração. Arquivos por chunk `raw/<chunk>-fixture-ops.jsonl` juntados no join: nenhum leitor precisa das linhas por chunk antes disso, e acrescentaria um arquivo a cada chunk e um branch ao join por nada que um leitor use. Um lock em torno da escrita: a leitura das linhas dos outros chunks acontece minutos antes da escrita, ao longo do replay, então um lock teria de cobrir a execução inteira e serializar os matchers.

**Confiança.** Alta: a mudança remove a escrita que corria, todo leitor do arquivo o lê depois do join, e a contagem que a execução `--chunk` imprimia do arquivo agora vem da sua execução.

**Reabre.** Um passo antes do join que precise das linhas de ops de um chunk no arquivo commitado; uma execução completa de `spec_check` feita enquanto execuções de chunk ainda escrevem seus arquivos (escreveria suas linhas não integradas, como as integrações antigas faziam).

**Texto que obriga.** `tools/spec_check.py` (sua docstring e a escrita de `raw/fixture-ops.jsonl`) e sua linha em [`tools/README.md`](../../tools/README-ptbr.md); `tools/stage_chunk_ops.py` e sua linha removidos; `docs/parity/ferrum-view/plan.md`, a linha "Join". M117 removida de [`docs/workflow/questions.md`](../workflow/questions-ptbr.md).

**Conferido contra.** `tools/spec_check.py` `main`: a leitura de `ops_path` mantendo as linhas dos chunks não rodados, a escrita depois do laço de replay, e a contagem contra `raw/replay.jsonl`, lidas antes da mudança; `git log -S` na leitura parcial (384e7ae); os leitores por `grep -rn fixture-ops` em `tools/`, `.claude/`, `docs/workflow/`, `docs/parity/ferrum-view/plan.md` e seus cartões. Ensaiado depois da mudança, em 2026-12-25: `python3 tools/spec_check.py ferrum-view --chunk layer` passou e imprimiu que não escreveu o arquivo, cujo mtime e sha1 ficaram como antes; `python3 tools/spec_check.py ferrum-state` (sem `--chunk`) passou e reescreveu seu arquivo com o mesmo sha1, imprimindo 0 ops à espera como `--no-run` faz do arquivo; com a linha `text/changes.inserted` removida de `docs/parity/ferrum-state/raw/replay.jsonl` de propósito, `--chunk text` imprimiu `1 ['text/changes.inserted']` das linhas da sua execução (arquivo restaurado depois).

## 2026-12-25 · A terceira revisão de intervalo de S4 do `ferrum-view`; M118
O consultor, tipo `method`, chamado no limite depois de `S4, input matcher part 1` (5ca27ec), onde `tools/ledger.py add step` imprimiu a revisão devida em 1.232.536 tokens de execuções de workers desde a segunda revisão de S4. As execuções do período, as três rodando nessa revisão: o matcher de render parte 1 (281.853, 1,00 da sua estimativa), o matcher de heights parte 2 (459.551, 1,80) e o matcher de input parte 1 (491.132, 1,09). M117, o único escape do período, é decidido na sua própria entrada deste dia.

**M118: uma execução que estava rodando na última revisão conta depois dela.** A pergunta: as três execuções que a segunda revisão viu rodando tornaram esta revisão devida por si sós. A contagem está certa como está, e só se acrescenta uma frase a [`docs/workflow/README.md`](../workflow/README-ptbr.md) §7 item 2 para que não seja perguntada de novo. Para que serve a revisão de intervalo é ler o que execuções terminadas produziram e perderam (seus escapes, suas notas contra seus cartões), e na segunda revisão nenhuma das três tinha um resultado: suas linhas de ledger, o 1,80 de heights parte 2 e a integração cujo escape é M117 vieram todos depois dela. Contar uma execução pelo seu lançamento deixaria os resultados de até quatro execuções, cerca de 1,2 milhão de tokens aqui, esperarem a próxima revisão devida sem leitura. O paralelismo muda a frequência com que uma revisão fica devida em tempo de relógio, não a razão para o trabalho: desde a primeira revisão de intervalo do `ferrum-view` (a revisão do piloto de S2), as dez chamadas que fizeram uma revisão do método custaram 2.570.252 tokens contra 14.999.911 de execuções de workers, 0,17 (um script sobre as linhas de passo de `docs/progress/ledger.jsonl`, a revisão do piloto e a chamada sobre a diretriz do mantenedor M110 e M111 contadas entre as dez). O que mantém essa razão digna de ser paga é o que as chamadas mudaram: cada uma das oito revisões de intervalo de `docs/decisions/method.md` desde a primeira de S2 mudou uma ferramenta, uma verificação, um cartão ou o plano (a sexta só um valor do plano), e várias fecharam um tipo de erro que ninguém veria (a primeira de S4, um pareamento que escondia comportamentos de outros itens; esta, uma atualização perdida, M117). Se as revisões ainda mudam algo quando S4 termina é medido (E267), e a revisão do fim da etapa pesa o intervalo a partir dessa contagem; baixá-lo agora se apoiaria em um limite.

**Para onde foram os tokens.** 1.232.536 aos três matchers. Contra suas estimativas de lançamento (a primeira regra de matcher, vezes 1,3 para `render` e `input`): render parte 1 1,00, input parte 1 1,09, que é o que E259 esperava desse fator (uma mediana de 0,9 a 1,15); heights parte 2 1,80, seu estouro rastreado no seu balanço até a reexecução do gerador que seu cartão não nomeava (classificada na segunda revisão) e a 22 entradas resolvidas por fixtures novas. Lidas contra a regra reajustada da segunda revisão, pela qual não foram orçadas (uma dedução das suas notas: entradas impressas 83, 54 e 49; sites de cobertura dos seus arquivos 3, 0 e 52, da contagem devida da nota de cada uma antes e depois da sua execução), chegam a 0,50, 1,45 e 1,09. O reajuste não é revisitado: três execuções orçadas por outra regra, com resíduos dos dois sinais, não mostram um viés, e E264 mede as execuções lançadas depois do reajuste. A dispersão tem uma fonte visível, que o reajuste do fim da etapa lê: uma entrada que um comportamento já enuncia custa pouco a um matcher (render parte 1, 73 de 83), uma que precisa de fixtures novas custa muito (heights parte 2, 27 de 54 por fixtures ou comportamentos novos), e de que tipo é uma entrada é saída do matcher, não uma contagem que uma ferramenta imprime antes do cartão.

**Escapes.** Um: M117, rastreado até a escrita do arquivo inteiro de `tools/spec_check.py` a partir de uma execução parcial (384e7ae), exposta quando o plano deixou as execuções dos chunks se sobreporem, e corrigido nessa causa; o guarda do orquestrador, `tools/stage_chunk_ops.py`, é removido com ele.

**O que os matchers acharam (E262, parcial).** Render parte 1: 4 comportamentos novos, 5 entradas resolvidas por uma correção ou uma nota, 1 entrada errada. Heights parte 2: 2 comportamentos novos, 1 correção, 2 entradas erradas. Input parte 1: 8 comportamentos novos, 4 correções, 1 entrada errada. Sete chunks ou partes de dez com matchers rodados até agora; todo matcher exceto heights parte 1 ganhou um comportamento ou uma correção.

**Expectativas.** E259 parcial (as duas execuções orçadas por ela em 1,00 e 1,09). E262 parcial. Novas: E266 (M117, na sua entrada) e E267 (o rendimento das revisões de intervalo).

**Confiança.** Alta em M118: a contagem segue o que uma revisão pode ler. Média em deixar o intervalo em 1.000.000: a razão de 0,17 é paga por mudanças que cada revisão fez, e E267 é o que mostraria que deixou de ser.

**Reabre.** A contagem de E267; uma revisão de intervalo cujo período não tenha escape, nenhuma pergunta de método aberta e nenhuma expectativa no seu ponto.

**Texto que obriga.** [`docs/workflow/README.md`](../workflow/README-ptbr.md) §7 item 2, a frase sobre a contagem; as linhas do ledger (dois resultados, E267). M118 removida de [`docs/workflow/questions.md`](../workflow/questions-ptbr.md).

**Conferido contra.** `tools/ledger.py` `review_due` (a contagem a partir da última linha de passo com `review=method`, pela ordem das linhas), lido antes de decidir; as linhas de passo de `docs/progress/ledger.jsonl` a partir da linha 1426 para o período e suas razões, e a partir da revisão do piloto de S2 para a razão 0,17; os títulos de `docs/decisions/method.md` a partir de 2026-12-20 para o que cada revisão mudou; as notas dos três matchers para as entradas, sites de cobertura e achados citados.

## 2026-12-25 · A quarta revisão de intervalo de S4 do `ferrum-view`
O consultor, tipo `method`, chamado no limite depois de `S4, extension matcher` (421c567), onde `tools/ledger.py add step` imprimiu a revisão devida em 1.003.340 tokens de execuções de workers desde a terceira revisão de S4. As execuções do período: o lister de tooltip (133.675, 0,73 da sua estimativa) e o lister de extension (162.432, 1,06), cujas listas completam a entrada do item 2 desses chunks; o matcher de render parte 2 (397.613, 1,43) e o matcher de extension (309.620, 1,30), as duas primeiras execuções orçadas pelo reajuste da segunda revisão. Rodando nesta chamada, não julgados: o matcher de tooltip e o matcher de input parte 2 (ambos retomados depois de um corte por limite de uso com seus contextos, em 0,96 e 1,01 das suas estimativas quando cortados) e os listers de gutter e motion. Nenhum escape foi registrado no período e nenhuma pergunta de método foi posta na fila.

**Decisão: nada muda no método.** Cada coisa que o período mediu foi lida contra aquilo a que serve, e nenhuma mostra um defeito ou um caminho mais barato para a mesma evidência.

**O valor do matcher.** As duas execuções orçadas pelo reajuste chegaram a 1,30 e 1,43, ambas acima da faixa de E264. Lido sobre os nove matchers integrados em S4, contra a regra reajustada (as entradas e sites de cobertura de cada execução tirados da sua nota), as razões são 0,53, 0,89, 0,90, 1,02, 1,14, 1,16, 1,30, 1,43 e 1,45, mediana 1,14. A contagem de entradas, o termo principal da regra, correlaciona com os tamanhos das execuções em r = 0,42 (uma reta de mínimos quadrados nas nove: 290.000 mais 1.700 por entrada), e um valor fixo na execução mediana (397.613) teria dado às nove 0,65 a 1,38, uma dispersão não mais larga que a da regra. Então as duas execuções altas estão dentro da dispersão que o trabalho tem, não num viés novo, e um terceiro reajuste agora, em duas execuções, repetiria o erro do segundo: esse reajuste, feito dentro da etapa em quatro execuções contra a regra que só reajusta no fim de uma etapa ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets", M62), ajustou coeficientes que as execuções posteriores não confirmam. Fica como está, porque o que uma estimativa faz aqui não precisa dela melhor: uma execução além da sua estimativa termina seu cartão (§5 "Stop-loss"), e a linha de relatório em 1,5 vez a estimativa, o único lugar onde um valor baixo custa um turno, não foi cruzada por nenhuma das nove sob a regra reajustada. Os matchers restantes não são orçados baixo por ela: render partes 3 e 4 têm 40 e 44 entradas (a contagem da nota de render parte 2 de entradas fora dos seus arquivos), que a regra orça em cerca de 310.000 e 330.000 antes dos sites de cobertura. O valor do passo se sustenta: com as execuções integradas (5.407.655 tokens de listers e matchers de S4), as quatro rodando e seis matchers restantes numa execução perto da mediana, os itens 1 e 2 de S4 chegam a cerca de 9,1 milhões, 1,39 vez os 6,5 milhões orçados primeiro, dentro de uma vez e meia que a segunda revisão disse que ficaria abaixo. O reajuste do fim da etapa lê todos os matchers, e o que a dispersão segue (uma entrada que um comportamento já enuncia contra uma que precisa de fixtures novas, saída do matcher) é pergunta dele, não desta revisão.

**Para onde foram os tokens dos matchers.** Lido na linha do tempo do matcher de render parte 2 (`ledger.py usage --timeline`, 142 requisições): o cartão, os cabeçalhos do harness e o interpretador do chunk até a requisição 22 (cerca de 104.000), as entradas do pareamento e os comportamentos que nomeiam, fixtures e sondas escritas, uma compactação na requisição 61 (em 250.269, um checkpoint) depois da qual releu `buildtile.ts`, `rangeset.ts` e seu próprio gerador (requisições 62 a 80, cerca de 45.000), e as duas execuções de `spec_check --chunk render`. Os resultados de Bash foram 540.717 caracteres dos seus 611.688. Cada um dos quatro matchers cujas transcrições foram lidas (render partes 1 e 2, extension, input parte 1) leu `tools/blind_pair.py` para o que `--settled` exige, dois deles de novo depois da compactação: cerca de 3.000 a 10.000 tokens por execução, menos de 3% dela, para o que o cartão e a docstring da ferramenta já enunciam. Não mudado: uma frase a mais no cartão custaria a todo leitor o seu comprimento para poupar algumas requisições, e o que as execuções procuravam (quais entradas a citação de um comportamento já resolve) está na docstring que elas também leem. A compactação e o que ela custa a uma execução é a pergunta de M109, decidida no fim de S4.

**As duas perguntas do lister de extension,** que o orquestrador não anexou, por as considerar resolvidas por D14 e já enunciadas por linhas: lidas, as duas linhas enunciam os fatos (`view.buildKeymap.B2`, `any` chamado duas vezes para uma tecla feita antes do binding; `view.ViewPlugin.of.B1`, uma fonte nova por chamada, com sua sonda), e D14 resolve as duas (um callback é chamado o número de vezes que o cm6 o chama; um tipo que o cm6 compara por identidade é comparado por ponteiro). O orquestrador aplicou uma decisão em vigor e registrou sua leitura na nota da linha, que é como se pede a um worker que trate uma escolha que as decisões já resolvem ([`CLAUDE.md`](../../CLAUDE-ptbr.md) "Raising a question").

**O que os matchers acharam (E262, parcial).** Render parte 2: 2 comportamentos novos (um, o aninhamento de dois wrappers de bloco iguais no inverso da ordem da lista, um resultado que ninguém tinha enunciado, por `RangeSetBuilder.addInner` e `heapBubble`), 9 entradas resolvidas por fixtures novas, 0 erradas. Extension: 1 comportamento novo (a sentinela 1e9 de `ChangedRange.extendWithRanges`), 9 por fixtures novas, uma linha de unidade corrigida, 0 erradas. Oito dos nove matchers integrados ganharam um comportamento ou uma correção.

**Expectativas.** E264 parcial (duas execuções, 1,30 e 1,43, mediana 1,37, acima da sua faixa até agora; as nove contra a regra, mediana 1,14). E262 parcial. E265: nenhum escape de cartão no período. E267: esta revisão não muda nada além de linhas de ledger, a primeira das revisões que ele conta a fazê-lo.

**Confiança.** Alta de que nada aqui precisa mudar agora: os números vêm das linhas do ledger e das transcrições, e a única mudança candidata (um reajuste) é recusada pela evidência em que se apoiaria. Média de que a regra de matcher não é pior que um valor fixo: nove execuções.

**Reabre.** Um matcher restante cruzando sua linha de relatório sob a regra reajustada; a contagem de E267 chegando a duas revisões vazias.

**Texto que obriga.** Nenhum; as linhas do ledger (dois resultados).

**Conferido contra.** As linhas de passo de `docs/progress/ledger.jsonl` a partir da linha 1435 (a terceira revisão) para o período; as nove linhas de matcher de S4 e as entradas e sites de cobertura que suas notas e a segunda e a terceira revisões dão (55, 104, 36, 89, 83, 54, 49, 31, 33 entradas; 12, 2, 10, 26, 3, 0, 52, 13, 7 sites), as razões e a regressão calculadas por um script sobre elas; a linha "S4, items 1 and 2" de `docs/parity/ferrum-view/plan.md` para a regra; `python3 tools/ledger.py usage <transcript> --breakdown` e `--timeline` nos agentes `a43e504ed5ef0bfdd` (render parte 2) e `a1782e3c73295ff69` (extension), e as leituras de `tools/` nas linhas do tempo desses e de `a5187d9a515f3f248` e `a467599e123f9edcc`; `tools/blind_pair.py` sua docstring e `settled_check`; `docs/parity/ferrum-view/cards/spec-auditor.md`, sua seção comum de matcher e as seções das partes restantes; os dois comportamentos nomeados, em `raw/extension-behaviors.jsonl`.

## 2026-12-25 · A quinta revisão de intervalo de S4 do `ferrum-view`
O consultor, tipo `method`, chamado no limite depois de `S4, tooltip matcher` (35c8113), onde `tools/ledger.py add step` imprimiu a revisão devida em 1.153.960 tokens de execuções de workers desde a quarta revisão de S4. As execuções do período: o lister de gutter (124.213, 0,72 da sua estimativa) e o lister de motion (160.090, 0,57), os dois últimos listers da etapa; o matcher de input parte 2 (423.017, 1,02) e o matcher de tooltip (449.413, 1,20), ambos cortados uma vez pelo limite de uso e retomados nos seus contextos com `watch --resume`, nenhum alcançando sua linha de relatório. Rodando nesta chamada, não julgados: os matchers de render parte 3, input parte 3, motion parte 1 e gutter.

**O escape, lido onde foi feito.** Um, da classe `card`: a seção comum de matcher listava o que um matcher relê em toda linha do seu chunk (um `golden_note`, um texto que uma execução corrigiu) e não uma entrada `hazards`, então `view.tooltipConfig.combine.B1` manteve um perigo dizendo que nenhuma plataforma de fixture toma o lado iOS depois de as próprias F0352 e F0353 do matcher tomarem. Lido em 35c8113: a lista de escrita da seção e sua lista "Also, for every row of your chunk" agora nomeiam uma entrada `hazards`, e o perigo da linha agora diz que o lado iOS é tomado na página ios (F0352, F0353). A causa era a lista do cartão, um fato que quem a escreveu detinha, então a correção está na causa e a leitura de E255 sobre escapes de cartão vale para ele. Não de uma ferramenta: se uma frase diz que nenhuma fixture alcança um branch é prosa. A classe não tem outro membro: uma varredura minha sobre os campos `stack`, `consumer_values` e `cost` de todo `raw/<c>-behaviors.jsonl` atrás de uma afirmação do que nenhuma fixture, página ou plataforma alcança não achou nenhuma, e a varredura do orquestrador de toda entrada `hazards` na correção não achou outra obsoleta. O que a correção não pode alcançar é um matcher que leu seu cartão antes de 35c8113. O plano agora faz o orquestrador varrer os `hazards` desse chunk na sua integração e retomar o matcher por um obsoleto, como retomou o matcher de tooltip (`docs/parity/ferrum-view/plan.md` "S4: what changes for this crate").

**tooltip-q10, decidida na sua própria entrada** ([`docs/decisions/ferrum-view.md`](ferrum-view-ptbr.md) "2026-12-25 · tooltip-q10"). O orquestrador trouxe aqui uma pergunta de crate porque diz respeito à forma que a verificação 5 pede de todo chunk. Mostra uma lacuna nas linhas já escritas, não só nas linhas por vir. Uma linha nomeia unidades inteiras, e nada registra qual alcance de uma unidade por código não portado a lógica mantida lê: a linha de tooltip de `view.cm6.217` não nomeia a origem do modo fixed que `readMeasure` lê de `fixedRange`. A resposta é um campo, `via`, que a verificação 5 junta com os pares que já calcula (118 em dez chunks), e quatro execuções depois do último matcher o escrevem, cerca de 700.000 tokens, antes do join. É a fricção de [`docs/workflow/evolution.md`](../workflow/evolution-ptbr.md) §3 "a reader recovering what a writer knew": a chamada de S5 de outro modo leria 118 pontos de chamada para um fato que um produtor escreve enquanto os lê.

**O valor do matcher (E264, parcial).** Os dois matchers do período chegam a 1,02 e 1,20 da regra reajustada. Os quatro orçados por ela até agora estão em 1,02, 1,20, 1,30 e 1,43, mediana 1,25. Como na quarta revisão, o valor não é reajustado dentro da etapa: nenhuma execução cruzou sua linha de relatório, e o reajuste do fim da etapa lê todas. A projeção do passo se sustenta em cerca de 9,1 milhões para os itens 1 e 2 de S4: 6.564.968 integrados, quatro rodando e dois restantes numa execução perto da mediana. As execuções de contracts via são um passo próprio, com seu valor no plano.

**Os listers.** Todos os dez listers rodaram. Os dois do período chegaram a 0,72 e 0,57, abaixo da estimativa como o lister de tooltip (0,73), e o valor do lister não orça nenhuma execução a mais nesta etapa. A revisão do fim da etapa lê os dez contra ele para S4 de `ferrum-language`.

**O que os matchers acharam (E262, parcial).** Input parte 2: 1 comportamento novo (`view.handlers.mousedown.B7`), 19 entradas resolvidas por fixtures novas, 1 entrada errada com sua linha estreitada (`view.eventBelongsToEditor.B3`). Tooltip: 5 comportamentos novos, 14 entradas por fixtures novas, 2 entradas erradas, 1 texto corrigido (`view.tooltipPlugin.constructor.B2`). Dez dos onze matchers integrados ganharam um comportamento ou uma correção.

**Expectativas.** E264 e E262 parciais (linhas de ledger). E265 se sustenta no período: seu escape de cartão nomeia a lista de hazards, nenhuma das três mensagens de `spec_check`. E267: esta revisão muda uma ferramenta, o plano e o brief. E268 é nova (na entrada de tooltip-q10).

**Confiança.** Alta na leitura do escape e na varredura: ambas são de arquivos commitados. Média-alta no valor das execuções de via (a entrada de tooltip-q10 diz por quê).

**Reabre.** Um matcher lançado depois de 35c8113 cuja integração deixe um perigo que suas fixtures tornam falso (a correção do cartão então não obrigaria). Um matcher restante cruzando sua linha de relatório sob a regra reajustada.

**Texto que obriga.** `docs/parity/ferrum-view/plan.md` "S4: what changes for this crate" (a varredura de `hazards` na integração de um matcher cujo cartão antecede 35c8113); as linhas do ledger (dois resultados). O resto está na entrada de tooltip-q10.

**Conferido contra.** As linhas de passo de `docs/progress/ledger.jsonl` depois da quarta revisão (as quatro execuções e o escape); `git show 35c8113` em `docs/parity/ferrum-view/cards/spec-auditor.md` (as duas linhas que nomeiam `hazards`) e a linha `view.tooltipConfig.combine.B1` de `raw/tooltip-behaviors.jsonl` em HEAD; um script sobre todo `raw/<c>-behaviors.jsonl`, seus `stack`, `consumer_values` e `cost` casados contra `no fixture|not reached|no run reaches|unreached|cannot be recorded|no page|no platform` (0 linhas); as notas dos quatro matchers para as razões e achados; o valor da quarta revisão de 5.407.655 tokens integrados, mais as quatro linhas do período.

## 2026-12-25 · A sexta revisão de intervalo de S4 do `ferrum-view`; M119
O consultor, tipo `method`, chamado no limite depois de `S4, input matcher part 3` (7a6a128), onde `tools/ledger.py add step` imprimiu a revisão devida em 1.206.126 tokens de execuções de workers desde a quinta revisão de S4. As execuções do período: o matcher de gutter (425.425, 1,48 da sua estimativa, retomado uma vez na sua integração pela varredura de hazards), o matcher de render parte 3 (327.039, 1,05) e o matcher de input parte 3 (453.662, 1,05); e o matcher de motion parte 1 (240.626, 1,29), cuja linha entrou antes da da quinta revisão mas cujo resultado essa revisão não leu (M118), lido aqui. Rodando nesta chamada, não julgados: render parte 4 e motion parte 2, os últimos matchers. Nenhum escape foi registrado no período.

**M119: para onde vai uma entrada de cobertura antes de `verification.md` existir, e o que a protege.** O orquestrador achou que o cartão e o plano o fazem escrever uma entrada `## Coverage` de `verification.md` a partir da linha de relatório de um matcher, que o arquivo não existe, e que as entradas relatadas até agora (`tile.ts:231`; `input.ts:790`, `:794` a `:797`, `:860`, `:865` a `:868`) estão só em notas de passo. Lida em `tools/spec_check.py`, a lacuna é maior do que um arquivo faltando. A execução completa só confere as entradas uma vez que a seção exista (`coverage_entries` devolvia None e a execução imprimia "not checked"), e `--chunk` imprime os sites devidos de um chunk sem reprovar, como deve, já que a entrada de um matcher é escrita depois da sua execução. Então nada no plano reprovava um site não alcançado sem razão: o join esperava só por `--chunk`, e seu ensaio compara as falhas da execução completa antes e depois, sejam quais forem. Uma verificação que passa porque o arquivo que lê não existe é o erro que ninguém vê. Rodada contra o `raw/coverage.jsonl` commitado (obsoleto desde T7, 1.045 sites), a verificação mostra dois outros fatos. 719 sites estão em unidades dispostas `DROP`, fora do escopo de todo chunk, então nenhum matcher os viu, e ninguém estava planejado para lhes dar a razão. E 13 estão em unidade nenhuma, então nenhum escopo os guarda: os inicializadores de campo do `EditContextManager` mantido (`mirrors/cm6/view/src/domobserver.ts:559` a `:574`) e uma instrução de nível superior no Safari 26 (`mirrors/cm6/view/src/dom.ts:309`). Decidido:
- `tools/spec_check.py` reprova um site não alcançado sem razão também enquanto `verification.md` ou sua seção não existem (`coverage_missing`). Ensaiado em dados reais: `ferrum-state` passa como antes (13 sites, todos na sua seção); `ferrum-view` reprova, nomeando os sites; uma cópia com uma seção nomeando dois sites tira exatamente esses dois, e um site nomeado sob outro título não é contado.
- Um site que nenhuma unidade do escopo de qualquer chunk guarda e que uma unidade fora do escopo por um `DROP` guarda (sua própria linha em `raw/units.jsonl`, ou toda linha que o alcança disposta `DROP`, como `chunk_checks.scope` as lê) tem sua razão nessa disposição, e é contado, não listado (`dropped_sites`). A razão é dado que as disposições registraram, e o item 3 de [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §8 lê todo `DROP` contra sua premissa; 719 entradas escritas à mão a copiariam. Ensaiado: 719 sites assim; 0 quando a ferramenta é feita para não ler nenhum `DROP`; `ferrum-state`, que não tem `raw/functions.jsonl`, não é tocado. Um site em unidade nenhuma mantém sua razão devida, porque nada diz que é código não portado. É o caso dos 13.
- O orquestrador escreve a entrada de cobertura de cada matcher na integração, no seu commit, criando `verification.md` na primeira só com essa seção. As onze já relatadas são escritas antes da próxima integração. Depois do último matcher roda a verificação completa, antes de lançar as execuções de contracts via. Cada site ainda sem razão vai para uma execução de `spec-auditor` do chunk do seu arquivo, ao lado das execuções de via, cujo cartão é o item de cobertura do matcher. O join espera a linha de cobertura da execução completa em 0. Colocadas ali, essas execuções não acrescentam espera: as execuções de via só escrevem linhas de contratos, que a cobertura não lê, e a execução completa só reescreve `raw/coverage.jsonl` e `raw/fixture-ops.jsonl` quando nenhum matcher roda (M117).
- Alternativas que perderam. Manter as entradas nas notas de passo até o item 3 fazer o arquivo: o portão ainda passaria por ausência no join, e os 13 sites chegariam a S5 sem ser vistos. Fazer cada matcher escrever as entradas: a lista de escrita do seu cartão só guarda os arquivos do seu chunk, e `verification.md` é compartilhado entre chunks, que é a atualização perdida de M117 de novo. Fazer `--chunk` reprovar num site devido: um matcher nunca poderia passar na própria verificação por um site que só uma entrada cobre.

**A varredura de hazards (c22b8ef) nas suas três integrações.** Em gutter, render parte 3 e input parte 3, achou um perigo obsoleto: `view.gutterView.syncGutters.B4` dizia, como dedução, que o mapa de alturas do cm6 não constrói nenhuma parte `Range` sem um widget, e constrói (F0215, F0216). Seu resultado ("gets nothing") já estava certo, então a varredura corrigiu uma afirmação de alcance, não um comportamento. É a previsão da quinta revisão (um cartão lido antes de 35c8113), então não é um escape novo. Motion parte 1 não teve varredura na sua integração; motion parte 2, cujo cartão é posterior à correção, faz o trabalho de hazards da seção comum para toda linha do chunk. Uma varredura de `hazards` de todo chunk atrás de afirmações do que nada alcança acha 48. A maioria são notas de D11 ou D12. As poucas que chamam um branch inalcançável por dedução (`view.TileBuilder.updateBlockWrappers.render.B1`, `view.HeightMapGap.forEachLine.B1`, entre elas) não carregam erro oculto. Se nenhuma fixture alcança o branch, é um site de cobertura, e a verificação agora pede sua razão. Se fixtures o alcançam, o erro aparece: código que descarta o branch como morto reprova essas fixtures. Não mudado.

**O valor do matcher (E264, parcial).** As quatro execuções lidas aqui chegam a 1,29, 1,48, 1,05 e 1,05. As oito orçadas pela regra reajustada até agora vão de 1,02 a 1,48, mediana 1,25, acima da faixa de E264. Nenhum matcher resta a orçar, então nada muda agora, e o reajuste do fim da etapa lê todas, como a quarta e a quinta revisões disseram. O 1,48 de gutter inclui sua retomada pela varredura, que sua estimativa não orçava, e resolveu 46 entradas sem comportamento novo: a execução com o menor rendimento para seu tamanho até agora. Os listers e matchers de S4 usaram 8.011.140 tokens em 30 execuções. Com as duas rodando numa razão perto da mediana, os itens 1 e 2 chegam a cerca de 9,0 milhões, dentro dos 9,1 milhões que a quarta revisão projetou. As execuções de contracts via (cerca de 700.000) e as de cobertura vêm por cima.

**As perguntas dos chunks.** render-q27 (`DocTile.blockTiles` lê o breakAfter do composto a que devolve) é um resultado do código do cm6 que D11 reproduz a menos que uma decisão permita outra coisa, e nenhuma fixture espera por ela. input-q28 (limites de caracteres fora do viewport renderizado) é uma pergunta do protocolo de D8, que S5 molda. As duas esperam a chamada de S5, como motion-q9 e o resto das perguntas dos chunks.

**O que os matchers acharam (E262, parcial).** Motion parte 1: 1 comportamento novo. Gutter: 3 linhas corrigidas, 1 perigo estreitado. Render parte 3: 2 comportamentos novos, 2 entradas erradas. Input parte 3: 1 comportamento novo, 1 linha corrigida, 98 fixtures de execuções de `EditContext`. Catorze dos quinze matchers integrados ganharam um comportamento ou uma correção.

**Expectativas.** E269 é nova (M119). E264 e E262 são parciais. E267: esta revisão muda uma ferramenta e o plano.

**Confiança.** Alta no portão de M119 e na sua regra de DROP. Ambos se apoiam em dados commitados e no ensaio da ferramenta, e a regra toma como razão exatamente o que as disposições já dizem. Média na contagem restante que E269 limita: a cobertura commitada está obsoleta, e só a execução completa depois do último matcher dá o número.

**Reabre.** A execução completa depois do último matcher listando mais de 60 sites, ou o verifier do item 3 achando um site não alcançado de código mantido sem razão; um `DROP` que o item 3 derrube, cujos sites voltariam a ser devidos.

**Texto que obriga.** `tools/spec_check.py` (`coverage_missing`, `dropped_sites`, sua docstring) e sua linha em [`tools/README.md`](../../tools/README-ptbr.md); `docs/parity/ferrum-view/plan.md`, "S4: what changes for this crate" (onde e quando as entradas são escritas, a execução completa depois do último matcher, as execuções de cobertura) e a pré-condição da linha Join; `docs/progress/ferrum-view.md` "Next, in order"; as linhas do ledger (E269, dois resultados). M119 é levantada e decidida aqui, então o próximo id em [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) avança um.

**Conferido contra.** `tools/spec_check.py` lido em `coverage_entries`, no bloco de cobertura da execução completa e no bloco de `--chunk` (sites devidos impressos, nunca reprovados); `tools/chunk_checks.py` `scope`, `unit_chunk`, `dropped` e `load`; `docs/parity/ferrum-view/raw/coverage.jsonl` em HEAD (1.045 sites), os `raw/<c>-behaviors.jsonl` dos chunks e `docs/parity/ferrum-state/verification.md` "## Coverage", por scripts no diretório de rascunho da execução (`coverage_missing` e `dropped_sites` chamados nos dois crates; as contagens 719, 271, 13 e 280 impressas por eles); `mirrors/cm6/view/src/input.ts:785-800`, `:855-870`, `domobserver.ts:556-576` e `dom.ts:305-311` para os sites nomeados; as linhas de passo dos quatro matchers em `docs/progress/ledger.jsonl` (linhas 1448, 1453 a 1455) para as razões e achados; `git show 5c06e5a` em `raw/gutter-behaviors.jsonl` para o perigo antes e depois; um script sobre os `hazards` de todo chunk para as 48 afirmações; `python3 tools/check_refs.py` limpo.

## 2026-12-25 · A sétima revisão de intervalo de S4 do `ferrum-view`
O consultor, tipo `method`, chamado no limite depois de `S4, render matcher part 4` (e362934), onde `tools/ledger.py add step` imprimiu a revisão devida em 1.231.766 tokens de execuções de workers desde a sexta revisão de S4. As execuções do período: o matcher de motion parte 2 (573.781, 1,36 da sua estimativa, retomado uma vez depois da correção de extension para reescrever um perigo), o matcher de render parte 4 (523.513, 1,45), ambos cortados uma vez pelo limite de uso e retomados nos seus contextos, e a correção de linha de extension (134.472, 1,29), uma execução que o orquestrador escreveu a partir do relatório de motion. Todo matcher do item 2 de S4 está integrado. Rodando nesta chamada, não julgada: a execução completa de `python3 tools/spec_check.py ferrum-view` de M119.

**O escape, lido onde foi feito.** Um, da classe `worker`: `view.getIsolatedRanges.extension.B3`, escrito pela `extension (a)` de S2, dizia que duas marks adjacentes de uma mesma direção, "in one set or in two", "therefore not merged". Seus casos de sonda e fixtures rodaram só marks que se tocam, e a afirmação sobre todo par era uma dedução enunciada como fato, que [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §2 regra 4 pede que seja marcada. A F0287 de motion mostrou marks sobrepostas se juntando, e as 45 fixtures da correção (F0196 a F0240) mostram isso dentro de um conjunto e entre conjuntos. A causa da linha de escape dizia que o matcher de extension de S4 não releu a linha porque ela se apoiava numa sonda. Não é o que os dados mostram, e a linha é corrigida. O matcher a leu: a dimensão da sua lista cega "nested and adjacent isolate ranges" (`mirrors/cm6/view/src/extension.ts:313-314`) foi resolvida como já enunciada por B3 e B4 em F0136 e F0137 (que se tocam, uma direção) e F0139 (conjuntos sobrepostos de direções diferentes). Nenhuma delas cruza marks de uma mesma direção que se sobrepõem. Então o item 2 a perdeu dentro do chunk, e a pegou entre chunks por uma fixture de motion que usava isolates.

O que custaria uma instância não vista deste tipo? Um comportamento com fixtures cujo texto diz mais do que elas cruzam passa por toda verificação. O implementador porta o código do cm6, que a linha cita, e acertaria este caso. Mas uma decisão em S5 lê o texto (extension-q2 é uma), e também um teste escrito onde nenhuma execução mostra o comportamento: a "decision resting on a false fact" de [`docs/workflow/README.md`](../workflow/README-ptbr.md) §1. Nenhuma ferramenta pode mostrá-lo, porque se um caso é cruzado é um julgamento sobre a afirmação. O próximo leitor de linhas é o verifier do item 3, que reroda três fixtures por item e não lê as afirmações de um texto contra seus casos. Decidido: o item 3 também lê cada caso para o qual o texto de um comportamento amostrado enuncia um resultado contra as fixtures e casos de sonda que cita, e roda um que nenhum cruza e que não está marcado como dedução. Um resultado errado é alto, um certo não marcado, baixo. Isso custa ao item 3 uma leitura de textos que já tem e uma execução por caso não cruzado. Também dá a taxa de que a revisão do fim da etapa precisa para decidir se o cartão S2 de `ferrum-language` e a resolução "already stated" dos seus matchers precisam de mudança (E270). Mudá-los agora, numa instância achada entre cerca de 1.000 entradas resolvidas, não se apoiaria em taxa nenhuma.

**Quem corrige uma linha de outro chunk.** A seção de matcher do cartão dizia que um matcher não escreve linhas de outro chunk. Não dizia o que um matcher faz quando sua fixture mostra errada a linha de outro chunk. O matcher de motion pôs o achado no seu relatório e num perigo da sua própria linha (`view.MarkDecorationSpec.bidiIsolate.B2`). O orquestrador escreveu uma seção de cartão de uma linha para extension e a rodou, depois retomou motion para reescrever o perigo, que a correção tinha tornado obsoleto (10.050 tokens). O procedimento estava certo, e agora está escrito onde toda execução posterior do tipo o lê: [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §8 item 2. Quem acha não escreve nenhum arquivo desse chunk nem nada sobre o achado nas próprias linhas, resolve as próprias entradas com sua fixture, e nomeia no relatório a linha, o caso e o que ele mostra. O orquestrador dá a correção a uma execução com os caminhos de escrita desse chunk, sob `**Redoes:**` o passo que escreveu a linha, que relê as linhas do chunk que enunciam a mesma afirmação. O escape é registrado na integração dessa execução. Alternativas que perderam: quem acha corrige a linha ele mesmo, o que precisa do interpretador e do gerador desse chunk (a correção escreveu 45 fixtures no gerador de extension) e quebra a regra de escrita que mantém longe a atualização perdida de M117; o orquestrador corrige, o que significa ler fontes que um worker detém ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §2). As execuções de cobertura e de contracts via que vêm em seguida são execuções deste tipo, então o orquestrador põe a regra nos seus cartões.

**A leitura de contratos de motion.** O cartão fazia o matcher acrescentar uma linha "for each unit check 5 prints with none". Motion parte 2 nomeou as seis unidades de `cursor.ts` (`moveToLineBoundary`, `moveVertically`, `posAtCoords` e `InlineCoordsScan.scan`, `.scanText` e `.scanTile`) nas linhas 031, 032, 035 e 036. Suas perguntas já indagam o que essas unidades leem ("the position at each ...", "the rectangle at a text block's start or end ... during a vertical scan"). Lida contra as linhas: a leitura está certa. O `units` de uma linha diz onde sua pergunta alcança a plataforma ([`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §5 item 9), e uma linha nova por unidade repetiria "As view.cm6.035". As palavras do cartão eram um modo suficiente de satisfazer a verificação 5, não uma proibição deste. As execuções de via então leem toda chamada dessas unidades contra a pergunta da linha. Nada muda.

**A seção de lister do cartão.** Nenhuma execução restante a lê. Sai do cartão no próximo commit de cartão do orquestrador ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Context"). A seção comum de matcher fica enquanto as execuções de cobertura usam seu item de cobertura.

**As perguntas dos chunks.** extension-q2 pergunta se o Ferrum reproduz a divisão e a junção de isolates como observadas. É a pergunta de D11 para `view.cm6.071`, e a linha e suas fixtures registram o que o cm6 faz, então nada em S4 espera por ela. Vai para S5 com render-q27, input-q28 e motion-q9.

**Expectativas.** E228 confirmada: o lister mediano foi 0,49 da execução (a) de S2 mediana. E262 confirmada: todo chunk ganhou um comportamento ou um texto corrigido, assim como 16 de 17 matchers, por 9.242.906 tokens do item 2 de S4 no total, 1,42 vez os 6,5 milhões orçados primeiro. E264 refutada: os dez matchers orçados pelo reajuste chegaram a uma mediana de 1,30, e a regra é substituída no reajuste do fim da etapa a partir dos 17 matchers, para S4 de `ferrum-language`. Não orça mais nada aqui além da parte fixa das execuções de cobertura. E255 e E265 são parciais: nenhum escape de cartão no período. E270 é nova. E267: esta revisão muda o brief.

**Confiança.** Alta na leitura do escape e das linhas de contratos: ambas se apoiam em linhas commitadas e na entrada cega. Alta no procedimento de correção, que rodou uma vez como escrito. Média na nova leitura do item 3 como o lugar certo: mede dentro de uma amostra, e a taxa decide o que `ferrum-language` recebe.

**Reabre.** O item 3 achando três ou mais divergências altas do tipo (E270). Uma execução de cobertura ou de via que ache errada a linha de outro chunk e escreva nela.

**Texto que obriga.** [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §8 item 2 (a correção da linha de outro chunk) e item 3 (as afirmações de um comportamento amostrado); as linhas do ledger (a causa do escape corrigida; resultados para E228, E262, E264, E255 e E265; E270).

**Conferido contra.** As linhas de passo 1460, 1461 e 1463 e a linha de escape 1462 de `docs/progress/ledger.jsonl` para o período. `git show 62b2e34^` para B3 como escrito em S2 e suas 45 fixtures. `raw/extension-blind.jsonl` linhas 78 a 85 para a resolução da dimensão pelo matcher de extension. `git show adfa99e` para o perigo obsoleto. `raw/motion-contracts.jsonl` e `git show 766a2c9` nele para as unidades das linhas 031, 032, 035 e 036 contra suas perguntas. `raw/extension-questions.jsonl` para extension-q2. Um script sobre as linhas de passo de S4 e S2 (a) para as medianas de E228, os tokens por chunk de E262 e as dez razões de E264.

## 2026-12-25 · M122 · O que o `spec_check` completo imprime sobre branches
O consultor, tipo `method`, na chamada que revisa o método antes do item 3 de S4 do `ferrum-view`.

**A pergunta.** O ensaio do join comparou o `python3 tools/spec_check.py ferrum-view` completo antes e depois do join "count for count". Três execuções das mesmas entradas imprimiram as mesmas linhas não alcançadas, branches não alcançadas e sites, escreveram `raw/coverage.jsonl` e `raw/fixture-ops.jsonl` byte a byte idênticos, e diferiram de 1 a 3 no total de branches de alguns arquivos, arquivos diferentes a cada vez.

**A decisão.** O total de branches não é um fato das linhas, e a ferramenta deixa de imprimi-lo. Por arquivo, imprime agora as linhas não alcançadas das linhas do arquivo e as branches não alcançadas. Sua docstring e sua linha em [`tools/README.md`](../../tools/README-ptbr.md) dizem por que o total sumiu.

**Por quê.** Uma branch neste relatório é um intervalo de bloco que o V8 reporta, depois de os intervalos dos realms que uma página deixa serem mesclados por `@bcoe/v8-coverage` (`merger` de `tools/cm6/browser.ts`, e o c8 do mesmo modo sobre os arquivos das páginas). O `RangeTree.normalize` dessa biblioteca (a cópia do harness, `.harness/view/node_modules/@bcoe/v8-coverage/src/lib/range-tree.js:55`) junta intervalos filhos adjacentes de mesma contagem, e o próprio V8 só reporta um intervalo aninhado onde sua contagem difere da do pai. Então o número de intervalos depende das contagens, e as contagens de como os programas caíram entre as quatro páginas e seus realms, o que o tempo decide. Um intervalo não alcançado é diferente. Tem contagem 0 em todo realm que compilou sua função, e é filtrado sob um pai que também tem contagem 0. Se é listado então depende só de quais funções rodaram, que é o mesmo conjunto em toda execução. Isso casa com as três execuções: todo site não alcançado igual, só os totais se movendo. O total de linhas não se move. O relatório tem uma instrução por linha da fonte (a execução de `ferrum-state` desta chamada imprimiu `facet.ts` 579 de 579 linhas, `text.ts` 583, as contagens de linhas dos arquivos). Nada lê o total de branches. Nenhum portão e nenhuma ferramenta o usa, e um número impresso que varia com o tempo é o que fez falhar uma comparação da saída por ruído.

**Alternativas que perderam.** Manter o total e escrever "except the branch totals" em todo ensaio que compara a saída. Cada ensaio repetiria a exceção, e um leitor ainda tomaria o número por uma contagem das branches do arquivo, o que não é. Tornar o total estável rodando a cobertura numa página. Isso deixaria toda execução completa até quatro vezes mais lenta, para manter um número que ninguém usa.

**Confiança.** Alta de que o total não é um fato e de que removê-lo não perde nada: nenhum leitor, e os sites são o que a verificação reprova. Média-alta no mecanismo. Li a normalização da biblioteca de mescla, mas a própria redução de intervalos do V8 não é espelhada, e a enuncio do seu comportamento documentado, não da sua fonte.

**Reabre.** Duas execuções completas das mesmas entradas que difiram num site não alcançado, o que significaria que a mescla não é exata para contagens zero, e a própria cobertura estaria em questão.

**Texto que obriga.** `tools/spec_check.py` (a linha por arquivo e sua docstring); [`tools/README.md`](../../tools/README-ptbr.md), a linha de `tools/spec_check.py`.

**Conferido contra.** `tools/spec_check.py` lido no laço por arquivo (calculava `total_b` a partir dos intervalos de branch do relatório mesclado, `merge_coverage` e `browser_coverage`); `tools/cm6/browser.ts` `merger` e `takeCoverage` (a cobertura de cada realm mesclada à medida que é tomada); `normalize` de `range-tree.js` na cópia do harness; a linha de passo do join em `docs/progress/ledger.jsonl` (três execuções, sites e arquivos idênticos); uma execução completa de `python3 tools/spec_check.py ferrum-state` com a ferramenta mudada (saída 0, os totais de linhas iguais a `wc -l` de `facet.ts` e `text.ts`, `raw/coverage.jsonl` inalterado no git); uma busca de leitores da linha impressa (`grep -rn 'branches unreached'` fora de `mirrors/` e `dev/ptbr/`: só a ferramenta e a pergunta).

## 2026-12-25 · M120 · Uma razão de cobertura que se torna falsa reprova o `spec_check` completo
O consultor, tipo `method`, na mesma chamada.

**A pergunta.** A execução de cobertura de `extension` de S4 deu a cinco sites a razão de que nenhuma página do runner os alcança: `mirrors/cm6/view/src/browser.ts:19`, `:21`, `:27`, `:29` e `dom.ts:309`, leituras de plataforma de nível de módulo decididas pelos user agents de `UA` em `tools/cm6/browser.ts`. Nada reprova quando esse conjunto de plataformas muda e uma página então alcança um deles. A execução também tinha escrito um gerador que não escreve nenhuma fixture e lança quando o carimbo de uma página alcançaria um site. O orquestrador o deixou fora da integração.

**A decisão.** A execução completa de `tools/spec_check.py` reprova num site que uma tabela de razões de `verification.md` `## Coverage` nomeia e que a execução alcança (`reason_sites`, `coverage_stale`). Uma tabela de razões é aquela cuja terceira coluna do cabeçalho é `reason`, a forma que M119 deu às entradas de S4, e o site de cada linha é lido da sua primeira célula. O gerador de guarda não é adotado.

**Por quê.** O problema é mais amplo que o conjunto de plataformas. Toda razão nessa seção é uma afirmação de que nenhuma execução registrada alcança um site. Pode se tornar falsa por uma fixture acrescentada depois, um gerador mudado, ou uma página ou user agent acrescentado ao runner. Em cada caso a execução completa já calcula o fato que a refuta: o site sai de `raw/coverage.jsonl`. Então a verificação é uma comparação de duas listas que a ferramenta guarda, para toda entrada e toda causa, na execução que todo passo T e o join já fazem. As razões de `input.ts` da mesma seção ("no runner page is either engine") também são cobertas. O gerador de guarda cobria só os cinco sites. Codificava a condição de plataforma uma segunda vez, em código que precisa ser mantido em compasso com `browser.ts`, e era uma forma que nenhum gerador tinha. Também reprova na geração, que é o mesmo momento em que a cobertura da execução completa reprova agora, então não acrescenta nada. A regra do cabeçalho mantém fora da verificação o `## Coverage` de `ferrum-state`, uma tabela `| site | kind | outcome | evidence |` que registra como 33 sites foram resolvidos (20 deles desde então alcançados por uma fixture ou descartados como artefatos). Lidas como razões, essas linhas reprovariam um crate terminado por registros que estão certos.

**Alternativas que perderam.** O gerador de guarda por site, pelas razões acima. Uma nota no cartão ou no plano mandando quem muda `browser.ts` ler a seção. Uma regra que ninguém roda é o que M120 achou faltando. Conferir todo `file:line` da seção em vez da primeira célula. Isso leria os sites que uma razão cita como evidência (`input.ts:527` entre crases seria tomado por uma entrada).

**Confiança.** Alta. A verificação compara dados que a execução calcula, e foi ensaiada nos dados commitados e num defeito feito de propósito.

**Reabre.** Uma tabela de razões cuja primeira célula guarde um intervalo ou vários sites (a ferramenta os perderia; a forma de M119 permite um site por linha); um crate que precise de uma razão para um site que a execução alcança, o que nenhum caso aqui tem.

**Texto que obriga.** `tools/spec_check.py` (`reason_sites`, `coverage_stale`, o bloco de cobertura da execução completa, sua docstring); [`tools/README.md`](../../tools/README-ptbr.md), sua linha.

**Conferido contra.** `tools/spec_check.py` `coverage_entries` e `coverage_missing` (leem todo site entre crases da seção, para a verificação de faltantes, e nada comparava as entradas com a execução); `docs/parity/ferrum-view/verification.md` (uma tabela, `| site | kind | reason | reported by |`, 16 linhas) e `docs/parity/ferrum-state/verification.md` (`| site | kind | outcome | evidence |`, 33 linhas) em 9e76242. `coverage_stale` foi chamada no `raw/coverage.jsonl` commitado dos dois crates: `ferrum-view` 16 sites lidos, 0 obsoletos; `ferrum-state` 0 lidos. Foi chamada com `dom.ts:309` removido do conjunto não alcançado de `ferrum-view` e devolveu exatamente esse site. O `python3 tools/spec_check.py ferrum-state` completo passou com a ferramenta mudada, imprimindo 0 para a nova linha. A linha de passo da execução de extension para o gerador de guarda.

## 2026-12-25 · M123 · O que a amostra medida de uma especificação lê, como é sorteada e dividida
O consultor, tipo `method`, na mesma chamada.

**A pergunta.** [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §8 item 3 sorteava pelo menos 10% dos itens no escopo, todo item `CONTRACT` e toda linha `DROP`, e dava a todo item amostrado toda verificação, entre elas a leitura caso a caso de cada comportamento (E270) e três fixtures rodadas de novo. No `ferrum-view` depois do join são 109 itens `CONTRACT` com 919 dos 1.692 comportamentos, mais um sorteio de 10% do resto, contra um valor de plano de 600.000 para um verifier. O brief não dizia que verificações um item `CONTRACT` recebe, nem como uma amostra desse tamanho é dividida.

**A decisão.**
- A amostra é sorteada por uma ferramenta, `tools/spec_verify.py <crate> draw --seed <n>`, que escreve `raw/verify-sample.json`. Toma ⌈10%⌉ dos itens no escopo de cada chunk (20 pelo menos no total), toda linha de `raw/contracts.jsonl`, toda linha `DROP` e todo site de uma tabela de razões de `verification.md` `## Coverage`.
- Só os itens sorteados recebem toda verificação do item 3. Uma linha de contrato é lida pelos seus fatos de contrato: sua `question` contra cada leitura de plataforma das unidades que nomeia, seu `logic` contra as linhas que usam cada resposta, seu `fake` contra a pergunta, e cada entrada `via` no código da unidade com o modo como a unidade a alcança (os tipos de M121). Uma linha `kept: false` é lida quanto a se código mantido lê o que suas unidades alcançam. Uma linha `DROP` é lida contra sua premissa. Uma razão de cobertura é lida contra o código e o runner que cita.
- As três fixtures por item são rodadas com as chamadas próprias do verifier ao cm6, não pelo gerador ou interpretador do chunk, que o item 1 já reproduz.
- Cada execução escreve uma linha de resultado por assunto e verificação no seu próprio `raw/verify-<part>.jsonl` e passa `tools/spec_verify.py <crate> check --chunk <c>` antes de relatar. Um assunto sorteado sem sua linha o reprova. `verification.md` toma suas contagens dessa verificação.
- No `ferrum-view`, o item 3 roda em dois tipos. As execuções *sorteadas* tomam chunks na ordem em que `draw` os imprime, cortadas onde uma execução passaria de 300.000; a primeira é o piloto. As execuções de *contratos* seguem os quatro grupos das execuções de contracts via, o terceiro com as linhas `DROP`, cada uma com os sites de cobertura dos seus chunks. No máximo quatro rodam ao mesmo tempo. A chamada de S5 sobre D4 lê as linhas de resultado de contratos, depois das correções do item 4, em vez de ler de novo toda linha `kept: false` contra o código.

**Por quê.** Os comportamentos de um item `CONTRACT` não são mais arriscados que os de um item `CORE`: o item 2 de S4 os casou às cegas como todos os outros, e as verificações do item 1 os prendem às suas branches. O que só um item `CONTRACT` tem são suas linhas de contrato. São a entrada inteira de D3, D4 e D8 em S5, as perguntas de nove chunks mudaram nas execuções de contracts via (E268), M121 mostrou entradas `via` que não são chamada, e nenhuma ferramenta lê a `question`, o `logic` ou o `fake` de uma linha contra o cm6. Um erro ali é um fato falso sob uma decisão fundacional, que nada posterior mostra: o design perguntaria à superfície a pergunta errada e a conformidade compararia contra ele. Então toda linha de contrato é lida, e só pelo que ela sozinha carrega. Os comportamentos dos itens `CONTRACT` entram nas verificações completas na taxa do sorteio, cerca de um terço dos itens sorteados do todo. Ler toda linha de contrato também faz, uma vez e com um resultado registrado, o que o item D4 do plano fazia a chamada de S5 fazer relendo o código (Q39, tooltip-q10). Um sorteio por chunk, não sobre o todo, mantém as execuções e o interpretador de cada chunk na medição. Uma ferramenta sorteia porque o sorteio é determinado por dados; o verifier guarda só a leitura. As linhas de resultado e sua verificação existem porque um verifier que lê parte de uma amostra grande e relata como se tivesse lido o todo é um erro que ninguém notaria. As três fixtures são rodadas pelas chamadas próprias do verifier porque rodá-las de novo pelo interpretador do chunk repete o replay do item 1 e não mostra nada que um contexto novo acrescente.

**Alternativas que perderam.**
- Todo item `CONTRACT` com toda verificação: cerca de 130 itens e 1.000 comportamentos, vários milhões de tokens pela taxa de `ferrum-state` (1.000 por comportamento, 10.000 a 15.000 por item). Compra uma leitura mais densa de comportamentos que o item 2 já casou às cegas, não dos fatos de contrato.
- Uma amostra de 10% das linhas de contrato: D4 conta as perguntas, e uma linha indevidamente mantida ou indevidamente `kept: false` esconde uma pergunta, então uma taxa amostrada não limita no que D4 se apoia.
- Um verifier para tudo: além de um contexto sem compactações, que carregam mais erros (M109).
- A amostra escrita pelo orquestrador no cartão, como antes: o mesmo sorteio à mão, sem arquivo que uma verificação possa ler.

**Confiança.** Média-alta no que é lido; média nos valores. Os termos sorteados (8.000 por chunk, 10.000 por item, 2.000 por comportamento) são as taxas de `ferrum-state` mais a leitura caso a caso, e o piloto os reajusta. As execuções de contratos são orçadas como as de contracts via, que chegaram a 0,53 a 0,97 dos seus valores (input 133.789 de 176.000; render 170.037 de 176.000; o terceiro grupo 168.885 de 195.000; o quarto 81.926 de 156.000), mas leem mais por linha (as linhas das unidades e os callees de `via`), então a regra não foi baixada.

**Reabre.** As execuções de contratos não achando nenhuma divergência alta em 196 linhas: as linhas de contrato do próximo crate tomariam então uma amostra. Uma divergência alta entre comportamentos `CONTRACT` que o item 2 deveria ter pego: §8 item 5 então sorteia uma segunda amostra, depois de fechada a lacuna. O piloto passando de 1,5 vez seu valor.

**Texto que obriga.** `tools/spec_verify.py` (novo; sua docstring guarda a linha); [`tools/README.md`](../../tools/README-ptbr.md), sua linha; [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4 (os dois arquivos), §8 itens 3 e 5, Apêndice B (o cartão do verifier); [`.claude/agents/verifier.md`](../claude/agents/verifier-ptbr.md) (seus caminhos de escrita); `docs/parity/ferrum-view/plan.md`, a linha "S4, items 3 and 4", o parágrafo "Item 3 draws its sample", o item D4.

**Conferido contra.** `python3 .claude/hooks/guard.py paths verifier docs/parity/ferrum-view/raw/verify-p1.jsonl docs/parity/ferrum-view/raw/verify-sample.json` com o guard mudado de `.claude/agents/verifier.md`: o primeiro dentro, o segundo fora, já que o orquestrador sorteia. `python3 tools/spec_verify.py ferrum-view draw --seed 4201` numa cópia de `docs/parity/ferrum-view/` em 5d909da: 37 itens sorteados de 318 no escopo, 187 comportamentos, 196 linhas de contrato, 11 linhas `DROP`, 16 sites de cobertura; os termos por chunk que imprimiu (decoration 68.000; extension 78.000; gutter 94.000; heights 126.000; input 146.000; layer 46.000; motion 76.000; render 60.000; tooltip 52.000; view 78.000), com 70.000 por execução, `render` e `input` vezes 1,3 e o corte de 300.000, dão cinco execuções de 216.000, 290.000, 260.000, 270.000 e 200.000: 1.236.000. `check` nessa cópia sem linhas de resultado: 632 assuntos devidos, 632 sem sua linha, saída 1. Numa cópia anterior em 9e76242, uma parte completa de `tooltip` passou (36 devidos, 36 linhas), e três defeitos feitos de propósito a reprovaram cada um (uma divergência de `claims` sem `uncrossed`, uma linha de contrato cujos tipos de `via` omitiam uma entrada, uma linha de contrato sem linha de resultado). `reason_sites` é de `tools/spec_check.py` (M120), então o sorteio e a verificação de obsolescência leem os mesmos sites. As linhas de passo do ledger das quatro execuções de contracts via, para o preço das execuções de contratos.

## 2026-12-25 · M121 · Pares do grafo de chamadas que não são chamada na unidade
O consultor, tipo `method`, na mesma chamada.

**A pergunta.** `tools/cm6/used_by.cjs` põe quatro tipos de aresta nas `calls` de uma unidade sem distingui-los. São: uma chamada; uma função nomeada como valor (`tooltip.ts:142` `tooltipConfig.combine` nomeando `windowSpace`, que `readMeasure` chama em `tooltip.ts:308`); uma instância passada onde se espera outro tipo, contada como chamando cada membro que esse tipo tem (`cache.add(tile)`, `buildtile.ts:399`); uma chamada de um membro de base, contada como chamando todo override. A verificação 5 de `chunk_checks` constrói seus pares de contratos a partir de `calls`, e as execuções de contracts via escreveram pares que não são chamada no `via` das linhas. Dez desses pares foram relatados (nove em `render`, um no quarto grupo); os outros grupos não contaram os seus.

**A decisão.**
- Para o `ferrum-view`: o item 3 de S4 lê o `via` de toda linha de contrato no código da unidade e registra na linha de resultado como a unidade alcança cada entrada, como `call`, `value`, `argument`, `override` ou `other` (`tools/spec_verify.py check` reprova uma linha de contrato sem um tipo para cada entrada; M123). Onde a pergunta da linha diz que a plataforma é consultada numa entrada que não é chamada, isso é uma divergência. É alta quando o lugar onde a plataforma é consultada fica então errado, baixa se for de redação. O item 4 a corrige, e a chamada de S5 sobre D4 lê os tipos. `via` mantém seus pares.
- Para a ferramenta: as arestas são mantidas, já que cada uma é um modo de o trabalho da unidade alcançar a plataforma. Cada entrada de `calls` passará a carregar seu tipo, e a verificação 5 imprimirá seus pares por tipo. Essa mudança é feita no próximo crate cuja especificação rode `used_by.cjs`, no seu passo de verificador. É ensaiada no `raw/functions.jsonl` do `ferrum-view` contra os tipos registrados do item 3 (E275).

**Por quê.** Nenhuma das quatro arestas é falsa: cada uma nomeia código que pode rodar por causa da unidade, que é o que a verificação 5 existe para levar a uma linha. O defeito é que um leitor de `via` toma toda entrada por uma chamada, e assim pode pôr a pergunta onde a plataforma não é consultada. Isso é um fato sob D4, e se resolve lendo a entrada no código, o que o item 3 faz de qualquer modo para a pergunta de cada linha de contrato. Registrar o tipo ali custa uma palavra por entrada. Mudar a ferramenta agora mudaria `raw/functions.jsonl` e os pares da verificação 5 sob uma etapa cujas execuções de via já passaram, e não compraria ao `ferrum-view` nada que o item 3 não dê. No próximo crate, o tipo é um dado que a ferramenta pode calcular na aresta que acrescenta (`used_by.cjs` linhas 397–402 e 419–421, com o `dispatch` de overrides), então vai para a ferramenta, e os tipos do item 3 viram os dados do ensaio.

**Alternativas que perderam.**
- Descartar as arestas `argument` e `override`: esconderia alcances. Uma instância entregue a código não portado é um modo de a plataforma ser consultada, e um par faltando é um erro que ninguém vê.
- Tirar agora de `via` os pares que não são chamada: uma execução por grupo sobre linhas que o item 3 lê de qualquer modo.
- Mudar a ferramenta agora: argumentado acima.

**Confiança.** Alta quanto à parte do `ferrum-view`. Média de que os tipos calculados pela ferramenta casem com os de um leitor: o tipo `value` precisa da chamada em outro lugar que alcança a plataforma, que a ferramenta só vê onde é estática.

**Reabre.** O item 3 achando uma divergência alta de `via` cuja entrada os tipos não teriam sinalizado. Os tipos da ferramenta discordando dos do item 3 em mais que poucas entradas no ensaio.

**Texto que obriga.** Para o `ferrum-view`: `docs/parity/ferrum-view/plan.md`, o parágrafo "Item 3 draws its sample" e o item D4; `tools/spec_verify.py` (`VIA_KINDS`, o `via` da linha de contrato). Para a ferramenta: a expectativa E275, lida na chamada de plano da especificação desse crate.

**Conferido contra.** `tools/cm6/used_by.cjs` em 3375b84: as linhas 397–402 acrescentam, para um argumento cuja classe difere do tipo contextual, todo membro que casa com uma propriedade desse tipo (a aresta `cache.add(tile)`); a linha 419 e os `targets` da linha 421 acrescentam `owner(d)` para todo identificador resolvido para uma declaração, chamada ou não (a aresta `windowSpace`), e `dispatch(d)` para overrides (linhas 341–369). A verificação 5 de `tools/chunk_checks.py` lê `calls` como dado. As contagens da pergunta de M121 são os relatórios das execuções de via.

## 2026-12-25 · A revisão do método antes do item 3 de S4 do `ferrum-view`
O consultor, tipo `method`, na mesma chamada de M120 a M123.

**Para onde foram os tokens.** Execuções de workers desde a sétima revisão de intervalo: 740.064. As duas execuções de cobertura levaram 185.427 contra 207.000. As quatro execuções de contracts via levaram 554.637 contra 703.000 (176.000, 176.000, 195.000 e 156.000); cada uma ficou abaixo do seu valor (0,53 a 0,97). O join foi do orquestrador, com ferramentas, e não é medido. Nenhum valor é reajustado no meio da etapa (M62). Os novos valores do item 3 (M123) são orçados a partir dessas execuções e das amostras de `ferrum-state`, e o piloto os reajusta.

**Defeitos achados por um passo posterior.**
- A primeira execução completa do join reprovou porque 31 geradores liam os arquivos de chunk que o join remove. O orquestrador o registrou no join.
- A execução de cobertura de extension recebeu `dom.ts:309`, um site em unidade nenhuma. A frase de cobertura do plano ("by the chunk of its file", escrita na sexta revisão de intervalo) não nomeava fonte para o chunk de um arquivo, e a execução a leu como o escopo de um chunk. Está registrado como um escape baixo da classe `plan`, corrigido na sua causa: a frase agora nomeia `raw/files.jsonl` e o site em unidade nenhuma. O encaminhamento escolhido era sólido em substância, já que a razão vale em `dom.ts:307-309`, e o item 3 lê as 16 razões de cobertura (M123).

**Não é defeito.** A linha 3 de `docs/parity/ferrum-view/cards/spec-auditor.md` ainda nomeia "a coverage run or a contracts via run" depois de essas seções saírem do cartão. Nenhuma execução leu o cartão nesse estado, então nada foi produzido a partir dele. O orquestrador reescreve a linha no seu próximo commit de cartão, que também remove a seção "S4 matcher, every matcher run" (os dez matchers foram integrados) e acrescenta a seção do item 4.

**Expectativas resolvidas.** E266 confirmada: só a execução completa e o join escreveram `raw/fixture-ops.jsonl`. E269 confirmada: 7 sites sem razão depois do último matcher, levados a 0 em 0,92 e 0,87 dos valores das execuções de cobertura. Sua terceira cláusula é agora um portão (M119), e a verdade das razões é a medida de E272. Novas: E271 e E272 (M122, M120), E273 e E274 (M123), E275 (M121).

**Mudanças que esta chamada fez em texto que uma sessão em execução guarda.** [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §4, §8 itens 3 e 5, Apêndice B; [`.claude/agents/verifier.md`](../claude/agents/verifier-ptbr.md); `docs/parity/ferrum-view/plan.md`: a linha "S4, items 3 and 4", a frase de cobertura e o parágrafo "Item 3 draws its sample" de "S4: what changes for this crate", e o item D4; `tools/spec_verify.py` (novo), `tools/spec_check.py` e [`tools/README.md`](../../tools/README-ptbr.md).

## 2026-12-25 · A revisão de intervalo durante o item 3 de S4 do `ferrum-view`
O consultor, tipo `method`, chamado no limite de passo onde `tools/ledger.py add step` imprimiu a revisão devida em 1.192.518 tokens de execuções de workers desde "The method review before `ferrum-view`'s S4 item 3". Nesse tempo o sorteio rodou (semente 20261225 em ee803b3: 37 itens, 648 assuntos), depois quatro execuções de contratos e a execução sorteada piloto. Durante esta chamada as execuções sorteadas 2, 3 e 4 também foram integradas. A execução sorteada 5 é a que resta.

**Para onde foram os tokens.** As quatro execuções de contratos levaram 957.339 contra 675.000, isto é 1,42 vez. Chegaram a 1,39, 1,59 (`render`), 1,39 e 1,35. As quatro razões perto de 1,4 apontam uma causa no próprio valor, não no que cada execução teve de achar. O valor era meu (M123): 38.000 mais 1,45 vez o que uma execução lê. Não tinha termo para a linha de resultado que uma execução escreve para cada assunto. [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets" só dava tal termo como refinamento para execuções de hazards. Um termo de 1.000 por linha põe `input`, o terceiro grupo e o quarto grupo em 1,04, 0,99 e 0,98. `render` chega a 1,36, e 1,05 com o 1,3 dos chunks de navegador: sua execução sondou na página, um contador de leitura e as classes de fonte. É a mesma omissão dos valores de fatos de S1 de 2026-12-19 (linha de escape 1239 do ledger). Aquela correção escreveu o termo nos valores daquele plano e na minha memória. Não tocou a fórmula pela qual um valor é escrito. Desta vez a fórmula em README §5 "Budgets" carrega o termo, com seus três valores medidos, e o escape é registrado como recorrência do anterior. As execuções sorteadas 1 a 4 levaram 985.742 contra 991.600 (0,99). A linha do tempo do piloto pôs o custo de `view.cm6.127` com as linhas de teste que leu, e drawn-2 (14 linhas de teste, 1,02) e drawn-4 (13, 1,14) chegaram acima de drawn-3 (0 linhas de teste, 0,81). Quatro execuções não bastam para ajustar um termo de linhas de teste, e M62 proíbe um reajuste dentro de uma etapa, então o termo vai para o reajuste do fim da etapa. A execução sorteada 5 mantém seus 272.000, já que suas 4 linhas de teste a põem no lado baixo da dispersão.

**As duas divergências altas de `claims` do piloto, e a segunda amostra de §8 item 5.** Nenhuma mostra uma lacuna no item 2 como [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §8 item 2 o define, que é uma lista cega dos comportamentos de cada item a partir do código da própria unidade, casada contra as linhas.
- `view.Decoration^replace.B3` deixa de fora uma condição que está em `RangeSet.map` de `@codemirror/state` (`mirrors/cm6/state/src/rangeset.ts:314-328`), não nas unidades do chunk de decoration. Suas fixtures cruzam só o caso de chunk compartilhado.
- O fato falso de `view.WidgetType.B2` ("no mirrored widget overrides" `editable`) é o resultado de uma busca sobre widgets de outras unidades, o fundamento da verificação de disposição.

Ambas pertencem à classe que E270 mede: um texto que enuncia um resultado para um caso que nenhuma fixture ou caso de sonda da linha cruza. As execuções sorteadas 1 a 4 acharam 4 altas em 145 comportamentos. As outras duas são `view.WidgetType.estimatedHeight.B1` e `view.EditorView.updateAttrs.B5`. O limite de E270 era 2. Com a classe agora tendo uma taxa, a pergunta não é mais se cada divergência dispara uma segunda amostra. É o que a classe pede dos 1.692 comportamentos do ferrum-view: correções por causa, uma varredura, e sobre quais linhas. Uma segunda amostra só pode vir depois de fechada essa lacuna, então decidir divergência a divergência agora não mudaria nada do que acontece antes do item 4. É decidido uma vez, com as linhas da execução sorteada 5, numa chamada ao consultor na integração da última execução sorteada, antes do primeiro cartão do item 4 (plan.md linha "S4, items 3 and 4"). A mesma chamada decide a disposição que `contracts:render:9` deixa sobre um fato falso (o `CONTRACT` de `BlockGapWidget`, cuja unidade se apoia em o mapa de alturas ler `estimatedHeight`, o que o contador de leituras da execução refutou) e a seção do item 4, com seus caminhos de escrita: `raw/units.jsonl`, para o `logic` que `contracts:input:38` achou fora da amostra, está entre eles. Disposições são campos meus, e um corretor do item 4 que as encontrasse levantaria uma pergunta de qualquer modo.

**O que a verificação imprimiu.** Cada execução relatou que os totais de gravidade de `spec_verify check` cobriam todo arquivo `raw/verify-*.jsonl`, e cada uma contou sua própria parte com um script próprio. §8 item 1 diz que nenhum worker escreve seu próprio script para o que uma ferramenta mostra, e §8 item 5 diz que `check` imprime as taxas, o que não fazia. A ferramenta era minha (M123). `check` agora imprime os números dos assuntos a que as opções o restringem, depois os de toda linha, e para cada tipo de assunto a contagem com linhas e as parcelas com uma divergência alta e com uma baixa. Ensaiado nas linhas commitadas: drawn-1 dá 2 altas (`claims` 2) e 6 baixas, contracts-render 3 altas e 6 baixas, como dizem suas seções de `verification.md`. Todas as linhas até agora: itens 4 de 30 com divergência alta, linhas de contrato 6 de 196, linhas `DROP` 0 de 11, sites de cobertura 0 de 16. O escape baixo da classe `tool` está registrado.

**Arquivos de chunk depois do join.** As seções "Rows" e "Fixtures" de `docs/parity/ferrum-view/cards/spec-auditor.md` ainda nomeiam `raw/<c>-behaviors.jsonl` e os outros arquivos do chunk, que o join removeu (537558f). Nenhuma execução as leu desde então, então não é escape. O orquestrador as reescreve quando escrever as seções do item 4. O que um nome obsoleto poderia custar não era visível: `chunk_rows` de `tools/chunk_checks.py` lê um arquivo de chunk sempre que existe um. Então uma execução de correção que escrevesse um teria substituído as linhas juntadas desse chunk para toda verificação, enquanto todo leitor posterior (S5, a chamada de D4, a implementação) lê o arquivo juntado. `card_check` não vê o nome, já que pula marcadores de posição, e o arquivo é um que o papel pode escrever. `chunk_rows` agora para toda verificação quando um arquivo de chunk fica ao lado de linhas juntadas do mesmo chunk. Ensaiado numa cópia: 121 comportamentos de view lidos do arquivo juntado, e a execução para quando um `raw/view-behaviors.jsonl` é acrescentado. O `spec_check --chunk view --no-run` completo passa na árvore (E278).

**Retomando depois do limite de uso.** A prática que o orquestrador escreveu ([`.claude/skills/ferrum-run/notes.md`](../claude/skills/ferrum-run/notes-ptbr.md), 7c5b332) está certa. `--resume` é para uma execução que relatou na sua linha, e um corte não é uma. As quatro execuções de um lote foram cortadas. Isso custa espera e o cache de cada contexto retomado, não a evidência do trabalho, e vem do plano que as execuções do mantenedor compartilham, não de uma configuração feita para outro fim. Então não é uma falha a apontar a ele, e nada no método muda por isso.

**Expectativas.** E274 confirmada (6 altas de 196 linhas de contrato: o censo fica para o próximo crate). E270 parcial (4 altas, além do seu limite). E273 parcial (0,99 em quatro execuções; compactação lida na integração de drawn-5). Novas: E276 (o termo por linha), E277 (os números por parte da verificação), E278 (a parada por arquivo de chunk).

**Alternativas que perderam.** Reajustar a execução sorteada 5 com um termo de linhas de teste: quatro execuções, e um termo que o julgamento de uma execução move mais do que a contagem (M62, e o reajuste dos matchers de S4 que se ajustou demais em quatro execuções). Dividir a execução sorteada 5 em duas: a parte fixa, cerca de 43.000 pelo piloto, seria paga duas vezes por um valor abaixo do corte de 300.000. Julgar sozinhas as duas divergências do piloto para a segunda amostra: nenhuma segunda amostra pode vir antes de o item 4 fechar a lacuna, e a pergunta da classe as inclui.

**Confiança.** Alta no termo por linha: três execuções entre 0,98 e 1,04 com uma constante, e uma instância anterior da mesma omissão. Alta nas mudanças de ferramenta, ambas ensaiadas em linhas reais. Média em pôr a classe de afirmações na chamada do item 4 em vez de agora. A taxa pode se mover com os 58 comportamentos da execução sorteada 5, e a escolha entre uma varredura e correções por causa depende dela.

**Reabre.** A execução sorteada 5 acima de 1,5 vez seu valor. Um valor por linha que o próximo tipo orçado erre pelos mesmos 1,4 (E276).

**Texto que obriga.** [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets" (o termo por linha); `docs/parity/ferrum-view/plan.md` linha "S4, items 3 and 4" (a chamada do item 4); `tools/spec_verify.py` `check` e `totals`, e sua linha em [`tools/README.md`](../../tools/README-ptbr.md); `tools/chunk_checks.py` `chunk_rows`, e sua linha em [`tools/README.md`](../../tools/README-ptbr.md); as linhas do ledger (dois escapes; resultados para E274, E270 e E273; E276 a E278).

**Conferido contra.** As linhas de passo 1493 a 1497 de `docs/progress/ledger.jsonl` e as seguintes para drawn-2, -3 e -4: tokens, estimativas e notas. O valor de M123 na linha de plan.md, contra [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Budgets" e a linha de escape 1239. `tools/spec_verify.py` `check` como lido antes da mudança, e sua saída nas linhas commitadas depois dela, rodado com `--kind drawn --chunk decoration --chunk extension` e com `--kind contracts --chunk render`. `tools/chunk_checks.py` `chunk_rows` e `chunks_of`, a lógica `per_chunk` em `tools/spec_check.py`, e `tools/card_check.py` `path_refs` (marcadores de posição pulados) e `resolve` (caminhos graváveis passam). As linhas altas de `raw/verify-drawn-*.jsonl`, lidas inteiras. `git show 7c5b332`, e a docstring de `tools/ledger.py watch` para `--resume`. `raw/behaviors.jsonl` contado (1.692) e linhas de inventário no escopo (318).

## 2026-12-25 · A revisão de intervalo durante o item 4 de S4 do `ferrum-view`
O consultor, tipo `method`, chamado no limite de passo depois de `S4 item 4, motion`, onde `tools/ledger.py add step` imprimiu a revisão devida em 1.076.610 tokens de execuções de workers desde a chamada de plano sobre os achados do item 3 de S4 e o item 4. Esses tokens são as oito execuções do item 4 integradas até agora. Três restam: `render` em duas partes e `tooltip`.

**Para onde foram os tokens.** Cada execução ficou abaixo do seu valor na linha "S4, item 4" de `docs/parity/ferrum-view/plan.md`: `decoration` 0,71, `view` com `extension` 0,75, `gutter` 0,60, `heights` 0,71, `input` parte 1 0,51, parte 2 0,55, `layer` 0,78, `motion` 0,71. Nenhuma compactou, já que cada uma ficou abaixo de 250.000. A mediana é 0,71. Mesmo que as três execuções restantes cheguem todas a 1,15, a mediana das onze fica em 0,71, então a cláusula da mediana de E279 não pode ser cumprida. O valor era meu: 100.000 por execução mais 10.000 por divergência, vezes 1,3 para os chunks de navegador `render` e `input`. Uma reta de mínimos quadrados pelos tokens das oito execuções contra suas contagens de divergências dá cerca de 98.000 mais 4.000 por divergência, com resíduos dentro de cerca de 13.000. As duas execuções de `input` estão nessa reta sem fator de navegador (139.787 em 11 divergências, 143.940 em 10). A parte fixa estava certa. O termo por divergência estava 2,5 vezes alto demais: uma correção com sua fixture custou a uma execução cerca de 4.000 tokens, não os 10.000 que escrevi. Não reajusto os três valores restantes. Sob M62 um tipo é reajustado no fim da etapa, e um valor fixado alto demais não custa tokens. Só move a linha de relatório do vigia: `render` parte 1 em 260.000 tem sua linha em 390.000, além dos 250.000 onde uma compactação pode começar, enquanto uma execução na reta ajustada chegaria a cerca de 182.000 mesmo com o 1,3. É um alarme mais fraco para uma execução em laço, o que nenhuma das oito foi. O ajuste vai para o resultado parcial de E279 para o reajuste do fim da etapa.

**Defeitos achados por um passo posterior, pelo passo que os fez.**
- *Afirmações sobre casos que nenhuma fixture cruza*: `view.Decoration^replace.B3`, `view.WidgetType.B2`, `view.EditorView.plugin.B2`, `view.WidgetType.estimatedHeight.B1`. Cada uma foi feita por uma execução S2 (a), que enunciou um resultado para casos que suas sondas não rodaram. A chamada de plano deu essa classe a T8 na sua causa e ao cartão de S2 na revisão do fim da etapa (E270), e nada desde então muda isso. Uma nuance da leitura das notas: o fato falso de `view.WidgetType.B2` é uma afirmação de ausência ("no mirrored widget overrides `editable`") apoiada num grep cuja saída a linha não carregava. Uma mutação das unidades de view não pega esse tipo de afirmação, já que os overrides vivem em outras unidades (`buildtile.ts:664`, `:684`). A leitura de valores de consumidor da segunda amostra a pega, e E281 mede essa amostra. A regra de evidência da minha definição diz que o resultado de uma busca é citado como saída de uma execução. Se o cartão de S2 pede o mesmo dos workers é parte da leitura de E270 no fim da etapa, onde o cartão de S2 é reescrito para o próximo crate.
- *O `logic` de um contrato ou unidade escrito de um nome ou de uma última linha*: `contracts:view:1` (um mecanismo nomeado a partir de `updateGaps` sem ler `docview.ts:148-151`), `contracts:gutter:13` (`logic` contradito pela fixture F0034, ao lado da qual estava), e o `logic` da unidade de `input.ts:956` (S1 F7, lido do retorno em `:1011` e não do antecipado em `:975`). É prosa sobre código, que nenhuma ferramenta lê. O censo de contratos do item 3, que leu as 196 linhas de contrato e achou 6 altas, é o passo que as mostra. E274 manteve esse censo para o próximo crate. Nada mais é feito para este tipo.
- *Ferramentas*: `used_by.cjs` deixou passar os argumentos de um tipo genérico. Foi achado por uma leitura de disposição e corrigido na sua causa. O runner de navegador rodou o cm6 do harness sob uma cópia com patch (`replay.ts`, médio). T2 fez esse defeito antes de M105 exigir que ensaios guardem toda forma que os consumidores de uma ferramenta lhe dão; a cópia com patch de `oracle_patch` é uma tal forma, e o ensaio da correção (um patch deliberado mudando F0299 e F0325) está na linha de README da ferramenta. Pesei um guarda em `oracle_patch improve` que reprove quando um patch não muda nenhuma fixture, que pegaria qualquer ligação que deixe um patch sem efeito. Rejeitei: `state.imp.015` e `state.imp.018` não mudaram nenhuma fixture e foram corretamente mostradas por testes e scripts, então o guarda reprovaria linhas corretas.
- *O ensaio de used_by deixado obsoleto em T1b*: a linha em [`tools/README.md`](../../tools/README-ptbr.md) pedia que o ensaio fosse rodado de novo sempre que `used_by.cjs` mudasse. Era uma obrigação permanente que não obrigava ninguém, e os números do ensaio foram escritos como estado presente. O ensaio é evidência de adoção. M105 já pede a toda mudança de ferramenta um ensaio em dados reais, e este é parte de tal ensaio. A linha agora diz isso: o README do ensaio dá as contagens do passo que nomeia, como registro datado. Sem uma afirmação de estado presente, esses números não podem ficar obsoletos. Nenhuma verificação é acrescentada, porque os números não são lidos por nenhum passo posterior.
- *A linha de chamada de plano do orquestrador sem `review=method`*: a causa era um campo opcional que uma sessão tinha de lembrar. `tools/ledger.py add step` agora recusa uma linha de consultor sem `review=method` ou `review=none`. Minha definição faz cada relatório dizer qual se aplica, então o campo é copiado da chamada, não recordado. Ensaiado numa cópia do ledger: uma linha sem o campo é recusada, `none` e `method` são aceitos, `yes` é recusado, e a linha de um worker não precisa de nada.

**Q154**, decidida na mesma chamada ([`docs/decisions/ferrum-view.md`](ferrum-view-ptbr.md) "2026-12-25 · Q154"): a verificação de classes de texto pedia uma entrada astral a um comportamento cuja única posição é 0 num documento vazio. Agora aceita um `astral_note` declarado onde toda posição retornada é 0. Tirar o zero do que torna uma fixture posicional, sem exigir nota, teria deixado cerca de trinta comportamentos saírem da verificação em silêncio, `TileBuilder.addBreak` de `render` entre eles, então a rejeitei.

**T8.** O ensaio (2) foi lido em três dos seus seis casos: um passa e dois falham, então o limiar de 4 de E280 só pode ser atingido se os três casos em `render` e `tooltip` passarem. Nada é decidido antes da revisão de T8. Os mutantes de heights em `heightmap.ts:651` e `:654` sobreviveram às fixtures antigas e às novas, nas linhas do caso que o item 4 corrigiu. O passo de sobreviventes os lê.

**Expectativas.** E279 parcial (mediana 0,71 em oito execuções; o ajuste acima). E280 parcial (1 dos 3 lidos passa). Novas: E282 (a nota astral), E283 (o campo de revisão).

**Alternativas que perderam.** Reajustar os três valores restantes pela reta ajustada: M62, e um valor fixado alto demais não custa tokens. Uma verificação de que `used_by.cjs` e seu ensaio mudem juntos: uma mudança num comentário forçaria uma execução do ensaio que não muda nada, e ninguém lê os números do ensaio. O guarda de `oracle_patch` e a regra do zero: acima.

**Confiança.** Alta no campo de revisão e na linha do ensaio: cada um é pequeno e foi ensaiado. Alta de que a cláusula da mediana de E279 já está refutada. Média na inclinação do ajuste, que se apoia em oito execuções e é puxada sobretudo pelas 16 divergências de `gutter`.

**Reabre.** Uma execução de `render` acima de 1,5 vez seu valor (o fator 1,3 seria então o termo errado, não a inclinação). Uma linha de consultor que o campo force a um valor que o relatório da sua chamada não deu.

**Texto que obriga.** `tools/ledger.py` (o campo `review`, `add`); [`.claude/agents/consultant.md`](../claude/agents/consultant-ptbr.md) "Recording" (o último item do relatório); a linha de `tools/cm6/used_by_trial.py` em [`tools/README.md`](../../tools/README-ptbr.md); o texto que obriga de Q154 nomeado na sua entrada; as linhas do ledger (resultados para E279 e E280; E282, E283).

**Conferido contra.** As linhas 1519 a 1541 de `docs/progress/ledger.jsonl`: tokens, estimativas e notas (nenhuma compactação; cada uma abaixo de 250.000). A linha "S4, item 4" do plano para cada valor e sua contagem de divergências. O ajuste foi calculado à mão a partir desses oito pares: média de 9,25 divergências, média de 134.600 tokens, inclinação 305,8 sobre 77,5. `tools/ledger.py` `add` e `review_due`, lidos antes da mudança e ensaiados numa cópia do ledger depois dela. `tools/oracle_patch.py` `improve`, lido, e `docs/parity/ferrum-state/fixtures/improved/*.jsonl` contados (`state.imp.015` e `.018` têm 0 linhas). `.scratch/t8/trial2-reading.md`. [`tools/cm6/used_by-trial/README.md`](../../tools/cm6/used_by-trial/README-ptbr.md) linha 20 ("the tool as it stands at T8a").

## 2026-12-26 · A revisão de intervalo no piloto dos sobreviventes de S4 do `ferrum-view`

O consultor, tipo `method`, no limite de passo depois do verifier piloto, onde `tools/ledger.py add step` imprimiu a revisão devida em 1.055.277 tokens de execuções de workers desde "The interval review during `ferrum-view`'s S4 item 4". A mesma chamada decidiu Q161 ([`docs/decisions/ferrum-view.md`](ferrum-view-ptbr.md) "2026-12-26 · Q161").

**Para onde foram os tokens.** Os 1.055.277 tokens são as quatro últimas execuções do item 4, que foram integradas depois daquela revisão (527.375), as duas execuções de sobreviventes do piloto (403.483) e o verifier piloto (124.419).
- As onze execuções do item 4 somaram 1.546.793 contra 2.380.000. É 0,65 do valor, com uma razão mediana de 0,71 e nenhuma compactando. E279 está refutada na sua cláusula da mediana. O ajuste que a revisão anterior tirou de oito execuções (98.000 por execução mais 4.000 por linha) já orça as execuções de sobreviventes, e as três execuções posteriores estão nele (`render` parte 1 em 131.534 para 10 linhas, `tooltip` 183.876 para 11 com 24 fixtures). E284 o mede ali.
- O piloto dos sobreviventes chegou a 1,13 e 0,92, 1,02 juntos, então o reajuste do plano não disparou. O verifier chegou a 0,72 do seu valor.
- Três chamadas ao consultor caíram dentro do passo dos sobreviventes: a revisão de T8 (182.196), Q157 (84.272) e Q158 (122.534), com Q161 nesta chamada. Duas delas vieram do meu próprio texto. Q157 foi um piloto que quebrou o próprio limite. Q161 foi uma lista qualificadora que perdeu uma razão de que o primeiro chunk precisou. Ambas corrigidas na linha do plano. Q158 e Q161 são ambas perguntas sobre quais entradas os tipos do Ferrum expressam, encontradas pelo primeiro chunk que olhou. Mais são prováveis em catorze execuções. Então o que uma execução faz quando encontra uma está agora escrito (abaixo), para que uma pergunta custe uma chamada ao consultor e nunca uma execução que não consegue passar na própria verificação.

**O que o piloto mediu.** Das 50 linhas sobreviventes nos dois chunks, 15 viraram casos com fixtures que matam o mutante, 34 viraram equivalentes e 1 ficou não registrada. São 30% dos sobreviventes revelando-se resultados do cm6 que nenhuma fixture cravava. Essa é a classe oculta para a qual a revisão de T8 escolheu os sobreviventes, e aparece na taxa que a revisão supôs. O verifier não achou conclusão errada entre as 34. Achou dois fundamentos errados, ambos apoiados numa lacuna na lista de razões qualificadoras.

**Defeitos achados por um passo posterior, pelo passo que os fez.**
- *Seis linhas altas de execuções S2 (a)*, achadas pela leitura do item 3 de S4 e corrigidas pelas execuções do item 4 integradas depois da última revisão: `contracts:render:9`, `:10` e `:16`, `view.attrsFromFacet.B1`, `view.EditorView.updateAttrs.B5` e `view.tooltipPlugin.createTooltip.B2`. Li o defeito e a causa de cada escape contra a nota da execução que o corrigiu e as linhas. Cada uma é uma afirmação sobre uma classe escrita sem a execução que cobre a classe:
  - a ausência de um leitor, enunciada da existência de um getter;
  - os avanços de um fake, escritos de nomes de classes e do total de uma amostra, não da tabela de classes de que a fonte da página é construída;
  - o valor de um consumidor, resumido de um intervalo de linhas em vez de cada branch;
  - "on every call", só de sondas de view viva, sem view destruída;
  - um seletor CSS glosado pela sua leitura simples, sondado só num filho direto.
  
  O passo que as fez, S2, está fechado para este crate, e o passo construído para achá-las, o item 3, as achou. E270 tinha planejado a mudança do lado do produtor para a revisão do fim da etapa. Faço-a agora, enquanto os seis defeitos estão lidos: [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §5 item 2 agora diz que um comportamento enuncia um resultado só para os casos que uma fixture ou sonda roda. Uma afirmação sobre uma classe cita o que cobre a classe: casos de sonda para cada membro que o código distingue, uma busca com sua saída, ou cada branch que constrói o valor de um consumidor. Os números de um fake citam os dados de métricas da página. O cartão S2 de `ferrum-language` é escrito a partir do brief. O cabeçalho do cartão do `ferrum-view` de S2 já pedia que um exemplo fosse saída de uma sonda (sua antiga linha 60). Não dizia nada sobre uma afirmação sobre uma classe, que é o tipo que os seis compartilham. E287 mede isso na amostra do próximo crate.
- *Os dois fundamentos equivalentes do piloto* (linhas 57 e 83 de `decoration`, baixas). Feitos pela execução de sobreviventes de `decoration`, a partir de uma lista qualificadora que escrevi sem razão para um conjunto fechado de classes. A execução preencheu essa lacuna esticando D15. Q161 acrescenta a razão com uma lista fechada, e uma pergunta para tudo fora dela. As linhas 57 e 83 agora a citam.
- *O piloto que quebrou seu limite* (plano, baixo, Q157). Corrigido na linha quando foi achado. Nenhuma ferramenta lê prosa de plano atrás de somas, e uma instância não justifica construir uma.

**A mudança para uma pergunta de domínio encontrada no meio de uma execução.** `--check` reprova numa linha não resolvida, e uma execução só relata com `--check` passando. Uma execução que levantou uma pergunta de domínio com sua linha em aberto não poderia terminar. `decoration` tratou Q158 escrevendo suas duas linhas condicionais ao domínio, "for every maxLength >= 0", e nomeando a pergunta. Essa é a forma certa, porque a resposta do consultor então resolve a linha sem uma execução a mais. A linha "S4, survivors" e o "Survivors: every run" do cartão agora a prescrevem. E288 confere que nenhum equivalente que a segunda amostra sorteie se apoie num conjunto de classes ou num domínio fora do que foi decidido.

**Expectativas.** E278 confirmada (nenhum arquivo de chunk voltou). E279 refutada na sua mediana (acima). E282 confirmada mas não exercitada: nenhum comportamento precisou de um `astral_note`. E270 parcial: sua mudança é feita agora, e a amostra do próximo crate a mede (E287). E285 parcial ([`docs/decisions/ferrum-view.md`](ferrum-view-ptbr.md) "2026-12-26 · Q161"). Novas: E287, E288.

**Perguntas de método em aberto.** M109 é decidida no fim de S4, e M96 antes do primeiro texto `# Panics` do `ferrum-view`. Nada neste intervalo muda nenhuma das duas.

**Alternativas que perderam.**
- *Deixar a mudança do brief para a revisão do fim da etapa, como E270 planejou.* Nada rodaria diferente até lá. Mas os seis defeitos estão lidos agora, e a revisão do fim da etapa os leria de novo das suas linhas. Escrever a mudança agora não custa mais nada e não deixa nada pendente.
- *Uma ferramenta que confira linhas de plano atrás de um valor acima do próprio limite.* Uma instância, em prosa que nenhuma ferramenta lê.
- *Rodar o verifier piloto de novo nas duas execuções seguintes.* As duas baixas tinham uma causa, agora fechada, e a segunda amostra sorteia de todo chunk (E285, E288).

**Confiança.** Alta na forma da linha condicional, já que uma execução a usou e a verificação passou. Alta de que os seis escapes compartilham um tipo, lido dos seus campos de defeito e causa e das notas das execuções que os corrigiram (não abri as transcrições de S2, já que os campos de causa nomeiam a leitura que faltou). Média de que a frase do brief mova a taxa. Uma regra redigida para produtores já foi mais fraca que uma verificação (M46), e E287 decide.

**Reabre.** Uma execução de sobreviventes que não consiga passar `--check` numa linha com uma pergunta de domínio. A amostra do próximo crate acima da taxa de E287. Se isso acontecer, a regra do lado do produtor precisa de uma verificação, como um campo na linha que nomeie o caso de sonda para cada membro da classe que o texto enuncia.

**Texto que obriga.** [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §5 item 2. `docs/parity/ferrum-view/plan.md`: a linha "S4, survivors" (b), e "Expectations settled in this stage" (E288). `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" (b). Ledger: resultados para E270, E278, E279, E282, E285; E287 e E288.

**Conferido contra.** `docs/progress/ledger.jsonl` da linha "Method review at S4 item 4's eighth merge; Q154" até o escape do verifier piloto: toda nota de passo, sua estimativa e tokens, e o defeito, a causa e a nota de todo escape. A soma do item 4 foi calculada das onze linhas de passo. `git log --since=2026-12-25 --diff-filter=A` sobre os padrões de arquivo de chunk não devolveu nada (E278). `grep -c astral_note raw/behaviors.jsonl` devolveu 0 (E282). `tools/spec_mutants.py ferrum-view decoration --check` devolveu "equivalent 13 … not settled 0", lido com a regra da docstring de que `--check` conta uma linha como resolvida quando tem `equivalent` ou `golden_note`, então uma linha condicional passa. `tools/card_check.py` no cartão tem as mesmas quatro falhas antes e depois da edição, todas em seções de cabeçalho sem linha `**Redoes:**` e em `D4`, então a edição não acrescenta nenhuma. `tools/check_refs.py`: 0 achados.

## 2026-12-26 · A revisão de intervalo depois de quatro execuções de sobreviventes

O consultor, tipo `method`, no limite de passo depois de `S4 survivors, motion part 2`, onde `tools/ledger.py add step` imprimiu a revisão devida em 1.170.258 tokens de execuções de workers desde "The interval review at the survivors' pilot of `ferrum-view`'s S4". Esses tokens são as quatro execuções de sobreviventes integradas desde então: `gutter`, `layer`, e `motion` em duas partes. Cinco chunks restam: `tooltip`, `view`, `render`, `input` e `heights`.

**O que as quatro execuções deram.** Das 125 linhas sobreviventes, 85 viraram casos: uma fixture que mata o mutante, mostrada por `spec_mutants --write`. São 68%, contra 30% no piloto. Cada tal caso é um resultado do cm6 que nenhuma fixture cravava antes. As mesmas execuções acharam quatro escapes altos de linha (abaixo). Este passo é parte da prova de paridade: o que ele perde, ninguém vê depois. Então seu custo é pesado contra isso, e nenhuma verificação é afinada para poupar tokens.

**Para onde foram os tokens.** As seis execuções de sobreviventes até agora chegaram a 1.573.741 tokens contra valores de 1.258.000. São 1,251 somado, com razões de 0,92 a 1,66 e uma mediana de 1,20 (as linhas de passo do ledger). Três das seis compactaram uma vez: `gutter`, `layer` e `motion` parte 2. A linha do plano dizia que cada execução fica dentro de 250.000 para que nenhuma compacte. Aplicou esse limite ao valor, e as execuções chegam a cerca de 1,25 vez seu valor. Então um valor perto de 250.000 é uma execução perto de 310.000, e o limite não fez o que foi escrito para fazer. Li as três transcrições (`tools/ledger.py usage --timeline`):
- `gutter` e `layer` compactaram no seu primeiro checkpoint, que só marcaram depois de resolver toda entrada. Nada foi relido.
- `motion` parte 2 sondou toda unidade antes de escrever qualquer coisa. Seu primeiro checkpoint veio em 264.485 tokens (requisição 69). Compactou ali, depois releu `cursor.ts`, `buildtile.ts`, `decoration.ts` e `heightmap.ts` (requisições 73 a 90).
- Cinco das seis execuções leram `tools/spec_check.py`, entre cerca de 1.000 e 5.000 tokens cada uma, para descobrir como `--chunk` regenera seu gerador (abaixo).

**Defeitos achados por um passo posterior, pelo passo que os fez.**
- *Quatro textos de linha altos*: `view.LayerView.draw.B6`, `view.BidiSpan.B30`, `view.EditorView.posAtCoords.B32` e `B20`. Os quatro foram feitos por execuções S2 (a), e cada um é uma afirmação sobre uma classe de entradas que nenhum caso rodou. Li dois dos textos originais nos seus commits. Em aed346d, B30 diz que a escrita para trás salta "over the isolates", e os isolates da sua sonda nunca se tocam. Em e121fe6, B32 diz "a point widget child (a widget of length 0)", e nenhuma sonda rodou uma substituição de comprimento zero. Este é o tipo que a última revisão nomeou. Aquela revisão mudou o passo produtor, S2, em [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §5 item 2. Estes quatro foram escritos antes dessa mudança, então não são uma recorrência, e E287 mede a mudança no próximo crate. S2 está fechado para este crate. O passo de sobreviventes e a segunda amostra são os passos que acham este tipo aqui, e estas execuções mostram o primeiro deles fazendo isso. Nenhuma mudança a mais.
- *Duas notas que chamaram um site de inalcançável quando uma fixture o alcança*: `view.wrappedLine.B2` e `view.EditorView.posAtCoords.B23`, ambas baixas e ambas do mesmo tipo. Um mutante num site que de fato não pode ser alcançado sempre sobrevive. Então toda nota assim num site que T8 mutou volta a uma execução de sobreviventes, o que achou essas duas. A verificação de M120 reprova o `spec_check` completo quando uma fixture alcança um site cuja razão o chama de não alcançado. Nenhuma mudança.
- *Dezenove textos baixos em `gutter`*, cada um um caso que o texto antigo deixou de fora, que sua fixture agora enuncia. É o passo funcionando como planejado.
- *Cartão: um id inicial de pergunta já tomado* (`layer`). O orquestrador procurou o id mais alto ordenando ids como texto, e leu os arquivos raw de onde os ids já tinham sido movidos. Dados mostram este tipo de defeito, então uma verificação agora o pega. `tools/card_check.py` tem uma verificação nova, `next`. O primeiro id que um cartão dá às perguntas novas de uma execução deve estar acima de todo id desse prefixo no `questions.md` do crate, no seu registro de decisões e nos seus arquivos raw de perguntas. Ensaiada em cartões reais: reprova a seção de `layer` em 5a8d21d (`layer-q7`, com `layer-q9` já escrito) e passa a de `motion` parte 2 em 31cdf73 (`motion-q12`).
- *Cartão: a linha de regeneração de um gerador que duas partes compartilharam* (`motion` parte 2). A causa é o "appending to the files the earlier part wrote" da linha do plano, que pôs as duas partes num gerador só. Cada parte agora escreve seu próprio gerador (`gen-mut.ts`, depois `gen-mut-2.ts`, …). A regra do cartão, "run again from the line before its first id", tem então um significado por parte. `render`, `input` e `heights` serão cortados em partes, então isto teria voltado três vezes.
- *Cartão: `order.json`* (achado por esta revisão, registrado como escape). O cabeçalho do cartão dizia que o orquestrador acrescenta o gerador de uma execução a `order.json` na integração, e mandava a execução nunca tocar `order.json`. Mas `spec_check --chunk` regenera só os geradores que `order.json` nomeia (seu laço sobre os geradores de cada chunk), e a execução deve passá-lo antes de relatar. Cada execução, portanto, leu a ferramenta e acrescentou ela mesma seu gerador. O orquestrador agora nomeia o gerador em `order.json` no commit da seção. `spec_check` então reprova com "order.json names generators that do not exist" até a execução o escrever, como pretende sua mensagem, e reprova com "not what its generators write" até as fixtures da execução regenerarem de forma idêntica.

**A mudança para as execuções restantes.**
1. *O valor de uma execução fica dentro de 200.000.* O termo fica em 100.000 por execução mais 4.000 por entrada mais 1.500 por entrada anotada: M62 reajusta um valor no fim da etapa, e um valor fixado errado não custa tokens por si. O que o valor decide aqui é o corte. Ao 1,25 medido, um valor de 200.000 é uma execução de cerca de 250.000, o piso onde uma compactação pode começar (M113). M109, sobre se linhas escritas depois de uma compactação carregam mais erros, não está decidida. Comparei as duas formas de pagar por isso, a partir das contagens de sobreviventes dos chunks restantes (`spec_mutants --report`: tooltip 75 linhas, view 69, render 134, input 169, heights 208). Cortar em 200.000 faz cerca de 21 execuções em vez de cerca de 15, e cada execução extra repete a parte compartilhada da leitura de uma execução: o cartão, o interpretador do chunk e seus geradores. Manter 250.000 põe a maioria das execuções perto de 300.000, onde cada uma compacta uma vez e lê de novo o que suas unidades posteriores precisam. `motion` parte 2 releu cerca de 50.000. Os dois custos são próximos. Então a margem vai para a escolha que não depende de M109. Essas contagens são uma dedução de linhas e linhas anotadas. O orquestrador calcula os cortes a partir de `--report` pela regra.
2. *Resolver unidade a unidade, com um checkpoint depois de escritas as linhas de cada unidade.* Então uma compactação que ainda venha cai onde seu resumo guarda o que foi resolvido. É como uma execução S2 (a) já era mandada trabalhar (plan.md, "S2: the chunks"). O cartão dos sobreviventes nunca o dissera.
3. *Um gerador por parte, nomeado em `order.json` pelo commit da seção* (acima).

O passo como um todo: as seis execuções feitas mais as execuções restantes no novo corte chegam a cerca de 1,6 milhão feito e cerca de 4 a 5 milhões por vir à razão medida. Isso está acima dos 3.700.000 que o plano escreveu nas contagens de T8. T8b aumentou as contagens (tooltip de 25 entradas para 62, por exemplo), e o plano já dizia que o total é reajustado das contagens de T8b. O rendimento acima é por que o passo é mantido inteiro.

**Alternativas que perderam.**
- *Reajustar agora o termo por entrada às seis execuções.* Seis execuções, uma delas puxada pela releitura de uma compactação, dão uma inclinação instável: cerca de 6.600 por entrada e 69.000 por execução sem `motion` parte 2, e um intercepto negativo com ela. O corte só precisa da razão, lida das seis.
- *Manter 250.000 e aceitar uma compactação na maioria das execuções.* Se apoiaria em M109 ser respondida a favor da compactação, o que ninguém mediu ainda (acima).
- *Cortar em 150.000 para que quase nenhuma execução compacte.* Cerca de 30 execuções, cada uma repetindo a leitura compartilhada, para remover um risco que os checkpoints por unidade já mantêm pequeno.
- *Deixar a execução editar ela mesma `order.json`.* Dois escritores de um arquivo. O orquestrador o escreve para todo outro passo.

**Expectativas.** E284 parcial: a soma está no limite, a mediana está dentro dele, e a cláusula "nenhuma execução compactando" está refutada. Nova: E289 (o corte, os checkpoints por unidade e `order.json`, lida na última integração). A contagem de M109 agora inclui as linhas que as execuções de sobreviventes escreveram depois de uma compactação ([`docs/workflow/questions.md`](../workflow/questions-ptbr.md)).

**Confiança.** Alta na verificação `next` e na frase de `order.json`: ambas foram ensaiadas ou lidas contra a ferramenta. Alta de que os quatro escapes altos são do tipo já respondido no seu produtor. Média em 200.000. Apoia-se numa razão de seis execuções, e os chunks de navegador por vir podem chegar mais alto, como suas execuções S2 (b) chegaram (1,43). A linha de relatório do vigia em 1,5 vez a estimativa continua o alarme.

**Reabre.** E289 refutada: duas em quatro das execuções restantes compactando, ou uma compactação que não siga o checkpoint de uma unidade. Uma execução de chunk de navegador em 1,5 vez seu valor ou mais (o corte precisaria então da razão própria desse chunk). M109 decidida contra linhas seguras para compactação (o corte seria então a única guarda).

**Texto que obriga.** `docs/parity/ferrum-view/plan.md`: a linha "S4, survivors" (o corte, um gerador por parte, checkpoints por unidade) e "Expectations settled in this stage" (E289). `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" ("Settle unit by unit", "New fixtures"). `tools/card_check.py` (`next`) e sua linha em [`tools/README.md`](../../tools/README-ptbr.md). [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) M109 "Blocks". Ledger: o resultado de E284, E289, e o escape de cartão de `order.json`.

**Conferido contra.** `docs/progress/ledger.jsonl` da linha "Method review at the survivors' pilot; Q161" em diante: toda nota de passo (tokens, valores, compactações), e o defeito e a causa de todo escape. `tools/ledger.py usage --timeline` nas seis transcrições de sobreviventes (`agent-ab6bff0cf0fa96f7c`, `a882145485b7cab1d`, `aebe9c1eb5928a8c8`, `aa9926bc4364a0c69`, `ab1616b0dac7441ea`, `af5e64324b704e799`): requisições de checkpoint, fronteiras de compactação e as leituras de `tools/spec_check.py`. `tools/spec_check.py` lido na sua verificação de `order.json` ("order.json names generators that do not exist") e no seu laço de regeneração. `python3 tools/spec_mutants.py ferrum-view <c> --report` para os cinco chunks restantes (as contagens acima). `git show aed346d` e `e121fe6` dos arquivos de comportamentos de motion (os textos originais de B30 e B32). `tools/card_check.py` com `--rev 5a8d21d --section layer` (reprova `next`) e `--rev 31cdf73 --section "motion part 2"` (passa). No cartão atual dá as mesmas quatro falhas de antes da edição, em seções de cabeçalho sem `**Redoes:**` e em `D4`.

## 2026-12-26 · A revisão de intervalo depois de `view` parte 3; M124

O consultor, tipo `method`, no limite de passo depois de `S4 survivors, view part 3`, onde `tools/ledger.py add step` imprimiu a revisão devida em 1.149.932 tokens de execuções de workers desde "The interval review after four survivor runs". Esses tokens são seis execuções de sobreviventes, cada uma integrada: `tooltip` partes 1 a 3 e `view` partes 1 a 3. A mesma chamada decidiu a parte de Q166 de que as execuções por vir precisam ([`docs/decisions/ferrum-view.md`](ferrum-view-ptbr.md) "2026-12-26 · Q166, for the survivor runs").

**O que as seis execuções deram.** 125 linhas sobreviventes: 77 viraram casos (uma fixture que mata o mutante, mostrada por `spec_mutants --write`), 44 equivalentes, 4 não registradas. São 62%, perto dos 68% das quatro execuções anteriores. O passo continua achando resultados do cm6 que nenhuma fixture cravava, que é para o que serve.

**Para onde foram os tokens.** 1.149.932 contra valores de 1.038.500: 1,107 somado. As razões foram 1,10, 1,17, 1,15, 0,82, 0,94 e 1,43, uma mediana de 1,125. Todas as doze execuções de sobreviventes até agora: 2.723.673 contra 2.296.500, 1,186. Nenhuma execução compactou. A maior foi `view` parte 3 em 236.462, e `.scratch/compact-log.jsonl` a mostra bloqueada em 231.015 a 232.426, abaixo do piso de 250.000. O corte em 200.000 fez o que foi fixado para fazer, e nada nestes números pede para movê-lo: a 1,19 um valor de 200.000 é uma execução de cerca de 237.000. Nenhum valor é reajustado no meio da etapa (M62).

**E289, suas seis primeiras medidas.** Li as seis transcrições (`agent-a0859b59e544d2a01`, `a86e9bc4ca1a4dd31`, `a64b9c40f1ad9c5c7`, `a78b60f345bcb46b4`, `a710e47e1e475808a`, `a01465f2f2957a3ec`). Nenhuma compactou. Cada uma marcou checkpoints, entre 2 e 12. Nenhuma execução leu `tools/spec_check.py`: as únicas ocorrências do seu nome são execuções dele e um `ps` que procurou seu processo. Toda cláusula se sustenta até agora. A expectativa fica em aberto até a última integração.

**Defeitos achados por um passo posterior, pelo passo que os fez.**
- *Dois textos de linha altos.* `view.HoverPlugin.mousemove.B3` foi feito pela execução S2 (a) de `tooltip` (b17db82). Seu texto ali diz que `posAtCoords` preciso é "null outside text", e suas sondas movem o ponteiro só dentro de texto. `view.scrollRectIntoView.B9` foi feito pelo matcher de `view` de S4 (5627a4b, 2026-12-25). Seu texto ali diz que um movimento "made in full (within 1 px)" muda para `nearest`, e suas fixtures guardam só movimentos completos e limitados, nenhum abaixo de 1 px. Cada uma é uma afirmação sobre uma classe de entradas que nenhum caso rodou. Esse é o tipo que a revisão do piloto dos sobreviventes respondeu no seu produtor em 2026-12-26 ([`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §5 item 2). Os dois textos antecedem essa mudança, então nenhum é uma recorrência. Ambos os passos estão fechados para este crate, e E287 mede a mudança no próximo crate. `view.EditorView.dispatch.B3` (baixa) é do mesmo tipo: um perigo enunciou o que `tsc` admite sem rodar uma verificação de tipos.
- *Vinte e cinco textos baixos*, cada um um caso que o texto antigo deixou de fora, que sua nova fixture agora enuncia. É o passo funcionando como planejado.
- *Uma citação por número de seção* (`S1 dispositions (2) point 3` por `(3)`) em nove notas de skeleton de `tooltip`, feita pela sua execução S2 (a). O orquestrador as corrigiu na integração da parte 2. Uma verificação de que um título citado existe não a teria pego, já que os dois títulos existem. É uma instância e nenhuma mudança.

**M124. Duas execuções de sobreviventes resolveram mutantes do mesmo código `DROP` de modos diferentes.**

*A decisão.* O que resolve tal linha é a disposição do código, não se um comportamento enuncia o código. Uma diferença que só aparece em código cujo `DROP` está em vigor qualifica-se como `equivalent` pela razão `DROP`, também quando um comportamento enuncia esse código com fixtures. Um caso ali só é escrito quando a execução não consegue mostrar que a diferença fica dentro desse código. A razão não se qualifica onde uma pergunta em aberto põe em questão a disposição do código, ou onde uma decisão que esta etapa toma em S5 o mantém em aberto. Tal linha é resolvida por um caso ou por outra razão. Uma decisão que depois traga código `DROP` para o escopo reabre as linhas cujo `equivalent` se apoia em `DROP` nas suas linhas.

A chamada de D4 em S5 agora também decide se o núcleo calcula, sobre os contêineres de rolagem que uma superfície relata, o que a caminhada de `scrollRectIntoView` faz entre um contêiner e o seguinte (`dom.ts:221-232`, `view.scrollRectIntoView.B9`). Achar os contêineres continua sendo da superfície.

*Por quê.*
- Um comportamento sobre código `DROP` não significa que o Ferrum deve sua saída. Tais comportamentos existem porque todo site alcançado deve ser nomeado, e o design de replay decide cada op (`raw/replay.jsonl`). `tooltipPlugin.update.B3` e `readMeasure.B3` enunciam os modos de posição CSS, e `EditorView.update.B7` enuncia o branch do observador de DOM. Os três são `DROP` por decisões em vigor (S1 dispositions (3) point 3, D8). Um caso ali crava uma saída que o replayer pulará, e custa uma preparação de página e uma entrada de gerador.
- Um `DROP` cuja disposição ainda está em aberto é diferente. Um `equivalent` ali presume a resposta "o Ferrum não deve nada". Se a resposta for a outra, um resultado forçado fica sem cravar e ninguém vê. Um caso custa uma fixture que o replayer pode pular, o que todos veem. Erros não vistos pesam mais, então o caso aberto recebe o caso.
- Seis perguntas em aberto do `ferrum-view` põem em questão uma disposição `DROP`: Q87, Q128, Q143, Q146, Q150 e Q155, em `render` e `input`, os chunks ainda por rodar. Então a distinção encontrará linhas reais ali.
- D4 é o outro ponto em aberto da caminhada. A linha de contrato de `view.cm6.049` diz "the walk (nested scrollers, fixed and sticky) is DROP", de S1. Mas o que o cm6 calcula entre dois contêineres não precisa de navegador: o retângulo movido pela rolagem feita e recortado à caixa, a estratégia virada para `nearest`, as margens dentro do contêiner descartadas. Se toda superfície o escreve, a paridade entre superfícies é de cada superfície manter. Um editor dentro de uma vista rolável da aplicação mantém o cursor à vista só por esse cálculo: um outliner de muitos editores pequenos, ou um editor embutido numa nota. Decidir isso é de D4, em S5, com suas linhas de contrato. Nomeio-o ali para que o ponto aberto seja visível às execuções.
- Sob esta regra as duas execuções que M124 achou já concordam. Os equivalentes da parte 1 (linhas 7, 10, 20, 24 e 28, `dom.ts:141-154`) estão em achar contêineres, cujo `DROP` está em vigor. Os casos da parte 2 em `:227`, `:233` e `:234` são casos admissíveis ali. As linhas da parte 2 em `:221-232` foram resolvidas por casos ou por "one result" (linhas 97 e 107), nunca por `DROP`. Nada é reaberto. Os 24 equivalentes `DROP` dos chunks integrados estão ou em código cujo `DROP` está em vigor (os modos de posição CSS, o observador de DOM, a montagem de estilos, `browser.ios`) ou em achar contêineres. As linhas 77, 83 e 85 se apoiam primeiro em "one result".

*Alternativas que perderam.*
- *Um comportamento que enuncia o código o resolve por um caso.* Tentei isto primeiro como verificação. Nos chunks integrados sinalizaria 24 linhas, a maioria em código que decisões em vigor descartam, como os modos de posição CSS. Cada caso cravaria uma saída que nenhum código do Ferrum lê. Gasta uma execução em linhas onde um erro não custa nada.
- *A razão `DROP` sempre qualifica.* Essa regra deixaria as execuções de render e input escreverem equivalentes no código de que Q143, Q146, Q150 e Q155 tratam. Essas são as linhas cujos resultados S5 pode decidir que o Ferrum deve.
- *Uma verificação em `spec_mutants --check`.* Se uma disposição está aberta é uma leitura de perguntas, não um fato nas linhas. A lista escrita à mão de intervalos de linhas de que tal verificação precisaria é uma segunda descrição que envelhece ([`docs/workflow/evolution.md`](../workflow/evolution-ptbr.md) §5). A segunda amostra lê os equivalentes sorteados contra as razões (E288).

*Confiança.* Alta na regra, já que segue a assimetria entre erros não vistos e vistos que este método pesa em toda parte. Média em nomear o cálculo da caminhada em D4: apoia-se num uso que o primeiro consumidor pode ter (vários editores numa vista rolável), não numa medição. Nomeá-lo custa um ponto numa chamada que já lê a linha.

*Reabre.* A segunda amostra sorteia um `equivalent` que se apoia em `DROP` em código que uma pergunta em aberto nomeia (E290). Ou a chamada de D4 acha o cálculo da caminhada claramente de uma superfície, o que só removeria o ponto.

**Expectativas.** E289 parcial (acima). Nova: E290.

**Perguntas de método em aberto.** M109 é decidida no fim de S4. M96 é decidida antes do primeiro texto `# Panics` do `ferrum-view`. Nada neste intervalo muda nenhuma das duas.

**Texto que obriga.** `docs/parity/ferrum-view/plan.md`: a linha "S4, survivors" (b), a razão `DROP`, e o item D4 de "Decisions this stage takes, and when". `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" (b). M124 removida de [`docs/workflow/questions.md`](../workflow/questions-ptbr.md). Ledger: o resultado de E289, e E290.

**Conferido contra.** `docs/progress/ledger.jsonl` da linha depois de "Method review after four survivor runs" (o escape de order.json) até a linha de passo de `view` parte 3: toda nota de passo, valor e contagem de tokens, e o defeito, made_in e causa de todo escape. As razões foram calculadas dessas linhas. Cada uma das seis transcrições foi lida com um script sobre seu `message.usage` (contexto de pico), suas chamadas de ferramenta (`ledger.py checkpoint`, qualquer leitura de `tools/spec_check.py`) e seus marcadores de compactação. A cauda de `.scratch/compact-log.jsonl` foi lida para `a01465f2f2957a3ec`. `git show b17db82:…/raw/tooltip-behaviors.jsonl` e `git show 5627a4b:…/raw/view-behaviors.jsonl` deram os textos originais de `mousemove.B3` e `B9`. `raw/view-mutants.jsonl` foi lido nas linhas 7, 10, 20, 23, 24, 28, 32, 77, 83, 85, 96, 106 e 108. Um script contou as linhas `equivalent` que citam `DROP` em todo `raw/*-mutants.jsonl` contra os intervalos `cm6` de `raw/behaviors.jsonl` (`tools/chunk_checks.py` `ranges`): decoration 1, extension 2, tooltip 11, view 10. Li as linhas 75 e 113 de `tooltip` e a linha 157 de `view` contra seus comportamentos. `raw/units.jsonl` foi lido em `dom.ts:134`, e `raw/contracts.jsonl` na linha de `view.cm6.049`. Os títulos `## Q` de `docs/parity/ferrum-view/questions.md` foram buscados atrás de um `DROP` em questão (Q87, Q128, Q143, Q146, Q150, Q155). `tools/spec_mutants.py` `check` foi lido: só testa que um `equivalent` não está vazio.

## 2026-12-27 · A revisão de intervalo depois de `render` parte 4; M125

O consultor, tipo `method`, no limite de passo depois de `S4 survivors, render part 4`, onde `tools/ledger.py add step` imprimiu a revisão devida em 1.096.080 tokens de execuções de workers desde "The interval review after `view` part 3; M124". Esses tokens são cinco execuções de sobreviventes, cada uma integrada: `view` parte 4 e `render` partes 1 a 4.

**O que as cinco execuções deram.** 100 linhas sobreviventes em 83 entradas: 28 viraram casos (uma fixture que mata o mutante, mostrada por `spec_mutants --write`), 70 equivalentes, 2 não registradas. A parcela de casos caiu para 28%, de 62% e 68% nos dois intervalos anteriores. A queda tem uma razão no código, não nas execuções: as linhas de `render` estão em grande parte em código cujo `DROP` está em vigor (a guarda de depuração `LOG_builder`, quinze linhas; ler uma composição do DOM, oito; a lista de gaps do observador, três), e em parâmetros de `attrsEq` e `updateAttrs` que nenhum chamador passa. Onde uma pergunta em aberto mantém o código aberto, as execuções escreveram casos como M124 pede: as linhas 287 e 288 de `view` parte 4 (Q87), as linhas 56, 67, 104 e 109 de `render` parte 2 (Q150, Q146).

**Os equivalentes `DROP` de `render` parte 4, lidos contra M124.** O orquestrador apontou dois grupos. Ambos estão resolvidos corretamente.
- As linhas 364, 386, 403 e 404 se apoiam no `DROP` de ler uma composição do DOM (D8). Esse `DROP` está em vigor, e o código o mostra mais fortemente do que as linhas dizem: `DocView.update` só lê uma composição do DOM quando `!this.view.observer.editContext` (`mirrors/cm6/view/src/docview.ts:73`). No caminho `EditContext` do próprio cm6, que D8 faz do Ferrum, esse código nunca roda. Q109 e Q121 perguntam de onde vem o intervalo de composição de `applyDefaultInsert` sob D8 (`domchange.ts:244-250`); nenhuma põe em questão a leitura de composição do redesenho.
- As linhas 420, 423 e 427 se apoiam em `DOMObserver.updateGaps` ser `DROP` (`domobserver.ts:171`, a razão da unidade de `DocView.updateInner`). Q155 pergunta só o que acontece com as saídas de fixtures que guardam o `estimatedHeight` de um widget de gap, não o observador. A linha 420 também se apoia em "one result" (a lista é vazia dos dois lados quando o viewport cobre o documento).

**Para onde foram os tokens.** 1.096.080 contra valores de 883.000: 1,241 somado, o mesmo dos 1,25 de que o corte foi fixado. As razões: `view` parte 4 1,87, `render` partes 1 a 4 0,62, 1,43, 0,91, 1,33 (`render` sozinho 1,10). Três compactaram uma vez, cada uma num ponto seguro depois de um checkpoint (`.scratch/compact-log.jsonl`). Li as três transcrições (`tools/ledger.py usage --timeline`):
- `render` parte 2 (agent-af9d71b093d660691) compactou em 261.925, na requisição 96 de 104, depois do seu checkpoint "all 22 rows settled". Depois dele a execução rodou `--check` e relatou. Nada foi relido e nada escrito.
- `render` parte 4 (agent-afb6796d630da4d38) compactou em 253.020, na requisição 94 de 100, depois de toda linha escrita. Depois dele a execução rodou `spec_check --chunk render` e relatou.
- `view` parte 4 (agent-ab2152de643644bef) alcançou sua linha de relatório em 1,5 vez seu valor (requisições 76 e 77), foi retomada, e compactou em 256.305 (requisição 81). Depois dele, releu `editorview.ts`, a seção do seu cartão, seu gerador e o interpretador (requisições 82 a 100, cerca de 40.000 tokens) e então editou textos de comportamento e vínculos de fixture (requisições 101 a 111). São as únicas linhas do período escritas depois de uma compactação; a contagem de M109 agora as nomeia.

O que determina o tamanho de uma execução aqui é o número de casos que escreve, mais do que suas entradas: `render` parte 1 não escreveu nenhum caso em 91.935 tokens, a parte 3 dois em 169.645, a parte 4 cinco em 266.523, a parte 2 sete em 269.375, e `view` parte 4 catorze em 298.602, vários precisando de ops de página novos no interpretador (a execução o disse no seu balanço). O valor orça entradas, e nenhum dado antes de uma execução diz quantas das suas linhas virarão casos. Então nada no valor muda agora: M62 reajusta um valor no fim da etapa, e esse reajuste deve testar um termo por caso escrito ao lado do termo por entrada (E291).

**E289, lida de novo.** Sua cláusula "at most one in four compacts" está superada neste intervalo (três de cinco) e no limite no total (três de onze execuções desde o corte). Leio-a pelo que ela guarda: o corte existe para que nenhuma linha seja escrita depois de uma compactação enquanto M109 está aberta. Duas das três compactações vieram depois da última linha, porque uma execução perto de 1,25 de um valor de 200.000 termina logo acima do piso de 250.000 onde um ponto seguro permite uma compactação (M113); custaram um resumo e nenhuma releitura. A terceira veio depois da linha de relatório do vigia, numa execução que o valor orçou baixo. Cortar mais baixo, em 170.000, acrescentaria cerca de uma execução em seis entre input e heights, cada uma repetindo o cartão, o interpretador e os geradores, para remover compactações que custam quase nada. O corte fica em 200.000. A cláusula de E289 é revista para o que servia: nenhuma execução que fique dentro de 1,5 vez seu valor escreve uma linha depois de uma compactação.

**Defeitos achados por um passo posterior, pelo passo que os fez.**
- *Onze textos de linha baixos*, cada um um caso que o texto antigo deixou de fora, que sua fixture agora enuncia (`view.EditorView.measure.B8`, `B13`, `B15`; `addBlockWidget.B2`, `TileUpdate.run.B2`, `preserve.B10`, `emit.B13`, `DocView.update.B8`, `B9`, `B10`, `updateInner.B8` de `render`). Sete foram feitos por execuções S2 (a), quatro pelo matcher de `render` parte 4 de S4. É o passo funcionando como planejado. Nenhum escape alto no período.
- *Duas notas de skeleton* da execução S2 de `render` parte 2 (`buildtile.ts:363`, `:407`), cada uma julgando o alcance a partir de parte do que alcança o site. O passo de sobreviventes é o passo que acha este tipo, já que um mutante num site que uma nota chama de não alcançado sobrevive e volta a uma execução de sobreviventes.
- *Uma golden_note que dizia que nenhum programa alcança um site que uma fixture alcança*: `view.EditorView.measure.B9` ("Viewport failed to stabilize", `editorview.ts:458`), feita pelas execuções S2 (a) e (b) de `view`. É a terceira do seu tipo, depois de `view.wrappedLine.B2` e `view.EditorView.posAtCoords.B23`. Na revisão de 2026-12-26 deixei o tipo sem mudança com o fundamento de que a verificação de M120 reprova o `spec_check` completo uma vez que uma fixture alcance um site cuja razão o chama de não alcançado. Esse fundamento estava errado: a verificação de M120 lê só as tabelas de razões de `verification.md` (`reason_sites` de `tools/spec_check.py`), e uma golden_note não é uma. Eu não tinha lido a função. O tipo agora é M125, abaixo. Registro minha afirmação como escape da classe `decision`.
- *O cartão: um gerador nomeado em `order.json` antes de a execução saber que escreveria um* (seção de `render` parte 1). O orquestrador corrigiu as seções da parte 2 em diante (a execução acrescenta seu gerador só se escreve uma fixture), mas deixou o "Survivors: every run" do cartão dizendo que o commit da seção o nomeia e "Never touch `order.json`", e a linha do plano dizendo o mesmo. Duas descrições de uma regra, uma obsoleta, lidas por toda execução da parte 2 em diante. Ambas agora dizem o que as seções dizem.

**M125. A afirmação de uma golden_note de que nada alcança um site é conferida contra a cobertura.**

*A decisão.* `tools/spec_check.py` reprova, na execução completa e com `--chunk` para os comportamentos dos chunks nomeados, todo site que a `golden_note` de um comportamento nomeia entre crases pelo caminho inteiro (`mirrors/…:<line>`), num arquivo que a cobertura da execução guarda, quando a execução não deixa nenhum site não alcançado naquela linha (`golden_stale`). Um site que é o site de uma linha de mutante `survived` cuja `golden_note` nomeia o comportamento fica de fora, já que uma diferença não registrada está onde fixtures alcançam. O cartão e a linha do plano dizem que tal nota é corrigida ou removida junto com o texto do seu comportamento, e que um site que uma nota cita só como evidência é escrito sem crases.

*Por quê.* Uma golden_note que diz que nenhum programa alcança um site é uma afirmação que a execução completa já refuta no momento em que uma fixture alcança o site: o site sai da lista de não alcançados. É uma comparação de duas listas que a ferramenta guarda ([`docs/workflow/evolution.md`](../workflow/evolution-ptbr.md) §4 pergunta 2), a mesma que M120 fez para as tabelas de razões. Até agora só uma execução de sobreviventes resolvendo um mutante naquele mesmo site podia achá-la, e só para os sites que T8 mutou. Uma fixture acrescentada por uma execução que alcança um site que a nota de outro comportamento chama de não alcançado não foi achada por ninguém. Tal nota também isenta seu site de precisar de razão em `verification.md` (`cited_sites`), então uma nota falsa esconde o site também da verificação de cobertura.

*Ensaiado.* No `raw/coverage.jsonl` commitado (93d891ff, 563 sites não alcançados) e nos 1.696 comportamentos: quatro pares. `view.ViewState.update.B1` cita `editorview.ts:321` como evidência, o chamador que passa uma atualização não nula; sob a nova regra é escrito sem crases, pela execução de `heights` de quem é o comportamento. `view.InputState.keydown.B6` diz que `input.ts:177` e `:178` são parcialmente alcançadas e `:179` (`mods.shiftKey = false`) nunca rodou, e a cobertura de nenhum commit listou essas linhas como não alcançadas (ca241954, 537558f1, 93d891ff). `python3 tools/spec_check.py ferrum-view --chunk input` com a ferramenta mudada (5 min 8 s) reprova exatamente nesses três sites: as próprias fixtures de `input` rodam a linha 179, então a afirmação da nota é falsa. Suas linhas de mutante nessa entrada, 367 e 369 a 373, são sobreviventes ainda não resolvidos, e a execução de sobreviventes de `input` os resolve e corrige a nota na mesma leitura. `--chunk layer` (1 min 12 s) passa, imprimindo 0 para a nova linha. Um defeito feito de propósito (uma nota nomeando `input.ts:132`, um site não alcançado, depois o mesmo com esse site removido do conjunto não alcançado) deu nenhum par e depois exatamente esse par. `--chunk render` (3 min 43 s), a verificação do passo seguinte, passa, imprimindo 0: `render` parte 5 não encontra nenhuma falha desta mudança.

*Alternativas que perderam.*
- *Imprimir os pares sem reprovar.* Uma lista que ninguém é obrigado a atender é o que M120 achou faltando. Um par falso custa ao produtor remover duas crases.
- *Ler todo site entre crases, caminhos curtos também.* O cartão pede que uma golden_note nomeie seu site pelo caminho inteiro, e a forma curta é como notas citam evidência. Ler as duas sinalizaria citações que não são afirmações.
- *Só uma frase de cartão.* O defeito é determinado por dados em toda execução, inclusive execuções que nunca encontram a nota.

*Confiança.* Alta na verificação: compara dados que a execução calcula, foi vista reprovar num defeito feito de propósito, e em dados reais levantou uma citação de evidência e uma nota que as fixtures do seu próprio chunk tornam falsa. Média na regra das citações de evidência: uma nota cuja razão é o código de um site alcançado (um chamador, uma desreferência) o cita, e o produtor deve então escrevê-lo sem crases.

*Reabre.* Uma golden_note cuja afirmação de nenhum alcance é sobre um branch numa linha cujos outros branches são alcançados, onde os sites da cobertura por linha não os distinguem (a verificação então passaria uma nota que deveria reprovar; nenhuma achada em dados reais). Um crate cujas golden_notes citem sites alcançados como evidência com frequência suficiente para a regra das crases custar mais do que a verificação acha.

**Expectativas.** E289 revista (acima). Novas: E291 (o termo por caso no reajuste), E292 (M125).

**Perguntas de método em aberto.** M109 é decidida no fim de S4; sua contagem agora nomeia as linhas de `view` parte 4 depois da sua compactação. M96 é decidida antes do primeiro texto `# Panics` do `ferrum-view`. Nada neste intervalo muda nenhuma das duas.

**Texto que obriga.** `tools/spec_check.py` (`golden_stale`, `GOLDEN_STALE`, o bloco de cobertura, sua docstring); [`tools/README.md`](../../tools/README-ptbr.md), sua linha. `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" (a frase da golden_note; "New fixtures" e a proibição de `order.json`). `docs/parity/ferrum-view/plan.md`, a linha "S4, survivors". [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) M109 "Blocks". Ledger: E289 revista, E291, E292, e o escape da minha afirmação de 2026-12-26.

**Conferido contra.** `docs/progress/ledger.jsonl` linhas 1657 a 1677 (toda nota de passo e escape do período); as razões e os casos por execução calculados dessas notas. `tools/ledger.py usage --timeline` em agent-ab2152de643644bef, agent-af9d71b093d660691 e agent-afb6796d630da4d38 (requisições de compactação, o que foi lido e escrito depois). `.scratch/compact-log.jsonl` a partir de 2026-12-26T18 (decisões allow por agente). `raw/render-mutants.jsonl` linhas 364, 386, 403, 404, 420, 423 e 427 lidas inteiras; `mirrors/cm6/view/src/docview.ts:66-80`; Q87, Q109, Q121, Q143, Q146, Q150, Q155 e Q162 em `docs/parity/ferrum-view/questions.md`, e uma busca ali por `findCompositionRange`, `findCompositionNode`, `touchesComposition`, `updateGaps`, `hasComposition`. `tools/spec_check.py` `reason_sites`, `coverage_stale`, `cited_sites`, `coverage_missing` e o bloco de cobertura, lidos antes da mudança; `raw/input-mutants.jsonl` linhas 350 a 373; `git show` de `raw/coverage.jsonl` em ca241954, 537558f1 e 93d891ff; `git log -S` na nota de B6 (537558f1). `tools/card_check.py` no cartão: as mesmas quatro falhas antes e depois da edição (`D4`, três seções de cabeçalho sem `**Redoes:**`). `python3 .claude/hooks/guard.py paths consultant` em todo caminho escrito.

## 2026-12-27 · M126 · A cobertura que conta como rodada uma parte nunca rodada de uma linha

O consultor, tipo `method`, só sobre M126 (levantada pelo orquestrador depois de `S4 survivors, input part 1`). Nenhuma revisão do método foi feita nesta chamada.

**A pergunta.** `tools/spec_check.py` lê uma linha como alcançada quando uma instrução nela tem contagem diferente de zero, e uma branch como alcançada quando sua contagem é diferente de zero. M119 (um site deve uma razão), M120 (uma razão se torna falsa) e M125 (a afirmação de nenhum alcance de uma `golden_note` se torna falsa) leem todos esse conjunto. A execução de sobreviventes de `input` mostrou `mods.shiftKey = false` (`mirrors/cm6/view/src/input.ts:179`) nunca rodada antes das suas próprias F1073 e F1074, enquanto a cobertura a contava como alcançada. A medida está errada, e onde?

**Qual é a causa.** Duas partes, ambas rastreadas.
- *c8 conta uma linha a partir de um intervalo que cobre a linha toda.* v8-to-istanbul o diz em `applyCoverage`, e é por desenho. Uma linha que guarda uma parte nunca rodada (o corpo de um `if` sem chaves, o lado direito de `&&`) conta portanto como rodada, e só uma branch de contagem 0 mostra a lacuna. No arquivo de cobertura de uma página de `input` (`coverage-browser-1557662-1798343898520-3.json`), c8 dá à linha 179 uma contagem de 1 e à branch `179:8` a `179:29` uma contagem de 0. Então a contagem de linha nunca é evidência de uma parte de uma linha; a branch é, desde que sua contagem seja exata.
- *A mescla de vários scripts por c8 infla as contagens de branch.* Toda página de um chunk de navegador carrega seu próprio bundle na sua própria URL (`.scratch/browser-runner/ferrum-view-<chunk>-<pid>/bundle.js`), e `browser_coverage` deu todos a uma execução do c8. c8 mescla os dados brutos do V8 de uma URL com exatidão, por offsets. Entre URLs mescla os relatórios por istanbul-lib-coverage, cujo `mergeProp` dá a um intervalo que um relatório lista e outro não a contagem do contêiner mais próximo desse outro relatório. Sobre os oito processos dos geradores de `input` além de `gen-mut.ts`, c8 deu a `179:8` uma contagem de 77. As contagens brutas do V8 nesse offset do texto de cada bundle, lidas sem o source map, somam 0. `merge_coverage` então indexava uma branch só pelo seu início, de modo que o corpo de um `if` e o código depois dele, que podem começar no mesmo lugar, eram somados numa só.

Então a nota de B6 era verdadeira até `gen-mut.ts` (3 execuções, de 2 páginas, pelas contagens brutas), e o relatório do c8 nomeado em M126 é posterior a ela. A dedução de M126 (esbuild reescrevendo o `if`) não era a causa: a build não minifica (`tools/cm6/browser.ts`).

**A decisão.** A ferramenta mede com exatidão, e o cartão não muda.
- `browser_coverage` roda o c8 uma vez por bundle de página (os arquivos de cobertura agrupados pelas URLs dos seus scripts, quatro execuções do c8 por vez), para que cada relatório seja exato para seu script.
- `merge_coverage` junta o relatório do Node e os relatórios dos bundles. Uma linha é alcançada quando algum relatório a alcança. Uma branch é um intervalo da fonte (seu início e seu fim). Sua contagem num relatório que a lista é a desse relatório. Num relatório que não a lista, ela rodou onde rodou o intervalo mais interno que a guarda, a menos que os intervalos de contagem 0 desse intervalo a cubram por inteiro. Isso segue o que o V8 omite: um intervalo aninhado cuja contagem é a do pai, e todo intervalo dentro de um nunca rodado. O intervalo próprio de uma função conta como contêiner, porque o c8 lista um método que o V8 nunca compilou só como função: sem isso, um bundle que guarda a classe mas nunca chama `keydown` fazia `179:8` alcançada pelo intervalo da classe.
- A ferramenta imprime quantos intervalos contou como rodados só por uma lacuna deixada ao lado de um intervalo de contagem 0 que se cruza (o c8 mapeia as pontas de um intervalo para o último mapeamento nelas ou antes, então os dois braços de um condicional podem mapear para intervalos que se cruzam). Um leitor de cobertura os amostra contra as contagens brutas.

**Por quê.** A lista de sites é aquilo contra o que M119, M120 e M125 comparam, e um erro nela fica oculto na pior direção: um site contado como alcançado não deve razão e não reprova nenhuma verificação, então "um caso do cm6 que ninguém rodou" desaparece da especificação sem ninguém ver. A regra da linha inteira não pode ser mudada sem deixar o c8, e não precisa: contagens exatas de branch já mostram a parte nunca rodada, como a forma do cartão para uma nota de alcance parcial pede (Q40 e M115: a branch não alcançada entre crases). O que fez as branches mentirem foi a mescla, e a mescla é nossa.

A pergunta de forma que M126 levantou já está resolvida. Os sites alcançados de uma nota "Partly reached" são evidência, e o cartão diz que um site que uma nota só cita como evidência é escrito sem crases (M125). A execução de `input` parte 1 removeu a nota de B6, então nenhuma nota deste tipo resta a corrigir por esta razão.

**Ensaiado.**
- Nos arquivos de cobertura da execução de `input` de 2026-12-27 (66 páginas, 9 bundles; uma cópia guardada no rascunho do consultor): 0 sites saíram do conjunto não alcançado e 12 entraram (`buildtile.ts:507`, `:508`, `:530`, `:532`, `:538`, `:550`; `domobserver.ts:624`, `:627`, `:668`; `input.ts:144`, `:190`, `:192`). Dez dos doze, lidos contra as contagens brutas do V8 no texto do bundle sem o source map, contam 0 (`buildtile.ts:538` e `domobserver.ts:624` não foram lidos). `input.ts:179` continua alcançada ali, corretamente, já que `gen-mut.ts` a roda 3 vezes.
- Na execução completa de 2026-12-25 (`.scratch/spec-check`, 48 bundles, antes de `gen-mut.ts`), contada como pares (arquivo, linha): 529 sites antes, 547 depois; 0 saíram, 18 entraram, `input.ts:179` entre eles. Intervalos contados como rodados por uma lacuna ao lado de um intervalo que se cruza: 19 em `input`, 21 na execução completa. Dois desses cruzamentos lidos contra as contagens brutas rodaram ambos os braços: `domchange.ts:94` (56 e 2) e `tile.ts:349` (82 e 6).
- Visto reprovar num defeito feito de propósito: com as funções removidas como contêineres, o ensaio de `input` perdeu todos os 12 sites acrescentados.
- `python3 tools/spec_check.py ferrum-view --chunk layer` com a ferramenta mudada rodou de ponta a ponta e passou.

**O que muda para as execuções.** A nova medida só acrescenta sites não alcançados (nenhum saiu nos dois ensaios). O `spec_check --chunk` de uma execução de sobreviventes portanto não encontra nenhuma falha `GOLDEN_STALE` nova (pode encontrar menos), imprime uma linha a mais, e pode imprimir uma lista mais longa dos sites do seu chunk sem razão, o que não reprova `--chunk`. A execução completa depois dos sobreviventes reprova em cada site novo sem razão (M119). A linha "S4, survivors" do plano agora manda esses sites, por chunk, a execuções de cobertura como depois do último matcher, integradas antes de a segunda amostra ser sorteada, já que essa amostra sorteia sites de cobertura.

**Alternativas que perderam.**
- *Ler um site pelo ponto onde um intervalo começa, não pela lacuna que deixa.* Tentado: chamou 9 sites a mais de não alcançados em `input` e 7 na execução completa, entre eles `domchange.ts:94` e `tile.ts:349` (`input`) e `editorview.ts:457` (a execução completa), onde as contagens brutas mostram os dois braços rodando (`editorview.ts:457` e `:458`: 4 e 3). Sites falsamente não alcançados custam aos produtores razões para código que roda.
- *Manter a mescla do c8 e remendar suas contagens.* A inflação vem da regra de contêiner do istanbul, que não se distingue de uma contagem verdadeira depois de mesclada.
- *Carregar um bundle numa URL para toda página.* Mudança menor na entrada do c8, mas faria o caminho de saída da build ser compartilhado entre páginas e chunks concorrentes, e os bundles de chunks diferentes diferem (o esbuild renomeia símbolos), então uma URL compartilhada mesclaria textos diferentes por offset.
- *Ler só os dados brutos do V8, sem c8.* Exato, mas reconstruiria na ferramenta o tratamento de source map do c8. Mantido como a referência que o ensaio usou.
- *Uma frase de cartão mandando os produtores não confiarem nas contagens de linha.* O defeito está em dados que a ferramenta guarda, em toda execução, inclusive as que nunca olham.

**Confiança.** Alta de que o relatório de cada bundle é exato e de que a mescla não perde nenhum site não alcançado: mostrado nos dois ensaios e num defeito feito de propósito. Média nos intervalos contados como rodados por uma lacuna ao lado de um intervalo que se cruza: os dois lidos estavam certos, o resto (19 e 21) não foi lido um a um, e a ferramenta imprime sua contagem para que um leitor os amostre.

**Reabre.** Um site que a nova medida conta como alcançado e em que um mutante sobrevive a toda fixture que alcança sua entrada (o modo como T8 achou `:179`). Um intervalo amostrado da contagem de lacunas impressa que as contagens brutas mostrem nunca ter rodado. Uma versão do c8 ou do v8-to-istanbul que mude como mapeia as pontas dos intervalos.

**Expectativas.** E293 (abaixo, no ledger). E292 (M125) não está devida; sua medida agora lê as falhas `GOLDEN_STALE` sob esta medida.

**Texto que obriga.** `tools/spec_check.py` (`browser_coverage`, `merge_coverage`, a chamada em `main` e sua linha impressa, a docstring do módulo); [`tools/README.md`](../../tools/README-ptbr.md), sua linha. `docs/parity/ferrum-view/plan.md`, a linha "S4, survivors". M126 removida de [`docs/workflow/questions.md`](../workflow/questions-ptbr.md). Ledger: E293, e um escape da classe `tool`.

**Conferido contra.** `tools/spec_check.py` em HEAD bcc9e743: `browser_coverage`, `merge_coverage`, o bloco de cobertura de `main` (onde a lista de sites é escrita e `coverage_missing`, `coverage_stale` e `golden_stale` a leem) e a regra M119 da docstring do módulo, lidos antes da mudança. `tools/cm6/browser.ts` (a build: sem minify, source map externo; cobertura por página). `report` do c8@10, a mescla de `@bcoe/v8-coverage`, `applyCoverage` do v8-to-istanbul e `mergeProp` do istanbul-lib-coverage 3.2.2 no cache do npx. Execuções: c8 só em `coverage-browser-1557662-1798343898520-3.json` (linha 179 contagem 1, branch `179:8`-`179:29` contagem 0); c8 sobre os 58 arquivos dos oito processos não `gen-mut` (`179:8` contagem 77) contra as contagens brutas do V8 dos mesmos arquivos (0) e de todos os 66 (3, de 2 páginas); os dois ensaios acima, recontados dos seus relatórios guardados; as contagens brutas dos doze sites acrescentados, dos dois cruzamentos e de `editorview.ts:457-458` na execução completa; a regra do ponto contra a regra da lacuna nos dois ensaios; `--chunk layer`. `docs/parity/ferrum-view/plan.md` linha 130 (o item de cobertura do matcher e seu preço) e a linha "S4, survivors"; o "Survivors: every run" do cartão e a forma da golden_note do seu item 4. `python3 .claude/hooks/guard.py paths consultant` em todo caminho escrito.

## 2026-12-27 · A revisão de intervalo depois de `input` parte 2; M127

O consultor, tipo `method`, no limite de passo depois de `S4 survivors, input part 2`, onde `tools/ledger.py add step` imprimiu a revisão devida em 1.052.675 tokens de execuções de workers desde "The interval review after `render` part 4; M125". Esses tokens são cinco execuções de sobreviventes, cada uma integrada: `render` partes 5 a 7 e `input` partes 1 e 2. A chamada ao consultor sobre M126 caiu entre elas.

**O que as cinco execuções deram.** 101 linhas sobreviventes em 83 entradas: 56 viraram casos (uma fixture que mata o mutante, mostrada por `spec_mutants --write`), 45 equivalentes, nenhuma não registrada. `render` está resolvido (`spec_mutants --check` not settled 0). A parcela de casos subiu para 55%, de 28% no intervalo anterior, já que o código de `render` sob `DROP` (a guarda de depuração, a leitura de composição do DOM) terminou com a parte 4.

**Para onde foram os tokens.** 1.052.675 contra valores de 857.500, 1,23 somado. As razões: `render` partes 5 a 7 1,16, 1,22, 1,39; `input` partes 1 e 2 1,15, 1,23. Nenhuma execução compactou; a maior, `input` parte 1, terminou em 228.603, abaixo dos 250.000 onde um ponto seguro permite uma compactação. O corte de 200.000 se mantém como a última revisão o fixou, e a cláusula de E289 (nenhuma execução dentro de 1,5 vez seu valor escreve uma linha depois de uma compactação) é cumprida neste intervalo. A execução que mais custou pelas suas entradas, `render` parte 7 (1,39 em 14 entradas), escreveu mais casos, 16 linhas mortas. É o que o termo por caso de E291 deve testar no reajuste da etapa; nada no valor muda agora.

**Defeitos achados por um passo posterior, pelo passo que os fez.** Li cada linha de escape do período e as notas das execuções que as corrigiram, e o texto antigo da alta no commit que a escreveu.
- *Vinte escapes baixos de linha*, cada um um caso que o texto antigo deixou de fora, que sua fixture agora enuncia: sete achados por `render` parte 5, três pela parte 6, três pela parte 7, três por `input` parte 1, quatro pela parte 2. Dezoito foram feitos por execuções S2 (a) (2026-12-20 a 12-24), dois por matchers de S4 (`render` parte 4 e `input` parte 2, 2026-12-25). Duas eram afirmações de nenhum alcance escritas sem sonda (`view.DocView.measureTextSize.render.B2`; as duas notas de skeleton em `docview.ts:384`), uma uma rota nomeada a partir da leitura (`view.InputState.update.B4`). Todas foram escritas antes de 2026-12-26 18:49 (dce453c7), quando o passo produtor foi mudado para este tipo ([`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §5 item 2: um comportamento enuncia um resultado só para os casos que uma fixture ou sonda roda). Então nenhuma é uma recorrência, e o passo de sobreviventes é o leitor construído para achá-las. E287 mede a mudança do produtor na amostra de `ferrum-language`.
- *Um texto de linha alto*, `view.TextTile.coordsIn.render.B6`, feito por S2 `render` (a) parte 3 (43297966, 2026-12-21). Seu texto, lido no seu campo `corrected`: "Chromium's ranges of one character never gave a zero-width box in the probe, so switching the flag on changed no value". Um hífen suave numa quebra suave dá um, e a página Safari então devolve outro retângulo (F1048, F1049, F1052, F1053). É a afirmação sobre uma classe a partir dos casos tentados que a mudança do produtor responde, feita antes dela. Mas mostra algo que a mudança não diz. A afirmação era sobre o que o layout de um navegador dá. No Ferrum esse número é uma resposta de uma superfície pelo contrato de layout (D4), então "Chromium never gives it" não seria razão mesmo que fosse verdade. As execuções de sobreviventes julgam equivalentes sobre tais números daqui em diante. O resto de `input` lê coordenadas de ponteiro (`getClickType`, `input.ts:662` em diante), e as 208 linhas de `heights` estão em boa parte em guardas sobre valores medidos (`viewstate.ts:279`, `:281`, `:338`, `:346-347`; `heightmap.ts:464-473`). A razão (b) do cartão, "no input Ferrum's types can express", não diz que um valor medido é tal entrada. Uma execução pode ler "input" como só as entradas do editor e resolver uma guarda por "the page never measures 0". Esse erro ficaria oculto: a linha continua resolvida, e só uma amostra sorteada poderia pegá-lo. A regra agora está escrita onde as execuções e os verifiers da segunda amostra leem as razões (abaixo).
- *O escape de cartão da seção de `input` parte 1* (carregava a leitura do meu ensaio de M125 de `input.ts:177-179`) e *o escape de ferramenta* por trás dele foram rastreados e corrigidos na chamada de M126 (f548d2e9). Sua cobertura agora roda por bundle de página, e `input` parte 2 passou sob ela na sua integração.
- *Notas de skeleton falsas, lidas entre chunks.* `spec_mutants --report` lista os mutantes mortos numa entrada anotada cuja nota diz que nada a alcança. Nas linhas commitadas de todo chunk lista uma: `tooltip.ts:52`, cuja nota diz que `if (!tip) continue` "is reached by no input". Refere-se ao `continue`, que nenhuma entrada toma, e forçá-lo tomado mata o mutante. Isso é verdade. Uma verificação que comparasse notas com as contagens `reached` dos mutantes sinalizaria dez notas em todos os chunks, cada uma uma afirmação sobre um lado de uma entrada alcançada. Distingui-las de uma afirmação sobre a entrada precisa da branch que a nota nomeia. Isso é uma leitura, que o passo de sobreviventes faz em cada entrada anotada do seu intervalo. Nenhuma mudança.

**Os ops que as execuções acrescentaram como `harness`, e M127.** O orquestrador apontou os ops deste período que modelam a página: `page.keyboard`, `window.noVisualViewport`, `page.windowScroll`, `view.createShadow`, `page.shadowActive`, e a opção de widget `coordsSeq`. `coordsSeq` é um `WidgetType.coordsAt` respondendo diferente a chamadas idênticas. É uma entrada, já que `WidgetType` é aberto e um widget em Rust pode guardar estado atrás do seu método. `page.keyboard` define `window.visualViewport.height`, um valor que o cm6 lê, no modelo da execução do que um teclado iOS aberto deixa. Se esse modelo estiver errado, só o rótulo do caso está errado: a fixture ainda registra o cm6 num valor que uma plataforma pode relatar. Continuei a ler a partir deles, e o achado é mais antigo que estas execuções.

*M127. Um op só `harness` de um chunk de navegador é contado como esperando seu replay.*

*A decisão.* `tools/spec_check.py` conta, entre os ops de `raw/fixture-ops.jsonl` sem linha de `raw/replay.jsonl`, os ops cujos tipos são só `harness` num chunk que o `engines` de `order.json` marca `browser`. Continua deixando de fora os ops só `harness` de um chunk Node. [`docs/workflow/specification.md`](../workflow/specification-ptbr.md) o diz onde lista `raw/replay.jsonl` e onde enuncia a contagem. A especificação é aprovada em zero, como antes.

*Por quê.* O brief diz que o tratamento do replayer é decidido para "each op that is not only `api`". A ferramenta deixava de fora também os ops só `harness`, desde o S5 de `ferrum-state` (81ee918d, 2026-11-14). Lá esses ops são as computações do programa (`let`, `slice`, `sum`: 95 ops), que o avaliador do replayer roda por definição. No `ferrum-view` todo chunk é um chunk de navegador. Seus 267 ops só `harness` incluem cerca de 90 que definem o que o cm6 lê (`page.scroll`, `page.visualViewport`, `dom.focus`, `page.style`, `clock.advance`) ou leem o que o cm6 desenhou (`dom.describe`, `dom.rect`). Cada tal op é uma entrada que uma superfície dá por D4 ou D8, ou uma saída do modelo de render de D7, e o replayer do Ferrum deve dar a ele uma contrapartida. A razão da isenção, "no cm6 value to compare", não os alcança, e a aprovação de S5 em zero teria passado sem uma decisão sobre qualquer um deles. O custo apareceria na implementação, quando o test-writer encontrasse uma fixture que não consegue reproduzir. Até então os pontos de entrada de D4 e D8 estão fixados, e uma entrada que lhes falta é uma mudança num contrato que as superfícies implementam.

*Ensaiado.* Com um `raw/replay.jsonl` temporário de uma linha (removido depois), `python3 tools/spec_check.py ferrum-view --no-run` imprime 648 à espera, que são os 649 que uma computação sobre o `raw/fixture-ops.jsonl` commitado dá, menos a linha. A regra antiga dá 382 no mesmo arquivo. `python3 tools/spec_check.py ferrum-state --no-run` imprime 0, como antes. `raw/replay.jsonl` ainda não existe para `ferrum-view`, então nenhuma execução de S4 vê a mudança. S5 escreve 267 linhas a mais, a maioria computações do próprio programa com `how` `run`.

*Alternativas que perderam.*
- *Um tipo novo para ops que tocam a página*, que manteria as computações fora da contagem. Significa remarcar dez interpretadores por julgamento, e um op posterior marcado errado se esconderia de novo. Contar pelo engine do chunk é calculado de dados que a ferramenta já lê, e as linhas a mais custam uma linha cada.
- *Uma frase só para S5.* A contagem é o que a aprovação de S5 lê, e um op acrescentado depois de S5 espera por ela. Uma frase obriga uma chamada, e uma verificação obriga todas.

*Confiança.* Alta de que a contagem agora casa com a regra do brief e de que os ops isentados incluem entradas e saídas que o Ferrum deve reproduzir (lido na lista de ops). Média na estimativa de custo em S5, já que quantos dos 267 são computações é uma leitura que S5 faz.

*Reabre.* Um crate cujas computações de chunks de navegador superem seus ops de página a ponto de as linhas custarem mais do que uma remarcação custaria.

**Valores medidos nas razões dos sobreviventes.** O "Survivors: every run" (b) do cartão e a linha "S4, survivors" do plano agora dizem: o que o Chromium do runner mede, ou nunca mede, não é razão. Um valor medido (um retângulo, um tamanho, uma altura de linha, uma escala, um deslocamento de rolagem, as coordenadas de um ponteiro) é no Ferrum uma resposta de uma superfície pelo D4 ou com um evento (D8). Um tamanho ou altura de 0, uma escala diferente de 1 e uma coordenada negativa são respostas que uma superfície pode dar: um elemento não mostrado, uma vista com zoom, texto rolado acima do viewport. Tal linha é resolvida por um caso que a página possa fazer, ou só pelo código. Se um tamanho, uma altura ou uma escala pode ser negativo, NaN ou infinito fica para D4, como Q171 (`docs/parity/ferrum-view/questions.md`), que um `equivalent` que se apoie nisso nomeia. Confiança alta na parte decidida: todo sistema de texto nativo relata uma caixa vazia como 0, e as superfícies do Ferrum rolam e podem dar zoom. Um caso é o piso seja qual for a forma que D4 tome, já que uma fixture que D4 depois deixe de fora custa uma linha de replay. Reabre se D4 não der escala ao núcleo, o que transformaria os casos das linhas de escala em fixtures de código que D4 descarta. Linhas resolvidas: dos `equivalent`s de todo chunk, busquei os que se apoiam numa medida de navegador. A linha 97 de `raw/view-mutants.jsonl` se apoia em parte em lados finitos, e Q171 a nomeia. As outras se apoiam em detecção de recurso disposta `DROP`, na especificação W3C do IntersectionObserver, ou em aritmética.

**Expectativas.** Nenhuma alcançou seu ponto neste intervalo (E284, E289, E293 na última integração dos sobreviventes; E291 no reajuste; E292 e E285 na segunda amostra). Novas: E294 (M127), E295 (a regra do valor medido).

**Perguntas de método em aberto.** M109: nenhuma execução compactou neste intervalo, então sua contagem não ganha nada. M96 é decidida antes do primeiro texto `# Panics` do `ferrum-view`. Nenhuma muda.

**Texto que obriga.** `tools/spec_check.py` (a contagem de replay e sua linha de docstring); [`docs/workflow/specification.md`](../workflow/specification-ptbr.md), a linha de `raw/replay.jsonl` da sua lista de arquivos e o parágrafo sobre `raw/replay.jsonl`; `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" (b); `docs/parity/ferrum-view/plan.md`, a linha "S4, survivors" (b), com as razões do seu valor reduzidas às suas referências para que a linha fique dentro dos 6.000 bytes de `check_refs`; `docs/parity/ferrum-view/questions.md` Q171; [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) (seu contador do próximo id). Ledger: E294, E295.

**Conferido contra.** `docs/progress/ledger.jsonl` linhas 1683 a 1712 (toda nota de passo e escape do período), e as razões calculadas dos tokens e valores das cinco linhas de passo. Datas de `git log` de 43297966, 9f2c1b75, e3629345, bfb43ea2, 943dac24, a107b26f e 14117577 contra dce453c7. O campo `corrected` de `view.TextTile.coordsIn.render.B6`. `tools/spec_mutants.py` `report` (a lista `UNREACHED`) e `--report` rodado nos dez chunks: uma listada (`tooltip.ts:52`), sua nota e as linhas 19 e 20 lidas. Uma computação das notas de skeleton contra as contagens `reached` das linhas: 10 sinalizadas, cada uma lida. `tools/spec_check.py` `main` (`engines` de `order.json`, a contagem de replay) lido antes da mudança, e `git log -S` na isenção (81ee918d). `raw/fixture-ops.jsonl` dos dois crates: tipos por op, 1.265 ops para `ferrum-view`, 267 só `harness`, dos quais os ops de página foram listados por prefixo. `oracle/cm6/input/interp.ts` `page.keyboard`, `page.windowScroll`, `ext.dispatchOn`, `view.createShadow`. As linhas `survived` não resolvidas de `heights` e `input` com suas linhas de fonte. Os `equivalent`s de todo chunk buscados atrás de uma medida de navegador, finitude e tamanhos zero, com as ocorrências lidas. `tools/card_check.py` no cartão: as mesmas quatro falhas antes e depois da edição.

## 2026-12-27 · A revisão de intervalo depois de `input` parte 8

O consultor, tipo `method`, no limite de passo depois de `S4 survivors, input part 8`, onde `tools/ledger.py add step` imprimiu a revisão devida em 1.026.827 tokens de execuções de workers desde "The interval review after `input` part 2; M127". Esses tokens são seis execuções de sobreviventes, cada uma integrada: `input` partes 3 a 8.

**O que as seis execuções deram.** 121 linhas sobreviventes em 93 entradas: 53 viraram casos (uma fixture que mata o mutante, mostrada por `spec_mutants --write`), 68 equivalentes, nenhuma não registrada. `input` está resolvido (`spec_mutants --check`: survived 92, equivalent 92, not settled 0). A parcela de casos, 44%, fica entre os 28% e 55% dos dois últimos intervalos: a maioria dos equivalentes se apoia em código disposto `DROP` (os branches de IE, `LOG_input`, `brokenClipboardAPI`, `captureCopy`, `flushIOSKey`, o registro da janela de contexto), cada uma uma disposição que M124 deixa qualificar onde nenhuma pergunta em aberto a mantém.

**Para onde foram os tokens.** 1.026.827 contra valores de 1.023.000: 1,004 somado, razões 1,06, 1,05, 0,84, 1,22, 0,94, 0,93 (mediana 0,995). Nenhuma execução compactou; a maior, a parte 6, terminou em 195.554. O corte de 200.000 se mantém, e a cláusula de E289 é cumprida de novo. Nenhum valor é reajustado no meio da etapa (M62).

**Defeitos achados por um passo posterior, pelo passo que os fez.** Li toda linha de escape do período (`docs/progress/ledger.jsonl` linhas 1716 a 1744).
- *Vinte e três escapes baixos de linha*, cada um um caso que o texto antigo deixou de fora, que sua fixture agora enuncia. Vinte e dois foram feitos por S2 `input` (a) partes 1 a 3 (a107b26f, 943dac24, 6511c39b: 2026-12-20 e 12-21) e um pelo matcher de `input` parte 1 de S4 (5ca27ec1, 2026-12-25). Todos antecedem dce453c7 (2026-12-26 18:49), que mudou o produtor para este tipo; nenhum se repete, e o passo de sobreviventes é o leitor construído para achá-los.
- *Um deles com outra causa*: a nota de skeleton em `input.ts:796` supôs um design da entrada de D8 (uma colagem sempre traz seu texto) que nenhuma decisão faz. É o mesmo tipo de erro da afirmação de valor medido que a última revisão respondeu: uma execução trata como fato uma forma de um ponto de entrada que S5 não decidiu. A regra agora no cartão (b) fala de valores medidos; li as três entradas anotadas de `heights` (`raw/heights-skeleton.jsonl`: `heightmap.ts:654`, `viewstate.ts:221`, `:228`) atrás da mesma suposição, e cada uma se apoia na própria estrutura do código (chamadores, a condição antes dela). Nenhuma mudança.
- *Um escape de cartão* (c3793df3, o cartão dos sobreviventes escrito em T8b): o cartão descrevia `R` como "never short-circuiting"; `__fmL` de `tools/cm6/mutate.cjs` avalia o lado esquerdo e devolve o operando direito. Sua causa: um operador descrito a partir do nome e de metade da própria linha de cabeçalho da ferramenta ("R (both evaluated, the result the right side: the operator never short-circuits)"). `input` parte 4 corrigiu o `R` do cartão. Li o resto dessa frase contra os helpers (`__fmC`, `__fmL`, `__fmN`, o invólucro de instrução em `mutate.cjs:134`): três operadores a mais foram enunciados sem o que decide um efeito colateral. `T` e `F` ainda avaliam a condição; `N` não avalia a cadeia de modo algum; `S` pula a expressão do `return` ou `throw`; `Z` pula a instrução do laço, o inicializador de um `for` com ela. Uma execução que julga "both sides give one result" numa condição com uma chamada nela lê exatamente isso. A frase do cartão agora enuncia cada um a partir dos helpers e manda a execução a eles antes de julgar um efeito colateral.

**A escolha que `input` parte 7 fez por conta própria: `browser.set` depois de a view existir.** F1171 a F1174 definem `browser.mac` ou `browser.android` depois de uma página Android construir o `EditContextManager` da view (`mirrors/cm6/view/src/domobserver.ts:87-90`), de modo que o handler `textupdate` do manager rode sua reescrita de ponto final (`domobserver.ts:617`) sob mac, ou sob nenhuma das duas flags. O cm6 nunca roda esse par: num Mac, o Chrome toma o caminho do DOM, cuja própria reescrita está em `domchange.ts:136`.
- *É sólida, pela própria razão do plano.* A propriedade 6 de `docs/parity/ferrum-view/plan.md` diz que uma fixture sob um estado de plataforma registra o que o cm6 calcula sob ele, "which is what Ferrum computes from the flag or the geometry its surface gives (D8)". Sob D8 toda superfície entrega texto pelo protocolo moldado como `EditContextManager` o recebe, então no Ferrum o código do manager roda num Mac e no Windows, e seu teste de plataforma lê uma flag que a superfície dá. O handler lê a flag no momento da chamada (`browser.ts` é um objeto lido a cada uso), então a fixture guarda o código do cm6 exatamente nessa entrada. A flag é do plano; só a ordem (o manager primeiro, a flag depois) é da execução, e é a ordem em que uma superfície do Ferrum está.
- *O que deixa para S5.* Duas coisas que a execução não pôde decidir e não precisava. Primeiro, como o replayer do Ferrum dá uma flag definida depois de a view ser criada depende da forma da flag em D8 (por view ou por evento). Segundo, um valor que o cm6 deriva de uma flag no carregamento do módulo mantém a plataforma da página depois do op: `currentPlatform` em `mirrors/cm6/view/src/keymap.ts:79` e `drawMainRange` em `draw-selection.ts:7` o fazem. Uma fixture cuja saída leia um depois de `browser.set` registraria um estado que nenhuma plataforma tem. As quatro fixtures leem só o caminho `textupdate`, que lê suas flags na chamada; as seis fixtures `browser.set` de `render` leem `TextTile.coordsIn`, que lê `browser.chrome` e `browser.safari` na chamada. Os dois pontos estão agora na entrada de S5 do plano para D7 e D8, sob a qual as linhas de replay de `browser.set` são escritas (M127 conta os dois ops como esperando uma linha de replay, já que seu tipo é `internal`).
- *O piso para uma pessoa num Mac.* O cm6 num Mac dá a reescrita do caminho do DOM, o Ferrum a do manager. Para o evento que o macOS envia (um espaço substituído por ". "), tracei ambos à mão: cada um termina com dois espaços e o cursor depois deles. Não rodado, e uma dedução sobre um evento. D8 já reabre em "a cm6 composition test whose result depends on the DOM path rather than on what the change does"; a leitura do `rust-researcher` de S5 dos protocolos nativos é onde os eventos que um Mac envia são conhecidos, e é a leitura que mostraria uma diferença.
- *Alternativas que perderam.* Recusar as fixtures como um estado que o cm6 nunca roda: deixaria sem cravar o disjunto mac de um handler que toda superfície do Ferrum roda, e manteria a `golden_note` que o plano reserva para um estado que uma execução não pode definir. Pedir uma decisão antes de um tal op ser escrito: a revisão de intervalo é essa leitura, e achou o op sólido; uma execução que define uma flag já está obrigada pela propriedade 6 e contada por M127 em S5.

**Comandos em segundo plano no relatório de um worker.** `input` parte 4 deixou um comando rodando depois do seu relatório, que o orquestrador parou. A partir da parte 6 o orquestrador acrescentou uma frase a cada prompt de lançamento, e as partes 6 a 8 relataram sem nada rodando. Uma frase que o orquestrador deve lembrar em todo lançamento é o tipo de regra que se perde na sua próxima compactação (M46). `.claude/hooks/scratch_dir.py`, que já dá a todo agente com uma definição seu diretório de trabalho e sua regra de checkpoint no início, agora dá esta também: encerre todo comando que você iniciou em segundo plano, ou espere por ele, antes de relatar. Ensaiado com `printf '{"agent_id":"trial1","agent_type":"spec-auditor"}' | python3 .claude/hooks/scratch_dir.py`: o contexto termina com a frase. O orquestrador não a acrescenta mais.

**O corte de `heights`.** A linha "S4, survivors" do plano corta um chunk por arquivo, depois por unidade, cada parte tomando unidades inteiras; não tinha caso para uma unidade cujo valor sozinho passa de 200.000. `ViewState.measure` guarda 33 entradas sobreviventes (232.000). A linha agora diz que tal unidade é cortada por uma linha entre duas das suas entradas; o corte do arquivo de progresso em `if (measureContent)` (`mirrors/cm6/view/src/viewstate.ts:333`) é um. Uma unidade inteira em 232.000 terminaria perto de 232.000 a 290.000 nas razões medidas, além dos 250.000 onde uma compactação pode começar enquanto M109 está aberta, e as duas metades dividem só a leitura da função. A cauda de `viewstate.ts` em 204.000 está acima da linha: o orquestrador move uma unidade inteira (`scaleBlock`, uma linha) para a parte em 148.000; as partes não precisam ser contíguas. Para manter a linha dentro dos 6.000 bytes de `check_refs`, sua história entre parênteses dos 18 sites de M126 sai (o registro de M126 a guarda).


**Rodar de novo as linhas resolvidas nas fixtures como estão, ensaiado e não adotado.** Uma linha que uma execução resolve `equivalent` era `survived` em T8b, antes das fixtures que partes posteriores do seu chunk escreveram. Uma fixture posterior pode matá-la, e nada a roda de novo. Rodei `python3 tools/spec_mutants.py ferrum-view input --ids <os 92 ids survived> --cut 30 --min-ms 60000` (um ensaio: linhas para `.scratch/mutants/ferrum-view-input/rows.jsonl`). Rodou 50 delas em 22 minutos antes de meu limite de 25 pará-lo, depois de uma execução simples de 1.190 fixtures em 76 segundos. Uma voltou morta: a linha 164 (`L` em `mirrors/cm6/view/src/domobserver.ts:593`), morta por F1144, uma fixture da parte 5, resolvida pela parte 7 no `DROP` das bordas da janela de contexto. Sua razão ainda se sustenta: sem mutação, a linha move o início de uma atualização para a âncora só quando a âncora fica antes da janela, e o Ferrum, que não tem janela sob D8, dá o que o cm6 sem mutação dá para todo documento que sua janela cobre. A morte mostra a diferença do mutante no próprio código do cm6, que é o que uma razão `DROP` permite. Não adotado como passo, pela razão que decide: uma linha que uma fixture presente mata é uma decisão que essa fixture já crava, então um `equivalent` falso ali deixa a prova inteira e está errado só na sua prosa. O erro que enfraquece a prova é um `equivalent` que nenhuma fixture contradiz, que só um programa novo mostra, e esse é a leitura sorteada da segunda amostra (E285). A nova execução custaria horas da máquina sobre as 516 linhas por um rendimento de 1 em 50, inofensivo. A linha 164 fica como está: seu `equivalent` é verdadeiro, e `spec_mutants --check` passa nela. Reabre se a segunda amostra achar um `equivalent` sorteado falso que uma fixture presente na sua execução já matava, o que significaria que as execuções liam suas razões sem as fixtures que tinham.
**Expectativas.** Nenhuma alcançou seu ponto (E284, E289, E293 na última integração dos sobreviventes; E291 no reajuste; E285, E292 na segunda amostra). Novas: E296 (os comandos em segundo plano, na última integração dos sobreviventes), E297 (os operadores, na última integração da segunda amostra).

**Perguntas de método em aberto.** M109: nenhuma execução compactou, então sua contagem não ganha nada. M96 sem mudança.

**Texto que obriga.** `.claude/hooks/scratch_dir.py` (o terceiro texto e o parágrafo da docstring); `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run", seu primeiro parágrafo (os operadores); `docs/parity/ferrum-view/plan.md`, a linha "S4, survivors" (uma unidade acima da linha) e a entrada "D7 and D8" (as linhas de replay de `browser.set`). Ledger: E296, E297.

**Conferido contra.** `docs/progress/ledger.jsonl` linhas 1716 a 1745 (toda nota de passo e escape do período), razões calculadas dos tokens e valores das seis linhas de passo. Datas de `git log` de a107b26f, 943dac24, 6511c39b, 5ca27ec1, c3793df3 contra dce453c7. Cabeçalho de `tools/cm6/mutate.cjs` (linhas 13-20), `HELPERS` (`__fmC`, `__fmL`, `__fmN`) e o invólucro de instrução (linha 134), lidos antes de a frase do cartão ser reescrita. `mirrors/cm6/view/src/domobserver.ts:87-90` e `:585-628`, `domchange.ts:128-145`, as leituras de nível de módulo de `browser` em `mirrors/cm6/view/src/*.ts` (grep: `input.ts:527`, `:658`, `draw-selection.ts:7`, `:128`, `domobserver.ts:22`, `keymap.ts:79`), `oracle/cm6/input/interp.ts` `browser.set` (cabeçalho e op), `gen-mut-7.ts` linhas 106-115, `oracle/cm6/render/gen-3.ts` linhas 390-400, `raw/fixture-ops.jsonl` (a linha `browser.set` de render, tipo `internal`), propriedade 6 do plano. Notas de `raw/heights-skeleton.jsonl`. `.claude/hooks/scratch_dir.py` rodado numa entrada de `spec-auditor` e numa de `consultant`. `tools/card_check.py` no cartão: as mesmas quatro falhas de antes da edição. `tools/check_refs.py` nos três arquivos: nenhum achado. As linhas da nova execução (`.scratch/mutants/ferrum-view-input/rows.jsonl`, 50 linhas), a linha 164 de `raw/input-mutants.jsonl` com seu `equivalent`, o programa de F1144, e `mirrors/cm6/view/src/domobserver.ts:593-594`.

## 2026-12-27 · A revisão de intervalo depois de `heights` parte 5

O consultor, tipo `method`, no limite de passo depois de `S4 survivors, heights part 5`, onde `tools/ledger.py add step` imprimiu a revisão devida em 1.034.680 tokens de execuções de workers desde "The interval review after `input` part 8". Esses tokens são cinco execuções de sobreviventes de `heights`, cada uma integrada: partes 1 a 5 (`heightmap.ts` inteiro, `viewstate.ts` 72 a 327 e `scaleBlock`).

**O que as cinco execuções deram.** 121 linhas sobreviventes em 95 entradas: 64 viraram casos (uma fixture que mata o mutante, mostrada por `spec_mutants --write`), 57 equivalentes, nenhuma não registrada. `heightmap.ts` está resolvido; `spec_mutants ferrum-view heights --check` deixa 87 linhas em `viewstate.ts`. A parcela de casos subiu por parte, 9 de 31, 10 de 27, 8 de 18, 19 de 25, 18 de 20, à medida que as execuções passaram dos internos do mapa de alturas para `ViewState.update` e `ViewState.measure`, cujos comportamentos tinham enunciado poucas condições sozinhos.

**Para onde foram os tokens.** 1.034.680 contra valores de 883.000: 1,17 somado, razões 1,08, 1,03, 1,05, 1,39, 1,35. Nenhuma execução compactou; a maior, a parte 4, terminou em 236.400. O orquestrador leu as duas razões altas como a parcela de casos. Ajustei as 25 execuções de sobreviventes cujas notas dão entradas e linhas mortas (`docs/progress/ledger.jsonl`, as linhas de passo `S4 survivors` de `tooltip` parte 2 em diante): tokens só em entradas (uma entrada anotada a 0,375 de uma) deixam um erro quadrático médio de 38.100; com um termo por caso escrito, 35.344, os termos 97.502 por execução, 3.922 por entrada e 3.003 por caso. A leitura se sustenta na direção e é pequena ao lado da dispersão, que é a do trabalho. E291 reajusta no fim da etapa, como M62 diz; nada muda agora. A parte 3 pôs dois arquivos numa execução para poupar a parte fixa de uma execução, em 1,05 do seu valor: as partes não precisam ser contíguas, e esta não custou nada por isso.

*O que o valor da próxima parte significa para a compactação.* A parte 6 (`ViewState.measure` 335 a 376, 21 entradas) é orçada em 184.000. À razão da parte 5 termina perto de 248.000, e com o termo de caso ajustado perto de 240.000: nos 250.000 onde uma compactação pode começar enquanto M109 está aberta. Cortá-la de novo repete a parte fixa (cerca de 100.000) para evitar uma compactação cujo dano M109 não mostrou e que M110 pousa num ponto seguro. Mas um ponto seguro precisa de um checkpoint, e a regra do cartão pôs um depois de cada unidade: uma parte que é uma unidade cortada por linha não escreveria nenhum até o fim, então uma compactação além de 400.000 pousaria em qualquer lugar. O "Survivors: every run" do cartão e a linha "S4, survivors" do plano agora dizem que uma unidade cortada por linha, ou uma acima de dez entradas, é resolvida em grupos de poucas entradas em ordem de linha, com um checkpoint depois de cada um. Confiança alta de que não custa nada (um checkpoint é uma chamada) e de que põe um ponto seguro onde não havia; E300 lê isso na transcrição da parte 6.

**Defeitos achados por um passo posterior, pelo passo que os fez.** Li toda linha de escape do período (`docs/progress/ledger.jsonl` linhas 1749 a 1790).
- *Trinta e cinco escapes baixos de linha*, cada um um caso que o texto antigo deixou de fora, que sua fixture agora enuncia. Todos foram feitos pelas partes 1 e 2 do piloto S2 `heights` (a) (ba1b0518, 04c931ec, 2026-12-19), antes de dce453c7 (2026-12-26 18:49), que mudou o produtor para este tipo ([`docs/workflow/specification.md`](../workflow/specification-ptbr.md) §5 item 2). Nenhum se repete; o passo de sobreviventes é o leitor construído para achá-los, e E287 mede a mudança do produtor na amostra de `ferrum-language`.
- *Um texto de linha alto*, `view.ViewState.measure.B12` (04c931ec). Seu texto antigo, lido no seu campo `corrected`, dizia que "narrowing the parent to 300 px under wrapping gives lineLength 37.5 and re-estimates unmeasured lines", citando o caso de sonda `wrapNarrow` de `docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-c.ts:110-121` (2.003 linhas de 300 caracteres, 600 a 300 px). Em `mirrors/cm6/view/src/viewstate.ts:338` `refresh` passa a ser o que `HeightOracle.refresh` devolve, e isso só é verdade quando a altura de linha se move mais de 0,3 ou o wrapping muda (`mirrors/cm6/view/src/heightmap.ts:58`); um novo comprimento de linha sozinho nunca o define. F0590 e F0591 estreitam de 600 a 400 px sobre linhas de uma unidade de altura e mantêm toda altura. Então o texto enunciou como propriedade do estreitamento um resultado que seu único caso obteve por outra rota, que não estabeleci (não rodado). Causa rastreada até o texto escrito em 04c931ec; é a afirmação sobre uma classe a partir do caso tentado que a mudança do produtor de dce453c7 responde, feita antes dela. As linhas de `viewstate.ts` ainda por resolver estão em comportamentos que a mesma execução escreveu, e as execuções de sobreviventes leem cada um; a segunda amostra lê o resto (E270 conta o tipo).
- *Um escape de cartão* (610994c0): a seção de `heights` parte 1 dava o próximo id de fixture de `input`, F1191, onde `fixtures/heights.jsonl` terminava em F0504. O worker seguiu a regra geral do cartão (o id depois do último do arquivo) e escreveu F0505 em diante, então não custou nada. O orquestrador então escreveu o id de cada seção posterior a partir do arquivo do chunk, uma prática que seu contexto guarda e uma compactação pode perder (M46). O fato é dado: `next` de `tools/card_check.py` já confere o primeiro id de pergunta de um cartão pela mesma razão (`layer-q7`, "The interval review after four survivor runs"). Agora confere também o primeiro id de fixture: `ids from F<n>` deve ser o seguinte ao último id do arquivo de fixtures do chunk, o chunk nomeado pelo caminho `fixtures/<chunk>.jsonl` ou `oracle/cm6/<chunk>/` mais próximo do seu parágrafo, e um parágrafo que não nomeia nenhum reprova, já que os ids correm por arquivo de chunk. Ensaiado no cartão em cada um dos seus últimos 40 commits: reprova em 610994c0 e d1250c39 (a seção defeituosa, "F1191 … ends at F0504; the run's first fixture id is F0505"), a linha de escape sendo a referência que não compartilha nada com ele, e em nenhuma outra revisão; passa na seção da parte 6 (F0604, depois de F0603).

**Q174, e um resultado visto ao lado das linhas de uma execução.** O fato de Q174 (um mapa de uma linha de `HeightMap.empty()` sob uma substituição inline mantém a altura 0) se apoia numa execução em seco do gerador de `heights` parte 1 que a execução mudou antes de commitar, então nenhuma saída commitada o guarda, e a pergunta diz que seu cartão não dava rota para um caso achado ao lado de suas linhas. Um resultado que uma execução enuncia só chega a um leitor como saída commitada (a regra que minha definição carrega; seis escapes escreveram tal fato de memória). O "Survivors: every run" do cartão agora diz: um resultado visto fora das linhas da execução que nenhum comportamento enuncia é uma pergunta, e seu programa é guardado como um caso de um `probe-*.ts` no `oracle/cm6/<c>/` do chunk, commitado com a saída da execução, que a pergunta cita. Esses caminhos estão dentro das regras de escrita do papel (`guard.py paths spec-auditor`). Não é um caso da execução, já que uma fixture deve nomear um comportamento que enuncia seu resultado e o cartão da execução são suas linhas. Q174 em si é uma pergunta do crate; se um caso de `HeightMapText.replace` é devido antes da segunda amostra cabe à chamada `question ferrum-view` que toma Q172 a Q175.

**A linha 286 de `heights` parte 2, lida sob D1.** Seu caso mede a partir de uma posição além do fim do mapa, que a execução leu como no domínio. D1 deixa uma posição além do fim do documento ao que o código do cm6 faz para essa chamada, e um caso registra o cm6 ali; no pior caso S5 deixa a fixture fora com uma linha de replay. Sólida.

**Expectativas.** Nenhuma alcançou seu ponto neste intervalo (E284, E289, E293, E296 na última integração dos sobreviventes; E291 no reajuste; E285, E288, E290, E292, E295, E297 na segunda amostra). E291: um resultado parcial com o ajuste acima. Novas: E298 (a verificação do id de fixture), E299 (a regra da sonda), E300 (checkpoints numa unidade cortada por linha).

**Perguntas de método em aberto.** M109: nenhuma execução compactou, então sua contagem não ganha nada. M96 sem mudança.

*Alternativas que perderam.* Para o id de fixture: tirar o número das seções e deixar ao worker a regra geral, o que remove a segunda descrição mas também a conferência do orquestrador de que o gerador e o arquivo que ela nomeia são os do chunk; a verificação custa uma função e mantém ambos. Para a parte 6: um corte a mais, a uma parte fixa de cerca de 100.000, contra uma compactação que M110 já pousa num ponto seguro uma vez que exista um. Para o tipo de Q174: uma regra de que a execução escreve tal caso como uma fixture, o que a faria nomear um comportamento que não enuncia o resultado, ou alargaria o cartão além de suas linhas.

*Confiança.* Alta na verificação do id de fixture (ensaiada em revisões reais, reprova só no defeito) e na regra do checkpoint. Média-alta na regra da sonda: obriga um caso visto uma vez, e sua medida é se uma pergunta posterior se apoia numa execução não commitada.

*Reabre.* Uma seção de cartão cujo primeiro id de fixture a verificação reprova estando correto (um chunk cujos ids não correm a partir do último do seu arquivo); uma execução de sobreviventes de uma unidade cortada por linha que ainda escreva seu primeiro checkpoint além de 250.000.

**Texto que obriga.** `tools/card_check.py` (`next`, sua docstring) e sua linha de [`tools/README.md`](../../tools/README-ptbr.md); `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" (o checkpoint em grupos; um resultado visto ao lado das linhas da execução); `docs/parity/ferrum-view/plan.md`, a linha "S4, survivors", sua frase sobre checkpoints. Ledger: E291 (parcial), E298, E299, E300.

**Conferido contra.** `docs/progress/ledger.jsonl` linhas 1748 a 1790 (toda nota de passo e escape do período); as razões e o ajuste calculados dos tokens e notas das linhas de passo `S4 survivors`. `view.ViewState.measure.B12` em `raw/behaviors.jsonl` com seu campo `corrected`; `probe-viewstate-c.ts:110-121`; `mirrors/cm6/view/src/viewstate.ts:333-344` e `mirrors/cm6/view/src/heightmap.ts:55-73`; datas de `git log` de 04c931ec e dce453c7. O cartão em 610994c0 (a seção de `heights` parte 1) e o último id de `fixtures/heights.jsonl` (F0603 agora). `tools/card_check.py` `main` (os blocos `ids` e `next`) lido antes da mudança, depois rodado na seção da parte 6 (passa), na seção de 610994c0 (reprova como acima) e no cartão nos seus últimos 40 commits (só essas duas sinalizadas pela cláusula nova). Q174 em `docs/parity/ferrum-view/questions.md`; `guard.py paths spec-auditor` num caminho de sonda sob `docs/parity/ferrum-view/oracle/cm6/heights/` (0 fora). A linha "S4, survivors" do plano em 5.979 bytes depois da edição, dentro dos 6.000 de `check_refs`.

## 2026-12-27 · A revisão na última integração dos sobreviventes

O consultor, tipo `method`, no limite de passo depois de `S4 survivors, heights part 8`, a última execução de sobreviventes do `ferrum-view`, onde `tools/ledger.py add step` imprimiu a revisão devida em 1.074.369 tokens de execuções de workers desde "The interval review after `heights` part 5". Esses tokens são `heights` partes 6, 7 e 8 (`ViewState.measure` 335 a 376, `viewstate.ts` 466 a 556 e 564 a 743), cada uma integrada; `spec_mutants ferrum-view heights --check` deixa 0. Decide M128 e resolve E284, E289, E296 e E300. E293 é medida pelo `spec_check` completo, o passo seguinte, e fica em aberto.

**M128 se apoiava numa leitura errada.** M128 dizia que as partes 6 e 7 não escreveram checkpoint dentro de uma unidade, e que a compactação da parte 7 só foi permitida porque uma mensagem terminou sem chamada de ferramenta. Li as duas transcrições. A parte 6 fez checkpoint depois dos seus grupos 1, 2 e 3, em contextos de 204.786, 231.546 e 280.667, e compactou no terceiro; a parte 7 fez checkpoint depois do seu grupo 1 em 256.913, e o hook permitiu a compactação nessa chamada (sua decisão, reproduzida sobre a transcrição cortada antes da compactação, registra `why: checkpoint`). Cada checkpoint rodou no fim de um comando mais longo, depois de um heredoc ou de um `cd … &&`, e `ledger.py usage --timeline` imprimia os primeiros 100 caracteres de um comando; `.scratch/compact-log.jsonl` dizia `safe` e não por quê. A afirmação foi para duas notas de passo, M128, W99 e o prompt de lançamento da parte 8. A regra do cartão foi seguida pelas três execuções; nada nela muda. O que muda é a leitura: a linha do tempo agora imprime o texto de um checkpoint onde quer que esteja num comando, `[git commit]`, e uma linha para cada compactação e cada mensagem que a execução recebeu, usando o próprio padrão do hook para um checkpoint (uma só casa); o hook registra `why` (`checkpoint`, `commit`, `end of turn`). Ensaiado nas três transcrições: todo checkpoint e compactação acima aparece. W99 é reescrita para o que aconteceu; o escape é registrado (classe `orchestrator`, baixo: nenhum produto de trabalho estava errado, mas teria justificado um mecanismo para forçar o que as execuções já faziam). É da mesma espécie que o escape de 2026-12-24 (M116), um número lido da linha do tempo a olho, que moveu esse número para o vigia; este move os fatos que uma nota de integração enuncia sobre uma execução para as linhas da linha do tempo. M128 é removida de [`docs/workflow/questions.md`](../workflow/questions-ptbr.md).

**Um worker retomado que parou por um teto que não tinha.** A parte 8, retomada na sua linha de relatório, relatou de novo em 364.156, abaixo da sua linha seguinte de 415.035, com a linha 808 aberta e o caso de que precisava nomeado como não tentado, "because of the token ceiling". A mensagem da linha de relatório (`REPORT_LINE` de `tools/ledger.py`) fica no contexto de um worker retomado, e nada lhe disse que suas linhas tinham se movido. A mensagem agora termina com uma frase: se retomado, as duas linhas se movem com a execução, ele é avisado de novo na próxima, e até então a mensagem não se aplica mais. Um caso, cerca de 25.000 tokens e um turno do orquestrador; a frase não custa nada e fica onde o worker a lê. E303.

**Perguntas movidas à mão.** Na integração da parte 6, o script do orquestrador apagou `raw/heights-questions.jsonl` depois de sua própria asserção sobre `questions.md` ter falhado, e as duas perguntas foram reconstruídas da transcrição do worker. O orquestrador escreveu uma prática nas suas notas. Mover o arquivo de perguntas de um worker para `questions.md` é determinado por dados, feito em toda integração de uma execução que levanta uma (quinze das integrações de sobreviventes de S4), e uma pergunta perdida é um erro que ninguém vê: uma decisão nunca pedida. `tools/spec_join.py` já numerava e formatava tais entradas no join; agora o faz depois do join com `--questions`, e remove um arquivo só uma vez que `questions.md` seja relido com toda entrada nova, sem escrever nada diante de uma pergunta sem um campo. Ensaiado na pergunta da parte 8 reconstruída da sua transcrição contra `questions.md` em 35c0b528: escreve Q180 com o texto integrado (só a forma da linha Raised by difere, agora a do join), e numa linha sem quatro campos reprova e mantém o arquivo. O item 6 da skill o nomeia; a nota aponta para ele. E302.

**Expectativas.**
- E284, refutada numa cláusula: as 34 execuções orçadas chegaram a 1,241 dos seus valores (dentro de 1,25), mediana 1,17 (dentro de 0,8 a 1,25), mas 9 compactaram, todas num ponto seguro; a cláusula de compactação foi substituída em 2026-12-26 pelo corte de E289.
- E289, refutada na sua razão embora mantida pela sua letra: das 19 execuções depois da sua revisão, as 3 que compactaram terminaram acima de 1,5 dos seus valores pelo ledger, mas os tokens de ledger de uma execução compactada incluem o que a compactação descartou (M60), então a cláusula dificilmente poderia falhar; por contexto as partes 7 e 8 compactaram em 1,31 e 1,33 dos seus valores e escreveram linhas depois. Essas linhas são de M109 contar na segunda amostra (o texto de M109 agora nomeia suas requisições). Nenhuma execução de sobreviventes resta; uma execução cuja leitura antes da primeira escrita é perto de 190.000, como foram as partes de `viewstate.ts` de `heights`, compacta dentro de qualquer valor abaixo de 200.000, o que o plano de sobreviventes do próximo crate orça a partir do reajuste de E291.
- E296, confirmada: nenhuma execução depois de d1250c39 deixou um comando rodando (as quatro que iniciaram comandos em segundo plano receberam seus avisos de conclusão; não pareadas id a id).
- E300, refutada na sua letra: o primeiro checkpoint da parte 7 veio em 256.913, onde seu primeiro grupo terminou depois de 194.168 de leitura; as partes 6 e 8 fizeram checkpoint primeiro em 204.786 e 111.478. Cada uma das três compactações caiu num checkpoint, que é para o que a regra servia, e a regra fica por essa razão.

**Defeitos achados por um passo posterior, pelo passo que os fez.** Vinte e um escapes baixos de linha, cada um uma condição que a fixture de um sobrevivente agora enuncia sozinha. Dezenove foram feitos pela parte 2 do piloto S2 `heights` (a) (04c931ec, 2026-12-19), antes da mudança do produtor de dce453c7; nenhum se repete, e E287 mede essa mudança na amostra de `ferrum-language`. Dois (`view.ViewState.measure.B12`, `.B13`) foram feitos por `heights` parte 5 (908b6af0), que reescreveu B12 para seu escape alto com as condições que rodou; os operandos de `viewstate.ts:335-347` tomados um a um eram as linhas da parte 6, e a parte 6, o leitor construído para elas, enunciou cada um. Nenhum passo a mudar. O escape do orquestrador está acima.

**Perguntas de método em aberto.** M109: mais três execuções compactadas a contar, todas num checkpoint; decidida depois da segunda amostra como seu texto diz. M96 sem mudança.

*Alternativas que perderam.* Para M128: um hook que recuse uma escrita em `raw/` depois de N escritas sem um checkpoint, o mecanismo para o qual a pergunta apontava; as transcrições mostram as execuções fazendo checkpoint, então guardaria contra nada visto. Para o worker retomado: uma mensagem única do vigia em `--resume`, por um segundo arquivo de sinalização que o hook imprime uma vez; precisa de código em dois lugares para o que uma frase na mensagem já lida dá. Para as perguntas: manter a prática nas notas, que uma sessão só guarda no seu contexto (M46).

*Confiança.* Alta de que a premissa de M128 era falsa (lida nas transcrições e reproduzida pelo hook). Alta nas mudanças da linha do tempo e do log (ensaiadas em transcrições reais). Média-alta na frase da retomada (um caso). Alta em `--questions` (ensaiado na pergunta real e numa linha defeituosa).

*Reabre.* Uma afirmação sobre os checkpoints ou compactações de uma execução que a nova linha do tempo contradiga; um worker retomado que de novo pare abaixo da sua linha por causa do seu tamanho; uma pergunta perdida ou mal numerada numa integração.

**Texto que obriga.** `tools/ledger.py` (`compact_patterns`, `timeline`, `REPORT_LINE`, sua docstring); `.claude/hooks/compact_brief.py` (`state`, o `why` do log, sua docstring); `tools/spec_join.py` (`question_entries`, `move_questions`, `--questions`, sua docstring); [`tools/README.md`](../../tools/README-ptbr.md) (as linhas de `tools/ledger.py` e `tools/spec_join.py`); [`.claude/skills/ferrum-run/SKILL.md`](../claude/skills/ferrum-run/SKILL-ptbr.md) item 6; [`.claude/skills/ferrum-run/notes.md`](../claude/skills/ferrum-run/notes-ptbr.md) (a prática sobre mover um arquivo); [`docs/workflow/README.md`](../workflow/README-ptbr.md) §5 "Compaction"; [`docs/workflow/learnings.md`](../workflow/learnings-ptbr.md) W99; [`docs/workflow/questions.md`](../workflow/questions-ptbr.md) (M128 removida, a contagem de M109). Ledger: o escape da classe `orchestrator`; E284, E289, E296, E300 resolvidas; E301, E302, E303.

**Conferido contra.** As transcrições agent-ae9541f1fa933d26c, agent-a2c61837652eaeec0 e agent-af558c0affed25cc1: toda chamada `ledger.py checkpoint` com sua requisição e contexto, seus resultados de ferramenta, as fronteiras de compactação com `preTokens`, as mensagens do coordenador e os três relatórios da parte 8 (o texto da linha de relatório no seu contexto nas requisições 115 a 118, nenhum depois); as linhas de `.scratch/compact-log.jsonl` dos três agentes; `state` e `main` de `.claude/hooks/compact_brief.py` lidos antes da mudança e rodados na transcrição da parte 7 cortada na sua compactação (`allow: safe point`, `why: checkpoint`) e num corte inicial da parte 6 (`block`); `timeline` de `tools/ledger.py` lido antes da mudança e rodado depois nas três transcrições; `REPORT_LINE` de `tools/ledger.py` e `.claude/hooks/stop_line.py`; `main` de `tools/spec_join.py` lido antes da mudança, depois `--questions` rodado numa cópia da árvore na pergunta da parte 8 (reconstruída reproduzindo sua escrita da transcrição) e numa linha defeituosa; as linhas de passo e de escape de `docs/progress/ledger.jsonl` desde a última revisão, e as 34 linhas de passo de sobreviventes orçadas para E284.

