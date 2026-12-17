"""Descriptive checks over JobsData's frozen, validated labor extracts."""

import csv
from statistics import mean

from .db import DATA, ROOT, read


def hiring(sector: str = "national", months: int = 12) -> dict:
    """Read seasonally adjusted JOLTS openings, hires and layoffs with publication metadata."""
    report = read(DATA / "labor-market-watch.json")
    if sector not in report["sectors"] or not 1 <= months <= 120:
        raise ValueError("Choose national, information or professional and 1–120 months")
    item = report.pop("sectors")[sector]
    return {**report, **item, "observations": item["observations"][-months:]}


def occupations(profile: str = "", minimum_score: int = 0, limit: int = 20) -> dict:
    """Rank 2022–25 employment changes for one-to-one OEWS matches with JobsData scores."""
    if not 0 <= minimum_score <= 100 or not 1 <= limit <= 500:
        raise ValueError("Invalid threshold or limit")
    path = ROOT / "docs/model-validation-occupations.csv"
    with path.open(encoding="utf-8") as handle:
        rows = list(csv.DictReader(handle))
    matches = []
    for r in rows:
        if int(r["index"]) < minimum_score or (profile and profile != r["profile"]):
            continue
        a, b = int(r["jobs_2022"]), int(r["jobs_2025"])
        matches.append(
            {
                "soc": r["soc"],
                "profile": r["profile"],
                "title": r["occupation"],
                "score": int(r["index"]),
                "jobs2022": a,
                "jobs2025": b,
                "changePct": round((b / a - 1) * 100, 2),
            }
        )
    matches.sort(key=lambda r: (-r["changePct"], r["soc"]))
    return {
        "source": "docs/model-validation-occupations.csv",
        "eligible": len(rows),
        "matched": len(matches),
        "unweightedMeanChangePct": round(mean(r["changePct"] for r in matches), 2) if matches else None,
        "results": matches[:limit],
        "caution": "Cross-sectional OEWS estimates. Scores use later inputs. Neither a forecast test nor evidence of an AI effect.",
    }


def compare_models(profile: str = "", limit: int = 20) -> dict:
    """Compare JobsData scores with national activity overlap. Sort by absolute difference."""
    if not 1 <= limit <= 500:
        raise ValueError("Invalid limit")
    models = read(DATA / "risk/occupation-risk.json")
    overlap = read(DATA / "risk/occupation-realized-exposure.json")
    scores = {r["slug"]: r["realizedExposure100"] for r in overlap["occupations"]}
    pairs = []
    for r in models["occupations"]:
        slug = r["slug"]
        if scores.get(slug) is None or (profile and profile != slug):
            continue
        pairs.append(
            {
                "profile": slug,
                "title": r["title"],
                "jobsData": r["netRisk100"],
                "messageOverlap": scores[slug],
                "difference": round(r["netRisk100"] - scores[slug], 1),
            }
        )
    pairs.sort(key=lambda r: (-abs(r["difference"]), r["profile"]))
    return {
        "matched": len(pairs),
        "results": pairs[:limit],
        "overlapMonth": overlap["monthUsed"],
        "method": overlap["method"],
        "caution": "Different constructs. The gap is not a probability or a job-loss forecast.",
    }
