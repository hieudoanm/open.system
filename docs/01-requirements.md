# 01 — Requirements

## Functional requirements

- **FR-1** Collect CPU, per-core utilization, load averages, uptime and
  process counts.
- **FR-2** Collect physical memory and swap usage.
- **FR-3** Collect mounted disk volumes, filesystems, capacity and free space.
- **FR-4** Collect network interface counters and addresses.
- **FR-5** Collect GPU information exposed by `sysinfo` and battery details
  exposed by macOS `pmset`.
- **FR-6** Render telemetry in a native Rune interface with light and dark
  visual modes.
- **FR-7** Provide a static landing page, `/info/` browser telemetry page and
  `/status/` public service-status monitor.
- **FR-8** Package macOS release binaries and `.app` bundles.

## Non-functional requirements

- **NFR-1** No analytics, accounts, telemetry upload or cloud dependency for
  machine telemetry; `/status/` may contact only the public provider APIs it
  displays, directly from the browser.
- **NFR-2** Keep collection and formatting logic testable without a display.
- **NFR-3** Rust formatting, clippy and tests must pass; landing lint,
  typecheck and static build must pass.
- **NFR-4** Use pinned exact dependency versions where the ecosystem supports
  them.
