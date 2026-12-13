"""Refresh /growth's Census snapshots. Specify the BDS year and BFS data month.
Example: python3 scripts/build_new_firms.py 2023 2026-11
To reproduce a prior release, pass --csv-dir with that vintage of the original CSVs.
"""

import argparse
import csv
from datetime import date
import io
import json
from pathlib import Path
from urllib.request import Request, urlopen

OUTPUT = Path(__file__).resolve().parents[1] / "src/data/new-firms.json"
SECTORS = {
    "US": "All U.S. industries",
    "72": "Accommodation and food services",
    "56": "Administrative, support and waste services",
    "11": "Agriculture, forestry, fishing and hunting",
    "71": "Arts, entertainment and recreation",
    "23": "Construction",
    "61": "Education",
    "52": "Finance and insurance",
    "62": "Health care and social assistance",
    "51": "Information",
    "55": "Management of companies",
    "31-33": "Manufacturing",
    "21": "Mining, oil and gas",
    "81": "Other services",
    "54": "Professional, scientific and technical services",
    "53": "Real estate, rental and leasing",
    "44-45": "Retail",
    "48-49": "Transportation and warehousing",
    "22": "Utilities",
    "42": "Wholesale",
}
MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split()


def build(year, month, directory):
    def read(url):
        if directory:
            data = (directory / url.split("/")[-1]).read_bytes()
        else:
            request = Request(url, headers={"User-Agent": "JobsData.ai research (https://jobsdata.ai/)"})
            with urlopen(request, timeout=45) as response:
                data = response.read()
        return csv.DictReader(io.StringIO(data.decode("utf-8-sig")))

    base = f"https://www2.census.gov/programs-surveys/bds/tables/time-series/{year}/bds{year}"
    sources = {
        "firms": base + "_fa.csv",
        "sectors": base + "_sec_fa.csv",
        "monthly": "https://www.census.gov/econ/bfs/csv/bfs_monthly.csv",
    }
    years = list(range(year - 4, year + 1))
    bds = {}
    # A firm can appear in several industries. Read the U.S. total independently.
    for table in ("firms", "sectors"):
        for row in read(sources[table]):
            y = int(row["year"])
            if row["fage"] == "a) 0" and y in years:
                bds[row.get("sector", "US"), y] = [int(row["firms"]), int(row["job_creation"])]

    bfs = {}
    for row in read(sources["monthly"]):
        if row["geo"] != "US" or row["sa"] != "A" or row["series"] not in ("BA_BA", "BF_BF4Q", "BF_PBF4Q"):
            continue
        sector = row["naics_sector"].removeprefix("NAICS")
        code = {"TOTAL": "US", "MNF": "31-33", "RET": "44-45", "TW": "48-49"}.get(sector, sector)
        for i, name in enumerate(MONTHS, 1):
            if row[name].isdigit():  # Suppressed values are missing, not zero.
                bfs[code, row["series"], date(int(row["year"]), i, 1)] = int(row[name])

    def last(series):
        return max(d for c, measure, d in bfs if c == "US" and measure == series)

    if month != last("BA_BA") or month != last("BF_PBF4Q"):
        raise ValueError("Check the release month. Historical revisions require a new snapshot.")
    prior = date(month.year, month.month - 1, 1) if month.month > 1 else date(month.year - 1, 12, 1)
    actual = last("BF_BF4Q")

    def applications(code, period, measure):
        return [bfs[code, "BA_BA", period], bfs[code, measure, period]]

    rows = []
    for code, label in SECTORS.items():
        rows.append({
            "code": code, "label": label, "years": [bds[code, y] for y in years],
            "confirmed": applications(code, actual, "BF_BF4Q"),
            "prior": applications(code, prior, "BF_PBF4Q"),
            "latest": applications(code, month, "BF_PBF4Q"),
        })
    return {
        "sources": sources, "years": years, "actual": actual.isoformat(), "prior": prior.isoformat(),
        "latest": month.isoformat(), "industries": rows,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("year", type=int)
    parser.add_argument("month", type=lambda m: date.fromisoformat(m + "-01"))
    parser.add_argument("--csv-dir", type=Path)
    args = parser.parse_args()
    snapshot = build(args.year, args.month, args.csv_dir)
    OUTPUT.write_text(json.dumps(snapshot, indent=2) + "\n")
