# packages/apps/desktop — open.system desktop app

`open-system` — native system-information app. Single Rust binary built with
Rune + rune-kit; data collection through `sysinfo` and `pmset`. See
`rune/AGENTS.md` for details.

## Layout

- `rune/` (`open-system-rune`, binary `open-system`):
  - `src/data.rs` — collection via `sysinfo`/`pmset` (no view concerns)
  - `src/state.rs` — presentation-ready state and refresh behavior
  - `src/view.rs` — Rune tree; `src/theme.rs` — visual tokens
  - Standalone crate: excluded from the root workspace (git-pinned framework,
    heavy build), own `Cargo.lock`

## Commands

Run inside `rune/`:

```bash
cargo run
cargo test
cargo clippy --all-targets -- -D warnings
./scripts/package-app.sh   # macOS release .app bundles
```

## Conventions

- The app is local-only: no telemetry upload, accounts or network service.
- Keep pure formatting/state transformations testable without opening a
  window.
- Rune and rune-kit stay pinned to the same reviewed git revision; update
  both together deliberately.
