"""Count single-frame flicker (A-B-A) in a clip. Usage: python3 flicker_metric.py clip.mp4 [label]"""
import subprocess, sys, numpy as np
f, label = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else sys.argv[1])
W, H = 480, 270
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
d = np.abs(np.diff(a, axis=0)).mean((1, 2))
hits = [i for i in range(1, len(a) - 1) if d[i - 1] > 2.0 and d[i] > 2.0 and np.abs(a[i + 1] - a[i - 1]).mean() < 0.5 * min(d[i - 1], d[i])]
print(f'FLICKER {label}: {len(hits)} flicker frames of {len(a)}; first {hits[:12]}')
