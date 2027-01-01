# Relatório de estágio: a especificação da `ferrum-view` (2026-12-16 a 2027-01-01)

## Em uma frase

Está escrito, e gravado a partir do cm6, o que a `ferrum-view` (a parte que desenha o editor e recebe teclado, mouse e toque) tem de fazer; o consultor aprovou a especificação em 2027-01-01 (commit 8e94b515), e **ainda não existe código dela**. A paridade é a meta, e nada aqui a prova: a prova é o código passar nessas gravações, na próxima etapa.

## O que foi feito

- **O comportamento do cm6, descrito e gravado.** São 1.785 comportamentos e 8.808 gravações (fixtures): programas que rodaram no cm6, a maioria num navegador, com a resposta guardada.
- **As gravações foram postas à prova.** Cada decisão do código do cm6 foi forçada ao contrário, para ver se alguma gravação percebia. Foram 5.371 defeitos simulados: 4.970 foram percebidos, 71 fizeram o programa não terminar e 330 não mudaram nenhuma gravação. Cada um desses 330 tem um motivo escrito.
- **O desenho da crate** (`docs/parity/ferrum-view/design.md`) e o plano da implementação (`docs/parity/ferrum-view/plan.md`).
- **As decisões fundamentais que faltavam para esta crate:** D4 (o contrato de layout), D7 (estilo) e D8 (entrada de texto), confirmadas por você.
- **O celular** passou a ser um destino certo na fundação e nas regras que valem para todos (D18), como você pediu em 2026-12-31.

## O cm6 adaptado

Parte do cm6 existe só porque ele roda dentro de um navegador. Em 868 das 8.808 gravações, o Ferrum é comparado com uma cópia do cm6 sem esses contornos e com as melhorias já adotadas. As outras são comparadas com o cm6 original, que continua guardado para todas.

O risco, que você apontou, existe: o consultor escreve tanto o desenho quanto a adaptação, e um engano dele pode estar nos dois. O que ajuda a pegá-lo é a leitura do desenho contra o cm6, feita por outro agente antes de cada parte do código.

## Onde o Ferrum será melhor que o cm6

O registro (`docs/parity/ferrum-view/raw/improvements.jsonl`) tem 108 linhas: 4 adotadas, 66 agendadas, 33 em avaliação e 5 recusadas com o motivo. As adotadas já nascem com o código. Exemplos:

- **Adotada:** depois de uma falha no meio de uma atualização, o editor é refeito a partir do texto atual (`view.imp.026`).
- **Agendada:** o texto que a pessoa está lendo fica parado, não importa o que mude acima dele (`view.imp.090`).
- **Agendada:** as setas para cima e para baixo andam uma linha mesmo quando o cursor está fora da tela (`view.imp.089`).
- **Agendada:** apagar um emoji no teclado do celular aciona os atalhos da tecla Backspace (`view.imp.104`).

## A evidência

- **A conferência completa** (`tools/spec_check.py`) passou até o fim em 2027-01-01: as gravações rodaram de novo no cm6 e nenhuma resposta mudou. Nenhuma gravação foi alterada depois disso. A versão rápida, sem navegador, passou de novo no fechamento.
- **O desenho foi conferido só por amostra.** Dos 40 trechos sorteados e comparados com o cm6, 18 tinham diferenças, oito delas graves. Todas foram corrigidas, mas o resto do desenho ainda não foi lido contra o cm6. Ele será lido inteiro, em nove partes, cada uma antes do código que depende dela. Se essa proteção basta, ainda não foi medido.

## Os erros encontrados no caminho

- **207 linhas erradas na especificação,** 25 delas graves. A maioria nasceu na primeira descrição dos comportamentos.
- **21 erros graves em decisões do consultor.** A maior parte era uma regra escrita a partir de um caso só. É o motivo de o desenho ser lido inteiro antes do código.

Os encontrados foram corrigidos.

## Quanto custou

Pela unidade do ledger (o tamanho da última requisição de cada execução), **73,5 milhões** em 268 execuções de agentes. A especificação da `ferrum-state` custou 15,1 milhões.

| Papel | Custo | Execuções |
|---|---|---|
| Auditores (descrição e gravações) | 42,7 milhões | 169 |
| Consultor | 23,2 milhões | 73 |
| Verificadores | 5,3 milhões | 19 |
| Revisão de coerência | 1,5 milhão | 3 |
| Pesquisa e uma execução de código | 0,7 milhão | 4 |

As revisões do método levaram 13% do total medido até a primeira parte da revisão final. O consultor estima **48 milhões** para a implementação. O detalhe por passo sai de `python3 tools/ledger.py report ferrum-view`, e a leitura dele está em `docs/decisions/method.md`, "2027-01-01 · The end-of-stage review of `ferrum-view`'s specification, part (a)".

## O que a etapa mudou no método, e por quê

- **Defeitos simulados no código do cm6** (`tools/spec_mutants.py`). Antes, uma linha que rodava contava como coberta. Ela podia rodar em todas as gravações e não mudar nenhuma.
- **Programas novos contra as justificativas.** Quando um agente dizia que um defeito simulado não muda nada, outro agente lia o argumento. Programas novos mostraram que 20 dessas justificativas eram falsas, e agora são eles que as testam.
- **O Opus 5.6** passou a fazer o trabalho em 2026-12-30, depois de um teste em que deixou passar 8 de 15 erros conhecidos, contra 14 do Opus 5.5. Uma execução nele sai maior, e os orçamentos foram refeitos.
- **Um agente que passa do orçamento** presta contas e continua, em vez de ser trocado por outro que começa do zero.
- **Para a próxima crate,** os defeitos simulados vêm depois dos programas combinados, e a conferência por amostra é feita uma vez, e não duas.
- **A revisão final** achou 73 textos desatualizados ou contraditórios. O consultor corrigiu todos, menos dois: um eu corrigi, e o outro é um número no README da `ferrum-state`, que fica para a próxima etapa.
- **As regras do orquestrador** eram cortadas quando a conversa era compactada, e a parte final não aparecia. Agora são mostradas em duas partes, o que pôs mais um comando em `.claude/settings.json`. Testei as duas partes à mão; falta ver numa compactação de verdade.

## O que espera por você

Nada.

## O que vem agora

Numa nova sessão, com `/ferrum-run`:

1. Um ajuste no código da `ferrum-state`, que a `ferrum-view` precisa antes de começar. O plano dele ainda não existe. Antes de o consultor escrevê-lo, é preciso medir quantas gravações da `ferrum-view` três das melhorias mudam.
2. A implementação da `ferrum-view`, na ordem do plano, com a leitura do desenho antes de cada parte.

Continua em aberto a Q234 da `ferrum-state` (`docs/parity/ferrum-state/questions.md`), que não impede nada disso.
