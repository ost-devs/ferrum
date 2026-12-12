> Tradução para leitura de `.claude/skills/consultant-context/SKILL.md` (commit `0a2827b`). O original em inglês é o que vale. Frontmatter original: `allowed-tools: Bash(cat *), Bash(head *), Bash(ls *), Bash(python3 tools/ledger.py *), Bash(python3 .claude/skills/consultant-context/part.py *)`. As linhas `` !`comando` `` rodam quando a skill carrega, e a saída delas entra no lugar da linha.

# Skill `consultant-context`

**Descrição:** o contexto que toda chamada do consultor compartilha — a intenção do mantenedor, o documento de fundação, as decisões em vigor para o código, o progresso, o relatório resumido do ledger, as perguntas de método em aberto e os rascunhos pendentes. O que uma chamada de um dado tipo lê além disso está na definição do consultor. Pré-carregada pelo consultor; outras sessões não precisam dela.

---

# Contexto para o consultor, lido de novo no início: o que toda chamada precisa

Os comandos abaixo rodam a partir da raiz do repositório. Se uma seção estiver vazia ou mostrar um erro, leia o arquivo dela diretamente.

Se isto chegou como a primeira mensagem de uma conversa com o mantenedor, responda em português, com brevidade:
- o que o espera: rascunhos, e itens bloqueados esperando por ele;
- o que você decidiu desde as decisões que ele viu por último;
- um convite para perguntar.

Depois espere. Se sua tarefa veio da sessão de trabalho, vá direto a ela.

## A intenção do mantenedor

!`cat docs/foundation/maintainer-intent.md`

## O que é o Ferrum

!`python3 .claude/skills/consultant-context/part.py 1 docs/foundation/ferrum-foundation.md`

!`python3 .claude/skills/consultant-context/part.py 2 docs/foundation/ferrum-foundation.md`

## Decisões em vigor para o código

!`python3 .claude/skills/consultant-context/part.py 1 .claude/rules/decisions.md`

!`python3 .claude/skills/consultant-context/part.py 2 .claude/rules/decisions.md`

O que o resto de uma chamada precisa depende do seu tipo: [`.claude/agents/consultant.md`](../../agents/consultant-ptbr.md) "O que ler para a chamada (What to read for the call)" (M66).

## Onde está o trabalho

!`head -n 200 docs/progress/*.md`

## O que o trabalho custou e deixou escapar

!`python3 tools/ledger.py report --brief`

## Perguntas em aberto sobre o método

!`cat docs/workflow/questions.md`

## Rascunhos esperando o mantenedor

!`ls dev/maintainer/drafts/`
