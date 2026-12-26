"""Generate the industry, outlook and transferable skill data. See README.md.
O*NET 31.0, U.S. Department of Labor, ETA. Adapted under CC BY 4.0.
"""
import argparse
import csv
import hashlib
import io
import json
import zipfile
from collections import defaultdict
from decimal import Decimal
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[2] / "src" / "data"
# The BLS URLs are rolling. Don't silently mix editions when one changes.
FILES = {
    "matrix.xlsx": "cf0a39bcefe3f427af74b53006003a7e3afaa9623e1b9933349b1a5a8ef55b4d",
    "nem-industry-coverage.xlsx": "3839ad0a8e5ebe27f4c3da4f2c3fde359e16926bce00103403ea6f8c0ff8e6d2",
    "occupation.xlsx": "3c3dfeb1eb0b151884a3937cf288d869edb4e85ee06c0845958e54d6af9f8f5f",
    "db_31_0_text.zip": "6883548adf5fde64cf6f801b35d15519c9225f2732c3cab0e281c652d16b23a9",
}


def workbook(path, name=None):
    book = load_workbook(path, read_only=True, data_only=True)
    try:
        yield from (book[name] if name else book.active).values
    finally:
        book.close()


def jobs(value):
    result = Decimal(str(value)) * 1000
    if result != int(result):
        raise ValueError(value)
    return int(result)


def workplaces(inputs, trends):
    # Use the same level everywhere. Detailed industries omit some jobs,
    # and adding them to their parent sector would count others twice.
    industries = list(workbook(inputs / "nem-industry-coverage.xlsx"))
    sectors = {key for _, _, key, _, _, level in industries[4:] if level == 2}
    sectors.add("TE1100")  # self-employed across all industries
    rows = workbook(inputs / "matrix.xlsx", "Matrix")
    header = next(rows)
    if header[8] != "2025 Percent of Occupation":
        raise ValueError(header)
    totals = set()
    items = defaultdict(list)
    for n, record in enumerate(rows, 2):
        kind, _, code, _, key, label, now, _, share, future, _, _, delta, pct = record
        if kind != "Line item":
            continue
        if key == "TE1000":
            row = trends[code]
            if code in totals or [jobs(now), jobs(future), jobs(delta), pct] != [
                row["jobs2025"], row["jobs2035"], row["changeJobs"], row["changePct"]
            ]:
                raise ValueError(f"Occupation total at Matrix row {n} differs from job-trends")
            totals.add(code)
        elif key in sectors:
            items[code].append(dict(code=key, name=label, jobs=jobs(now), share=share, projectedJobs=jobs(future), row=n))
    if totals != set(trends) or set(items) != totals:
        raise ValueError("Inconsistent occupational coverage")
    for code, examples in items.items():
        if len({item["code"] for item in examples}) != len(examples):
            raise ValueError(f"Duplicate sector for {code}")
        examples.sort(key=lambda item: (-item["jobs"], -item["share"], item["row"]))
        items[code] = examples[:3]
    return items


def factors(inputs, trends):
    rows = list(workbook(inputs / "occupation.xlsx", "Table 1.12"))
    if "2025–35" not in rows[0][0] or "Source:" not in rows[-1][0]:
        raise ValueError("Check the release and footnotes")
    grouped = defaultdict(lambda: defaultdict(list))
    for n, (_, code, industry, key, text) in enumerate(rows[2:-1], 3):
        if code not in trends or not all([industry, key, text]):
            raise ValueError(f"Check row {n} of Table 1.12")
        grouped[code][text].append(dict(code=key, name=industry, row=n))
    return {
        code: [dict(text=text, industries=references) for text, references in reasons.items()]
        for code, reasons in grouped.items()
    }


def records(archive, table):
    name, = [n for n in archive.namelist() if n.endswith("/" + table + ".txt")]
    with archive.open(name) as raw:
        reader = csv.reader(io.TextIOWrapper(raw, encoding="utf-8-sig"), delimiter="\t")
        next(reader)
        yield from reader


def skills(inputs, specialties):
    ratings = defaultdict(dict)
    with zipfile.ZipFile(inputs / "db_31_0_text.zip") as db:
        definitions = {key: (name, text) for key, name, text in records(db, "Content Model Reference")}
        for record in records(db, "Transferable Skills"):
            code, key, name, scale, mean, count, _, lower, upper, suppress, _, date, source = record
            if scale != "IM":
                continue
            if (code not in specialties or key in ratings[code] or definitions[key][0] != name
                    or (suppress, count, source) != ("N", "8", "Analyst")):
                raise ValueError(f"Review the importance rating for {code} {key}")
            ratings[code][key] = dict(id=key, name=name, text=definitions[key][1],
                                      mean=mean, date=date, lower=lower, upper=upper)
    selected = {}
    for code, values in ratings.items():
        if len(values) != 25 or len({v["date"] for v in values.values()}) != 1:
            raise ValueError(f"Inconsistent scales or dates for {code}")
        highest = max(Decimal(v["mean"]) for v in values.values())
        selected[code] = [v for v in values.values() if Decimal(v["mean"]) == highest]
    return selected


def build(inputs, check):
    for name, digest in FILES.items():
        if hashlib.sha256((inputs / name).read_bytes()).hexdigest() != digest:
            raise ValueError(f"Review the source vintage for {name}")
    trends = json.loads((ROOT / "job-trends.json").read_text())["rows"]
    specialties = json.loads((ROOT / "job-onet-codes.json").read_text())
    tables = {
        "career-sectors": workplaces(inputs, trends),
        "career-factors": factors(inputs, trends),
        "career-skills": skills(inputs, specialties),
    }
    for name, data in tables.items():
        rows = (f'  "{key}": ' + json.dumps(value, ensure_ascii=False)
                for key, value in sorted(data.items()))
        content = "{\n" + ",\n".join(rows) + "\n}\n"
        path = ROOT / (name + ".json")
        if check:
            if content != path.read_text():
                raise ValueError(f"Check {path.name} against the original release")
        else:
            path.write_text(content)
        print(name, len(data), "codes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inputs", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    build(args.inputs, args.check)
