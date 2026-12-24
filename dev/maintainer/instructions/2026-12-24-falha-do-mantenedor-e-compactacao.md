# Mensagem do mantenedor, 2026-12-24: a compactação era para o orquestrador; uma falha dele é apontada, não contornada

Ao consultor, em conversa, depois do resumo de M110, M111, M112 e da terceira revisão de intervalo do S2 de `ferrum-view` (`docs/decisions/method.md`, entradas de 2026-12-21). Transcrita como escrita:

> A ideia da compactação era só pro orquestrador, pois fica o dia inteiro ligado sem eu olhar, então não queria ter que esperar o momento certo e ir lá e compactar manualmente, não me toquei que podia influenciar os workers.
>
> 1. Meu objetivo era o orquestrador com contexto que precisa para os próximos passos, fazendo uma compactação mais eficiente que a automática
> 2. Nem uma burrada minha deveria fazer ele contornar ou se adaptar ao ambiente, mas sim me apontar a falha. Ele deveria me avisar se tem uma limitação de ambiente, se tou fazendo merda ao invés de apenas se adaptar às minhas cagadas. (isso vai para intenção do mantenedor).
>
> Enfim, não é só sobre manter ou tirar a compactação dos workers, nem sobre manter ou deixar pedaços maiores, mas sim sobre o que for mais eficiente e menos custoso ao workflow, sendo que a precisão e eficácia é mais importante que o custo, embora não se descarte formar inteligentes de fazer tão bem custando menos

Em seguida, na mesma conversa:

> item 2 me refiro a você no "ele"
