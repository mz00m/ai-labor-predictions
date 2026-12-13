"""Reconcile the chart with a downloaded Census BTOS National.xlsx. No writes.

python3 scripts/check-btos.py /path/to/National.xlsx
https://www.census.gov/hfp/btos/downloads/National.xlsx
"""
import json
import re
import sys
from datetime import date, timedelta
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

CHART = Path(__file__).resolve().parents[1] / "src/data/predictions/adoption/ai-adoption-rate.json"


def read_table(book, number):
    strings = []
    if "xl/sharedStrings.xml" in book.namelist():
        strings = ["".join(s.itertext()) for s in ET.fromstring(book.read("xl/sharedStrings.xml"))]
    rows = []
    for row in ET.fromstring(book.read(f"xl/worksheets/sheet{number}.xml")).findall(".//{*}row"):
        data = {}
        for c in row.findall("{*}c"):
            key = re.sub("[0-9]", "", c.get("r"))
            value = "".join(c.itertext())
            data[key] = strings[int(value)] if c.get("t") == "s" else value
        rows.append(data)
    return rows


def question_seven(rows):
    # Confirm the broader wording and match by question and answer, not row 16.
    yes, = [r for r in rows if r.get("A") == "7" and r.get("D") == "Yes"]
    if "any of its business functions" not in yes["B"]:
        raise ValueError("Review Census question wording before comparing this series")
    return {cycle: float(yes[col].rstrip("%")) for col, cycle in rows[0].items()
            if re.fullmatch(r"20\d{4}", cycle) and cycle >= "202524" and yes.get(col) not in (None, "", ".")}


def extract(filename):
    with ZipFile(filename) as book:
        names = [s.get("name") for s in ET.fromstring(book.read("xl/workbook.xml")).findall(".//{*}sheet")]
        def sheet(name):
            return read_table(book, names.index(name) + 1)
        estimates = question_seven(sheet("Response Estimates"))
        errors = question_seven(sheet("Response Standard Errors"))
        periods = {r["D"]: r for r in sheet("Collection and Reference Dates") if r.get("D") in estimates}

    def day(cycle, col):
        return (date(1899, 12, 30) + timedelta(days=int(periods[cycle][col]))).isoformat()
    return [dict(date=day(c, "H"), referenceStart=day(c, "G"), publishedOn=day(c, "I"),
                 surveyCycle=c, value=estimates[c], standardErrorPP=errors[c]) for c in sorted(estimates)]


if __name__ == "__main__":
    expected = extract(sys.argv[1])
    points = [p for p in json.loads(CHART.read_text())["history"] if p["date"] >= "2025-11-16"]
    if not expected or len(points) != len(expected):
        sys.exit(f"Review coverage: {len(points)} chart points, {len(expected)} workbook cycles")
    for actual, record in zip(points, expected):
        if any(actual.get(k) != v for k, v in record.items()):
            sys.exit(f"Check cycle {record['surveyCycle']}: workbook reports {record}")
    print(f"Matched {len(expected)} Census cycles, estimates, standard errors, periods and publication dates.")
