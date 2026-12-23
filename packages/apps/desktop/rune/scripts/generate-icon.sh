#!/usr/bin/env bash
# Regenerate assets/OpenSystem.icns from the canonical branding SVG.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REPO_ROOT="$(cd "$ROOT/../../../.." && pwd)"
SVG="$REPO_ROOT/assets/branding/svg/logo.svg"
OUT="$ROOT/assets/OpenSystem.icns"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

command -v rsvg-convert >/dev/null 2>&1 || { echo "rsvg-convert is required" >&2; exit 1; }
command -v iconutil >/dev/null 2>&1 || { echo "iconutil is required (macOS)" >&2; exit 1; }

ICONSET="$TMP/OpenSystem.iconset"
mkdir -p "$ICONSET"
for spec in   "16 icon_16x16.png"   "32 icon_16x16@2x.png"   "32 icon_32x32.png"   "64 icon_32x32@2x.png"   "128 icon_128x128.png"   "256 icon_128x128@2x.png"   "256 icon_256x256.png"   "512 icon_256x256@2x.png"   "512 icon_512x512.png"   "1024 icon_512x512@2x.png"; do
  size="${spec%% *}"
  name="${spec#* }"
  rsvg-convert -w "$size" -h "$size" -o "$ICONSET/$name" "$SVG"
done

mkdir -p "$(dirname "$OUT")"
iconutil -c icns "$ICONSET" -o "$OUT"
echo "wrote $OUT"
