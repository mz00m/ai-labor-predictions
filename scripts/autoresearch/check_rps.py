"""Read-only RPS check. Run python3 scripts/autoresearch/check_rps.py.

Exit 0 if the latest wave matches, 1 if it needs review, 2 if unverified.
Earlier differences are informational: JobsData preserves paper and chart vintages.
"""

import csv
from datetime import date, datetime
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
import json
from pathlib import Path
import re
import sys
from urllib.request import urlopen

DATA = Path(__file__).resolve().parents[2] / "src/data"
TRACKER = "https://www.genaiadoptiontracker.com/"
FRED = "https://fred.stlouisfed.org/graph/fredgraph.csv?id="
SERIES = {"work": "RPSGENAIUSAGESHAREWORK", "overall": "RPSGENAIUSAGESHAREALL"}
RPS = ("fred-rps-genai-", "genai-adoption-tracker-", "bick-blandin-deming-", "bick-deming-mind-the-gap-")


def get(url):
    with urlopen(url, timeout=20) as response:
        return response.read().decode("utf-8-sig")


def percent(value):
    value = Decimal(str(value))
    if not value.is_finite() or not 0 <= value <= 100:
        raise ValueError(f"invalid percentage: {value}")
    return value.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)


def quarter(month):
    return month.year * 4 + (month.month - 1) // 3


def parse_fred(text, series):
    rows = csv.reader(text.splitlines(), strict=True)
    if next(rows, None) != ["observation_date", series]:
        raise ValueError(f"unexpected CSV for {series}")
    points = {}
    for stamp, value in rows:
        day = date.fromisoformat(stamp)
        q = quarter(day)
        if day.month % 3 != 1 or day.day != 1 or q in points:
            raise ValueError(f"invalid or duplicate quarter: {stamp}")
        points[q] = percent(value)
    if not points or len(points) != max(points) - min(points) + 1:
        raise ValueError(f"empty or incomplete series: {series}")
    return points


def parse_tracker(html):
    # The authors label the survey field month. FRED labels the quarter start.
    text = " ".join(re.sub(r"<[^>]*>", " ", html).split())
    match = re.search(
        r"GenAI usage ([\d.]+)% [^%]+?([A-Za-z]+ \d{4}) "
        r"GenAI adoption by workers ([\d.]+)% [^%]+?([A-Za-z]+ \d{4})\b", text
    )
    if not match or match[2] != match[4]:
        raise ValueError("missing or inconsistent tracker cards")
    month = datetime.strptime(match[2], "%B %Y").date()
    return month, {"work": percent(match[3]), "overall": percent(match[1])}


def compare(fred, tracker, history, chart, today):
    month, rates = tracker
    latest = quarter(month)
    if month > today or quarter(today) - latest > 2:
        raise ValueError(f"future or stale tracker month: {month:%B %Y}")
    for metric, points in fred.items():
        if max(points) != latest or points[latest] != rates[metric]:
            raise ValueError(f"FRED and tracker disagree on latest {metric} wave")

    local = {"prediction work": {}, "chart work": {}, "chart overall": {}}

    def record(label, day, value):
        q = quarter(day)
        if q in local[label]:
            raise ValueError(f"duplicate quarter in {label}: {day}")
        local[label][q] = (day, percent(value))

    for row in history:
        if any(source.startswith(RPS) for source in row["sourceIds"]):
            day = date.fromisoformat(row["date"])
            record("prediction work", day, row["value"])
    for row in chart:
        day = datetime.strptime(row["date"], "%b %Y").date()
        for metric in SERIES:
            record("chart " + metric, day, row[metric])

    report = [f"{month:%B %Y}: {rates['work']}% work, {rates['overall']}% overall (FRED and tracker)"]
    review = False
    for label, points in local.items():
        if not points or max(points) > latest:
            raise ValueError(f"{label} empty or newer than publisher data")
        metric = label.split()[-1]
        for q, value in sorted(fred[metric].items()):
            observed, old = points.get(q, (None, None))
            if q == latest and (observed != month or old != value):
                review = True
                report.append(f"Review {label}: {observed} {old} -> {month} {value}%")
            elif q != latest and old != value:
                prior = "missing" if old is None else f"{old}%"
                report.append(f"{q // 4} Q{q % 4 + 1} {label}: {prior}, current FRED {value}%")
    return review, report


def main():
    try:
        history = json.loads((DATA / "predictions/adoption/genai-work-adoption.json").read_text())
        chart = json.loads((DATA / "rps-tracker.json").read_text())
        fred = {key: parse_fred(get(FRED + code), code) for key, code in SERIES.items()}
        tracker = parse_tracker(get(TRACKER))
        review, report = compare(fred, tracker, history["history"], chart["series"], date.today())
    except (OSError, ValueError, TypeError, KeyError, InvalidOperation, csv.Error) as exc:
        print(f"RPS unverified: {exc}", file=sys.stderr)
        return 2
    print(*report, sep="\n")
    print("Latest wave needs review." if review else "Latest wave matches JobsData.")
    return int(review)


if __name__ == "__main__":
    sys.exit(main())
