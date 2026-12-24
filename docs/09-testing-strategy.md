# 09 — Testing Strategy

- **Desktop unit/integration tests:** construct state and Rune view trees in
  both visual modes; verify formatting helpers and kit composition.
- **Desktop static checks:** `cargo fmt -- --check` and `cargo clippy
--all-targets -- -D warnings`.
- **Landing checks:** `pnpm lint`, `pnpm typecheck` and `pnpm build`.
- **Visual verification:** screenshot `/`, `/info/` and `/status/` after
  significant UI changes.
- **Release validation:** package script must produce `.app` bundles for
  arm64 and x86_64 on macOS.
