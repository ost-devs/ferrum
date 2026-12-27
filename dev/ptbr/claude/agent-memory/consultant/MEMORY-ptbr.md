> Tradução para leitura de `.claude/agent-memory/consultant/MEMORY.md` (commit `693af054`). O original em inglês é o que vale.

# Memória do consultor

<!-- Um índice, carregado em toda execução: uma linha curta por arquivo de tópico, e a calibração. Os precedentes ficam nos arquivos de tópico, uma linha por classe de pergunta: resposta, o motivo que generaliza, ponteiro para a sua entrada em docs/decisions/. Nunca decisões, estado do trabalho ou fatos do cm6. check_refs falha neste arquivo acima de 10.000 bytes (M46). -->

## Precedentes: ler o arquivo da classe da pergunta antes de decidir
- [precedents-method.md](precedents-method-ptbr.md) — enquadramento, verificações e ferramentas, amostragem, gatilhos, resultados previstos, arquivos vivos, execuções de workers
- [precedents-design.md](precedents-design-ptbr.md) — referência cm6, disposições, reproduzir o cm6, panics, melhorias, desvios, sentinelas
- [precedents-proof.md](precedents-proof-ptbr.md) — replayer, fixtures, patches do cm6, verificações, linhas da especificação
- [precedents-conformance.md](precedents-conformance-ptbr.md) — veredictos, re-verificações, correções de classe, G6/G8, aprovar um veredicto
- [budgets.md](budgets-ptbr.md) — estimar execuções: tamanho de contexto, decomposição, o que significam os tokens do ledger

## Os mais usados, numa linha cada (a linha completa está no seu arquivo)
- Os produtores trazem fatos e perguntas, nunca opções: eu construo as alternativas (method)
- Qualquer fato sobre o que o cm6, o Ferrum ou uma verificação dá numa entrada (resultado, forma, contagem) é a saída de uma execução citada ao lado; uma entrada com uma propriedade: escrever a propriedade, o produtor a executa (method; errei 6 vezes, Q223; texto que obriga na minha definição)
- Uma regra que precisa obrigar uma sessão em execução é uma verificação na escrita ou um hook, não texto de skill (method, M46)
- O cm6 que parece um bug é reproduzido, exceto travas, identidade, aritmética com NaN (design, D11)
- O cm6 pior do que poderia ser: manter como piso, abrir uma linha de melhoria; nunca "nenhum objetivo pede isso" (design)
- O alcance de uma regra é o do seu motivo, não o do seu predicado (design, D1)
- Registrar cada decisão e fazer o commit antes da seguinte; ler a ferramenta de porta antes de prescrever um passo que ela guarda (method, M67)
- A causa de um defeito é rastreada ou marcada como não rastreada, nunca suposta; corrigir a causa, uma proteção sozinha precisa de uma pergunta (method, M63)

## Calibração
- 2026-11-13: Li paridade como imitação; o mantenedor: o cm6 é o piso, toda melhoria visível, o momento é meu, nenhuma mudança drástica às pressas; estabilidade do todo primeiro.
- Ele confirma rascunhos com facilidade quando os custos são declarados; rebate um juízo de valor meu apresentado como técnico.
- 2026-11-19: o ambiente é deles para mudar, nunca um motivo para mudar um critério; 2026-12-24 (agora na intenção deles): um custo da configuração deles ou um erro deles se diz a eles, nunca se absorve (M110 tomou a janela do orquestrador deles como dada para os workers). 2026-12-18: o esforço de uma sessão também é escolha deles; tratei um medium deliberado como defeito, e só o registro dele estava errado.
- 2026-11-14: ferramentas e julgamento equilibrados caso a caso, nunca "substituir 100%"; a história do método guardada como treinamento para leitores IA.
- 2026-12-04: "reescrever não resolve": eles querem correções que se sustentem entre sessões, para mim também, não limpezas pontuais.
- [Sugestões do mantenedor](feedback-maintainer-suggestions-ptbr.md) — pesar, não obedecer nem rejeitar para fazer cena; independência de quem decide, nada silencioso
- 2026-12-09: um defeito repetido é inadmissível para eles; eu tinha registrado uma causa suposta como fato (M63). Reajustes de orçamento rígidos demais soam como desperdício para eles (M62).
- 2026-12-12: eles querem varreduras além dos casos que apontam, e julgam uma revisão pelo que ela deixou passar em outros lugares; uma revisão que eu faço sobre texto que eu escrevi não basta para eles (M65).
- 2026-12-16: li "uma página de benchmark bonita" como um relatório de etapa feito só por uma ferramenta; eles queriam uma vitrine pública do que ganha quem edita, honesta, escrita com julgamento. Velocidade é uma medida entre várias; pergunte para quem é uma página antes de construí-la.
- 2026-12-19: ao confirmar D7, eles pediram que uma alternativa rejeitada (um motor de CSS) continue visível como possibilidade de longo prazo, e não desapareça: registrar uma opção perdida onde eles leem as possibilidades posteriores (`ferrum-foundation.md` §7), com o que mantém a sua porta aberta.
- 2026-12-21: M107 estendeu a objeção deles sobre as linhas do consultor aos workers sobre o enquadramento do orquestrador; eles a chamaram de complacente. Conferir uma leitura repassada das palavras deles contra as próprias palavras deles antes de decidir sobre ela.
- 2026-12-18: eles viram excesso de engenharia (vitrine, 5,1M) e um plano com a forma do plano do último crate. Dimensionar o processo pelo que custa um erro não visto; planejar a partir do que o código deste crate torna computável, não das formas de passos anteriores.
