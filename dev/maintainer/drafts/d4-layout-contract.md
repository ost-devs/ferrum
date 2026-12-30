# Rascunho: D4, o contrato de layout entre o núcleo do Ferrum e uma superfície

Estado: completo (2026-12-30). Partes 1 a 3 escritas pela chamada 5 do S5 de `ferrum-view`, parte 4 (texto bidirecional) pela chamada 6. Pronto para a sua leitura.

## A pergunta, em termos dos seus objetivos

O Ferrum não desenha nada: quem desenha é uma *superfície* (o programa que mostra o editor na tela, por exemplo o app de notas Markdown que é o primeiro consumidor). Mas grande parte do comportamento do editor depende de medidas: em que linha o cursor cai quando você aperta a seta para baixo, quanto rolar para o cursor ficar visível, qual parte do documento precisa ser desenhada, onde abrir um tooltip ou o menu de autocompletar. No cm6 essas contas são feitas com respostas que o navegador dá ("qual a altura desta linha?", "onde está o caractere 40 na tela?").

A pergunta do D4 é: **quem faz essas contas no Ferrum, e o que exatamente uma superfície precisa responder?** Isso decide três coisas que importam para você:

1. **Paridade.** Se as contas ficam no núcleo, elas são o código do cm6 portado e testado contra o cm6. Se cada superfície as refaz, o comportamento passa a depender da superfície, e os testes de paridade só cobrem a superfície falsa usada nos testes.
2. **Uma API estável.** O contrato é o que todo autor de superfície implementa. Mudá-lo depois quebra todas as superfícies.
3. **Desempenho.** As perguntas são feitas a cada quadro; se forem muitas ou lentas, o editor trava ao rolar.

## A resposta e por quê

**O núcleo guarda toda a lógica do cm6 que lê geometria; a superfície responde só o que o cm6 pergunta ao navegador.** Exemplos do que fica no núcleo: o cálculo da janela visível do documento (o *viewport*), o mapa de alturas das linhas, "qual posição está neste ponto da tela", o movimento vertical do cursor, a âncora que mantém o texto parado quando algo acima muda de altura, a conta de quanto rolar cada contêiner para mostrar o cursor. O que a superfície responde: retângulos e tamanhos do que ela desenhou, deslocamentos de rolagem, e alguns estilos que essa lógica lê (por exemplo, o espaçamento interno do conteúdo).

As respostas são **síncronas** (a superfície responde na hora, sobre o que está desenhado naquele instante), em **números de ponto flutuante de 64 bits em pixels lógicos** (o pixel que não muda com a densidade da tela), em coordenadas da janela. Síncronas porque o cm6 mede e corrige até seis vezes num quadro antes de mostrar: respostas atrasadas apareceriam como linhas surgindo tarde ou o texto pulando. Números de 64 bits porque os testes gravados do cm6 têm frações (uma linha de 22,390625 px) e porque é o tipo dos números do JavaScript.

O contrato tem 31 perguntas, agrupadas em três partes, e uma quarta parte que não acrescenta perguntas (o texto bidirecional, abaixo):
- **Parte 1, tamanho e alturas** (perguntas 1 a 15): a caixa do conteúdo, a área visível, as alturas das linhas desenhadas, os retângulos de um trecho de texto.
- **Parte 2, camadas, tooltips, painéis, diálogos, margens laterais** (16 a 24): onde desenhar a seleção e o cursor, onde posicionar um tooltip, o tamanho das margens de números de linha.
- **Parte 3, desenho e entrada** (25 a 31): os contêineres de rolagem em volta do editor, a caixa do cursor numa linha vazia ou ao lado de um widget, os retângulos que um método de entrada (o teclado de japonês ou chinês, por exemplo) pede para posicionar sua janela de sugestões.

Além de perguntas, o núcleo dá **ordens** à superfície, mesmo quando nada volta: mostrar a seleção do documento como a seleção da plataforma (é ela que o leitor de tela e o método de entrada leem), aplicar uma rolagem, posicionar o cursor de arrastar-e-soltar.

Um exemplo do que muda para quem edita: no seu app, uma nota pode estar dentro de um painel que rola, dentro de uma janela que também rola. Quando o cursor sai da tela, o cm6 rola primeiro o painel de dentro e só mexe no de fora se ainda for preciso. Com o D4, essa regra é do núcleo e testada contra o cm6; a superfície só diz quais contêineres existem e quanto cada um rolou.

**Parte 4: texto bidirecional (árabe, hebraico misturados com latim).** Numa linha como "o comando `git log` em hebraico", o texto não é desenhado na ordem em que está gravado: trechos da direita para a esquerda e da esquerda para a direita se alternam. Existem então duas "ordens visuais" a calcular, e o D4 decide quem calcula cada uma:
- **A ordem que a lógica do editor usa fica no núcleo.** Para onde o cursor anda quando você aperta a seta, onde ele é desenhado, que pedaço a seleção pinta: tudo isso usa a ordem que o núcleo calcula com o algoritmo do cm6, portado e testado contra o cm6. A superfície nunca é perguntada sobre isso. Assim o cursor se comporta igual em toda superfície, e os testes gravados do cm6 verificam esse comportamento sem tela.
- **A ordem em que o texto aparece na tela fica na superfície.** Quem desenha precisa reordenar o texto depois de quebrar as linhas e de dar forma às letras (as letras árabes mudam de forma conforme a vizinha); todo sistema de texto nativo já faz isso com o padrão Unicode (UAX #9), como o navegador faz para o cm6. A superfície recebe do núcleo o texto e as marcações que dizem quais trechos são "isolados" (por exemplo, um trecho de código em inglês dentro de um parágrafo em hebraico), do mesmo jeito que o cm6 os entrega ao navegador; a direção de cada linha vem do tema, como no cm6.

Por que não uma ordem só? Se a tela seguisse a ordem do núcleo, você veria o texto ordenado pelo algoritmo reduzido do cm6, que, para economizar tamanho de download, classifica errado acentos latinos ao lado de hebraico, formas de apresentação do árabe e escritas raras (como o adlam). O cm6 não mostra esses erros na tela, porque quem desenha é o navegador; o Ferrum também não deve mostrar. O preço: nas mesmas linhas em que o cm6 erra, o cursor do Ferrum também fica desencontrado do texto na tela, exatamente como no cm6. Isso é o piso. A correção está agendada: a melhoria `view.imp.013` troca o algoritmo do núcleo pelo padrão Unicode completo, testado com os dados de teste do próprio padrão, na fase de melhorias do `ferrum-view`, antes de qualquer pessoa usar o editor. Depois dela, tela e cursor seguem o mesmo padrão.

Junto com isso, registrei como melhorias defeitos do cm6 em linhas bidirecionais que prendem o cursor. O mais grave: em certas linhas (dois trechos isolados vizinhos da mesma direção), a seta anda para um lado e volta, sem chegar ao fim da linha, e o comando "pular palavra" trava o editor. O Ferrum reproduz o cm6 primeiro, como manda a regra das melhorias, e a correção (`view.imp.044`) entra na fase de melhorias; a primeira versão publicada do `ferrum-view` espera por ela, para que nenhuma versão publicada trave. Nenhum aplicativo usa o `ferrum-view` antes disso.

Três escolhas de detalhe que você pode querer conhecer:
- **Retângulos para o método de entrada.** O teclado de japonês pede "onde está cada caractere deste trecho" contando em unidades UTF-16 (é como o Windows, o macOS e o padrão web contam). O Ferrum responde um retângulo por unidade que a plataforma conta. Um emoji ou caractere raro ocupa duas dessas unidades; as duas recebem o retângulo do caractere. A chamada 7 confere essa contagem nas APIs nativas.
- **Reproduzido mesmo onde o cm6 é imperfeito, com a melhoria registrada.** Por exemplo, num link longo que quebra em duas linhas e é mostrado como widget (o caso do live preview), o cm6 põe o cursor do fim do link na primeira linha visual. O Ferrum reproduz isso primeiro, e a correção está agendada como melhoria (`view.imp.040`), para ser feita sobre um código já igual ao cm6 (D16). Outras três melhorias ficam como candidatas, a avaliar com uma medição.
- **O que fica de fora.** Tudo o que existe só por causa do DOM ou de defeitos de navegadores (os "buffers" de cursor ao lado de widgets, que o navegador precisa e uma superfície nativa não; os atrasos de teclas do Android) não vira pergunta. Onde a lógica do cm6 depende deles, o núcleo os mantém como peças vazias que não se desenham, para escolher a mesma posição que o cm6 escolhe.

## Alternativas e o que cada uma perde

- **Cada superfície faz as contas (o núcleo só entrega o texto e as decorações).** É o modelo de muitos editores nativos. Perde: a paridade testável, porque a lógica de rolagem, de movimento vertical e de viewport passaria a existir uma vez por superfície e os testes gravados do cm6 só verificariam a superfície falsa; e uma API maior e mais difícil de manter estável.
- **Respostas assíncronas (a superfície responde no quadro seguinte).** Mais simples para um motor de desenho que roda em outra thread. Perde: o comportamento do cm6 de convergir num único quadro; quem edita veria o texto pular.
- **Números de 32 bits (o tipo do GPUI, por exemplo).** Perde: a comparação exata com os testes gravados. Quem usa 32 bits converte na borda; custa pouco.
- **Bidi: a superfície calcula também a ordem que o cursor usa.** Perde: o cursor igual em toda superfície e os testes de paridade dele.
- **Bidi: a tela segue a ordem do núcleo.** Perde: até a melhoria `view.imp.013`, a tela mostraria os erros do algoritmo reduzido do cm6, pior que o cm6.
- **Um motor de CSS no núcleo, para calcular o layout sem perguntar à superfície.** Ficou registrado como possibilidade de longo prazo (`ferrum-foundation.md` §7, na sua confirmação do D7); não é necessário para o contrato.

## Confiança

Alta na divisão (lógica no núcleo, medidas na superfície) e nas respostas síncronas em `f64`: cada pergunta foi conferida contra as linhas do cm6 que a fazem, e cada uma tem um comportamento equivalente na superfície falsa que os testes usam. Média-alta na contagem de unidades para o método de entrada até a chamada 7 ler as APIs nativas. Alta na divisão do bidi (núcleo para a lógica, superfície para a tela); média-alta em que os sistemas de texto nativos aceitam trechos isolados do jeito que o núcleo os entrega, o que a mesma pesquisa da chamada 7 confere. O que reabriria: uma superfície real (o seu app) que não consiga responder de forma síncrona sem travar um quadro; ou uma plataforma que não informe seus contêineres de rolagem.

## O que isto bloqueia

A seção do contrato em `docs/parity/ferrum-view/design.md` §3 só vincula a implementação depois da sua confirmação. As chamadas seguintes do S5 constroem sobre ela como está escrita; se você mudar algo, o que foi construído em cima é reaberto, e isso custa pouco agora (só documentos) e bem mais depois que o código do `ferrum-view` começar. A especificação e a fase de implementação seguem sem esperar; as unidades de implementação que leem geometria esperam.

## O texto em inglês que passa a valer

O texto que passa a vincular é o de `docs/parity/ferrum-view/design.md` §3 ("The layout contract (D4)"), §3.1 a §3.6 como estão no commit da chamada 6 do S5 ("decide: ferrum-view S5 call 6"). Com a sua confirmação, a frase de abertura da §3 que diz que a seção "goes to the maintainer in the draft of D4" passa a ser:

> D4 is the first iteration of a foundational decision (`docs/foundation/ferrum-foundation.md` §6), confirmed by the maintainer on <date> (`docs/decisions/ferrum-view.md` "<date> · D4 confirmed"); it binds the implementation.

e o registro em `docs/decisions/ferrum-view.md` diz: decidido pelo consultor, confirmado pelo mantenedor.
