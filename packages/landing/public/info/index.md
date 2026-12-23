# Browser system information

The OpenSystem browser information page inspects the device, browser, display,
hardware, network, battery and storage signals exposed to the current browser.
Every reading is collected locally in memory and rendered on the device; nothing
is uploaded or persisted by the page.

## Signal groups

- Device: device type, operating system, browser, browser version, engine and
  user agent
- Display: screen resolution, viewport, pixel ratio, color depth, orientation
  and touch points
- Hardware: CPU cores, device memory, GPU vendor, GPU renderer and WebGL version
- Network: online state, connection type, downlink estimate, round-trip latency
  and data-saver mode
- Battery: charge level, charging state and time estimates when the browser
  exposes them
- Storage: browser storage quota and usage estimate when available
- Client hints: platform, platform version, architecture, model and full browser
  version when available

## Privacy

The page performs zero network requests for telemetry collection. It does not
use analytics, does not upload measurements and does not persist readings. A
copyable plain-text report is generated only when the user chooses the copy
action.
