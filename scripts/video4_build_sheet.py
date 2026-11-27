"""Build the free viewer calculator (xlsx) from the same raw inputs as video4_build_table.py.

    python3 scripts/video4_build_sheet.py   ->  data/video4/free_sheet/PayRanked_Daycare_Calculator.xlsx

City inputs (rent, daycare, income) come from the build script; everything else in the workbook is live formulas, so it
recalculates when a viewer types their own numbers. After building, run LibreOffice recalc so cached values exist."""
import sys, os
sys.argv = [sys.argv[0], '--write']
ns = {}
src = open('scripts/video4_build_table.py').read().split("cols = [")[0]
exec(src, ns)
d = ns['d'].copy()
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation

AR = 'Arial'
f_title = Font(name=AR, size=16, bold=True); f_h = Font(name=AR, size=11, bold=True, color='FFFFFF')
f_b = Font(name=AR, size=10); f_bold = Font(name=AR, size=10, bold=True); f_in = Font(name=AR, size=10, color='0000FF')
f_note = Font(name=AR, size=9, italic=True, color='595959'); f_big = Font(name=AR, size=14, bold=True)
fill_h = PatternFill('solid', fgColor='1F3A5F'); fill_in = PatternFill('solid', fgColor='FFFF00'); fill_out = PatternFill('solid', fgColor='EAF1FB')
thin = Side(style='thin', color='BFBFBF'); box = Border(left=thin, right=thin, top=thin, bottom=thin)
USD = '$#,##0;[Red]($#,##0);-'; PCT = '0%'
wb = Workbook(); calc = wb.active; calc.title = 'Calculator'
cit = wb.create_sheet('Cities'); asm = wb.create_sheet('Assumptions and sources')

# ---------------- Assumptions ----------------
A = asm
A['A1'] = 'Assumptions and sources'; A['A1'].font = f_title
rows = [('Standard deduction, married filing jointly, 2026', 32200, USD, 'IRS (2026 inflation adjustments)'),
        ('Child tax credit per child, 2026', 2200, USD, 'IRS; confirmed by several sources'),
        ('Refundable portion per child (ACTC), 2026', 1700, USD, 'IRS; 2026 per draft instructions as reported by CBPP and Kiplinger'),
        ('Children in the tax calculation', 2, '0', 'Model assumption: an infant and a preschooler (two kids)'),
        ('Payroll tax rate (Social Security + Medicare, employee share)', 0.0765, '0.00%', 'Statutory 6.2% + 1.45%'),
        ('Earned income threshold for refundable credit', 2500, USD, 'IRS: 15% of earned income above $2,500'),
        ('Refundable credit phase-in rate', 0.15, '0%', 'IRS')]
A['A3'], A['B3'], A['D3'] = 'Parameter', 'Value', 'Source / note'
for c in ('A3', 'B3', 'D3'): A[c].font = f_h; A[c].fill = fill_h
for i, (lab, v, fmt, srcn) in enumerate(rows):
    r = 4 + i; A.cell(r, 1, lab).font = f_b; c = A.cell(r, 2, v); c.font = f_in; c.number_format = fmt; A.cell(r, 4, srcn).font = f_note
# rows 4..10: B4 std, B5 ctc, B6 actc, B7 kids, B8 payroll, B9 threshold, B10 phase-in
A['A13'] = '2026 federal brackets, married filing jointly (taxable income above ...)'; A['A13'].font = f_bold
for c, t in zip('ABC', ('Lower bound ($)', 'Rate', 'Rate step')): A[f'{c}14'] = t; A[f'{c}14'].font = f_h; A[f'{c}14'].fill = fill_h
for i, (lo, rt) in enumerate([(0, .10), (24800, .12), (100800, .22), (211400, .24)]):
    r = 15 + i; A.cell(r, 1, lo).number_format = USD; A.cell(r, 2, rt).number_format = '0%'
    A.cell(r, 3, f'=B{r}' if i == 0 else f'=B{r}-B{r-1}').number_format = '0%'
    A.cell(r, 1).font = f_in; A.cell(r, 2).font = f_in; A.cell(r, 3).font = f_b
A['D15'] = 'Source: IRS Rev. Proc. 2025-32. The calculator supports taxable income below $403,550 (24% bracket).'; A['D15'].font = f_note
notes = ['What the numbers are',
 'Daycare: Labor Department National Database of Childcare Prices (NDCP), county median weekly price for an infant plus a preschooler, 2022 (Philadelphia: 2020), adjusted to 2025 with the BLS day-care CPI (series CUUR0000SEEB03). These are ESTIMATES: the database standardizes and in some cities estimates prices between survey years.',
 'Rent: median gross rent, Census ACS 2025 1-year, metro area.',
 'Income: Census PUMS 2024 median household income of renters with a child under 6, scaled to 2025 with each metro\'s own ACS income growth. Not the same as the all-renter median.',
 'Taxes: federal income tax and payroll tax only, married filing jointly, 2026 rules, two children. EXCLUDES the EITC, state and local income tax, health insurance, food and transport.',
 'Negative federal tax means the child tax credit is larger than the tax owed and part of it arrives as a refund when you file.',
 'Family-home care uses the NDCP family child care price. In Los Angeles it costs MORE than center care in this data.',
 'The 50% line (income needed so rent + daycare = half of gross pay) is an assumption from the video, not a rule.',
 'General information, not tax or financial advice. Build code and data: the PayRanked-video3 repository, branch video-4 (scripts/video4_build_table.py).']
for i, t in enumerate(notes):
    c = A.cell(21 + i, 1, t); c.font = f_bold if i == 0 else f_b; c.alignment = Alignment(wrap_text=True, vertical='top')
    if i: A.merge_cells(start_row=21 + i, start_column=1, end_row=21 + i, end_column=4); A.row_dimensions[21 + i].height = 42
A.column_dimensions['A'].width = 58; A.column_dimensions['B'].width = 14; A.column_dimensions['C'].width = 12; A.column_dimensions['D'].width = 70

STD, CTC, ACTC, KIDS, PAY, THR, PHI = ('Assumptions and sources!$B$%d' % i for i in range(4, 11))
STD, CTC, ACTC, KIDS, PAY, THR, PHI = ("'Assumptions and sources'!$B$%d" % i for i in range(4, 11))
LO = "'Assumptions and sources'!$A$15:$A$18"; STEP = "'Assumptions and sources'!$C$15:$C$18"

# ---------------- Cities ----------------
heads = ['City', 'Rent / month', 'Center daycare / month (2025)', 'Family-home care / month (2025)', 'Household income / year',
         'Taxable income', 'Tax before credits', 'Child credit used against tax', 'Refundable credit', 'Federal income tax (neg. = refund)',
         'Payroll tax', 'Take-home / month', 'Left / month, center care', 'Rank: 1 = least left', 'Daycare as % of rent',
         'Left / month, family-home care', 'Income needed (rent + daycare = 50% of gross)']
for j, h in enumerate(heads, 1):
    c = cit.cell(1, j, h); c.font = f_h; c.fill = fill_h; c.alignment = Alignment(wrap_text=True, vertical='center', horizontal='center')
cit.row_dimensions[1].height = 58
order = d.sort_values('city').reset_index(drop=True)
n = len(order)
for i, r in order.iterrows():
    x = 2 + i
    cit.cell(x, 1, r.city).font = f_bold
    for col, val in ((2, r.rent_monthly), (3, r.daycare_monthly_2025), (4, r.home_monthly_2025), (5, r.income_annual)):
        c = cit.cell(x, col, float(val)); c.font = f_in; c.number_format = USD
    f = {6: f'=MAX(E{x}-{STD},0)',
         7: f'=SUMPRODUCT((F{x}>{LO})*(F{x}-{LO})*{STEP})',
         8: f'=MIN(G{x},{CTC}*{KIDS})',
         9: f'=MIN({CTC}*{KIDS}-H{x},{ACTC}*{KIDS},MAX({PHI}*(E{x}-{THR}),0))',
         10: f'=ROUND(G{x}-H{x}-I{x},0)',
         11: f'=ROUND(E{x}*{PAY},0)',
         12: f'=ROUND((E{x}-J{x}-K{x})/12,0)',
         13: f'=L{x}-B{x}-C{x}',
         14: f'=RANK(M{x},$M$2:$M${1+n},1)',
         15: f'=C{x}/B{x}',
         16: f'=L{x}-B{x}-D{x}',
         17: f'=ROUND((B{x}+C{x})*24/100,0)*100'}
    for col, formula in f.items():
        c = cit.cell(x, col, formula); c.font = f_b
        c.number_format = '0' if col == 14 else (PCT if col == 15 else USD)
cit.cell(n + 3, 1, 'Blue = input from the video data (rent: ACS 2025; daycare: NDCP adjusted with BLS CPI; income: PUMS 2024 scaled with ACS growth). Black = formulas. See "Assumptions and sources".').font = f_note
cit.column_dimensions['A'].width = 14
for col in range(2, 18): cit.column_dimensions[chr(64 + col)].width = 16
cit.freeze_panes = 'B2'
R = f'Cities!$A$2:$A${1+n}'
def look(col): return f'INDEX(Cities!${col}$2:${col}${1+n},MATCH($B$9,{R},0))'

# ---------------- Calculator ----------------
C = calc
C['A1'] = 'Can your family afford daycare? (two kids: an infant + a preschooler)'; C['A1'].font = f_title
C['A2'] = 'Free calculator from the PayRanked video. Estimates only, not tax advice. Federal + payroll tax, married filing jointly, 2026 rules.'; C['A2'].font = f_note
C['A4'] = 'How to use'; C['A4'].font = f_bold
C['A5'] = 'Edit only the yellow cells. Pick a city, then (optional) type your own numbers; leave a yellow cell blank to use the city default.'; C['A5'].font = f_b
C['A6'] = 'Example: choose Washington, type 120000 as your income and leave the rest blank to see how a $120,000 household does there.'; C['A6'].font = f_b
C['A8'] = 'Your inputs'; C['A8'].font = f_bold
labels = [(9, 'City', 'Washington', None), (10, 'Your gross household income per year (optional)', None, USD), (11, 'Your rent per month (optional)', None, USD),
          (12, 'Your daycare per month (optional)', None, USD), (13, 'Type of care', 'Center', None)]
for r, lab, val, fmt in labels:
    C.cell(r, 1, lab).font = f_b; c = C.cell(r, 2, val); c.font = f_in; c.fill = fill_in; c.border = box
    if fmt: c.number_format = fmt
dv1 = DataValidation(type='list', formula1='=Cities!$A$2:$A$%d' % (1 + n), allow_blank=False); dv2 = DataValidation(type='list', formula1='"Center,Family home"', allow_blank=False)
C.add_data_validation(dv1); C.add_data_validation(dv2); dv1.add('B9'); dv2.add('B13')
C['C9'] = '<- pick from the list'; C['C13'] = '<- Center or Family home'
for k in ('C9', 'C13'): C[k].font = f_note
C['A15'] = 'Your result (per month unless stated)'; C['A15'].font = f_bold
out = [(16, 'Household income used (per year)', f'=IF(B10="",{look("E")},B10)', USD),
       (17, 'Rent used', f'=IF(B11="",{look("B")},B11)', USD),
       (18, 'Daycare used', f'=IF(B12<>"",B12,IF(B13="Family home",{look("D")},{look("C")}))', USD),
       (19, 'Taxable income (after standard deduction)', f"=MAX(B16-{STD},0)", USD),
       (20, 'Federal tax before credits (per year)', f'=SUMPRODUCT((B19>{LO})*(B19-{LO})*{STEP})', USD),
       (21, 'Child credit used against tax (per year)', f'=MIN(B20,{CTC}*{KIDS})', USD),
       (22, 'Refundable child credit (per year)', f'=MIN({CTC}*{KIDS}-B21,{ACTC}*{KIDS},MAX({PHI}*(B16-{THR}),0))', USD),
       (23, 'Federal income tax (per year; negative = refund)', '=ROUND(B20-B21-B22,0)', USD),
       (24, 'Payroll tax (per year)', f'=ROUND(B16*{PAY},0)', USD),
       (25, 'Take-home pay per month', '=ROUND((B16-B23-B24)/12,0)', USD),
       (26, 'MONEY LEFT per month after tax, rent and daycare', '=B25-B17-B18', USD),
       (27, 'Daycare as a share of rent', '=B18/B17', PCT),
       (28, 'Income needed so rent + daycare = 50% of gross', '=ROUND((B17+B18)*24/100,0)*100', USD),
       (29, 'Video cities with LESS money left than you (of 10)', f'=COUNTIF(Cities!$M$2:$M${1+n},"<"&B26)', '0'),
       (30, 'Share this', '="In "&B9&", rent is $"&TEXT(B17,"#,##0")&" and daycare $"&TEXT(B18,"#,##0")&" a month: about $"&TEXT(B26,"#,##0")&" left after tax."', None)]
for r, lab, formula, fmt in out:
    C.cell(r, 1, lab).font = f_bold if r == 26 else f_b
    c = C.cell(r, 2, formula); c.font = f_big if r == 26 else f_b; c.fill = fill_out; c.border = box
    if fmt: c.number_format = fmt
C.merge_cells('B30:E30'); C['B30'].alignment = Alignment(wrap_text=True, vertical='top'); C.row_dimensions[30].height = 34
C['A32'] = 'Notes'; C['A32'].font = f_bold
for i, t in enumerate(['Excludes the EITC, state and local income tax, health insurance, food and transport. A negative federal tax is a child-credit refund.',
                       'City defaults: Census income for renters with a child under 6, ACS 2025 rent, Labor Department childcare prices (estimates). Full sources on the last tab.',
                       'Los Angeles: family-home care costs more than center care in the data. Dependent care FSA and the child care credit are not modelled here.']):
    C.cell(33 + i, 1, t).font = f_note
C.column_dimensions['A'].width = 56; C.column_dimensions['B'].width = 20
for col in 'CDE': C.column_dimensions[col].width = 18
C.sheet_view.showGridLines = False
os.makedirs('data/video4/free_sheet', exist_ok=True)
path = 'data/video4/free_sheet/PayRanked_Daycare_Calculator.xlsx'
wb.save(path); print('saved', path)
