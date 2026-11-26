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
