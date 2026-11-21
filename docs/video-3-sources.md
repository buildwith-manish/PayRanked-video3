# Video 3: sources (for the pinned comment and the description)

Links marked (opened) were opened while preparing this file. The rest follow the same standard pattern: click each one before you post.
Data year: 2025 (decided). Rent, renter income and rent burden are Census ACS 2025 1-year; wages are BLS OEWS May 2025. Price levels stay BEA 2024 (the latest used in Video 2).

## 1. Pinned comment (copy and paste; plain text for YouTube)

SOURCES AND METHOD
Rent: U.S. Census Bureau, American Community Survey (ACS) 1-year estimates 2025, table B25064, median gross rent, for each metro area. https://data.census.gov/table/ACSDT1Y2025.B25064
Renter incomes and 1-bedroom / 2-bedroom rents: ACS 2025 1-year, tables B25119 and B25031.
Rent burden (share of renters paying 30% or more, and 50% or more, of income on rent): ACS 2025 1-year, table B25070. Shares are of renter households with a computed rent-to-income ratio. https://data.census.gov/table/ACSDT1Y2025.B25070
Wages: U.S. Bureau of Labor Statistics, Occupational Employment and Wage Statistics (OEWS), May 2025, median annual wage, all occupations, for each metro area. https://www.bls.gov/oes/
Price levels (used when I compare with the last video): U.S. Bureau of Economic Analysis, Regional Price Parities, 2024. https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area

OUR CALCULATIONS (not published figures)
Salary needed = monthly rent x 40 (= annual rent / 0.30, the common rule that rent should stay under 30% of gross income).
Gap = median wage minus salary needed.
Rent freedom day = rent as a share of the median wage x 365: the day of the year when a typical worker has earned a full year of rent.
Roommate case = the same rule with the rent split two ways.

READ THIS
One typical wage is one earner; median rent is for a whole household's home, so the gap overstates the problem for two-earner households. That is why I also show the renter-household view and the roommate case. All figures are gross (before tax). 30% is a guideline, not a law. This video is not financial advice.

Comment your city and your rent and I will work out your rent freedom day.

## 2. Full source list (for the description or a pinned reply)
| What | Source | Table or page | Link |
|---|---|---|---|
| Median gross rent, 10 metros | U.S. Census Bureau, ACS 1-year 2025 | B25064 | https://data.census.gov/table/ACSDT1Y2025.B25064 (opened) |
| Rent burden, 30%+ and 50%+ | U.S. Census Bureau, ACS 1-year 2025 | B25070 | https://data.census.gov/table/ACSDT1Y2025.B25070 (opened) |
| Renter median household income | U.S. Census Bureau, ACS 1-year 2025 | B25119 | https://data.census.gov/table/ACSDT1Y2025.B25119 |
| 1- and 2-bedroom median rent | U.S. Census Bureau, ACS 1-year 2025 | B25031 | https://data.census.gov/table/ACSDT1Y2025.B25031 |
| Data access | Census Bureau API (used to fetch the tables) | acs/acs1, year 2025 | https://api.census.gov/data/2025/acs/acs1.html |
| Median annual wage, all occupations | U.S. Bureau of Labor Statistics, OEWS May 2025 | metro area tables | https://www.bls.gov/oes/ (opened) |
| Price levels (Video 2 comparison, Atlanta twist) | U.S. Bureau of Economic Analysis, Regional Price Parities 2024 | metro area RPP | https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area |
| 30% rule | U.S. Department of Housing and Urban Development: households paying more than 30% of income on housing are "cost-burdened" | glossary / definitions | https://www.huduser.gov/ |

Metro areas (CBSA code): Houston 26420, Atlanta 12060, Philadelphia 37980, Dallas 19100, Phoenix 38060, Chicago 16980, Washington 47900, New York 35620, Los Angeles 31080, Miami 33100.

## 3. How a viewer can check a number (good for the comment replies)
1. data.census.gov, search the table ID (B25064), choose "Metro/Micro Statistical Area", the 2025 ACS 1-year, and the metro.
2. For wages: bls.gov/oes, the May 2025 metro table for that area, row "All Occupations", the median annual wage.
3. Our own numbers: needed salary = monthly rent x 40; rent freedom day = (12 x monthly rent / median annual wage) x 365.

## 4. Where every number sits in the repo (for you)
src/data/affordability.json (built by scripts/build_affordability.py, 2025) from src/data/acs_extras_2025.json and src/data/bls_oews_wages.json (BLS API, scripts/fetch_bls_wages.py); src/data/metros.json only supplies the rank and CBSA codes. The 2024 version is kept in src/data/affordability_2024.json.
