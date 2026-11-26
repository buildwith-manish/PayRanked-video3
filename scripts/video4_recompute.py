"""Recompute Video 4 CPI-adjusted columns from the BLS day-care CPI (CUUR0000SEEB03).
Annual average = mean of available months (Oct 2025 not collected -> 11-month average).
Usage: python3 scripts/video4_recompute.py [--old]   (--old reproduces the previous factors as a check)"""
import sys, pandas as pd
OLD = '--old' in sys.argv
F22, F20 = (1.17212460568, 1.241329889923322) if OLD else (386.417/330.305, 386.417/311.887)
# annual averages computed from monthly values in the BLS SeriesReport (2020: 311.887, 2022: 330.305, 2025: 386.417)
p = 'data/video4/video4_final_table.csv'
d = pd.read_csv(p)
rk = lambda s, asc=True: s.rank(ascending=asc, method='min').astype(int)
d['cpi_factor'] = d.ndcp_year.map({2022: F22, 2020: F20})
wk_c = d.infant_center_weekly + d.preschool_center_weekly
wk_h = d.home_infant_weekly + d.home_preschool_weekly
d['daycare_monthly_2025'] = (d.daycare_monthly*d.cpi_factor).round()
d['money_left_2025'] = d.income_monthly - d.rent_monthly - d.daycare_monthly_2025
d['daycare_pct_of_rent_2025'] = (d.daycare_monthly_2025/d.rent_monthly*100).round(1)
d['rank_left_2025'] = rk(d.money_left_2025)
d['rank_price_2025'] = rk(d.daycare_monthly_2025, False)
d['home_monthly_2025'] = (wk_h*52/12*d.cpi_factor).round()
d['home_saving_monthly'] = d.daycare_monthly_2025 - d.home_monthly_2025
d['home_saving_pct'] = (d.home_saving_monthly/d.daycare_monthly_2025*100).round(1)
d['money_left_home_care'] = d.money_left_2025 + d.home_saving_monthly
d['income_needed_50pct'] = ((d.rent_monthly+d.daycare_monthly_2025)*24/100).round()*100
d['needed_vs_median_x'] = (d.income_needed_50pct/d.median_renter_income).round(2)
d['rent_plus_daycare_pct_income'] = ((d.rent_monthly+d.daycare_monthly_2025)/d.income_monthly*100).round(1)
d['money_left_after_tax'] = d.takehome_monthly - d.rent_monthly - d.daycare_monthly_2025
if OLD:
    o = pd.read_csv(p)
    for c in ['daycare_monthly_2025','money_left_2025','daycare_pct_of_rent_2025','rank_left_2025','rank_price_2025','home_monthly_2025','home_saving_monthly','home_saving_pct','money_left_home_care','income_needed_50pct','needed_vs_median_x','rent_plus_daycare_pct_income','money_left_after_tax']:
        bad = (o[c]-d[c]).abs() > 0.51
        print(c, 'MISMATCH' if bad.any() else 'ok', list(o.city[bad]))
else:
    o = pd.read_csv(p)
    d.to_csv(p, index=False)
    d[['city','ndcp_year','cpi_factor','daycare_monthly_2025','money_left_2025','rank_left_2025','daycare_pct_of_rent_2025','rank_price_2025']].assign(
        rank_left_2022=d.rank_left_2022, ndcp_weekly_note='').drop(columns='ndcp_weekly_note').to_csv('data/video4/video4_money_left_cpi2025.csv', index=False)
    pd.set_option('display.width',250)
    cmp = pd.DataFrame({'city':d.city,'daycare_old':o.daycare_monthly_2025,'daycare_new':d.daycare_monthly_2025,'left_old':o.money_left_2025,'left_new':d.money_left_2025,'rank':d.rank_left_2025,
        'home_sav_old':o.home_saving_monthly,'home_sav_new':d.home_saving_monthly,'need_old':o.income_needed_50pct,'need_new':d.income_needed_50pct,'aftertax_old':o.money_left_after_tax,'aftertax_new':d.money_left_after_tax,'pct_rent_new':d.daycare_pct_of_rent_2025})
    print(cmp.to_string())
