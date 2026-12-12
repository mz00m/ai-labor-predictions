"""Reproduce the 12 December 2026 retrospective state check with Python >=3.10.

Run without flags to verify the checked-in outputs offline. --source-dir writes
a new BLS extraction to an *external* directory. Later releases revise data.
See docs/model-validation.md for interpretation, units and the forward test.
"""
import argparse
import csv
import io
import json
import math
import re
from datetime import date
from html import unescape
from pathlib import Path
from statistics import mean
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs"
BLS = "model-validation-bls.csv"
MODEL = "model-validation-state.csv"
RESULTS = "model-validation-results.csv"
JOLTS = "https://www.bls.gov/news.release/archives/jltst_07222026.htm"
API = "https://api.bls.gov/publicAPI/v2/timeseries/data/"
STATE_RISK = ROOT / "src/data/risk/state-risk.json"
DIVISIONS = {
    "New England": "CT ME MA NH RI VT",
    "Middle Atlantic": "NJ NY PA",
    "East North Central": "IN IL MI OH WI",
    "West North Central": "IA KS MN MO NE ND SD",
    "South Atlantic": "DE DC FL GA MD NC SC VA WV",
    "East South Central": "AL KY MS TN",
    "West South Central": "AR LA OK TX",
    "Mountain": "AZ CO ID NM MT NV UT WY",
    "Pacific": "AK CA HI OR WA",
}
DIV = {abbr: name for name, states in DIVISIONS.items() for abbr in states.split()}
YEARS = range(2022, 2026)
TURNOVER = {"hires": (14, "hires"), "layoffs": (20, "layoffs and discharges")}
PAYROLL = {"hours": "02", "earnings": "03"}
METRICS = [*TURNOVER, *PAYROLL]


def verify(condition, msg):
    if not condition:
        raise ValueError(msg)


def encode(rows):
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=list(rows[0]), lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return output.getvalue()


def read(name):
    with (OUT / name).open() as f:
        return list(csv.DictReader(f))


def model_snapshot():
    data = json.loads(STATE_RISK.read_text())
    verify("2025" in data["source"], "Review the new OEWS vintage first")
    rows = []
    for s in sorted(data["states"], key=lambda r: r["fips"]):
        matched = s["matchedEmployment"]
        flagged = sum(i["automationJobs"] for i in s["sectors"])
        verify(sum(i["totalEmployment"] for i in s["sectors"]) == matched, s["abbr"])
        verify(math.isclose(flagged / matched, s["archetypeMix"]["automation-risk"]), s["abbr"])
        rows.append({"fips": s["fips"], "state": s["abbr"], "name": s["title"],
                     "division": DIV[s["abbr"]], "jobs": s["totalEmployment"],
                     "matched": matched, "flagged": flagged,
                     "automation_share_pct": round(100 * flagged / matched, 8),
                     "score_100": s["weightedNetRisk100Full"]})
    verify(len(rows) == len({r["fips"] for r in rows}) == len(DIV) == 51, "Missing state")
    verify({r["state"] for r in rows} == DIV.keys(), "Check state coverage")
    return rows


def load(url, payload=None):
    headers = {"User-Agent": "JobsData.ai public research (https://jobsdata.ai/)"}
    body = None
    if payload:
        body = json.dumps(payload).encode()
        headers["Content-Type"] = "application/json"
    with urlopen(Request(url, body, headers), timeout=60) as response:
        return response.read()


def annual_rates(html, number, metric, names):
    table = re.search(fr'<table[^>]*id="jlt_sapr_tbl{number}"[^>]*>(.*?)</table>', html, re.S)[1]
    verify(f"Annual average {metric} rates for total nonfarm by state, not seasonally adjusted"
           in table, f"Unexpected Table {number}")
    verify(re.findall(r'>(20\d\d)</th>', table) == list(map(str, range(2021, 2026))),
           "Unexpected year order")
    result = {}
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", table, re.S):
        th = re.search(r"<th\b[^>]*>(.*?)</th>", tr, re.S)
        name = unescape(re.sub(r"<.*?>", "", th[1])).strip() if th else ""
        if name not in names:
            continue
        values = re.findall(r'class="datavalue">([0-9.]+)</span>', tr)
        verify(len(values) == 5 and name not in result, f"Invalid JOLTS row for {name}")
        result[name] = dict(zip(range(2021, 2026), map(float, values)))
    verify(result.keys() == names, "Missing state in annual release")
    return result


def download(states, directory):
    """Take a dated snapshot. Never replace a checked-in file during refresh."""
    directory.mkdir(parents=True, exist_ok=True)
    release = load(JOLTS)
    (directory / "jltst_07222026.htm").write_bytes(release)
    html = release.decode("latin-1")
    names = {s["name"] for s in states}
    rates = {metric: annual_rates(html, n, label, names)
             for metric, (n, label) in TURNOVER.items()}
    # SMU = unadjusted state CES. State FIPS, area 00000, industry 05000000.
    ids = {f'SMU{s["fips"]}0000005000000{code}': (s["state"], metric)
           for s in states for metric, code in PAYROLL.items()}
    ces = {}
    for start in range(0, len(ids), 24):
        batch = list(ids)[start:start + 24]
        raw = load(API, {"seriesid": batch, "annualaverage": True,
                         "startyear": "2022", "endyear": "2026"})
        (directory / f"ces-{start}.json").write_bytes(raw)
        d = json.loads(raw)
        verify(d["status"] == "REQUEST_SUCCEEDED", d.get("message"))
        records = d["Results"]["series"]
        verify({r["seriesID"] for r in records} == set(batch), "Unexpected BLS response")
        for record in records:
            state, metric = ids[record["seriesID"]]
            for obs in record["data"]:
                y, m = int(obs["year"]), int(obs["period"][1:])
                if m != 13 and not (2024 <= y <= 2026 and 1 <= m <= 9):
                    continue
                if m == 13 and y not in YEARS:
                    continue
                key = (state, metric, y, m)
                value = float(obs["value"])
                verify(0 < value < 150 and key not in ces, f"Unexpected CES record {key}")
                verify(all(f.get("code") != "P" for f in obs["footnotes"]), f"Preliminary {key}")
                ces[key] = value
    rows = []
    for s in states:
        st = s["state"]
        for y in range(2022, 2027):
            row = {"state": st, "year": y}
            for metric in TURNOVER:
                row[metric] = rates[metric][s["name"]].get(y, "")
            for metric in PAYROLL:
                row[metric] = ces[st, metric, y, 13] if y in YEARS else ""
                row["jan_sep_" + metric] = (
                    round(mean(ces[st, metric, y, m] for m in range(1, 10)), 8)
                    if y >= 2024 else "")
            rows.append(row)
    (directory / BLS).write_text(encode(rows))
    print(f"{len(rows)} state-years from {len(ces)} CES entries and two JOLTS tables",
          f"retrieved on {date.today()} in {directory}")


def change(panel, state, metric, end, partial=False):
    column = ("jan_sep_" if partial else "") + metric
    a, b = [float(panel[state, y][column]) for y in [end - 1, end]]
    return (b / a - 1) * 100 if metric == "earnings" else b - a


def fit(training, variable=None):
    """OLS with intercept, prior trend and (optionally) one more regressor.

    Center on training rows only. Residualize the extra regressor on prior
    trend first so the diagnostic tests incremental information.
    """
    x, y = [[r[col] for r in training] for col in ("prior", "target")]
    xbar, ybar = mean(x), mean(y)
    dx = [v - xbar for v in x]
    xx = sum(a * a for a in dx)
    verify(xx > 0, "No variation in the prior trend")
    slope = sum(a * b for a, b in zip(dx, y)) / xx
    if variable is None:
        return ybar - xbar * slope, slope, 0.0
    z = [r[variable] for r in training]
    zbar = mean(z)
    zx = sum(a * b for a, b in zip(dx, z)) / xx
    residuals = [a - zbar - b * zx for a, b in zip(z, dx)]
    zz = sum(a * a for a in residuals)
    verify(zz > 1e-12, "No independent variation in " + variable)
    effect = sum(a * b for a, b in zip(residuals, y)) / zz
    prior_slope = slope - effect * zx
    return ybar - xbar * prior_slope - zbar * effect, prior_slope, effect


def estimate(coefficients, prior, value):
    intercept, slope, effect = coefficients
    return intercept + slope * prior + effect * value


def rows_for(model, panel, metric, end, partial=False, lag=1):
    return [
        {"state": st, "division": DIV[st],
         "prior": change(panel, st, metric, end - lag, partial),
         "target": change(panel, st, metric, end, partial),
         "share": float(row["automation_share_pct"]),
         "index": float(row["score_100"])}
        for row in model for st in [row["state"]]
    ]


def held_out(rows, block):
    errors = {"trend": [], "share": [], "index": []}
    for test in rows:
        training = [r for r in rows if r[block] != test[block]]
        for key, values in errors.items():
            coeff = fit(training, key if key != "trend" else None)
            fitted = estimate(coeff, test["prior"], test.get(key, 0))
            values.append(abs(test["target"] - fitted))
    return errors


def evaluate(model, panel):
    results = []
    for year in (2025, 2024, 2026):
        partial = year == 2026
        for metric in PAYROLL if partial else METRICS:
            rows = rows_for(model, panel, metric, year, partial)
            for block in ["state", "division"]:
                errors = held_out(rows, block)
                mae = {key: mean(values) for key, values in errors.items()}
                verify(mae["trend"] > 0, "Cannot compare with a perfect benchmark")
                result = {"end_year": year, "window": "Jan-Sep" if partial else "Jan-Dec",
                          "outcome": metric, "holdout": block, "n": len(rows),
                          "benchmark_mae": round(mae["trend"], 8)}
                for var in ("share", "index"):
                    result.update({
                        var + "_mae": round(mae[var], 8),
                        var + "_error_reduction_pct": round(100 * (1 - mae[var]/mae["trend"]), 5),
                        var + "_lower_error_states": sum(a < b for a, b in zip(errors[var], errors["trend"])),
                        var + "_full_sample_slope": round(fit(rows, var)[2], 8),
                    })
                results.append(result)
    return results


FORWARD = "model-validation-forward.csv"


def forward(model, panel):
    """Locked comparison values. Both predictors and coefficients known at issue."""
    predictions = []
    for metric in METRICS:
        rows = rows_for(model, panel, metric, 2025, lag=2)
        coefficients = {key: fit(rows, key if key != "trend" else None)
                        for key in ("trend", "share", "index")}
        for row in rows:
            # Reuse the same two-year lag at test time. No 2026 or 2027 inputs.
            predictions.append({"state": row["state"], "outcome": metric,
                                **{key: round(estimate(coeff, row["target"], row.get(key, 0)), 8)
                                   for key, coeff in coefficients.items()}})
    return predictions


def checked_panel(source):
    panel = {(r["state"], int(r["year"])): r for r in source}
    verify(len(panel) == len(source) == 51 * 5, "Incorrect state-year count")
    for st in DIV:
        for year in range(2022, 2027):
            for metric in METRICS + ["jan_sep_hours", "jan_sep_earnings"]:
                expected = year >= 2024 if metric.startswith("jan_sep") else year in YEARS
                raw = panel[st, year][metric]
                verify((raw != "" and 0 < float(raw) < 150) if expected else raw == "",
                       f"Bad {metric} observation for {st} {year}")
    return panel


def grade(path):
    """Grades only the locked file, with no fit or model lookup."""
    verify(date.today().year >= 2028, "Complete 2027 annual data cannot yet be available")
    with path.open() as f:
        data = list(csv.DictReader(f))
    panel = {(r["state"], int(r["year"])): r for r in data}
    verify(set(panel) == {(st, y) for st in DIV for y in (2026, 2027)}
           and len(panel) == len(data), "Expected one 2026 and 2027 annual row per state")
    locked = read(FORWARD)
    verify(len(locked) == 204 and {(r["state"], r["outcome"]) for r in locked}
           == {(st, name) for st in DIV for name in METRICS}, "Incomplete locked comparison")
    for metric in METRICS:
        verify(all(0 < float(row[metric]) < 150 for row in panel.values()), metric)
        errors = {k: [] for k in ("trend", "share", "index")}
        for row in locked:
            if row["outcome"] != metric:
                continue
            observed = change(panel, row["state"], metric, 2027)
            for key, values in errors.items():
                values.append(abs(float(row[key]) - observed))
        print(metric, "MAE", {k: round(mean(v), 6) for k, v in errors.items()})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    actions = parser.add_mutually_exclusive_group()
    actions.add_argument("--source-dir", type=Path, help="Retrieve BLS snapshot to new directory")
    actions.add_argument("--candidate-dir", type=Path, help="Evaluate current state model in new directory")
    actions.add_argument("--grade", type=Path, help="Grade the locked comparison after annual 2027 release")
    args = parser.parse_args()
    if args.grade:
        return grade(args.grade)
    if args.source_dir:
        verify(not args.source_dir.exists(), "Select a new directory")
        return download(model_snapshot(), args.source_dir)
    model = model_snapshot() if args.candidate_dir else read(MODEL)
    verify({s["state"] for s in model} == DIV.keys() and len(model) == 51, "Invalid state set")
    for s in model:
        verify(0 <= int(s["flagged"]) <= int(s["matched"]) <= int(s["jobs"]), s["state"])
        verify(math.isclose(100 * int(s["flagged"]) / int(s["matched"]),
                            float(s["automation_share_pct"]), abs_tol=1e-8), s["state"])
        verify(0 <= float(s["score_100"]) <= 100 and s["division"] == DIV[s["state"]], s["state"])
    panel = checked_panel(read(BLS))
    summary = evaluate(model, panel)
    outputs = {MODEL: encode(model), RESULTS: encode(summary), FORWARD: encode(forward(model, panel))}
    if args.candidate_dir:
        args.candidate_dir.mkdir(parents=True, exist_ok=False)
        for name, body in outputs.items():
            (args.candidate_dir / name).write_text(body)
    else:
        for name, body in outputs.items():
            verify((OUT / name).read_text() == body, f"{name} differs from locked check")
    for r in summary:
        if r["holdout"] == "state":
            print(r["end_year"], r["outcome"], "error reduction (%)",
                  r["share_error_reduction_pct"], r["index_error_reduction_pct"])


if __name__ == "__main__":
    main()
