# Video 4 data (childcare)

Household: one infant + one preschooler, center-based care, same in every city.

## Files
- `ndcp_10_metros_2018_2022.csv` – raw rows from DOL NDCP2022.xlsx for the 10 principal counties (2018–2022). Columns kept: median center-based weekly price (MC*) and family-home price (MFCC*) for infant/toddler/preschool, plus NDCP flag columns (not interpreted here; see the NDCP technical guide).
- `video4_money_left.csv` – money left per month = renter median household income/12 (ACS 2025, from `src/data/acs_extras_2025.json`) − median gross rent (ACS 2025) − daycare. Daycare = (infant + preschool weekly center price) × 52 / 12. Before taxes.

## Counties used
New York = Bronx, Kings, New York, Queens, Richmond (NDCP gives all five the same values) · Los Angeles = Los Angeles · Chicago = Cook · Dallas = Dallas · Houston = Harris · Washington = District of Columbia · Philadelphia = Philadelphia · Atlanta = Fulton · Miami = Miami-Dade · Phoenix = Maricopa.

## Known gaps and mismatches (say on screen)
1. **Philadelphia has no NDCP value for 2021 or 2022** (Pennsylvania is blank both years). 2020 is used (infant $235, preschool $195 per week). Other cities use 2022.
2. Childcare is 2022 (county); rent and income are ACS 2025 (metro area). Year and geography differ. Optionally inflate with BLS CPI "Day care and preschool".
3. Income is the median of **all renter households**, not renter households with children.
4. NDCP county values are partly estimated; the five NYC counties are identical.
