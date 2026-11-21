# Video 3: the salary you need vs what people earn

Working plan. Data year 2025 (decided): Census ACS 2025 1-year for rent, renter income, bedroom rents and rent burden; BLS OEWS May 2025 for wages (fetched from the BLS API by scripts/fetch_bls_wages.py). Numbers come from src/data/affordability.json, built by `python3 scripts/build_affordability.py` (the 2024 version is kept in src/data/affordability_2024.json). The voice-over draft is docs/video-3-script.md, the sources text for the pinned comment is docs/video-3-sources.md.

## 1. Verification status

| Figure | Status |
|---|---|
| Median annual and hourly wage, all occupations, May 2025 | From the BLS API for all ten metros. BLS hourly median x 2080 equals the annual median in every metro. Chicago $54,720 also matches an independent quote of BLS. |
| Median gross rent, renter income, 1BR/2BR rent (ACS 2025) | Straight from the Census API, and re-fetched on 19 Nov 2026 for Miami and Chicago: B25064 matches the separate DP04 profile table (DP04_0134E) exactly, and the 2024 values re-fetched match the old data (Miami $2,083, Chicago $1,469). Miami rent $2,151 (+/- $21), renter income $63,543 (+/- $2,063); Chicago rent $1,620 (+/- $20), renter income $60,616 (+/- $996). Same source (Census), two table products; a look at data.census.gov is still a good last check. |
| Rent burden, 30%+ and 50%+ (B25070) | Shares of renter households with a computed rent-to-income ratio (Census/HUD convention). |
| Chicago rent change | +10.3% vs ACS 2024 ($1,469): the largest jump of the ten; market-rent indexes show about +4 to +5%. Confirmed in the Census API for both years ($1,469 +/- $13 to $1,620 +/- $20, the same in tables B25064 and DP04): a $151 change against a combined margin of about $24, so it is a real survey change. It is far above market-rent indexes, so if you mention it say "Census survey median rent", not "rents rose 10%". |
| Everything derived (needed salary, gap, freedom day, hours, roommate case) | Our arithmetic, reproducible with the build script. |

## 2. Hook (decided)
Open on the worker gap: "Miami. The typical rent is $2,151 a month. You need $86,040 a year. The typical worker earns $48,640." The gap slams in red (-$37,400). Withhold: "In how many of these ten cities can the typical worker afford the typical rent?" (answer: none, all ten gaps are negative).

## 3. Structure (countdown from the smallest gap to the biggest, so the pain builds)
1. Cold open, about 35 s: Miami two bars, gap slam, the withheld question (Short 1).
2. The rule, about 40 s: monthly rent x 40 = the salary needed (annual rent / 0.30); the 30% line; "gross, one earner" said up front.
3. Cities, about 25 s each, one repeating beat: rent -> needed-salary bar rises to the 30% line -> wage bar -> red gap counts up -> rent freedom day calendar flips. Order (gap, freedom day): Chicago (-$10,080, May 10); Philadelphia (-$11,210, May 13); Houston (-$12,590, May 18); Washington (-$15,660, May 14); New York (-$15,850, May 18); Dallas (-$18,320, May 29); Atlanta (-$21,350, Jun 5); Phoenix (-$22,060, Jun 6); Los Angeles (-$30,950, Jun 20); Miami (-$37,400, Jul 13).
4. Fairness beat after New York (about 60 s): the burden stat, the renter-household view (all ten still negative; Washington only -$354), the roommate case (all ten positive; Miami only +$5,620).
5. Special beats: Atlanta is the twist (#2 for buying power in Video 2, fourth-worst gap); Houston and New York share May 18 (footnote: unrounded shares); Washington has the best wage and the near-even renter-household view; Los Angeles needs the highest salary ($86,800).
6. Close: "none of the ten", the saveable rule (monthly rent x 40), the freedom-day challenge ("comment your city and rent"), end screen.

Retention: a 2-second guess-the-gap pause with a ticking sound before two or three reveals; a new visual every 2 to 4 seconds; a re-hook every 60 to 90 seconds; a source line under every number.

## 4. Always on screen
Source line: Census ACS 2025 (rent, renter income, burden) and BLS OEWS May 2025 (wages); "our calculation" on every derived number; "one earner vs a whole household" near the gap; "gross, before tax"; "30% is a common guideline, not a law". Price levels from Video 2 are BEA 2024.

## 5. Components to build (the countdown engine, Shorts kit and source footer already exist)
- Needed-vs-earned bars with a 30% line and the red gap counter.
- Calendar flip for rent freedom day (day of year = rent share x 365, from the unrounded share).
- Roommate recalculation and renter-household comparison scene.
- One Short per city ("Rent freedom day: Miami is {mi['rentFreedomDate']}") using the ShortShell.

## 6. Table (2025)

| Metro | Rent/mo | Needed (rent x 40) | Median wage | Gap | Freedom day | Renter-household gap | Roommate gap | Renters 30%+ / 50%+ |
|---|---|---|---|---|---|---|---|---|
| Miami | $2,151 | $86,040 | $48,640 | -$37,400 | Jul 13 | -$22,497 | +$5,620 | 66.8% / 35.6% |
| Los Angeles | $2,170 | $86,800 | $55,850 | -$30,950 | Jun 20 | -$11,966 | +$12,450 | 56.7% / 30.1% |
| Phoenix | $1,836 | $73,440 | $51,380 | -$22,060 | Jun 6 | -$8,235 | +$14,660 | 55.5% / 26.5% |
| Atlanta | $1,813 | $72,520 | $51,170 | -$21,350 | Jun 5 | -$6,647 | +$14,910 | 53.9% / 26.6% |
| Dallas | $1,744 | $69,760 | $51,440 | -$18,320 | May 29 | -$4,223 | +$16,560 | 52.5% / 25.6% |
| New York | $1,932 | $77,280 | $61,430 | -$15,850 | May 18 | -$8,158 | +$22,790 | 52.7% / 29.0% |
| Washington | $2,168 | $86,720 | $71,060 | -$15,660 | May 14 | -$354 | +$27,700 | 48.6% / 23.1% |
| Houston | $1,550 | $62,000 | $49,410 | -$12,590 | May 18 | -$4,194 | +$18,410 | 52.9% / 26.9% |
| Philadelphia | $1,638 | $65,520 | $54,310 | -$11,210 | May 13 | -$6,283 | +$21,550 | 51.2% / 26.9% |
| Chicago | $1,620 | $64,800 | $54,720 | -$10,080 | May 10 | -$4,184 | +$22,320 | 51.0% / 27.1% |

Hourly wages are BLS's own hourly medians. The buying-power rank is Video 2's (BEA price levels 2024).


## Added beats (19 Nov), to reach 9 to 10 minutes without padding

Spoken script is now about 1,270 words (about 6,950 characters), about 8.5 minutes of speech at 150 words a minute, plus pauses, four chapter cards, intro and end card: about 9.5 minutes. Each beat answers a question the viewer would otherwise be left with.

| Beat | Question it answers | Data (src/data/affordability.json) | Visual to build |
|---|---|---|---|
| Richer fairness beat | "Isn't one wage unfair?" | renterMedianHouseholdIncome, renterHouseholdGapAt30, rentShareOfRenterHouseholdIncomePct | renter-household bars beside the single-wage bars |
| Halfway scoreboard | "Where are we?" (rhythm break) | gap | first five gaps stacked, next five taller in red |
| The ranking flip | "How does this fit Video 2?" | buyingPowerRank, gapRankWorstFirst, rankChangeVsBuyingPower | two ranked columns with connecting lines; Chicago +5, Atlanta -5, Houston -2, Los Angeles and Miami unchanged |
| The smaller-home test | "What if I rent smaller?" | medianRent1Bedroom x 40 vs medianWageAnnual | rent bars shrink to 1-bedroom, needed-salary line drops, wage bar still; no city clears (Chicago -$2,800 to Miami -$24,080) |
| Worked example (Dallas) | "How do I do this myself?" | Dallas rent, wage, rent freedom day | calculation builds line by line, ends on the May 29 calendar |

The 1-bedroom figures are the median rent of 1-bedroom units (ACS B25031), not of all homes; say so on screen. Chicago and Miami figures were cross-checked against the Census API on 19 Nov 2026.

### Update, script draft 2 (19 Nov)
The script is now generated by scripts/build_video3_script.py (numbers cannot drift from the data). Changes after review: stake-first cold open; the rule explained once; ten cities no longer share one sentence template (Chicago gets the full numbers as the model, the others get one idea each, rent/needed/wage are on screen); the ranking flip follows Atlanta directly; the smaller-home test moved into the fairness beat as the third of four views; Miami is followed straight by the close; one takeaway ("rent alone: none clear it; split it: all do"); monthly-shortfall lines added (Chicago $252, New York $396, Miami $935 a month). Spoken length about 1,100 words (about 5,900 characters), about 7.3 minutes of speech and about 8.5 minutes with pauses, chapter cards and end card (estimate). If you want 9+, add visual pauses (the "guess the gap" beats) rather than words.

### Update, script draft 2b (19 Nov): extra substance, not filler
Added: "nine of ten cities have more than half of renters over 30%" (Washington is the only one under, 49%); Miami's insight "third-highest rent, lowest pay of the ten" (Los Angeles and Washington pay more rent); the hourly view (needed about $41 an hour vs BLS median $23.39 in Miami; our calculation uses 2,080 paid hours); and "what it would take" (Chicago: rent -16% or pay +18%; Miami: rent -43% or pay +77%). All generated and asserted in scripts/build_video3_script.py. About 1,220 spoken words (about 6,550 characters), about 8.1 minutes of speech and, with your visual pauses, chapter cards and end card, roughly 9 minutes (estimate).

### Update, script draft 2c (19 Nov): review fixes
Cities 9 to 5 now each carry a comparison instead of a bare stat (Philadelphia vs Chicago, "twins" apart by $410 of wage and $18 of rent; Houston lowest rent but second-lowest wage; Dallas vs Houston, a $2,030 raise against $7,760 more salary needed; Phoenix 17 hours = more than two working days). Cold open says "on one paycheck"; the vague "not what you'd expect" is now "one of those views flips the result"; a closing "if you are choosing a city" framing line (no financial advice). Now about 1,340 spoken words (about 7,200 characters), about 8.9 minutes of speech, so roughly 9.5 to 10 minutes with pauses (estimate).

### Update, script draft 2d (19 Nov): human image
Cold open now includes a work-week strip (Monday morning to Wednesday afternoon = the 21 hours a typical Miami worker works for rent; 8-hour days assumed, rent is 53.1% of gross pay) and the Miami section calls back to it. Chicago's rent-share figure moved to the screen. About 1,370 spoken words, about 9.1 minutes of speech.
