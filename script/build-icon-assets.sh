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
alpha = image.getchannel('A').tobytes()
weight = sum(alpha)
center_x = sum((i % image.width) * a for i, a in enumerate(alpha)) / weight
center_y = sum((i // image.width) * a for i, a in enumerate(alpha)) / weight
offset = (round((image.width - 1) / 2 - center_x), round((image.height - 1) / 2 - center_y))
# Center the visible artwork's weight, including the hollow cup handle.
icon = Image.new('RGBA', image.size)
icon.paste(image, offset)
assert sum(icon.getchannel('A').tobytes()) == weight, 'Centering must not crop the logo'
for channel in ('prod', 'dev'):
    icon.save(logos / channel / 'icon-logo.ico', sizes=[(n, n) for n in (16, 24, 32, 48, 64, 128, 256)])
    image.resize((1024, 1024), Image.Resampling.LANCZOS).save(logos / channel / 'icon-logo.icns')
PY
