> Tradução para leitura de `docs/showcase/README.md` (commit `28c3675`). O original em inglês é o que vale.

# A vitrine (The showcase)

Uma página pública que mostra o que o Ferrum dá a uma pessoa que edita texto e a uma aplicação que o embute, comparado com o cm6, em termos práticos. O propósito é do mantenedor ([`dev/maintainer/instructions/2026-12-16-vitrine-de-desempenho.md`](../../../maintainer/instructions/2026-12-16-vitrine-de-desempenho.md)). Como ela é construída está decidido em [`docs/decisions/method.md`](../decisions/method-ptbr.md), "2026-12-16 · The showcase: a public page apart from the stages" ([A vitrine: uma página pública à parte das etapas](../decisions/method-ptbr.md#2026-12-16--a-vitrine-uma-página-pública-à-parte-das-etapas-substitui-a-parte-da-página-de-m73)). Seu plano, escrito pelo consultor: [`docs/showcase/plan.md`](plan-ptbr.md).

## Para que serve (What it is for)

- **Leitores.** Desenvolvedores e equipes que decidem se constroem sobre o Ferrum. Devem sair sabendo o que muda para as pessoas que usam o editor deles, e poder conferir cada afirmação.
- **Uma página para todos os crates.** Um leitor pode selecionar um crate, ou todos os crates lançados (os quatro crates da fundação, quando existirem). Ela começa com o `ferrum-state` e cresce a cada crate lançado.
- **Em inglês.** É boa de olhar e fácil de entender, tanto no celular quanto no desktop.

## O que ela não é (What it is not)

- **Não é portão.** Nenhuma etapa espera por ela e nenhum veredicto a lê. Nenhuma decisão sobre código repousa na página. A medida de engenharia do custo em tempo de uma etapa é o G8 e as listas de `tools/bench_report.py` ([`docs/workflow/README.md`](../workflow/README-ptbr.md) §1).
- **É construída a partir de código lançado.** Ela lê um crate numa marca de versão, depois do veredicto do crate, e não muda nada no crate.

## O que ela mostra (What it shows)

- **Dois níveis.** A frente mostra cenários de uso real. Um segundo nível, "todas as medições", dá cada operação cronometrada para os leitores que querem o detalhe. Esse nível é reconstruído a partir do que `tools/bench_report.py` calcula, redesenhado e em inglês.
- **Cenários de uso real.** Vêm do primeiro consumidor, um editor desktop de Markdown e notas: abrir uma nota grande, digitar num documento longo, colar, editar com muitos cursores, salvar e restaurar o estado do editor. O mesmo cenário roda dos dois lados, cm6 e Ferrum. Cada resultado é posto contra o que uma pessoa pode perceber: as metas de [`docs/foundation/ferrum-foundation.md`](../foundation/ferrum-foundation-ptbr.md) §1 (uma digitação abaixo de 1 ms no núcleo, um quadro em 8,3 ms).
- **Os tamanhos que as pessoas editam.** Os documentos de cada cenário vêm de uma distribuição medida de notas Markdown reais: seu tamanho, o comprimento de suas linhas e quanto do texto não é ASCII. Cada fonte de notas pesa o mesmo, para que o modo como um autor divide o texto em arquivos não defina os tamanhos. As fontes e a medição são commitadas, e os tamanhos nunca são escolhidos à mão. Cada tamanho é mostrado nos dois sistemas de escrita em que a maioria das notas é escrita, já que os dois lados contam texto em unidades diferentes. O resultado de manchete é o documento típico. Um documento grande é uma segunda afirmação, a de que a edição continua fluida. Um extremo construído, como uma linha de 10.000.000 de caracteres, aparece só em "todas as medições" e é rotulado como extremo. Um resultado nunca é classificado só pelo seu maior tamanho.
- **Mais que velocidade.** A página mostra cada um destes, medido do mesmo modo dos dois lados:
  - correção: onde o cm6 e o Ferrum dão resultados diferentes nas notas reais do corpus, contados, e casos concretos das fixtures de uma melhoria (`state.imp.001`: onde o cm6 põe o cursor dentro de um caractere e o Ferrum não), cada um rotulado como texto real ou construído;
  - pausas: as digitações mais lentas, não só a típica;
  - **memória.** O que um documento custa para ser mantido, aberto e editado, com seu histórico de estados: os bytes do Ferrum, contados por um alocador, contra o crescimento do heap do V8 depois de uma coleta forçada. O custo fixo de um runtime JavaScript é uma cifra à parte, rotulada como do runtime e não como do código do cm6;
  - **partida a frio.** O tempo de um processo que não fez nada até um estado que guarda o documento e recebeu suas primeiras edições, junto com os tempos das primeiras digitações contra os das estáveis (o JavaScript é compilado enquanto roda; o código nativo não). A partida do próprio runtime é de novo uma cifra à parte, rotulada;
  - **trabalho paralelo.** Trabalho que um editor faz ao lado da digitação, como buscar ou indexar uma nota grande, rodado sobre um instantâneo do estado em outra thread enquanto as edições continuam. É medido como o que o trabalho custa à thread que trata a digitação, de cada modo, e como os tempos das digitações enquanto ele roda no ritmo de uma pessoa; onde nenhuma digitação encontra o trabalho, a página diz isso e não declara nenhuma razão de digitação como efeito do trabalho. O cm6 é mostrado de cada modo em que uma aplicação pode rodá-lo, no melhor caso: na única thread JavaScript, com o trabalho cortado em fatias que terminam assim que uma digitação é devida; num worker que recebe uma cópia do texto inteiro, com o custo da cópia; e num worker mantido atualizado pelas mudanças de cada edição, que guarda uma segunda cópia do texto. Isto mostra o que os estados imutáveis e compartilháveis do Ferrum permitem (D6, [`.claude/rules/decisions.md`](../../claude/rules/decisions-ptbr.md)); a thread pertence ao cenário, como pertenceria a uma aplicação, já que nenhum crate da fundação inicia uma.

  Uma medida não tem contrapartida justa do lado do cm6 quando os dois lados não estariam contando a mesma coisa. Tal medida é mostrada para o Ferrum com o motivo de não se dar comparação; nunca é aproximada e nunca é omitida em silêncio.
- **Custos além dos ganhos.** Onde o Ferrum é mais lento, a página diz, e diz o que a lentidão compra.

## Honestidade, checada e não prometida (Honesty, checked rather than promised)

1. **Todo número da página vem de dados do repositório.** Está ligado à sua chave de dados, nunca digitado no texto, e uma checagem falha diante de qualquer número no texto sem ligação.
2. **Um revisor lê cada afirmação contra seus dados antes de a página ser mostrada.** O revisor não é a execução que escreveu a página.
3. **A frente nunca mostra uma razão de uma operação isolada.** Um caso extremo (uma entrada construída em que o cm6 cresce quadraticamente) aparece só em "todas as medições", com sua entrada e o motivo de ser extremo.
4. **A página declara suas condições:** o cm6 roda no V8 do Node e não num navegador; a máquina; as versões; os tamanhos de documento.

## Quem a julga (Who judges it)

O mantenedor julga o design, em capturas de tela numa largura de desktop e numa de celular, antes de a página ser dada como pronta. Onde a página é publicada para o público é ato dele. Até que a publique, ela é mostrada como uma prévia privada.
