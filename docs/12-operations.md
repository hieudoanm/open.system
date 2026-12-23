# 12 — Operations

- Keep Rune/rune-kit pinned to a reviewed git revision. Update deliberately
  and rerun the full Rust validation suite.
- Treat system telemetry as private even though it is local-only; do not add
  upload or analytics paths.
- Regenerate branding outputs after SVG changes with `assets/svg-to-png.sh`
  and `assets/sync-assets.sh`.
- If release packaging fails, ship raw binaries only after verifying the
  failure is packaging-specific; do not bypass test or clippy failures.
- Roll back by re-attaching the prior release artifacts or rebuilding the
  prior commit; artifacts are otherwise immutable.
