"""January 2026 CPS Displaced Worker Supplement. See docs/displaced-workers.md.

The BLS release reports occupation and reason separately. Compute their
intersection with public-use weights. Only aggregate estimates leave this script.
"""
import argparse
from collections import defaultdict
from hashlib import sha256
import json
from math import sqrt
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
CROSSWALK = ROOT / "src/data/bls-occupation-crosswalk.json"
OUTPUT = ROOT / "src/data/risk/displaced-workers.json"
DATA = "https://www2.census.gov/programs-surveys/cps/datasets/2026/supp/"
FILES = {
    "jan26pub": "c03eec5e0ff330f9dff24fb33f170ad87f520cc5d224a465cd037f50f6f487c4",
    "jan26rep": "fbd492e717d2c67d2c8aa29e47dab048679e8a2f1f1528be36843a5339cfce1a",
}
# Table 8, total workers and the "Position or shift abolished" row.
# The three percentages are January 2026 outcomes among the latter population.
PUBLISHED = {
    "displaced": 7_445_000, "abolished": 2_886_000,
    "reemployedPct": 67.8, "unemployedPct": 20.4, "outOfLaborForcePct": 11.8,
}

# PRSDOCC is the *lost* job. Each code corresponds to a broad SOC family.
# Do not try to join detailed four-digit Census codes to six-digit SOC codes.
SOC_PREFIX = dict(enumerate("11 13 15 17 19 21 23 25 27 29 31 33 35 37 39 41 43 45 47 49 51 53".split(), 1))
GROUPS = {
    "management": ("management occupations", [1]),
    "business": ("business and financial operations occupations", [2]),
    "computing": ("computer and math occupations", [3]),
    "professions": ("architecture, engineering, science, social service, legal, arts, sports and media occupations", [4, 5, 6, 7, 9]),
    "careEducation": ("healthcare and education occupations", [8, 10, 11]),
    "services": ("protective, food, cleaning and personal service occupations", [12, 13, 14, 15]),
    "sales": ("sales occupations", [16]),
    "office": ("office and administrative support occupations", [17]),
    "trades": ("natural resources, construction and maintenance occupations", [18, 19, 20]),
    "production": ("production, transportation and material moving occupations", [21, 22]),
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def profile_groups(lines):
    """Only report a group for a profile if all official BLS links agree."""
    codes = [code for _, group in GROUPS.values() for code in group]
    require(sorted(codes) == sorted(SOC_PREFIX), "Missing or duplicated former occupation")
    group_for = {SOC_PREFIX[code]: name for name, (_, group) in GROUPS.items() for code in group}
    by_slug = defaultdict(set)
    for soc, line in lines.items():
        by_slug[line["slug"]].add(group_for[soc[:2]])
    return {slug: next(iter(labels)) for slug, labels in sorted(by_slug.items()) if len(labels) == 1}


def read_file(directory, stem, length):
    file = directory / f"{stem}.zip"
    require(sha256(file.read_bytes()).hexdigest() == FILES[stem], f"Unexpected survey version: {file}")
    with ZipFile(file) as archive, archive.open(f"{stem}.dat") as stream:
        for line in stream:
            row = line.rstrip(b"\r\n")
            require(len(row) == length, f"Unexpected record length in {file}")
            yield row


def records(directory):
    selected = {}
    for row in read_file(directory, "jan26pub", 1222):
        if int(row[1220:1222]) != 1:  # PRDISPWK incorporates recall, dates and class of worker.
            continue
        key = row[814:821]  # QSTNUM + OCCURNUM
        require(key not in selected, "Repeated person key")
        reason, occupation, weight = int(row[1002:1004]), int(row[1024:1026]), int(row[1190:1200])
        require(reason in (1, 2, 3) and weight > 0, "Invalid reason or weight")
        require(occupation in SOC_PREFIX or occupation == -9, "Unknown lost occupation")
        selected[key] = (occupation, reason, weight)
    require(len(selected) == 1_590, "Census Attachment 13 displaced tally differs")
    observations = []
    matched = set()
    for row in read_file(directory, "jan26rep", 1617):
        key = row[:7]
        if key not in selected:
            continue
        require(key not in matched, "Repeated replicate key")
        matched.add(key)
        occupation, reason, weight = selected[key]
        require(weight == int(row[7:17]), "Supplement weights disagree across files")
        reps = [int(row[start:start + 10]) for start in range(17, 1617, 10)]
        observations.append((occupation, reason, weight, reps))
    require(len(observations) == len(selected), "Missing replicate weights")
    return observations


def estimate(rows):
    """Total in people and its approximate 90% sampling margin. Census Attachment 16."""
    full = sum(r[2] for r in rows)
    replicates = [sum(r[3][i] for r in rows) for i in range(160)]
    se = sqrt((4 / 160) * sum((x - full) ** 2 for x in replicates))
    return full / 10_000, 1.645 * se / 10_000


def rounded(people):
    return round(people / 1_000) * 1_000


def summarize(label, rows):
    abolished = [r for r in rows if r[1] == 3]
    total, total_moe = estimate(rows)
    count, count_moe = estimate(abolished)
    # Never silently publish a tiny or unstable cell when refreshing the inputs.
    # Revisit the pooling and mapping before releasing any changed groups.
    for n, value, moe in ((len(rows), total, total_moe), (len(abolished), count, count_moe)):
        require(n >= 30 and value >= 75_000 and moe <= 0.5 * value, f"Pool or withhold {label}")
    return {
        "label": label, "displaced": rounded(total), "displacedMoe90": rounded(total_moe),
        "abolished": rounded(count), "abolishedMoe90": rounded(count_moe),
        "sample": len(rows), "abolishedSample": len(abolished),
    }


def build(directory):
    rows = records(directory)
    result = {
        "period": "2023–2025", "survey": "January 2026", "geography": "United States",
        "sourceUrl": "https://www.bls.gov/news.release/archives/disp_08272026.htm",
        "dataUrl": DATA,
        "documentationUrl": "https://www2.census.gov/programs-surveys/cps/techdocs/cpsjan26.pdf",
        "population": "Displaced workers age 20 or older, any length of service, by former occupation",
        "meaning": "People who reported losing or leaving a job because their position or shift was abolished. The survey does not identify AI as a cause.",
        "published": PUBLISHED,
        "national": summarize("all occupations", rows),
        "groups": {
            key: summarize(label, [r for r in rows if r[0] in codes])
            for key, (label, codes) in GROUPS.items()
        },
        "groupBySlug": profile_groups(json.loads(CROSSWALK.read_text())["bySoc"]),
    }
    verify(result)
    return result


def verify(result):
    require(result["published"] == PUBLISHED, "BLS Table 8 reference has changed")
    require(result["national"]["displaced"] == 7_467_000, "Census public-use total differs")
    require(result["national"]["abolished"] == 2_895_000, "Abolished total differs")
    require(result["national"]["sample"] == 1_590, "Displacement sample differs")
    require(result["national"]["abolishedSample"] == 627, "Abolition sample differs")
    require(set(result["groups"]) == GROUPS.keys(), "Mismatched former occupation groups")
    mappings = profile_groups(json.loads(CROSSWALK.read_text())["bySoc"])
    require(result["groupBySlug"] == mappings, "Profile links are stale")
    for size, missing in (("sample", 54), ("abolishedSample", 18)):
        require(sum(r[size] for r in result["groups"].values()) + missing == result["national"][size],
                "Unknown occupations failed to reconcile")
    for key, group in result["groups"].items():
        require(group["label"] == GROUPS[key][0], "Former occupation label differs")
        require(group["sample"] >= group["abolishedSample"] >= 30, "Insufficient sample")
        require(group["displaced"] >= group["abolished"] >= 75_000, "Invalid person count")
        for metric in ("displaced", "abolished"):
            require(0 < group[metric + "Moe90"] <= group[metric] / 2, "Invalid margin")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, help="Directory containing jan26pub.zip and jan26rep.zip")
    parser.add_argument("--check", action="store_true", help="Check only. Optionally rebuild from source and compare")
    args = parser.parse_args()
    if not args.source_dir and not args.check:
        parser.error("Supply --source-dir or --check")
    if args.check:
        result = json.loads(OUTPUT.read_text())
        verify(result)
        if args.source_dir:
            require(build(args.source_dir) == result, "Published estimates do not reproduce")
    else:
        result = build(args.source_dir)
        OUTPUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print(result["national"], len(result["groupBySlug"]), "profiles with a former occupation group")


if __name__ == "__main__":
    main()
