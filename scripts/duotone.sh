#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -ne 2 ]; then
  echo "usage: scripts/duotone.sh input-image output-path-without-extension" >&2
  exit 2
fi

input="$1"
output="$2"

mkdir -p "$(dirname "$output")"

if command -v magick >/dev/null 2>&1; then
  magick "$input" -colorspace Gray -level 12%,88% -fill '#2A2116' -tint 100 "${output}.avif"
  magick "$input" -colorspace Gray -level 12%,88% -fill '#2A2116' -tint 100 "${output}.webp"
elif command -v convert >/dev/null 2>&1; then
  convert "$input" -colorspace Gray -level 12%,88% -fill '#2A2116' -tint 100 "${output}.avif"
  convert "$input" -colorspace Gray -level 12%,88% -fill '#2A2116' -tint 100 "${output}.webp"
else
  python3 - "$input" "$output" <<'PY'
from PIL import Image
import sys

source, output = sys.argv[1], sys.argv[2]
paper = (245, 239, 224)
ink = (42, 33, 22)

img = Image.open(source).convert("L")
lo, hi = 31, 224

def level(value):
    return max(0, min(255, int((value - lo) * 255 / (hi - lo))))

duotone = Image.new("RGB", img.size, paper)
src = img.load()
dst = duotone.load()

for y in range(img.height):
    for x in range(img.width):
        tone = 1 - level(src[x, y]) / 255
        dst[x, y] = tuple(round(paper[i] * (1 - tone) + ink[i] * tone) for i in range(3))

duotone.save(f"{output}.avif", quality=50)
duotone.save(f"{output}.webp", quality=70)
PY
fi
