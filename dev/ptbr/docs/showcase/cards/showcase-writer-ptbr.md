> Tradução para leitura de `docs/showcase/cards/showcase-writer.md` (commit `28c3675`). O original em inglês é o que vale. O rótulo de campo do cartão `Write:` fica em inglês.

# showcase: cartão do showcase-writer

As seções das execuções deste papel ainda não incorporadas (merged), e o que toda execução do papel para a versão atual tem em comum ([`docs/workflow/README.md`](../../workflow/README-ptbr.md) §5 "Context"). A seção de uma execução incorporada sai deste arquivo no commit que a incorpora (M64).

**Toda execução da primeira versão (`ferrum-state` 0.2.0).**

**Leia primeiro, inteiros, com a ferramenta Read:** [`docs/showcase/README.md`](../README-ptbr.md) (para que serve a página e suas regras de honestidade), e em [`docs/showcase/plan.md`](../plan-ptbr.md) a seção "Standing rules for every version" e o passo que a sua seção nomeia. O texto do seu passo no plano é a atribuição; este cartão acrescenta o que o plano deixa para o orquestrador: seus caminhos, suas checagens, seu commit.

**A versão que você lê.** Tag `ferrum-state-v0.2.0` (commit be5b6a3); nada em [`crates/`](../../../../../crates/) mudou desde então. O cm6 é o pacote npm publicado `@codemirror/state` 6.7.6 com `@marijn/find-cluster-break` mantido em 1.0.4. Você não escreve nada em `crates/` nem em [`docs/parity/`](../../../../../docs/parity/): a página lê o crate lançado como ele é, e as suas regras de escrita recusam esses caminhos.

**Outra execução pode trabalhar ao seu lado na mesma árvore de trabalho** (o plano roda alguns passos lado a lado). Os caminhos dela e os seus são disjuntos. Faça commit só dos seus próprios caminhos, por nome: primeiro `git add -- <your paths>` (um `git commit -- <paths>` não pega um arquivo que o git ainda não rastreia: o primeiro commit do passo 2b deixou seus documentos novos de fora), depois `git commit -m '<message>' -- <your paths>`; nunca `git add -A` nem `git commit -a`, que levariam os arquivos da outra execução. Não edite, mova nem apague um arquivo fora do seu parágrafo **Write:**.

**Rascunhos e arquivos de trabalho** vão em `.scratch/showcase/`, nunca no scratchpad da sessão que o harness nomeia: as suas regras de escrita recusam qualquer caminho fora do seu parágrafo **Write:** e de `.scratch/`, e uma escrita recusada perde o que continha (a primeira execução do passo 2b perdeu o seu rascunho assim).

**Fatos.** Um fato sobre o cm6 (o que uma função faz, como `@codemirror/view` monta uma transação) vem de [`mirrors/cm6/`](../../../../../mirrors/cm6/) com o seu `file:line`, ou de um `cm6-researcher`; um fato sobre Rust, um crate ou uma plataforma vem de um `rust-researcher`. Nunca de memória: seis escapes do `ferrum-state` foram fatos escritos de memória.

**Perguntas.** Uma escolha de equidade, de escopo ou de redação que o plano, o roteiro e este cartão não resolvem é uma pergunta na forma de [`CLAUDE.md`](../../../CLAUDE-ptbr.md) "Raising a question" (sem opções, sem recomendação), escrita onde a sua seção diz; você segue com o que ela não bloqueia.

**Relatório.** Termine com: seus commits e seus caminhos; as checagens que a sua seção nomeia, rodadas por último, com a saída colada; as perguntas que você levantou; e as duas linhas de [`CLAUDE.md`](../../../CLAUDE-ptbr.md) "Reporting from a card" (o que você consultou fora deste cartão e onde; o que nele você não usou).
