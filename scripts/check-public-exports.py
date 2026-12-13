"""Compare the running JobsData build with this checkout. Uses standard Python only.

Run after building and starting the site, e.g.
python3 scripts/check-public-exports.py http://127.0.0.1:3000
"""
import argparse
import csv
import io
import json
from pathlib import Path
from urllib.request import urlopen
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


def check(condition, message):
    if not condition:
        raise ValueError(message)


def audit(base):
    def get(path):
        with urlopen(base.rstrip("/") + path, timeout=30) as response:
            return response.read().decode("utf-8-sig")

    registry = json.loads((ROOT / "src/data/confirmed-sources.json").read_text())["sources"]
    public = {key for key, entry in registry.items() if entry.get("verified") is True
              and not entry.get("synthetic") and entry.get("_action") != "REMOVE"}

    for fmt in ("json", "csv", "csl-json"):
        ids = []
        limit = 500
        while len(ids) < len(public):
            path = f"/api/v1/research/sources?limit={limit}&offset={len(ids)}&format={fmt}"
            raw = get(path)
            if fmt == "csv":
                rows = list(csv.DictReader(io.StringIO(raw)))
            elif fmt == "json":
                payload = json.loads(raw)
                check(payload["total"] == len(public), "Unexpected public catalog size")
                rows = payload["sources"]
            else:
                rows = json.loads(raw)
            check(len(rows) == min(limit, len(public) - len(ids)), f"{fmt} pagination error")
            ids.extend(row["id"] for row in rows)
        check(set(ids) == public and len(ids) == len(public), f"{fmt} IDs differ from public registry")
        print(f"Matched {len(ids)} entries in {fmt}")

    expected = {json.loads(f.read_text())["slug"] for f in (ROOT / "src/data/predictions").glob("*/*.json")}
    charts = json.loads(get("/api/v1/predictions"))["predictions"]
    check({p["slug"] for p in charts} == expected and len(charts) == len(expected), "Chart list mismatch")
    cited = set()
    for chart in charts:
        slug = chart["slug"]
        detail = json.loads(get("/api/v1/predictions/" + slug))
        summary = chart["seriesSummary"]
        check(detail["seriesSummary"] == summary, f"{slug} summary mismatch")
        series = [row for row in detail["history"] if row["inChartSeries"]]
        check(len(series) == detail["comparablePublicPointCount"], f"{slug} count mismatch")
        check(chart["archiveAggregate"] == (not series) == (summary is None), f"{slug} flag mismatch")
        if series:
            latest = max(series, key=lambda row: row["date"])
            check((summary["count"], summary["latestValue"], summary["latestDate"]) ==
                  (len(series), latest["value"], latest["date"]), f"{slug} latest value mismatch")
        cited.update(s["id"] for s in detail["sources"])
    check(cited <= public, f"Missing citations: {sorted(cited - public)}")
    print(f"Matched {len(charts)} charts with {len(cited)} public citations")

    paths = [item.text for item in ET.fromstring(get("/sitemap.xml")).findall(".//{*}loc")]
    check(len(set(paths)) == len(paths), "Duplicate sitemap URLs")
    for slug in expected:
        check(f"https://jobsdata.ai/predictions/{slug}" in paths, f"Missing {slug} in sitemap")
    print(f"Found all chart pages in {len(paths)} unique sitemap URLs")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base", nargs="?", default="http://127.0.0.1:3000")
    audit(parser.parse_args().base)
