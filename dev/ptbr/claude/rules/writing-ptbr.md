> Tradução para leitura de `.claude/rules/writing.md` (commit `28c3675`). O original em inglês é o que vale. Carrega automaticamente quando o Claude toca em `docs/**`, `*.md`, `.claude/**/*.md` ou `crates/**`.

# Escrevendo documentação, comentários de doc e instruções

Tudo no repositório está em inglês: código, comentários, documentos, mensagens de commit, arquivos para IA. Duas exceções, ambas em português do Brasil e ambas para o mantenedor:
- `dev/ptbr/` guarda traduções, mantidas só pelo agente `translator` ([`CLAUDE.md`](../../CLAUDE-ptbr.md)).
- `dev/maintainer/` guarda o que se escreve para o mantenedor: como conduzir o trabalho, rascunhos de decisões à espera de confirmação (`drafts/`), relatórios de etapa (`reports/`). Só o consultant e o orquestrador leem ou escrevem ali ([`docs/workflow/README.md`](../../docs/workflow/README-ptbr.md) §3, §6); um rascunho não obriga ninguém.

## Objetivos e afirmações
Os objetivos do Ferrum ([`docs/foundation/ferrum-foundation.md`](../../docs/foundation/ferrum-foundation-ptbr.md) §1 "Objetivos (Goals)": paridade comportamental 1:1 com o cm6, desempenho nativo, uma API estável) são declarados com clareza como objetivos. Nunca omita, suavize nem evite nomear um objetivo porque o código ainda não o alcança.
1. Um objetivo só é escrito como **alcançado** ao lado de sua evidência: o resultado de conformidade aprovado, para a paridade; um benchmark reproduzível, para o desempenho. Contagem de testes sozinha não é evidência de paridade.
2. Nada de justificativas inventadas: uma diferença em relação ao cm6 sem motivo concreto e verificável é uma pergunta em aberto, não uma razão.
3. Relate com fidelidade: testes que falham, com sua saída; trabalho pulado ou aproximado, dito como tal; trabalho parcial, relatado como parcial.
4. READMEs e comentários de doc descrevem o que existe, item por item; o trabalho planejado é marcado como planejado. Os arquivos `src/README.md` dos crates listam cada item com uma descrição de uma linha do que ele faz (documentação viva).

## Arquivos carregados por agentes e notas para sessões futuras
1. Regras, skills e definições de agentes guardam só o que a tarefa atual do agente pode usar. A política de licenciamento e as cautelas sobre trabalho futuro (superfícies, PKM, fontes não espelhadas) ficam em [`docs/foundation/ferrum-foundation.md`](../../docs/foundation/ferrum-foundation-ptbr.md) até que o escopo chegue a elas. Antes de acrescentar texto a um desses arquivos, pergunte o que o agente faria de diferente com ele agora; se nada, ele pertence ao documento humano.
2. Uma nota para uma sessão futura (`docs/progress/`, uma entrada de mapa) mantém o que o usuário decidiu ou pretende (obrigatório) separado das ideias, do usuário ou de um agente, marcadas como opções a avaliar. Um desenho que o usuário não aprovou nunca é escrito como o que se deve construir, nem uma opção como rejeitada. Fatos (onde o trabalho parou, o próximo passo, restrições verificadas) são declarados com clareza. Ela guarda só o estado atual: um item resolvido ou superado é removido, não marcado como revisado; o histórico do git o guarda.
3. Uma proibição só é escrita para o que o agente plausivelmente faria em sua tarefa sem ela ("nunca edite um teste para fazê-lo passar"). Nomear algo que ele jamais encontraria por conta própria (um branch antigo, uma fonte para a qual nada aponta) lhe mostra o caminho até lá: deixe de fora.

## Referências
Escritas para um agente posterior, sem o contexto desta sessão, partindo da raiz do repositório.
1. Caminhos relativos à raiz do repositório, nunca absolutos, nunca `./`. Nada do ambiente da sessão (`/tmp`, um scratchpad, um diretório home).
2. Referências a código dão linha e símbolo: [`mirrors/cm6/view/src/cursor.ts:102`](../../../../mirrors/cm6/view/src/cursor.ts) (`byGroup`); declare no cabeçalho do documento o commit do Ferrum a que suas linhas se referem.
3. Seções nomeiam seu arquivo fora dele (`ferrum-foundation.md` §6). Identificadores exatamente como no alvo, nunca parafraseados. Nunca "acima", "como discutido" nem a conversa.
