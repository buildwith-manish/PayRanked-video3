#!/usr/bin/env python3
"""Publish one Short to Instagram (Reel) and YouTube (Short), with the separate thumbnail as the cover.

Env: SHORT (1-7), PLATFORMS (both | instagram | youtube | check), IG_VIDEO / YT_VIDEO (mp4 paths), THUMB (jpg path),
COVER_URL (public https URL of the same jpg, Instagram needs a URL), META_ACCESS_TOKEN, META_API_VERSION, IG_USER_ID,
YOUTUBE_CLIENT_SECRET (client json), YOUTUBE_REFRESH_TOKEN. Each platform is attempted on its own; exit 1 if any failed.
'check' only tests the credentials and posts nothing."""
import datetime, json, os, sys, time
import requests

E = os.environ
SHORT = E.get('SHORT', '')
PLAT = E.get('PLATFORMS', 'both')
errors = []


def target():
    """TARGET = the moment to go live (ISO, UTC). None or already past = post as soon as it is ready."""
    t = E.get('TARGET', '').strip()
    return datetime.datetime.fromisoformat(t.replace('Z', '+00:00')) if t else None


def seconds_left():
    t = target()
    return 0 if t is None else (t - datetime.datetime.now(datetime.timezone.utc)).total_seconds()


def ig_base():
    v = (E.get('META_API_VERSION') or 'v21.0').strip()
    return v if v.startswith('v') else 'v' + v


def instagram(check_only=False):
    tok, uid, v = E['META_ACCESS_TOKEN'], E['IG_USER_ID'], ig_base()
    g = f'https://graph.facebook.com/{v}'
    h = {'Authorization': f'Bearer {tok}'}
    r = requests.get(f'{g}/{uid}', params={'fields': 'username'}, headers=h, timeout=60)
    print('Instagram account check:', r.status_code, r.text[:300])
    if r.status_code != 200:
        print('::error title=Instagram check::' + r.text.replace('\n', ' ')[:500])
    r.raise_for_status()
    if check_only:
        return
    cap = json.load(open('scripts/shorts-captions.json', encoding='utf-8'))[SHORT]['ig']
    data = {'media_type': 'REELS', 'upload_type': 'resumable', 'caption': cap, 'share_to_feed': 'true'}
    if E.get('COVER_URL'):
        data['cover_url'] = E['COVER_URL']
    r = requests.post(f'{g}/{uid}/media', data=data, headers=h, timeout=120)
    print('Instagram container:', r.status_code, r.text[:300])
    r.raise_for_status()
    cid = r.json()['id']
    path = E['IG_VIDEO']
    size = os.path.getsize(path)
    with open(path, 'rb') as fh:
        r = requests.post(f'https://rupload.facebook.com/ig-api-upload/{v}/{cid}',
                          headers={'Authorization': f'OAuth {tok}', 'offset': '0', 'file_size': str(size)}, data=fh, timeout=1800)
    print('Instagram upload:', r.status_code, r.text[:300])
    r.raise_for_status()
    for _ in range(120):  # up to ~20 min
        s = requests.get(f'{g}/{cid}', params={'fields': 'status_code,status'}, headers=h, timeout=60).json()
        print('Instagram processing:', s)
        if s.get('status_code') == 'FINISHED':
            break
        if s.get('status_code') in ('ERROR', 'EXPIRED'):
            raise RuntimeError(f'Instagram processing failed: {s}')
        time.sleep(10)
    else:
        raise RuntimeError('Instagram processing timed out')
    wait = seconds_left()
    if wait > 0:  # the Reel is processed and waiting; go live exactly on time
        print(f'Ready. Waiting {wait / 60:.1f} min until {E["TARGET"]}')
        time.sleep(wait)
    r = requests.post(f'{g}/{uid}/media_publish', data={'creation_id': cid}, headers=h, timeout=120)
    print('Instagram publish:', r.status_code, r.text[:300])
    r.raise_for_status()
    mid = r.json().get('id')
    p = requests.get(f'{g}/{mid}', params={'fields': 'permalink'}, headers=h, timeout=60)
    print('POSTED on Instagram:', p.text[:200])


def yt_token():
    cs = json.loads(E['YOUTUBE_CLIENT_SECRET'])
    info = cs.get('installed', cs.get('web', {}))
    r = requests.post('https://oauth2.googleapis.com/token', data={
        'client_id': info.get('client_id', ''), 'client_secret': info.get('client_secret', ''),
        'refresh_token': E['YOUTUBE_REFRESH_TOKEN'], 'grant_type': 'refresh_token'}, timeout=60)
    at = r.json().get('access_token')
    if not at:
        raise RuntimeError(f'No YouTube access token: {r.text[:200]}')
    return at, r.json().get('scope', '')


def youtube(check_only=False):
    at, scope = yt_token()
    print('YouTube token OK. Scopes:', scope)
    if check_only:
        return
    c = json.load(open('scripts/shorts-captions.json', encoding='utf-8'))[SHORT]
    meta = {'snippet': {'title': c['yt_title'], 'description': c['yt'], 'tags': c['tags'].split(','), 'categoryId': '24'},
            'status': {'privacyStatus': 'public', 'selfDeclaredMadeForKids': False}}
    if seconds_left() > 120:  # YouTube publishes it itself at that moment
        meta['status'] = {'privacyStatus': 'private', 'publishAt': target().strftime('%Y-%m-%dT%H:%M:%SZ'), 'selfDeclaredMadeForKids': False}
    else:  # no future time: YT_PRIVACY decides (the batch upload sets it to private, so nothing goes public by accident)
        meta['status']['privacyStatus'] = E.get('YT_PRIVACY', 'public')
    h = {'Authorization': f'Bearer {at}'}
    r = requests.post('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
                      headers={**h, 'Content-Type': 'application/json'}, data=json.dumps(meta), timeout=120)
    print('YouTube session:', r.status_code, r.text[:300])
    r.raise_for_status()
    url = r.headers['Location']
    with open(E['YT_VIDEO'], 'rb') as fh:
        r = requests.put(url, headers={'Content-Type': 'video/mp4'}, data=fh, timeout=3600)
    r.raise_for_status()
    vid = r.json()['id']
    print('POSTED on YouTube: https://www.youtube.com/shorts/' + vid)
    try:  # the cover; needs a verified channel and a token scope that allows it, so a failure here does not fail the post
        with open(E['THUMB'], 'rb') as fh:
            t = requests.post(f'https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={vid}',
                              headers={**h, 'Content-Type': 'image/jpeg'}, data=fh, timeout=300)
        print('YouTube thumbnail:', t.status_code, t.text[:300])
    except Exception as ex:  # noqa: BLE001
        print('YouTube thumbnail failed:', ex)


for name, fn, want in (('Instagram', instagram, ('both', 'instagram', 'check')), ('YouTube', youtube, ('both', 'youtube', 'check'))):
    if PLAT not in want:
        continue
    try:
        fn(check_only=(PLAT == 'check'))
    except Exception as ex:  # noqa: BLE001
        print(f'{name} FAILED: {ex}')
        msg = str(ex).replace('\n', ' ')[:400]
        if getattr(ex, 'response', None) is not None:
            msg += ' | ' + ex.response.text.replace('\n', ' ')[:400]
        print(f'::error title={name} failed::{msg}')  # shows up as an annotation on the run
        errors.append(name)
    else:
        print(f'::notice title={name} OK::{PLAT}')
sys.exit(1 if errors else 0)
