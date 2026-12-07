#!/usr/bin/env bash
# Encodes the PNGs from scripts/capture-previews.mjs to WebP in public/images/marketing/previews.
# Usage: scripts/encode-previews.sh <rawDir>
set -euo pipefail
RAW="${1:?Usage: encode-previews.sh <rawDir>}"
OUT="public/images/marketing/previews"
mkdir -p "$OUT"
for f in "$RAW"/*.png; do
  ffmpeg -hide_banner -loglevel error -y -i "$f" -c:v libwebp -quality 90 -compression_level 6 -preset text "$OUT/$(basename "${f%.png}").webp"
done
ls -l "$OUT"
