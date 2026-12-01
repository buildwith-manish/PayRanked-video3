"""Self-healing render of ONE piece of V3-Full (used by .github/workflows/heal-video3.yml).

1. Render the piece as a PNG sequence (4K, concurrency 4 = the real settings).
2. Find frames where the map vanished for a single frame (A-B-A: the frame differs from both neighbours, which look alike).
3. Re-render only those frames one at a time (remotion still, one browser, no timing race), check again, repeat until clean.
4. Encode the healed frames to an mp4 with the same settings as render-video3.yml (h264 crf 16, preset fast, bt709, 60 fps).

Usage: python3 scripts/heal_piece.py ID START END [original_piece.mp4]
Writes out/heal/chunk-ID.mp4 and out/heal/report-ID.json. Exit 0 even if a few frames stay flagged (reported, never hidden).
"""
import glob, json, os, shlex, shutil, subprocess, sys
import numpy as np

ID, START, END = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ORIG = sys.argv[4] if len(sys.argv) > 4 else ''
N = END - START + 1                       # frames kept in the output clip
PAD = int(os.environ.get('HEAL_PAD', '0'))  # extra frames rendered on each side only so edge frames can be judged
RS = START - PAD
NT = N + 2 * PAD                            # frames rendered
FORCE_COLOUR = os.environ.get('HEAL_COLOUR', '').strip()
SEQ, REDO, OUT = 'out/seq', 'out/redo', 'out/heal'
W, H = 960, 540
MAX_ATTEMPTS = int(os.environ.get('HEAL_ATTEMPTS', '8'))
THRESH = float(os.environ.get('HEAL_THRESH', '0.15'))
# optional render-time switch for these map windows only (e.g. noblend), same prop the flicker tests used
MAPFIX = os.environ.get('HEAL_MAPFIX', '').strip()
PROPS = ('--props=' + shlex.quote(json.dumps({'mapFix': MAPFIX}, separators=(',', ':')))) if MAPFIX else ''


def sh(cmd, **kw):
    print('+', cmd if isinstance(cmd, str) else ' '.join(cmd), flush=True)
    return subprocess.run(cmd, shell=isinstance(cmd, str), check=True, **kw)


for d in (SEQ, REDO, OUT):
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)

# 1. whole piece as PNG frames
sh(f'npx remotion render bundle V3-Full {SEQ}/raw --sequence --image-format=png --frames={RS}-{START+N-1+PAD} --concurrency=4 --log=error {PROPS}')
raw = sorted(glob.glob(f'{SEQ}/raw/*.png'))
assert len(raw) == NT, f'expected {NT} frames, got {len(raw)}'
for i, p in enumerate(raw):
    os.replace(p, f'{SEQ}/f{i:05d}.png')


def frame_path(i):
    return f'{SEQ}/f{i:05d}.png'


_gray = {}


def gray(i):
    if i not in _gray:
        out = subprocess.run(['ffmpeg', '-v', 'error', '-i', frame_path(i), '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
        _gray[i] = np.frombuffer(out, np.uint8).reshape(H, W).astype(np.float32)
    return _gray[i]


def d(i, j):
    return float(np.abs(gray(i) - gray(j)).mean())


def flagged(i):
    """Single-frame drop at i: both neighbours differ from it, but are alike. Piece edges are checked too, but cannot be judged."""
    if i < 1 or i > NT - 2:
        return False
    a, b = d(i - 1, i), d(i, i + 1)
    return a > THRESH and b > THRESH and d(i - 1, i + 1) < 0.5 * min(a, b)


bad = [i for i in range(NT) if flagged(i)]
first = list(bad)
print(f'piece {ID}: {len(bad)} suspect frames of {NT}: {[RS + i for i in bad]}', flush=True)

# 3. re-render suspects one at a time until each one looks right
history = {i: 0 for i in bad}
settled = []
for rnd in range(1, MAX_ATTEMPTS + 1):
    if not bad:
        break
    print(f'-- round {rnd}: re-rendering {len(bad)} frames', flush=True)
    nxt = []
    for i in bad:
        f = RS + i
        tmp = f'{REDO}/{f}.png'
        r = subprocess.run(f'npx remotion still bundle V3-Full {tmp} --frame={f} --image-format=png --log=error {PROPS}', shell=True)
        if r.returncode != 0 or not os.path.exists(tmp):
            print(f'   frame {f}: re-render failed, keeping the old one'); nxt.append(i); continue
        old = gray(i)
        os.replace(tmp, frame_path(i)); _gray.pop(i, None)
        history[i] = rnd
        same = float(np.abs(gray(i) - old).mean()) < 0.01
        if all(not flagged(k) for k in (i - 1, i, i + 1)):
            print(f'   frame {f}: clean after {rnd} re-render(s)')
        elif same:
            print(f'   frame {f}: identical on re-render, so it is real content, not a drop'); settled.append(i)
        else:
            nxt.append(i)
    bad = nxt
for i in bad:
    print(f'::warning title=frame still suspect::piece {ID} frame {RS + i} is still flagged after {MAX_ATTEMPTS} tries')

# 4. encode, with the colour conversion that matches Remotion's own pieces best
def encode(vf, out):
    cmd = ['ffmpeg', '-y', '-v', 'error', '-framerate', '60', '-start_number', str(PAD), '-i', f'{SEQ}/f%05d.png', '-frames:v', str(N)]
    if vf:
        cmd += ['-vf', vf]
    cmd += ['-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', '60', '-an', out]
    sh(cmd)


CANDS = {'plain': '', 'bt709matrix': 'scale=out_color_matrix=bt709'}
score = {}
if FORCE_COLOUR in CANDS:
    score = {FORCE_COLOUR: 0.0}
elif ORIG and os.path.exists(ORIG) and PAD == 0:
    # compare a few frames that were never suspect, decoded from the original piece and from each candidate
    sample = [i for i in range(5, N - 5, max(1, N // 8)) if i not in first][:6]
    def decode(path, i):
        o = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'select=eq(n\\,{i}),scale={W}:{H}:flags=area,format=gray', '-frames:v', '1', '-f', 'rawvideo', '-'], capture_output=True).stdout
        return np.frombuffer(o, np.uint8).astype(np.float32) if len(o) == W * H else None
    for name, vf in CANDS.items():
        p = f'{OUT}/try-{name}.mp4'; encode(vf, p)
        diffs = []
        for i in sample:
            a, b = decode(ORIG, i), decode(p, i)
            if a is not None and b is not None:
                diffs.append(float(np.abs(a - b).mean()))
        score[name] = float(np.mean(diffs)) if diffs else 99.0
        print(f'colour candidate {name}: mean difference to the original piece {score[name]:.3f} on {len(diffs)} frames')
best = min(score, key=score.get) if score else 'bt709matrix'
encode(CANDS[best], f'{OUT}/chunk-{ID}.mp4')
for name in CANDS:
    try: os.remove(f'{OUT}/try-{name}.mp4')
    except OSError: pass
probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,profile,level,pix_fmt,width,height,r_frame_rate,nb_frames', '-of', 'json', f'{OUT}/chunk-{ID}.mp4'], capture_output=True, text=True).stdout
rep = {'id': ID, 'start': START, 'end': END, 'frames': N, 'suspect_first': [RS + i for i in first], 'healed': [RS + i for i in first if i not in bad and i not in settled],
       'real_content': [RS + i for i in settled], 'still_flagged': [RS + i for i in bad], 'colour': best, 'colour_scores': score, 'probe': json.loads(probe)['streams'][0]}
json.dump(rep, open(f'{OUT}/report-{ID}.json', 'w'), indent=1)
print(json.dumps(rep))
