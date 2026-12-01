#!/usr/bin/env python3
"""Flicker report for a rendered test clip (used by .github/workflows/test-flicker3.yml).

Decodes the clip at 480x270 gray and measures, per frame t:
  luma     mean brightness
  d_prev   mean |f_t - f_(t-1)|                         (how much the picture changes)
  spike    mean |f_t - (f_(t-1) + f_(t+1)) / 2|          (a frame that differs from BOTH neighbours = a glitch / flicker;
                                                          smooth motion and plain cuts score low or only once)
  spike_hp the same on a high-pass copy (thin lines, grain, edges)
A frame is flagged when its spike is far above the clip's typical spike. Frames at a piece start are also reported separately,
so a flicker that comes from the piece seams (each piece is a fresh browser) shows up as "boundary" frames being worse than the rest.

Usage: flicker_report.py clip.mp4 --start N --pieces '[{"id":1,"start":5880,"end":5916},...]' --out DIR [--fps 60]
Writes DIR/flicker.csv and DIR/flicker.md (also printed). Always exits 0: it reports, it does not judge the video.
"""
import argparse, json, subprocess, sys, os
import numpy as np
from scipy.ndimage import uniform_filter

W, H = 480, 270


def read_frames(path):
    cmd = ['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-']
    raw = subprocess.run(cmd, stdout=subprocess.PIPE, check=True).stdout
    n = len(raw) // (W * H)
    return np.frombuffer(raw[: n * W * H], dtype=np.uint8).reshape(n, H, W)


def timecode(sec):
    m, s = divmod(sec, 60)
    return f'{int(m)}:{s:05.2f}'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('clip')
    ap.add_argument('--start', type=int, default=0, help='composition frame of the first frame of the clip')
    ap.add_argument('--pieces', default='[]', help='JSON list of {id,start,end} (composition frames)')
    ap.add_argument('--out', default='.')
    ap.add_argument('--fps', type=float, default=60.0)
    ap.add_argument('--offset-seconds', type=float, default=0.0, help='added to the printed times (0 = time inside the composition)')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)

    fr = read_frames(a.clip)
    n = len(fr)
    if n < 5:
        print('clip too short for a report', file=sys.stderr)
        return 0
    f = fr.astype(np.float32)
    hp = f - np.stack([uniform_filter(x, 7) for x in f])

    luma = f.mean(axis=(1, 2))
    d_prev = np.zeros(n, np.float32)
    d_prev[1:] = np.abs(f[1:] - f[:-1]).mean(axis=(1, 2))
    spike = np.zeros(n, np.float32)
    spike_hp = np.zeros(n, np.float32)
    spike[1:-1] = np.abs(f[1:-1] - (f[:-2] + f[2:]) / 2).mean(axis=(1, 2))
    spike_hp[1:-1] = np.abs(hp[1:-1] - (hp[:-2] + hp[2:]) / 2).mean(axis=(1, 2))

    pieces = json.loads(a.pieces)
    starts = {p['start'] - a.start: p['id'] for p in pieces}
    piece_of = np.zeros(n, int)
    cur = 0
    for i in range(n):
        if i in starts:
            cur = starts[i]
        piece_of[i] = cur
    is_boundary = np.array([i in starts for i in range(n)])

    luma_spike = np.zeros(n, np.float32)
    luma_spike[1:-1] = np.abs(luma[1:-1] - (luma[:-2] + luma[2:]) / 2)

    inner = np.arange(1, n - 1)

    def robust_z(x):
        m = float(np.median(x[inner]))
        d = 1.4826 * float(np.median(np.abs(x[inner] - m))) + 1e-6
        return (x - m) / d

    z_hp, z_luma = robust_z(spike_hp), robust_z(luma_spike)
    # flagged: a frame that is a clear outlier against its neighbours in thin detail (sparkle, lines) or in overall brightness (pop)
    flagged = [int(i) for i in inner if (z_hp[i] > 8 and spike_hp[i] > 0.3) or (z_luma[i] > 8 and luma_spike[i] > 0.25)]
    thr = 8

    with open(os.path.join(a.out, 'flicker.csv'), 'w') as fh:
        fh.write('clip_frame,comp_frame,time_s,piece,boundary,luma,d_prev,spike,spike_hp,luma_spike,flagged\n')
        for i in range(n):
            fh.write(f'{i},{a.start + i},{(a.start + i) / a.fps + a.offset_seconds:.3f},{piece_of[i]},{int(is_boundary[i])},'
                     f'{luma[i]:.3f},{d_prev[i]:.4f},{spike[i]:.4f},{spike_hp[i]:.4f},{luma_spike[i]:.4f},{int(i in flagged)}\n')

    def stat(x):
        return f'median {np.median(x):.3f}, p95 {np.percentile(x, 95):.3f}, max {np.max(x):.3f}' if len(x) else 'n/a'

    b_idx = [i for i in inner if is_boundary[i]]
    o_idx = [i for i in inner if not is_boundary[i]]
    lines = []
    lines.append(f'### Flicker report ({n} frames, {n / a.fps:.1f} s, composition frames {a.start}-{a.start + n - 1})\n')
    lines.append(f'- high-pass spike, all frames: {stat(spike_hp[inner])}')
    lines.append(f'- at piece starts ({len(b_idx)} frames): {stat(spike_hp[b_idx])}')
    lines.append(f'- everywhere else ({len(o_idx)} frames): {stat(spike_hp[o_idx])}')
    lines.append(f'- flagged = outlier against its neighbours (robust z > {thr}) in thin detail or in brightness: **{len(flagged)} flagged frame(s)**, {sum(1 for i in flagged if is_boundary[i])} of them at a piece start')
    # 30 Hz stepping inside a 60 fps clip: in a window, even frames change much more than odd frames (or the reverse)
    worst = (1.0, 0)
    win = 30
    for w0 in range(2, n - win, win // 2):
        ev = d_prev[w0:w0 + win:2].mean()
        od = d_prev[w0 + 1:w0 + win:2].mean()
        hi, lo = max(ev, od), min(ev, od)
        if hi > 0.2:   # ignore near-static stretches
            r = hi / max(lo, 0.02)
            if r > worst[0]:
                worst = (r, w0)
    lines.append(f'- 30 Hz stepping check (even vs odd frame change, worst 0.5 s window): ratio {worst[0]:.1f} at composition frame {a.start + worst[1]} ({timecode((a.start + worst[1]) / a.fps + a.offset_seconds)}); about 1 = smooth 60 fps, above about 3 = the picture only updates every 2nd frame there')
    lines.append('')
    lines.append('| rank | clip frame | composition frame | time in composition | piece | piece start? | detail z | brightness z | luma |')
    lines.append('|---|---|---|---|---|---|---|---|---|')
    top = sorted(inner, key=lambda i: -max(z_hp[i], z_luma[i]))[:15]
    for r, i in enumerate(top, 1):
        lines.append(f'| {r} | {i} | {a.start + i} | {timecode((a.start + i) / a.fps + a.offset_seconds)} | {piece_of[i]} | {"yes" if is_boundary[i] else ""} | {z_hp[i]:.1f} | {z_luma[i]:.1f} | {luma[i]:.2f} |')
    md = '\n'.join(lines) + '\n'
    with open(os.path.join(a.out, 'flicker.md'), 'w') as fh:
        fh.write(md)
    print(md)
    return 0


if __name__ == '__main__':
    sys.exit(main())
