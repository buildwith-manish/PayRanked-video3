#!/usr/bin/env python3
"""
One-off repair for the Video 2 twist chapter (s04_twist_b..f).

The 68 voiceover clips were cut from one continuous recording with the cut points about half a second too late in this chapter,
so every clip ends with the first words of the NEXT line (twist_b ends "...number six. Now rem-") and the next clip starts without them
("-ember Washington..."). This moves each stray tail back onto the head of the clip it belongs to:

    twist_b  -> twist_c   "now rem-"        (the word "remember" is split across the two files; the join restores it)
    twist_c  -> twist_d   "New York"
    twist_d  -> twist_e   "And Miami"
    twist_e  -> twist_f   "So cheap"

Cuts are made in the silent gap before the stray word; the join is a 4 ms crossfade with the level matched at the joint.
Run once on the original clips (it refuses to run twice), then: python3 scripts/vo_layout.py && python3 scripts/vo_envelope.py
"""
import json, os, wave
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CL = os.path.join(ROOT, 'public', 'voiceover', 'clips_wav') + os.sep
WP = os.path.join(ROOT, 'scripts', 'vo-words.json')
W = json.load(open(WP))
W0 = json.loads(json.dumps(W))   # untouched copy: every cut point and stray word is read from the ORIGINAL timings
IDS = ['058_s04_twist_b', '059_s04_twist_c', '060_s04_twist_d', '061_s04_twist_e', '062_s04_twist_f']
BLEED = {'058_s04_twist_b': 2, '059_s04_twist_c': 2, '060_s04_twist_d': 2, '061_s04_twist_e': 2}   # trailing words that belong to the next clip
if os.path.exists(os.path.join(ROOT, 'scripts', '.recut_twist_done')):
    raise SystemExit('already applied')


def rd(k):
    w = wave.open(CL + k + '.wav'); sr = w.getframerate()
    return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768, sr


def wr(k, d, sr):
    w = wave.open(CL + k + '.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.clip(d, -0.999, 0.999) * 32767).astype(np.int16).tobytes()); w.close()


A = {k: rd(k) for k in IDS}; sr = A[IDS[0]][1]
rms = lambda x: float(np.sqrt((x ** 2).mean()) + 1e-9)
XF = int(sr * 0.004)

# --- find the cut points on the ORIGINAL clips
cut = {}   # k -> (tail_end, frag_start, frag_t0)  (samples; frag_t0 in s)
for k in IDS[:-1]:
    d = A[k][0]; t0 = W0[k][-BLEED[k]][1]
    env = np.sqrt(np.convolve(d ** 2, np.ones(int(sr * 0.005)) / int(sr * 0.005), 'same')); thr = max(0.02 * np.abs(d).max() + 0.004, 0.01)
    i = int((t0 + 0.25) * sr)
    while env[i] >= thr: i -= 1                     # onset of the stray word
    onset = i; j = i
    while env[j] < thr: j -= 1                      # start of the quiet gap before it
    cut[k] = (min(j + int(sr * 0.07), onset - int(sr * 0.06)), onset - int(sr * 0.045), (onset - int(sr * 0.045)) / sr)

# --- rebuild every clip: [stray tail of the previous clip] + [own body without its own stray tail]
for n, k in enumerate(IDS):
    d = A[k][0]; own_end = cut[k][0] if k in cut else len(d)
    body = d[:own_end].copy()
    if k in cut:
        body[-int(sr * 0.008):] *= np.linspace(1, 0, int(sr * 0.008))
    words = [w for w in W0[k] if w[1] < own_end / sr - 0.05] if k in cut else list(W0[k])
    if n > 0:
        pk = IDS[n - 1]; pd = A[pk][0]; fs, ft0 = cut[pk][1], cut[pk][2]
        frag = pd[fs:].copy()
        # the b|c joint is in the middle of a word, so the level must match there; whole-word joints keep the original levels
        g = float(np.clip(rms(body[:int(sr * 0.03)]) / rms(frag[-int(sr * 0.03):]), 0.8, 1.25)) if pk == IDS[0] else 1.0
        frag *= g
        fw = [[w, round(t - ft0, 3)] for w, t in W0[pk][-BLEED[pk]:]]
        join = len(frag) - XF
        r = np.linspace(0, 1, XF)
        mix = frag[-XF:] * np.cos(r * np.pi / 2) + body[:XF] * np.sin(r * np.pi / 2)
        body = np.concatenate([frag[:-XF], mix, body[XF:]])
        shift = join / sr
        words = fw + [[w, round(t + shift, 3)] for w, t in words]
        if pk == IDS[0]:   # "now rem-" | "-ember": the recogniser heard the two halves as "women" and "or"; they are the single word "remember"
            words = [[('remember' if w == 'women' else w), t] for w, t in words if w != 'or']
        print(f'{k}: +{len(frag)/sr:.2f}s head from {pk} (level x{g:.2f})', end='')
    print(f'  -> {len(body)/sr:.2f}s' + (f' (lost {(len(d)-len(body))/sr:.2f}s of tail)' if k in cut else ''))
    wr(k, body, sr); W[k] = words
json.dump(W, open(WP, 'w'))
open(os.path.join(ROOT, 'scripts', '.recut_twist_done'), 'w').write('ok')
