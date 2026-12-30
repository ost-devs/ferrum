> Explicação de `.claude/settings.json` (commit `2dc997d0`). O arquivo é JSON, não texto; aqui está o que cada entrada faz. O original é o que vale.

```json
{
  "maxEffortLevel": "high",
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
          },
          {
            "type": "command",
            "command": "cd \"$CLAUDE_PROJECT_DIR\" && python3 .claude/hooks/session_refresh.py intent",
            "timeout": 30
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
    "SubagentStart": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "cd \"$CLAUDE_PROJECT_DIR\" && python3 .claude/hooks/scratch_dir.py",
            "timeout": 10
          }
        ]
      }
    ],
    "PreCompact": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "cd \"$CLAUDE_PROJECT_DIR\" && python3 .claude/hooks/compact_brief.py",
            "timeout": 10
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

## O que cada entrada faz

### `maxEffortLevel`
`"high"`: o nível máximo de esforço no projeto; nenhum nível acima de `high`.

### `permissions.deny`
Três regras de negação:
- `Edit(/mirrors/*/**)`: nenhuma sessão nem agente edita arquivos dentro de `mirrors/<nome>/`; um mirror só é atualizado pela skill `mirrors` ([`.claude/skills/mirrors/SKILL.md`](skills/mirrors/SKILL-ptbr.md)).
- `Read(/dev/ptbr/**)` e `Edit(/dev/ptbr/**)`: nenhuma sessão lê nem edita as traduções em `dev/ptbr/` ([`CLAUDE.md`](../CLAUDE-ptbr.md)).

### `hooks.SessionStart`
Roda quando uma sessão começa; cada grupo vale para um tipo de início (`matcher`).
- `startup` (sessão nova), dois comandos, ambos assíncronos e com a saída descartada (`>/dev/null 2>&1 || true`: uma falha não interrompe a sessão):
  - [`.claude/skills/mirrors/fetch_mirrors.py`](../../../.claude/skills/mirrors/fetch_mirrors.py) busca os mirrors (limite de 600 s).
  - [`.claude/hooks/ptbr_sync.py`](../../../.claude/hooks/ptbr_sync.py) sincroniza as traduções de `dev/ptbr/` (limite de 60 s).
- `compact` (depois de uma compactação do contexto), três comandos, cada um com limite de 30 s, que executam [`.claude/hooks/session_refresh.py`](../../../.claude/hooks/session_refresh.py) com o argumento `rules`, depois `state`, depois `intent` (as regras, o estado do trabalho e a intenção do mantenedor).

### `hooks.PreToolUse`
Antes de toda chamada da ferramenta `Bash` (`matcher: "Bash"`), roda em sequência:
- [`.claude/hooks/no_wait_loop.py`](../../../.claude/hooks/no_wait_loop.py) (limite de 10 s), que bloqueia laços de espera.
- [`.claude/hooks/commit_refs.py`](../../../.claude/hooks/commit_refs.py) (limite de 60 s).

### `hooks.PostToolUse`
Depois de qualquer ferramenta, roda [`.claude/hooks/stop_line.py`](../../../.claude/hooks/stop_line.py) (limite de 10 s).

### `hooks.SubagentStart`
Quando um subagente começa, roda [`.claude/hooks/scratch_dir.py`](../../../.claude/hooks/scratch_dir.py) (limite de 10 s).

### `hooks.PreCompact`
Antes de uma compactação do contexto, roda [`.claude/hooks/compact_brief.py`](../../../.claude/hooks/compact_brief.py) (limite de 10 s).

### `worktree.baseRef`
`"head"`: um worktree novo parte do commit atual (HEAD).

Todos os comandos de hook começam com `cd "$CLAUDE_PROJECT_DIR"`, para rodar da raiz do repositório.
