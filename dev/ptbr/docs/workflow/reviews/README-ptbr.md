> Tradução para leitura de `docs/workflow/reviews/README.md` (commit `0a2827b`). O original em inglês é o que vale.

# Revisões de coerência

Um arquivo por execução do `coherence-reviewer` ([`.claude/agents/coherence-reviewer.md`](../../../claude/agents/coherence-reviewer-ptbr.md)) no fim de um estágio ou de um delta, parte (b) da revisão do fim do estágio ([`docs/workflow/README.md`](../README-ptbr.md#7-o-trabalho-se-aprimora) §7 item 2): `<crate ou método>-<estágio>-<parte>.md`, cada achado com os dois lados e o commit a que suas linhas se referem. O consultor os classifica na parte (c) e registra quais rejeitou na entrada dessa revisão em [`docs/decisions/method.md`](../../decisions/method-ptbr.md).

São registros datados: citam o texto velho que encontraram, por isso [`tools/check_refs.py`](../../../../../tools/check_refs.py) não os confere, e não são corrigidos depois. Cada um é a medida do que uma leitura achou e as verificações não.
