#!/usr/bin/env python3
"""
Fetch the extra Census numbers the affordability video can use, for the 10 PayRanked metros, straight from the official ACS 1-year 2024 API
and write them to src/data/acs_extras.json. It runs in GitHub Actions (see .github/workflows/fetch-acs-extras.yml) or locally:
    CENSUS_API_KEY=xxxx python3 scripts/fetch_acs_extras.py      (a free key is REQUIRED: https://api.census.gov/data/key_signup.html)

Every number in the output comes straight from the API response; nothing is estimated. Check a city or two against https://data.census.gov
before using the numbers on screen.

Tables used (ACS 1-year, 2024):
  B25064_001E/M  median gross rent, all renter-occupied units (the rent the video uses), with its margin of error
  B25119_003E  median household income of RENTER-occupied households   (the fair comparison for rent, not one worker's wage)
  B19013_001E  median household income, all households
  B25031_003E  median gross rent, 1-bedroom units
  B25031_004E  median gross rent, 2-bedroom units
  B25070_001E  renter-occupied units (rent-burden universe)
  B25070_011E  "not computed" units (no rent paid, or no income / a net loss): left OUT of the denominator of the burden shares,
               the Census / HUD convention for "cost-burdened" (dividing by B25070_001E understates every share by about 5-6%)
  B25070_007E..010E  renters spending 30-34.9%, 35-39.9%, 40-49.9%, 50%+ of income on rent
"""
import json, os, sys, urllib.error, urllib.parse, urllib.request

YEAR = int(os.environ.get("ACS_YEAR", "2024"))  # the Actions workflow passes its "year" input here
OUT = "src/data/acs_extras.json" if YEAR == 2024 else f"src/data/acs_extras_{YEAR}.json"  # 2024 keeps its original file name
VARS = ["B25064_001E", "B25064_001M", "B25119_003E", "B19013_001E", "B25031_003E", "B25031_004E", "B25070_001E", "B25070_007E", "B25070_008E", "B25070_009E", "B25070_010E", "B25070_011E"]
GEO = "metropolitan statistical area/micropolitan statistical area"

# the same ten metros (and CBSA codes) as src/data/metros.json on the video branches
metros = [
    {"name": "Houston", "cbsa": 26420}, {"name": "Atlanta", "cbsa": 12060}, {"name": "Philadelphia", "cbsa": 37980},
    {"name": "Dallas", "cbsa": 19100}, {"name": "Phoenix", "cbsa": 38060}, {"name": "Chicago", "cbsa": 16980},
    {"name": "Washington", "cbsa": 47900}, {"name": "New York", "cbsa": 35620}, {"name": "Los Angeles", "cbsa": 31080},
    {"name": "Miami", "cbsa": 33100},
]
codes = ",".join(str(m["cbsa"]) for m in metros)
params = {"get": "NAME," + ",".join(VARS), "for": f"{GEO}:{codes}"}
if not os.environ.get("CENSUS_API_KEY"):
    # the Census API now answers keyless requests with an HTML "Missing Key" page
    sys.exit("CENSUS_API_KEY is not set. Get a free key at https://api.census.gov/data/key_signup.html (it is emailed to you), then add it as a repository secret named CENSUS_API_KEY (Settings > Secrets and variables > Actions) and run this workflow again.")
params["key"] = os.environ["CENSUS_API_KEY"]
url = f"https://api.census.gov/data/{YEAR}/acs/acs1?" + urllib.parse.urlencode(params, quote_via=urllib.parse.quote, safe=",:/")
try:
    with urllib.request.urlopen(url, timeout=60) as r:
        status, body = r.status, r.read().decode(errors="replace")
except urllib.error.HTTPError as e:
    sys.exit(f"Census API error {e.code}: {e.read().decode(errors='replace')[:500]}\nURL: {url}")
try:
    rows = json.loads(body)
except json.JSONDecodeError:
    sys.exit(f"Census API answered HTTP {status} but not with JSON: {body[:500]!r}\nURL: {url}")
head, data = rows[0], rows[1:]
by_cbsa = {int(row[head.index(GEO)]): dict(zip(head, row)) for row in data}

def num(v):
    try:
        x = float(v)
        return None if x < 0 else x  # the Census uses large negative codes for "not available"
    except (TypeError, ValueError):
        return None

out = []
for m in metros:
    r = by_cbsa.get(m["cbsa"])
    if not r:
        print(f"MISSING {m['name']} ({m['cbsa']}) in the API response", file=sys.stderr)
        continue
    renters = num(r["B25070_001E"])
    not_computed = num(r["B25070_011E"])
    computable = renters - not_computed if renters is not None and not_computed is not None else None
    burdened = sum(num(r[k]) or 0 for k in ("B25070_007E", "B25070_008E", "B25070_009E", "B25070_010E"))
    severe = num(r["B25070_010E"])
    out.append({
        "name": m["name"], "cbsa": m["cbsa"], "acsName": r["NAME"], "year": YEAR,
        "renterMedianHouseholdIncome": num(r["B25119_003E"]),
        "medianGrossRent": num(r["B25064_001E"]),
        "medianGrossRentMarginOfError": num(r["B25064_001M"]),
        "allMedianHouseholdIncome": num(r["B19013_001E"]),
        "medianRent1Bedroom": num(r["B25031_003E"]),
        "medianRent2Bedroom": num(r["B25031_004E"]),
        "renterHouseholds": renters,
        "renterHouseholdsNotComputed": not_computed,
        "renterHouseholdsComputable": computable,
        "pctRentersPaying30PlusPct": round(100 * burdened / computable, 1) if computable else None,
        "pctRentersPaying50PlusPct": round(100 * severe / computable, 1) if computable and severe is not None else None,
    })
os.makedirs("src/data", exist_ok=True)
json.dump({"source": f"U.S. Census Bureau, ACS {YEAR} 1-year estimates (api.census.gov)", "metros": out}, open(OUT, "w"), indent=2)
print(f"{'metro':<14}{'renter HH income':>18}{'1BR rent':>10}{'30%+ burdened':>15}{'50%+ burdened':>15}")
for o in out:
    print(f"{o['name']:<14}{o['renterMedianHouseholdIncome'] or 0:>18,.0f}{o['medianRent1Bedroom'] or 0:>10,.0f}{o['pctRentersPaying30PlusPct'] or 0:>14}%{o['pctRentersPaying50PlusPct'] or 0:>14}%")
