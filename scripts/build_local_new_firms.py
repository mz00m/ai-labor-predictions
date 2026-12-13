#!/usr/bin/env python3
"""Census Business Dynamics Statistics. Reproduce state and county figures used in /map."""
import argparse
import csv
import hashlib
import json
import shutil
import urllib.request
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "src/data/risk"
OUTPUT = DATA / "local-new-firms.json"
YEAR = 2023
SOURCE = f"https://www2.census.gov/programs-surveys/bds/tables/time-series/{YEAR}/"
HASHES = {
    "bds2023_st": "9e0c86610ee685c2f7c8c4dec60bd213177cd8644fe539e5f66457efc8ef603c",
    "bds2023_st_fac": "ab2de2426598fb71d70da7bdd7678109ec99672f80d15a15273c0beeb6ad0bbf",
    "bds2023_st_cty": "7592cb39d1cd712815c29a6452b258674529d4aed0de07acb5eb13c76d309114",
    "bds2023_st_cty_fac": "69a88c7492b6cd538688f025b59b4ed0c3e83df0537e5499d632f40d014101bf",
    "bdspr2023_st": "255550b5a0b85b5fb10db635ff6b1f398b2f0143f97fc79d7ba9ee3ddd41ba4b",
    "bdspr2023_st_fac": "43f94c10e4ec8e8ba3714c10cdf0c09589ada04ac1808b5de6a4c11a5ca6828e",
    "bdspr2023_st_cty": "1dda2e308c8f3c55622e66109fbdec399ce016bf732d3bb80380c23e68d1e1bb",
    "bdspr2023_st_cty_fac": "3bac03d1fba5317d5117c0930a6b8c798980c0c770335f6748d7b637cd213fd8",
}


def rows(directory, table, download):
    path = directory / (table + ".csv")
    if download and not path.exists():
        directory.mkdir(parents=True, exist_ok=True)
        temp = path.with_suffix(".part")
        with urllib.request.urlopen(SOURCE + path.name, timeout=120) as source, temp.open("wb") as out:
            shutil.copyfileobj(source, out)
        temp.replace(path)
    if hashlib.sha256(path.read_bytes()).hexdigest() != HASHES[table]:
        raise ValueError(f"Unexpected BDS release in {table}")
    prefixes = ("year,", f"{YEAR},", f"{YEAR - 1},")
    with path.open(newline="") as data:
        for row in csv.DictReader(line for line in data if line.startswith(prefixes)):
            if row.get("fagecoarse", "a) 0") == "a) 0":
                yield (row["st"] + row.get("cty", ""), int(row["year"])), row


def numbers(total, startup):
    """Use firms, never establishments. Disclosure flags on a count do not imply zero."""
    if any(not item.isdigit() for item in (total["firms"], startup["firms"], startup["job_creation"])):
        return None
    count = int(startup["firms"])
    base = int(total["firms"])
    if count > base or base == 0:
        raise ValueError("Unexpected BDS counts")
    return count, base, int(startup["job_creation"])


def build(directory, download):
    places = {r["fips"] for r in json.loads((DATA / "county-risk.json").read_text())["counties"]}
    places.update({r["fips"] for r in json.loads((DATA / "state-risk.json").read_text())["states"]})
    found = {}
    for prefix in ("bds", "bdspr"):
        for unit in ("st", "st_cty"):
            table = f"{prefix}{YEAR}_{unit}"
            # State, county and Puerto Rico tables stand alone. A multi-location
            # company can appear in more than one place, so do not sum counties.
            totals = dict(rows(directory, table, download))
            for key, row in rows(directory, table + "_fac", download):
                if key[0] not in places:
                    continue
                if key in found:
                    raise ValueError(f"Duplicate BDS place {key}")
                found[key] = numbers(totals[key], row)
    data = {}
    for code in sorted(places):
        now = found[code, YEAR]
        prior = found[code, YEAR - 1]
        if now is None:
            continue
        # Prior counts only support the comparison of age-zero shares.
        data[code] = (*now, *(prior[:2] if prior else (None, None)))
    return {"year": YEAR, "source": SOURCE, "places": data}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", required=True, type=Path)
    parser.add_argument("--download", action="store_true")
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    result = build(args.source_dir, args.download)
    text = json.dumps(result, sort_keys=True, separators=(",", ":")) + "\n"
    if args.check:
        if OUTPUT.read_text() != text:
            raise ValueError("Rebuilt data differs from local-new-firms.json")
    else:
        OUTPUT.write_text(text)
    print(len(result["places"]), "BDS geographies")
