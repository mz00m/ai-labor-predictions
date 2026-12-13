"""Rebuild the December 2026 reading index from this edition's git checkout.

This is a retrieval aid. Hits are deliberately overlapping. A match does not
constitute support, a replication, an effect size or an independent paper.
"""
import csv
import json
import re
from pathlib import Path
from collections import Counter
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "src/data"
OUTPUT = ROOT / "public/work-in-2046/reading-index.csv"
STATS = ROOT / "src/app/work-in-2046/reading-index-stats.json"
TOPICS = {
    "Entry and learning": r"\b(entry.level|junior|apprentice\w*|novice\w*|early.career|young workers?|mentor\w*|skill formation|learning|training)\b",
    "Hiring and exits": r"\b(hir\w*|recruit\w*|vacanc\w*|job postings?|job finding|separations?|layoffs?|attrition|turnover|job switching)\b",
    "Work and quality": r"\b(task\w*|quality|productivity|verification|accuracy|time sav\w*|rework|reviewers?|oversight|completion)\b",
    "Demand and pay": r"\b(demand|prices?|saturation|elasticity|wages?|pay|earnings|compensation|hours)\b",
    "Deployment": r"\b(adop\w*|implementation|deploy\w*|diffusion|utilization|AI use|AI users?|AI usage|integration)\b",
    "In-person work": r"\b(physical|manual|hands.on|robot\w*|construction|electricians?|nurses?|nursing|patient\w*|clinician\w*|healthcare|health care)\b"
}
def read(path):
    return json.loads(path.read_text(encoding="utf-8"))

def strings(x):
    if isinstance(x,dict):
        return " ".join(map(strings,x.values()))
    if isinstance(x,list):
        return " ".join(map(strings,x))
    return x if isinstance(x,str) else ""

def topics(x):
    return [n for n,pattern in TOPICS.items() if re.search(pattern,x,re.I)]

def source_url(entry):
    url = (entry.get("url") or "").strip()
    try:
        parsed = urlsplit(url)
        return url if parsed.scheme in {"http", "https"} and parsed.hostname else ""
    except ValueError:
        return ""

def index_stats(rows):
    links = [row[4] for row in rows if row[4]]
    return {
        "records": len(rows),
        "withUrl": len(links),
        "distinctUrls": len(set(links)),
        "withNotes": sum(row[5] == "yes" for row in rows),
    }

def main():
    registry = read(DATA/"confirmed-sources.json")["sources"]
    kb = read(DATA/"knowledge-base/compiled.json")
    tools = read(DATA/"tool-kb-compiled.json")
    for key,group in [("tools", kb["tools"]), ("capabilities",kb["capabilities"]), ("tool notes",tools["categories"])]:
        notes=[item for items in group.values() for item in items] if isinstance(group,dict) else group
        print(key,len(notes),Counter(t for n in notes for t in topics(strings(n))))
    charts = list((DATA/"predictions").glob("*/*.json"))
    print("Chart files",len(charts),Counter(t for p in charts for t in topics(strings(read(p)))))
    rows=[]
    for key,entry in registry.items():
        if not entry.get("verified") or entry.get("synthetic") or entry.get("_action")=="REMOVE":
            continue
        note=DATA/"source-content"/(key+".json")
        body=" ".join([entry["title"],entry["publisher"],entry.get("excerpt",""),strings(read(note)) if note.exists() else ""])
        rows.append([key,entry.get("datePublished",""),entry["publisher"],entry["title"],source_url(entry),"yes" if note.exists() else "no",", ".join(topics(body))])
    stats = index_stats(rows)
    print("Reading index", stats)
    print(Counter(t for row in rows for t in row[-1].split(", ")))
    OUTPUT.parent.mkdir(exist_ok=True, parents=True)
    with OUTPUT.open("w", encoding="utf-8", newline="") as out:
        writer=csv.writer(out,lineterminator="\n")
        writer.writerow(["Catalog ID","Catalog date","Publisher","Title","Source URL","Detailed note","Keyword matches (overlap allowed)","Forecast review note"])
        for row in sorted(rows,key=lambda r:(r[1] or "",r[0]), reverse=True):
            review = "" if row[4] else registry[row[0]].get("accessNote") or "No public URL recorded."
            if row[0] == "nejm-admin-ai-2024":
                review = ("Corrected title and journal for DOI 10.1056/CAT.23.0404, published February 21, 2024. "
                          "Physician documentation only. I excluded the unsupported 20–35% administrative savings estimate.")
            row.append(review)
            writer.writerow([("'" + str(x)) if str(x).lstrip().startswith(("=", "+", "-", "@")) else x for x in row])

    STATS.write_text(json.dumps(stats, indent=2) + "\n", encoding="utf-8")

if __name__=="__main__":
    main()
