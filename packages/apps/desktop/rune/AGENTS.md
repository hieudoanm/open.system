# AGENTS.md — packages/apps/desktop/rune

Native Rust/Rune system-information app. Package `open-system-rune`; binary
`open-system`.

## Commands

```bash
cargo run
cargo test
cargo clippy --all-targets -- -D warnings
cargo fmt -- --check
./scripts/package-app.sh   # macOS release .app bundles
```

## Conventions

- Rune and rune-kit stay pinned to the same reviewed git revision; update
  both together deliberately.
- `src/data.rs` owns collection through `sysinfo` and `pmset`; keep it free
  of view framework concerns.
- `src/state.rs` owns presentation-ready state and refresh behavior.
- `src/view.rs` builds the Rune tree; `src/theme.rs` owns visual tokens.
- Keep pure formatting and state transformations testable without opening a
  window.
- The app is local-only: no telemetry upload, accounts or network service.
- This crate is intentionally standalone rather than a root Cargo workspace
  member because the framework is git-pinned and heavy to build.

## Validation

`cargo fmt -- --check`, `cargo clippy --all-targets -- -D warnings`, and
`cargo test` must pass. Release packaging is validated on macOS with
`./scripts/package-app.sh`.
