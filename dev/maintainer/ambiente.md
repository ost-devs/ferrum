# O que o ambiente precisa

O que uma sessão pediu ao ambiente da nuvem e que você adiciona. Quando a linha estiver no script, apague a entrada.

## Rust nightly datado com `llvm-tools` (pedido em 2026-11-19, data fixada em 2026-11-24)

**Para quê.** O `cargo llvm-cov --branch` mede a cobertura de branches e só roda num Rust nightly. Desde 2026-11-24 o nightly é fixado por data (`nightly-2026-11-23`), para que a medição seja a mesma em toda sessão (M22, `docs/decisions/method.md`). O Rust estável não precisa de linha: o arquivo `rust-toolchain.toml` faz o `rustup` instalar a versão 1.97.0 na primeira chamada do `cargo` (testado: 18 segundos).

**Onde.** No script de setup do ambiente `dev-sandbox`, no lugar da linha do nightly pedida antes, se ela já estiver lá:

```bash
rustup toolchain install nightly-2026-11-23 --profile minimal --component llvm-tools-preview || echo "AVISO: nightly-2026-11-23 não foi instalado"
```

A linha foi rodada nesta sessão e terminou com código 0. Sem ela a sessão instala o mesmo nightly sozinha, em cerca de 20 segundos; a linha só poupa esse tempo.

## Credencial para `git push` no `dev-sandbox` (pedido em 2026-12-04)

**Para quê.** O orquestrador faz commit e push depois de cada worker e de cada merge (`docs/workflow/README.md` §5), para que o trabalho valha em qualquer máquina. Nesta sessão o `git push` para `https://github.com/ost-devs/ferrum.git` falhou com `fatal: could not read Username for 'https://github.com'`: o contêiner não tem credencial do GitHub nem o `gh`. Os commits ficam no `main` local, à frente de `origin/main`, até um push feito do host.

**Onde.** Na configuração do `dev-sandbox`: um token ou chave SSH com escrita no repositório, disponível ao `git` do contêiner. Até lá, rode `git push` no host depois da sessão.
