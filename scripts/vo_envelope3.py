#!/usr/bin/env python3
"""
Video 3 voice-over loudness envelope for music ducking. Same method and JSON format as scripts/vo_envelope.py (video 2).

    python3 scripts/vo_envelope3.py [public/voiceover/voiceover.wav]    # writes src/video3/vo-envelope3.json

One number 0..100 per DESIGN frame (30 fps): how much the voice is "speaking" at that moment. Video 3 has a single
continuous voice-over file, so there is no clip placement: frame i of the envelope is frame i on the full voiceover
(the same timeline as layout3.ts clip startFrame/endFrame). For a part, offset by partStartFrame(n).
Steps: RMS in dB per frame -> adaptive gate (22 dB under the 95th percentile, floor -55 dB, 4 dB hysteresis, 9 frame hold)
-> 3 frame look-ahead -> attack ~100 ms / release ~370 ms smoothing. Needs ffmpeg and numpy.
Re-run whenever the voice-over is re-cut.
"""
import json
import os
import subprocess
import sys

import numpy as np

FPS = 30
SR = 16000
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'public', 'voiceover', 'voiceover.wav')
out = os.path.join(ROOT, 'src', 'video3', 'vo-envelope3.json')

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                     capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype='<f4')

hop = SR // FPS
n = len(x) // hop
rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
db = 20 * np.log10(rms)

ref = np.percentile(db, 95)
open_db = max(ref - 22, -55)
close_db = open_db - 4
HOLD = 9

gate = np.zeros(n)
state, hold = False, 0
for i, v in enumerate(db):
    if v > open_db:
        state, hold = True, HOLD
    elif state and v < close_db:
        hold -= 1
        if hold <= 0:
            state = False
    gate[i] = 1.0 if state else 0.0

gate = np.roll(gate, -3)
gate[-3:] = 0

env = np.zeros(n)
a_att, a_rel = 1 - np.exp(-1 / 3.0), 1 - np.exp(-1 / 11.0)
cur = 0.0
for i, g in enumerate(gate):
    cur += (g - cur) * (a_att if g > cur else a_rel)
    env[i] = cur

frames = [int(round(v * 100)) for v in env]
with open(out, 'w') as f:
    json.dump({'fps': FPS, 'source': os.path.basename(src), 'gate_db': round(float(open_db), 1), 'frames': frames}, f, separators=(',', ':'))
print(f'{n} frames ({n / FPS:.1f} s). Gate {open_db:.1f} dB (voice peaks ~{ref:.1f} dB). Speaking {100 * gate.mean():.0f}% of the time.')
