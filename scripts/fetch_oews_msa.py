#!/usr/bin/env python3
"""Build metro workplace occupation details and summaries from May 2025 OEWS.

Use direct BLS links to rated profiles for the automation share, and allow
two-digit SOC fallback scores only in the expanded index. Suppressed rows do
not contribute estimated jobs. Detail rows retain each SOC's exact local name.

Run npm run build:oews-msa after rebuilding the national occupation scores.
"""
from __future__ import annotations

import json
import sys
from datetime import datetime, timezone

if __package__:
    from .oews_common import AREA_URL, DATA, employment_share, load_crosswalk, load_model, major_scores, source_rows
else:
    from oews_common import AREA_URL, DATA, employment_share, load_crosswalk, load_model, major_scores, source_rows

OUT_FULL = DATA / "regional" / "msa-occupation-employment.json"
OUT_SUM = DATA / "regional" / "msa-summary.json"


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

def describe_mix(sectors: list[dict]) -> str:
    """Only describe the universe represented by the sector weights."""
    leading = sorted(sectors, key=lambda row: -row["share"])[:2]
    labels = [
        f"{PRETTY_CATEGORY.get(row['category'], row['category'])} ({row['share']:.1f}%)"
        for row in leading
    ]
    return "Largest groups among directly matched jobs include " + " and ".join(labels) + "."


def parse() -> dict:
    crosswalk = load_crosswalk()
    occupation_version, occ_risk = load_model()
    fallback = major_scores(crosswalk, occ_risk)
    areas: dict[str, dict] = {}

    for row in source_rows("MSA"):
        area = str(row["AREA"])
        a = areas.setdefault(area, {
            "cbsa": area,
            "title": row["AREA_TITLE"],
            "primState": row["PRIM_STATE"],
            "type": "metro",
            "totalEmployment": None,
            "occupations": [],
            "fallbackEmp": 0,
            "fallbackRisk": 0,
        })
        soc, emp = row["OCC_CODE"], row["TOT_EMP"]
        if soc == "00-0000":
            a["totalEmployment"] = emp
            continue
        if not emp:
            continue

        link = crosswalk.get(soc)
        risk = occ_risk.get(link["slug"]) if link else None
        if risk:
            a["occupations"].append({
                "slug": risk["slug"],
                "soc": soc,
                "title": row["OCC_TITLE"],
                "employment": emp,
                "medianWage": row["A_MEDIAN"],
                "netRisk100": risk["netRisk100"],
                "category": risk["category"],
                "archetype": risk["archetype"],
            })
        elif soc[:2] in fallback:
            a["fallbackEmp"] += emp
            a["fallbackRisk"] += emp * fallback[soc[:2]]

    # Build summary + truncated detail
    summary = []
    detail = []
    for cbsa, a in sorted(areas.items()):
        occs = a["occupations"]
        if not occs:
            continue
        total_emp = a["totalEmployment"]
        if not total_emp:
            raise ValueError(f"Missing OEWS total for {cbsa}")

        sum_emp = sum(o["employment"] for o in occs)
        weighted_risk = sum(o["netRisk100"] * o["employment"] for o in occs) / sum_emp

        # Expanded score: matched + SOC-major-group fallback for unscored
        fb_emp = a["fallbackEmp"]
        fb_risk = a["fallbackRisk"]
        full_emp = sum_emp + fb_emp
        full_risk = (
            (weighted_risk * sum_emp + fb_risk) / full_emp if full_emp else weighted_risk
        )

        # Per-category sector breakdown for the heatmap
        sector_acc: dict[str, dict] = {}
        for o in occs:
            cat = o.get("category")
            if not cat:
                continue
            acc = sector_acc.setdefault(cat, {"jobs": 0, "risk100": 0.0, "n": 0, "automation": 0})
            acc["jobs"] += o["employment"]
            acc["risk100"] += o["netRisk100"] * o["employment"]
            acc["n"] += 1
            if o["archetype"] == "automation-risk":
                acc["automation"] += o["employment"]
        sectors_out = []
        for cat, acc in sector_acc.items():
            if acc["jobs"] <= 0:
                continue
            sectors_out.append({
                "category": cat,
                "totalEmployment": acc["jobs"],
                "automationJobs": acc["automation"],
                "share": employment_share(acc["jobs"], sum_emp),
                "weightedNetRisk100": round(acc["risk100"] / acc["jobs"]),
                "occupationCount": acc["n"],
            })
        sectors_out.sort(key=lambda r: r["weightedNetRisk100"], reverse=True)

        # Archetype mix per MSA, employment-weighted
        archetype_jobs = {"automation-risk": 0, "reorganize": 0, "grow": 0, "less-change": 0}
        for o in occs:
            arc = o.get("archetype")
            if arc in archetype_jobs:
                archetype_jobs[arc] += o["employment"]
        arc_total = sum(archetype_jobs.values()) or 1
        archetype_mix = {k: v / arc_total for k, v in archetype_jobs.items()}

        if arc_total != sum_emp or sum(s["automationJobs"] for s in sectors_out) != archetype_jobs["automation-risk"]:
            raise ValueError(f"Unclassified occupation in {cbsa}")

        occs.sort(key=lambda o: o["employment"], reverse=True)
        top_by_emp = occs[:30]

        # The summary links to broad profiles. Pool all matched detailed lines
        # for the profile, but retain every SOC separately in the detail file.
        by_profile: dict[str, int] = {}
        for o in occs:
            slug = o["slug"]
            by_profile[slug] = by_profile.get(slug, 0) + o["employment"]
        by_risk = sorted(by_profile, key=lambda slug: (-occ_risk[slug]["netRisk100"], -by_profile[slug]))[:5]

        summary.append({
            "cbsa": cbsa,
            "title": a["title"],
            "primState": a["primState"],
            "type": a["type"],
            "totalEmployment": total_emp,
            "matchedEmployment": sum_emp,
            "fullEmployment": full_emp,
            "coverage": sum_emp / total_emp if total_emp else 0,
            "fullCoverage": full_emp / total_emp if total_emp else 0,
            "weightedNetRisk100": round(weighted_risk),
            "weightedNetRisk100Full": round(full_risk),
            "topRiskOccupations": [
                {"slug": slug, "title": occ_risk[slug]["title"], "employment": by_profile[slug],
                 "netRisk100": occ_risk[slug]["netRisk100"]}
                for slug in by_risk
            ],
            "occupationCount": len(occs),
            "sectors": sectors_out,
            "archetypeMix": archetype_mix,
            "narrative": describe_mix(sectors_out),
        })

        # Add employment shares to the detailed top-30
        for o in top_by_emp:
            o["share"] = employment_share(o["employment"], total_emp)
        detail.append({
            "cbsa": cbsa,
            "title": a["title"],
            "primState": a["primState"],
            "type": a["type"],
            "totalEmployment": total_emp,
            "topOccupations": top_by_emp,
        })

    summary.sort(key=lambda r: r["weightedNetRisk100Full"], reverse=True)

    print(f"Areas processed: {len(summary)}", file=sys.stderr)
    print(f"  Metro:    {sum(1 for s in summary if s['type'] == 'metro')}", file=sys.stderr)
    print("Top 5 by expanded score:", file=sys.stderr)
    for s in summary[:5]:
        print(
            f"  {s['cbsa']} {s['title']:<55} full={s['weightedNetRisk100Full']} matched={s['weightedNetRisk100']} fullCov={s['fullCoverage']*100:.0f}%",
            file=sys.stderr,
        )
    print("Bottom 5:", file=sys.stderr)
    for s in summary[-5:]:
        print(
            f"  {s['cbsa']} {s['title']:<55} full={s['weightedNetRisk100Full']} matched={s['weightedNetRisk100']} fullCov={s['fullCoverage']*100:.0f}%",
            file=sys.stderr,
        )

    return {
        "summary": {
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "modelGeneratedAt": occupation_version,
            "year": 2025,
            "source": "BLS OEWS May 2025 metro (oesm25ma/MSA_M2025_dl.xlsx)",
            "sourceUrl": AREA_URL,
            "count": len(summary),
            "areas": summary,
        },
        "detail": {
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "modelGeneratedAt": occupation_version,
            "year": 2025,
            "source": "BLS OEWS May 2025 metro (oesm25ma/MSA_M2025_dl.xlsx) — top 30 directly rated occupations by employment",
            "sourceUrl": AREA_URL,
            "areas": detail,
        },
    }


def main() -> None:
    out = parse()
    OUT_SUM.parent.mkdir(parents=True, exist_ok=True)
    OUT_SUM.write_text(json.dumps(out["summary"], indent=2))
    OUT_FULL.write_text(json.dumps(out["detail"]))
    print(f"Wrote {OUT_SUM} ({OUT_SUM.stat().st_size:,} bytes)", file=sys.stderr)
    print(f"Wrote {OUT_FULL} ({OUT_FULL.stat().st_size:,} bytes)", file=sys.stderr)


if __name__ == "__main__":
    main()
