#!/usr/bin/env python3
"""
Video 4: median income of RENTER households WITH A CHILD UNDER 6, for the 10 PayRanked metros, from ACS 1-year PUMS (Census API).
Runs in GitHub Actions (.github/workflows/fetch-pums-renter-kids.yml) or locally:
    CENSUS_API_KEY=xxxx python3 scripts/fetch_pums_renter_kids.py
Env: PUMS_YEAR (default 2025; if that year is not published it falls back to the year before and says so)

Steps
 1. Pull PUMS household rows per state (SPORDER=1, TEN=3 renters), keep TYPEHUGQ=1 (regular households).
 2. Map each 2020 PUMA to a metro (CBSA): county->CBSA from the Census delineation file, PUMA->county from the Census 2020
    relationship file; a PUMA belongs to a metro if >= 50% of its land area is in that metro's counties.
    To use your own crosswalk (for example from Geocorr), commit a CSV with columns state,puma,cbsa and set PUMA_CBSA_CSV=path.
 3. Weighted median of HINCP*ADJINC/1e6 with WGTP weights, for (a) all renter households and (b) renter households with a child
    under 6 (HUPAC 1 or 2), and also (c) with any child (HUPAC 1-3).
 4. CHECK: (a) should be close to the ACS table B25119_003E in src/data/acs_extras_2025.json. The script prints the gap.
Outputs: data/video4/pums_renter_kids_income.csv and .json, plus data/video4/pums_puma_assignments.csv (so you can audit the geography).
Verify variable codes against the PUMS data dictionary for the year used: HUPAC 1 = under 6 only, 2 = under 6 and 6-17, 3 = 6-17 only, 4 = none.
"""
import csv, io, json, os, sys, urllib.error, urllib.parse, urllib.request, zipfile

KEY = os.environ.get("CENSUS_API_KEY")
if not KEY:
    sys.exit("CENSUS_API_KEY is not set (repo secret, Settings > Secrets and variables > Actions).")
YEAR = int(os.environ.get("PUMS_YEAR") or 2025)
OUTDIR = "data/video4"

# metro -> CBSA (same ten as src/data/metros.json)
METROS = {"Houston": 26420, "Atlanta": 12060, "Philadelphia": 37980, "Dallas": 19100, "Phoenix": 38060,
          "Chicago": 16980, "Washington": 47900, "New York": 35620, "Los Angeles": 31080, "Miami": 33100}
CBSA_NAME = {v: k for k, v in METROS.items()}
# states that contain counties of these metros
STATES = ["04", "06", "10", "11", "12", "13", "17", "18", "24", "34", "36", "42", "48", "51", "54", "55"]

def get(url, binary=False, timeout=120):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (video4 data script)"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        b = r.read()
    return b if binary else b.decode("utf-8", errors="replace")

# ---------- 1. PUMS ----------
VARS = ["SERIALNO", "SPORDER", "HINCP", "ADJINC", "WGTP", "TEN", "HUPAC", "TYPEHUGQ"]

def pums_state(year, st):
    q = {"get": ",".join(VARS), "for": "public use microdata area:*", "in": f"state:{st}", "SPORDER": "1", "TEN": "3", "key": KEY}
    url = f"https://api.census.gov/data/{year}/acs/acs1/pums?" + urllib.parse.urlencode(q, quote_via=urllib.parse.quote, safe=",:*")
    body = get(url)
    try:
        rows = json.loads(body)
    except json.JSONDecodeError:
        raise RuntimeError(f"not JSON from Census ({body[:300]!r}) for {url.split('&key=')[0]}")
    head = rows[0]
    return [dict(zip(head, r)) for r in rows[1:]]

def load_pums():
    global YEAR
    for year in (YEAR, YEAR - 1):
        try:
            out = {}
            for st in STATES:
                out[st] = pums_state(year, st)
                print(f"PUMS {year} state {st}: {len(out[st])} renter household rows", flush=True)
            YEAR = year
            return out
        except urllib.error.HTTPError as e:
            print(f"PUMS {year} not available (HTTP {e.code}: {e.read().decode(errors='replace')[:200]})", flush=True)
            if year != YEAR:
                raise
            print(f"Falling back to {year - 1}. SAY THIS ON SCREEN if you use it.", flush=True)
    sys.exit("No PUMS year worked.")

# ---------- 2. PUMA -> metro ----------
DELIN_URLS = [
    "https://www2.census.gov/programs-surveys/metro-micro/geographies/reference-files/2023/delineation-files/list1_2023.xlsx",
    "https://www2.census.gov/programs-surveys/metro-micro/geographies/reference-files/2020/delineation-files/list1_2020.xls",
]
REL_BASE = "https://www2.census.gov/geo/docs/maps-data/data/rel2020/"
REL_URLS = [  # guesses; the script also browses the directory listings below and prints what it finds
    REL_BASE + "puma520/tab20_puma520_county20_natl.txt",
    REL_BASE + "puma520/tab20_puma520_tract20_natl.txt",
    REL_BASE + "tract/tab20_tract20_puma520_natl.txt",
    REL_BASE + "county/tab20_county20_puma520_natl.txt",
]

def discover_rel_urls():
    import re
    found = []
    for d in ("", "puma520/", "tract/", "county/"):
        try:
            html = get(REL_BASE + d)
        except Exception as e:
            print(f"listing {REL_BASE + d} failed: {e}", flush=True); continue
        links = re.findall(r'href="([^"?]+)"', html)
        print(f"listing {d or '(root)'}: {links[:40]}", flush=True)
        for l in links:
            ll = l.lower()
            if "puma" in ll and ("county" in ll or "tract" in ll) and ll.endswith((".txt", ".csv")) and "natl" in ll:
                found.append(REL_BASE + d + l)
    return found

def county_to_cbsa():
    import openpyxl
    for u in DELIN_URLS:
        if not u.endswith(".xlsx"):
            continue
        try:
            wb = openpyxl.load_workbook(io.BytesIO(get(u, True)), read_only=True, data_only=True)
        except Exception as e:
            print(f"delineation file failed {u}: {e}", flush=True); continue
        rows = list(wb.active.iter_rows(values_only=True))
        hi = next(i for i, r in enumerate(rows) if r and any(str(c).strip() == "CBSA Code" for c in r if c))
        h = [str(c).strip() if c else "" for c in rows[hi]]
        ci, si, ki = h.index("CBSA Code"), h.index("FIPS State Code"), h.index("FIPS County Code")
        m = {}
        for r in rows[hi + 1:]:
            if r and r[ci] and r[si] and r[ki]:
                try:
                    m[str(r[si]).zfill(2) + str(r[ki]).zfill(3)] = int(r[ci])
                except ValueError:
                    pass
        print(f"delineation file ok: {len(m)} counties ({u})", flush=True)
        return m
    sys.exit("Could not download the CBSA delineation file. Commit a crosswalk CSV (state,puma,cbsa) and set PUMA_CBSA_CSV.")

def puma_to_cbsa():
    path = os.environ.get("PUMA_CBSA_CSV")
    if path:
        res = {}
        for r in csv.DictReader(open(path)):
            res[(r["state"].zfill(2), r["puma"].zfill(5))] = (int(r["cbsa"]), 1.0)
        print(f"crosswalk from {path}: {len(res)} PUMAs", flush=True)
        return res
    cmap = county_to_cbsa()
    text = None
    for u in REL_URLS + discover_rel_urls():
        try:
            text = get(u); print(f"relationship file ok ({u})", flush=True); break
        except Exception as e:
            print(f"relationship file failed {u}: {e}", flush=True)
    if text is None:
        sys.exit("Could not download the PUMA-county relationship file. Make a crosswalk with Geocorr (2020 PUMA -> CBSA), commit it as CSV state,puma,cbsa and set PUMA_CBSA_CSV.")
    delim = "|" if text.count("|") > text.count(",") else ","
    rd = csv.DictReader(io.StringIO(text.lstrip("\ufeff")), delimiter=delim)
    cols = [c.strip() for c in rd.fieldnames]
    up = {c.upper(): c for c in rd.fieldnames}
    pcol = next(up[c] for c in up if c.startswith("GEOID") and "PUMA" in c)
    ccol = next(up[c] for c in up if c.startswith("GEOID") and ("COUNTY" in c or "TRACT" in c))
    wcol = next((up[c] for c in up if "POP" in c and "PART" in c), None) or next((up[c] for c in up if c.startswith("AREALAND_PART")), None) or next(up[c] for c in up if "AREALAND_PART" in c or "AREALAND" in c)
    print(f"relationship columns: puma={pcol} county={ccol} weight={wcol}", flush=True)
    tot, inm = {}, {}
    for r in rd:
        try:
            g, c, w = r[pcol].strip(), r[ccol].strip(), float(r[wcol] or 0)
        except (ValueError, AttributeError):
            continue
        tot[g] = tot.get(g, 0) + w
        cb = cmap.get(c[:5])  # county FIPS (a tract GEOID starts with it)
        if cb in CBSA_NAME:
            inm.setdefault(g, {}).setdefault(cb, 0)
            inm[g][cb] += w
    res = {}
    for g, d in inm.items():
        cb, w = max(d.items(), key=lambda kv: kv[1])
        share = w / tot[g] if tot[g] else 0
        if share >= 0.5:
            res[(g[:2], g[2:].zfill(5))] = (cb, share)
    print(f"{len(res)} PUMAs assigned to the 10 metros", flush=True)
    return res

# ---------- 3. weighted median ----------
def wmedian(pairs):
    pairs = sorted(pairs)
    total = sum(w for _, w in pairs)
    acc = 0
    for v, w in pairs:
        acc += w
        if acc >= total / 2:
            return v
    return None

def main():
    pums = load_pums()
    xw = puma_to_cbsa()
    groups = {}  # (cbsa, kind) -> [(income, weight)]
    for st, rows in pums.items():
        for r in rows:
            key = (st, str(r.get("public use microdata area") or r.get("PUMA")).zfill(5))
            if key not in xw:
                continue
            try:
                if r["SPORDER"] != "1" or r["TEN"] != "3" or r["TYPEHUGQ"] != "1":
                    continue
                inc = float(r["HINCP"]) * float(r["ADJINC"]) / 1e6
                w = float(r["WGTP"]); hu = int(r["HUPAC"])
            except (TypeError, ValueError, KeyError):
                continue  # vacant / no income / not coded
            cb = xw[key][0]
            groups.setdefault((cb, "all"), []).append((inc, w))
            if hu in (1, 2, 3):
                groups.setdefault((cb, "any_child"), []).append((inc, w))
            if hu in (1, 2):
                groups.setdefault((cb, "under6"), []).append((inc, w))
    # validation vs ACS table
    acs = {}
    try:
        d = json.load(open("src/data/acs_extras_2025.json" if YEAR == 2025 else f"src/data/acs_extras{'' if YEAR == 2024 else '_' + str(YEAR)}.json"))
        for m in d["metros"]:
            acs[m["name"]] = m.get("renterMedianHouseholdIncome")
    except Exception as e:
        print(f"(no ACS table to check against: {e})")
    out = []
    for name, cb in METROS.items():
        a, k, c = groups.get((cb, "all"), []), groups.get((cb, "under6"), []), groups.get((cb, "any_child"), [])
        row = {"city": name, "cbsa": cb, "pums_year": YEAR,
               "median_renter_all": wmedian(a), "median_renter_child_under6": wmedian(k), "median_renter_any_child": wmedian(c),
               "n_all": len(a), "n_under6": len(k), "n_any_child": len(c),
               "weighted_hh_under6": round(sum(w for _, w in k)), "acs_table_median_renter": acs.get(name)}
        row["check_gap_pct"] = round(100 * (row["median_renter_all"] / acs[name] - 1), 1) if row["median_renter_all"] and acs.get(name) else None
        row["ratio_under6_to_all"] = round(row["median_renter_child_under6"] / row["median_renter_all"], 3) if row["median_renter_all"] and row["median_renter_child_under6"] else None
        row["noisy"] = row["n_under6"] < 400
        for f in ("median_renter_all", "median_renter_child_under6", "median_renter_any_child"):
            if row[f] is not None:
                row[f] = round(row[f])
        out.append(row)
    os.makedirs(OUTDIR, exist_ok=True)
    with open(f"{OUTDIR}/pums_renter_kids_income.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0].keys())); w.writeheader(); w.writerows(out)
    json.dump({"source": f"ACS {YEAR} 1-year PUMS via Census API; renter households, TYPEHUGQ=1, SPORDER=1; income = HINCP*ADJINC/1e6, weight WGTP", "metros": out},
              open(f"{OUTDIR}/pums_renter_kids_income.json", "w"), indent=1)
    with open(f"{OUTDIR}/pums_puma_assignments.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow(["state", "puma", "metro", "share_of_puma_in_metro_counties"])
        for (st, pu), (cb, sh) in sorted(xw.items()):
            w.writerow([st, pu, CBSA_NAME[cb], round(sh, 3)])
    print("\ncity | all renters | kids<6 | any kid | n<6 | gap vs ACS | ratio")
    for r in out:
        print(f"{r['city']:<13}| {r['median_renter_all']} | {r['median_renter_child_under6']} | {r['median_renter_any_child']} | {r['n_under6']}{' NOISY' if r['noisy'] else ''} | {r['check_gap_pct']}% | {r['ratio_under6_to_all']}")
    bad = [r["city"] for r in out if r["check_gap_pct"] is None or abs(r["check_gap_pct"]) > 5]
    if bad:
        print(f"\nWARNING: all-renter median differs from the ACS table by more than 5% (or is missing) for: {', '.join(bad)}. Check the PUMA assignment before using the numbers.")

if __name__ == "__main__":
    main()
