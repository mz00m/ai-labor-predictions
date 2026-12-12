#!/usr/bin/env python3
"""Build state workplace job counts and wages from the May 2025 OEWS.

Keep all published detailed SOC lines, including suppressed employment and
those without a BLS handbook match. A match links a job profile but only
profiles with a score count towards direct coverage in build-state-risk.ts.

Run npm run build:oews-state after refreshing the BLS occupation crosswalk.
"""
from __future__ import annotations

import json
import sys
from datetime import datetime, timezone

if __package__:
    from .oews_common import DATA, STATE_URL, load_crosswalk, source_rows
else:
    from oews_common import DATA, STATE_URL, load_crosswalk, source_rows

OUT_PATH = DATA / "regional" / "state-occupation-employment.json"


def parse() -> dict:
    crosswalk = load_crosswalk()
    states: dict[str, dict] = {}
    linked_socs: set[str] = set()
    for row in source_rows("state"):
        fips = str(row["AREA"]).zfill(2)
        if fips in {"72", "78", "60", "66", "69"}:  # 50 states and D.C. only
            continue
        state = states.setdefault(fips, {
            "fips": fips,
            "abbr": row["PRIM_STATE"],
            "title": row["AREA_TITLE"],
            "occupations": [],
            "totalEmployment": None,
        })
        soc = row["OCC_CODE"]
        if soc == "00-0000":
            state["totalEmployment"] = row["TOT_EMP"]
            continue
        link = crosswalk.get(soc)
        if link:
            linked_socs.add(soc)
        state["occupations"].append({
            "slug": link["slug"] if link else None,
            "soc": soc,
            "employment": row["TOT_EMP"],
            "meanWage": float(row["A_MEAN"]) if row["A_MEAN"] is not None else None,
            "medianWage": float(row["A_MEDIAN"]) if row["A_MEDIAN"] is not None else None,
        })

    if len(states) != 51 or any(not s["totalEmployment"] for s in states.values()):
        raise ValueError("Expected published OEWS totals for 50 states and DC")
    print(f"States: {len(states)}. Linked SOC codes: {len(linked_socs)} of {len(crosswalk)}", file=sys.stderr)
    return {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "year": 2025,
        "source": "BLS OEWS May 2025 state-level (oesm25st)",
        "sourceUrl": STATE_URL,
        "soc_codes_matched": len(linked_socs),
        "soc_codes_total": len(crosswalk),
        "states": [states[key] for key in sorted(states)],
    }


if __name__ == "__main__":
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(parse(), indent=2))
    print(f"Wrote {OUT_PATH} ({OUT_PATH.stat().st_size:,} bytes)", file=sys.stderr)
