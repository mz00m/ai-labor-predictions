"""Reproduce the EIG employment comparison with Census Basic Monthly CPS files.

Download the .dat.gz files for Jan–Dec 2019 and Dec 2025–Nov 2026 from
https://www.census.gov/data/datasets/time-series/demo/cps/cps-basic.html
into one folder. Run python3 scripts/replicate-young-workers.py FOLDER.
Only group aggregates are printed. Record locations below are shared by the
2017 (applicable in 2019), 2025 and 2026 basic public use dictionaries.
"""
import argparse
import gzip
import json
from collections import defaultdict
from pathlib import Path
from statistics import mean

MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split()
PERIODS = {
    "2019": [month + "19" for month in MONTHS],
    "throughNov2026": ["dec25"] + [month + "26" for month in MONTHS[:-1]],
}


def estimates(path, month, composite):
    groups = defaultdict(lambda: [0, 0, 0, 0])
    with gzip.open(path, "rb") as data:
        for row in data:
            if int(row[160:162]) != 2:  # PRPERTYP, civilian adult
                continue
            age = int(row[121:123])  # PRTAGE
            if not 22 <= age <= 54:
                continue
            if int(row[15:17]) != MONTHS.index(month[:3]) + 1 or int(row[17:21]) != 2000 + int(month[3:]):
                raise ValueError(f"Unexpected interview month in {path.name}")
            sex = int(row[128:130])  # PESEX
            education = int(row[136:138])  # PEEDUCA
            status = int(row[179:181])  # PEMLR
            # PWSSWGT, or PWCMPWGT for sensitivity only. Four implied decimals
            # cancel in the ratio. Do not pool weights across months.
            weight = int(row[845:855] if composite else row[612:622])
            if sex not in (1, 2) or not 31 <= education <= 46 or not 1 <= status <= 7 or weight < 0:
                raise ValueError(f"Unexpected record in {path.name}")
            group = ("22–29" if age <= 29 else "30–54",
                     "Men" if sex == 1 else "Women", education >= 43)
            bucket = groups[group]
            bucket[0 if status <= 2 else 1 if status <= 4 else 2] += weight
            bucket[3] += 1
    if len(groups) != 8:
        raise ValueError(f"Missing group in {path.name}")
    return groups


def aggregate(folder, composite=False):
    result = {}
    for period, months in PERIODS.items():
        samples = [estimates(folder / f"{m}pub.dat.gz", m, composite) for m in months]
        for key in samples[0]:
            rows = [sample[key] for sample in samples]
            shares = [mean(100 * r[i] / sum(r[:3]) for r in rows) for i in range(3)]
            entry = result.setdefault(key, dict(age=key[0], sex=key[1], bachelors=key[2]))
            entry[period] = {
                "employed": round(shares[0], 6),
                "unemployed": round(shares[1], 6),
                "outsideLaborForce": round(shares[2], 6),
                "personMonths": sum(r[3] for r in rows),
            }
    return [result[k] for k in sorted(result)]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--composite", action="store_true",
                        help="Sensitivity check only. The published comparison uses PWSSWGT.")
    args = parser.parse_args()
    print(json.dumps(aggregate(args.folder, args.composite), ensure_ascii=False, indent=2))
