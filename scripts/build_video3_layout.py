#!/usr/bin/env python3
"""Build src/video3/layout3.json from the voiceover clip timings.
Inputs : public/voiceover/video3_lines/timings.csv  (clip start/end in seconds on the full voiceover)
         public/voiceover/lines.csv                 (clip text and script section)
         scripts/video3-words.json                  (word timings, seconds from clip start; keys like '06_v3_06')
Output : src/video3/layout3.json  (src/video3/layout3.ts reads it; run:  python3 scripts/build_video3_layout.py)
Design frames are on the 30 fps design clock (src/clock.ts DESIGN_FPS); render frames are derived in layout3.ts.
"""
import csv, json, math, sys

R = 'public/voiceover/'
DESIGN_FPS = 30
PARTS = [  # (part number, first clip, last clip)
    (1, 'v3_01', 'v3_05'), (2, 'v3_06', 'v3_09'), (3, 'v3_10', 'v3_11'),
    (4, 'v3_12', 'v3_17'), (5, 'v3_18', 'v3_20'), (6, 'v3_21', 'v3_23'),
    (7, 'v3_24', 'v3_25'), (8, 'v3_26', 'v3_29'), (9, 'v3_30', 'v3_35'),
]

def frame(sec):  # seconds -> design frame (round half up)
    return int(math.floor(sec * DESIGN_FPS + 0.5))

timings = list(csv.DictReader(open(R + 'video3_lines/timings.csv', newline='')))
lines = {r['id']: r for r in csv.DictReader(open(R + 'lines.csv', encoding='utf-8', newline=''))}
words = json.load(open('scripts/video3-words.json'))

clips, prev_end = [], None
for t in timings:
    cid = t['id']
    s, e = float(t['start_s']), float(t['end_s'])
    if prev_end is not None and abs(s - prev_end) > 0.005:
        sys.exit(f'timeline gap before {cid}: {prev_end} -> {s}')
    prev_end = e
    wkey = t['file'].rsplit('.', 1)[0]
    if wkey not in words:
        sys.exit(f'no word timings for {cid} ({wkey})')
    clips.append({
        'id': cid, 'file': t['file'], 'section': lines[cid]['section'], 'text': lines[cid]['text'],
        'startS': s, 'endS': e, 'durationS': round(e - s, 2),
        'startFrame': frame(s), 'endFrame': frame(e),
        'words': words[wkey],  # [[word, seconds from clip start], ...]
    })
byid = {c['id']: c for c in clips}
if len(clips) != len(lines): sys.exit('clip count differs between timings.csv and lines.csv')

sections = []
for c in clips:
    if sections and sections[-1]['key'] == c['section']:
        sections[-1]['lastClip'] = c['id']; sections[-1]['endS'] = c['endS']; sections[-1]['endFrame'] = c['endFrame']
    else:
        sections.append({'key': c['section'], 'firstClip': c['id'], 'lastClip': c['id'], 'startS': c['startS'],
                         'endS': c['endS'], 'startFrame': c['startFrame'], 'endFrame': c['endFrame']})

ids = [c['id'] for c in clips]
parts, expect = [], 0
for n, a, b in PARTS:
    ia, ib = ids.index(a), ids.index(b)
    if ia != expect: sys.exit(f'part {n} does not start where the previous part ended')
    expect = ib + 1
    ca, cb = byid[a], byid[b]
    parts.append({'n': n, 'firstClip': a, 'lastClip': b, 'clipCount': ib - ia + 1, 'startS': ca['startS'],
                  'endS': cb['endS'], 'startFrame': ca['startFrame'], 'endFrame': cb['endFrame']})
if expect != len(clips): sys.exit('parts do not cover all clips')

json.dump({'designFps': DESIGN_FPS, 'totalS': clips[-1]['endS'], 'clips': clips, 'sections': sections, 'parts': parts},
          open('src/video3/layout3.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(clips)} clips, {len(sections)} sections, {len(parts)} parts, total {clips[-1]["endS"]} s -> src/video3/layout3.json')
