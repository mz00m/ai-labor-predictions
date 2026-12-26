"""List specialties whose O*NET summary links to professional associations."""
import argparse
import gzip
import json
import re
from pathlib import Path

from lxml import html

ROOT = Path(__file__).resolve().parents[2] / "src" / "data"


def normalize(text):
    return re.sub(r"[^a-z0-9]", "", text.lower().replace("&", "and"))


def contains_links(folder, code, title):
    path = folder / (code + ".gz")
    with gzip.open(path, "rb") as f:
        doc = html.fromstring(f.read(), parser=html.HTMLParser(encoding="utf-8", no_network=True))
    heading = doc.findtext(".//title", "")
    if not heading.startswith(code) or normalize(title) not in normalize(heading):
        raise ValueError(f"Check O*NET code and title in {path}")
    links = doc.xpath('//*[@id="ProfessionalAssociations"]//li[contains(@class,"sai-item")]/a[1]')
    return any(a.text_content().strip() and a.get("href", "").startswith(("https://", "http://")) for a in links)


def build(folder, check):
    bridge = json.loads((ROOT / "job-onet-codes.json").read_text())
    evidence = json.loads((ROOT / "job-role-evidence.json").read_text())
    titles = {d["code"]: d["title"] for role in evidence.values() for d in role["definitions"]}
    if titles.keys() != bridge.keys():
        raise ValueError("Occupation bridge and specialty titles differ")
    active = [code for code in sorted(titles) if contains_links(folder, code, titles[code])]
    rows = ("  " + ", ".join(json.dumps(code) for code in active[i:i + 8]) for i in range(0, len(active), 8))
    content = "[\n" + ",\n".join(rows) + "\n]\n"
    output = ROOT / "career-directories.json"
    if check:
        if content != output.read_text():
            raise ValueError("Review O*NET association coverage before updating the list")
    else:
        output.write_text(content)
    print(len(active), "nonempty directories across", len(titles), "specialties")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    build(args.folder, args.check)
