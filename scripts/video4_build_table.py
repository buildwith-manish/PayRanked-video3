"""Rebuild data/video4/video4_final_table.csv from raw inputs (run from the repo root):

    python3 scripts/video4_build_table.py          # rebuild and compare to the committed table (no writes)
    python3 scripts/video4_build_table.py --write  # rebuild and overwrite the final table

The committed table was produced with slightly different income rounding, so 13 of 150 cells differ by $1 and
the check allows $1 on money columns; all ranks must match exactly.

Inputs (all in the repo):
  data/video4/ndcp_10_metros_2018_2022.csv      DOL NDCP county rows (center + family-home weekly prices)
  data/video4/bls_cuur0000seeb03_2016_2026.xlsx BLS day-care CPI, for the 2020/2022 -> 2025 price factors
  data/video4/pums_renter_kids_income.csv       Census PUMS 2024 medians (renter households, child under 6)
  src/data/acs_extras_2025.json                 ACS 2025 rent and renter median income per metro

Method: household of two parents, infant + preschooler, center care; married filing jointly, 2026 federal rules,
two children, no state tax, no EITC, no health insurance. Income = PUMS 2024 median x (ACS 2025 / ACS 2024 renter income).
"""
import json, sys
import pandas as pd

CHECK = '--write' not in sys.argv
V4 = 'data/video4/'
FINAL = V4 + 'video4_final_table.csv'

# ---- 1. CPI factors from the BLS export (annual average of available months) ----
cpi = pd.read_excel(V4 + 'bls_cuur0000seeb03_2016_2026.xlsx', header=None, skiprows=12).iloc[:, :13]
cpi.columns = ['Year'] + list(range(1, 13))
cpi = cpi[pd.to_numeric(cpi.Year, errors='coerce').notna()].copy()
cpi['Year'] = cpi.Year.astype(int)
avg = {int(r.Year): pd.to_numeric(r.iloc[1:13], errors='coerce').mean() for _, r in cpi.iterrows()}  # Oct 2025 blank -> 11 months
F = {2022: avg[2025] / avg[2022], 2020: avg[2025] / avg[2020]}

# ---- 2. NDCP prices (2022; Philadelphia has none for 2021-22, so its 2020 row is used) ----
nd = pd.read_csv(V4 + 'ndcp_10_metros_2018_2022.csv')
CITY_COUNTY = {'Washington': 11001, 'New York': 36005, 'Los Angeles': 6037, 'Chicago': 17031, 'Dallas': 48113,
               'Houston': 48201, 'Philadelphia': 42101, 'Atlanta': 13121, 'Miami': 12086, 'Phoenix': 4013}
rows = []
for city, fips in CITY_COUNTY.items():
    yr = 2020 if city == 'Philadelphia' else 2022
    r = nd[(nd.COUNTY_FIPS_CODE == fips) & (nd.STUDYYEAR == yr)].iloc[0]
    rows.append(dict(city=city, ndcp_year=yr, cpi_factor=F[yr], infant_center_weekly=r.MCINFANT, preschool_center_weekly=r.MCPRESCHOOL,
                     home_infant_weekly=r.MFCCINFANT, home_preschool_weekly=r.MFCCPRESCHOOL))
d = pd.DataFrame(rows)

# ---- 3. Income: PUMS 2024 child-under-6 renter median, scaled to 2025 with each metro's own ACS growth ----
pums = pd.read_csv(V4 + 'pums_renter_kids_income.csv').set_index('city')
acs = {m['name']: m for m in json.load(open('src/data/acs_extras_2025.json'))['metros']}
d['rent_monthly'] = d.city.map(lambda c: acs[c]['medianGrossRent'])
growth = d.city.map(lambda c: acs[c]['renterMedianHouseholdIncome'] / pums.loc[c, 'acs_table_median_renter'])
d['income_annual'] = (d.city.map(pums.median_renter_child_under6) * growth).round()
d['income_monthly'] = (d.income_annual / 12).round()
d['median_renter_income'] = d.income_annual

# ---- 4. Daycare, home care, money left (before tax) ----
rk = lambda s, asc=True: s.rank(ascending=asc, method='min').astype(int)
d['daycare_monthly'] = ((d.infant_center_weekly + d.preschool_center_weekly) * 52 / 12).round()
d['daycare_monthly_2025'] = (d.daycare_monthly * d.cpi_factor).round()
d['daycare_pct_of_rent_2025'] = (d.daycare_monthly_2025 / d.rent_monthly * 100).round(1)
d['money_left_2025'] = d.income_monthly - d.rent_monthly - d.daycare_monthly_2025
d['rank_price_2025'] = rk(d.daycare_monthly_2025, False)
d['rank_left_2025'] = rk(d.money_left_2025)
d['home_monthly_2025'] = ((d.home_infant_weekly + d.home_preschool_weekly) * 52 / 12 * d.cpi_factor).round()
d['home_saving_monthly'] = d.daycare_monthly_2025 - d.home_monthly_2025
d['money_left_home_care'] = d.money_left_2025 + d.home_saving_monthly
d['income_needed_50pct'] = ((d.rent_monthly + d.daycare_monthly_2025) * 24 / 100).round() * 100
d['needed_vs_median_x'] = (d.income_needed_50pct / d.median_renter_income).round(2)

# ---- 5. Tax: 2026, married filing jointly, two children ----
STD = 32200
BR = [(24800, .10), (100800, .12), (211400, .22), (403550, .24)]   # 2026 MFJ brackets (IRS Rev. Proc. 2025-32)
CTC, ACTC_MAX, N = 2200, 1700, 2
def fed_tax(inc):
    ti = max(inc - STD, 0); assert ti < BR[-1][0], 'income above modelled brackets'
    tax, lo = 0.0, 0
    for hi, rate in BR:
        tax += (min(ti, hi) - lo) * rate if ti > lo else 0; lo = hi
    nonref = min(tax, CTC * N)
    refundable = min(CTC * N - nonref, ACTC_MAX * N, max(0.15 * (inc - 2500), 0))
    return round(tax - nonref - refundable)
d['fed_tax_annual'] = d.income_annual.map(fed_tax)
d['fica_annual'] = (d.income_annual * 0.0765).round()
d['takehome_monthly'] = ((d.income_annual - d.fed_tax_annual - d.fica_annual) / 12).round()
d['money_left_after_tax'] = d.takehome_monthly - d.rent_monthly - d.daycare_monthly_2025
d['rank_left_after_tax'] = rk(d.money_left_after_tax)

cols = ['city', 'rent_monthly', 'daycare_monthly_2025', 'daycare_pct_of_rent_2025', 'rank_price_2025', 'money_left_2025', 'rank_left_2025',
        'home_saving_monthly', 'money_left_home_care', 'fed_tax_annual', 'fica_annual', 'takehome_monthly', 'money_left_after_tax',
        'income_needed_50pct', 'needed_vs_median_x', 'rank_left_after_tax']
out = d.sort_values('rank_left_2025')[cols].reset_index(drop=True)
if CHECK:
    old = pd.read_csv(FINAL).set_index('city'); new = out.set_index('city').loc[old.index]
    bad = False
    for c in cols[1:]:
        diff = (old[c] - new[c]).abs()
        tol = 0 if c.startswith('rank') else 1.01
        if (diff > tol).any(): bad = True; print('MISMATCH', c, dict(diff[diff > tol]))
    print('OK: rebuilt table matches committed table (money within $1, ranks exact)' if not bad else 'FAILED')
    sys.exit(1 if bad else 0)
out.to_csv(FINAL, index=False); print(out.to_string())
