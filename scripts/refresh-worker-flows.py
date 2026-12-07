"""Refresh BLS CPS status flows. Archive a verified snapshot, not a live API proxy."""
import argparse
from datetime import datetime
from html import unescape
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen

SOURCE = "https://www.bls.gov/web/empsit/cps_flows_recent.htm"
RELEASE = "https://www.bls.gov/news.release/empsit.htm"
API = "https://api.bls.gov/publicAPI/v2/timeseries/data/"
OUT = Path(__file__).resolve().parents[1] / "src/data/worker-flows.json"
SERIES = {
    "employed": ("LNS17100000", "Unemployed to employed"),
    "unemployed": ("LNS17500000", "Unemployed to unemployed"),
    "notInLaborForce": ("LNS17900000", "Unemployed to not in labor force"),
}
FIRST_YEAR = 2022
MONTHS = dict(zip(("Jan Feb Mar Apr May June July Aug Sept Oct Nov Dec").split(), range(1, 13)))


def load(url, payload=None):
    body = json.dumps(payload).encode() if payload is not None else None
    headers = {"User-Agent": "JobsData.ai public research refresh (https://www.jobsdata.ai/)"}
    if body:
        headers["Content-Type"] = "application/json"
    with urlopen(Request(url, data=body, headers=headers), timeout=35) as response:
        return response.read().decode("utf-8", errors="replace")


def words(markup):
    return " ".join(unescape(re.sub("<[^>]+>", " ", markup)).split())


def table_rows(doc):
    table = re.search(r'<table\b[^>]*\bid="cps_lfflow_t02"[^>]*>(.*?)</table>', doc, re.S)
    body = re.search(r"<tbody>(.*?)</tbody>", table[1], re.S) if table else None
    if not body or not re.search(r'<th [^>]*id="cps_lfflow_t02.h.1.5">Seasonally adjusted</th>', table[1]):
        raise ValueError("Cannot identify official seasonally adjusted CPS flow series")
    columns = re.findall(
        r'<th [^>]*headers="cps_lfflow_t02.h.1.5"[^>]*id="(cps_lfflow_t02\.h\.2\.\d+)">(.*?)</th>',
        table[1], re.S)
    if len(columns) < 2:
        raise ValueError("Cannot identify the last period")
    periods = {}
    for col_id, label in columns:
        tokens = re.fullmatch(r"\w+\.? to (\w+)\.? (20\d{2})", words(label))
        if not tokens:
            raise ValueError("Unexpected BLS column label")
        periods[col_id] = f"{tokens[2]}-{MONTHS[tokens[1]]:02d}"
    seen = set()
    for markup in re.findall(r"<tr\b[^>]*>(.*?)</tr>", body[1], re.S):
        heading = re.search(r"<th\b[^>]*>(.*?)</th>", markup, re.S)
        label = words(heading[1]) if heading else ""
        if label in seen or label not in [value[1] for value in SERIES.values()]:
            continue
        cells = re.findall(r'<td headers="[^"]*?(cps_lfflow_t02\.h\.2\.\d+)"[^>]*>(.*?)</td>', markup, re.S)
        values = {periods[col_id]: parse_value(words(value)) for col_id, value in cells if col_id in periods}
        if set(values) != set(periods.values()):
            raise ValueError(f"Could not verify all columns for {label}")
        seen.add(label)
        yield label, values


def parse_value(s):
    return None if s == "-" else int(s.replace(",", ""))


def build():
    verified = dict(table_rows(load(SOURCE)))
    if set(verified) != {s[1] for s in SERIES.values()}:
        raise ValueError("Missing row in official CPS table")
    latest = max(verified[SERIES["employed"][1]])
    doc = load(RELEASE)
    release = re.search(r"\(ET\)\s+[A-Za-z]+,\s+([A-Z][a-z]+ \d{1,2}, 20\d\d)", doc)
    period = re.search(r"THE EMPLOYMENT SITUATION\s*[^\w\s]+\s*([A-Z]+)\s+(20\d\d)", doc)
    if not release or not period:
        raise ValueError("Cannot verify latest Employment Situation release date and month")
    known = datetime.strptime(period[1].title() + " " + period[2], "%B %Y").strftime("%Y-%m")
    if known != latest:
        raise ValueError(f"Latest release and flows not in sync: {known}, {latest}")
    published = datetime.strptime(release[1], "%B %d, %Y").date()
    ids = [s[0] for s in SERIES.values()]
    results = json.loads(load(API, {"seriesid": ids, "startyear": str(FIRST_YEAR), "endyear": latest[:4]}))
    if results.get("status") != "REQUEST_SUCCEEDED":
        raise ValueError("BLS API did not return data")
    expected = [f"{year}-{m:02}" for year in range(FIRST_YEAR, int(latest[:4]) + 1)
                for m in range(1, 13) if f"{year}-{m:02}" <= latest]
    returned = {s["seriesID"]: s["data"] for s in results["Results"]["series"]}
    if set(returned) != set(ids):
        raise ValueError("Unexpected series set")
    months = {p: {"period": p} for p in expected}
    for key, (identifier, label) in SERIES.items():
        observations = {}
        for obs in returned[identifier]:
            if not re.fullmatch("M(0[1-9]|1[0-2])", obs["period"]):
                continue
            p = obs["year"] + "-" + obs["period"][1:]
            if p in observations:
                raise ValueError(f"Duplicate period in {identifier}")
            observations[p] = parse_value(obs["value"])
        if set(observations) != set(expected) or any(observations.get(p) != v for p, v in verified[label].items()):
            raise ValueError(f"Recent table and API do not match for {label}")
        for p, value in observations.items():
            if value is not None and value < 0:
                raise ValueError(f"Negative count in {identifier}")
            months[p][key] = value
    for row in months.values():
        values = [row[k] for k in SERIES]
        populated = sum(x is not None for x in values)
        if populated not in (0, len(SERIES)) or populated and sum(values) == 0:
            raise ValueError(f"Partial or zero denominator for {row['period']}")
    if any(months[latest][k] is None for k in SERIES):
        raise ValueError("Latest published flow is incomplete")
    return {"version": "1.0", "publisher": "U.S. Bureau of Labor Statistics",
            "survey": "Current Population Survey research labor force flows", "geography": "United States",
            "population": "Civilian noninstitutional population age 16 and older",
            "period": "Destination month; origin is the previous month", "units": "Thousands of people, seasonally adjusted",
            "latestPeriod": latest, "publishedOn": published.isoformat(), "source": SOURCE,
            "edition": f"https://www.bls.gov/news.release/archives/empsit_{published:%m%d%Y}.htm",
            "sourceSeries": {k: v[0] for k, v in SERIES.items()}, "observations": list(months.values())}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    data = build()
    encoded = json.dumps(data, indent=2) + "\n"
    previous = json.loads(OUT.read_text()) if OUT.exists() else None
    if previous and (data["latestPeriod"] < previous["latestPeriod"] or data["publishedOn"] < previous["publishedOn"]):
        raise ValueError("Refusing to overwrite a newer edition")
    changed = not OUT.exists() or OUT.read_text() != encoded
    if changed and not args.check:
        tmp = OUT.with_suffix(".json.tmp")
        tmp.write_text(encoded)
        tmp.replace(OUT)
    print(f"{'New verified snapshot' if changed else 'No change'}: {data['latestPeriod']} (released {data['publishedOn']})")


if __name__ == "__main__":
    main()
