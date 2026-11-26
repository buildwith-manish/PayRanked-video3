# Video 4 research notes (as of 2026-11-26)

## Confirmed
- Dependent Care FSA limit 2026: $7,500 (MFS $3,750), up from $5,000 (SHRM).
- FSA dollars reduce expenses that count toward the Child and Dependent Care Credit. Expense caps still $3,000 (one child) / $6,000 (two+). From 2026 credit rates are higher for lower/middle incomes; credit is nonrefundable (Tax Policy Center).
- FSA benefits mostly higher earners; roughly under half of workers have access.
- 7% benchmark: final rule published May 12, 2026, effective Jul 13, 2026, removes the mandatory 7% copay cap (HHS: 2011 data outdated) (Federal Register). Script's 7% section is outdated.

## Childcare price source (not yet pulled)
- DOL Women's Bureau National Database of Childcare Prices (NDCP), county-level, by child age and center/home care, 2008-2022.
- Data file: https://www.dol.gov/sites/dolgov/files/WB/NDCP2022.xlsx (too large for the fetch tool; put a copy in data/video4/)
- Technical report: https://www.dol.gov/sites/dolgov/files/WB/National-Database-of-Childcare-Prices-Technical-Report.pdf
- API: https://dataportal.dol.gov/datasets/10278
- Data year is 2022, older than ACS 2025 rent/income; show both years or inflate with child-care CPI and say so.
- Many county values imputed from state market rate surveys; label as estimates. Covers 47 states: confirm all 10 places have values.
- Child Care Aware 2025 report is state-level only.

## Counties to pull (verify against Video 3 geography)
New York (New York, Kings, Queens, Bronx, Richmond), Los Angeles Co., Cook (Chicago), Harris (Houston), Maricopa (Phoenix), Philadelphia Co., Dallas Co., Fulton (Atlanta), Miami-Dade, District of Columbia.

## Money left after rent, before tax and childcare (repo's all-renter-household median income; NOT renters with kids)
Miami 3,144 | Houston 3,267 | Philadelphia 3,298 | Chicago 3,431 | Phoenix 3,598 | Atlanta 3,676 | Dallas 3,717 | New York 3,828 | Los Angeles 4,066 | Washington 5,029

## Decisions still open
- One household setup (children's ages, center vs home care) used in every city.
- Income for renter households with children (ACS) instead of all renters.

## To do
1. Put NDCP2022.xlsx in data/video4/ and pull the 10 counties.
2. Compute money left; test whether price rank vs money-left rank really flips.
3. FSA example with the family's real bracket; check IRS Pub 503 / Form 2441.

## Result of first data pass (money left, before tax)
Worst to best: Washington $1,205 · Chicago $1,405 · New York $1,406 · Philadelphia $1,435 (2020 prices) · Phoenix $1,518 · Miami $1,606 · Houston $1,742 · Los Angeles $1,978 · Atlanta $2,012 · Dallas $2,118.
Daycare price rank (1 = priciest): DC 1, New York 2, Los Angeles 3, Phoenix 4, Chicago 5, Philadelphia 6, Atlanta 7, Dallas 8, Miami 9, Houston 10.

**The scripted twist does not hold at the top**: Washington is worst on both lists. Real mismatches are in the middle: Los Angeles is 3rd priciest for daycare but 8th worst on money left; Chicago is 5th priciest but 2nd worst; Miami is 9th priciest but 6th worst (rent). Rewrite the twist around those, or use rent vs daycare. Daycare exceeds rent in DC, Chicago, New York, Philadelphia and Phoenix.

## Inflation test (2022 -> 2025 prices)
Method: NDCP weekly prices adjusted with the national BLS "Day care and preschool" CPI, annual average % change: 2021 1.88, 2022 3.95, 2023 5.64, 2024 5.35, 2025 5.32 (values read from in2013dollars.com, which republishes BLS data; one other site, officialdata.org, shows 5.13 for 2025, so check against BLS series CUUR0000SEEB03 before recording). Factors: 2022->2025 = 1.172; Philadelphia 2020->2025 = 1.241. National index, not local.
Result (money left, 2025 prices, before tax): Washington $547 · Philadelphia $985 · New York $989 · Chicago $1,056 · Phoenix $1,160 · Miami $1,341 · Houston $1,480 · Los Angeles $1,617 · Atlanta $1,726 · Dallas $1,843.
- Order is unchanged for 8 of 10 cities. Only Philadelphia moves (4th -> 2nd worst), because it is the one city adjusted from 2020. Treat its position as the least certain.
- Daycare for two kids exceeds rent in 9 of 10 cities (all except Miami). Washington: 207% of rent.
- Files: data/video4/video4_money_left_cpi2025.csv
