# 00 — Overview

- **What it is:** a native macOS system-information application written in
  Rust with Rune, plus a static landing site and browser telemetry inspector.
- **Why it exists:** macOS exposes useful machine state across scattered
  tools. OpenSystem brings the high-signal measurements into one quiet,
  readable surface.
- **Primary platform:** macOS. Some collectors are portable through
  `sysinfo`, but battery collection currently uses macOS `pmset`.
- **Scope boundary:** local-first. The app does not upload telemetry, use
  accounts, sync state or contact a remote service.
