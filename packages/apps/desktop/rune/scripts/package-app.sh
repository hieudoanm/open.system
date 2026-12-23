#!/usr/bin/env bash
# Build OpenSystem release binaries and assemble macOS .app bundles
# (arm64 + x86_64). Bundles are ad-hoc signed, not notarized.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST="$ROOT/target/dist"
TARGET_DIR="${CARGO_TARGET_DIR:-$ROOT/target}"
APP_NAME="OpenSystem"
BIN="open-system"
BUNDLE_ID="com.open.system"

cd "$ROOT"

ARCHES=(arm64 x86_64)
triple_for() {
  case "$1" in
    arm64) echo "aarch64-apple-darwin" ;;
    x86_64) echo "x86_64-apple-darwin" ;;
  esac
}

for ARCH in "${ARCHES[@]}"; do
  TRIPLE="$(triple_for "$ARCH")"
  APP="$DIST/stage-$ARCH/$APP_NAME.app"

  rustup target add "$TRIPLE"
  cargo build --release --target "$TRIPLE"

  rm -rf "$APP"
  mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
  cp "$TARGET_DIR/$TRIPLE/release/$BIN" "$APP/Contents/MacOS/$BIN"
  cp "$ROOT/assets/OpenSystem.icns" "$APP/Contents/Resources/OpenSystem.icns"
  chmod +x "$APP/Contents/MacOS/$BIN"

  cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key><string>en</string>
  <key>CFBundleDisplayName</key><string>$APP_NAME</string>
  <key>CFBundleExecutable</key><string>$BIN</string>
  <key>CFBundleIdentifier</key><string>$BUNDLE_ID</string>
  <key>CFBundleInfoDictionaryVersion</key><string>6.0</string>
  <key>CFBundleIconFile</key><string>OpenSystem</string>
  <key>CFBundleName</key><string>$APP_NAME</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>0.0.1</string>
  <key>CFBundleVersion</key><string>1</string>
  <key>LSMinimumSystemVersion</key><string>13.0</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSPrincipalClass</key><string>NSApplication</string>
</dict>
</plist>
PLIST
  printf 'APPL????' > "$APP/Contents/PkgInfo"
  codesign --force --sign - "$APP"

  mkdir -p "$DIST/bin"
  cp "$TARGET_DIR/$TRIPLE/release/$BIN" "$DIST/bin/desktop-open-system-$TRIPLE"
  chmod +x "$DIST/bin/desktop-open-system-$TRIPLE"
  echo "Wrote $APP"
done

NATIVE_ARCH="$(uname -m)"
[ "$NATIVE_ARCH" = "arm64" ] || NATIVE_ARCH="x86_64"
rm -rf "$DIST/$APP_NAME.app"
cp -R "$DIST/stage-$NATIVE_ARCH/$APP_NAME.app" "$DIST/$APP_NAME.app"
echo "Wrote $DIST/$APP_NAME.app ($NATIVE_ARCH)"
