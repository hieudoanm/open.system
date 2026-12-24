# 04 — Architecture

## Components

```text
packages/apps/desktop/rune
├── src/data.rs     # system collection through sysinfo + pmset
├── src/state.rs    # application state and refresh behavior
├── src/view.rs     # Rune/rune-kit view tree
├── src/theme.rs    # light/dark Linear-inspired tokens
└── tests/          # headless state/view tests

packages/landing
├── src/app/          # routes: /, /info/ and /status/
├── src/components/   # shared molecules + client tools
└── src/lib/          # telemetry and service-status utilities
```

## Key decisions

- The desktop app is a standalone Rust crate because Rune is pinned by git
  revision and should not constrain future workspace members.
- Data collection is separated from rendering so tests can construct the
  view tree headlessly.
- `/info/` is a client-side browser capability reader, not a server API.
- `/status/` is a client-side statuspage aggregator; browsers call provider
  status APIs directly and OpenSystem never proxies or stores the readings.
- The landing site is a static export; there is no backend.
