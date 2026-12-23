# Contributing to open.system

Thanks for contributing to OpenSystem, a native Rust/Rune macOS system
information app and static landing site.

## Repository layout

- `packages/apps/desktop/rune/` — native desktop app (`open-system` binary).
- `packages/landing/` — Next.js static-export site with `/` and `/info/`.
- `assets/` — canonical branding SVGs and generated PNGs.
- `docs/` — numbered product and engineering specification.
- `scripts/` — installer and release helpers.

## Setup

```bash
git clone https://github.com/hieudoanm/open.system.git
cd open.system
pnpm install
cd packages/apps/desktop/rune && cargo test
```

Node 26 + pnpm 12 are required for the landing workspace. Rust 1.100.1 or
compatible stable Rust is required for the Rune app.

## Checks

```bash
cd packages/apps/desktop/rune
cargo fmt -- --check
cargo clippy --all-targets -- -D warnings
cargo test

cd ../../landing
pnpm lint
pnpm typecheck
pnpm build
```

Or from the repository root:

```bash
make check
```

## Conventions

- Keep machine-data collection separate from presentation; pure formatting
  and state transformations should remain testable without launching a UI.
- The desktop UI uses Rune + rune-kit only — do not introduce egui, Tauri or
  a webview shell.
- Browser telemetry on `/info/` is local-only. Never upload, persist or
  transmit those readings.
- Landing styling follows the sibling `open.*` repos: DaisyUI monochrome
  themes, semantic tokens, fully rounded buttons and shared molecules.
- Update `README.md`, `docs/` and demo copy when behavior changes.

## Git hooks

`.husky/pre-commit` runs lint-staged (Prettier + rustfmt); `.husky/commit-msg`
runs commitlint using Conventional Commits.

## License

By contributing, you agree that your contributions will be licensed under the
repository license in [`LICENSE`](LICENSE).
