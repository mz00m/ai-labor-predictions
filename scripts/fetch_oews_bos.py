#!/usr/bin/env python3
"""Aggregate published OEWS nonmetro workplace jobs within each state.

These counts are regional only. Never scale them to county resident counts.
Run npm run build:oews-bos after rebuilding occupation scores.
"""
from __future__ import annotations

import json
import sys
from datetime import datetime, timezone

if __package__:
    from .oews_common import AREA_URL, DATA, employment_share, load_crosswalk, load_model, source_rows
else:
    from oews_common import AREA_URL, DATA, employment_share, load_crosswalk, load_model, source_rows

OUT_PATH = DATA / "regional" / "nonmetro-by-state.json"


def parse() -> dict:
    crosswalk = load_crosswalk()
    version, scores = load_model()
    states: dict[str, dict] = {}
    for row in source_rows("BOS"):
        area = str(row["AREA"])
        fips = area[:2]
        state = states.setdefault(fips, {
            "stateFips": fips,
            "abbr": row["PRIM_STATE"],
            "nonmetroAreas": [],
            "totalEmployment": 0,
            "occupations": {},
        })
        soc, jobs = row["OCC_CODE"], row["TOT_EMP"]
        if soc == "00-0000":
            state["nonmetroAreas"].append({"area": area, "title": row["AREA_TITLE"]})
            state["totalEmployment"] += jobs
            continue
        link = crosswalk.get(soc)
        if not jobs or not link or link["slug"] not in scores:
            continue
        score = scores[link["slug"]]
        record = state["occupations"].setdefault(soc, {
            "slug": link["slug"],
            "soc": soc,
            "title": row["OCC_TITLE"],
            "employment": 0,
            "netRisk100": score["netRisk100"],
            "category": score["category"],
        })
        record["employment"] += jobs

    for state in states.values():
        matched = sorted(state.pop("occupations").values(), key=lambda r: -r["employment"])
        state["matchedEmployment"] = sum(o["employment"] for o in matched)
        state["topOccupations"] = matched[:50]
        for occ in state["topOccupations"]:
            occ["share"] = employment_share(occ["employment"], state["totalEmployment"])
    print(f"States and territories with non-metro data: {len(states)}", file=sys.stderr)
    return {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "modelGeneratedAt": version,
        "year": 2025,
        "source": "BLS OEWS May 2025 BOS (oesm25ma/BOS_M2025_dl.xlsx)",
        "sourceUrl": AREA_URL,
        "stateCount": len(states),
        "states": states,
    }


if __name__ == "__main__":
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(parse()))
    print(f"Wrote {OUT_PATH} ({OUT_PATH.stat().st_size:,} bytes)", file=sys.stderr)
