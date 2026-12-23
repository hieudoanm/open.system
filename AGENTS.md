# AGENTS.md — open.system

macOS system-information project: a native Rust/Rune desktop app plus a
Next.js static landing site.

## Structure

- `packages/apps/desktop/rune/` — standalone Rust/Rune app (`open-system`).
  It uses `sysinfo` for local CPU, memory, disks, networks and GPUs, plus
  `pmset` for macOS battery details.
- `packages/landing/` — Next.js 16 static-export landing site with `/` and
  `/info/`; part of the root pnpm workspace.
- `assets/` — canonical branding SVGs and generated PNGs.
- `docs/` — numbered product/engineering specification.
- `scripts/` — install and release helpers.
- `crates/` — reserved for future shared Rust libraries.

## Commands

```bash
# Desktop app
cd packages/apps/desktop/rune
cargo fmt -- --check
cargo clippy --all-targets -- -D warnings
cargo test

# Landing site (from root)
pnpm install
pnpm --filter @open.system/landing lint
pnpm --filter @open.system/landing typecheck
pnpm --filter @open.system/landing test:coverage
pnpm --filter @open.system/landing build

# Aggregate
make check
make assets
```

## Conventions

- Keep `output: "export"` enabled; production `basePath` is `/open.system`.
- Landing design follows sibling `open.*` sites: DaisyUI monochrome themes,
  semantic tokens and fully rounded `.btn` pills.
- Shared components in `packages/landing/src/components/molecules/` mirror
  sibling landing repos; prefer props/content changes over forking them.
- Browser telemetry must remain local-only: no analytics, network upload or
  server API.
- The desktop UI uses Rune + rune-kit only. Do not introduce egui, Tauri or
  a webview shell.
- Keep collection/formatting logic testable headlessly.

## Validation

Before finishing changes, run the desktop checks above and
`pnpm lint`/`typecheck`/`build` for the landing package.
