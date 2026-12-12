"""Secondary national OEWS check. See docs/model-validation.md before use.

OEWS is a cross-sectional survey. These comparisons are diagnostic only.
Offline replay uses the standard library. Re-extraction requires openpyxl.
"""
import argparse
import io
import json
from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path
from statistics import mean
from zipfile import ZipFile

from validate_state_outcomes import ROOT, OUT, encode, read, verify

MATCHES = "model-validation-occupations.csv"
RESULTS = "model-validation-occupation-results.csv"
DIGESTS = {
    2022: "725348e28b50bf6a58b3beed88175efea9ad1235c09d1f498feae5b15c315fd1",
    2025: "b5855a37f3e03e779f6fbf173d3bbc94aeeff33426aef32fa95ce6d025bab1af",
}


def oews(directory, year):
    import openpyxl

    stem = f"oesm{year % 100}nat"
    source = directory / (stem + ".zip")
    verify(sha256(source.read_bytes()).hexdigest() == DIGESTS[year], "Check the source edition")
    with ZipFile(source) as archive:
        workbook = archive.read(f"{stem}/national_M{year}_dl.xlsx")
    table = openpyxl.load_workbook(io.BytesIO(workbook), read_only=True, data_only=True).active
    rows = table.values
    fields = [c.lower() for c in next(rows)]
    detailed = {}
    for values in rows:
        row = dict(zip(fields, values))
        if row["o_group"] != "detailed":
            continue
        verify(row["area"] == "99" and row["naics"] == "000000", "Expected national totals")
        verify(row["occ_code"] not in detailed, "Duplicate SOC code")
        detailed[row["occ_code"]] = row
    return detailed


def extract(directory):
    data = ROOT / "src/data"
    crosswalk = json.loads((data / "bls-occupation-crosswalk.json").read_text())["bySoc"]
    codes = Counter(r["slug"] for r in crosswalk.values())
    model = json.loads((data / "risk/occupation-risk.json").read_text())["occupations"]
    scores = {o["slug"]: o for o in model}
    a, b = [oews(directory, year) for year in DIGESTS]
    output = []
    for soc, link in sorted(crosswalk.items()):
        slug = link["slug"]
        if codes[slug] != 1 or slug not in scores or soc not in a or soc not in b:
            continue
        score = scores[slug]
        verify(a[soc]["occ_title"].lower() == b[soc]["occ_title"].lower() == link["title"].lower(), soc)
        verify(score["onetCode"].split(".")[0] == soc, soc)
        row = {"soc": soc, "profile": slug, "occupation": link["title"],
               "flag": int(score["archetype"] == "automation-risk"), "index": score["netRisk100"]}
        for year, values in [(2022, a[soc]), (2025, b[soc])]:
            verify(isinstance(values["tot_emp"], int), soc)
            median = values["a_median"]
            row[f"jobs_{year}"] = values["tot_emp"]
            row[f"median_{year}"] = median if isinstance(median, int) else ""
        if row["median_2025"]:
            verify(score["pay"] == row["median_2025"], "Review salary overlap with the outcome")
        output.append(row)
    return output


def slope(groups, predictor):
    """Pool within-family variation. Family-specific intercepts cancel out."""
    xx, xy = 0.0, 0.0
    for group in groups.values():
        xbar = mean(r[predictor] for r in group)
        ybar = mean(r["change"] for r in group)
        for item in group:
            dx = item[predictor] - xbar
            xx += dx * dx
            xy += dx * (item["change"] - ybar)
    verify(xx > 0, "No within-family variation")
    return xy / xx


def assess(records, metric):
    groups = defaultdict(list)
    for row in records:
        if metric == "median" and not (row["median_2022"] and row["median_2025"]):
            continue
        change = 100 * (int(row[metric + "_2025"]) / int(row[metric + "_2022"]) - 1)
        groups[row["soc"][:2]].append({"flag": int(row["flag"]), "index": int(row["index"]),
                                       "change": change, "weight": int(row["jobs_2022"])})
    # The held-out title must have at least one training peer in the same family.
    groups = {k: g for k, g in groups.items() if len(g) >= 2}
    errors = []
    for key, group in groups.items():
        for test in group:
            peers = [r for r in group if r is not test]
            train = {**groups, key: peers}
            baseline = mean(r["change"] for r in peers)
            e = {"family": abs(test["change"] - baseline), "weight": test["weight"]}
            for field in ("flag", "index"):
                delta = test[field] - mean(p[field] for p in peers)
                augmented = baseline + slope(train, field) * delta
                e[field] = abs(test["change"] - augmented)
            errors.append(e)
    result = {"outcome": metric, "occupations": len(errors), "families": len(groups)}
    for key in ("family", "flag", "index"):
        result[key + "_mae"] = round(mean(r[key] for r in errors), 8)
        weighted = sum(r[key] * r["weight"] for r in errors) / sum(r["weight"] for r in errors)
        result[key + "_jobs_weighted_mae"] = round(weighted, 8)
        if key != "family":
            result[key + "_full_sample_slope"] = round(slope(groups, key), 8)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--extract", type=Path, help="Folder with both BLS ZIP files")
    args = parser.parse_args()
    rows = extract(args.extract) if args.extract else read(MATCHES)
    verify(len({r["soc"] for r in rows}) == len({r["profile"] for r in rows}) == len(rows),
           "Expected a one-to-one mapping")
    summary = [assess(rows, m) for m in ("jobs", "median")]
    for filename, body in [(MATCHES, encode(rows)), (RESULTS, encode(summary))]:
        if args.extract:
            verify(args.extract.resolve() != OUT.resolve(), "Use an external directory")
            (args.extract / filename).write_text(body)
        else:
            verify((OUT / filename).read_text() == body, f"{filename} differs from locked check")
    print(encode(summary), end="")


if __name__ == "__main__":
    main()
