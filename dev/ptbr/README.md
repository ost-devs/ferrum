# Traduções para português do Brasil

Traduções, para leitura humana, dos documentos em inglês do repositório. A estrutura espelha a do repositório, com duas diferenças:

- `.claude/` aparece aqui como [`claude/`](claude/) (sem o ponto), para que o Claude Code não carregue estas cópias como regras, skills ou agentes de verdade.
- Cada tradução tem o nome do original acrescido de `-ptbr` (`ferrum-foundation.md` → `ferrum-foundation-ptbr.md`, `README.md` → [`README-ptbr.md`](README-ptbr.md)). Assim uma tradução nunca se confunde com o original numa busca, e este `README.md` é o que o GitHub abre ao entrar na pasta.

Regras:

- O original em inglês sempre vence. Cada arquivo indica no topo qual original traduz e de qual commit.
- Os caminhos citados nas traduções são clicáveis: levam à tradução quando ela existe, senão ao original. O texto do link mostra sempre o caminho do original, como no documento em inglês.
- Para saber se uma tradução está desatualizada: `git log <commit>..HEAD -- <original>`. Se aparecer algum commit, o original mudou depois.
- Ninguém mais lê nem edita esta pasta: uma regra de permissão em [`.claude/settings.json`](claude/settings-ptbr.md) a esconde de todas as sessões e agentes. Só o agente [`translator`](claude/agents/translator-ptbr.md) a mantém.
- A atualização é automática. Ao abrir uma sessão, [`.claude/hooks/ptbr_sync.py`](../../.claude/hooks/ptbr_sync.py) verifica, sem IA, que originais mudaram desde o commit indicado no topo de cada tradução. Se algum mudou, dispara o `translator` (modelo Sonnet) em segundo plano. Ele traduz só o diff (ou o arquivo inteiro, se for novo), e o script faz o commit (`ptbr: translate at <commit>`) e refaz a tabela abaixo. Registro em `.git/ptbr-sync.log`. Para ver o que está pendente: `python3 .claude/hooks/ptbr_sync.py --dry-run`.
- Todo documento novo é traduzido sozinho: todo `.md` versionado, mais `.claude/settings.json`. Ficam de fora: [`dev/`](../) (já está em português), [`docs/progress/`](../../docs/progress/) e [`docs/parity/`](../../docs/parity/) (estado do trabalho, muda a cada passo; a especificação é material de trabalho dos agentes), `mirrors/` (fontes externas), código, e os textos legais (`LICENSE-*`, `THIRD-PARTY-NOTICES.md`: uma tradução não tem valor legal).

<!-- translations:start -->
| Tradução | Original |
|---|---|
| [`claude/agent-memory/cm6-researcher/MEMORY-ptbr.md`](claude/agent-memory/cm6-researcher/MEMORY-ptbr.md) | [`.claude/agent-memory/cm6-researcher/MEMORY.md`](../../.claude/agent-memory/cm6-researcher/MEMORY.md) |
| [`claude/agent-memory/consultant/MEMORY-ptbr.md`](claude/agent-memory/consultant/MEMORY-ptbr.md) | [`.claude/agent-memory/consultant/MEMORY.md`](../../.claude/agent-memory/consultant/MEMORY.md) |
| [`claude/agent-memory/consultant/budgets-ptbr.md`](claude/agent-memory/consultant/budgets-ptbr.md) | [`.claude/agent-memory/consultant/budgets.md`](../../.claude/agent-memory/consultant/budgets.md) |
| [`claude/agent-memory/consultant/feedback-maintainer-suggestions-ptbr.md`](claude/agent-memory/consultant/feedback-maintainer-suggestions-ptbr.md) | [`.claude/agent-memory/consultant/feedback-maintainer-suggestions.md`](../../.claude/agent-memory/consultant/feedback-maintainer-suggestions.md) |
| [`claude/agent-memory/consultant/precedents-conformance-ptbr.md`](claude/agent-memory/consultant/precedents-conformance-ptbr.md) | [`.claude/agent-memory/consultant/precedents-conformance.md`](../../.claude/agent-memory/consultant/precedents-conformance.md) |
| [`claude/agent-memory/consultant/precedents-design-ptbr.md`](claude/agent-memory/consultant/precedents-design-ptbr.md) | [`.claude/agent-memory/consultant/precedents-design.md`](../../.claude/agent-memory/consultant/precedents-design.md) |
| [`claude/agent-memory/consultant/precedents-method-ptbr.md`](claude/agent-memory/consultant/precedents-method-ptbr.md) | [`.claude/agent-memory/consultant/precedents-method.md`](../../.claude/agent-memory/consultant/precedents-method.md) |
| [`claude/agent-memory/consultant/precedents-proof-ptbr.md`](claude/agent-memory/consultant/precedents-proof-ptbr.md) | [`.claude/agent-memory/consultant/precedents-proof.md`](../../.claude/agent-memory/consultant/precedents-proof.md) |
| [`claude/agent-memory/rust-researcher/MEMORY-ptbr.md`](claude/agent-memory/rust-researcher/MEMORY-ptbr.md) | [`.claude/agent-memory/rust-researcher/MEMORY.md`](../../.claude/agent-memory/rust-researcher/MEMORY.md) |
| [`claude/agents/cm6-researcher-ptbr.md`](claude/agents/cm6-researcher-ptbr.md) | [`.claude/agents/cm6-researcher.md`](../../.claude/agents/cm6-researcher.md) |
| [`claude/agents/coherence-reviewer-ptbr.md`](claude/agents/coherence-reviewer-ptbr.md) | [`.claude/agents/coherence-reviewer.md`](../../.claude/agents/coherence-reviewer.md) |
| [`claude/agents/consultant-ptbr.md`](claude/agents/consultant-ptbr.md) | [`.claude/agents/consultant.md`](../../.claude/agents/consultant.md) |
| [`claude/agents/implementer-ptbr.md`](claude/agents/implementer-ptbr.md) | [`.claude/agents/implementer.md`](../../.claude/agents/implementer.md) |
| [`claude/agents/rechecker-ptbr.md`](claude/agents/rechecker-ptbr.md) | [`.claude/agents/rechecker.md`](../../.claude/agents/rechecker.md) |
| [`claude/agents/rust-researcher-ptbr.md`](claude/agents/rust-researcher-ptbr.md) | [`.claude/agents/rust-researcher.md`](../../.claude/agents/rust-researcher.md) |
| [`claude/agents/showcase-reviewer-ptbr.md`](claude/agents/showcase-reviewer-ptbr.md) | [`.claude/agents/showcase-reviewer.md`](../../.claude/agents/showcase-reviewer.md) |
| [`claude/agents/showcase-writer-ptbr.md`](claude/agents/showcase-writer-ptbr.md) | [`.claude/agents/showcase-writer.md`](../../.claude/agents/showcase-writer.md) |
| [`claude/agents/spec-auditor-ptbr.md`](claude/agents/spec-auditor-ptbr.md) | [`.claude/agents/spec-auditor.md`](../../.claude/agents/spec-auditor.md) |
| [`claude/agents/test-writer-ptbr.md`](claude/agents/test-writer-ptbr.md) | [`.claude/agents/test-writer.md`](../../.claude/agents/test-writer.md) |
| [`claude/agents/translator-ptbr.md`](claude/agents/translator-ptbr.md) | [`.claude/agents/translator.md`](../../.claude/agents/translator.md) |
| [`claude/agents/verifier-opus-5-5-ptbr.md`](claude/agents/verifier-opus-5-5-ptbr.md) | [`.claude/agents/verifier-opus-5-5.md`](../../.claude/agents/verifier-opus-5-5.md) |
| [`claude/agents/verifier-ptbr.md`](claude/agents/verifier-ptbr.md) | [`.claude/agents/verifier.md`](../../.claude/agents/verifier.md) |
| [`claude/rules/decisions-ptbr.md`](claude/rules/decisions-ptbr.md) | [`.claude/rules/decisions.md`](../../.claude/rules/decisions.md) |
| [`claude/rules/mirrors-ptbr.md`](claude/rules/mirrors-ptbr.md) | [`.claude/rules/mirrors.md`](../../.claude/rules/mirrors.md) |
| [`claude/rules/rust-crates-ptbr.md`](claude/rules/rust-crates-ptbr.md) | [`.claude/rules/rust-crates.md`](../../.claude/rules/rust-crates.md) |
| [`claude/rules/rust-naming-decisions-ptbr.md`](claude/rules/rust-naming-decisions-ptbr.md) | [`.claude/rules/rust-naming-decisions.md`](../../.claude/rules/rust-naming-decisions.md) |
| [`claude/rules/writing-ptbr.md`](claude/rules/writing-ptbr.md) | [`.claude/rules/writing.md`](../../.claude/rules/writing.md) |
| [`claude/settings-ptbr.md`](claude/settings-ptbr.md) | [`.claude/settings.json`](../../.claude/settings.json) |
| [`claude/skills/consultant-context/SKILL-ptbr.md`](claude/skills/consultant-context/SKILL-ptbr.md) | [`.claude/skills/consultant-context/SKILL.md`](../../.claude/skills/consultant-context/SKILL.md) |
| [`claude/skills/ferrum-run/SKILL-ptbr.md`](claude/skills/ferrum-run/SKILL-ptbr.md) | [`.claude/skills/ferrum-run/SKILL.md`](../../.claude/skills/ferrum-run/SKILL.md) |
| [`claude/skills/ferrum-run/notes-ptbr.md`](claude/skills/ferrum-run/notes-ptbr.md) | [`.claude/skills/ferrum-run/notes.md`](../../.claude/skills/ferrum-run/notes.md) |
| [`claude/skills/ferrum/SKILL-ptbr.md`](claude/skills/ferrum/SKILL-ptbr.md) | [`.claude/skills/ferrum/SKILL.md`](../../.claude/skills/ferrum/SKILL.md) |
| [`claude/skills/mirrors/SKILL-ptbr.md`](claude/skills/mirrors/SKILL-ptbr.md) | [`.claude/skills/mirrors/SKILL.md`](../../.claude/skills/mirrors/SKILL.md) |
| [`CLAUDE-ptbr.md`](CLAUDE-ptbr.md) | [`CLAUDE.md`](../../CLAUDE.md) |
| [`README-ptbr.md`](README-ptbr.md) | [`README.md`](../../README.md) |
| [`crates/ferrum-state/CHANGELOG-ptbr.md`](crates/ferrum-state/CHANGELOG-ptbr.md) | [`crates/ferrum-state/CHANGELOG.md`](../../crates/ferrum-state/CHANGELOG.md) |
| [`crates/ferrum-state/README-ptbr.md`](crates/ferrum-state/README-ptbr.md) | [`crates/ferrum-state/README.md`](../../crates/ferrum-state/README.md) |
| [`crates/ferrum-state/src/README-ptbr.md`](crates/ferrum-state/src/README-ptbr.md) | [`crates/ferrum-state/src/README.md`](../../crates/ferrum-state/src/README.md) |
| [`docs/decisions/README-ptbr.md`](docs/decisions/README-ptbr.md) | [`docs/decisions/README.md`](../../docs/decisions/README.md) |
| [`docs/decisions/ferrum-state-ptbr.md`](docs/decisions/ferrum-state-ptbr.md) | [`docs/decisions/ferrum-state.md`](../../docs/decisions/ferrum-state.md) |
| [`docs/decisions/ferrum-view-ptbr.md`](docs/decisions/ferrum-view-ptbr.md) | [`docs/decisions/ferrum-view.md`](../../docs/decisions/ferrum-view.md) |
| [`docs/decisions/foundation-ptbr.md`](docs/decisions/foundation-ptbr.md) | [`docs/decisions/foundation.md`](../../docs/decisions/foundation.md) |
| [`docs/decisions/method-ptbr.md`](docs/decisions/method-ptbr.md) | [`docs/decisions/method.md`](../../docs/decisions/method.md) |
| [`docs/foundation/ferrum-foundation-ptbr.md`](docs/foundation/ferrum-foundation-ptbr.md) | [`docs/foundation/ferrum-foundation.md`](../../docs/foundation/ferrum-foundation.md) |
| [`docs/foundation/maintainer-intent-ptbr.md`](docs/foundation/maintainer-intent-ptbr.md) | [`docs/foundation/maintainer-intent.md`](../../docs/foundation/maintainer-intent.md) |
| [`docs/showcase/README-ptbr.md`](docs/showcase/README-ptbr.md) | [`docs/showcase/README.md`](../../docs/showcase/README.md) |
| [`docs/showcase/bench/ferrum-state/method-ptbr.md`](docs/showcase/bench/ferrum-state/method-ptbr.md) | [`docs/showcase/bench/ferrum-state/method.md`](../../docs/showcase/bench/ferrum-state/method.md) |
| [`docs/showcase/cards/showcase-reviewer-ptbr.md`](docs/showcase/cards/showcase-reviewer-ptbr.md) | [`docs/showcase/cards/showcase-reviewer.md`](../../docs/showcase/cards/showcase-reviewer.md) |
| [`docs/showcase/cards/showcase-writer-ptbr.md`](docs/showcase/cards/showcase-writer-ptbr.md) | [`docs/showcase/cards/showcase-writer.md`](../../docs/showcase/cards/showcase-writer.md) |
| [`docs/showcase/plan-ptbr.md`](docs/showcase/plan-ptbr.md) | [`docs/showcase/plan.md`](../../docs/showcase/plan.md) |
| [`docs/showcase/questions-ptbr.md`](docs/showcase/questions-ptbr.md) | [`docs/showcase/questions.md`](../../docs/showcase/questions.md) |
| [`docs/showcase/reviews/ferrum-state-0.2.0-ptbr.md`](docs/showcase/reviews/ferrum-state-0.2.0-ptbr.md) | [`docs/showcase/reviews/ferrum-state-0.2.0.md`](../../docs/showcase/reviews/ferrum-state-0.2.0.md) |
| [`docs/workflow/README-ptbr.md`](docs/workflow/README-ptbr.md) | [`docs/workflow/README.md`](../../docs/workflow/README.md) |
| [`docs/workflow/conformance-ptbr.md`](docs/workflow/conformance-ptbr.md) | [`docs/workflow/conformance.md`](../../docs/workflow/conformance.md) |
| [`docs/workflow/evolution-ptbr.md`](docs/workflow/evolution-ptbr.md) | [`docs/workflow/evolution.md`](../../docs/workflow/evolution.md) |
| [`docs/workflow/implementation-ptbr.md`](docs/workflow/implementation-ptbr.md) | [`docs/workflow/implementation.md`](../../docs/workflow/implementation.md) |
| [`docs/workflow/learnings-ptbr.md`](docs/workflow/learnings-ptbr.md) | [`docs/workflow/learnings.md`](../../docs/workflow/learnings.md) |
| [`docs/workflow/questions-ptbr.md`](docs/workflow/questions-ptbr.md) | [`docs/workflow/questions.md`](../../docs/workflow/questions.md) |
| [`docs/workflow/reviews/README-ptbr.md`](docs/workflow/reviews/README-ptbr.md) | [`docs/workflow/reviews/README.md`](../../docs/workflow/reviews/README.md) |
| [`docs/workflow/reviews/ferrum-state-improvement-delta-crate-ptbr.md`](docs/workflow/reviews/ferrum-state-improvement-delta-crate-ptbr.md) | [`docs/workflow/reviews/ferrum-state-improvement-delta-crate.md`](../../docs/workflow/reviews/ferrum-state-improvement-delta-crate.md) |
| [`docs/workflow/reviews/method-improvement-delta-method-ptbr.md`](docs/workflow/reviews/method-improvement-delta-method-ptbr.md) | [`docs/workflow/reviews/method-improvement-delta-method.md`](../../docs/workflow/reviews/method-improvement-delta-method.md) |
| [`docs/workflow/reviews/method-improvement-delta-roles-and-tools-ptbr.md`](docs/workflow/reviews/method-improvement-delta-roles-and-tools-ptbr.md) | [`docs/workflow/reviews/method-improvement-delta-roles-and-tools.md`](../../docs/workflow/reviews/method-improvement-delta-roles-and-tools.md) |
| [`docs/workflow/specification-ptbr.md`](docs/workflow/specification-ptbr.md) | [`docs/workflow/specification.md`](../../docs/workflow/specification.md) |
| [`tools/README-ptbr.md`](tools/README-ptbr.md) | [`tools/README.md`](../../tools/README.md) |
| [`tools/cm6/used_by-trial/README-ptbr.md`](tools/cm6/used_by-trial/README-ptbr.md) | [`tools/cm6/used_by-trial/README.md`](../../tools/cm6/used_by-trial/README.md) |
| [`tools/cm6/used_by-trial/skeleton-ptbr.md`](tools/cm6/used_by-trial/skeleton-ptbr.md) | [`tools/cm6/used_by-trial/skeleton.md`](../../tools/cm6/used_by-trial/skeleton.md) |
| [`tools/cm6/used_by-trial/used_by-ptbr.md`](tools/cm6/used_by-trial/used_by-ptbr.md) | [`tools/cm6/used_by-trial/used_by.md`](../../tools/cm6/used_by-trial/used_by.md) |
<!-- translations:end -->
