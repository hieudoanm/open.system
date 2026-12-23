# Development

## Desktop app

```bash
cd packages/apps/desktop/rune
cargo run
cargo test
cargo clippy --all-targets -- -D warnings
cargo fmt -- --check
```

The crate is intentionally standalone. Rune and rune-kit are pinned to the
same git revision; update both together.

## Landing site

```bash
pnpm install
pnpm --filter @open.system/landing dev
pnpm --filter @open.system/landing lint
pnpm --filter @open.system/landing typecheck
pnpm --filter @open.system/landing test:coverage
pnpm --filter @open.system/landing build
```

The static export is written to `packages/landing/out/`. Regenerate visual
reference screenshots after intentional UI changes:

```bash
pnpm --filter @open.system/landing e2e:screenshots
```

## Repository checks

```bash
make check
```

## Assets

```bash
make assets
```

This renders branding PNGs and synchronizes `packages/landing/public/`.
