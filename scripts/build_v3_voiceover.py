#!/usr/bin/env python3
"""
Rebuild public/voiceover/voiceover.wav (the one continuous Video 3 voice-over that V3-Full plays from frame 0) from the per-line clips.

    python3 scripts/build_v3_voiceover.py            # writes public/voiceover/voiceover.wav (about 57 MB, not committed)

Why: voiceover.wav was never committed, so a fresh checkout has no voice (V3-Full's preview then skips the track with a console
warning). The line clips in public/voiceover/video3_lines are contiguous cuts of that file (timings.csv: each clip starts where the
previous one ends), but every clip file is longer than its duration_s: the first has about 0.12 s of padding after the cut, the others
about 0.12 s before AND after it (measured: the voice envelope of the rebuilt file matches vo-envelope3.json within a frame only
when half of the excess is dropped from the head). So each clip is trimmed to [excess/2, excess/2 + duration_s) (the first from 0,
the last keeps its whole tail) and placed at its start_s. That reproduces the original timeline that layout3.ts and
vo-envelope3.json are built on. Mono 48 kHz 16-bit, no processing. Needs numpy.
"""
import csv
import os
import wave

import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LINES = os.path.join(ROOT, 'public', 'voiceover', 'video3_lines')
OUT = os.path.join(ROOT, 'public', 'voiceover', 'voiceover.wav')

rows = list(csv.DictReader(open(os.path.join(LINES, 'timings.csv'))))
sr = None
chunks = []
for i, r in enumerate(rows):
    with wave.open(os.path.join(LINES, r['file'])) as w:
        if w.getnchannels() != 1 or w.getsampwidth() != 2:
            raise SystemExit(f"{r['file']}: expected mono 16-bit")
        if sr is None:
            sr = w.getframerate()
        elif w.getframerate() != sr:
            raise SystemExit(f"{r['file']}: sample rate {w.getframerate()} differs from {sr}")
        a = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2')
    start = int(round(float(r['start_s']) * sr))
    dur = int(round(float(r['duration_s']) * sr))
    lead = 0 if i == 0 else max(0, (len(a) - dur) // 2)
    a = a[lead:] if i == len(rows) - 1 else a[lead:lead + dur]
    chunks.append((start, a))

total = max(s + len(a) for s, a in chunks)
buf = np.zeros(total, dtype='<i2')
for s, a in chunks:
    buf[s:s + len(a)] = a

with wave.open(OUT, 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(sr)
    w.writeframes(buf.tobytes())
print(f'wrote {OUT}: {total / sr:.2f} s, {sr} Hz, {len(rows)} clips')
