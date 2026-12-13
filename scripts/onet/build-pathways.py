"""Build with python3 scripts/onet/build-pathways.py db/onet/onet.zip db/onet/detailed.html.
Uses the original O*NET 31.0 and BLS 2025–35 files listed in scripts/onet/README.md.
First regenerate the May 2025 state data with npm run build:oews-state if needed.
"""
from pathlib import Path
import csv
import hashlib
import html
import io
import json
import re
import sys
from zipfile import ZipFile

data = Path(__file__).resolve().parents[2] / "src/data"
bundle, detail = map(Path, sys.argv[1:])
if hashlib.sha256(bundle.read_bytes()).hexdigest() != "6883548adf5fde64cf6f801b35d15519c9225f2732c3cab0e281c652d16b23a9":
    raise ValueError("Expected original O*NET 31.0 text ZIP")
if "Median annual wage, dollars, 2025" not in detail.read_text():
    raise ValueError("Expected BLS 2025 Table 1.2")
occupations = json.loads((data / "enriched-occupations.json").read_text())["occupations"]
lines = json.loads((data / "bls-occupation-crosswalk.json").read_text())["bySoc"]
regions = json.loads((data / "regional/state-occupation-employment.json").read_text())
if regions["year"] != 2025 or len(regions["states"]) != 51:
    raise ValueError("Expected 2025 wages for 50 states and DC")
states = {s["abbr"]:s["title"] for s in regions["states"]}
# Match only exact six-digit, unsplit SOC occupations used in scored profiles.
codes = {code[:7]:o["slug"] for o in occupations for code in o["onetCodes"] if code.endswith(".00")}
if len(codes) != 557 or any(lines[soc]["slug"] != slug for soc,slug in codes.items()):
    raise ValueError("Review crosswalk and O*NET coverage")
pay = [{o["soc"]:o["medianWage"] for o in st["occupations"] if o["medianWage"] and o["employment"]}
       for st in regions["states"]]
jobs = {}
for row in re.findall(r"<tr\b[^>]*>(.*?)</tr>", detail.read_text(), re.S):
    cells = re.findall(r"<t[dh]\b[^>]*>(.*?)</t[dh]>",row,re.S)
    clean = [html.unescape(re.sub("<[^>]*>", "", cell)).strip() for cell in cells]
    if len(clean) != 16 or clean[1] not in codes or clean[2] != "Line item":
        continue
    soc = clean[1]
    if soc in jobs or clean[0] != lines[soc]["title"]:
        raise ValueError(f"Invalid line {soc}")
    wage = clean[11].replace(",","")
    jobs[soc] = dict(soc=soc, title=clean[0], slug=codes[soc], education=clean[12],
                     experience=clean[13], training=clean[14], skills={}, related=[],
                     wages=[None if wage == "—" else int(wage)] +
                           [int(s[soc]) if soc in s else None for s in pay])
if set(jobs) != set(codes):
    raise ValueError("Missing BLS data")

def rows(name):
    with archive.open(f"db_31_0_text/{name}.txt") as f:
        yield from csv.DictReader(io.TextIOWrapper(f),delimiter="\t")

with ZipFile(bundle) as archive:
    for name in ["Essential Skills", "Transferable Skills", "Work Activities"]:
        for r in rows(name):
            soc = r["O*NET-SOC Code"][:7]
            if (soc in jobs and r["O*NET-SOC Code"] == soc+".00" and r["Scale ID"] == "IM"
                and r["Recommend Suppress"] in ("N", "n/a")):
                jobs[soc]["skills"][r["Element Name"]] = float(r["Data Value"])
    for r in rows("Related Occupations"):
        start, end = r["O*NET-SOC Code"], r["Related O*NET-SOC Code"]
        if not start.endswith(".00") or not end.endswith(".00"):
            continue
        a, b = start[:7], end[:7]
        if a in codes and b in codes and codes[a] != codes[b]:
            jobs[a]["related"].append([b, int(r["Index"])])
labels = sorted({k for row in jobs.values() for k in row["skills"]})
for row in jobs.values():
    row["skills"] = [row["skills"].get(k) for k in labels]
out = {"states":list(states.items()),"skills":labels,"jobs":list(jobs.values())}
(data / "job-pathways.json").write_text(json.dumps(out,ensure_ascii=False,separators=(",",":"))+"\n")
print(len(jobs), "occupations", len(labels), "skills")
