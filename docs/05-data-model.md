# 05 — Data Model

## Desktop telemetry

- **System identity** — hostname, OS version, kernel, architecture and uptime.
- **CPU** — global/per-core utilization, brand, frequency and load averages.
- **Memory** — total, used, available, swap total and swap used.
- **Disk** — name, mount point, filesystem, total and available bytes.
- **Network** — interface name, received/transmitted totals and addresses.
- **GPU** — name, vendor and memory when exposed.
- **Battery** — percentage, state, cycles, condition and power source when
  reported by `pmset`.

## Browser telemetry

Signals are grouped as device, display, hardware, network, battery, storage
and capabilities. They are read from standard browser APIs including
`navigator`, `screen`, WebGL, Network Information, Battery Status, Storage
Estimator and User-Agent Client Hints where available.
