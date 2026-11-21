#!/usr/bin/env python3
"""Turns the spoken lines of docs/video-3-script.md into text a text-to-speech voice reads correctly: one file per section in
docs/video-3-tts/, plus docs/video-3-tts/ALL.csv (id,section,chars,text). Numbers, dollars, percentages and months are spelled out so
the voice cannot misread "$1,620" or "Jun 5". Needs: pip install num2words. Run after scripts/build_video3_script.py."""
import csv, os, re
from num2words import num2words
MON = {"Jan": "January", "Feb": "February", "Mar": "March", "Apr": "April", "May": "May", "Jun": "June", "Jul": "July", "Aug": "August", "Sep": "September", "Oct": "October", "Nov": "November", "Dec": "December"}
def words(n): return num2words(n).replace(" and ", " ").replace(",", "")
def money(m):
    s = m.group(1).replace(",", "")
    if "." in s:
        d, c = s.split("."); return f"{words(int(d))} dollars and {words(int(c))} cents" if int(c) else f"{words(int(d))} dollars"
    return f"{words(int(s))} dollar{'s' if int(s) != 1 else ''}"
def dec(m):
    a, b = m.group(1), m.group(2); return f"{words(int(a))} point " + " ".join(words(int(x)) for x in b)
def speak(t):
    t = re.sub(r"\$(\d[\d,]*(?:\.\d+)?)", money, t)
    t = re.sub(r"\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})\b", lambda m: f"{MON[m.group(1)]} {num2words(int(m.group(2)), to='ordinal')}", t)
    t = re.sub(r"\b(\d+)\.(\d+)\b", dec, t)
    t = re.sub(r"\bNumber (\d+)\b", lambda m: f"Number {words(int(m.group(1)))}", t)
    t = re.sub(r"\b(\d{1,3}(?:,\d{3})+|\d+)\b", lambda m: words(int(m.group(1).replace(",", ""))), t)
    return t.replace("%", " percent").replace("x 365", "times 365").replace("  ", " ")
sec, rows = "intro", []
for line in open("docs/video-3-script.md"):
    line = line.rstrip("\n")
    if line.startswith("#"): sec = re.sub(r"[^a-z0-9]+", "_", line.strip("# ").lower()).strip("_")[:40]; continue
    m = re.match(r'^(?:\[[^\]]*\]\s*)*"(.*)"\s*$', line.strip())
    if m and not line.startswith('"Typical'): rows.append((sec, speak(m.group(1))))
os.makedirs("docs/video-3-tts", exist_ok=True)
for f in os.listdir("docs/video-3-tts"): os.remove(os.path.join("docs/video-3-tts", f))
by = {}
for i, (s, t) in enumerate(rows, 1): by.setdefault(s, []).append(t)
with open("docs/video-3-tts/ALL.csv", "w", newline="") as fh:
    w = csv.writer(fh); w.writerow(["id", "section", "chars", "text"])
    for i, (s, t) in enumerate(rows, 1): w.writerow([f"v3_{i:02d}", s, len(t), t])
for k, (s, v) in enumerate(by.items(), 1):
    open(f"docs/video-3-tts/{k:02d}_{s}.txt", "w").write("\n\n".join(v) + "\n")
tot = sum(len(t) for _, t in rows)
print(len(rows), "lines,", len(by), "files,", tot, "characters,", sum(len(t.split()) for _, t in rows), "words")
