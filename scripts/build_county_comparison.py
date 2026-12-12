#!/usr/bin/env python3
"""Apply OpenAI's national occupation classifications to JobsData's ACS groups.

Python 3.10+. See docs/county-comparison.md for attribution and source links.
  python3 scripts/build_county_comparison.py --openai-file download.zip [--acs-file C24010.dat]
  python3 scripts/build_county_comparison.py --check  # offline
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import math
import re
from pathlib import Path
from zipfile import ZipFile

if __package__:
    from . import fetch_acs_county as acs
else:
    import fetch_acs_county as acs

OUTPUT = acs.REPO / "src/data/risk/county-comparison.json"
DOWNLOAD = "https://cdn.openai.com/signals/ai-job-transition-framework-data-download.zip"
MEMBER = "ai-job-transition-framework-data-download/occupation-archetype-spreadsheet.csv"
CSV_SHA256 = "152a31b4e999dbb9f858971a1ba87500c91fc5cae97c0bceaafc171cdc446042"
# Fingerprint of the 21 national [row count, total weight, flagged weight]
# triples. This also protects the offline check when the ZIP is unavailable.
GROUPS_SHA256 = "73f8964afc29b5089a12ffb7174a2d888330aba2e4ba0ea82054b24605396b26"
FLAGGED = "Jobs at higher automation risk"
ARCHETYPES = {
    FLAGGED, "Jobs that will reorganize", "Jobs that grow with AI",
    "Jobs with less immediate change",
}

# Major SOC prefix -> one representative key in the shared ACS crosswalk.
# Several ACS leaves pool into healthcare, protection and transportation.
# Two combined groups must be kept together before any local reweighting.
SOC_LEAF = {
    "11": 4, "13": 5, "15": 7, "17": 8, "19": 9, "21": 11, "23": 12,
    "25": 13, "27": 14, "29+31": 16, "33": 21, "35": 23, "37": 24,
    "39": 25, "41": 27, "43": 28, "45": 30, "47": 31, "49": 32,
    "51": 34, "53": 35,
}
POOLED_LABELS = {
    "15": "Computer and mathematical",
    "27": "Arts, design, entertainment, sports and media",
}


def occupation_code(row: dict) -> str:
    code = row["occupation_code"]
    if re.fullmatch(r"[0-9]{2}-[0-9]{4}\.[0-9]{2}", code):
        return code
    # One malformed code in the pinned release. Keep the supplied
    # classification and weight. Never infer a match from a partial title.
    if (row["occupation_name"] == "Mathematicians" and code == "Jobs that will reorganize"
            and row["archetype"] == FLAGGED and row["estimated_2024_employment"] == "2,220"):
        return "15-2021.00"
    raise ValueError(f"Unexpected O*NET code {code!r} for {row['occupation_name']}")


def read_weights(archive: Path) -> dict:
    with ZipFile(archive) as z:
        content = z.read(MEMBER)
    if hashlib.sha256(content).hexdigest() != CSV_SHA256:
        raise ValueError("OpenAI CSV checksum changed. Review the new release before using it.")
    by_prefix = {prefix: soc for soc in SOC_LEAF for prefix in soc.split("+")}
    weights = {soc: [0, 0, 0] for soc in SOC_LEAF}
    seen = set()
    for row in csv.DictReader(io.StringIO(content.decode("utf-8-sig"))):
        code = occupation_code(row)
        jobs = int(row["estimated_2024_employment"].replace(",", ""))
        if (code in seen or code[:2] not in by_prefix or jobs < 0
                or row["archetype"] not in ARCHETYPES):
            raise ValueError(f"Invalid or duplicate row for {code}")
        seen.add(code)
        counts = weights[by_prefix[code[:2]]]
        counts[0] += 1
        counts[1] += jobs
        if row["archetype"] == FLAGGED:
            counts[2] += jobs
    return weights


def build(weights: dict, acs_file: Path | None = None) -> dict:
    if hashlib.sha256(json.dumps(weights, sort_keys=True).encode()).hexdigest() != GROUPS_SHA256:
        raise ValueError("Occupation group weights differ from the pinned OpenAI release")
    groups, rates = [], {}
    for soc, leaf in SOC_LEAF.items():
        categories = acs.ACS_VARS[leaf]
        rows, total, flagged = weights[soc]
        rates[categories] = flagged / total
        groups.append({
            "soc": soc,
            "label": POOLED_LABELS.get(soc, acs.PRETTY_CATEGORY[categories[0]]),
            "categories": list(categories),
            "rows": rows, "employment": total, "flagged": flagged,
            "share": rates[categories],
        })
    if set(rates) != set(acs.ACS_GROUPS) or len(rates) != len(groups):
        raise ValueError("SOC mapping must cover every ACS group exactly once")

    # Undo count-preserving splits of computer/math and arts/media. Only
    # resident counts enter this calculation. No JobsData risk scores or
    # regional title estimates are used. Optionally check every input against
    # the complete, checksum-verified C24010 release.
    cache = json.loads(acs.OUT_DETAIL_PATH.read_text())
    counts = {fips: (total, local) for fips, _, total, _, local in acs.county_inputs(cache, None)}
    if acs_file is not None:
        raw = {f: (n, c) for f, _, n, _, c in acs.county_inputs(None, acs_file)}
        if counts != raw:
            raise ValueError("Local counts differ from the raw ACS file")
    if len(counts) != acs.COUNTY_COUNT or len(counts) != len(cache["counties"]):
        raise ValueError("Missing or duplicate county FIPS code")

    shares = {}
    national = dict.fromkeys(rates, 0)
    for fips, (total, local) in sorted(counts.items()):
        if total <= 0 or min(local.values()) < 0 or sum(local.values()) != total:
            raise ValueError(f"Invalid ACS occupation totals for {fips}")
        shares[fips] = round(math.fsum(local[g] * rate for g, rate in rates.items()) / total, 8)
        if not fips.startswith("72"):
            for g, n in local.items():
                national[g] += n
    # National C24010_E001 is the 50 states plus DC. Never average counties.
    if sum(national.values()) != 161_297_155:
        raise ValueError("County totals differ from the 2020–24 ACS U.S. row")
    us = math.fsum(national[g] * rate for g, rate in rates.items()) / sum(national.values())
    return {
        "attribution": "Chatterji et al. (2026), OpenAI Signals v3.0, AI Jobs Transition Framework",
        "sourceUrl": "https://openai.com/signals/data-download/",
        "downloadUrl": DOWNLOAD,
        "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
        "occupationCsvSha256": CSV_SHA256,
        "acsUrl": acs.ACS_URL,
        "sourceSha256": acs.ACS_SHA256,
        "method": (
            "JobsData grouped OpenAI's 2024 national employment weights and higher automation risk "
            "classifications into 21 groups, correcting one malformed code by title (Mathematicians, "
            "15-2021.00). We applied the fractions to 2020–24 ACS employed residents ages 16+. "
            "The U.S. includes D.C. and excludes Puerto Rico. These estimates do not predict layoffs."
        ),
        "groups": groups,
        "usShare": round(us, 8),
        "countyShares": shares,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--openai-file", type=Path, help="AI Jobs Transition Framework release ZIP")
    parser.add_argument("--acs-file", type=Path, help="Compare all cached counts to raw C24010")
    parser.add_argument("--check", action="store_true", help="Verify the checked-in artifact")
    args = parser.parse_args()
    if args.openai_file:
        weights = read_weights(args.openai_file)
    elif args.check:
        groups = json.loads(OUTPUT.read_text())["groups"]
        weights = {g["soc"]: [g["rows"], g["employment"], g["flagged"]] for g in groups}
    else:
        parser.error("Rebuilding requires --openai-file. Use --check for offline verification.")
    result = build(weights, args.acs_file)
    if args.check:
        if result != json.loads(OUTPUT.read_text()):
            raise SystemExit("Stale county comparison. Rebuild with the pinned OpenAI release.")
        print(f"Verified {len(result['countyShares'])} counties and the U.S. comparison.")
    else:
        OUTPUT.write_text(json.dumps(result, separators=(",", ":")) + "\n")
        print(f"Wrote {OUTPUT} ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
