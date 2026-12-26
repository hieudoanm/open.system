#!/usr/bin/env bash
# Install OpenSystem from the latest GitHub release, falling back to source.
set -euo pipefail

REPO="hieudoanm/open.system"
command -v curl >/dev/null 2>&1 || { echo "curl is required" >&2; exit 1; }
INSTALL_DIR="${INSTALL_DIR:-$HOME/.local/bin}"
APP_NAME="OpenSystem"
BIN="open-system"

usage() {
  cat <<'EOF'
Usage: install.sh [--binary]

Install OpenSystem from the latest release. On macOS the preferred artifact is
the OpenSystem.app bundle DMG. --binary installs the raw executable into
INSTALL_DIR instead (default ~/.local/bin).
EOF
}

MODE="app"
for arg in "$@"; do
  case "$arg" in
    --binary) MODE="binary" ;;
    -h|--help) usage; exit 0 ;;
    *) echo "unknown option: $arg" >&2; usage >&2; exit 2 ;;
  esac
done

arch() {
  case "$(uname -m)" in
    arm64|aarch64) echo "aarch64" ;;
    x86_64|amd64) echo "x86_64" ;;
    *) echo "unsupported architecture: $(uname -m)" >&2; exit 1 ;;
  esac
}

download() { # $1 asset, $2 output
  curl -fsSL --connect-timeout 15 --retry 3 \
    -o "$2" "https://github.com/${REPO}/releases/latest/download/$1" \
    2>/dev/null && [ -s "$2" ]
}

install_raw_binary() {
  local triple tmp asset
  triple="$(arch)-apple-darwin"
  asset="desktop-open-system-${triple}"
  tmp="$(mktemp -d)"
  if download "$asset" "$tmp/$BIN"; then
    chmod +x "$tmp/$BIN"
    mkdir -p "$INSTALL_DIR"
    install -m 0755 "$tmp/$BIN" "$INSTALL_DIR/$BIN" 2>/dev/null || cp "$tmp/$BIN" "$INSTALL_DIR/$BIN"
    rm -rf "$tmp"
    echo "OpenSystem installed to $INSTALL_DIR/$BIN"
    return 0
  fi
  rm -rf "$tmp"
  return 1
}

install_from_source() {
  command -v cargo >/dev/null 2>&1 || {
    echo "No release artifact was available and cargo is not installed." >&2
    echo "Install Rust from https://rustup.rs and retry." >&2
    exit 1
  }
  local tmp
  tmp="$(mktemp -d)"
  trap 'rm -rf "$tmp"' EXIT
  git clone --depth 1 "https://github.com/${REPO}.git" "$tmp/open.system"
  "$tmp/open.system/scripts/install-local.sh" "--$MODE"
}

if [ "$(uname -s)" != "Darwin" ]; then
  echo "OpenSystem currently ships macOS desktop artifacts only." >&2
  exit 1
fi

if [ "$MODE" = "binary" ]; then
  install_raw_binary || install_from_source
  exit 0
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
MACHINE_ARCH="$(uname -m)"
if [ "$MACHINE_ARCH" = "arm64" ]; then
  APPLE_TRIPLE="aarch64-apple-darwin"
else
  MACHINE_ARCH="x86_64"
  APPLE_TRIPLE="x86_64-apple-darwin"
fi
DMG_ASSET="open-system-${APPLE_TRIPLE}.dmg"
DMG="$TMP/$DMG_ASSET"
if download "$DMG_ASSET" "$DMG" \
    && hdiutil attach "$DMG" -mountpoint "$TMP/mnt" -nobrowse -quiet; then
  SRC="$TMP/mnt/$APP_NAME.app"
  if [ -d "$SRC" ]; then
    DEST="/Applications"
    [ -w "$DEST" ] || { DEST="$HOME/Applications"; mkdir -p "$DEST"; }
    rm -rf "$DEST/$APP_NAME.app"
    cp -R "$SRC" "$DEST/$APP_NAME.app"
    hdiutil detach "$TMP/mnt" -quiet
    xattr -dr com.apple.quarantine "$DEST/$APP_NAME.app" 2>/dev/null || true
    echo "OpenSystem installed to $DEST/$APP_NAME.app"
    echo "First launch: right-click → Open (ad-hoc signed build)."
    exit 0
  fi
  hdiutil detach "$TMP/mnt" -quiet || true
fi

echo "Release app bundle unavailable; trying the raw binary/source fallback..." >&2
install_raw_binary || install_from_source
