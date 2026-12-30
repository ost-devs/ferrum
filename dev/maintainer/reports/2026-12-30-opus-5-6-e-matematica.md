# Opus 5.6 e matemática: o que encontrei e o que decidi (2026-12-30)

Você confirmou que o trabalho passa para o Opus 5.6 e pediu antes uma resposta sobre a dúvida de que o 5.6 seria "nerfado" em matemática avançada. O registro completo, em inglês, está em `docs/decisions/method.md`, "2026-12-30 · Opus 5.6 and mathematics".

## A resposta curta

O 5.6 não piorou em matemática. O que piorou para quem faz pesquisa matemática é outra coisa: o 5.6 tem um filtro de segurança novo que recusa pesquisa em criptografia, teoria dos números, teoria da complexidade e algoritmos quânticos, e às vezes em geometria algébrica e combinatória. Quando o filtro recusa, o Claude Code reenvia o pedido ao Opus 5.5. As queixas de "nerf" vêm daí. A matemática que o nosso trabalho usa não está nessa lista. A mudança segue, com um teste curto antes, explicado abaixo.

## O que as fontes dizem

- **A Anthropic mediu o 5.6 acima do 5.5 em matemática.** No documento técnico do modelo (o "system card"), cada modelo no esforço máximo e com o filtro desligado: num teste de problemas de artigos de matemática recentes, 92,9 contra 74,0. Também fica acima no "Humanity's Last Exam" e em testes de programação.
- **Onde o 5.6 ficou abaixo:**
  - em avaliações de trabalho profissional de escritório;
  - numa tarefa de programação com contexto muito longo. Ali o 5.6 ficou sem espaço antes de terminar mais vezes que o 5.5, e a situação se inverte quando o modelo vê quanto espaço resta.
- **As queixas de "nerf"** aparecem no X, no Hacker News, no The Verge e num post do LessWrong. Todas descrevem recusas do filtro: um matemático perguntou sobre geometria aritmética e "foi rebaixado para o 5.5" na hora.
- **O que ninguém verificou:**
  - um post no X diz que o 5.6 pensa menos que o 5.5 em cada nível de esforço, sem dizer como mediu;
  - ainda não existe resultado do FrontierMath (um teste independente de matemática difícil) para o 5.6.

## Que matemática o nosso trabalho pede

Quase toda ela é conferida rodando código, não pelo raciocínio do modelo, e um resultado obtido rodando código não depende do modelo:
- **As alturas das linhas** são números com fração (como 22,390625). Comparamos com os números que o cm6 produz ao rodar.
- **As posições no texto** passam da contagem do JavaScript para a do Rust por uma ferramenta, nunca à mão.
- **A ordem de texto bidirecional** (árabe e hebraico misturados com latim) vem do código do cm6 portado e conferido contra as suas saídas.

Uma parte depende do raciocínio do modelo. É o julgamento de que uma alteração no código do cm6 não muda nenhum resultado (os "mutantes equivalentes"; um mutante é uma cópia do código com uma alteração pequena de propósito). Existem 350 desses julgamentos. Quinze deles, feitos pelo Opus 5.5, depois se mostraram errados quando alguém rodou um caso que os derrubava. É ali que um modelo pior erraria sem ninguém ver na hora.

## O que decidi

1. **A mudança segue, como você confirmou.** Nenhuma fonte mostra o 5.6 pior em matemática, e o filtro não cobre os assuntos daqui. Se o filtro disparar mesmo assim, o pedido vai para o 5.5 e o registro de custos mostra os dois modelos naquela execução, então nada passa sem ser visto.
2. **Um teste curto antes de o trabalho seguir no 5.6.** O mesmo nível de esforço ("high") não quer dizer a mesma quantidade de raciocínio em modelos diferentes; a própria documentação diz isso. O nosso método já exige uma execução comparada (a mesma tarefa nas duas configurações) antes de mudar o nível de um passo cujos erros nenhuma ferramenta mostra. Uma troca de modelo é uma mudança maior que essa.
   - **Como funciona:** dois verificadores recebem a mesma tarefa, um no 5.6 e outro preso ao 5.5. A tarefa são 30 julgamentos, misturados sem marca: os 15 que o 5.5 errou e 15 que estão certos. Cada verificador precisa derrubar com um caso rodado cada julgamento que achar errado.
   - **Como se lê:** se o 5.6 deixar passar no máximo um erro a mais que o 5.5, a mudança fica confirmada. Se deixar passar dois ou mais, não há terceira rodada em "xhigh" (o ajuste que você pediu; ver a seção seguinte): eu prendo os agentes que fazem julgamento ao 5.5 na hora, para o trabalho seguir com a qualidade já medida, e trago para você a escolha entre ficar com eles no 5.5 ou voltá-los ao 5.6 com uma conferência a mais, que eu desenho e cujo custo eu calculo nesse momento. Prender ou soltar um agente é uma linha na definição dele.
   - **Custo:** cerca de 800 mil tokens, menos de 2% de uma etapa. Roda antes da próxima chamada de decisão da `ferrum-view`.
   - **Limite:** um teste desse tamanho só pega uma diferença grande. Uma diferença pequena aparece na revisão do fim da etapa, quando comparo os erros encontrados depois nas execuções de cada modelo.

## O ajuste que você pediu: nada em "xhigh"

Você pediu que o teste não rodasse a etapa em "xhigh", porque usar este projeto em "xhigh" está fora de questão. Integrei assim (registro: `docs/decisions/method.md`, "2026-12-30 · No level above `high`; the Opus 5.6 trial without its `xhigh` arm"):

- **Vale para o projeto inteiro, não só para o teste.** Nenhuma sessão, nenhum agente e nenhum passo daqui roda acima de "high". Pus isso numa configuração do próprio projeto (`maxEffortLevel` em `.claude/settings.json`), que o Claude Code respeita em toda sessão aberta neste repositório, inclusive a sua: se alguém pedir "xhigh", ele roda em "high" e avisa. Testei com e sem a configuração.
- **Incluí também "max"**, o nível acima de "xhigh", porque custa ainda mais. É uma leitura minha do seu pedido; se não era isso, me diga.
- **O que isso custa.** Se o teste passar, nada. Se o 5.6 errar mais que o 5.5, sobram dois caminhos em vez de três: deixar os agentes de julgamento no 5.5, o que só funciona enquanto a Anthropic oferecer o 5.5, ou ficar no 5.6 com conferências a mais, que custam tokens (quanto, comparado ao "xhigh", ninguém mediu). E não saberemos se mais raciocínio no 5.6 resolveria. Em troca, economiza a terceira rodada (cerca de 400 mil tokens) e, se o teste falhar, o custo maior de todas as execuções em "xhigh" dali em diante.

## O que você faz ao abrir a nova sessão

- **Nada para o esforço.** Corrigindo o que eu disse no rascunho: as suas configurações já guardam "high" para o Opus 5.6. Eu testei; uma sessão nova abre no 5.6 em "high". O rascunho dizia que ela começaria em "medium" porque eu li só o nome do modelo nas suas configurações e não o resto; isso ficou registrado como erro meu.
- **Uma escolha sua, de pouco peso.** Para o 5.6 você guardou a compactação automática em 400 mil tokens; no 5.5 eram 300 mil. Com 400 mil, a sessão do orquestrador compacta onde estiver ao chegar lá, em vez de esperar o primeiro ponto seguro depois de 300 mil. O custo é pequeno: pedidos um pouco maiores e uma compactação que pode cair no meio de um passo. Se quiser o comportamento de antes, abra a sessão com `claude --autocompact 300k`, que vale só para aquela sessão, ou rode `/autocompact 300k` dentro dela, o que vale para todas as sessões no 5.6, inclusive de outros projetos.
- **Depois disso,** `/ferrum-run` como sempre.

## Confiança

- **Alta:** que o "nerf" é o filtro de pesquisa matemática (as páginas da própria Anthropic dizem isso) e que os assuntos daqui estão fora dele.
- **Média:** quanto ao raciocínio por nível de esforço. É isso que o teste mede.
- **Reversível em minutos:** os agentes podem ser presos ao 5.5 por uma linha na definição de cada um.
