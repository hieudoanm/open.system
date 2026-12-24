# 00 — Overview

- **What it is:** a native macOS system-information application written in
  Rust with Rune, plus a static landing site, browser telemetry inspector and
  public service-status monitor.
- **Why it exists:** macOS exposes useful machine state across scattered
  tools. OpenSystem brings the high-signal measurements into one quiet,
  readable surface.
- **Primary platform:** macOS. Some collectors are portable through
  `sysinfo`, but battery collection currently uses macOS `pmset`.
- **Scope boundary:** local-first. The desktop app and `/info/` page do not
  upload telemetry, use accounts or sync state. `/status/` deliberately calls
  public statuspage APIs directly from the browser without an OpenSystem
  proxy, persistence or analytics.
