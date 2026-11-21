#!/usr/bin/env python3
"""
Build src/data/affordability.json for Video 3 (salary you need vs what people earn) from data already in the repo.
Data year 2025 (default; every figure from the same year):
  src/data/acs_extras_2025.json  rent (Census ACS 2025 1-year B25064), renter household income, 1BR/2BR rent, rent burden
  src/data/bls_oews_wages.json   median annual wage, all occupations (BLS OEWS May 2025, fetched from the BLS API by the Actions workflow)
  src/data/metros.json           only the buying-power rank and CBSA codes (Video 2's ranking, BEA price levels 2024)
Data year 2024 (python3 scripts/build_affordability.py 2024): the older vintage, written to src/data/affordability_2024.json:
  src/data/metros.json (rent ACS 2024, wage OEWS May 2024) + src/data/acs_extras.json
Every derived number is plain arithmetic on those two files, so the video's numbers can be rebuilt and checked any time:
    python3 scripts/build_affordability.py
"""
import datetime, json, math, pathlib, sys

YEAR = sys.argv[1] if len(sys.argv) > 1 else '2025'
assert YEAR in ('2024', '2025'), 'year must be 2024 or 2025'

ROOT = pathlib.Path(__file__).resolve().parent.parent
metros = json.loads((ROOT / 'src/data/metros.json').read_text())
metros = metros['metros'] if isinstance(metros, dict) else metros
acs = {m['name']: m for m in json.loads((ROOT / ('src/data/acs_extras_2025.json' if YEAR == '2025' else 'src/data/acs_extras.json')).read_text())['metros']}
bls = json.loads((ROOT / 'src/data/bls_oews_wages.json').read_text())['metros'] if YEAR == '2025' else {}

def date_of(day):  # day of a non-leap year
    return (datetime.date(2023, 1, 1) + datetime.timedelta(days=day - 1)).strftime('%b %d').replace(' 0', ' ')

rows = []
for m in metros:
    a = acs[m['name']]
    if YEAR == '2025':
        rent = round(a['medianGrossRent'])
        rent_moe = round(a['medianGrossRentMarginOfError'])
        wage = bls[m['name']]['median_annual_2025']
        h100 = bls[m['name']].get('median_hourly_2025_x100')
        wage_hourly = round(h100 / 100, 2) if h100 else round(wage / 2080, 2)   # BLS's own hourly median (fallback: annual / 2080)
        if wage is None or a['year'] != 2025:
            raise SystemExit(f"{m['name']}: missing May 2025 wage or ACS 2025 row")
    else:
        rent = m['census']['medianGrossRent']
        rent_moe = m['census']['marginOfError']
        wage = m['wage']['medianAnnual']
        wage_hourly = m['wage']['medianHourly']
        # safeguard: the rent in metros.json must equal the official ACS 2024 B25064 figure fetched by the workflow
        if a.get('medianGrossRent') is not None and round(a['medianGrossRent']) != rent:
            raise SystemExit(f"{m['name']}: metros.json rent {rent} != Census API {a['medianGrossRent']}")
    annual_rent = rent * 12
    need = rent * 40                        # annual rent / 0.30 = monthly rent x 12 / 0.30 = monthly rent x 40
    share = annual_rent / wage              # unrounded: the freedom day and the hours use this, not the rounded percent
    renter_income = a['renterMedianHouseholdIncome']
    rows.append({
        'name': m['name'], 'buyingPowerRank': m['rank'], 'cbsa': m['cbsa'],
        'medianGrossRentMonthly': rent, 'rentMarginOfError': rent_moe,
        'annualRent': annual_rent, 'medianWageAnnual': wage, 'medianWageHourly': wage_hourly,
        'rentSharePct': round(share * 100, 1),
        'neededSalary30pct': need, 'gap': wage - need, 'coveragePct': round(wage / need * 100),
        'rentTimes40': need,
        'rentFreedomDayOfYear': math.ceil(share * 365), 'rentFreedomDate': date_of(math.ceil(share * 365)),
        'monthsWorkedForRent': round(share * 12, 1), 'hoursPerWeekForRent': round(share * 40, 1),
        'roommateNeededSalary': need // 2, 'roommateGap': wage - need // 2,
        'renterMedianHouseholdIncome': round(renter_income),
        'medianRent1Bedroom': round(a['medianRent1Bedroom']), 'medianRent2Bedroom': round(a['medianRent2Bedroom']),
        'pctRentersPaying30Plus': a['pctRentersPaying30PlusPct'], 'pctRentersPaying50Plus': a['pctRentersPaying50PlusPct'],  # of renter units with a computable rent-to-income ratio (Census / HUD convention)
        'rentShareOfRenterHouseholdIncomePct': round(annual_rent / renter_income * 100, 1),
        'renterHouseholdGapAt30': round(renter_income - need),
    })

worst_first = sorted(rows, key=lambda r: r['gap'])
for i, r in enumerate(worst_first, 1):
    r['gapRankWorstFirst'] = i
    r['rankChangeVsBuyingPower'] = r['buyingPowerRank'] - (len(rows) + 1 - i)   # negative: looks worse once rent is set against the paycheck

out = {
    '_note': ('Rent, renter income, bedroom rents and rent burden: Census ACS 2025 1-year (src/data/acs_extras_2025.json); wages: BLS OEWS May 2025 (src/data/bls_oews_wages.json). ' if YEAR == '2025' else 'Rent and wages from src/data/metros.json (Census ACS 2024, BLS OEWS May 2024); renter income, bedroom rents and rent burden from src/data/acs_extras.json (Census ACS 2024 1-year via the Actions workflow). Derived numbers are our arithmetic (scripts/build_affordability.py).'),
    'method': {
        'rule': 'Housing is "affordable" when rent <= 30% of gross income (the common 30% guideline; HUD calls spending above it "cost-burdened"). neededSalary30pct = annual rent / 0.30 = monthly rent x 40.',
        'rentFreedomDay': 'rentSharePct/100 x 365, rounded up, from the unrounded share: the day of the year by which a typical worker has earned a full year of rent (non-leap calendar).',
        'hoursPerWeekForRent': 'rent share x a 40-hour week.',
        'roommate': 'rent split two ways, same 30% rule.',
    },
    'caveats': [
        'One earner vs a whole median unit: overstates the gap for two-earner or shared households (the roommate columns show that case).',
        'Median wage is across all occupations in the metro; median rent is for all renter-occupied units.',
        'Gross, pre-tax. Rent margins of error are in rentMarginOfError.',
        f'Data year {YEAR}.' + (' Rent: Census ACS 2025 1-year. Wage: BLS OEWS May 2025. Buying-power rank: Video 2 (BEA price levels 2024).' if YEAR == '2025' else ''),
        'rentShareOfRenterHouseholdIncomePct divides the median rent of all units by the median income of renter-occupied households; both are medians from the same table family but not the same households.',
    ],
    'metros': sorted(rows, key=lambda r: r['buyingPowerRank']),
}
OUTFILE = 'src/data/affordability.json' if YEAR == '2025' else 'src/data/affordability_2024.json'
(ROOT / OUTFILE).write_text(json.dumps(out, indent=2) + '\n')
print('wrote', OUTFILE)
for r in worst_first:
    print(f"{r['gapRankWorstFirst']:2d} {r['name']:13s} need ${r['neededSalary30pct']:>6,}  wage ${r['medianWageAnnual']:>6,}  gap {r['gap']:>8,}  freedom {r['rentFreedomDate']:>6s}  renter-household gap {r['renterHouseholdGapAt30']:>8,}  30%+ renters {r['pctRentersPaying30Plus']}%")
