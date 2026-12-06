#!/usr/bin/env python3
"""Refresh the fixed PyPI/npm cohort with complete, comparable calendar months."""
import calendar
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
import json
import tempfile
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request, urlopen
from time import sleep

ROOT = Path(__file__).resolve().parents[2] / "src/data/signals"
OUTPUT = ROOT / "monthly_downloads.json"


def month_offset(day, offset):
    year, month = divmod(day.year * 12 + day.month - 1 + offset, 12)
    return date(year, month + 1, 1)


def full_months(rows, provider, first, last):
    points = {}
    for row in rows:
        if provider == "pypi" and row["category"] != "without_mirrors":
            continue
        day = date.fromisoformat(row["date" if provider == "pypi" else "day"])
        if not first <= day <= last:
            continue
        value = row["downloads"]
        if day in points or type(value) is not int or value < 0:
            raise ValueError(f"Duplicate day or invalid count: {day}")
        points[day] = value
    result = []
    for offset in range((last.year - first.year) * 12 + last.month - first.month + 1):
        month = month_offset(first, offset)
        end = calendar.monthrange(month.year, month.month)[1]
        days = [month.replace(day=i) for i in range(1, end + 1)]
        if all(day in points for day in days):
            result.append({"month": month.isoformat()[:7], "downloads": sum(points[day] for day in days)})
    return result


def get_json(url):
    for attempt in range(3):
        try:
            req = Request(url, headers={"User-Agent": "jobsdata.ai public registry monitor"})
            with urlopen(req, timeout=15) as response:
                return json.load(response)
        except (OSError, ValueError):
            if attempt == 2:
                raise
            sleep(2 ** attempt)


def fetch_one(pkg, first, last):
    name, source = pkg["name"], pkg["source"]
    if source == "pypi":
        data = get_json(f"https://pypistats.org/api/packages/{quote(name, safe='')}/overall?mirrors=false")["data"]
    elif source == "npm":
        external = quote(pkg.get("npmName", name), safe="@")
        data = get_json(f"https://api.npmjs.org/downloads/range/{first}:{last}/{external}")["downloads"]
    else:
        raise ValueError(f"Unsupported registry: {source}")
    months = full_months(data, source, first, last)
    required = [month_offset(last, -offset).isoformat()[:7] for offset in range(3, -1, -1)]
    if [p["month"] for p in months][-4:] != required:
        raise ValueError(f"{source}/{name}: lacks complete observations for {required}")
    return {"package": name, "source": source, "data": months}


def main():
    now = datetime.now(timezone.utc)
    # Registry data can lag around midnight/month-end. Use the prior full month
    # only once it has had four full days to settle.
    anchor = now.date() - timedelta(days=4)
    last = month_offset(anchor, 0) - timedelta(days=1)
    first = month_offset(last, -4)
    packages = json.loads((ROOT / "taxonomy.json").read_text())["packages"]
    names = [p["name"] for p in packages]
    if not names or len(set(names)) != len(names):
        raise ValueError("Expected a non-empty, unique registry cohort.")
    prev = json.loads(OUTPUT.read_text())
    prior = {p["package"]: p for p in prev["packages"]}
    def run(pkg):
        try:
            return fetch_one(pkg, first, last), None
        except (OSError, ValueError, KeyError) as err:
            return None, f"{pkg['name']}: {err}"
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(run, packages))
    failures = [error for _, error in results if error]
    if failures:
        raise ValueError("Incomplete registry refresh; kept the prior snapshot:\n" + "\n".join(failures))
    merged = []
    for row, _ in results:
        old = prior.get(row["package"], {})
        if old.get("source") and old["source"] != row["source"]:
            raise ValueError(f"Registry changed for {row['package']}; review before merging.")
        data = {p["month"]: p for p in old.get("data", [])}
        data.update({p["month"]: p for p in row["data"]})
        merged.append(dict(row, data=[data[m] for m in sorted(data)]))
    archived = {row["package"]: row for row in prev.get("archivedPackages", [])}
    archived.update({name: row for name, row in prior.items() if name not in names})
    if sorted(merged, key=lambda r: r["package"]) == sorted(prev["packages"], key=lambda r: r["package"]):
        print(f"Registry data verified through {last:%Y-%m}; unchanged.")
        return
    with tempfile.NamedTemporaryFile(dir=OUTPUT.parent, mode="w", delete=False) as f:
        tmp = Path(f.name)
        try:
            json.dump(dict(fetchedAt=now.strftime("%Y-%m-%dT%H:%M:%SZ"), packages=merged, archivedPackages=list(archived.values())), f, indent=2)
            f.write("\n")
            f.close()
            tmp.replace(OUTPUT)
        finally:
            tmp.unlink(missing_ok=True)
    print(f"Verified {len(merged)} packages through {last:%Y-%m}; preserved historical rows.")


if __name__ == "__main__":
    main()
