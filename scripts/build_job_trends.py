"""Rebuild the JobsData job charts. Run with Python, openpyxl and lxml.

The May 2022 and 2025 OEWS surveys each pool three years of payroll sample
data. Keep the windows disjoint and report levels, never interpolation or
a causal effect. Employment Projections has a wider population.
"""
from __future__ import annotations

import io
import json
import urllib.request
import zipfile
from pathlib import Path
import sys

from lxml import html
import openpyxl

DATA = Path(__file__).resolve().parents[1] / "src" / "data"
PROJECTIONS = "https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm"
ARCHIVE = "https://www.bls.gov/oes/special-requests/oesm{}nat.zip"


def fetch(url):
    if len(sys.argv) == 2:
        return (Path(sys.argv[1]) / url.rsplit("/", 1)[1]).read_bytes()
    with urllib.request.urlopen(url, timeout=45) as response:
        return response.read()


def payrolls(year):
    with zipfile.ZipFile(io.BytesIO(fetch(ARCHIVE.format(year)))) as archive:
        (name,) = [n for n in archive.namelist() if n.endswith(".xlsx") and "national_M20" + year in n]
        book = openpyxl.load_workbook(io.BytesIO(archive.read(name)), read_only=True, data_only=True)
        rows = book.active.values
        columns = next(rows)
        result = {}
        for values in rows:
            r = dict(zip(columns, values))
            if r["O_GROUP"] == "detailed":
                result[r["OCC_CODE"]] = r
        book.close()
        return result


def projections():
    doc = html.fromstring(fetch(PROJECTIONS))
    rows = doc.xpath('//table[@class="regular"]//tr')
    headers = [" ".join(c.text_content().split()) for c in rows[0].xpath("th|td")]
    assert [headers[i] for i in (3, 4, 7, 8, 10)] == [
        "Employment, 2025", "Employment, 2035", "Employment change, numeric, 2025–35",
        "Employment change, percent, 2025–35",
        "Occupational openings, 2025–35 annual average",
    ], headers
    fields, forecast = {}, {}
    for row in rows[1:]:
        cells = [" ".join(c.text_content().split()) for c in row.xpath("th|td")]
        if len(cells) > 10 and cells[2] == "Line item":
            assert cells[1] not in forecast
            forecast[cells[1]] = cells
        if len(cells) > 2 and cells[1].endswith("-0000") and cells[1] != "00-0000":
            fields[cells[1][:2]] = cells[0].removesuffix(" occupations")
    assert len(fields) == 22 and {code[:2] for code in forecast} == set(fields)
    return fields, forecast


def level(text):
    return round(float(text.replace(",", "")) * 1000)


def published(row, column):
    # BLS uses symbols for withheld or top-coded medians. Never turn those
    # into zero or substitute annualized wages for hourly-only occupations.
    return row[column] if row and isinstance(row[column], (int, float)) else None


def main():
    profiles = json.loads((DATA / "enriched-occupations.json").read_text())
    crosswalk = json.loads((DATA / "bls-occupation-crosswalk.json").read_text())["bySoc"]
    prior, current = payrolls("22"), payrolls("25")
    fields, forecast = projections()
    expected = {c: p["slug"] for p in profiles["occupations"] for c in p["blsCodes"]}
    assert len(forecast) == 831 and set(expected) == set(crosswalk) <= set(forecast)
    by_code = {}
    for code, r in forecast.items():
        if code in expected:
            assert crosswalk[code]["slug"] == expected[code] and crosswalk[code]["jobs"] == level(r[3])
        old, now = prior.get(code), current.get(code)
        if old and now:
            assert old["OCC_TITLE"] == now["OCC_TITLE"]
        hourly = now is not None and now["A_MEDIAN"] == "*"
        unit = "H_MEDIAN" if hourly else "A_MEDIAN"
        by_code[code] = dict(
            jobs2025=level(r[3]), jobs2035=level(r[4]),
            # The levels are rounded separately. Use the BLS change as published.
            changeJobs=level(r[7]), changePct=float(r[8]),
            openings=level(r[10]), employees2022=published(old, "TOT_EMP"),
            employees2025=published(now, "TOT_EMP"), hourly=hourly,
            wage2022=published(old, unit), wage2025=published(now, unit),
        )
    output = dict(table=PROJECTIONS, survey2022=ARCHIVE.format("22"),
                  survey2025=ARCHIVE.format("25"), fields=fields, rows=dict(sorted(by_code.items())))
    (DATA / "job-trends.json").write_text(json.dumps(output, indent=2) + "\n")
    print(len(by_code), "occupations")


if __name__ == "__main__":
    main()
