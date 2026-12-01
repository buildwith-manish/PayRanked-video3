#!/usr/bin/env bash
# Assemble the 3 final versions (youtube, facebook, instagram) of ONE Short from the split render:
#   parts/body-v-N-C/body.mp4   the body video chunks (muted, same encode settings), parts/body-a-N/body.wav the body sound,
#   parts/tail-v-V/tail.mp4   the end-card picture of version V (the same for every Short), parts/body-a-N/tail-V.wav   its sound for this Short.
# Video chunks are joined without re-encoding, audio is joined as PCM, then muxed as AAC 320k and loudness-normalised exactly like the
# old one-piece render (scripts/normalize_final.sh). Fails if the frame count, size or sound length is off.
# usage: scripts/video3-shorts-assemble.sh N TOTAL_FRAMES CHUNKS
set -euo pipefail
N="${1:?short number}"; TOTAL="${2:?total frames}"; CHUNKS="${3:?chunks}"
DUR=$(python3 -c "print($TOTAL/60)")
mkdir -p work out/shorts
for V in youtube facebook instagram; do
  echo "=== Short $N / $V"
  list="work/list-$N-$V.txt"; : > "$list"
  for c in $(seq 0 $((CHUNKS - 1))); do
    f="$PWD/parts/body-v-$N-$c/body.mp4"
    [ -f "$f" ] && echo "file '$f'" >> "$list"
  done
  echo "file '$PWD/parts/tail-v-$V/tail.mp4'" >> "$list"
  ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i "$list" -c copy "work/video-$N-$V.mp4"

  ffmpeg -hide_banner -loglevel error -y -i "parts/body-a-$N/body.wav" -i "parts/body-a-$N/tail-$V.wav" -filter_complex \
    "[0:a]aresample=48000,aformat=sample_fmts=s16:channel_layouts=stereo[a0];[1:a]aresample=48000,aformat=sample_fmts=s16:channel_layouts=stereo[a1];[a0][a1]concat=n=2:v=0:a=1[a]" \
    -map "[a]" -c:a pcm_s16le "work/audio-$N-$V.wav"

  frames=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "work/video-$N-$V.mp4")
  adur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "work/audio-$N-$V.wav")
  echo "video frames $frames (expected $TOTAL), audio ${adur}s (expected ${DUR}s)"
  [ "$frames" = "$TOTAL" ] || { echo "::error::Short $N $V: $frames video frames, expected $TOTAL (a chunk is missing or the join dropped frames)"; exit 1; }
  python3 - "$adur" "$DUR" "$N" "$V" <<'PY'
import sys
a, d, n, v = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3], sys.argv[4]
if abs(a - d) > 0.05:
    print(f"::error::Short {n} {v}: audio is {a:.3f}s but the video is {d:.3f}s (sound out of sync)"); sys.exit(1)
PY

  ffmpeg -hide_banner -loglevel error -y -i "work/video-$N-$V.mp4" -i "work/audio-$N-$V.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -af apad -shortest "work/raw-$N-$V.mp4"
  bash scripts/normalize_final.sh "work/raw-$N-$V.mp4" "out/shorts/v3-short-$N-$V.mp4"
  ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate -show_entries format=duration -of default=nw=1 "out/shorts/v3-short-$N-$V.mp4"
done
