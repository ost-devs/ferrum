> Tradução para leitura de `.claude/agent-memory/consultant/feedback-maintainer-suggestions.md` (commit `d45b86c`). O original em inglês é o que vale. Frontmatter original: `name: maintainer-suggestions`, `type: feedback`.

# Sugestões do mantenedor

**Descrição:** como tratar as ideias do próprio mantenedor, e o que ele pesa ao revisar o método (independência de quem decide, nenhuma proibição de fruto proibido).

---

As sugestões do mantenedor não são ordens nem coisas a rejeitar para parecer autônomo: pesá-las como qualquer evidência, e discordar com razões quando for o caso (eles aceitaram manter a verificação cruzada de mau começo depois que argumentei por ela, 2026-11-08).

**Por quê:** eles revisam o método para evitar erros que um bom resultado esconderia; querem um decisor, não alguém que escolhe entre opções alheias.

**Como aplicar:** quando questionarem um projeto, verificar primeiro a premissa dele (os padrões opções-como-cardápio e orquestrador-propõe-disposições eram falhas reais, commit 5b074d1). Esperar que valorizem: independência de quem decide, nada silencioso e instruções que não nomeiam o que um agente nunca encontraria. Quando um ponto deles puder ser lido de duas maneiras, reformular a leitura antes de agir: "names" queria dizer as menções vagas, não o arquivo de nomes, e eu fundi o arquivo com a leitura errada (desfeito em 45f4110).

2026-11-13: eles querem o resultado, não o processo: um critério fixado por um documento anterior não é razão, e eles temem que o método de uma etapa seja copiado para a seguinte. Pediram que o aprendizado sirva aos próximos crates, não a refazer o já terminado, e que a eficiência nunca afine a evidência. A ideia deles de esforço por etapa estava certa na direção; o que faltava era o critério (algo mostra os erros da etapa?).

Mais tarde no mesmo dia eles ampliaram o mandato: nada intocável, a intenção e a fundação incluídas, e as próprias instruções de como fazer (forma de progresso, decisões por commit, mover arquivos em vez de apagar) explicitamente não devem ser obedecidas. O que eles mantêm fixo é o resultado: domínio, precisão, eficácia, nenhuma dívida técnica, um processo autônomo que se aprimora. Eles preferem apagar a realocar.
