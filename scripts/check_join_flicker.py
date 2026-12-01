"""Is the flicker caused by the join? Decodes a small grey copy of every frame of the finished video and finds single-frame drops:
frame i differs from BOTH neighbours while the neighbours look alike. Then tells where those frames sit: on a join between two
pieces (piece = 269 frames, piece 17 split into 6-frame clips) or inside a piece. Also reports brightness jumps at joins (colour mismatch).
usage: check_join_flicker.py video.mp4 [piece_frames=269] [sub_start=4304 sub_end=4572 sub_frames=6]"""
import subprocess, sys, json
import numpy as np
video = sys.argv[1]
per = int(sys.argv[2]) if len(sys.argv) > 2 else 269
W, H = 256, 144
total = int(float(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', video], text=True).strip().split(',')[0]))
joins = set(range(per, total, per))
a, b, step = 4304, 4572, 6
joins |= set(range(a + step, b, step))
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', video, '-an', '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
n = W * H
frames = []
while True:
    buf = p.stdout.read(n)
    if len(buf) < n: break
    frames.append(np.frombuffer(buf, np.uint8).astype(np.float32))
print('frames decoded:', len(frames), 'probe:', total, '| joins checked:', len(joins))
F = np.stack(frames)
d = np.abs(F[1:] - F[:-1]).mean(axis=1)          # d[i-1] = diff(i-1, i)
skip = np.abs(F[2:] - F[:-2]).mean(axis=1)       # skip[i-1] = diff(i-1, i+1)
mean = F.mean(axis=1)
sus = []
for i in range(1, len(F) - 1):
    a_, b_, s_ = d[i - 1], d[i], skip[i - 1]
    if min(a_, b_) > 1.5 and s_ < 0.5 * min(a_, b_):
        sus.append(i)
at_join = [i for i in sus if i in joins or (i + 1) in joins or (i - 1) in joins]
inside = [i for i in sus if i not in at_join]
jb = [abs(mean[j] - mean[j - 1]) for j in joins if 0 < j < len(F)]
typ = float(np.median(np.abs(np.diff(mean))))
big = sorted([j for j in joins if 0 < j < len(F) and abs(mean[j] - mean[j - 1]) > max(1.0, 6 * typ)])
res = {'frames': len(F), 'single_frame_drops': len(sus), 'at_a_join': len(at_join), 'inside_pieces': len(inside),
       'drop_frames_inside_sec': [round(i / 60, 2) for i in inside[:80]], 'drop_frames_at_join_sec': [round(i / 60, 2) for i in at_join[:40]],
       'joins_with_brightness_jump': [round(j / 60, 2) for j in big[:40]], 'median_brightness_step': round(typ, 3), 'max_join_brightness_step': round(max(jb), 3) if jb else 0}
print(json.dumps(res, indent=1))
open('join_flicker.json', 'w').write(json.dumps(res, indent=1))
