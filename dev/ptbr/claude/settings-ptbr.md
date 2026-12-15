> Explicação de `.claude/settings.json` (commit `88facf6`). O arquivo é JSON, não texto; aqui está o que cada entrada faz. O original é o que vale.

```json
{
  "permissions": {
    "deny": [
      "Edit(/mirrors/*/**)",
      "Read(/dev/ptbr/**)",
      "Edit(/dev/ptbr/**)"
    ]
  },
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup",
        "hooks": [
          {
            "type": "command",
            "command": "cd \"$CLAUDE_PROJECT_DIR\" && python3 .claude/skills/mirrors/fetch_mirrors.py >/dev/null 2>&1 || true",
            "async": true,
            "timeout": 600
          },
          {
            "type": "command",
            "command": "cd \"$CLAUDE_PROJECT_DIR\" && python3 .claude/hooks/ptbr_sync.py >/dev/null 2>&1 || true",
            "async": true,
            "timeout": 60
          }
        ]
      },
      {
        "matcher": "compact",
        "hooks": [
          {
            "type": "command",
            "command": "cd \"$CLAUDE_PROJECT_DIR\" && python3 .claude/hooks/session_refresh.py rules",
            "timeout": 30
          },
          {
            "type": "command",
            "command": "cd \"$CLAUDE_PROJECT_DIR\" && python3 .claude/hooks/session_refresh.py state",
            "timeout": 30
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "cd \"$CLAUDE_PROJECT_DIR\" && python3 .claude/hooks/stop_line.py",
            "timeout": 10
          }
        ]
      }
    ],
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "cd \"$CLAUDE_PROJECT_DIR\" && python3 .claude/hooks/no_wait_loop.py",
            "timeout": 10
          },
          {
            "type": "command",
            "command": "cd \"$CLAUDE_PROJECT_DIR\" && python3 .claude/hooks/commit_refs.py",
            "timeout": 60
          }
        ]
      }
    ]
  },
  "worktree": {
    "baseRef": "head"
  }
}
```

**Permissão.** Proíbe o Claude de editar qualquer arquivo dentro de um mirror (`mirrors/cm6/…`, `mirrors/lezer/…`, `mirrors/marijn/…`). Os mirrors só mudam pela skill `mirrors`. É a garantia mecânica de [`.claude/rules/mirrors.md`](rules/mirrors-ptbr.md): o cm6 é a especificação, então ninguém pode alterá-lo por engano. Proíbe também ler (`Read`) e editar (`Edit`) qualquer arquivo dentro de `dev/ptbr/`, onde ficam as traduções.

**Hook `SessionStart` (só na abertura da sessão, `startup`).** Roda dois comandos em segundo plano (`async`), na raiz do projeto:
- `python3 .claude/skills/mirrors/fetch_mirrors.py` (limite de 600 s), para atualizar os mirrors.
- `python3 .claude/hooks/ptbr_sync.py` (limite de 60 s), que mantém em dia as traduções em `dev/ptbr/`.

Em ambos, qualquer falha é ignorada (`|| true`) e a saída é descartada, então a sessão nunca fica esperando nem quebra por causa disso.

**Hook `SessionStart` (depois de uma compactação da conversa, `compact`).** Roda dois comandos, na raiz do projeto, cada um com limite de 30 s (não são assíncronos, e a saída não é descartada):
- `python3 .claude/hooks/session_refresh.py rules`
- `python3 .claude/hooks/session_refresh.py state`

**Hook `PostToolUse` (depois de cada uso de ferramenta, sem `matcher`, então para toda ferramenta).** Roda, na raiz do projeto, `python3 .claude/hooks/stop_line.py`, com limite de 10 s (não é assíncrono, e a saída não é descartada). Quando a execução de um worker chega à sua linha de relatório, o vigia do orquestrador (`tools/ledger.py watch`) grava um arquivo em `.scratch/stop-line/<agent id>`; a partir daí, depois de cada chamada de ferramenta daquele agente, o hook acrescenta o texto desse arquivo ao contexto dele, e o worker escreve no seu relatório o relato do que fez (M62). Para a sessão principal, ou para um agente sem esse arquivo, nada acontece.

**Hook `PreToolUse` (antes de cada uso da ferramenta `Bash`, `matcher: "Bash"`).** Roda dois comandos, nesta ordem, na raiz do projeto (não são assíncronos):
- `python3 .claude/hooks/no_wait_loop.py` (limite de 10 s).
- `python3 .claude/hooks/commit_refs.py` (limite de 60 s).

**`worktree.baseRef: "head"`.** Os worktrees que o Claude Code cria (por exemplo, para workers com `isolation: worktree`) partem do `HEAD` atual do repositório.
