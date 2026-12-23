#!/usr/bin/env bash
# Build and install OpenSystem from this checkout.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RUNE_DIR="$REPO_ROOT/packages/apps/desktop/rune"
INSTALL_DIR="${INSTALL_DIR:-$HOME/.local/bin}"
APP_NAME="OpenSystem"
BIN="open-system"

usage() {
  cat <<'EOF'
Usage: install-local.sh [--app|--binary]

  --app     Build and install OpenSystem.app on macOS (default)
  --binary  Build the raw open-system executable and install it into
            INSTALL_DIR (default ~/.local/bin)
EOF
}

MODE="app"
for arg in "$@"; do
  case "$arg" in
    --app) MODE="app" ;;
    --binary) MODE="binary" ;;
    -h|--help) usage; exit 0 ;;
    *) echo "unknown option: $arg" >&2; usage >&2; exit 2 ;;
  esac
done

command -v cargo >/dev/null 2>&1 || {
  echo "cargo not found; install Rust from https://rustup.rs" >&2
  exit 1
}

install_binary() {
  (cd "$RUNE_DIR" && cargo build --release)
  mkdir -p "$INSTALL_DIR"
  install -m 0755 "$RUNE_DIR/target/release/$BIN" "$INSTALL_DIR/$BIN"
  echo "OpenSystem installed to $INSTALL_DIR/$BIN"
}

if [ "$MODE" = "binary" ] || [ "$(uname -s)" != "Darwin" ]; then
  install_binary
  exit 0
fi

if [ ! -f "$RUNE_DIR/assets/OpenSystem.icns" ]; then
  "$RUNE_DIR/scripts/generate-icon.sh"
fi

"$RUNE_DIR/scripts/package-app.sh"
SRC="$RUNE_DIR/target/dist/$APP_NAME.app"
[ -d "$SRC" ] || { echo "expected app bundle at $SRC" >&2; exit 1; }

DEST="/Applications"
if [ ! -w "$DEST" ]; then
  DEST="$HOME/Applications"
  mkdir -p "$DEST"
fi

osascript -e 'tell application "OpenSystem" to quit' >/dev/null 2>&1 || true
rm -rf "$DEST/$APP_NAME.app"
cp -R "$SRC" "$DEST/$APP_NAME.app"
xattr -dr com.apple.quarantine "$DEST/$APP_NAME.app" 2>/dev/null || true
echo "OpenSystem installed to $DEST/$APP_NAME.app"
