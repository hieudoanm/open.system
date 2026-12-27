# open.system

[![CI / Rune](https://github.com/hieudoanm/open.system/actions/workflows/ci-desktop-rune.yaml/badge.svg?branch=master)](https://github.com/hieudoanm/open.system/actions/workflows/ci-desktop-rune.yaml?branch=master) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Topics: `macos`, `system-information`, `rust`, `rune`, `monitoring`, `desktop`

Native macOS system information, rendered as a calm monochrome command center.

![OpenSystem](assets/branding/png/og.png)

**Live site:** [hieudoanm.github.io/open.system](https://hieudoanm.github.io/open.system/)

OpenSystem is a native Rust + Rune desktop app for understanding a Mac at a glance: CPU cores, memory pressure, storage, network interfaces, GPUs, load averages, uptime and battery health. The repository also contains a static landing site with a privacy-first `/info/` page that inspects the signals exposed to the current browser, plus a `/status/` monitor for public service statuspages.

## Screenshots

| Desktop app | System status |
| --- | --- |
| <picture><source media="(prefers-color-scheme: dark)" srcset="packages/apps/desktop/rune/e2e/screenshots/dark/01-overview.png"><img alt="OpenSystem desktop app — CPU, memory, disks, network and GPU overview" src="packages/apps/desktop/rune/e2e/screenshots/light/01-overview.png"></picture> | ![System status page](packages/landing/screenshots/02-status.png) |

## Features

- **Native desktop app** — Rust + Rune, no embedded browser shell.
- **Real machine telemetry** — powered by `sysinfo`, plus `pmset` for macOS battery details.
- **Linear-inspired interface** — layered cards, dense metrics, quiet light/dark visual language.
- **Browser telemetry page** — local-only device, display, hardware, network, battery and storage signals.
- **Service status monitor** — searchable public statuspage overview with manual and automatic refresh.
- **Static landing site** — Next.js 16 static export for GitHub Pages.
- **Local-first privacy** — no accounts, analytics, telemetry upload or cloud dependency for machine telemetry; service-status checks go directly browser-to-provider.

## Repository layout

```text
packages/
  apps/desktop/rune/    # native Rust/Rune macOS app (binary: open-system)
  landing/              # Next.js static site: /, /info/ and /status/
assets/                 # canonical branding SVGs and generated PNGs
docs/                   # numbered product/engineering specification
scripts/                # install, local-install and release helpers
crates/                 # reserved for future shared Rust libraries
```

## Get started

### Run the desktop app

```bash
cd packages/apps/desktop/rune
cargo run
```

Run checks:

```bash
cargo fmt -- --check
cargo clippy --all-targets -- -D warnings
cargo test
```

### Run the landing site

```bash
pnpm install
pnpm --filter @open.system/landing dev
```

Validate and build the static export:

```bash
pnpm --filter @open.system/landing lint
pnpm --filter @open.system/landing typecheck
pnpm --filter @open.system/landing test:coverage
pnpm --filter @open.system/landing build
```

The production export is written to `packages/landing/out/` and is intended for GitHub Pages at `/open.system/`.

## Installation

Install the latest release on macOS:

```bash
curl -fsSL https://raw.githubusercontent.com/hieudoanm/open.system/master/scripts/install.sh | bash
```

Or install from this checkout:

```bash
./scripts/install-local.sh
```

By default the macOS app is installed as `OpenSystem.app` in `/Applications` when writable, otherwise `~/Applications`. Raw binaries are installed to `~/.local/bin` when an app bundle is not appropriate.

## Development

Common tasks are collected in the root Makefile:

```bash
make rune-check       # fmt + clippy + tests for the desktop app
make landing-check    # lint + typecheck + static build
make check            # all repository checks
make assets           # regenerate branding PNGs and sync landing public assets
```

## Documentation

- [Product specification](docs/README.md)
- [Development guide](docs/development.md)
- [Usage guide](docs/usage.md)
- [Contributing](CONTRIBUTING.md)
- [Agent notes](AGENTS.md)

## License

[MIT](LICENSE)
