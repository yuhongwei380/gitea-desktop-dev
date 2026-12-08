#!/usr/bin/env bash
# Regenerate Windows Squirrel installer splash GIF from the Gitea PNG logo.
# Requires ImageMagick (`brew install imagemagick`). Output is committed to the repo.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PNG="$ROOT/app/static/logos/gitea.png"
OUT="$ROOT/app/static/logos/gitea-installer-splash.gif"

if ! command -v magick >/dev/null 2>&1; then
  echo "ImageMagick (magick) is required to regenerate the installer splash GIF." >&2
  exit 1
fi

magick -size 460x400 xc:'#f6f8fa' \( "$PNG" -resize 260x260 -background none \) \
  -gravity center -compose over -composite -gravity south -fill '#1f2328' -pointsize 20 -annotate +0+22 'Gitea Desktop Unofficial' "$OUT"
echo "Wrote $OUT"
