# open.system — latest build

OpenSystem is a native Rust/Rune macOS system information app. It presents
CPU, memory, storage, network, GPU, load, uptime and battery telemetry in a
quiet Linear-inspired interface.

## Download

| Platform            | Asset                                      |
| ------------------- | ------------------------------------------ |
| macOS app bundle    | `desktop-open-system-macos.zip`            |
| macOS Apple Silicon | `desktop-open-system-aarch64-apple-darwin` |
| macOS Intel         | `desktop-open-system-x86_64-apple-darwin`  |

The zip contains `arm64/OpenSystem.app` and `x86_64/OpenSystem.app`. Builds
are ad-hoc signed; right-click → Open on first launch.

## Install

```sh
curl -fsSL https://raw.githubusercontent.com/hieudoanm/open.system/master/scripts/install.sh | bash
```

Or from source:

```sh
git clone https://github.com/hieudoanm/open.system
cd open.system
./scripts/install-local.sh
```

## Repository layout

- `packages/apps/desktop/rune/` — native Rust/Rune app.
- `packages/landing/` — static Next.js landing site and browser `/info/` utility.
- `assets/` — branding sources and generated images.
- `docs/` — product and engineering specification.

## Validation

```sh
cd packages/apps/desktop/rune
cargo fmt -- --check
cargo clippy --all-targets -- -D warnings
cargo test

cd ../../landing
pnpm lint && pnpm typecheck && pnpm build
```
