#!/usr/bin/env python3
"""Build the private-sector QWI job flows used on the risk map. See docs/local-job-flows.md."""
import argparse
import csv
import gzip
import hashlib
import json
from pathlib import Path
import shutil
import urllib.request

DATA = Path(__file__).resolve().parents[1] / "src/data/risk"
OUTPUT = DATA / "local-job-flows.json"
RELEASE = "R2026Q4"
SOURCE = f"https://lehd.ces.census.gov/data/qwi/{RELEASE}/"
YEAR, QUARTER = 2025, 3
AREAS = """ak al ar az ca co ct dc de fl ga hi ia id il in ks ky la ma md me mi mn mo ms
mt nc nd ne nh nj nm nv ny oh ok or pa pr ri sc sd tn tx ut va vt wa wi wv wy""".split()
# Last published quarter in each QWI_F file lacks EmpEnd and firm job flows.
STALE = {"ak": "2016:2", "mi": "2021:4"}
# Version files and the Census checksum of each selected file, in AREAS order.
MANIFEST_SHA256 = "756bb30d887214e3a9d96d33b09d9be332a4fb192ef6ccd7b5527dd8ffe65ade"
TOTALS = "A,00,A05,0,A00,A0,A0,E0,0,0"
MEASURES = ("Emp", "EmpEnd", "FrmJbGn", "FrmJbLs")
VALID_FLAGS = {"1", "6", "10"}


def filename(area):
    return f"qwi_{area}_rh_f_gc_ns_op_u.csv"


def download(directory):
    def fetch(area, remote, destination):
        if destination.exists():
            return
        print("Downloading", area, remote, flush=True)
        temp = destination.with_suffix(".part")
        with urllib.request.urlopen(SOURCE + area + "/" + remote, timeout=180) as src, temp.open("wb") as out:
            shutil.copyfileobj(src, out)
        temp.replace(destination)

    metadata = directory / "state"
    archives = directory / "csv"
    for path in (metadata, archives):
        path.mkdir(parents=True, exist_ok=True)
    for area in AREAS:
        fetch(area, "version_qwi.txt", metadata / f"{area}.txt")
        if area not in STALE:
            fetch(area, f"qwi_{area}.md5sum", metadata / f"{area}.md5")
            fetch(area, filename(area) + ".gz", archives / f"{area}.csv.gz")


def manifest(directory):
    """Pin the release dates, state coverage and uncompressed file checksums."""
    manifest_hash = hashlib.sha256()
    sources = {}
    for area in AREAS:
        version = (directory / "state" / f"{area}.txt").read_bytes()
        manifest_hash.update(version)
        kind, code, fips, period, _, release, _ = version.decode().splitlines()[0].split()
        if (kind, code.lower(), release) != ("QWI_F", area, RELEASE):
            raise ValueError(f"Unexpected version for {area}")
        last = period.split("-")[1]
        if last != STALE.get(area, "2025:4" if area in ("az", "pr") else "2026:1"):
            raise ValueError(f"Unexpected last quarter in {area}")
        if area in STALE:
            continue
        lines = (directory / "state" / f"{area}.md5").read_text().splitlines()
        checksum = {name: digest for digest, name in map(str.split, lines)}[filename(area)]
        manifest_hash.update(checksum.encode())
        sources[area] = (fips, checksum)
    if manifest_hash.hexdigest() != MANIFEST_SHA256:
        raise ValueError("Unexpected QWI source version or checksum")
    return sources


def read_archive(directory, area, expected):
    """Read only the two all-worker, all-industry observations per geography."""
    # Census checksums refer to decompressed CSV bytes.
    digest = hashlib.md5(usedforsecurity=False)
    needles = [f",{TOTALS},{year},{QUARTER},".encode() for year in (YEAR - 1, YEAR)]
    with gzip.open(directory / "csv" / f"{area}.csv.gz", "rb") as source:
        header = source.readline()
        digest.update(header)
        rows = [header.decode()]
        # The files are several GB in total. Skip blocks of other demographics
        # without parsing every CSV cell, always ending on a full record.
        while block := source.read(1024 * 1024):
            block += source.readline()
            digest.update(block)
            if any(needle in block for needle in needles):
                rows.extend(line.decode() for line in block.splitlines()
                            if any(needle in line for needle in needles))
    if digest.hexdigest() != expected:
        raise ValueError(f"Invalid Census checksum for {filename(area)}")
    return list(csv.DictReader(rows))


def read_pair(rows, state_fips):
    """Use the state and county tabulations separately, with no county rollup."""
    by_place = {}
    for row in rows:
        fips = row["geography"]
        if (row["periodicity"], row["seasonadj"]) != ("Q", "U"):
            raise ValueError("Expected unadjusted quarterly observations")
        if not ((row["geo_level"] == "C" and len(fips) == 5 and fips.startswith(state_fips))
                or (row["geo_level"] == "S" and fips == state_fips)):
            raise ValueError(f"Unexpected geography {fips} in {state_fips}")
        year = int(row["year"])
        if year not in (YEAR - 1, YEAR) or int(row["quarter"]) != QUARTER:
            raise ValueError(f"Unexpected period for {fips}")
        years = by_place.setdefault(fips, {})
        if year in years:
            raise ValueError(f"Duplicate observation for {fips} in {year}")
        years[year] = row

    result = {}
    for fips, years in by_place.items():
        if len(years) != 2 or any(row[f"s{key}"] not in VALID_FLAGS
                                  for row in years.values() for key in MEASURES):
            continue
        record = {}
        for year, prefix in ((YEAR, ""), (YEAR - 1, "prior")):
            row = years[year]
            start, end, gains, losses = (int(row[key]) for key in MEASURES)
            average = (start + end) / 2
            if min(start, end, gains, losses) < 0 or average <= 0:
                raise ValueError(f"Invalid employment for {fips} in {year}")
            if (row["sFrmJbC"] in VALID_FLAGS
                    and abs(gains - losses - int(row["FrmJbC"])) > 1):
                raise ValueError(f"Net change fails reconciliation for {fips} in {year}")
            # All hires include recalls and replacements. Suppression of this
            # field should not hide published job gains and losses.
            hires = int(row["HirA"]) if row.get("sHirA") in VALID_FLAGS else None
            if hires is not None and hires < 0:
                raise ValueError(f"Invalid hires for {fips} in {year}")
            values = dict(hires=hires, gains=gains, losses=losses, net=gains - losses,
                          averageEmployment=average,
                          gainRate=round(100 * gains / average, 4),
                          lossRate=round(100 * losses / average, 4))
            for key, value in values.items():
                label = prefix + key[0].upper() + key[1:] if prefix else key
                record[label] = value
        result[fips] = record
    if state_fips not in result:
        raise ValueError(f"No usable state observation for {state_fips}")
    return result


def assemble(inputs):
    counties = {row["fips"] for row in json.loads((DATA / "county-risk.json").read_text())["counties"]}
    states = {}
    local = {}
    for state_fips, rows in inputs:
        pairs = read_pair(rows, state_fips)
        states[state_fips] = pairs.pop(state_fips)
        local.update({fips: row for fips, row in pairs.items() if fips in counties})
    return {
        "source": "U.S. Census Bureau, Quarterly Workforce Indicators",
        "sourceUrl": SOURCE,
        "release": RELEASE,
        "period": f"Q{QUARTER} {YEAR}",
        "previousPeriod": f"Q{QUARTER} {YEAR - 1}",
        "states": states,
        "counties": local,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", required=True, type=Path, help="Directory for Census archives")
    parser.add_argument("--download", action="store_true", help="Download missing files (~4 GB)")
    parser.add_argument("--check", action="store_true", help="Rebuild and compare without writing")
    args = parser.parse_args()
    if args.download:
        download(args.source_dir)
    sources = manifest(args.source_dir)
    data = assemble((fips, read_archive(args.source_dir, area, checksum))
                    for area, (fips, checksum) in sources.items())
    content = json.dumps(data, sort_keys=True, separators=(",", ":")) + "\n"
    if args.check:
        if OUTPUT.read_text() != content:
            raise ValueError(f"Rebuilt QWI data differs from {OUTPUT}")
    else:
        OUTPUT.write_text(content)
    print(f"{len(data['states'])} state-level areas and {len(data['counties'])} counties in {data['period']}")


if __name__ == "__main__":
    main()
