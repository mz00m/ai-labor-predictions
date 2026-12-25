"""Generate title search and role evidence. See scripts/onet/README.md.
O*NET 31.0, U.S. Department of Labor, ETA. Adapted under CC BY 4.0.
"""
import argparse
import csv
import io
import json
import re
import zipfile
import unicodedata
from collections import defaultdict
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[2] / "src" / "data"


def workbook(path):
    book = load_workbook(path, read_only=True, data_only=True)
    try:
        return list(book.worksheets[0].values)
    finally:
        book.close()


def write(filename, data, check):
    # One occupation per line, so a new edition produces a reviewable diff.
    if isinstance(data, list):
        rows = (json.dumps(item, ensure_ascii=False) for item in data)
        content = "[\n" + ",\n".join(rows) + "\n]\n"
    else:
        rows = (f'  "{key}": ' + json.dumps(value, ensure_ascii=False)
                for key, value in sorted(data.items()))
        content = "{\n" + ",\n".join(rows) + "\n}\n"
    target = ROOT / (filename + ".json")
    if check:
        if content != target.read_text():
            raise ValueError(f"{target.name} differs from the original data")
    else:
        target.write_text(content)


def normalize(text):
    # Keep in step with job-search.ts. Pre-normalize the long tail once
    # so a visitor does not have to process thousands of aliases on focus.
    text = unicodedata.normalize("NFKD", text.lower())
    text = re.sub(r"[\u0300-\u036f'’]", "", text)
    text = re.sub(r"\b(?:[a-z]\.\s*)+[a-z]\b\.?", lambda m: re.sub(r"[.\s]", "", m[0]), text)
    return re.sub(r"[^a-z0-9]+", " ", text.replace("&", " and ")).strip()


def build(inputs, check):
    read = lambda name: json.loads((ROOT / (name + ".json")).read_text())
    enriched = read("enriched-occupations")
    profiles = enriched["occupations"]
    crosswalk = read("bls-occupation-crosswalk")["bySoc"]
    trends = read("job-trends")["rows"]
    details, mapping = {}, {}
    titles = defaultdict(set)
    other = defaultdict(set)
    current = defaultdict(set)
    samples = defaultdict(set)
    spanish = defaultdict(set)
    local_names = defaultdict(set)
    table = workbook(inputs / "ai-exposure-categories.xlsx")
    assert table[1][2:4] == ("Employment, 2025", "Employment, 2035")
    for r in table[2:]:
        code = r[1]
        if not re.fullmatch(r"\d{2}-\d{4}", str(code)):
            continue
        assert code not in details and r[12] in ("Low", "Moderate", "High", "Very high")
        line = trends[code]
        assert [round(r[i] * 1000) for i in (2, 3, 4, 7)] == [
            line[key] for key in ("jobs2025", "jobs2035", "changeJobs", "openings")]
        if code in crosswalk:
            assert (crosswalk[code]["title"], crosswalk[code]["exposure"]) == (r[0], r[12])
        details[code] = dict(title=r[0], education=r[9], experience=r[10],
                             training=r[11], exposure=r[12], definitions=[])
    assert len(details) == len(trends) == 831
    # Truncating O*NET-SOC codes loses some of the most common jobs. Use
    # BLS's published bridge for every specialization and aggregate.
    bridge = workbook(inputs / "nem-onet-to-soc-crosswalk.xlsx")
    assert bridge[4][1] == "O*NET-SOC code" and bridge[4][3] == "NEM Code"
    for r in bridge[5:]:
        onet, code = r[1], r[3]
        assert onet not in mapping and details[code]["title"] == r[4]
        mapping[onet] = code
    assert len(mapping) == 996 and set(mapping.values()) == set(details)
    version = enriched["onetVersion"].replace(".", "_")
    with zipfile.ZipFile(inputs / f"db_{version}_text.zip") as archive:
        def rows(table):
            with archive.open(f"db_{version}_text/{table}.txt") as raw:
                reader = csv.reader(io.TextIOWrapper(raw, encoding="utf-8-sig"), delimiter="\t")
                assert next(reader)[0] == "O*NET-SOC Code"
                for onet, *row in reader:
                    if onet in mapping:
                        yield mapping[onet], onet, *row
                    elif not onet.startswith("55-") and onet != "11-1031.00":
                        raise ValueError(f"Unexpected unmapped occupation {onet}")

        tasks = defaultdict(list)
        for _, onet, ident, task, kind, _, date, _ in rows("Task Statements"):
            if kind == "Core":
                tasks[onet].append(dict(id=ident, text=task, date=date))
        related = defaultdict(list)
        for code, onet, target, tier, position in rows("Related Occupations"):
            if tier == "Primary-Short" and target in mapping and mapping[target] != code:
                related[onet].append((int(position), target))
        core = {}
        for code, onet, title, description in rows("Occupation Data"):
            titles[code].add(title)
            current[onet].add(title.lower())
            if tasks[onet]:
                core[onet] = dict(title=title, tasks=tasks[onet])
            neighbors = {}
            for _, target in sorted(related[onet]):
                neighbors.setdefault(mapping[target], target)
            details[code]["definitions"].append(dict(
                code=onet, title=title, text=description, tasks=tasks[onet][:2], related=list(neighbors.values())[:3]))
        for code, onet, name, _ in rows("Sample of Reported Titles"):
            samples[onet].add(name.lower())
            titles[code].add(name)
            titles[code].update(re.findall(r"\(([A-Z]{2,8})\)", name))
        for code, onet, name, short, _ in rows("Job Titles"):
            current[onet].add(name.lower())
            other[code].add(name.lower())
            if short and short != "n/a":
                other[code].add(short.lower())

    assert {item["code"] for d in details.values() for item in d["definitions"]} == set(mapping)
    # These translations are search terms only, never a second crosswalk.
    # The older lay-title release uses a different taxonomy. Only retain
    # translations where the exact code AND English title still match 31.0.
    for name, file, en, es in [
        ("spanish_taxonomy", "Occupation Data Translations", 1, 2),
        ("spanish_laytitles", "Lay Title Translations", 3, 4),
    ]:
        with zipfile.ZipFile(inputs / f"{name}.zip") as archive:
            with archive.open(f"{name}/{file}.txt") as raw:
                reader = csv.reader(io.TextIOWrapper(raw, encoding="utf-8-sig"), delimiter="\t")
                assert next(reader)[es].startswith("Spanish ")
                for row in reader:
                    onet = row[0]
                    if onet in mapping and row[en].lower() in current[onet]:
                        spanish[mapping[onet]].add(normalize(row[es]))
                        local_names[onet].add(normalize(row[es]))
    entries, alternate, translations, specialties = {}, {}, {}, {}
    for code, d in details.items():
        if len(d["definitions"]) > 1:
            for item in d["definitions"]:
                onet = item["code"]
                names = current[onet] | samples[onet] | local_names[onet]
                for value in samples[onet]:
                    names.update(re.findall(r"^(.+?) \(", value))
                    names.update(re.findall(r"\((.+?)\)$", value))
                names = sorted({normalize(n) for n in names} - {""})
                specialties[onet] = [item["title"], "|" + "|".join(names) + "|"]
        primary = d["title"]
        reported = sorted({s.lower() for s in titles[code]} - {primary.lower()})
        entries[code] = reported
        extra = sorted({normalize(name) for name in other[code] - set(reported) - {primary.lower()}} - {""})
        if extra:
            assert all("|" not in s for s in extra)
            alternate[code] = "|" + "|".join(extra) + "|"
        localized = sorted(spanish[code] - {normalize(name) for name in [primary, *reported]} - set(extra) - {""})
        if localized:
            translations[code] = "|" + "|".join(localized) + "|"
    directory = [dict(slug=p["slug"], title=p["title"], category=p["category"],
                      codes=p["blsCodes"]) for p in profiles]
    assert sorted(code for job in directory for code in job["codes"]) == sorted(crosswalk)
    write("job-titles", directory, check)
    write("job-labels", {code: d["title"] for code, d in details.items()}, check)
    write("job-roles", entries, check)
    write("job-specialties", specialties, check)
    write("job-onet-codes", mapping, check)
    write("job-alternates", alternate, check)
    write("job-translations", translations, check)
    write("job-role-evidence", details, check)
    write("job-core-tasks", core, check)
    print(len(directory), "profiles,", len(entries), "BLS roles,", len(mapping), "O*NET occupations")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    build(args.folder, args.check)
