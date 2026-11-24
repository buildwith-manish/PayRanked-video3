#!/usr/bin/env python3
"""Upload the 5 rendered Video 2 Shorts to YouTube as PRIVATE videos, with the cover image, using the repo secrets
YOUTUBE_CLIENT_SECRET (plain secret or the client_secret.json), YOUTUBE_CLIENT_ID (only if the secret is plain) and YOUTUBE_REFRESH_TOKEN
(the same way .github/workflows/upload-video2.yml on branch video-2 uploads the long video).
Title and description come from shorts-v2-captions.json (YouTube title / YouTube caption). Files: yt/v2-short-N-youtube/v2-short-N-youtube.mp4,
covers: thumbnails/video2-shorts/shortN-cover.jpg. Never prints a secret. Env SHORTS = "1 2 3 4 5" (default all)."""
import json, os, subprocess, sys
import requests
raw = os.environ.get('YOUTUBE_CLIENT_SECRET', '').strip(); cid = os.environ.get('YOUTUBE_CLIENT_ID', '').strip(); csec = raw
if raw.startswith('{'):
    info = json.loads(raw); info = info.get('installed') or info.get('web') or {}
    cid = cid or info.get('client_id', ''); csec = info.get('client_secret', '')
if not cid or not csec or not os.environ.get('YOUTUBE_REFRESH_TOKEN'):
    sys.exit('::error::YouTube secrets missing (YOUTUBE_CLIENT_SECRET, YOUTUBE_CLIENT_ID if the secret is plain, YOUTUBE_REFRESH_TOKEN)')
r = requests.post('https://oauth2.googleapis.com/token', data={'client_id': cid, 'client_secret': csec, 'refresh_token': os.environ['YOUTUBE_REFRESH_TOKEN'], 'grant_type': 'refresh_token'})
at = r.json().get('access_token')
if not at: sys.exit('::error::could not get a YouTube access token: ' + r.text[:200].replace('\n', ' '))
H = {'Authorization': f'Bearer {at}'}
caps = {s['n']: s for s in json.load(open('shorts-v2-captions.json', encoding='utf-8'))['shorts']}
fail = 0
for n in [int(x) for x in os.environ.get('SHORTS', '1 2 3 4 5').split()]:
    c = caps[n]; mp4 = f'yt/v2-short-{n}-youtube/v2-short-{n}-youtube.mp4'
    if not os.path.exists(mp4): print(f'::error::Short {n}: {mp4} not found'); fail = 1; continue
    meta = {'snippet': {'title': c['title']['youtube'], 'description': c['caption']['youtube'], 'categoryId': '24', 'tags': ['salary', 'cost of living', 'purchasing power', 'metro areas', 'finance', 'payranked']},
            'status': {'privacyStatus': 'private', 'selfDeclaredMadeForKids': False}}
    i = requests.post('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', headers={**H, 'Content-Type': 'application/json'}, json=meta)
    url = i.headers.get('Location')
    if not url: print(f'::error::Short {n}: upload start failed: {i.text[:300]}'); fail = 1; continue
    with open(mp4, 'rb') as f: u = requests.put(url, headers={'Content-Type': 'video/mp4'}, data=f)
    vid = u.json().get('id') if u.ok else None
    if not vid: print(f'::error::Short {n}: upload failed: {u.text[:300]}'); fail = 1; continue
    print(f'Short {n} uploaded (private): https://www.youtube.com/watch?v={vid}')
    cover = f'thumbnails/video2-shorts/short{n}-cover.jpg'
    with open(cover, 'rb') as f: t = requests.post(f'https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={vid}', headers={**H, 'Content-Type': 'image/jpeg'}, data=f)
    print(f'Short {n} cover: ' + ('set' if t.ok else f'::warning::not set ({t.status_code}) {t.text[:200]}'))
sys.exit(fail)
