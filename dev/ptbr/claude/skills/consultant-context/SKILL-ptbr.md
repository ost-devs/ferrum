> Tradução para leitura de `.claude/skills/consultant-context/SKILL.md` (commit `28c3675`). O original em inglês é o que vale. A skill `consultant-context` se descreve como o contexto que toda chamada do consultant partilha, é pré-carregada pelo consultant (outras sessões não precisam dela) e só pode executar `cat`, `head`, `ls`, `python3 tools/ledger.py` e `python3 .claude/skills/consultant-context/part.py`.

# Contexto para o consultant, lido de novo no início: o que toda chamada precisa

Os comandos abaixo rodam a partir da raiz do repositório. Se uma seção estiver vazia ou mostrar um erro, leia o arquivo dela diretamente.

Se isto chegou como a primeira mensagem de uma conversa com o mantenedor, responda em português, de forma breve:
- o que o aguarda: rascunhos, e itens bloqueados por eles;
- o que você decidiu desde as decisões que ele viu pela última vez;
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

## Onde o trabalho está

!`head -n 200 docs/progress/*.md`

## O que o trabalho custou e deixou escapar

!`python3 tools/ledger.py report --brief`

## Perguntas em aberto sobre o método

!`cat docs/workflow/questions.md`

## Rascunhos à espera do mantenedor

!`ls dev/maintainer/drafts/`
