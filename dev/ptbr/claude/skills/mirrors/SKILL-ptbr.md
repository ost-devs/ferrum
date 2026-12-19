> Tradução para leitura de `.claude/skills/mirrors/SKILL.md` (commit `28c3675`). O original em inglês é o que vale. A skill `mirrors` mantém cópias locais somente leitura de fontes externas em `mirrors/`; recebe como argumento opcional `[add <name> <url> [--web] | check | pin <target>... [@version] | follow <target>... | writable <target>... | links <name> | remove <target>]` e só pode executar `python3 *fetch_mirrors.py*`.

# Mirrors

Execute `python3 "${CLAUDE_SKILL_DIR}/fetch_mirrors.py" [args]` de qualquer ponto dentro do repositório. O manifesto [`mirrors/mirrors.json`](../../../../../mirrors/mirrors.json) é versionado; as cópias em `mirrors/<name>/` estão no gitignore, não têm `.git`, são somente leitura a menos que a entrada seja gravável (writable), e registram seu commit em `.mirror-commit`. O script cria o manifesto e as linhas do `.gitignore` quando faltam.

```
(no args)                                        fetch everything
--check [target...]                              missing, stale, behind its branch, pinned before its release
--list
--add <name> <url> [--ref R] [--include PATH...] [--license SPDX...] [--follow] [--writable]
--add <name> <site>/llms.txt [--include en] [--max-age H]   docs site as pages (max_age 24 by default)
--add <name> <url> --web [--depth N] [--max-pages N]   web articles as markdown (snapshot)
--pin <target>... [ref | commit | @version | @package]
--follow <target>...
--remove <target>
--writable <target>... | --read-only <target>...  editable copies, or back to read-only
--links <name>                                   links in captured articles not captured yet
--refresh [target...]                            fetch web articles again; pages now
--max-age H [target...]                          skip pages checked less than H hours ago (overrides max_age)
--stale <name> [folder]                          files citing pages changed since their last commit
```

Um alvo (target) é um nome de mirror, ou `<set>/<member>` quando a url tem `{member}` (um repositório por pacote). `--pin` ou `--follow` em um membro ainda não listado o acrescenta; no nome do conjunto, valem para todos os membros. Com `--pin`, o último argumento é a ref quando não é um alvo; uma versão sem tag falha.

## Escolhendo
- Fixado (pinned) para código ou especificações que documentos citam; acompanhando (following) para documentos que você quer atuais.
- Prefira o repositório git de um site às suas páginas; `--add` imprime uma dica quando as páginas apontam para o GitHub.
- Um fetch simples pula um mirror de páginas verificado há menos de `max_age` horas (entrada do manifesto, 24 a menos que `--add` tenha recebido `--max-age`); `--refresh` busca agora.
- As cópias são somente leitura e substituídas a cada fetch. Quando o usuário quer trabalhar em uma cópia (editar, destacar, acrescentar notas, por exemplo ler artigos no Obsidian), use `--writable`: um fetch então a atualiza no lugar e mantém todo arquivo alterado ou acrescentado ali, relatando-o como `kept`.
- Artigos da web precisam do Defuddle; o script imprime o comando de instalação. Comece com profundidade 0, mostre ao usuário `--links <name>` e deixe-o escolher, ou use `--depth 1` com um `--max-pages` pequeno: os sites se ligam muito entre si.
- Confira a licença antes de acrescentar e registre-a com `--license`; sem arquivo de licença, avise o usuário.
- `--include` mantém pequenos os repositórios grandes (sparse checkout, mais `LICENSE*`). Para workspaces Rust com licenças mistas, `"license_check": "cargo"` na entrada recusa crates incluídos cuja licença não esteja listada.

## Depois
- Depois de `--add`, `--pin`, `--follow`, `--writable`, `--read-only` ou `--remove`, diga ao usuário para commitar `mirrors/mirrors.json` (e `.gitignore` se mudou); uma fixação nova vai no mesmo commit que os documentos que a citam.
- Relate a saída do script em poucas linhas; não cole conteúdo buscado.
