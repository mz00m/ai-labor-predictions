"""Reproduce the 2026-12-01 industry comparison from the two Yale CSVs and archived BLS release."""
import csv
from html import unescape
from io import StringIO
import json
from pathlib import Path
import re
from statistics import mean
from urllib.request import Request, urlopen

OUT = Path(__file__).resolve().parents[1] / "src/data/industry-ai.json"
BASE = "https://charts.budgetlab.yale.edu/rapid-adoption-ai-firms/"
SOURCES = {
    "study": "https://budgetlab.yale.edu/research/rapid-adoption-ai-firms",
    "hires": BASE + "hires-vs-ai-adoption/data.csv",
    "layoffs": BASE + "layoffs-vs-ai-adoption/data.csv",
    "revision": "https://www.bls.gov/news.release/archives/jolts_12012026.htm",
}


def load(key):
    with urlopen(Request(SOURCES[key], headers={"User-Agent": "JobsData.ai research"}), timeout=40) as response:
        return response.read().decode("cp1252" if key == "revision" else "utf-8-sig")


def pairs(metric):
    rows = {}
    for row in csv.DictReader(StringIO(load(metric))):
        key = (row["industry"], row["quarter"])
        if key in rows:
            raise ValueError(f"Repeated pair {key}")
        rows[key] = float(row["ai_share"]), float(row["value"])
    return rows


def revised_means(html, number):
    # Tables 2 and 5 report five levels, a change, five rates and a change.
    table = re.search(fr'<table\b[^>]*id="jolts_table{number}"[^>]*>(.*?)</table>', html, re.S)
    if not table or ", seasonally adjusted" not in table[1]:
        raise ValueError(f"Missing seasonally adjusted table {number}")
    text = lambda s: " ".join(unescape(re.sub("<[^>]+>", " ", s)).split())
    if text(table[1]).count("Oct. 2025 July 2026 Aug. 2026 Sept. 2026 Oct. 2026") != 2:
        raise ValueError("Unexpected BLS columns")
    result = {}
    for row in re.findall(r"<tr\b[^>]*>(.*?)</tr>", table[1], re.S):
        cells = re.findall(r"<t[hd]\b[^>]*>(.*?)</t[hd]>", row, re.S)
        if len(cells) == 13:
            result[text(cells[0])] = round(mean(float(text(c)) for c in cells[8:11]), 4)
    return result


def build():
    hires, layoffs = pairs("hires"), pairs("layoffs")
    if len(hires) != 187 or hires.keys() != layoffs.keys():
        raise ValueError("Yale industry-quarter coverage changed")
    html = load("revision")
    new_hires, new_layoffs = revised_means(html, 2), revised_means(html, 5)
    series = {}
    for key, (adoption, h) in sorted(hires.items()):
        industry, quarter = key
        other, l = layoffs[key]
        if adoption != other:
            raise ValueError(f"Adoption mismatch for {key}")
        if quarter == "2026 Q3":
            h, l = new_hires[industry], new_layoffs[industry]
        series.setdefault(industry, []).append(dict(quarter=quarter, adoption=adoption, hires=h, layoffs=l))
    return {"sources": SOURCES, "series": series}


if __name__ == "__main__":
    OUT.write_text(json.dumps(build(), indent=2) + "\n")
