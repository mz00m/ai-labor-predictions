#!/usr/bin/env python3
"""Refresh the CES snapshot. Public API v1 works without a registration key."""
import json
import math
import os
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[2]
TAXONOMY_PATH = ROOT / "src/data/signals/taxonomy.json"
OUTPUT_PATH = ROOT / "src/data/signals/bls_employment.json"


def series_catalog():
    taxonomy = json.loads(TAXONOMY_PATH.read_text())
    series = [
        dict(s, industry=key)
        for key, industry in taxonomy["industries"].items()
        for s in industry.get("blsSeries", [])
    ]
    ids = [s["id"] for s in series]
    if not ids or len(ids) != len(set(ids)) or any(
        not (len(s) == 13 and s.startswith("CEU") and s[3:].isdigit() and s.endswith("01"))
        for s in ids
    ):
        raise ValueError("Expected unique, unadjusted CES all-employees series IDs.")
    return series


def fetch(ids, first_year, last_year):
    request = Request(
        "https://api.bls.gov/publicAPI/v1/timeseries/data/",
        data=json.dumps(
            dict(seriesid=ids, startyear=str(first_year), endyear=str(last_year))
        ).encode(),
        headers={"Content-Type": "application/json"},
    )
    with urlopen(request, timeout=60) as response:
        payload = json.load(response)
    if payload.get("status") != "REQUEST_SUCCEEDED" or payload.get("message"):
        raise ValueError(f"BLS returned status/messages: {payload.get('status')}, {payload.get('message')}")
    series = payload["Results"]["series"]
    if sorted(s["seriesID"] for s in series) != sorted(ids):
        raise ValueError("Returned BLS series do not match requested IDs.")
    return series


def month_index(month):
    year, value = map(int, month.split("-"))
    if not 1 <= value <= 12:
        raise ValueError(f"Not a calendar month: {month}")
    return 12 * year + value - 1


def build_snapshot(catalog, now, previous=None, requester=fetch):
    ids = [s["id"] for s in catalog]
    data = {sid: {} for sid in ids}
    for first_year in range(2020, now.year + 1, 10):
        last_year = min(first_year + 9, now.year)
        for i in range(0, len(ids), 25):
            for row in requester(ids[i:i+25], first_year, last_year):
                sid = row["seriesID"]
                for item in row["data"]:
                    if item["period"] == "M13":
                        continue
                    month = f"{item['year']}-{item['period'].removeprefix('M')}"
                    index = month_index(month)
                    value = float(item["value"])
                    if not (12 * first_year <= index < 12 * (last_year + 1)) or index > month_index(now.strftime("%Y-%m")):
                        raise ValueError(f"{sid}: period outside requested range: {month}")
                    if month in data[sid] or not math.isfinite(value) or value <= 0:
                        raise ValueError(f"{sid}: duplicate or invalid observation: {month}")
                    data[sid][month] = value
    outputs = []
    current_month = month_index(now.strftime("%Y-%m"))
    existing = {
        row["id"]: max(p["month"] for p in row["data"])
        for row in (previous or {}).get("series", []) if row["data"]
    }
    for source in catalog:
        sid = source["id"]
        observations = sorted(data[sid].items())
        indices = [month_index(month) for month, _ in observations]
        if (not indices or indices[0] != 12 * 2020 or
            indices != list(range(indices[0], indices[-1] + 1)) or
            current_month - indices[-1] > 4 or observations[-1][0] < existing.get(sid, "")):
            raise ValueError(f"{sid}: missing, stale or regressed payroll history")
        outputs.append(dict(source, data=[dict(month=m, value=v) for m, v in observations]))
    return dict(fetchedAt=now.strftime("%Y-%m-%dT%H:%M:%SZ"), series=outputs)


def main():
    previous = json.loads(OUTPUT_PATH.read_text()) if OUTPUT_PATH.exists() else {}
    output = build_snapshot(series_catalog(), datetime.now(timezone.utc), previous)
    if output["series"] == previous.get("series"):
        print("Verified BLS snapshot; observations unchanged.")
        return
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", dir=OUTPUT_PATH.parent, delete=False) as file:
            temporary = Path(file.name)
            json.dump(output, file, indent=2)
            file.write("\n")
        temporary.replace(OUTPUT_PATH)
    finally:
        if temporary:
            temporary.unlink(missing_ok=True)
    for row in output["series"]:
        print(f"{row['id']}: {len(row['data'])} months, through {row['data'][-1]['month']}")


if __name__ == "__main__":
    main()
