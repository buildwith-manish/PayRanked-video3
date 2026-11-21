#!/usr/bin/env bash
# Final loudness for Video 2: measure the rendered file, then normalise it to -14 LUFS integrated, -1.5 dBTP true peak
# (the level YouTube plays at, so it is not turned down and the voice keeps its headroom). Two passes, video stream copied.
#
#   npm run render && scripts/normalize_final.sh out/video2.mp4 [out/video2-final.mp4]
#
# Prints the measured levels first. If the integrated loudness is already within +/-1 LU of -14, the file is fine as rendered.
set -euo pipefail
IN="${1:?usage: normalize_final.sh in.mp4 [out.mp4]}"
OUT="${2:-${IN%.*}-final.${IN##*.}}"
T_I=-14; T_TP=-1.5; T_LRA=11

stats=$(ffmpeg -hide_banner -nostats -i "$IN" -vn -af "loudnorm=I=$T_I:TP=$T_TP:LRA=$T_LRA:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { printf '%s' "$stats" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
echo "measured: integrated $(get input_i) LUFS, true peak $(get input_tp) dBTP, range $(get input_lra) LU"

ffmpeg -hide_banner -y -i "$IN" -map 0:v -map 0:a -c:v copy -c:a aac -b:a 320k \
  -af "loudnorm=I=$T_I:TP=$T_TP:LRA=$T_LRA:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true" \
  "$OUT"
echo "wrote $OUT"
