# OpenSystem Rune

Native macOS system information app written in Rust with Rune and rune-kit.
The interface uses a Linear-inspired dark/light palette, layered metric cards,
live utilization meters, hardware details, memory, storage, network, GPU and
battery telemetry.

## Run

```bash
cargo run
```

## Validate

```bash
cargo fmt -- --check
cargo clippy --all-targets -- -D warnings
cargo test
```

## Package

```bash
./scripts/generate-icon.sh   # regenerate assets/OpenSystem.icns when branding changes
./scripts/package-app.sh     # build arm64 + x86_64 release .app bundles
```

`package-app.sh` writes staged bundles under `target/dist/stage-*`, a
native-arch `target/dist/OpenSystem.app`, and raw release binaries under
`target/dist/bin/`.

## Install

From the repository root:

```bash
./scripts/install-local.sh          # install OpenSystem.app
./scripts/install-local.sh --binary # install raw binary to ~/.local/bin
```
