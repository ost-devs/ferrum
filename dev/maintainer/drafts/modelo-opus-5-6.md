# Rascunho para o mantenedor: qual modelo serve o trabalho (M132)

**A pergunta, nos seus termos.** Em 2026-12-29 o seu arquivo de configuração passou a dizer `claude-opus-5-6` (o Opus 5.6, que o Claude Code 2.1.358 trouxe como Opus padrão). Mas a sessão do orquestrador que está rodando, iniciada em 2026-12-27, e todos os agentes que ela chama continuam sendo atendidos pelo Opus 5.5. A sua instrução de 2026-11-15 diz: orquestrador e consultor "no padrão Opus, high". Hoje há duas leituras dela, e só você sabe qual é a sua.

**O que eu verifiquei (2026-12-30).**
- Uma sessão nova, aberta com a sua configuração (`claude -p`, sem nada mais), foi atendida pelo `claude-opus-5-6`. Com `--model opus`, a mesma coisa. Então o 5.6 está disponível na sua conta.
- A sessão atual foi atendida pelo `claude-opus-5-5` em todas as 478 respostas, antes e depois da atualização. Os agentes que ela chamou também. A minha explicação é que uma sessão guarda o modelo que tinha quando começou. Isso é dedução: não verifiquei.
- Segundo o changelog do 2.1.358, no 5.6 o esforço começa em `medium`, e o nível ou a janela de compactação salvos para o 5.5 não passam para o 5.6. Os agentes não são afetados, porque as definições deles fixam `effort: high` e a janela. A sessão do orquestrador é afetada: ela é sua.

**O que isso custa se nada for feito.** Quando você abrir uma sessão nova, o orquestrador vai rodar no 5.6 em `medium`. A sua instrução pede `high`. Em 2026-12-17 isso já aconteceu uma vez por acidente (uma sessão em `medium` sem você perceber).

**A minha resposta.**
1. Eu leio a sua configuração como o que você quer: o trabalho passa para o Opus 5.6, sempre em `high`.
2. Para isso acontecer de fato, abra a próxima sessão do orquestrador num ponto entre dois passos. O passo certo é depois que a execução de correção em andamento (`input`) terminar. Nessa sessão, rode `/effort high` uma vez.
3. Do meu lado, o registro do trabalho agora lê do transcript de cada execução o modelo que a atendeu e o esforço que ela usou, e recusa um registro que diga outra coisa (`tools/ledger.py`). Antes, o orquestrador copiava o apelido da definição do agente. Assim, as execuções no 5.5 e no 5.6 ficam separadas nas contas. Eu reajusto as estimativas de custo na primeira revisão que já tiver execuções no 5.6.

**As alternativas, e o que cada uma perde.**
- *Ficar no 5.5 até o fim da etapa de especificação da `ferrum-view`.* As medidas da etapa não misturam dois modelos. Em troca, você fica num modelo que a sua configuração já deixou para trás. Para isso, mude a configuração de volta para `claude-opus-5-5`.
- *Trocar já, no meio de uma execução.* Não há ganho em interromper uma execução que está correndo.

**Confiança.** Alta nos fatos: o modelo servido foi medido nos dois casos. A escolha do modelo é sua: eu só leio a sua configuração.

**O que fica esperando.** Nada do trabalho fica parado. Só o texto de `docs/workflow/README.md` §5 espera a sua confirmação.

**Texto em inglês que escrevo quando você confirmar** (substitui a frase de `docs/workflow/README.md` §5 que começa em "The model and effort of the orchestrator"):

> The model and effort of the orchestrator (the session) and of the consultant are the maintainer's (`dev/maintainer/instructions/2026-11-15-modelo-e-esforco.md`): ideally both on Fable 5.2 at `medium`; when their plan does not allow it, the consultant alone on Fable 5.2 at `medium`; otherwise both on the default Opus model at `high`: Opus 5.5 from 2026-11-15, Opus 5.6 from 2026-12-30 (confirmed by the maintainer). On Opus 5.6 a session's effort starts at `medium` (Claude Code 2.1.358), so the session's is set to `high` at its start. The consultant's definition holds the current choice; the maintainer sets the session's.
