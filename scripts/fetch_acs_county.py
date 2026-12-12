#!/usr/bin/env python3
"""Rebuild the county map from 2020–24 ACS table C24010, without an API key.

  npm run build:acs-county                  # download the public Census file
  npm run build:acs-county -- --acs-file /path/to/acsdt5y2024-c24010.dat
  npm run build:acs-county -- --from-cache  # reapply the model offline
  npm run build:acs-county -- --check       # verify all outputs offline

The summary file supplies FIPS codes, estimates and margins of error. The
checked-in county summary supplies only display names for those FIPS codes.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import ssl
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

try:
    import certifi
    _SSL_CTX = ssl.create_default_context(cafile=certifi.where())
except ImportError:  # pragma: no cover
    _SSL_CTX = None

REPO = Path(__file__).resolve().parent.parent
SECTOR_RISK_PATH = REPO / "src" / "data" / "risk" / "sector-risk.json"
OUT_DETAIL_PATH = REPO / "src" / "data" / "regional" / "county-occupation-employment.json"
PUBLIC_DETAIL_PATH = REPO / "public" / "data" / OUT_DETAIL_PATH.name
OUT_SUMMARY_PATH = REPO / "src" / "data" / "risk" / "county-risk.json"

ACS_YEAR = 2024  # 2020-2024 5-year vintage
ACS_URL = (
    "https://www2.census.gov/programs-surveys/acs/summary_file/2024/"
    "table-based-SF/data/5YRData/acsdt5y2024-c24010.dat"
)
ACS_SHA256 = "7b2913369667e995ad79fb73dfceeb895dc5cefef0ae13e6a9feb93c6043da37"
COUNTY_COUNT = 3222  # 2020–24 counties and county equivalents, including Puerto Rico

# S2401 leaf number -> JobsData sectors. C24010 supplies the equivalent
# estimates separately for men (leaf + 1) and women (leaf + 37). Keep the
# original grouping so a change of source does not change the population.
ACS_VARS: dict[int, tuple[str, ...]] = {
    # ACS major group variables (leaf level)
    4: ("management",),
    5: ("business-and-financial",),
    # ACS combines computer + math; we split it across our two slugs
    7: ("computer-and-information-technology", "math"),
    8: ("architecture-and-engineering",),
    9: ("life-physical-and-social-science",),
    11: ("community-and-social-service",),
    12: ("legal",),
    13: ("education-training-and-library",),
    # ACS lumps arts/design/entertainment/sports/media; we split across 3 slugs
    14: ("arts-and-design", "media-and-communication", "entertainment-and-sports"),
    # ACS splits healthcare into 2 practitioner rows + 1 support row; we lump
    16: ("healthcare",),
    17: ("healthcare",),
    19: ("healthcare",),
    # Protective service: ACS splits, we lump
    21: ("protective-service",),
    22: ("protective-service",),
    23: ("food-preparation-and-serving",),
    24: ("building-and-grounds-cleaning",),
    25: ("personal-care-and-service",),
    27: ("sales",),
    28: ("office-and-administrative-support",),
    30: ("farming-fishing-and-forestry",),
    31: ("construction-and-extraction",),
    32: ("installation-maintenance-and-repair",),
    34: ("production",),
    # Transportation + material moving both -> our one slug
    35: ("transportation-and-material-moving",),
    36: ("transportation-and-material-moving",),
}

ACS_GROUPS = tuple(dict.fromkeys(ACS_VARS.values()))


def load_sector_risk(model_version: str) -> dict[str, dict]:
    data = json.loads(SECTOR_RISK_PATH.read_text())
    if data["generatedAt"] != model_version:
        raise ValueError("County scoring requires matching sector and occupation model versions")
    return {s["category"]: s for s in data["sectors"]}


OCC_RISK_PATH = REPO / "src" / "data" / "risk" / "occupation-risk.json"
MSA_OCC_PATH = REPO / "src" / "data" / "regional" / "msa-occupation-employment.json"
MSA_SUMMARY_PATH = REPO / "src" / "data" / "regional" / "msa-summary.json"
CROSSWALK_PATH = REPO / "src" / "data" / "regional" / "cbsa-county-crosswalk.json"
NONMETRO_PATH = REPO / "src" / "data" / "regional" / "nonmetro-by-state.json"


def load_msa_imputation_inputs():
    """Returns (county_to_cbsa, msa_summary_by_cbsa, msa_detail_by_cbsa,
                 nonmetro_by_state).

    For metro counties: scale the parent MSA's detailed-SOC distribution.
    For non-metro counties: scale the state's BOS (Balance of State)
    non-metro detailed-SOC distribution from BLS OEWS. Both are real
    data sources at detailed-SOC level — only the geographic crosswalk
    is approximated.
    """
    crosswalk = json.loads(CROSSWALK_PATH.read_text())
    county_to_cbsa: dict[str, str] = crosswalk.get("countyToCbsa", {})

    msa_summary = json.loads(MSA_SUMMARY_PATH.read_text())
    msa_summary_by_cbsa: dict[str, dict] = {a["cbsa"]: a for a in msa_summary["areas"]}

    msa_detail = json.loads(MSA_OCC_PATH.read_text())
    msa_detail_by_cbsa: dict[str, dict] = {a["cbsa"]: a for a in msa_detail["areas"]}

    nonmetro = json.loads(NONMETRO_PATH.read_text())
    nonmetro_by_state: dict[str, dict] = nonmetro.get("states", {})

    return county_to_cbsa, msa_summary_by_cbsa, msa_detail_by_cbsa, nonmetro_by_state


def impute_county_detailed_occupations(
    county_total: int,
    cbsa: str | None,
    state_fips: str,
    msa_summary_by_cbsa: dict,
    msa_detail_by_cbsa: dict,
    nonmetro_by_state: dict,
) -> tuple[list[dict] | None, str | None]:
    """Scale a parent-region's top detailed-SOC occupations down to the county.

    Path 1 (metro counties): scale by county / parent-MSA total.
        county_emp_for_soc = msa_emp_for_soc * (county_total / msa_total)

    Path 2 (non-metro counties): scale by county / parent-state's
        non-metro total from BLS OEWS BOS data.
        county_emp_for_soc = bos_emp_for_soc * (county_total / state_nonmetro_total)

    Returns (rows, sourceLabel) where sourceLabel describes the
    imputation basis for the UI."""
    if county_total <= 0:
        return None, None

    # Path 1: metro
    if cbsa:
        summ = msa_summary_by_cbsa.get(cbsa)
        detail = msa_detail_by_cbsa.get(cbsa)
        if summ and detail:
            msa_total = summ.get("totalEmployment") or 0
            if msa_total > 0:
                scale = county_total / msa_total
                out: list[dict] = []
                for o in detail.get("topOccupations", []):
                    msa_emp = o.get("employment") or 0
                    county_emp = round(msa_emp * scale)
                    if county_emp <= 0:
                        continue
                    out.append({
                        "slug": o["slug"],
                        "title": o["title"],
                        "category": o.get("category"),
                        "soc": o.get("soc"),
                        "msaShare": o.get("share"),
                        "estimatedEmployment": county_emp,
                        "estimatedShare": round(county_emp / county_total * 100, 2),
                        "netRisk100": o.get("netRisk100"),
                    })
                out.sort(key=lambda r: r["estimatedEmployment"], reverse=True)
                return out[:15], "metro"

    # Path 2: non-metro (state BOS)
    state = nonmetro_by_state.get(state_fips)
    if state:
        nonmetro_total = state.get("totalEmployment") or 0
        if nonmetro_total > 0:
            scale = county_total / nonmetro_total
            out2: list[dict] = []
            for o in state.get("topOccupations", []):
                state_emp = o.get("employment") or 0
                county_emp = round(state_emp * scale)
                if county_emp <= 0:
                    continue
                out2.append({
                    "slug": o["slug"],
                    "title": o["title"],
                    "category": o.get("category"),
                    "soc": o.get("soc"),
                    "msaShare": o.get("share"),
                    "estimatedEmployment": county_emp,
                    "estimatedShare": round(county_emp / county_total * 100, 2),
                    "netRisk100": o.get("netRisk100"),
                })
            out2.sort(key=lambda r: r["estimatedEmployment"], reverse=True)
            return out2[:15], "nonmetro-state"

    return None, None


def load_sector_archetype_mix(occupations: list[dict]) -> dict[str, dict]:
    """For each BLS major-group slug, the national archetype employment-share
    distribution. Used to derive a county's archetypeMix from its sector
    composition (since ACS doesn't give us per-county occupations)."""
    by_cat: dict[str, dict] = {}
    for o in occupations:
        cat = o.get("category")
        if not cat:
            continue
        bucket = by_cat.setdefault(cat, {
            "automation-risk": 0.0,
            "reorganize": 0.0,
            "grow": 0.0,
            "less-change": 0.0,
            "total": 0.0,
        })
        arc = o["archetype"]
        jobs = o.get("jobs") or 0
        bucket[arc] += jobs
        bucket["total"] += jobs
    out: dict[str, dict] = {}
    for cat, b in by_cat.items():
        t = b["total"] or 1
        out[cat] = {
            "automation-risk": b["automation-risk"] / t,
            "reorganize": b["reorganize"] / t,
            "grow": b["grow"] / t,
            "less-change": b["less-change"] / t,
        }
    return out


PRETTY_CATEGORY = {
    "office-and-administrative-support": "Office & Administrative Support",
    "business-and-financial": "Business & Financial Operations",
    "computer-and-information-technology": "Computer & IT",
    "math": "Mathematical",
    "architecture-and-engineering": "Architecture & Engineering",
    "life-physical-and-social-science": "Life, Physical & Social Science",
    "community-and-social-service": "Community & Social Service",
    "legal": "Legal",
    "education-training-and-library": "Education & Library",
    "arts-and-design": "Arts & Design",
    "media-and-communication": "Media & Communication",
    "entertainment-and-sports": "Entertainment & Sports",
    "healthcare": "Healthcare",
    "protective-service": "Protective Service",
    "food-preparation-and-serving": "Food Preparation & Serving",
    "building-and-grounds-cleaning": "Building & Grounds Cleaning",
    "personal-care-and-service": "Personal Care & Service",
    "sales": "Sales",
    "farming-fishing-and-forestry": "Farming, Fishing & Forestry",
    "construction-and-extraction": "Construction & Extraction",
    "installation-maintenance-and-repair": "Installation, Maintenance & Repair",
    "production": "Production",
    "transportation-and-material-moving": "Transportation & Material Moving",
    "management": "Management",
    "military": "Military",
}


def generate_narrative(region_label: str, net_risk_100: float, top_sectors: list) -> str:
    groups = " and ".join(
        f"{PRETTY_CATEGORY.get(g['slug'], g['slug'])} ({g['share']:.1f}%)"
        for g in top_sectors[:2]
    )
    return (
        f"**{region_label}** has a modeled score of {net_risk_100:.1f}/100. "
        f"The largest occupation groups among employed residents are {groups}. "
        "The model applies national occupation patterns to local employment estimates "
        "from the 2020–24 American Community Survey."
    )


def cached_groups(county: dict) -> dict[tuple[str, ...], int]:
    """Undo national splits using the count-preserving integer allocations."""
    counts = {r["slug"]: r["employment"] for r in county["occupationGroups"]}
    return {key: sum(counts.get(k, 0) for k in key) for key in ACS_GROUPS}


def read_c24010(stream, names: dict[str, str]):
    """Stream the pinned pipe-delimited Census file. Keep only summary level 050."""
    digest = hashlib.sha256()
    header = next(stream)
    digest.update(header)
    columns = header.decode("ascii").strip().split("|")
    if columns[0] != "GEO_ID":
        raise ValueError("Expected a C24010 summary file starting with GEO_ID")
    for line in stream:
        digest.update(line)
        if not line.startswith(b"0500000US"):
            continue
        row = dict(zip(columns, line.decode("ascii").strip().split("|"), strict=True))
        fips = row["GEO_ID"][9:]
        groups = dict.fromkeys(ACS_GROUPS, 0)
        for leaf, slugs in ACS_VARS.items():
            for offset in (1, 37):
                value = int(row[f"C24010_E{leaf + offset:03d}"])
                if value < 0:
                    raise ValueError(f"Missing C24010 occupation estimate for {fips}")
                groups[slugs] += value
        yield fips, names[fips], int(row["C24010_E001"]), int(row["C24010_M001"]), groups

    # The caller exhausts the stream before writing any files.
    if digest.hexdigest() != ACS_SHA256:
        raise ValueError("Unexpected C24010 file. Verify the 2020–24 release and checksum.")


def county_inputs(cache: dict | None, acs_file: Path | None):
    if cache is not None:
        if (cache["year"] != ACS_YEAR or cache["countyCount"] != COUNTY_COUNT
                or cache.get("sourceSha256") != ACS_SHA256):
            raise ValueError("County cache differs from the pinned 2020–24 C24010 source")
        for c in cache["counties"]:
            yield c["fips"], c["name"], c["totalEmployment"], c["employmentMoe"], cached_groups(c)
        return

    summary = json.loads(OUT_SUMMARY_PATH.read_text())
    names = {c["fips"]: c["name"] for c in summary["counties"]}
    if acs_file:
        with acs_file.open("rb") as stream:
            yield from read_c24010(stream, names)
    else:
        with urllib.request.urlopen(ACS_URL, timeout=180, context=_SSL_CTX) as stream:
            yield from read_c24010(stream, names)


def split_group(total: int, slugs: tuple[str, ...], sector_risk: dict):
    """Use exact shares for modeling and the largest remainders for display."""
    weights = [sector_risk[s]["totalJobs"] for s in slugs]
    denominator = sum(weights)
    if denominator <= 0:
        raise ValueError(f"Missing national employment for {slugs}")
    parts = [divmod(total * w, denominator) for w in weights]
    remaining = total - sum(n for n, _ in parts)
    order = sorted(range(len(parts)), key=lambda i: -parts[i][1])
    extra = set(order[:remaining])
    for i, slug in enumerate(slugs):
        yield slug, total * weights[i] / denominator, parts[i][0] + int(i in extra)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--acs-file", type=Path, help="Local Census acsdt5y2024-c24010.dat")
    mode.add_argument("--from-cache", action="store_true", help="Reapply models to cached ACS groups")
    mode.add_argument("--check", action="store_true", help="Verify both county outputs offline")
    args = parser.parse_args()
    cache = json.loads(OUT_DETAIL_PATH.read_text()) if args.from_cache or args.check else None
    model = json.loads(OCC_RISK_PATH.read_text())
    sector_risk = load_sector_risk(model["generatedAt"])
    occupations = {o["slug"]: o for o in model["occupations"]}
    sector_arch_mix = load_sector_archetype_mix(model["occupations"])
    county_to_cbsa, msa_summary_by_cbsa, msa_detail_by_cbsa, nonmetro_by_state = load_msa_imputation_inputs()

    counties = []
    for fips, name, total, moe, source_groups in county_inputs(cache, args.acs_file):
        if total <= 0 or moe < 0:
            raise ValueError(f"Invalid C24010 total or margin of error for {fips}")
        state_fips = fips[:2]
        if sum(source_groups.values()) != total:
            raise ValueError(f"ACS groups do not add up to the total for {fips}")
        groups = []
        archetype_emp = {"automation-risk": 0.0, "reorganize": 0.0, "grow": 0.0, "less-change": 0.0}
        weighted = 0.0
        for slugs, count in source_groups.items():
            if not count:
                continue
            for slug, emp, rounded in split_group(count, slugs, sector_risk):
                score = sector_risk[slug]["weightedNetRisk100"]
                dist = sector_arch_mix[slug]
                for arc in archetype_emp:
                    archetype_emp[arc] += emp * dist[arc]
                weighted += emp * score
                groups.append({
                    "slug": slug,
                    "employment": rounded,
                    "share": round(emp / total * 100, 2),
                    "netRisk100": score,
                    "automationJobs": round(emp * dist["automation-risk"], 4),
                })
        risk100 = weighted / total
        groups.sort(key=lambda g: -g["employment"])

        if abs(sum(archetype_emp.values()) - total) > 1e-6:
            raise ValueError(f"Missing national occupation coverage for {fips}")
        archetype_mix = {k: round(v / total, 8) for k, v in archetype_emp.items()}
        narrative = generate_narrative(name, risk100, groups)

        # Detailed-SOC imputation: metro counties from parent MSA OEWS;
        # non-metro counties from state BOS OEWS.
        cbsa_for_county = county_to_cbsa.get(fips)
        imputed_detailed, imputed_source = impute_county_detailed_occupations(
            county_total=total,
            cbsa=cbsa_for_county,
            state_fips=state_fips,
            msa_summary_by_cbsa=msa_summary_by_cbsa,
            msa_detail_by_cbsa=msa_detail_by_cbsa,
            nonmetro_by_state=nonmetro_by_state,
        )

        # Regional files supply employment estimates. Scores must come
        # from the same model as the sector mix, even for nonmetro rows.
        for row in imputed_detailed or []:
            row["netRisk100"] = occupations[row["slug"]]["netRisk100"]

        counties.append({
            "fips": fips,
            "name": name,
            "stateFips": state_fips,
            "totalEmployment": total,
            "employmentMoe": moe,
            "matchedEmployment": total,
            "coverage": 1.0,
            "weightedNetRisk100": round(risk100, 1),
            "occupationGroups": groups,
            "archetypeMix": archetype_mix,
            "narrative": narrative,
            "parentCbsa": cbsa_for_county,
            "imputedDetailedOccupations": imputed_detailed,
            "imputedDetailedSource": imputed_source,  # "metro" | "nonmetro-state" | None
        })

    counties.sort(key=lambda r: (-r["weightedNetRisk100"], r["fips"]))
    if len(counties) != COUNTY_COUNT or len({c["fips"] for c in counties}) != COUNTY_COUNT:
        raise ValueError(f"Expected {COUNTY_COUNT} distinct 2020–24 county FIPS codes")

    meta = {
        "generatedAt": cache["generatedAt"] if args.check else datetime.now(timezone.utc).isoformat(),
        "modelGeneratedAt": model["generatedAt"],
        "year": ACS_YEAR,
        "vintage": "ACS 5-year 2020-2024",
        "source": "Census ACS C24010 (Sex by Occupation for the Civilian Employed Population 16 Years and Over)",
        "sourceUrl": ACS_URL,
        "sourceSha256": ACS_SHA256,
        "employmentMoeDefinition": (
            "C24010_M001 is the 90% margin of error in residents for C24010_E001, "
            "the estimated total civilian employed population age 16 and over. "
            "It applies only to this population estimate, not to modeled scores or shares."
        ),
        "methodology": (
            "The model weights national occupation scores and archetype shares by county "
            "occupation groups among employed residents. The 2020–24 ACS groups for computer/math "
            "and arts/media are split using national employment. Published counts use largest "
            "remainders. Scores use unrounded splits. Detailed occupation estimates from parent "
            "regions do not enter the county score."
        ),
        "countyCount": len(counties),
    }

    # Slim summary for the choropleth (no occupation arrays) — small enough
    # to import inline in the /map page. Carries archetypeMix so the map's
    # "% at automation risk" colormode can render counties without lazy load.
    summary = {
        **meta,
        "counties": [
            {
                "fips": c["fips"],
                "name": c["name"],
                "stateFips": c["stateFips"],
                "totalEmployment": c["totalEmployment"],
                "employmentMoe": c["employmentMoe"],
                "weightedNetRisk100": c["weightedNetRisk100"],
                "archetypeMix": c["archetypeMix"],
                "topGroups": [
                    {"slug": g["slug"], "share": g["share"], "netRisk100": g["netRisk100"]}
                    for g in c["occupationGroups"][:3]
                ],
            }
            for c in counties
        ],
    }

    detail = {**meta, "counties": counties}

    if args.check:
        if (cache != detail or json.loads(OUT_SUMMARY_PATH.read_text()) != summary
                or PUBLIC_DETAIL_PATH.read_bytes() != OUT_DETAIL_PATH.read_bytes()):
            raise SystemExit("Stale county data. Run npm run build:acs-county -- --from-cache")
        print(f"Verified county summary, detail and public copy against the national model ({len(counties)} counties).")
        return

    OUT_SUMMARY_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_SUMMARY_PATH.write_text(json.dumps(summary))
    OUT_DETAIL_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_DETAIL_PATH.write_text(json.dumps(detail))
    PUBLIC_DETAIL_PATH.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(OUT_DETAIL_PATH, PUBLIC_DETAIL_PATH)
    print(f"Wrote {OUT_SUMMARY_PATH} ({OUT_SUMMARY_PATH.stat().st_size:,} bytes)", file=sys.stderr)
    print(f"Wrote {OUT_DETAIL_PATH} ({OUT_DETAIL_PATH.stat().st_size:,} bytes)", file=sys.stderr)


if __name__ == "__main__":
    main()
