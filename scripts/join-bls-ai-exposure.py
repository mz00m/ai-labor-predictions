#!/usr/bin/env python3
"""Build the 2025 BLS employment matrix → JobsData crosswalk.

Read the BLS workbook and Table 1.2. Only a direct Occupational Outlook
Handbook link may identify a profile. See scripts/onet/README.md.
"""
import argparse
import html
import json
import re
from collections import Counter
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src/data"
TABLE_URL = "https://www.bls.gov/emp/tables/emp-by-detailed-occupation.htm"
EXPOSURE_URL = "https://www.bls.gov/emp/ind-occ-matrix/ai-exposure-categories.xlsx"
LEVELS = {"Low", "Moderate", "High", "Very high"}


def categories(path):
    book = load_workbook(path, read_only=True, data_only=True)
    try:
        rows = iter(book.worksheets[0].values)
        next(rows)
        headers = next(rows)
        if headers[2] != "Employment, 2025" or headers[3] != "Employment, 2035":
            raise ValueError("Expected the 2025–35 exposure workbook")
        output = {}
        for row in rows:
            title, code, jobs = row[:3]
            if not re.fullmatch(r"\d{2}-\d{4}", str(code)):
                continue
            if code in output or row[12] not in LEVELS:
                raise ValueError(f"Duplicate or invalid exposure for {code}")
            output[code] = (title, round(jobs * 1000), row[12])
        if len(output) != 831:
            raise ValueError(f"Unexpected number of exposure records: {len(output)}")
        return output
    finally:
        book.close()


def build_crosswalk(profiles, page, exposure):
    if "Employment, 2025" not in page or "Employment, 2035" not in page:
        raise ValueError("Expected Table 1.2 for 2025–35")
    slugs = {job["url"]: job["slug"] for job in profiles}
    if len(slugs) != len(profiles) or len(set(slugs.values())) != len(profiles):
        raise ValueError("Expected unique OOH links and unique profile slugs")
    by_soc = {}
    seen = set()
    for row in re.findall(r"<tr\b[^>]*>(.*?)</tr>", page, re.S):
        columns = re.findall(r"<t[dh]\b[^>]*>(.*?)</t[dh]>", row, re.S)
        if len(columns) != 16:
            continue
        clean = [html.unescape(re.sub("<[^>]*>", "", cell)).strip() for cell in columns]
        title, code, kind, thousands = clean[:4]
        if kind != "Line item":
            continue  # Summary rows would double-count constituent jobs.
        jobs = round(float(thousands.replace(",", "")) * 1000)
        if code in seen or exposure[code][:2] != (title, jobs):
            raise ValueError(f"Duplicate or inconsistent BLS line {code}")
        seen.add(code)
        links = re.findall(r'href="([^"]+)"', columns[-1])
        if len(links) > 1:
            raise ValueError(f"Ambiguous OOH links for {code}: {links}")
        slug = slugs.get(links[0]) if links else None
        if slug:
            by_soc[code] = {"slug": slug, "title": title, "jobs": jobs, "exposure": exposure[code][2]}
    if seen != exposure.keys():
        raise ValueError("Table 1.2 and exposure codes do not agree")
    linked = Counter()
    for line in by_soc.values():
        linked[line["slug"]] += line["jobs"]
    for profile in profiles:
        slug, jobs = profile["slug"], profile["jobs"]
        # The matrix rounds each individual line to hundreds independently.
        if jobs and (slug not in linked or abs(linked[slug] - jobs) > 200):
            raise ValueError(f"Employment mismatch for {slug}: {linked[slug]} vs {jobs}")
    if len(by_soc) != 605 or len(linked) != 341:
        raise ValueError("Review changes to profile and line-item coverage")
    return {"year": 2025, "source": TABLE_URL, "exposureSource": EXPOSURE_URL, "bySoc": by_soc}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("xlsx", type=Path)
    parser.add_argument("--table", type=Path, default=ROOT / "db/onet/detailed.html")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--apply", action="store_true")
    mode.add_argument("--check", action="store_true")
    args = parser.parse_args()
    crosswalk = build_crosswalk(
        json.loads((DATA / "karpathy-jobs.json").read_text(encoding="utf8")),
        args.table.read_text(encoding="utf8"),
        categories(args.xlsx),
    )
    records = crosswalk["bySoc"]
    print(f"{len(records)} detailed BLS lines cover {sum(x['jobs'] for x in records.values()):,} jobs")
    target = DATA / "bls-occupation-crosswalk.json"
    if args.check:
        if crosswalk != json.loads(target.read_text(encoding="utf8")):
            raise ValueError("Published crosswalk differs from the BLS workbooks")
        print("All linked occupations match both BLS sources.")
    elif args.apply:
        target.write_text(json.dumps(crosswalk, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
        print("Crosswalk updated. Rebuild enriched profiles with npx tsx scripts/enrich-occupations.ts.")
    else:
        print("Dry run. Use --apply to save the crosswalk.")


if __name__ == "__main__":
    main()
