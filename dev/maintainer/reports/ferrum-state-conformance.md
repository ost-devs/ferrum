# ferrum-state: relatório de conformidade

Etapa de conformidade da crate `ferrum-state` (o porte de `@codemirror/state` 6.7.6), de 2026-11-24 a 2026-12-09. Veredicto: **CONFORMANT**, aceito pelo consultor em 2026-12-09, no commit f918b73 (versão 0.1.0). Depois, o delta de melhorias (2026-12-10 a 2026-12-15) aplicou dez melhorias sobre o cm6 e reafirmou o veredicto: **CONFORMANT com dez melhorias adotadas**, aceito em 2026-12-15, no commit 99e3e90 (versão 0.2.0). O relatório técnico completo, em inglês, está em `docs/parity/ferrum-state/conformance.md`; a página de desempenho, em `dev/maintainer/reports/ferrum-state-desempenho.html`, publicada como artefato privado em https://claude.ai/artifact/URfG5xFfCzvaQqcMj4wFVi.

## O que a crate faz agora

O `ferrum-state` guarda tudo o que um editor sabe, exceto a parte visual:
- o documento (`Text`, uma árvore de linhas, com o mesmo formato da do cm6);
- a seleção;
- as mudanças e o mapeamento de posições através delas;
- as transações com seus efeitos e anotações;
- o sistema de extensões que configura um estado (facets, fields, compartments, precedência);
- os conjuntos de intervalos que vão servir a decorações e marcadores;
- as funções de caracteres e colunas.

Ao todo são 261 itens do cm6, cada um com sua contraparte em Rust. A lista item por item está em `crates/ferrum-state/src/README.md`, e a visão geral em `crates/ferrum-state/README.md`.

O comportamento é o do cm6, com diferenças só onde uma decisão registrada permite:
- **Posições:** contam bytes UTF-8, não unidades UTF-16 (D1).
- **Erros:** onde o cm6 lança um erro, o Rust entra em pânico com a mesma mensagem. A exceção são os leitores de JSON, que devolvem erro em vez de entrar em pânico (D13).
- **Valores:** todo valor público é imutável e pode ser compartilhado entre threads (D6).
- **Tamanhos:** nenhum comprimento passa de `isize::MAX` (D17).

## A evidência

**No veredicto reafirmado (0.2.0, código do delta).** Os dez gates passam de novo:
- **G4:** 5.168 fixtures (as 5.120 gravadas e 48 de linguagem) reexecutadas sem divergência. Uma fixture que uma melhoria muda é comparada com a saída do cm6 com o patch dessa melhoria.
- **G5:** os mesmos 25.830 casos novos, sem divergência.
- **G6:** 91 linhas `cm6 deviation:`, cada uma conferida com a linha que cita.
- **G8:** 245 entradas medidas, com os mesmos dois casos explicados.

Dos 220 itens da amostra:
- 159 se comportam como o cm6;
- 44 diferem só por uma decisão;
- 10 diferem só por uma melhoria adotada;
- 7 diferem pelas duas.

Os tempos, operação por operação, estão na página de desempenho. Ela compara cada uma das 245 operações medidas com o cm6, no maior tamanho de entrada:
- **3 mais rápidas por causa de uma melhoria adotada.**
- **161 mais rápidas por serem código nativo.**
- **38 parecidas**, dentro da margem que as duas execuções de cada lado permitem.
- **43 mais lentas.**

Para cada operação, a página mostra também o tempo do Ferrum 0.1.0, para ver o que o delta mudou. O delta deixou 1 operação mais rápida e 4 mais lentas, todas pela melhoria dos grupos de caracteres (`state.imp.001`): `find_cluster_break` e `word_at` continuam mais rápidas que o cm6; `count_column` e `find_column` ficaram cerca de 1,3 vez mais lentas que ele, alguns microssegundos por linha. O consultor aceitou esse custo e abriu a melhoria `state.imp.026` para recuperá-lo (`docs/decisions/ferrum-state.md`, 15/12). A primeira versão da página contava 2 dessas operações como mais rápidas pela melhoria; foi corrigida. Ela tem filtros, busca e ordenação, e diz o que não mede.

**No veredicto do piso (0.1.0), os números de cada gate:**
- **G1:** os 261 itens têm contraparte, e cada item público tem sua linha de mapeamento.
- **G2:** cada um dos 968 comportamentos é verificado por algo que roda:
  - 734 por uma fixture comparada por inteiro;
  - 152 por uma comparada em parte;
  - 323 por um caso de teste do cm6 portado;
  - 57 por um teste escrito.

  Além disso:
  - **Cobertura do código:** 4.434 de 4.476 linhas e 1.356 de 1.398 ramos. Cada linha não alcançada tem uma explicação registrada.
  - **Mutação:** cada mutante que nenhum teste matou tem um veredicto.
  - **Prova de que o comparador não pula nada:** 547.423 caminhos alterados, um a um, e nenhum continuou passando.
- **G3:** 172 de 172 casos de teste do cm6 portados.
- **G4:** 5.120 fixtures gravadas a partir do cm6, reexecutadas sem nenhuma divergência.
- **G5:** 25.830 casos novos do oráculo diferencial, com sementes que a implementação nunca viu, rodados sobre o código final, sem nenhuma divergência. O oráculo detectou cada um dos cinco desvios introduzidos de propósito.
- **G6:** cada diferença em relação ao cm6 está marcada no código e ligada à sua decisão. São 24 decisões de desvio, todas citadas.
- **G7:** cada risco registrado tem uma verificação, e cada ponto de pânico está declarado ou provado inalcançável.
- **G8:** o crescimento do custo foi medido em 237 itens, contra o cm6, com entradas de tamanho n, 10n e 100n. Dois casos crescem mais rápido que no cm6, e ambos têm explicação:
  - `ChangeDesc::to_json`: no cm6, essa chamada só parece instantânea porque o trabalho fica adiado para o passo seguinte. Medido junto com esse passo, a diferença some.
  - `replace` em linhas de um milhão de caracteres: é a melhoria candidata `state.imp.010`, avaliada no G8 do `ferrum-view`.
- **G9:** só dependências MIT ou Apache-2.0, nenhum aviso de compilação.
- **G10:** as 1.017 capacidades que a crate oferece às de cima passam.

Dos 220 itens lidos um a um, 166 se comportam exatamente como o cm6. Os outros 54 diferem só onde uma decisão permite. Nenhum ficou não conforme ou não verificado.

As leituras foram reverificadas às cegas em três rodadas:

| Rodada | Linhas relidas | Derrubadas |
|---|---|---|
| Passo 4 | 203 | 9 (uma grave, corrigida) |
| Rodada (h) | 43 | 2 (afirmações sem lacuna) |
| `i/R` | 10 | 0 |

A última rodada (`i/R`) releu as linhas onde um erro poderia esconder um comportamento sem verificação.

## O que o veredicto não afirma

- Os contratos que dependem da view ficam para o `ferrum-view`: um campo que guarda um `RangeSet`, facets com funções como entrada, onde a view captura o pânico de código de extensão, entre outros.
- A mutação cobriu as funções que o plano escolheu e as que a rodada de correções mudou. As demais são verificadas pelas fixtures, pelos testes e pela cobertura, não por mutantes.
- Nas linhas que nenhuma reverificação sorteou, resta uma taxa de erro estimada em 4% a 5%. Até agora, todo erro encontrado nesses tipos de linha era de afirmação ou de texto, nunca de comportamento.
- Duas janelas de concorrência não são repetidas por nenhum teste da suíte. Elas são demonstradas por sondas com atraso proposital (`docs/parity/ferrum-state/conformance/g/race/`), que precisam ser rodadas de novo à mão se `StateCells::find` ou `ensure_addr` mudarem.

## O que não foi portado, e por quê

Três itens, nenhum com efeito em tempo de execução:
- `Facet.tag` e `FacetReader.tag`: membros fantasmas que só existem para a inferência de tipos do TypeScript.
- `fromCodePoint`: monta uma string UTF-16 a partir de um código de caractere, e o `char` do Rust já faz isso.

## Onde o Ferrum é ou será melhor que o cm6

**Já é melhor (versão 0.2.0).** Dez melhorias foram adotadas no delta de melhorias. Cada uma é conferida contra o cm6 com um patch que faz o mesmo, e cada diferença está marcada no código com `/// cm6 deviation:` e a linha que a adotou (`docs/parity/ferrum-state/raw/improvements.jsonl`):
- **Para quem edita:**
  - `state.imp.001`: o cursor, o apagar, as colunas e a busca de palavra nunca param no meio do que se lê como um caractere; os grafemas seguem o padrão Unicode (UAX #29).
  - `state.imp.002`: selecionar por palavra reconhece um caractere fora do plano básico (um emoji, por exemplo) listado em `wordChars`.
  - `state.imp.013`: a view fica sabendo de todo lugar onde a divisão das decorações mudou depois de uma edição, e de nenhum outro, sem redesenho a mais nem resto velho na tela.
- **Para o código que chama a crate:**
  - `state.imp.003`: uma extensão que acrescenta efeitos a uma transação o faz uma vez só, mesmo quando um filtro devolve novas especificações.
  - `state.imp.015`: os efeitos de uma especificação sequencial são mapeados pelo documento deles mesmos.
  - `state.imp.016`: um cursor parcial lê só o seu trecho.
  - `state.imp.018`: uma descrição de mudanças vira texto JSON numa passada só.
  - Três erros passam a aparecer na própria chamada que os comete, com uma mensagem que diz qual é:
    - `state.imp.012`: tamanho de tabulação 0;
    - `state.imp.019`: `invert` com um documento de outro tamanho;
    - `state.imp.021`: `from_json` com um field sem `from_json`.

Na amostra de 220 itens, 10 diferem do cm6 só por uma melhoria adotada e 7 por uma melhoria e uma decisão juntas. Na página de desempenho, 3 operações aparecem no grupo "melhoria", mais rápidas que o cm6 por causa de uma melhoria.

**Vai ser melhor, e quando:**
- **No `ferrum-view`:**
  - **Na especificação:** `state.imp.004` (entradas tipadas validadas de forma uniforme), `.005` (`RangeSet::map` mais preciso num bloco que a mudança cobre), `.006` (conjuntos de intervalos além de um bilhão de posições) e `.020` (uma falha durante a construção relatada como ela mesma, e não como ciclo) estão agendadas.
  - **Candidatas:** `state.imp.009` (posições vindas de fora podem falhar sem pânico) será avaliada na especificação e `.010` (linhas muito longas baratas) no G8.
- **No `ferrum-commands`:** `state.imp.011` (formas curtas das chamadas mais comuns) e `.025` (o backspace apaga um seletor de variação junto com a sua base) são candidatas.
- **Ao passar do Unicode 17.0:** `state.imp.024` (um ZWJ separado do que vem depois quando nada precisa da junção) é candidata.

**Recusadas, e por quê** (o raciocínio está em `docs/decisions/ferrum-state.md`):
- `state.imp.007`: `count_column` e `find_column` inversos depois de uma tabulação seguida de caractere combinante. Recusada no passo 2 do delta.
- `state.imp.008`: um estado com o separador dentro das linhas sobreviver à ida e volta por JSON. Recusada no passo 2 e reaberta se algum consumidor salvar um estado assim.
- `state.imp.014`: o `maxPoint` de um bloco mapeado. Só volta se o G8 mostrar o custo.
- `state.imp.017`: o salto de um cursor parcial reverso contado de onde ele está. Recusada na Q210.
- `state.imp.022` e `.023`: não falhar num comprimento acima de `isize::MAX` construído no meio do caminho. Recusadas pela D17 (Q184 e Q187), porque nenhum documento real chega lá.

## O que o consultor decidiu no caminho

- **Sobre a crate:** 37 registros em `docs/decisions/ferrum-state.md`, de "Q121 to Q129" (24/11) a "Step 5 (i), second call". Os de maior alcance:
  - a D17, sobre o domínio dos inteiros, que vale para todas as crates (`.claude/rules/decisions.md`);
  - a exigência de que toda decisão de desvio tenha uma linha `cm6 deviation:` no código (Q143);
  - a rodada de correções do passo 5;
  - o veredicto.
- **Sobre o método:** 42 registros em `docs/decisions/method.md`, de M22 a M63. As traduções estão em `dev/ptbr/`.

## O que a etapa mudou no método, e por quê

- **Orçamentos:** o orçamento de cada corrida passou a ser medido como contexto. As fórmulas foram reajustadas várias vezes (M23 a M50).
- **Reverificação cega:** a ordem às cegas passou a ser garantida por ferramentas (M30 a M33).
- **Verificações automáticas:** várias leituras foram substituídas por ferramentas que verificam a partir dos dados: o grafo de chamadas do compilador, a lista de pânicos, as linhas fechadas por dados.
- **Trabalho não commitado de uma corrida parada:** o consultor passou a lê-lo e commitá-lo (M41, M51, M61).
- **Linha de parada (M62, a partir das suas observações):** ao chegar a 1,5 vez a estimativa, o worker passa a ser avisado e entrega um relato do que fez, do que ficou pela metade e do que falta. Esse relato é tratado sem chamar o consultor, e o worker só é interrompido em 2 vezes a estimativa.
- **Fórmulas e revisão do método (também M62):** uma corrida fora da estimativa não reabre mais a fórmula, que só é reajustada no fim de cada etapa. E o método ganhou uma revisão planejada a cada um milhão de tokens de workers.
- **Correção na causa (M63, também a partir da sua observação):** todo defeito passa a ser corrigido onde nasce, e a ferramenta do ledger recusa registrar uma correção que só protege o sintoma sem nomear a pergunta que vai remover a causa. Motivo: um erro corrigido só no sintoma voltou no passo seguinte.

## O que custou

Pela unidade do ledger (o tamanho da última requisição de cada corrida), foram 183 corridas, somando 25,8 milhões:

| Papel | Custo | Corridas |
|---|---|---|
| Consultor | 9,3 milhões | 48 chamadas |
| Verificadores | 8,4 milhões | 53 |
| Test-writers | 2,8 milhões | 22 |
| Implementers | 2,3 milhões | 15 |
| Reverificações cegas | 2,1 milhões | 14 |
| Auditores de especificação | 0,7 milhão | 5 |

A rodada de correções do passo 5 sozinha custou cerca de 4,35 milhões em workers, sem ter sido planejada em 19/11. O detalhe por passo sai de `python3 tools/ledger.py report ferrum-state`.

## O que espera por você

Nada. Em 2026-12-09 você confirmou a frase do rascunho `erro-que-se-repete.md`, agora em `docs/foundation/maintainer-intent.md` "The result". Confirmou também o hook `.claude/hooks/stop_line.py` e o `.worktreeinclude` do consultor (registro: `docs/decisions/method.md`, "The maintainer confirms the sentence on a defect that comes back").

A revisão de fim de etapa pelo consultor foi feita em 2026-12-09 (`docs/decisions/method.md`, "The end-of-stage review of `ferrum-state`'s conformance"). O veredicto do delta de melhorias foi reafirmado em 2026-12-15 (versão 0.2.0). Falta a revisão de fim do delta; depois vem, numa nova sessão, o S0 do `ferrum-view`.
