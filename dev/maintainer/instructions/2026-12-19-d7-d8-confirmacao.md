# Mensagem do mantenedor, 2026-12-19: confirmação dos rascunhos de D7 e D8

Ao consultor, pela sessão de trabalho, sobre `dev/maintainer/drafts/d8-entrada.md` e `dev/maintainer/drafts/d7-estilo.md`:

> d8-entrada.md - Aprovado integralmente
>
> d7-estilo.md - Aprovado com duas ressalvas:
> Primeira: embora não adotada, a alternativa "Um motor de CSS no núcleo" não deve ser inteiramente descartada e desaparecer, pode ser uma implementação futura talvez quando tudo estiver pronto e se surgir a necessidade. Criarmos, ou encontrarmos uma solução que já exista. Apenas como possibilidade, vamos seguir conforme o rascunho, só não quero que essa opção seja totalmente descartada pra um futuro de longo prazo.
>
> Segunda: o consumidor previsto, app de markdown, terão os 3 modos do obsidian (visualização de leitura, live preview e source mode)
>
> Recorte de: https://obsidian.md/help/edit-and-read
> "Reading view — Reading view shows your note without Markdown syntax, offering a clean, readable format for focused review"
> "Editing view — Editing view lets you make changes to your note. While in Editing view, the Editing mode defines, how Markdown is displayed. You can choose one of two Editing modes: Live Preview or Source mode.
> Live Preview — Live Preview shows formatted text inline while hiding most Markdown syntax. When your cursor enters formatted content, the underlying syntax becomes visible for editing.
> Source mode — Source mode displays all Markdown syntax exactly as written. Use it if you prefer plain text or need precise formatting control."
>
> Não sei se o Live Preview que o Consultor se referia era o mesmo, se o cm6 já encaminha isso, ou se foi uma implementação própria do obsidian. Também não sei se abrir essas 3 possibilidades faz consumidores que não as usem pagarem algum custo de performance. Nem sei se algo assim já pode ser mapeado e deixado desde agora, ou se seria uma delta no futuro, ou ainda se o próprio consumidor ou uma crate de ferramenta é quem deveria fazer. E minha ideia é que até mesmo o source mode possa ocultar elementos, como um id único de nota, que talvez será usado no consumidor.

Integrado pelo consultor: `.claude/rules/decisions.md` D7 e D8; `docs/foundation/ferrum-foundation.md` §6 (D7, D8) e §7 (os três modos; folhas de estilo em CSS como possibilidade); registro em `docs/decisions/foundation.md`, "D7 and D8 confirmed".
