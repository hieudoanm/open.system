# 06 — API Specification

OpenSystem has no first-party network API.

## Desktop internal boundaries

- `data` returns serializable snapshot structs consumed by `state`.
- `state` owns refresh behavior and presentation-ready values.
- `view` converts state into a Rune element tree.
- `theme` owns color/spacing tokens for light and dark modes.

## Browser APIs used by `/info/`

- `navigator.userAgent`, `platform`, language, hardware concurrency and
  device memory.
- `screen` dimensions, orientation, color depth and pixel ratio.
- WebGL context vendor/renderer/version.
- Network Information API when present.
- Battery Status API when present.
- Storage Estimator API when present.
- User-Agent Client Hints when present.

All browser data remains in page memory unless the user explicitly copies the
report to the clipboard.

## Public statuspage APIs used by `/status/`

The browser requests each registered statuspage `/api/v2/status.json` endpoint
with a ten-second timeout and no-store cache semantics. Responses use the
Statuspage shape: `status.indicator`, `status.description` and `page.url`.
Failed or malformed responses are rendered as `unknown`. These direct
browser-to-provider requests are the feature itself; OpenSystem does not
proxy, receive, persist or analyze them.
