# Usage

## Desktop app

Run from source:

```bash
cd packages/apps/desktop/rune
cargo run
```

Install locally:

```bash
./scripts/install-local.sh
```

The app opens a native window with grouped CPU, memory, disk, network, GPU,
power and system telemetry. It uses only local machine state.

## Browser inspector

Open `/info/` on the deployed site or during local development. The page
collects browser-visible device, display, hardware, network, battery and
storage signals locally. Use **Copy report** to place a plain-text report on
the clipboard.

## Installer

```bash
curl -fsSL https://raw.githubusercontent.com/hieudoanm/open.system/master/scripts/install.sh | bash
```

`INSTALL_DIR` controls the binary installation directory when a raw binary is
used. macOS app bundles install into `/Applications` when writable, otherwise
`~/Applications`.
