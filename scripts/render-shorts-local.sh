#!/usr/bin/env bash
# Render the 5 Video 2 Shorts (YouTube variant) on this machine and normalise loudness. Output: out/shorts/v2-short-N-youtube.mp4
# Usage: bash scripts/render-shorts-local.sh [N ...]    (no arguments = all five; add VARIANT=social or instagram for the other end cards)
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/shorts-secret-check.mjs --strict
mkdir -p out/shorts
V="${VARIANT:-youtube}"; case "$V" in youtube) SUF="";; social|facebook) SUF="-Social"; V=facebook;; instagram) SUF="-Instagram";; esac
for n in "${@:-1 2 3 4 5}"; do
  for k in $n; do
    npx remotion render src/index.ts "Short${k}-Vertical${SUF}" "out/shorts/raw-$k.mp4" --codec=h264 --crf=16 --x264-preset=slow --audio-codec=aac --audio-bitrate=320k --scale=1 --color-space=bt709 --log=error
    bash scripts/normalize_final.sh "out/shorts/raw-$k.mp4" "out/shorts/v2-short-$k-$V.mp4"
    rm "out/shorts/raw-$k.mp4"
  done
done
