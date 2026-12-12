"""Test the incremental information in JobsData using annual private payroll changes.

Reproduce offline with Python 3.10+ and no dependencies. Pass --source the
October 2026 bd.data.0.Current file to check its extraction against the snapshot.
See docs/job-destruction-check.md for definitions and scope.
"""
import argparse
import json
import math
from collections import defaultdict
from hashlib import sha256
from pathlib import Path
from statistics import mean

from validate_state_outcomes import DIV, MODEL, OUT, ROOT, encode, estimate, fit, model_snapshot, read, verify

BED = "job-destruction-bed.csv"
CONTACT = "job-destruction-proximity.csv"
RESULTS = "job-destruction-results.csv"
SOURCE_HASH = "e3e7676de895ef9af5e9cec8084381cd8aa96cf1d8d80e5c55b6e9126e90d799"
YEARS = range(2022, 2027)
FLOWS = {"01": "gains", "02": "expansions", "03": "openings",
         "04": "losses", "05": "contractions", "06": "closings"}
EXTRAS = {"00": "US", "72": "PR"}
PREDICTORS = ("share", "index", "adjusted")


def extract(source, model):
    """Only unadjusted *annual* establishment series for March endpoints."""
    areas = {**{s["fips"]: s["state"] for s in model}, **EXTRAS}
    codes = {
        f"BDU00000{fips}0000000001100{code}{unit}A5".encode(): (fips, metric, unit)
        for fips in areas for code, metric in FLOWS.items() for unit in "LR"
    }
    rows = {(k, y): {"fips": k, "state": areas[k], "march": y}
            for k in sorted(areas) for y in YEARS}
    digest = sha256()
    with source.open("rb") as f:
        for line in f:
            digest.update(line)
            if line[:28] not in codes:
                continue
            key, year, quarter, value, footnote = line.split()
            if quarter != b"Q01" or int(year) not in YEARS:
                continue
            fips, metric, unit = codes[key]
            row = rows[fips, int(year)]
            column = metric if unit == "L" else metric + "_pct"
            verify(column not in row and footnote == b"1", f"Check series {key}")
            # BLS reports national levels in thousands, state levels in jobs.
            row[column] = (int(value) * (1000 if fips == "00" else 1)
                           if unit == "L" else float(value))
    verify(digest.hexdigest() == SOURCE_HASH, "Different BED edition. Review before using.")
    return list(rows.values())


def panel_from(rows):
    panel = {}
    for row in rows:
        state, year = row["state"], int(row["march"])
        verify((state, year) not in panel, "Duplicate state or period")
        data = panel[state, year] = {}
        for flow in FLOWS.values():
            data[flow] = int(row[flow])
            data[flow + "_pct"] = float(row[flow + "_pct"])
            verify(data[flow] > 0 and 0 < data[flow + "_pct"] < 100, "Invalid BED value")
        for whole, part, rest in [("losses", "contractions", "closings"),
                                  ("gains", "expansions", "openings")]:
            for suffix in ("", "_pct"):
                check = data[part + suffix] + data[rest + suffix]
                verify(math.isclose(check, data[whole + suffix]), (state, year, whole, suffix))
    verify(panel.keys() == {(s, y) for s in [*DIV, *EXTRAS.values()] for y in YEARS},
           "Missing or extra BED records")
    for y in YEARS:
        for metric in FLOWS.values():
            national = sum(panel[s, y][metric] for s in DIV)
            verify(abs(national - panel["US", y][metric]) <= 500, (y, metric))
    return panel


def current_contact(model):
    """Keep the denominator fixed. Only remove flagged jobs with measured high contact."""
    data = ROOT / "src/data"
    roles = json.loads((data / "risk/occupation-risk.json").read_text())["occupations"]
    ratings = {o["slug"]: o["archetype"] for o in roles}
    context = json.loads((data / "risk/work-context.json").read_text())["bySlug"]
    source = json.loads((data / "regional/state-occupation-employment.json").read_text())
    states = {s["abbr"]: s for s in source["states"]}
    rows = []
    for item in model:
        st = item["state"]
        matched = flagged = close = unknown = 0
        for job in states[st]["occupations"]:
            slug = job["slug"]
            if slug not in ratings:
                continue
            n = job["employment"] or 0
            matched += n
            if ratings[slug] == "automation-risk":
                flagged += n
                proximity = context[slug]["proximity"]["pct"]
                if proximity is None:
                    unknown += n
                elif proximity >= 50:
                    close += n
        verify((matched, flagged) == (int(item["matched"]), int(item["flagged"])), st)
        rows.append({"state": st, "matched_jobs": matched, "flagged_jobs": flagged,
                     "flagged_close": close, "flagged_unknown": unknown,
                     "adjusted_share_pct": round(100 * (flagged - close) / matched, 8)})
    return rows


def check_contact(records, model):
    contact = {r["state"]: r for r in records}
    verify(len(records) == len(model) == 51 and contact.keys() == DIV.keys(), "Missing state")
    for r in model:
        st = r["state"]
        c = contact[st]
        n, flagged, close, unknown = [int(c[key]) for key in (
            "matched_jobs", "flagged_jobs", "flagged_close", "flagged_unknown")]
        verify(n == int(r["matched"]) and flagged == int(r["flagged"]), st)
        verify(close >= 0 and unknown >= 0 and close + unknown <= flagged <= n, st)
        verify(math.isclose(100 * (flagged - close) / n,
                            float(c["adjusted_share_pct"]), abs_tol=1e-8), st)
    return contact


def evaluate(model, contact, panel):
    results = []
    for end in [2026, 2025, 2024]:
        for outcome in ["losses", "contractions", "closings", "gains"]:
            rows = []
            for m in model:
                st = m["state"]
                v0, v1, v2 = [panel[st, y][outcome + "_pct"] for y in range(end - 2, end + 1)]
                rows.append({"state": st, "division": DIV[st], "prior": v1 - v0,
                             "target": v2 - v1, "share": float(m["automation_share_pct"]),
                             "index": int(m["score_100"]),
                             "adjusted": float(contact[st]["adjusted_share_pct"])})
            for block in ["state", "division"]:
                errors = defaultdict(list)
                for test in rows:
                    training = [s for s in rows if s[block] != test[block]]
                    for key in ["baseline", *PREDICTORS]:
                        variable = None if key == "baseline" else key
                        prediction = estimate(fit(training, variable), test["prior"], test.get(key, 0))
                        errors[key].append(abs(prediction - test["target"]))
                baseline = mean(errors["baseline"])
                result = {"end_march": end, "outcome": outcome, "holdout": block, "n": len(rows),
                          "baseline_mae_pp": round(baseline, 8)}
                for predictor in PREDICTORS:
                    mae = mean(errors[predictor])
                    result[predictor + "_mae_pp"] = round(mae, 8)
                    result[predictor + "_error_reduction_pct"] = round(100 * (1 - mae / baseline), 5)
                    result[predictor + "_states_improved"] = sum(
                        a < b for a, b in zip(errors[predictor], errors["baseline"]))
                results.append(result)
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, help="Verify October 2026 bd.data.0.Current")
    parser.add_argument("--current", action="store_true", help="Check model snapshot and recalculate proximity counts")
    parser.add_argument("--output", type=Path, help="Write copies to a new external directory")
    args = parser.parse_args()
    model = read(MODEL)
    if args.current:
        verify(encode(model_snapshot()) == encode(model), "State model has changed since validation")
    rows = extract(args.source, model) if args.source else read(BED)
    panel = panel_from(rows)
    raw = current_contact(model) if args.current else read(CONTACT)
    contact = check_contact(raw, model)
    results = evaluate(model, contact, panel)
    if args.output:
        args.output.mkdir(parents=True, exist_ok=False)
    for name, records in [(BED, rows), (CONTACT, raw), (RESULTS, results)]:
        if args.output:
            (args.output / name).write_text(encode(records))
        else:
            verify((OUT / name).read_text() == encode(records), f"Snapshot mismatch for {name}")
    print(encode(results[:2]), end="")


if __name__ == "__main__":
    main()
