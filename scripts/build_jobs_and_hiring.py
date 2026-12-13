"""Build /growth's monthly BLS snapshot from two archived, seasonally adjusted tables.

Pass the two *release dates*, e.g.
python3 scripts/build_jobs_and_hiring.py 2026-12-04 2026-12-01
"""
import argparse
from datetime import date, datetime
from html import unescape
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen

OUT = Path(__file__).resolve().parents[1] / "src/data/jobs-and-hiring.json"
INDUSTRIES = [
    "Mining and logging", "Construction", "Manufacturing",
    "Trade, transportation, and utilities", "Information", "Financial activities",
    "Professional and business services", "Private education and health services",
    "Leisure and hospitality", "Other services", "Government",
]


def previous(period):
    return period.replace(month=period.month - 1) if period.month > 1 else date(period.year - 1, 12, 1)


def month(cell):
    # BLS prints Sept., June and July as well as standard three-letter names.
    parsed = re.fullmatch(r"([A-Za-z]+)\.?\s*(20\d\d)(?:\(p\))?", cell)
    if not parsed:
        raise ValueError(f"Unexpected date {cell}")
    return datetime.strptime(parsed[1][:3] + parsed[2], "%b%Y").date()


def release(name, published, table_id):
    url = f"https://www.bls.gov/news.release/archives/{name}_{published:%m%d%Y}.htm"
    with urlopen(Request(url, headers={"User-Agent": "JobsData.ai research (https://jobsdata.ai/)"}), timeout=35) as r:
        doc = r.read().decode("cp1252", errors="replace")
    table = re.search(fr'<table\b[^>]*id="{table_id}"[^>]*>(.*?)</table>', doc, re.S)
    if not table or f"{published:%B} {published.day}, {published.year}" not in doc:
        raise ValueError(f"Wrong release or missing table: {url}")
    rows = []
    for row in re.findall(r"<tr\b[^>]*>(.*?)</tr>", table[1], re.S):
        cells = re.findall(r"<t[dh]\b[^>]*>(.*?)</t[dh]>", row, re.S)
        rows.append([" ".join(unescape(re.sub(r"<[^>]+>", "", c)).split()) for c in cells])
    payrolls = name == "empsit"
    if payrolls:
        if rows[0][1:] != ["Not seasonally adjusted", "Seasonally adjusted"] or "[In thousands]" not in table[1]:
            raise ValueError("Unexpected payroll units or adjustment")
        year, prior, latest, change = 5, 7, 8, 9
    else:
        if "Hires levels and rates by industry and region, seasonally adjusted" not in table[1] or rows[0][1] != "Levels (in thousands)":
            raise ValueError("Expected seasonally adjusted hires in thousands")
        year, prior, latest, change = 1, 4, 5, 6
    period = month(rows[1][latest - 1])
    if (month(rows[1][year - 1]) != period.replace(year=period.year - 1)
            or month(rows[1][prior - 1]) != previous(period)
            or period >= published or (not payrolls and month(rows[1][10]) != period)):
        raise ValueError("Unexpected month columns")

    def values(label):
        row, = [r for r in rows if r and r[0] == label]
        if len(row) != (10 if payrolls else 13):
            raise ValueError(f"Unexpected columns for {label}")
        old, last, current, delta = [int(row[i].replace(",", "")) * 1000 for i in (year, prior, latest, change)]
        if current - last != delta or min(old, last, current) < 0:
            raise ValueError(f"Invalid levels or monthly change for {label}")
        result = dict(yearAgo=old, prior=last, latest=current)
        if not payrolls:
            result["rate"] = float(row[11])
        return result

    total = values("Total nonfarm" if payrolls else "Total")
    sectors = {name: values(name) for name in INDUSTRIES}
    for field in ("yearAgo", "prior", "latest"):
        if abs(total[field] - sum(s[field] for s in sectors.values())) > 6000:
            raise ValueError(f"Industries don't reconcile with total ({field})")
    return dict(url=f"{url}#{table_id}", published=published.isoformat(), period=period.strftime("%Y-%m"),
                total=total, sectors=sectors)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("employment", type=date.fromisoformat)
    parser.add_argument("jolts", type=date.fromisoformat)
    args = parser.parse_args()
    snapshot = {"payroll": release("empsit", args.employment, "ces_table1"),
                "hires": release("jolts", args.jolts, "jolts_table2")}
    OUT.write_text(json.dumps(snapshot, indent=2, allow_nan=False) + "\n")
