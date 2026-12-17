# A vitrine, primeira versão (`ferrum-state` 0.2.0): prévia para o seu julgamento

**A página:** https://claude.ai/artifact/T5twczmSW2CueLjzQ5AvjW (artefato privado, só você vê; o compartilhamento é seu, pela página no claude.ai). A fonte é `docs/showcase/site/index.html` em c1e2279, construída por `docs/showcase/page/build.py`. As capturas estão nesta pasta: `ferrum-state-0.2.0-1280.png` (desktop) e `ferrum-state-0.2.0-390.png` (celular).

**O que a garante.**
- `python3 tools/showcase.py check docs/showcase/site/index.html --data docs/showcase`: 0 falhas, 4.512 números ligados aos dados da rodada `docs/showcase/data/ferrum-state/0.2.0/`. Nenhum número da página foi escrito à mão.
- Um revisor em contexto novo leu cada afirmação contra os dados e os runners (`docs/showcase/reviews/ferrum-state-0.2.0.md`). Os 14 achados da primeira leitura foram corrigidos. A correção precisou de três rodadas, e a terceira rodou sob o stop-loss M102 (`docs/decisions/method.md`, "2026-12-17 · What follows the showcase's step 10 stop-loss (M102)").

**O que ainda está de pé** e entra na rodada do passo 12, junto com o que você pedir:
1. **R15:** na nota grande em latim, "Trabalho ao lado da digitação" dá três razões com quatro algarismos (201,2×, 193,8×, 8,5×). As medianas do Ferrum variam 1,18× entre as duas rodadas, então a direção está certa, mas a precisão exagera.
2. **Q18, item 2:**
   - a frase do worker mantido atualizado diz que os dados "não mostram" se uma tecla coincidiu com um envio. Na verdade eles mostram que nenhuma coincidiu, e a frase subestima o resultado (`docs/decisions/method.md`, "2026-12-17 · Q18");
   - falta a fração do tempo da thread de digitação gasta copiando no documento extremo (cerca de 54%).
3. Notado pelo revisor e não contado como achado: o link para a decisão Q236 aponta para o arquivo do repositório, sem âncora. No artefato ele não abre.

**Limites que a página declara:** o corpus são notas reais em Markdown, na maioria de programadores e estudantes. Notas de prosa, com parágrafos longos numa linha só, entram antes da versão que mostrar o `ferrum-view`. A medida é do estado do editor (`ferrum-state` contra `@codemirror/state` 6.7.6), não de uma tecla na tela.

**O que espero de você:** o seu julgamento da página, se ela exagera, se falta algo, se está clara. Enquanto isso a vitrine fica parada e o `ferrum-view` segue para o S0.
