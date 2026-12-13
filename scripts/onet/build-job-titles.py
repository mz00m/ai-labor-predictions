"""Build the small browser index from O*NET 31.0 and the site's BLS crosswalk.
Usage: python3 scripts/onet/build-job-titles.py /path/to/db_31_0_text.zip
O*NET, U.S. Department of Labor, ETA, CC BY 4.0. Adapted for title search.
"""
import csv, io, json, sys, zipfile, re
from pathlib import Path
from collections import defaultdict

root = Path(__file__).resolve().parents[2] / "src" / "data"
source = json.loads((root / "enriched-occupations.json").read_text())
titles = defaultdict(set)
with zipfile.ZipFile(sys.argv[1]) as archive:
    prefix = 'db_' + source["onetVersion"].replace('.', '_') + '_text/'
    # Official titles include specialties with no sample of reported titles.
    with archive.open(prefix + "Occupation Data.txt") as rows:
        for code, title, _ in list(csv.reader(io.TextIOWrapper(rows, encoding="utf-8-sig"), delimiter="\t"))[1:]:
            titles[code.split(".")[0]].add(title)
    path = prefix + 'Sample of Reported Titles.txt'
    with archive.open(path) as rows:
        for code, title, featured in list(csv.reader(io.TextIOWrapper(rows, encoding="utf-8-sig"), delimiter="\t"))[1:]:
            # Match a specialty to the parent BLS occupation without changing its statistics.
            titles[code.split(".")[0]].add(title)
            for abbrev in re.findall(r"\(([A-Z]{2,8})\)", title):
                titles[code.split(".")[0]].add(abbrev)

out = []
for job in source["occupations"]:
    alts = set().union(*(titles[code] for code in job["blsCodes"]))
    alts.discard(job["title"])
    out.append(dict(slug=job["slug"],title=job["title"],category=job["category"],aliases=sorted(alts)))
(root / 'job-titles.json').write_text('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in out) + '\n]\n')
print(len(out), "profiles,",sum(len(v['aliases']) for v in out),"title matches")
