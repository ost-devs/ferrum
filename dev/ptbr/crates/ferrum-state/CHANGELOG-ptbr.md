> Tradução para leitura de `crates/ferrum-state/CHANGELOG.md` (commit `88facf6`). O original em inglês é o que vale.

# ferrum-state: changelog

Uma entrada por versão, a mais nova primeiro ([`docs/workflow/conformance.md`](../../docs/workflow/conformance-ptbr.md) §4).

## 0.2.0 · 2026-12-15

Em conformidade com `@codemirror/state` 6.7.6, com dez melhorias adotadas: veredito [`docs/parity/ferrum-state/conformance.md`](../../../../docs/parity/ferrum-state/conformance.md) no 99e3e90, aceito em 2026-12-15 ([`docs/decisions/ferrum-state.md`](../../docs/decisions/ferrum-state-ptbr.md), "The restated verdict accepted, with Q233 and the label `IMPROVED`"). Todo portão passa de novo no código do delta. Dos 220 itens amostrados, 159 se comportam como o cm6, 44 diferem só onde uma decisão registrada o permite, 10 só onde uma melhoria adotada o diz e 7 ambos.

- **Para quem edita:**
  - O cursor, a exclusão, as colunas e a busca de palavra nunca param dentro do que se lê como um único caractere: os grapheme clusters seguem o UAX #29 (`state.imp.001`).
  - A seleção por palavra trata um caractere astral listado em `wordChars` como caractere de palavra (`state.imp.002`).
  - A view é avisada de todo lugar onde a divisão das decorações mudou depois de uma edição, e de nenhum outro (`state.imp.013`).
- **Para o código que chama o crate:**
  - Um extender acrescenta seus efeitos e anotações uma vez por transação, mesmo quando um filtro retorna specs (`state.imp.003`).
  - Os efeitos próprios de uma spec sequencial são mapeados pelo seu próprio documento (`state.imp.015`).
  - Um cursor de texto parcial lê só o seu intervalo (`state.imp.016`).
  - `ChangeDesc::as_json` serializa uma descrição de mudança numa só passada (`state.imp.018`).
  - Três erros agora falham na chamada que os comete, com uma mensagem que os nomeia:
    - um tamanho de tab 0, onde é configurado (`state.imp.012`);
    - `invert` recebendo um documento de outro comprimento (`state.imp.019`);
    - `from_json` recebendo um campo sem `from_json` (`state.imp.021`).
  - Cada diferença é marcada com `/// cm6 deviation:` no código, com a linha adotada que ela segue. Os testes que mantinham ali o comportamento antigo do cm6 foram mudados ou removidos, um por um, pelo nome (`conformance.md` "Adopted improvements").
- **Não adotadas** (`raw/improvements.jsonl`):
  - Agendadas para a especificação do `ferrum-view`: `state.imp.004`, `.005`, `.006`, `.020`.
  - Candidatas, cada uma com o seu ponto de avaliação:
    - `ferrum-view`: `state.imp.009`, `.010`;
    - `ferrum-commands`: `.011`, `.025`;
    - depois do Unicode 17.0: `.024`.
  - Recusadas: `state.imp.007`, `.008`, `.014`, `.017`, `.022`, `.023`.
- **Não portado:** sem mudança, os três itens da 0.1.0.

## 0.1.0 · 2026-12-12

Em conformidade com `@codemirror/state` 6.7.6: veredito [`docs/parity/ferrum-state/conformance.md`](../../../../docs/parity/ferrum-state/conformance.md) no f918b73, aceito em 2026-12-09 ([`docs/decisions/ferrum-state.md`](../../docs/decisions/ferrum-state-ptbr.md), "Step 5 (i), second call: Q194, and the verdict accepted"). Nenhuma melhoria sobre o cm6 foi adotada ainda: o delta de melhorias do crate vem a seguir ([`docs/parity/ferrum-state/plan.md`](../../../../docs/parity/ferrum-state/plan.md)).

- **Para quem edita:** o documento, a seleção, as mudanças e como as posições são mapeadas por elas, as transações, o sistema de extensões, os range sets e os auxiliares para caracteres e colunas se comportam como no cm6 6.7.6, nas 5.120 fixtures gravadas e nos 25.830 casos novos do oráculo diferencial, sem nenhuma divergência.
- **Para o código que chama o crate:** a primeira versão. Ela difere da API do cm6 onde uma decisão registrada o diz: as posições são offsets em bytes UTF-8 (D1), uma pré-condição que lança exceção é um pânico declarado sob `# Panics` e os leitores de JSON retornam `Result` (D13), os valores são imutáveis e `Send + Sync` (D6), os nomes seguem [`.claude/rules/rust-naming-decisions.md`](../../claude/rules/rust-naming-decisions-ptbr.md) ([`README.md`](README-ptbr.md) "How it differs from cm6").
- **Não portado:** três itens sem contraparte em tempo de execução, `Facet.tag` (`state.cm6.043`), `FacetReader.tag` (`state.cm6.045`) e `fromCodePoint` (`state.cm6.214`) (`conformance.md` "Items not ported").
