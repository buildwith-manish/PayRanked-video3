"""Flicker (single-frame A-B-A) in one chunk. Usage: flicker_metric_chunk.py clip.mp4 variant first_render_frame first_counted last_counted
The clip holds frames first_render_frame..; only frames first_counted..last_counted are counted (the 1 frame overlap on each side is context).
Writes one JSON line: {variant, counted, hits: [absolute frame numbers]}."""
import json, subprocess, sys, numpy as np
f, variant, f0, c0, c1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
W, H = 960, 540
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
d = np.abs(np.diff(a, axis=0)).mean((1, 2))
hits = [f0 + i for i in range(1, len(a) - 1) if c0 <= f0 + i <= c1 and d[i - 1] > 0.3 and d[i] > 0.3 and np.abs(a[i + 1] - a[i - 1]).mean() < 0.5 * min(d[i - 1], d[i])]
print(json.dumps({'variant': variant, 'counted': c1 - c0 + 1, 'rendered': len(a), 'hits': hits}))
