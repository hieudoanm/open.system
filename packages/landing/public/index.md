# OpenSystem

OpenSystem is a native macOS system information app written in Rust. It shows
CPU, memory, storage, network, GPU, display and battery telemetry in one quiet
monochrome desktop interface.

## Features

- Per-core CPU utilization, frequency, load averages and process counts
- Physical memory, swap pressure, wired memory and available memory
- Mounted volumes, filesystems, capacity and free space
- Network interface throughput, packet totals and addresses
- Graphics hardware, acceleration and display metadata
- Charge state, cycle count, power source and battery condition on portable Macs
- Native Rust + Rune rendering without Electron, Tauri or an embedded browser
  shell

## Privacy

OpenSystem is local-only. It has no accounts, analytics, cloud sync or telemetry
upload.

The `/status/` companion page is a service monitor rather than a telemetry
collector. It intentionally requests public statuspage APIs directly from the
browser. OpenSystem does not proxy, receive, store or analyze those readings.

## Build from source

```sh
git clone https://github.com/hieudoanm/open.system
cd open.system/packages/apps/desktop/rune
cargo run --release
```

## Service status monitor

The `/status/` page monitors public statuspage APIs for Atlassian, serverless,
crypto and version-control services. It supports search, grouped service lists,
manual refresh and automatic refresh every two minutes.

## Frequently asked questions

### What is OpenSystem?

OpenSystem is a native macOS system information app written in Rust. It shows
CPU, memory, storage, network, GPU, display and battery telemetry in one quiet
desktop interface.

### Does OpenSystem upload system information?

No. OpenSystem is local-only. It has no accounts, analytics, cloud sync or
telemetry upload, and the browser info page also keeps every reading on the
device.

### How do I run OpenSystem on macOS?

Clone the repository, enter `packages/apps/desktop/rune`, and run
`cargo run --release`. The native binary reads macOS system data and starts the
Rune interface.

### Does the service status page use network requests?

Yes. The service status page intentionally requests public status APIs directly
from the browser. OpenSystem does not proxy, receive, store or analyze those
readings.

### Is OpenSystem built with Electron or a webview?

No. The desktop app uses Rust with the native Rune UI framework. It does not
embed Chromium, Electron, Tauri or another browser shell.
