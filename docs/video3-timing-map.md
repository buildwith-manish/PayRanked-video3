# Video 3 — section and clip timing map

Source: `public/voiceover/voiceover.wav` (594.3 s), cuts in `video3_lines/timings.csv`, word times in `scripts/video3-words.json`.

Render clock: 60 fps (design clock 30 fps, see `src/clock.ts`). Composition 1920x1080, rendered at 4K via `Config.setScale(2)`.

| Section | Clips | Start s | End s | Dur s | Design frames @30 | Render frames @60 |
|---|---|---|---|---|---|---|
| 1_cold_open_about_30_s | v3_01–v3_03 | 0.00 | 37.22 | 37.22 | 0–1117 | 0–2233 |
| 2_the_rule_about_35_s | v3_04–v3_05 | 37.22 | 66.61 | 29.39 | 1117–1998 | 2233–3997 |
| 10_chicago_gap_10_080_rent_freedom_day_m | v3_06–v3_07 | 66.61 | 94.58 | 27.97 | 1998–2837 | 3997–5675 |
| 9_philadelphia_gap_11_210_rent_freedom_d | v3_08–v3_08 | 94.58 | 116.69 | 22.11 | 2837–3501 | 5675–7001 |
| 8_houston_gap_12_590_rent_freedom_day_ma | v3_09–v3_09 | 116.69 | 140.54 | 23.85 | 3501–4216 | 7001–8432 |
| 7_washington_gap_15_660_rent_freedom_day | v3_10–v3_10 | 140.54 | 159.02 | 18.48 | 4216–4771 | 8432–9541 |
| 6_new_york_gap_15_850_rent_freedom_day_m | v3_11–v3_11 | 159.02 | 176.68 | 17.66 | 4771–5300 | 9541–10601 |
| 4_fairness_beat_after_new_york_about_100 | v3_12–v3_17 | 176.68 | 282.00 | 105.32 | 5300–8460 | 10601–16920 |
| 4b_halfway_scoreboard_about_20_s_breaks_ | v3_18–v3_18 | 282.00 | 307.06 | 25.06 | 8460–9212 | 16920–18424 |
| 5_dallas_gap_18_320_rent_freedom_day_may | v3_19–v3_19 | 307.06 | 332.29 | 25.23 | 9212–9969 | 18424–19937 |
| 4_atlanta_gap_21_350_rent_freedom_day_ju | v3_20–v3_20 | 332.29 | 352.00 | 19.71 | 9969–10560 | 19937–21120 |
| 5_the_ranking_flip_about_45_s_pays_off_t | v3_21–v3_23 | 352.00 | 381.98 | 29.98 | 10560–11459 | 21120–22919 |
| 3_phoenix_gap_22_060_rent_freedom_day_ju | v3_24–v3_24 | 381.98 | 401.24 | 19.26 | 11459–12037 | 22919–24074 |
| 2_los_angeles_gap_30_950_rent_freedom_da | v3_25–v3_25 | 401.24 | 423.37 | 22.13 | 12037–12701 | 24074–25402 |
| 1_miami_gap_37_400_rent_freedom_day_jul_ | v3_26–v3_29 | 423.37 | 504.10 | 80.73 | 12701–15123 | 25402–30246 |
| 6_close_about_70_s | v3_30–v3_35 | 504.10 | 594.32 | 90.22 | 15123–17830 | 30246–35659 |

Total: 594.32 s = 17,830 design frames = 35,659 render frames (plus any intro/outro padding).

## Per-clip

| Clip | Section | Start s | End s | Start frame @60 | Frames @60 |
|---|---|---|---|---|---|
| v3_01 | 1_cold_open_about_30_s | 0.00 | 12.07 | 0 | 724 |
| v3_02 | 1_cold_open_about_30_s | 12.07 | 24.20 | 724 | 728 |
| v3_03 | 1_cold_open_about_30_s | 24.20 | 37.22 | 1452 | 781 |
| v3_04 | 2_the_rule_about_35_s | 37.22 | 54.73 | 2233 | 1051 |
| v3_05 | 2_the_rule_about_35_s | 54.73 | 66.61 | 3284 | 713 |
| v3_06 | 10_chicago_gap_10_080_rent_freedom | 66.61 | 84.83 | 3997 | 1093 |
| v3_07 | 10_chicago_gap_10_080_rent_freedom | 84.83 | 94.58 | 5090 | 585 |
| v3_08 | 9_philadelphia_gap_11_210_rent_fre | 94.58 | 116.69 | 5675 | 1327 |
| v3_09 | 8_houston_gap_12_590_rent_freedom_ | 116.69 | 140.54 | 7001 | 1431 |
| v3_10 | 7_washington_gap_15_660_rent_freed | 140.54 | 159.02 | 8432 | 1109 |
| v3_11 | 6_new_york_gap_15_850_rent_freedom | 159.02 | 176.68 | 9541 | 1060 |
| v3_12 | 4_fairness_beat_after_new_york_abo | 176.68 | 186.69 | 10601 | 601 |
| v3_13 | 4_fairness_beat_after_new_york_abo | 186.69 | 204.04 | 11201 | 1041 |
| v3_14 | 4_fairness_beat_after_new_york_abo | 204.04 | 236.12 | 12242 | 1925 |
| v3_15 | 4_fairness_beat_after_new_york_abo | 236.12 | 264.21 | 14167 | 1685 |
| v3_16 | 4_fairness_beat_after_new_york_abo | 264.21 | 277.39 | 15853 | 791 |
| v3_17 | 4_fairness_beat_after_new_york_abo | 277.39 | 282.00 | 16643 | 277 |
| v3_18 | 4b_halfway_scoreboard_about_20_s_b | 282.00 | 307.06 | 16920 | 1504 |
| v3_19 | 5_dallas_gap_18_320_rent_freedom_d | 307.06 | 332.29 | 18424 | 1514 |
| v3_20 | 4_atlanta_gap_21_350_rent_freedom_ | 332.29 | 352.00 | 19937 | 1183 |
| v3_21 | 5_the_ranking_flip_about_45_s_pays | 352.00 | 361.28 | 21120 | 557 |
| v3_22 | 5_the_ranking_flip_about_45_s_pays | 361.28 | 376.33 | 21677 | 903 |
| v3_23 | 5_the_ranking_flip_about_45_s_pays | 376.33 | 381.98 | 22580 | 339 |
| v3_24 | 3_phoenix_gap_22_060_rent_freedom_ | 381.98 | 401.24 | 22919 | 1156 |
| v3_25 | 2_los_angeles_gap_30_950_rent_free | 401.24 | 423.37 | 24074 | 1328 |
| v3_26 | 1_miami_gap_37_400_rent_freedom_da | 423.37 | 456.38 | 25402 | 1981 |
| v3_27 | 1_miami_gap_37_400_rent_freedom_da | 456.38 | 475.25 | 27383 | 1132 |
| v3_28 | 1_miami_gap_37_400_rent_freedom_da | 475.25 | 485.75 | 28515 | 630 |
| v3_29 | 1_miami_gap_37_400_rent_freedom_da | 485.75 | 504.10 | 29145 | 1101 |
| v3_30 | 6_close_about_70_s | 504.10 | 521.54 | 30246 | 1046 |
| v3_31 | 6_close_about_70_s | 521.54 | 533.29 | 31292 | 705 |
| v3_32 | 6_close_about_70_s | 533.29 | 539.39 | 31997 | 366 |
| v3_33 | 6_close_about_70_s | 539.39 | 568.95 | 32363 | 1774 |
| v3_34 | 6_close_about_70_s | 568.95 | 584.12 | 34137 | 910 |
| v3_35 | 6_close_about_70_s | 584.12 | 594.32 | 35047 | 612 |

## Audio notes

- `voiceover.wav`: -25.7 LUFS integrated, true peak -1.9 dBFS, loudness range 3.7 LU.
- Repo convention (`scripts/normalize_vo.py`): -15 LUFS per clip, true peak under -1.5 dBFS. That needs about +10.7 dB with a limiter. Final mix: -14 LUFS (`scripts/normalize_final.sh`).
- The 35 clips are not normalised yet; run normalisation once the cut points are approved so the manifest timings stay valid.

## Split verification (automated, not by ear)

Recognised first and last words of each clip were compared with `lines.csv`. The first cut (30a015e) was late at boundaries 3/4 through 12/13, 28/29, so clips ended with the next line's opening words. Those boundaries were re-cut to the silent gap before the leaked words (`scripts/video3_recut.py`). All 35 clips now match the script at both ends; v3_23's start is only misheard by the recogniser ("a city can be" heard as "acidic in the").
