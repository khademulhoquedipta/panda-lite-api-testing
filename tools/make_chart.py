"""Rebuild results/results-summary.png from the two CSV files in results/.

Usage, from the repository root:
    pip install matplotlib
    python tools/make_chart.py
"""
import csv
import os

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read(name):
    with open(os.path.join(ROOT, "results", name), encoding="utf-8") as f:
        return list(csv.DictReader(f))


tests = read("test-cases.csv")
defects = read("defects.csv")

groups = []
for t in tests:
    if t["Group"] not in groups:
        groups.append(t["Group"])
passed = [sum(1 for t in tests if t["Group"] == g and t["Verdict"] == "PASS") for g in groups]
failed = [sum(1 for t in tests if t["Group"] == g and t["Verdict"] == "FAIL") for g in groups]

severities = [s for s in ("Critical", "High", "Medium", "Low") if any(d["Severity"] == s for d in defects)]
sev_n = [sum(1 for d in defects if d["Severity"] == s) for s in severities]

fig, (a1, a2) = plt.subplots(1, 2, figsize=(12, 4.2), gridspec_kw={"width_ratios": [1.9, 1]})

y = list(range(len(groups)))[::-1]
a1.barh(y, passed, color="#c9c9c9", edgecolor="black", label="Passed")
a1.barh(y, failed, left=passed, color="#111111", edgecolor="black", label="Failed")
for yi, p, f in zip(y, passed, failed):
    if p:
        a1.text(p / 2, yi, str(p), ha="center", va="center", fontweight="bold", color="black")
    if f:
        a1.text(p + f / 2, yi, str(f), ha="center", va="center", fontweight="bold", color="white")
a1.set_yticks(y)
a1.set_yticklabels(groups, fontweight="bold")
a1.set_xlabel("Test cases")
a1.set_title("%d test cases: %d passed, %d failed" % (len(tests), sum(passed), sum(failed)), fontweight="bold")
a1.legend(loc="lower right", frameon=False)
a1.set_xlim(0, max(p + f for p, f in zip(passed, failed)) + 1)
for side in ("top", "right"):
    a1.spines[side].set_visible(False)

yy = list(range(len(severities)))[::-1]
a2.barh(yy, sev_n, color="#111111")
for yi, n in zip(yy, sev_n):
    a2.text(n + 0.08, yi, str(n), va="center", fontweight="bold")
a2.set_yticks(yy)
a2.set_yticklabels(severities, fontweight="bold")
a2.set_xlim(0, max(sev_n) + 1)
a2.set_xlabel("Defects")
a2.set_title("%d defects by severity" % len(defects), fontweight="bold")
for side in ("top", "right"):
    a2.spines[side].set_visible(False)

plt.tight_layout()
out = os.path.join(ROOT, "results", "results-summary.png")
plt.savefig(out, dpi=150)
print("wrote", out)
