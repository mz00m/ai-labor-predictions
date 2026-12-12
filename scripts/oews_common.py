"""Shared May 2025 OEWS inputs for statewide, metro and nonmetro builds.

Match only the exact detailed SOC in BLS Table 1.2. A profile can cover several
SOCs, but an individual SOC must never point to more than one profile. Preserve
OEWS's own title for detailed jobs and use the broader title on profile rollups.
A link alone does not make a job scored. Only profiles present in occupation-risk
enter the automation denominator. The expanded index has a separate denominator
that also includes published employment with a two-digit fallback score.

Use Python 3.10+ and openpyxl. The two official ZIPs are cached in /tmp/oews
and checked against the digests below on each run. After the national model
and crosswalk are built (scripts/onet/README.md), run from the repository root:

  npm run build:oews-state && npm run build:state-risk
  npm run build:oews-msa && npm run build:oews-bos
  npm run build:acs-county -- --from-cache && npm run build:cbsa-summary
  npm run prebuild:public-data
  npx vitest run scripts/oews.test.ts
  python3 -m unittest scripts.test_fetch_acs_county

The last two regional builds aggregate ACS residents independently of OEWS.
Do not estimate county occupations by scaling regional workplace employment.
"""
from __future__ import annotations

import hashlib
import io
import json
import re
import sys
import urllib.request
import zipfile
from pathlib import Path

import openpyxl

DATA = Path(__file__).resolve().parent.parent / "src" / "data"
CACHE = Path("/tmp/oews")
SOURCES = {
    "oesm25st": "74d5be0e1df865517d22dc3bd1fc3a8af5f6f9e3052a2163143021505d8e04c6",
    "oesm25ma": "cc3e6fa80edf64ab8fd0e8a6472ef1b513a6bcaef2f5018e9649c485793b0b99",
}
STATE_URL = "https://www.bls.gov/oes/special-requests/oesm25st.zip"
AREA_URL = "https://www.bls.gov/oes/special-requests/oesm25ma.zip"


def source_rows(level: str):
    """Read a pinned BLS workbook, including suppressed rows and all-job totals."""
    url = STATE_URL if level == "state" else AREA_URL
    name = Path(url).stem
    path = CACHE / f"{name}.zip"
    if path.exists():
        data = path.read_bytes()
    else:
        print(f"Downloading {url}", file=sys.stderr)
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 jobsdata-ai-bot"})
        with urllib.request.urlopen(req, timeout=180) as response:
            data = response.read()
    if hashlib.sha256(data).hexdigest() != SOURCES[name]:
        raise ValueError(f"Check the May 2025 BLS OEWS release and checksum for {path}")
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    with zipfile.ZipFile(io.BytesIO(data)) as zf:
        source = io.BytesIO(zf.read(f"{name}/{level}_M2025_dl.xlsx"))
    book = openpyxl.load_workbook(source, read_only=True, data_only=True)
    try:
        rows = book.active.iter_rows(values_only=True)
        columns = next(rows)
        area_type = {"state": "2", "MSA": "4", "BOS": "6"}[level]
        seen = set()
        for values in rows:
            row = dict(zip(columns, values, strict=True))
            if str(row["AREA_TYPE"]) != area_type or row["NAICS"] != "000000":
                continue
            if row["O_GROUP"] != "detailed" and row["OCC_CODE"] != "00-0000":
                continue
            key = row["AREA"], row["OCC_CODE"]
            if key in seen:
                raise ValueError(f"Duplicate cross-industry OEWS entry {key}")
            seen.add(key)
            for field in ("TOT_EMP", "A_MEAN", "A_MEDIAN"):
                if row[field] in (None, "", "*", "**", "#"):
                    row[field] = None
            if row["OCC_CODE"] == "00-0000" and not row["TOT_EMP"]:
                raise ValueError(f"Missing OEWS area total {key}")
            yield row
    finally:
        book.close()


def employment_share(jobs: int, total: int) -> float:
    """Percent to two decimals, rounding half up without an intermediate float."""
    points, remainder = divmod(10_000 * jobs, total)
    return (points + int(2 * remainder >= total)) / 100


def load_crosswalk() -> dict[str, dict]:
    data = json.loads((DATA / "bls-occupation-crosswalk.json").read_text())
    if data["year"] != 2025 or not data["bySoc"]:
        raise ValueError("Rebuild the 2025 BLS occupation crosswalk first")
    for code, line in data["bySoc"].items():
        if not re.fullmatch(r"\d{2}-\d{4}", code) or not line["slug"] or line["jobs"] < 0:
            raise ValueError(f"Invalid SOC line in BLS occupation crosswalk {code}")
    return data["bySoc"]


def load_model() -> tuple[str, dict[str, dict]]:
    model = json.loads((DATA / "risk" / "occupation-risk.json").read_text())
    return model["generatedAt"], {o["slug"]: o for o in model["occupations"]}


def major_scores(crosswalk: dict[str, dict], scores: dict[str, dict]) -> dict[str, float]:
    """Expanded index only. Same calculation as build-state-risk.ts.

    Use all rated detailed SOCs in each two-digit group. In particular SOC 15
    includes math as well as IT and SOC 27 includes media and entertainment as
    well as design. Weight each line by its national 2025 matrix employment,
    never the whole profile's count repeated once per SOC.
    """
    totals: dict[str, int] = {}
    weighted: dict[str, int] = {}
    for code, line in crosswalk.items():
        score = scores.get(line["slug"])
        if not score or not line["jobs"]:
            continue
        prefix = code[:2]
        totals[prefix] = totals.get(prefix, 0) + line["jobs"]
        weighted[prefix] = weighted.get(prefix, 0) + line["jobs"] * score["netRisk100"]
    return {k: weighted[k] / v for k, v in totals.items()}
