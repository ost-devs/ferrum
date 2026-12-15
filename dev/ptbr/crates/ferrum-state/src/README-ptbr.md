> Tradução para leitura de `crates/ferrum-state/src/README.md` (commit `88facf6`). O original em inglês é o que vale.

# ferrum-state src

Os itens públicos de `ferrum-state`, módulo por módulo, cada um com o que faz (a primeira frase do seu comentário de documentação) e sua contraparte no cm6 (a linha de mapeamento do item; `ferrum-only` onde o cm6 não tem nenhuma). Gerado por [`tools/src_readme.py`](../../../../../tools/src_readme.py) a partir do JSON do rustdoc, no commit que adiciona este arquivo; a conformidade de cada item: [`docs/parity/ferrum-state/conformance.md`](../../../../../docs/parity/ferrum-state/conformance.md). Todo tipo também é reexportado na raiz do crate.


## `change` (`change.rs`)

Mudanças no documento: o `change.ts` do cm6 ([`mirrors/cm6/state/src/change.ts`](../../../../../mirrors/cm6/state/src/change.ts)).

| Item | Tipo | cm6 | O que faz |
|---|---|---|---|
| `MapMode` | enum | `MapMode` | Como uma posição é mapeada por uma deleção. |
| `ChangeDesc` | struct | `ChangeDesc` | Uma descrição de mudanças sem o texto inserido: não pode ser aplicada, mas é mais barata de guardar e transformar. |
| `ChangeDesc::length` | method | `ChangeDesc.length` | O tamanho do documento antes das mudanças. |
| `ChangeDesc::new_length` | method | `ChangeDesc.newLength` | O tamanho do documento depois das mudanças. |
| `ChangeDesc::is_empty` | method | `ChangeDesc.empty` | Se não há mudanças, seja qual for o tamanho (N4). |
| `ChangeDesc::iter_gaps` | method | `ChangeDesc.iterGaps` | Chama `f(pos_a, pos_b, length)` para cada intervalo não mudado, com seu início no documento antigo e no novo. |
| `ChangeDesc::iter_changed_ranges` | method | `ChangeDesc.iterChangedRanges` | Chama `f(from_a, to_a, from_b, to_b)` para cada intervalo mudado, no documento antigo e no novo. |
| `ChangeDesc::inverted_desc` | method | `ChangeDesc.invertedDesc` | A descrição das mudanças invertidas. |
| `ChangeDesc::compose_desc` | method | `ChangeDesc.composeDesc` | O efeito combinado destas mudanças seguidas de `other`, que começa no documento que estas produzem. |
| `ChangeDesc::map_desc` | method | `ChangeDesc.mapDesc` | Estas mudanças mapeadas sobre `other`, que começa no mesmo documento, para que se apliquem depois dele. |
| `ChangeDesc::map_pos` | method | `ChangeDesc.mapPos` | Mapeia uma posição pelas mudanças, em [`MapMode::Simple`]: o resultado é sempre uma posição. |
| `ChangeDesc::try_map_pos` | method | ferrum-only | Mapeia uma posição pelas mudanças como [`map_pos`](ChangeDesc::map_pos) faz, com `mode` decidindo se uma deleção não dá posição nenhuma (`None`, o `null` do cm6). |
| `ChangeDesc::touches_range` | method | `ChangeDesc.touchesRange` | Se as mudanças tocam o intervalo `from..to`, e se uma o cobre. |
| `ChangeDesc::to_json` | method | `ChangeDesc.toJSON` | As seções como um array JSON de números. |
| `ChangeDesc::as_json` | method | ferrum-only | Uma visão emprestada da descrição que serializa como o valor de [`to_json`](ChangeDesc::to_json) faz, com seus números escritos direto das seções, sem construir nenhum `serde_json::Value`. |
| `ChangeDesc::from_json` | method | `ChangeDesc.fromJSON` | Lê uma descrição da sua forma JSON. |
| `TouchesRange` | enum | ferrum-only | Se mudanças tocam um intervalo: o resultado `false`, `true` ou `"cover"` do cm6 de [`ChangeDesc::touches_range`]. |
| `ChangeSpec` | enum | `ChangeSpec` | Como uma mudança no documento é dada: uma mudança, um change set, ou uma lista de specs (`state.cm6.135.d1`). |
| `ChangeSet` | struct | `ChangeSet` | Um grupo de mudanças num documento de um dado tamanho, com o texto que elas inserem. |
| `ChangeSet::apply` | method | `ChangeSet.apply` | Aplica as mudanças a um documento do [`length`](ChangeDesc::length) do set. |
| `ChangeSet::map_desc` | method | `ChangeSet.mapDesc` | A descrição do set mapeada sobre `other`, como [`ChangeDesc::map_desc`] faz, mas sempre computada, inclusive com `other` vazio (`state.cm6.140.d1`). |
| `ChangeSet::invert` | method | `ChangeSet.invert` | O set que desfaz estas mudanças, dado o documento como era antes delas, cujo tamanho é o [`length`](ChangeDesc::length) do set. |
| `ChangeSet::compose` | method | `ChangeSet.compose` | Estas mudanças seguidas de `other`, que começa no documento que estas produzem. |
| `ChangeSet::map` | method | `ChangeSet.map` | Estas mudanças mapeadas sobre `other`, que começa no mesmo documento. |
| `ChangeSet::iter_changes` | method | `ChangeSet.iterChanges` | Chama `f(from_a, to_a, from_b, to_b, inserted)` para cada intervalo mudado: seu intervalo no documento antigo, o intervalo que o substitui no novo, e o texto inserido. |
| `ChangeSet::desc` | method | `ChangeSet.desc` | A descrição destas mudanças, sem o texto inserido. |
| `ChangeSet::to_json` | method | `ChangeSet.toJSON` | O set como JSON: uma seção não mudada como seu tamanho, uma deleção como `[length]`, uma substituição como `[length, ...inserted lines]`. |
| `ChangeSet::as_json` | method | ferrum-only | Uma visão emprestada do set que serializa como o valor de [`to_json`](ChangeSet::to_json) faz, com seus números e linhas inseridas escritos direto das seções e dos textos, sem construir nenhum `serde_json::Value`. |
| `ChangeSet::of` | method | `ChangeSet.of` | O change set para `changes` num documento de tamanho `length`. |
| `ChangeSet::empty` | method | `ChangeSet.empty` | O set que não muda nada num documento de tamanho `length`. |
| `ChangeSet::from_json` | method | `ChangeSet.fromJSON` | Lê um change set da sua forma JSON. |

## `char` (`char.rs`)

Grapheme clusters e code points: o `char.ts` do cm6 ([`mirrors/cm6/state/src/char.ts`](../../../../../mirrors/cm6/state/src/char.ts)), com a regra de clusters de `@marijn/find-cluster-break` 1.0.4 substituída pelos extended grapheme clusters da UAX #29 (`unicode-segmentation`), ajustados como diz a melhoria `state.imp.001` (D2, D16).

| Item | Tipo | cm6 | O que faz |
|---|---|---|---|
| `find_cluster_break` | function | `findClusterBreak` | A próxima quebra de grapheme cluster depois de `pos` (para a frente) ou antes dela (para trás), ou o próprio `pos` quando a string não tem mais quebra nessa direção. |
| `code_point_at` | function | `codePointAt` | O caractere que começa no byte `pos` de `s`; `None` no fim ou além dele, onde o cm6 dá `NaN` ([`design.md`](../../../../../docs/parity/ferrum-state/design.md) §2). |
| `code_point_size` | function | `codePointSize` | O número de posições que um caractere ocupa numa string: seu tamanho em UTF-8 (D1, [`design.md`](../../../../../docs/parity/ferrum-state/design.md) §2). |

## `charcategory` (`charcategory.rs`)

Categorias de caracteres: o `charcategory.ts` do cm6 ([`mirrors/cm6/state/src/charcategory.ts`](../../../../../mirrors/cm6/state/src/charcategory.ts)).

| Item | Tipo | cm6 | O que faz |
|---|---|---|---|
| `CharCategory` | enum | `CharCategory` | As categorias que um [categorizador de caracteres](crate::state::EditorState::char_categorizer) dá a uma string, usadas em coisas como selecionar por palavra (`state.cm6.166.d1`). |

## `column` (`column.rs`)

Colunas: o `column.ts` do cm6 ([`mirrors/cm6/state/src/column.ts`](../../../../../mirrors/cm6/state/src/column.ts)).

| Item | Tipo | cm6 | O que faz |
|---|---|---|---|
| `count_column` | function | `countColumn` | A coluna no offset em bytes `to` de `string`, contando grapheme clusters e expandindo tabs para `tab_size`. |
| `find_column` | function | `findColumn` | O offset em bytes em `string` da coluna `col`, contando como [`count_column`] faz. |
| `try_find_column` | function | ferrum-only | O offset em bytes em `string` da coluna `col`, como [`find_column`] o dá; `None` quando a string é curta demais para chegar à coluna (o `-1` do cm6 com `strict` true). |

## `config` (`config.rs`)

Mesclagem de campos de configuração: o `config.ts` do cm6 ([`mirrors/cm6/state/src/config.ts`](../../../../../mirrors/cm6/state/src/config.ts)), um campo por chamada (`state.cm6.134.d1`).

| Item | Tipo | cm6 | O que faz |
|---|---|---|---|
| `combine_config` | function | `combineConfig` | Mescla os valores que um campo assume em várias configurações. |

## `error` (`error.rs`)

Os erros do crate: uma variante por throw explícito de `@codemirror/state` 6.7.6 que o Ferrum pode alcançar ([`design.md`](../../../../../docs/parity/ferrum-state/design.md) §5).

| Item | Tipo | cm6 | O que faz |
|---|---|---|---|
| `Error` | enum | ferrum-only | Uma falha numa pré-condição que o cm6 confere. |

## `extension` (`extension.rs`)

As facets embutidas e seus tipos de entrada, e `StateCommand`: o `extension.ts` do cm6 ([`mirrors/cm6/state/src/extension.ts`](../../../../../mirrors/cm6/state/src/extension.ts)).

| Item | Tipo | cm6 | O que faz |
|---|---|---|---|
| `StateCommand` | type_alias | `StateCommand` | Um comando que só precisa de um estado: lê `state`, pode chamar `dispatch` com uma transação, e retorna se se aplicou (D5). |
| `StateCommandTarget` | struct | ferrum-only | O que um [`StateCommand`] recebe: o `{state, dispatch}` do cm6 (D5). |
| `ChangeFilterOutput` | enum | ferrum-only | O que um change filter retorna: aceitar toda mudança, rejeitar toda mudança, ou manter só as mudanças fora dos intervalos `(from, to)` dados do documento de partida (`state.cm6.032.d1`). |
| `TransactionFilterOutput` | enum | ferrum-only | O que um transaction filter retorna: o `TransactionSpec \| readonly TransactionSpec[]` do cm6. |
| `TransactionExtenderOutput` | struct | ferrum-only | O que um transaction extender acrescenta: só efeitos e anotações, o `Pick<TransactionSpec, "effects" \| "annotations">` declarado do cm6 (`state.cm6.034.d2`). |
| `LanguageData` | type_alias | ferrum-only | Um objeto de language data: valores de qualquer tipo sob nomes de campo (`"wordChars"`, `"commentTokens"`), lidos com [`EditorState::language_data_at`] (`state.cm6.029.d1`). |
| `LanguageDataProvider` | type_alias | ferrum-only | O tipo de entrada de [`EditorState::LANGUAGE_DATA`]: um provedor de language data numa posição e num lado, comparado por endereço. |
| `ChangeFilter` | type_alias | ferrum-only | O tipo de entrada de [`EditorState::CHANGE_FILTER`], comparado por endereço. |
| `TransactionFilter` | type_alias | ferrum-only | O tipo de entrada de [`EditorState::TRANSACTION_FILTER`], comparado por endereço. |
| `TransactionExtender` | type_alias | ferrum-only | O tipo de entrada de [`EditorState::TRANSACTION_EXTENDER`], comparado por endereço. |

## `facet` (`facet.rs`)

Facets, fields, extensões e compartments: o `facet.ts` do cm6 ([`mirrors/cm6/state/src/facet.ts`](../../../../../mirrors/cm6/state/src/facet.ts)).

| Item | Tipo | cm6 | O que faz |
|---|---|---|---|
| `CombineFn` | trait | ferrum-only | A função do `combine` de uma facet, que `FacetConfig.combine` guarda: qualquer `Fn(&[I]) -> O` que seja `Send + Sync` e `'static`, implementada para toda closure assim. |
| `ByAddress` | struct | ferrum-only | Um valor compartilhado comparado por endereço: a forma de um valor que o cm6 compara com `===` e que Rust não consegue comparar pelo conteúdo, uma função dada como entrada de uma facet ([`design.md`](../../../../../docs/parity/ferrum-state/design.md) §3, "Types cm6 does not name"). |
| `ByAddress::new` | method | ferrum-only | O valor que guarda `value`. |
| `Facet` | struct | `Facet` | Uma facet: um valor rotulado de um estado, combinado a partir das entradas que qualquer número de extensões fornece. |
| `Facet::reader` | method | `Facet.reader` | O reader da facet. |
| `Facet::define` | method | `Facet^define` | Define uma nova facet. |
| `Facet::of` | method | `Facet.of` | Uma extensão que fornece `value` como entrada da facet. |
| `Facet::compute` | method | `Facet.compute` | Uma extensão que computa uma entrada da facet a partir de um estado, de novo quando um de `deps` mudou. |
| `Facet::compute_n` | method | `Facet.computeN` | Uma extensão que computa zero ou mais entradas da facet a partir de um estado, de novo quando um de `deps` mudou. |
| `Facet::from` | method | `Facet.from` | Uma extensão que fornece `get` do valor de um field como entrada. |
| `FacetReader` | struct | `FacetReader` | Um handle que lê a saída de uma facet a partir de um estado ([`EditorState::facet`]) ou a nomeia como dependência ([`Slot`]), mas não pode fornecer entradas a ela. |
| `FacetConfig` | struct | ferrum-only | A configuração de [`Facet::define`]. |
| `FacetConfig::new` | method | ferrum-only | Uma configuração com o `combine` dado e todo outro membro no padrão do cm6: a forma de uma facet cuja saída não é a lista das suas entradas ([`design.md`](../../../../../docs/parity/ferrum-state/design.md) §3). |
| `FacetEnables` | enum | ferrum-only | O `enables` de um [`FacetConfig`]: o `Extension \| ((self: Facet) => Extension)` do cm6. |
| `Slot` | enum | ferrum-only | Uma dependência de uma entrada computada de facet: o `Slot` do cm6 (`facet.ts:136`), uma facet, um field, o documento ou a seleção. |
| `StateField` | struct | `StateField` | Um field de um estado: um valor guardado em todo estado que tem o field, criado com o estado e atualizado por toda transação. |
| `StateField::define` | method | `StateField^define` | Define um field. |
| `StateField::init` | method | `StateField.init` | Uma extensão que habilita o field e cria seu valor com `create` em vez do da spec. |
| `StateField::extension` | method | `StateField.extension` | A extensão que habilita o field: o próprio field ([`design.md`](../../../../../docs/parity/ferrum-state/design.md) §3). |
| `StateFieldSpec` | struct | ferrum-only | A especificação de um field. |
| `StateFieldSpec::new` | method | ferrum-only | Uma spec com o `create` e o `update` dados e todo outro membro no padrão do cm6. |
| `Extension` | struct | `Extension` | Configuração e comportamento dados a um estado: entradas de facets, fields, wrappers de precedência, compartments, e listas deles aninhadas a qualquer profundidade. |
| `Prec` | enum | `Prec` | Precedências de extensões. |
| `Prec::highest` | method | `Prec.highest` | A precedência mais alta. |
| `Prec::high` | method | `Prec.high` | Uma precedência acima da padrão. |
| `Prec::default` | method | `Prec.default` | A precedência padrão. |
| `Prec::low` | method | `Prec.low` | Uma precedência abaixo da padrão. |
| `Prec::lowest` | method | `Prec.lowest` | A precedência mais baixa. |
| `Compartment` | struct | `Compartment` | Uma parte de uma configuração que uma transação pode substituir. |
| `Compartment::new` | method | ferrum-only | Um novo compartment, distinto de todos os outros. |
| `Compartment::of` | method | `Compartment.of` | Uma extensão que põe `ext` neste compartment. |
| `Compartment::reconfigure` | method | `Compartment.reconfigure` | Um efeito que substitui o conteúdo deste compartment por `content`. |
| `Compartment::get` | method | `Compartment.get` | O conteúdo do compartment em `state`; `None` quando o compartment não está no estado. |

## `rangeset` (`rangeset.rs`)

Range sets: o `rangeset.ts` do cm6 ([`mirrors/cm6/state/src/rangeset.ts`](../../../../../mirrors/cm6/state/src/rangeset.ts)).

| Item | Tipo | cm6 | O que faz |
|---|---|---|---|
| `RangeValue` | trait | `RangeValue` | O valor que um range de um [`RangeSet`] guarda. |
| `RangeValue::start_side` | trait method (provided) | `RangeValue.startSide` | O viés no início do range, que o ordena entre os ranges que começam na mesma posição. |
| `RangeValue::end_side` | trait method (provided) | `RangeValue.endSide` | O viés no fim do range. |
| `RangeValue::map_mode` | trait method (provided) | `RangeValue.mapMode` | Como um range vazio é mapeado, o que decide se uma mudança o apaga. |
| `RangeValue::point` | trait method (provided) | `RangeValue.point` | Se o valor marca um point range: atômico quando não vazio, sombreando os ranges que contém. |
| `RangeValue::range` | trait method (provided) | `RangeValue.range` | Um range de `from` a `to` que guarda este valor. |
| `Range` | struct | `Range` | Um valor associado a um intervalo de posições. |
| `Range::from` | method | `Range.from` | O início do range. |
| `Range::to` | method | `Range.to` | O fim do range. |
| `Range::value` | method | `Range.value` | O valor do range. |
| `RangeComparator` | trait | `RangeComparator` | Os métodos que [`RangeSet::compare`] chama para relatar diferenças. |
| `RangeComparator::compare_range` | trait method | `RangeComparator.compareRange` | Um range, em posições do documento novo, cujos conjuntos de valores diferem entre os sets antigos (A) e os novos (B). |
| `RangeComparator::compare_point` | trait method | `RangeComparator.comparePoint` | Um point range que mudou, foi inserido ou foi apagado. |
| `RangeComparator::bound_change` | trait method (provided) | `RangeComparator.boundChange` | Uma fronteira mudada entre ranges. |
| `SpanIterator` | trait | `SpanIterator` | Os métodos que [`RangeSet::spans`] chama; juntas, suas chamadas cobrem todo o intervalo iterado. |
| `SpanIterator::span` | trait method | `SpanIterator.span` | Um trecho coberto por nenhum point: `active` guarda os valores que o cobrem (talvez nenhum), `open_start` quantos deles continuam de antes do trecho. |
| `SpanIterator::point` | trait method | `SpanIterator.point` | Um point range, com os valores ativos de precedência mais alta que o cobrem. |
| `RangeCursor` | struct | `RangeCursor` | Um cursor sobre os ranges de um ou mais sets, em ordem. |
| `RangeCursor::next` | method | `RangeCursor.next` | Avança para o próximo range. |
| `RangeCursor::goto` | method | `RangeCursor.goto` | Vai para o primeiro range que termina em `pos` ou depois. |
| `RangeCursor::value` | method | `RangeCursor.value` | O valor do range atual; `None` no fim. |
| `RangeCursor::from` | method | `RangeCursor.from` | O início do range atual. |
| `RangeCursor::to` | method | `RangeCursor.to` | O fim do range atual. |
| `RangeCursor::rank` | method | `RangeCursor.rank` | O índice, nos sets iterados, do set de onde vem o range atual. |
| `RangeSetUpdate` | struct | ferrum-only | O que [`RangeSet::update`] acrescenta e remove. |
| `RangeSet` | struct | `RangeSet` | Uma coleção imutável de ranges, eficiente de mapear por mudanças e de atualizar. |
| `RangeSet::size` | method | `RangeSet.size` | O número de ranges no set. |
| `RangeSet::update` | method | `RangeSet.update` | O set com ranges acrescentados e filtrados. |
| `RangeSet::map` | method | `RangeSet.map` | O set mapeado por mudanças. |
| `RangeSet::between` | method | `RangeSet.between` | Chama `f(from, to, value)` para cada range que toca `from..to`, até ela retornar false. |
| `RangeSet::iter` | method | `RangeSet.iter` | Um cursor sobre os ranges do set, começando no primeiro range que termina em `from` ou depois. |
| `RangeSet::iter_sets` | method | `RangeSet^iter` | Um cursor sobre os ranges de vários sets juntos, começando no primeiro range que termina em `from` ou depois. |
| `RangeSet::compare` | method | `RangeSet^compare` | Percorre dois grupos de sets e relata suas diferenças a `comparator`; `text_diff` diz como o documento mudou entre eles. |
| `RangeSet::eq` | method | `RangeSet^eq` | Se dois grupos de sets guardam os mesmos point ranges entre `from` e `to` (`state.cm6.189.d1`). |
| `RangeSet::spans` | method | `RangeSet^spans` | Percorre os sets juntos de `from` a `to`, relatando a `iterator` os valores que cobrem cada trecho. |
| `RangeSet::of` | method | `RangeSet^of` | Um set dos ranges dados, que precisam estar ordenados por `from` e `start_side`, a menos que `sort` seja true. |
| `RangeSet::join` | method | `RangeSet^join` | Um set que guarda as camadas de todos os sets dados. |
| `RangeSet::empty` | method | `RangeSet^empty` | O set vazio. |
| `RangeSetBuilder` | struct | `RangeSetBuilder` | Constrói um [`RangeSet`] a partir de ranges acrescentados em ordem. |
| `RangeSetBuilder::new` | method | `RangeSetBuilder.constructor` | Um builder vazio. |
| `RangeSetBuilder::add` | method | `RangeSetBuilder.add` | Acrescenta um range. |
| `RangeSetBuilder::finish` | method | `RangeSetBuilder.finish` | O set dos ranges acrescentados. |

## `selection` (`selection.rs`)

Seleções: o `selection.ts` do cm6 ([`mirrors/cm6/state/src/selection.ts`](../../../../../mirrors/cm6/state/src/selection.ts)).

| Item | Tipo | cm6 | O que faz |
|---|---|---|---|
| `SelectionRange` | struct | `SelectionRange` | Um único range de seleção: um cursor quando está vazio. |
| `SelectionRange::from` | method | `SelectionRange.from` | A fronteira inferior do range. |
| `SelectionRange::to` | method | `SelectionRange.to` | A fronteira superior do range. |
| `SelectionRange::goal_column` | method | `SelectionRange.goalColumn` | A coluna que um movimento vertical mira, mantida ao longo de movimentos por linhas mais curtas (`state.cm6.074.d1`). |
| `SelectionRange::anchor` | method | `SelectionRange.anchor` | A âncora: o lado que não se move quando a seleção é estendida. |
| `SelectionRange::head` | method | `SelectionRange.head` | A cabeça: o lado que se move quando a seleção é estendida. |
| `SelectionRange::is_empty` | method | `SelectionRange.empty` | Se o range é um cursor: âncora e cabeça são a mesma posição (N4). |
| `SelectionRange::assoc` | method | `SelectionRange.assoc` | O lado a que um cursor está associado: -1 antes, 1 depois, 0 nenhum. |
| `SelectionRange::undirectional` | method | `SelectionRange.undirectional` | Se o range foi criado como não direcional, com a direção a ser decidida pelo próximo movimento que o estenda. |
| `SelectionRange::bidi_level` | method | `SelectionRange.bidiLevel` | O nível de texto bidirecional de um cursor, se definido (no máximo 6, `state.cm6.074.d1`). |
| `SelectionRange::map` | method | `SelectionRange.map` | O range mapeado por uma mudança. |
| `SelectionRange::extend` | method | `SelectionRange.extend` | O range estendido para cobrir pelo menos `from..to`. |
| `SelectionRange::eq_including_assoc` | method | `SelectionRange.eq` | Compara âncora, cabeça, coluna-alvo e, para um cursor, o lado a que está associado: o `eq` do cm6 com `includeAssoc` true. |
| `SelectionRange::to_json` | method | `SelectionRange.toJSON` | O range como JSON: `{anchor, head}`. |
| `SelectionRange::from_json` | method | `SelectionRange.fromJSON` | Lê um range da sua forma JSON. |
| `EditorSelection` | struct | `EditorSelection` | Uma seleção do editor: um ou mais ranges, um deles o range principal. |
| `EditorSelection::ranges` | method | `EditorSelection.ranges` | Os ranges, ordenados e mesclados onde os caminhos que constroem a seleção os ordenam e mesclam. |
| `EditorSelection::main_index` | method | `EditorSelection.mainIndex` | O índice do range principal em [`ranges`](EditorSelection::ranges). |
| `EditorSelection::map` | method | `EditorSelection.map` | A seleção mapeada por uma mudança. |
| `EditorSelection::eq_including_assoc` | method | `EditorSelection.eq` | Compara os ranges com [`SelectionRange::eq_including_assoc`], e o índice principal: o `eq` do cm6 com `includeAssoc` true (N5). |
| `EditorSelection::main` | method | `EditorSelection.main` | O range principal. |
| `EditorSelection::as_single` | method | `EditorSelection.asSingle` | Uma seleção que guarda só o range principal. |
| `EditorSelection::add_range` | method | `EditorSelection.addRange` | A seleção com `range` acrescentado, como seu range principal quando `main` é true. |
| `EditorSelection::replace_range` | method | `EditorSelection.replaceRange` | A seleção com o range no índice `which` substituído por `range` (acrescentado quando `which` é o número de ranges), depois ordenada e mesclada. |
| `EditorSelection::to_json` | method | `EditorSelection.toJSON` | A seleção como JSON: `{ranges: [{anchor, head}, ...], main}`. |
| `EditorSelection::from_json` | method | `EditorSelection.fromJSON` | Lê uma seleção da sua forma JSON. |
| `EditorSelection::single` | method | `EditorSelection.single` | Uma seleção que guarda um range de `anchor` a `head`. |
| `EditorSelection::create` | method | `EditorSelection.create` | Uma seleção dos ranges dados, ordenados e mesclados, com o range em `main_index` como seu range principal. |
| `EditorSelection::cursor` | method | `EditorSelection.cursor` | Um range de cursor em `pos`. |
| `EditorSelection::range` | method | `EditorSelection.range` | Um range de `anchor` a `head`. |
| `EditorSelection::undirectional_range` | method | `EditorSelection.undirectionalRange` | Um range não direcional de `from` a `to`, com as pontas guardadas como dadas (`state.cm6.076.d1`). |
| `SelectionSpec` | enum | ferrum-only | Como uma seleção é dada numa configuração de estado ou numa spec de transação: o `EditorSelection \| {anchor: number, head?: number}` do cm6. |

## `state` (`state.rs`)

O estado do editor: o `state.ts` do cm6 ([`mirrors/cm6/state/src/state.ts`](../../../../../mirrors/cm6/state/src/state.ts)).

| Item | Tipo | cm6 | O que faz |
|---|---|---|---|
| `EditorStateConfig` | struct | `EditorStateConfig` | As opções de [`EditorState::create`]. |
| `RangeChange` | struct | ferrum-only | O que um callback de [`EditorState::change_by_range`] retorna para um range: o range depois das mudanças, as mudanças (nas coordenadas do documento de partida) e os efeitos. |
| `RangeChange::new` | method | ferrum-only | O resultado para `range` sem mudanças e sem efeitos. |
| `ChangeByRange` | struct | ferrum-only | O que [`EditorState::change_by_range`] retorna: as mudanças mescladas, a nova seleção e os efeitos, uma spec de transação depois de convertida com `into()`. |
| `EditorState` | struct | `EditorState` | Um estado do editor: um documento, uma seleção e os valores dos fields e facets da sua configuração. |
| `EditorState::doc` | method | `EditorState.doc` | O documento. |
| `EditorState::selection` | method | `EditorState.selection` | A seleção. |
| `EditorState::field` | method | `EditorState.field` | O valor de um field do estado. |
| `EditorState::try_field` | method | ferrum-only | O valor de um field do estado, ou `None` quando o estado não o tem: o `field(f, false)` do cm6. |
| `EditorState::update` | method | `EditorState.update` | Uma transação que parte deste estado, feita a partir das specs. |
| `EditorState::replace_selection` | method | `EditorState.replaceSelection` | Uma spec que substitui todo range da seleção por `text`, deixando um cursor depois dele. |
| `EditorState::change_by_range` | method | `EditorState.changeByRange` | Chama `f` para cada range da seleção e mescla as mudanças, os ranges e os efeitos que ela retorna. |
| `EditorState::changes` | method | `EditorState.changes` | O change set para uma spec no documento deste estado, com o seu separador de linha. |
| `EditorState::to_text` | method | `EditorState.toText` | Um documento a partir de uma string, dividida no separador de linha do estado, ou em `\r\n?\|\n` (D2). |
| `EditorState::slice_doc` | method | `EditorState.sliceDoc` | O documento entre `from` e `to` como string, com as quebras escritas com a quebra de linha do estado. |
| `EditorState::facet` | method | `EditorState.facet` | A saída de uma facet neste estado; uma facet sem entrada dá o seu padrão. |
| `EditorState::to_json` | method | `EditorState.toJSON` | O estado como JSON: `{doc, selection}`, e para cada `(name, field)` de `fields` que o estado tem, o `to_json` do field aplicado ao seu valor, sob `name`. |
| `EditorState::from_json` | method | `EditorState.fromJSON` | Lê um estado da sua forma JSON, com as extensões de `config` e os fields de `fields` lidos dos nomes sob os quais foram escritos. |
| `EditorState::create` | method | `EditorState.create` | Um novo estado. |
| `EditorState::ALLOW_MULTIPLE_SELECTIONS` | assoc const | `EditorState^allowMultipleSelections` | A facet que permite uma seleção de mais de um range. |
| `EditorState::TAB_SIZE` | assoc const | `EditorState^tabSize` | A facet do tamanho de um tab, em colunas: a primeira entrada, ou 4. |
| `EditorState::tab_size` | method | `EditorState.tabSize` | O tamanho de um tab neste estado. |
| `EditorState::LINE_SEPARATOR` | assoc const | `EditorState^lineSeparator` | A facet do separador de linha: a primeira entrada, ou nenhum (dividir em `\r\n?\|\n`, juntar com `"\n"`). |
| `EditorState::line_break` | method | `EditorState.lineBreak` | A quebra de linha deste estado: seu separador de linha, ou `"\n"`. |
| `EditorState::READ_ONLY` | assoc const | `EditorState^readOnly` | A facet que marca o estado como somente leitura: a primeira entrada, ou false. |
| `EditorState::read_only` | method | `EditorState.readOnly` | Se este estado é somente leitura. |
| `EditorState::PHRASES` | assoc const | `EditorState^phrases` | A facet das frases de tradução; uma entrada é um mapa comparado pelo conteúdo (`state.cm6.026.d1`). |
| `EditorState::phrase` | method | `EditorState.phrase` | A tradução de `phrase` da primeira entrada de [`PHRASES`](EditorState::PHRASES) que a tem, ou `phrase`; depois `$1`, `$2`… (e `$`, como `$1`) são substituídos pelos elementos de `insert`, e `$$` por `$`. |
| `EditorState::LANGUAGE_DATA` | assoc const | `EditorState^languageData` | A facet dos provedores de language data. |
| `EditorState::language_data_at` | method | `EditorState.languageDataAt` | Os valores do campo de language data `name` em `pos`, na ordem dos provedores e dos seus resultados (`state.cm6.029.d1`). |
| `EditorState::char_categorizer` | method | `EditorState.charCategorizer` | Uma função que diz se uma string (um grapheme cluster) é palavra, espaço em branco ou outra coisa, com os `wordChars` da language data em `at`. |
| `EditorState::word_at` | method | `EditorState.wordAt` | O intervalo de caracteres de palavra em volta de `pos`; `None` quando nenhum caractere de palavra está ao lado dela. |
| `EditorState::CHANGE_FILTER` | assoc const | `EditorState^changeFilter` | A facet dos change filters, que podem descartar ou estreitar as mudanças de uma transação. |
| `EditorState::TRANSACTION_FILTER` | assoc const | `EditorState^transactionFilter` | A facet dos transaction filters, que podem substituir uma transação; rodados do último para o primeiro. |
| `EditorState::TRANSACTION_EXTENDER` | assoc const | `EditorState^transactionExtender` | A facet dos transaction extenders, que acrescentam efeitos e anotações; rodados do último para o primeiro. |

## `text` (`text.rs`)

A estrutura de dados do documento: o `text.ts` do cm6 ([`mirrors/cm6/state/src/text.ts`](../../../../../mirrors/cm6/state/src/text.ts)).

| Item | Tipo | cm6 | O que faz |
|---|---|---|---|
| `Text` | struct | `Text` | A estrutura de dados para documentos: uma árvore imutável de linhas, barata de clonar, cujos filhos não tocados são compartilhados entre um documento e os documentos que edições fazem a partir dele. |
| `Text::len` | method | `Text.length` | O tamanho do documento, em bytes, com cada quebra de linha contando um (D1). |
| `Text::is_empty` | method | ferrum-only | Se o documento está vazio (`len() == 0`). |
| `Text::lines` | method | `Text.lines` | O número de linhas no documento (sempre pelo menos 1). |
| `Text::line_at` | method | `Text.lineAt` | A linha em volta da posição dada. |
| `Text::line` | method | `Text.line` | A linha com o número dado, a partir de 1. |
| `Text::replace` | method | `Text.replace` | Substitui o intervalo `from..to` por `text`. |
| `Text::append` | method | `Text.append` | Acrescenta outro documento a este. |
| `Text::slice` | method | `Text.slice` | O documento entre `from` e `to`, recortado como [`replace`](Text::replace) recorta. |
| `Text::slice_string` | method | `Text.sliceString` | O documento entre `from` e `to` como string, com as quebras de linha escritas como `line_sep`. |
| `Text::iter` | method | `Text.iter` | Um cursor sobre as linhas do documento e as quebras entre elas, como strings separadas, andando para a frente ou para trás. |
| `Text::iter_range` | method | `Text.iterRange` | Um cursor sobre o intervalo `from..to`; quando `from > to` ele anda para trás. |
| `Text::iter_lines` | method | `Text.iterLines` | Um cursor sobre linhas, sem as quebras entre elas, que produz uma string vazia para uma linha vazia. |
| `Text::to_json` | method | `Text.toJSON` | As linhas do documento, sem as suas quebras (a entrada que [`Text::of`] recebe). |
| `Text::children` | method | `Text.children` | Os filhos de um nó ramo; `None` para uma folha (um documento de no máximo 32 linhas). |
| `Text::of` | method | `Text.of` | Um documento que guarda as linhas dadas, copiadas. |
| `Text::empty` | method | `Text.empty` | O documento vazio: um só nó, que toda chamada retorna. |
| `Text::is_char_boundary` | method | ferrum-only | Se `pos` está numa fronteira de `char` do documento, onde toda função que recebe uma posição a aceita (D1). |
| `Line` | struct | `Line` | Uma linha de um documento, criada quando é pedida ([`Text::line_at`], [`Text::line`]). |
| `Line::from` | method | `Line.from` | A posição do início da linha. |
| `Line::to` | method | `Line.to` | A posição do fim da linha, antes da sua quebra (ou o fim do documento, para a última linha). |
| `Line::number` | method | `Line.number` | O número da linha, a partir de 1. |
| `Line::text` | method | `Line.text` | O conteúdo da linha, sem a sua quebra. |
| `Line::len` | method | `Line.length` | O tamanho da linha, sem a sua quebra: `to() - from()`. |
| `Line::is_empty` | method | ferrum-only | Se a linha está vazia (`len() == 0`). |
| `IterDirection` | enum | ferrum-only | A direção de um cursor de [`Text::iter`]: o `1` e o `-1` do cm6. |
| `TextIterator` | struct | `TextIterator` | Um cursor sobre as strings de um documento: linhas, partes de linhas e quebras de linha. |
| `TextIterator::next` | method | `TextIterator.next` | Avança para a próxima string, pulando antes `skip` posições na direção do cursor (um `skip` negativo anda contra ela, como os cursores do cm6 fazem, `state.cm6.225.d1`), dentro do seu intervalo num cursor que tem um (`state.imp.016`). |
| `TextIterator::value` | method | `TextIterator.value` | A string atual: vazia no fim e antes do primeiro [`next`](TextIterator::next). |
| `TextIterator::done` | method | `TextIterator.done` | Se o fim foi alcançado. |
| `TextIterator::line_break` | method | `TextIterator.lineBreak` | Se a string atual é uma quebra de linha. |
| `TextIntoIter` | struct | ferrum-only | O iterador que um laço `for` sobre um `&Text` ou um [`TextIterator`] roda: cada chamada avança o cursor com `next(0)` e produz o seu valor, até o cursor terminar. |
| `TextSpec` | enum | ferrum-only | Como um documento ou uma inserção é dado como entrada: o `string \| Text` do cm6 (`EditorStateConfig.doc`, o `insert` de uma mudança, `EditorState.replaceSelection`). |

## `transaction` (`transaction.rs`)

Transações, anotações e efeitos: o `transaction.ts` do cm6 ([`mirrors/cm6/state/src/transaction.ts`](../../../../../mirrors/cm6/state/src/transaction.ts)).

| Item | Tipo | cm6 | O que faz |
|---|---|---|---|
| `Annotation` | struct | `Annotation` | Um valor marcado anexado a uma transação como metadado (seu horário, sua origem). |
| `Annotation::value` | method | `Annotation.value` | O valor da anotação quando ela é do tipo `ty`; `None` quando é de outro tipo. |
| `Annotation::is` | method | `Annotation.type` | Se a anotação é do tipo `ty`: o `annotation.type == ty` do cm6. |
| `Annotation::define` | method | `Annotation^define` | Define um novo tipo de anotação. |
| `AnnotationType` | struct | `AnnotationType` | O tipo de uma anotação, que cria anotações e as lê de uma transação. |
| `AnnotationType::of` | method | `AnnotationType.of` | Uma anotação deste tipo que guarda `value`. |
| `StateEffectSpec` | struct | ferrum-only | A especificação de um tipo de efeito. |
| `StateEffectType` | struct | `StateEffectType` | Um tipo de efeito de estado, que cria efeitos. |
| `StateEffectType::of` | method | `StateEffectType.of` | Um efeito deste tipo que guarda `value`. |
| `StateEffect` | struct | `StateEffect` | Um efeito que acompanha uma transação, muitas vezes uma atualização de um field que uma mudança de documento ou de seleção não implica. |
| `StateEffect::value` | method | `StateEffect.value` | O valor do efeito quando ele é do tipo `ty`; `None` quando é de outro tipo. |
| `StateEffect::map` | method | `StateEffect.map` | O efeito mapeado por uma mudança com o `map` do seu tipo; `None` quando o mapeamento o apaga. |
| `StateEffect::is` | method | `StateEffect.is` | Se o efeito é do tipo `ty`. |
| `StateEffect::define` | method | `StateEffect^define` | Define um novo tipo de efeito. |
| `StateEffect::map_effects` | method | `StateEffect^mapEffects` | Os efeitos mapeados por uma mudança, deixando de fora os que o mapeamento apaga. |
| `StateEffect::RECONFIGURE` | assoc const | `StateEffect^reconfigure` | O efeito que substitui as extensões raiz de um estado, descartando as acrescentadas mas mantendo o conteúdo dos compartments reconfigurados. |
| `StateEffect::APPEND_CONFIG` | assoc const | `StateEffect^appendConfig` | O efeito que acrescenta extensões à configuração raiz de um estado. |
| `TransactionSpec` | struct | `TransactionSpec` | Aquilo de que uma transação é feita ([`EditorState::update`]). |
| `Transaction` | struct | `Transaction` | Um grupo de mudanças num estado: mudanças no documento, uma seleção, efeitos e anotações. |
| `Transaction::start_state` | method | `Transaction.startState` | O estado de que a transação parte. |
| `Transaction::changes` | method | `Transaction.changes` | As mudanças no documento. |
| `Transaction::selection` | method | `Transaction.selection` | A seleção que a transação define; `None` quando não define nenhuma. |
| `Transaction::effects` | method | `Transaction.effects` | Os efeitos. |
| `Transaction::scroll_into_view` | method | `Transaction.scrollIntoView` | Se a seleção deve ser rolada para ficar visível. |
| `Transaction::new_doc` | method | `Transaction.newDoc` | O novo documento, computado sem computar o novo estado. |
| `Transaction::new_selection` | method | `Transaction.newSelection` | A nova seleção: a que a transação define, ou a seleção de partida mapeada pelas mudanças. |
| `Transaction::state` | method | `Transaction.state` | O novo estado, computado no primeiro uso e guardado. |
| `Transaction::annotation` | method | `Transaction.annotation` | O valor da anotação da transação do tipo dado, se houver. |
| `Transaction::doc_changed` | method | `Transaction.docChanged` | Se a transação muda o documento. |
| `Transaction::reconfigured` | method | `Transaction.reconfigured` | Se a transação reconfigura o estado (por um compartment ou por um efeito de configuração raiz). |
| `Transaction::is_user_event` | method | `Transaction.isUserEvent` | Se o evento de usuário da transação é `event` ou um evento mais específico sob ele (`"select"` casa com `"select.pointer"`). |
| `Transaction::TIME` | assoc const | `Transaction^time` | A anotação que guarda o horário de uma transação, em milissegundos desde a época Unix, acrescentada a toda transação que não tem uma (`state.cm6.105.d1`). |
| `Transaction::USER_EVENT` | assoc const | `Transaction^userEvent` | A anotação que nomeia o evento da interface de usuário que fez uma transação, separado por pontos (`"input.type"`). |
| `Transaction::ADD_TO_HISTORY` | assoc const | `Transaction^addToHistory` | A anotação que diz se uma transação entra no histórico de desfazer. |
| `Transaction::REMOTE` | assoc const | `Transaction^remote` | A anotação que marca uma transação como feita por outro ator que não o usuário. |
