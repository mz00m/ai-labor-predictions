#!/usr/bin/env python3
"""O*NET response shares for the detailed JobsData profiles. Python 3.10+.

  python3 scripts/build_work_context.py --onet-file db_31_0_text.zip
  python3 scripts/build_work_context.py --check [--onet-file db_31_0_text.zip]

See docs/work-context.md for interpretation and source editions.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
from collections import defaultdict
from pathlib import Path
from statistics import median
from zipfile import ZipFile

DATA = Path(__file__).resolve().parents[1] / "src/data"
OUTPUT = DATA / "risk/work-context.json"
SOURCE = "https://www.onetcenter.org/dl_files/database/db_31_0_text.zip"
SHA256 = "6883548adf5fde64cf6f801b35d15519c9225f2732c3cab0e281c652d16b23a9"
# Keys are response codes, not averaged scores on the CX scale.
MEASURES = {
    "faceToFace": ("4.C.1.a.2.l", {5: "Every day"}),
    "proximity": ("4.C.2.a.3", {4: "Moderately close (at arm's length)", 5: "Very close (near touching)"}),
    "hands": ("4.C.2.d.1.g", {4: "More than half the time", 5: "Continually or almost continually"}),
}


def read_context(path: Path, codes: set[str]) -> dict:
    if hashlib.sha256(path.read_bytes()).hexdigest() != SHA256:
        raise ValueError("Unexpected ZIP. Review the O*NET edition before rebuilding.")
    with ZipFile(path) as z:
        def table(name):
            with z.open(f"db_31_0_text/{name}.txt") as raw:
                yield from csv.DictReader(io.TextIOWrapper(raw, encoding="utf-8"), delimiter="\t")
        descriptions = {(row["Element ID"], int(row["Category"])): row["Category Description"]
                        for row in table("Work Context Categories") if row["Scale ID"] == "CXP"}
        wanted = set()
        for element, selected in MEASURES.values():
            wanted.add(element)
            for category, text in selected.items():
                if descriptions.get((element, category)) != text:
                    raise ValueError(f"Unexpected category for {element} response {category}")

        records = defaultdict(dict)
        for row in table("Work Context"):
            code, element = row["O*NET-SOC Code"], row["Element ID"]
            if code not in codes or element not in wanted or row["Scale ID"] != "CXP":
                continue
            group, key = records[code, element], int(row["Category"])
            if key in group or not (0 <= float(row["Data Value"]) <= 100):
                raise ValueError(f"Duplicate or invalid response for {code} {element}")
            group[key] = row
    for key, group in records.items():
        if (set(group) != set(range(1, 6))
                or abs(sum(float(r["Data Value"]) for r in group.values()) - 100) > .025
                or len({(r["Date"], r["Domain Source"], r["N"]) for r in group.values()}) != 1):
            raise ValueError(f"Invalid response distribution for {key}")
    return records


def summarize(profile: dict, links: dict, records: dict, metric: str) -> dict:
    element, categories = MEASURES[metric]
    jobs = covered = missing = suppressed = 0
    years, sources, sample_sizes = set(), set(), []
    numerator = 0
    active = set(profile["onetCodes"])
    for soc in profile["blsCodes"]:
        weight = links[soc]["jobs"]
        jobs += weight
        code = soc + ".00"
        data = records.get((code, element))
        if code not in active or not data or not categories.keys() <= data.keys():
            missing += 1
            continue
        responses = [data[key] for key in categories]
        if any(r["Recommend Suppress"] == "Y" for r in responses):
            # Do not recover a suppressed share via a complement or partial sum.
            suppressed += 1
            continue
        for row in responses:
            if (row["Domain Source"], row["Recommend Suppress"]) not in {
                ("Incumbent", "N"), ("Occupational Expert", "n/a")
            }:
                raise ValueError(f"Unknown source or reliability flag for {code}")
        # Sum the selected rounded percentages on the detailed line first.
        # Keep exact hundredths through the weighting and 50% coverage test.
        value = sum(round(float(r["Data Value"]) * 100) for r in responses)
        if not 0 <= value <= 10000:
            raise ValueError(f"Unexpected response share for {code}")
        numerator += weight * value
        covered += weight
        years.add(int(responses[0]["Date"].split("/")[1]))
        sources.add(responses[0]["Domain Source"])
        sample_sizes.append(int(responses[0]["N"]))
    available = covered > 0 and 2 * covered >= jobs
    pct = round(numerator / (100 * covered), 6) if available else None
    if available and (pct >= 50) != (numerator >= 5000 * covered):
        raise ValueError("Rounding changed the result of the half-of-responses check")
    return {
        "pct": pct, "coverage": round(covered / jobs, 8) if jobs else 0,
        "firstYear": min(years, default=None), "lastYear": max(years, default=None),
        "sources": sorted(sources), "minSample": min(sample_sizes, default=None),
        "maxSample": max(sample_sizes, default=None), "suppressed": suppressed, "missing": missing,
    }


def inputs():
    profiles = json.loads((DATA / "enriched-occupations.json").read_text())
    crosswalk = json.loads((DATA / "bls-occupation-crosswalk.json").read_text())
    occupations, links = profiles["occupations"], crosswalk["bySoc"]
    if (profiles["onetSource"] != SOURCE or profiles["onetVersion"] != "31.0"
            or profiles["blsYear"] != crosswalk["year"] or crosswalk["year"] != 2025):
        raise ValueError("Unexpected source vintage")
    slugs, codes, lines = set(), set(), set()
    for row in occupations:
        if row["slug"] in slugs:
            raise ValueError("Duplicate profile")
        slugs.add(row["slug"])
        for soc in row["blsCodes"]:
            if soc in lines or links[soc]["slug"] != row["slug"] or links[soc]["jobs"] <= 0:
                raise ValueError(f"Invalid BLS link for {soc}")
            lines.add(soc)
        for code in row["onetCodes"]:
            if code in codes or not code.endswith(".00") or code[:-3] not in row["blsCodes"]:
                raise ValueError(f"Invalid or repeated O*NET link for {code}")
            codes.add(code)
    if lines != set(links) or (len(slugs), len(codes), len(lines)) != (342, 557, 605):
        raise ValueError("Review changed profile coverage")
    return occupations, links, codes


def build(path: Path) -> dict:
    occupations, links, codes = inputs()
    records = read_context(path, codes)
    return {
        "version": "31.0", "sourceUrl": SOURCE, "sourceSha256": SHA256,
        "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
        "source": "O*NET 31.0 Work Context, U.S. Department of Labor, Employment and Training Administration",
        "weightSource": "https://www.bls.gov/emp/tables/emp-by-detailed-occupation.htm",
        "year": 2025, "scale": "CXP",
        "method": ("JobsData combined response categories and averaged the shares using BLS employment. "
                   "A measure requires data for at least half of the profile’s linked employment. "
                   "Percentages describe responses, not shares of tasks, hours or jobs lost."),
        "measures": {k: {"id": element, "categories": {str(i): name for i, name in cats.items()}}
                     for k, (element, cats) in MEASURES.items()},
        "bySlug": {o["slug"]: {k: summarize(o, links, records, k) for k in MEASURES}
                   for o in occupations},
    }


def check(data: dict):
    occupations, _, _ = inputs()
    profiles = data["bySlug"]
    if data["sourceSha256"] != SHA256 or set(profiles) != {o["slug"] for o in occupations}:
        raise ValueError("Invalid context dataset or incomplete profile list")
    for o in occupations:
        for key in MEASURES:
            r = profiles[o["slug"]][key]
            pct, coverage = r["pct"], r["coverage"]
            if not (0 <= coverage <= o["onetCoverage"] + 1e-8 and
                    ((coverage < .5 and pct is None) or
                     (coverage >= .5 and pct is not None and 0 <= pct <= 100)) and
                    0 <= r["missing"] + r["suppressed"] <= len(o["blsCodes"]) and
                    (coverage == 0 or (r["sources"] and 1 <= r["minSample"] <= r["maxSample"]
                                       and 2000 <= r["firstYear"] <= r["lastYear"] <= 2026))):
                raise ValueError(f"Invalid response for {o['slug']} {key}")
    for key in MEASURES:
        rows = [r[key] for r in profiles.values()]
        available = [r for r in rows if r["pct"] is not None]
        print(key, "available", len(available), "at least half of responses",
              sum(r["pct"] >= 50 for r in available), "suppressed lines", sum(r["suppressed"] for r in rows))


def diagnostics(data: dict):
    """Compare the descriptive split with the current flags, without changing either."""
    occupations, _, _ = inputs()
    model = json.loads((DATA / "risk/occupation-risk.json").read_text())["occupations"]
    flags = {r["slug"]: r["jobs"] for r in model if r["archetype"] == "automation-risk"}
    importance = {o["slug"]: round(sum(o["taskComposition"][k] for k in
                                     ("physical-manual", "interpersonal")) * 100, 1)
                  for o in occupations if o["onetCodes"]}
    if importance.keys() != {r["slug"] for r in model}:
        raise ValueError("Inconsistent model and O*NET profile sets")
    pct = {slug: row["proximity"]["pct"] for slug, row in data["bySlug"].items()
           if row["proximity"]["pct"] is not None}
    print("Activity importance, min/median/max (%)", min(importance.values()),
          median(importance.values()), max(importance.values()))
    print("Profile count, profile jobs among flagged titles", len(flags), sum(flags.values()))
    for label, predicate in ((">=40%", lambda x: x >= 40), (">=50%", lambda x: x >= 50),
                             (">50%", lambda x: x > 50), (">=60%", lambda x: x >= 60)):
        selected = {slug for slug, value in pct.items() if predicate(value)}
        flagged = selected.intersection(flags)
        print(label, "all profiles", len(selected), "flagged profiles", len(flagged),
              "flagged profile jobs", sum(flags[s] for s in flagged))
    unknown = flags.keys() - pct.keys()
    print("No proximity estimate among flagged profiles", len(unknown), sum(flags[s] for s in unknown))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--onet-file", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    if not args.check and not args.onet_file:
        parser.error("Pass --onet-file for a build or --check to validate")
    data = build(args.onet_file) if args.onet_file else json.loads(OUTPUT.read_text())
    check(data)
    if args.check:
        diagnostics(data)
        if data != json.loads(OUTPUT.read_text()):
            raise ValueError("Saved work-context.json differs from the source")
    else:
        OUTPUT.write_text(json.dumps(data, separators=(",", ":"), ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
