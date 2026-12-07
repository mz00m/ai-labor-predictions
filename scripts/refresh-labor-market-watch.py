"""Refresh the public BLS-backed dataset. Fails closed if API and release disagree."""
import argparse
import json
import re
from datetime import datetime
from pathlib import Path
from urllib.request import Request, urlopen
from html import unescape

LATEST = "https://www.bls.gov/news.release/jolts.htm"
API = "https://api.bls.gov/publicAPI/v2/timeseries/data/"
OUT = Path(__file__).resolve().parents[1] / "src/data/labor-market-watch.json"
SERIES = {
    "national": ("Total", "000000", "U.S. total nonfarm"),
    "information": ("Information", "510000", "Information"),
    "professional": ("Professional and business services", "540099", "Professional and business services"),
}
METRICS = {"openings": ("JOR", 1), "hires": ("HIR", 2), "layoffs": ("LDR", 5)}
FIRST_YEAR = 2022


def load(url, payload=None):
    body = json.dumps(payload).encode() if payload else None
    headers = {"User-Agent": "JobsData.ai research refresh (https://www.jobsdata.ai/)"}
    if payload:
        headers["Content-Type"] = "application/json"
    with urlopen(Request(url, data=body, headers=headers), timeout=35) as response:
        return response.read().decode("utf-8", errors="replace")


def release_metadata(html):
    published = re.search(
        r"For release[^\n]*?([A-Z][a-z]+ \d{1,2}, 20\d\d)\s+USDL", html)
    period = re.search(
        r"JOB OPENINGS AND LABOR TURNOVER\s*[–—�-]\s*([A-Z]+)\s+(20\d\d)", html)
    if not published or not period:
        raise ValueError("Could not verify release date and report month from BLS")
    release = datetime.strptime(published[1], "%B %d, %Y")
    month = datetime.strptime(period[1].title() + " " + period[2], "%B %Y")
    next_match = re.search(
        r"scheduled to be\s+published on [A-Z][a-z]+, ([A-Z][a-z]+ \d{1,2}, 20\d\d)", html)
    next_publication = datetime.strptime(next_match[1], "%B %d, %Y") if next_match else None
    return release, month, next_publication


def cross_check(html, number, label, value):
    table = re.search(r'<table\b[^>]*\bid="jolts_table' + str(number) + r'"[^>]*>(.*?)</table>', html, re.S)
    if not table or "seasonally adjusted" not in table[1]:
        raise ValueError(f"Missing seasonally adjusted Table {number}")
    for row in re.findall(r"<tr\b[^>]*>(.*?)</tr>", table[1], re.S):
        th = re.search(r"<th\b[^>]*>(.*?)</th>", row, re.S)
        if th and unescape(re.sub("<[^>]+>", "", th[1])).strip() == label:
            # Latest published level/rate precedes the change column. Verify the rate header association.
            cell = re.search(
                r'<td\b[^>]*\bheaders="([^"]+\bjolts_table' + str(number)
                + r'\.h\.1\.8\s+jolts_table' + str(number)
                + r'\.h\.2\.12)"[^>]*>\s*<span class="datavalue">([0-9.]+)</span>', row)
            if cell and float(cell[2]) == value:
                return
            raise ValueError(f"API and release disagree or layout changed: Table {number}, {label}")
    raise ValueError(f"Missing row in Table {number}: {label}")


def build():
    doc = load(LATEST)
    released, month, next_release = release_metadata(doc)
    period = month.strftime("%Y-%m")
    source = "https://www.bls.gov/news.release/archives/jolts_" + released.strftime("%m%d%Y") + ".htm"
    archive = load(source)
    if release_metadata(archive)[:2] != (released, month):
        raise ValueError("Archived release doesn't match the current release")
    requests = {name: {metric: f"JTS{industry}000000000{suffix}"
                       for metric, (suffix, _) in METRICS.items()}
                for name, (_, industry, _) in SERIES.items()}
    identifiers = [identifier for values in requests.values() for identifier in values.values()]
    result = json.loads(load(API, {"seriesid": identifiers, "startyear": str(FIRST_YEAR),
                                   "endyear": str(month.year)}))
    if result.get("status") != "REQUEST_SUCCEEDED":
        raise ValueError(f"BLS API failed: {str(result.get('message'))[:250]}")
    actual = {s["seriesID"]: s["data"] for s in result["Results"]["series"]}
    if set(actual) != set(identifiers):
        raise ValueError("Unexpected set of series in BLS response")
    expected = [f"{year}-{m:02}" for year in range(FIRST_YEAR, month.year + 1)
                for m in range(1, 13) if (year, m) <= (month.year, month.month)]
    sectors = {}
    for sector, (label, industry, name) in SERIES.items():
        observations = {p: {"period": p, "preliminary": False} for p in expected}
        for metric, identifier in requests[sector].items():
            found = {}
            for item in actual[identifier]:
                if not re.fullmatch(r"M(0[1-9]|1[0-2])", item["period"]):
                    continue
                key = item["year"] + "-" + item["period"][1:]
                if key in found:
                    raise ValueError(f"Duplicate month in {identifier}: {key}")
                value = float(item["value"])
                if not 0 <= value <= 100:
                    raise ValueError(f"Invalid rate in {identifier}: {item['value']}")
                found[key] = value
                if key in observations and any(f.get("code") == "P" for f in item["footnotes"]):
                    observations[key]["preliminary"] = True
            if set(found) != set(expected):
                raise ValueError(f"Missing/unexpected months in {identifier}; publication and API may be out of sync")
            cross_check(archive, METRICS[metric][1], label, found[period])
            for key, value in found.items():
                observations[key][metric] = value
        sectors[sector] = {"name": name, "blsIndustryCode": industry,
                           "series": requests[sector], "observations": list(observations.values())}
    return {"version": "1.0", "publisher": "U.S. Bureau of Labor Statistics",
            "survey": "Job Openings and Labor Turnover Survey", "geography": "United States",
            "frequency": "monthly", "seasonalAdjustment": "seasonally adjusted",
            "latestPeriod": period, "publishedOn": released.date().isoformat(),
            "nextScheduledRelease": next_release.date().isoformat() if next_release else None,
            "source": source, "api": API, "units": "percent",
            "denominators": {"hires": "employment", "layoffs": "employment", "openings": "employment plus openings"},
            "sectors": sectors}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Check for a new validated snapshot without writing")
    args = parser.parse_args()
    data = build()
    encoded = json.dumps(data, indent=2) + "\n"
    previous = json.loads(OUT.read_text()) if OUT.exists() else None
    if previous and (data["latestPeriod"] < previous["latestPeriod"] or data["publishedOn"] < previous["publishedOn"]):
        raise ValueError("Refusing to overwrite with an older release")
    unchanged = OUT.exists() and OUT.read_text() == encoded
    if not args.check and not unchanged:
        temporary = OUT.with_suffix(".json.tmp")
        temporary.write_text(encoded)
        temporary.replace(OUT)
    print(f'{"Unchanged" if unchanged else ("New snapshot available" if args.check else "Wrote verified snapshot")}: {data["latestPeriod"]}, released {data["publishedOn"]}')


if __name__ == "__main__":
    main()
