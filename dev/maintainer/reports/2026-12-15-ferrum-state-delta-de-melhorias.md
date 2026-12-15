# Relatório de estágio: o delta de melhorias da `ferrum-state` (2026-12-10 a 2026-12-15)

## Em uma frase

A `ferrum-state` agora é melhor que o cm6 em dez pontos, cada um conferido contra o cm6 modificado para fazer o mesmo. O veredicto foi reafirmado como **CONFORMANT com dez melhorias adotadas**, aceito em 2026-12-15 (commit 99e3e90), e a versão 0.2.0 já tem tag no GitHub.

## O que foi feito

- **As melhorias.** Das 23 linhas do registro (`docs/parity/ferrum-state/raw/improvements.jsonl`), o consultor adotou dez para o delta. Cada uma passou pelas mesmas etapas de uma mudança de versão:
  - um patch do cm6 que faz o mesmo que a melhoria (`tools/oracle_patch.py`);
  - as fixtures que o patch muda, gravadas rodando o cm6 com o patch;
  - os testes escritos a partir delas;
  - o código;
  - gates que falham se algo mudar fora dos comportamentos daquela linha.

  A lista, com o que cada uma muda para quem edita e para quem chama a crate, está em `crates/ferrum-state/CHANGELOG.md` (0.2.0) e no relatório de conformidade (`ferrum-state-conformance.md`, "Onde o Ferrum é ou será melhor que o cm6").
- **O veredicto reafirmado.** Os dez gates rodaram de novo sobre o código do delta. Os registros completos estão em `docs/parity/ferrum-state/conformance.md`.
- **A página de desempenho.** Ela está em `dev/maintainer/reports/ferrum-state-desempenho.html`, também publicada como artefato em https://claude.ai/artifact/URfG5xFfCzvaQqcMj4wFVi. Compara 245 operações com o cm6, com o tempo do Ferrum 0.1.0 ao lado. Foram três rodadas na mesma sessão, sem outro trabalho na máquina.
- **A marca de versão 0.2.0.** A versão subiu em `Cargo.toml`, com a entrada do `CHANGELOG.md`. A tag `ferrum-state-v0.2.0` já está no GitHub.
- **A revisão de fim de etapa,** nas três partes:
  - **o método**, pelo consultor;
  - **três leituras de coerência**, cada uma de uma parte:
    - o método: 26 achados;
    - papéis e ferramentas: 18;
    - a crate: 13;
  - **a classificação**, pelo consultor: 45 dos 57 achados eram defeitos e foram corrigidos.

## A evidência

- **G4:** 5.168 fixtures sem divergência. Uma fixture que uma melhoria muda é comparada com a saída do cm6 com o patch daquela melhoria.
- **G5:** 25.830 casos novos do oráculo, sem divergência.
- **G6:** 91 linhas `cm6 deviation:`, cada uma conferida com a decisão ou a melhoria que cita.
- **Amostra de 220 itens, lida um a um:**
  - 159 iguais ao cm6;
  - 44 diferentes só por uma decisão;
  - 10 só por uma melhoria;
  - 7 pelas duas.
- **Desempenho**, contra o cm6, no maior tamanho:
  - 3 operações mais rápidas por causa de uma melhoria;
  - 161 mais rápidas por serem código nativo;
  - 38 parecidas;
  - 43 mais lentas.

  A página não esconde o custo: a melhoria dos grafemas (`state.imp.001`) deixou quatro operações mais lentas que no 0.1.0. São `find_cluster_break`, `word_at`, `count_column` e `find_column`, e as duas de coluna ficaram 1,3 vez mais lentas que o cm6. O consultor aceitou esse custo por enquanto: são microssegundos por linha, contra uma meta de 1 ms por tecla. A recuperação ficou registrada como a linha `state.imp.026`, avaliada no próximo delta da crate ou no G8 do `ferrum-view` (`docs/decisions/ferrum-state.md`, "What the improvement delta cost in time").

## O que fica em aberto

- **Q234** (`docs/parity/ferrum-state/questions.md`): em sete das dez melhorias, nenhum dos casos novos do G5 muda com o patch. O texto do G5 pede que o gerador produza a diferença de cada melhoria. Essas melhorias são cobertas pelas fixtures e pelos testes, mas não pelos casos novos. O consultor achou a falha na revisão (foi o plano dele que deixou a cláusula de fora) e vai decidir. Até lá, o veredicto lista as sete ao lado do G5.
- **M96** (`docs/workflow/questions.md`): oito textos `# Panics` da crate saíram de sondas que cobriam só parte da condição. Todos foram pegos por um verificador antes de qualquer versão. A pergunta é decidida antes de o `ferrum-view` escrever seu primeiro texto desse tipo.

## Quanto custou

Pela unidade do ledger (o tamanho da última requisição de cada execução), foram 78 execuções medidas, somando **13,9 milhões**. Outras seis execuções minhas, com ferramentas, não têm medida. É mais que a implementação inteira da crate (8,8 milhões).

| Papel | Custo | Execuções |
|---|---|---|
| Consultor | 5,6 milhões | 25 |
| Verificadores | 2,8 milhões | 17 |
| Implementers | 1,5 milhão | 11 |
| Test-writers | 1,4 milhão | 12 |
| Referências (auditores) | 1,1 milhão | 7 |
| Revisão de coerência | 0,8 milhão | 3 |
| Reverificação cega e pesquisa | 0,6 milhão | 3 |

A maior parte do custo do consultor (Q208 a Q219) veio de dez erros no texto das referências do passo 2. A causa foi eliminada em 2026-12-13 com a regra do domínio (`docs/workflow/README.md` §1), e ela se confirmou depois. O detalhe por passo sai de `python3 tools/ledger.py report ferrum-state`.

## O que a etapa mudou no método, e por quê

- **Como se confere uma melhoria.** Antes, o único valor esperado era o do cm6 sem mudança, e um resultado acima dele não tinha contra o que ser conferido. Agora cada melhoria tem seu patch do cm6 e gates por linha. Foi isso que permitiu adotar dez melhorias sem perder a prova de paridade no resto.
- **Um só executor de gates** (`tools/gates.py`, M84, M94). Antes, cada gate era um script escrito na hora, lido da árvore de trabalho. Agora toda execução roda numa árvore própria, no commit que o cabeçalho da saída nomeia. Uma mudança feita durante a execução não contamina mais o resultado.
- **O custo em tempo de uma melhoria** entra no veredicto: o veredicto reafirmado lista cada operação que o delta deixou mais lenta, e o consultor justifica cada uma ao aceitar.
- **A marca de versão,** com `tools/release.py check` antes do commit. A primeira versão do commit 0.2.0 saiu sem sete linhas do registro e foi refeita antes de chegar ao GitHub. Agora a ferramenta barra isso.
- **O `check_refs` em todo commit,** por um hook (`.claude/hooks/commit_refs.py`): uma linha acima do limite ficou cinco commits num plano sem ninguém ver.
- **Uma continuação de execução interrompida** que termina com tudo commitado é aceita como qualquer outra (M95). O texto de um desvio passa a ser conferido cláusula por cláusula contra os casos observados (`oracle_patch clauses`).

O registro de cada uma dessas mudanças está em `docs/decisions/method.md`, nas entradas de 2026-12-10 a 2026-12-15.

## O que espera por você

Nada.

## O que vem agora

Numa nova sessão:
1. Limpar 14 linhas de `tools/README.md` que ainda guardam o histórico dos testes de cada ferramenta (E194; até lá, o hook barra qualquer commit desse arquivo).
2. Conferir a seção §8 do workflow contra o Claude Code 2.1.339.
3. Abrir o S0 do `ferrum-view`.
