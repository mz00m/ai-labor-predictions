"""Build cited excerpts from archived U.S. BLS Occupational Outlook Handbook pages."""
import argparse
import json
import re
from datetime import datetime
from pathlib import Path

from lxml import html

ROOT = Path(__file__).resolve().parents[2] / "src" / "data"


def text(node):
    return " ".join(node.text_content().split())


def profiles():
    for job in json.loads((ROOT / "job-titles.json").read_text()):
        if job["codes"]:
            yield job["category"] + "/" + job["slug"], set(job["codes"])
    # BLS added this profile after JobsData established its guide slugs.
    yield "protective-service/recreational-protective-service-workers", {"33-9092"}


def extract(path, expected, trends):
    doc = html.fromstring(path.read_bytes(), parser=html.HTMLParser(encoding="utf-8", no_network=True))
    title, = doc.xpath("//h1")
    stamp, = doc.xpath('//p[@class="update"]')
    date = datetime.strptime(text(stamp), "Last modified date: %B %d, %Y").date()
    outlook, = doc.xpath('//*[@id="tab-6"]/article')
    table, = outlook.xpath('table')
    if "2025–35" not in text(table):
        raise ValueError(f"Review the projection period at {path}")
    codes = set()
    for tr in table.xpath("tbody/tr"):
        code, current, future, *_ = map(text, tr.xpath("td"))
        if code not in trends:  # OOH also includes occupation group totals
            continue
        if code in codes or [current, future] != [format(trends[code][k], ",") for k in ("jobs2025", "jobs2035")]:
            raise ValueError(f"Check the job counts for {code} at {path}")
        codes.add(code)
    if codes != expected:
        raise ValueError(f"Occupation coverage differs at {path}: {codes ^ expected}")

    heading, = outlook.xpath('h3[normalize-space(.)="Employment"]')
    body = [text(p) for p in heading.xpath("following-sibling::p | following-sibling::div/p") if text(p)]
    # Start the excerpt after a sentence directing readers to BLS's group table.
    body[0] = re.sub(r"^Projected employment of [^.]+ varies by occupation(?: \(see table\)\.|\. \(See table\.\)) *", "", body[0])
    if not body[0]:
        body.pop(0)
    if not body or any(not p or "see table" in p.lower() for p in body):
        raise ValueError(f"Review excerpt boundaries at {path}")
    return dict(title=text(title), modified=date.isoformat(), paragraphs=body)


def build(folder, check):
    trends = json.loads((ROOT / "job-trends.json").read_text())["rows"]
    records = {slug: extract(folder / (slug + ".htm"), codes, trends) for slug, codes in profiles()}
    lines = [f'  "{key}": ' + json.dumps(value, ensure_ascii=False) for key, value in sorted(records.items())]
    content = "{\n" + ",\n".join(lines) + "\n}\n"
    output = ROOT / "career-handbook.json"
    if check:
        if output.read_text() != content:
            raise ValueError("Review handbook edition, paragraph boundaries and dates")
    else:
        output.write_text(content)
    print(len(records), "handbook profiles")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("handbook", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    build(args.handbook, args.check)
