#!/usr/bin/env bash
# Requires Python with Pillow. Rebuild platform icons from the product PNG.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
python3 - "$ROOT" <<'PY'
from pathlib import Path
import sys
from PIL import Image

logos = Path(sys.argv[1]) / 'app/static/logos'
image = Image.open(logos / 'gitea.png').convert('RGBA')
for channel in ('prod', 'dev'):
    image.save(logos / channel / 'icon-logo.ico', sizes=[(n, n) for n in (16, 24, 32, 48, 64, 128, 256)])
    image.resize((1024, 1024), Image.Resampling.LANCZOS).save(logos / channel / 'icon-logo.icns')
PY
