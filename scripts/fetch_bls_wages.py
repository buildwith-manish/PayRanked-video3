#!/usr/bin/env python3
"""Fetch the all-occupations MEDIAN annual wage of the ten metros from the BLS public data API (OEWS, May 2024 and May 2025)
and compare it with src/data/affordability.json.

Why the API: bls.gov blocks file downloads from GitHub's servers (HTTP 403), but the public API answers.

Series id: OEUM + area (7 digits: 00 + 5-digit CBSA) + industry (000000 = all) + occupation (000000 = all) + data type (13 = annual median, 08 = hourly median).

    python scripts/fetch_bls_wages.py            # writes src/data/bls_oews_wages.json and prints a table
    BLS_API_KEY=... python scripts/fetch_bls_wages.py   # optional free key: more daily requests (not needed for ten series)

Exit code 1 if a May 2024 wage in affordability.json differs from BLS (so a wrong number never reaches the screen).
"""
import json, os, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AFF = ROOT / 'src/data/affordability.json'
OUT = ROOT / 'src/data/bls_oews_wages.json'
YEARS = ('2024', '2025')


def series_id(cbsa: str, datatype: str = '13') -> str:
    return f"OEUM{int(cbsa):07d}000000000000{datatype}"


def fetch(ids, start, end):
    key = os.environ.get('BLS_API_KEY')
    url = 'https://api.bls.gov/publicAPI/v2/timeseries/data/' if key else 'https://api.bls.gov/publicAPI/v1/timeseries/data/'
    body = {'seriesid': ids, 'startyear': start, 'endyear': end}
    if key:
        body['registrationkey'] = key
    req = urllib.request.Request(url, json.dumps(body).encode(), {'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=60) as r:
        d = json.load(r)
    if d.get('status') != 'REQUEST_SUCCEEDED':
        sys.exit(f"BLS API: {d.get('status')} {d.get('message')}")
    return d['Results']['series']


def parse(series):
    """-> {series_id: {year: value}}; OEWS has one annual value per year (period A01 = May of that year)."""
    out = {}
    for s in series:
        vals = {}
        for p in s['data']:
            if p['value'] not in ('-', '', None):
                vals[p['year']] = int(round(float(p['value'])))
                vals[p['year'] + 'x100'] = int(round(float(p['value']) * 100))   # keeps the cents of hourly wages
        out[s['seriesID']] = vals
    return out


def main():
    metros = json.load(open(AFF))['metros']
    metros = metros if isinstance(metros, list) else list(metros.values())
    ids = {m['name']: series_id(m['cbsa']) for m in metros}
    ids_h = {m['name']: series_id(m['cbsa'], '08') for m in metros}   # hourly median (BLS's own, not annual / 2080)
    got = parse(fetch(list(ids.values()) + list(ids_h.values()), YEARS[0], YEARS[-1]))
    result = {'source': 'BLS OEWS via api.bls.gov, series OEUM<CBSA>0000000000000013 (annual median, all occupations)', 'metros': {}}
    bad = 0
    print(f"{'metro':14} {'repo 2024':>10} {'BLS 2024':>10} {'BLS 2025':>10} {'change':>8}  status")
    for m in metros:
        v = got.get(ids[m['name']], {})
        w24, w25 = v.get('2024'), v.get('2025')
        repo = m['medianWageAnnual']
        status = 'MISSING' if w24 is None else ('ok' if w24 == repo else 'DIFFERS')
        if status != 'ok':
            bad += 1
        chg = f"{(w25 / w24 - 1) * 100:+.1f}%" if w24 and w25 else ''
        print(f"{m['name']:14} {repo:>10} {w24 if w24 is not None else '-':>10} {w25 if w25 is not None else '-':>10} {chg:>8}  {status}")
        h = got.get(ids_h[m['name']], {})
        result['metros'][m['name']] = {'cbsa': m['cbsa'], 'series': ids[m['name']], 'series_hourly': ids_h[m['name']], 'median_annual_2024': w24, 'median_annual_2025': w25, 'median_hourly_2025_x100': h.get('2025x100')}
    OUT.write_text(json.dumps(result, indent=2) + '\n')
    print(f"wrote {OUT.relative_to(ROOT)}")
    if bad:
        sys.exit(f"{bad} metro(s) do not match BLS for May 2024: do NOT use those wages on screen until fixed")


if __name__ == '__main__':
    main()
