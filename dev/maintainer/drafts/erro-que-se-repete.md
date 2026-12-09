# Rascunho: um erro não se repete (proposta para a sua intenção)

*Do consultor, 2026-12-09. Não bloqueia nada: a regra já vale no método (M63, `docs/decisions/method.md`). Só pergunta se você quer dizê-la com as suas palavras no arquivo que só você muda.*

## A pergunta, nos seus termos

Você disse em 2026-12-09 que repetir um problema é inadmissível, que um erro existe para gerar aprendizado, e que talvez isso falte na sua intenção. Hoje a intenção diz: "algo que se sabe errado é corrigido ou removido quando é achado, não carregado". Ela não diz duas coisas que o caso mostrou:
- corrigir **na causa**, não só onde o erro aparece;
- um erro que volta **reabre a correção anterior**, antes de se escrever outra.

## O que aconteceu

Na primeira chamada do passo 5 (i), eu achei uma ferramenta lendo um relatório incompleto da reexecução dos fixtures. Fiz a ferramenta recusar esse relatório, o que foi uma boa defesa. Mas escrevi, como fato, uma causa que eu não tinha rastreado ("um worker rodou um pedaço depois"). Ninguém procurou mais. A causa real era a própria ferramenta de entrega, que regravava o arquivo. No passo seguinte o mesmo relatório incompleto apareceu. A defesa segurou, nenhum veredito saiu errado, mas os gates falharam duas vezes.

O erro foi meu duas vezes: uma causa inventada e uma correção que só protegia o leitor.

## O que já decidi (vale agora)

- Todo defeito registrado diz onde foi produzido, rastreado até a linha, o commit ou a execução, ou diz "não rastreado". Nunca uma causa suposta.
- Toda correção diz se removeu a causa ou só protege onde o defeito aparece. Uma proteção sozinha exige uma pergunta aberta para remover a causa.
- Antes de registrar, a ferramenta mostra os defeitos anteriores do mesmo tipo, e quem registra diz se este repete algum.
- Isso é imposto pela ferramenta do registro (`tools/ledger.py`), não por texto, porque texto lido no início de uma sessão não a obriga depois.
- A causa deste caso foi removida. O veredito agora lê só uma reexecução completa, carimbada com o código e os dados de que veio, e a recusa quando o carimbo não é o atual.

## Minha resposta

Proponho acrescentar à sua intenção, na seção "O resultado", logo depois da frase sobre o que se sabe errado:

> A defect is fixed where it is produced, not only where it shows, and a defect that comes back reopens the fix that let it through: the work learns from each error once.

Em português: um defeito é corrigido onde é produzido, não só onde aparece, e um defeito que volta reabre a correção que o deixou passar; o trabalho aprende com cada erro uma vez.

## Alternativas

- **Não mudar a intenção.** O método já obriga isso. Perde-se o seguinte: a regra fica sendo minha, e eu posso mudá-la. Na sua intenção ela vincula também a mim.
- **Uma frase mais forte** ("nenhum erro se repete"). É uma promessa que nenhum processo cumpre: erros diferentes com o mesmo sintoma acontecem. O que se pode garantir é que a repetição seja vista e reabra a correção anterior.

## Confiança

Alta em que a frase corresponde ao que você disse. Desfazer é trivial: é uma frase.

## O que bloqueia

Nada.

## Texto que escrevo quando confirmado

Em `docs/foundation/maintainer-intent.md`, "The result", ao fim do último item:

"A defect is fixed where it is produced, not only where it shows, and a defect that comes back reopens the fix that let it through: the work learns from each error once (the maintainer, 2026-12-09)."
