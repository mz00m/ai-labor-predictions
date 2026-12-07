#!/usr/bin/env python3
"""Build public US views from a pinned OpenAI Signals v3 CSV release archive."""
import argparse
import csv
import hashlib
import io
import json
from collections import defaultdict
from datetime import date
from decimal import Decimal
from pathlib import Path
from zipfile import ZipFile

from build_realized_exposure import GWA_NAME_BY_ID

ROOT = Path(__file__).resolve().parents[1]


def sequence(first, final, stride):
    d = date.fromisoformat(first)
    end = date.fromisoformat(final)
    out = []
    while d <= end:
        out.append(d.isoformat())
        m = d.month + stride - 1
        d = date(d.year + m // 12, m % 12 + 1, 1)
    return out


def test(ok, message):
    if not ok:
        raise ValueError(message)


def add(bucket, key, value):
    test(key not in bucket, f"Duplicate row: {key}")
    bucket[key] = value


def share(row):
    s = Decimal(row["share_of_messages"])
    test(s.is_finite() and 0 <= s <= 1, f"Invalid share: {row}")
    return s


def close(shares, tolerance):
    return abs(sum(shares) - 1) <= Decimal(tolerance)


def datasets(archive, release_date):
    with ZipFile(archive) as z:
        def rows(name):
            with z.open(f"public_release_csv/{name}.csv") as f:
                yield from csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig"))

        monthly = defaultdict(dict)
        for r in rows("share_of_messages_by_work_related_country_month"):
            if r["country"] == "US":
                add(monthly[r["month"]], r["work_related"], share(r))
        latest_month = max(monthly)
        test(sorted(monthly) == sequence("2024-07-01", latest_month, 1), "Missing US month")
        for m, shares in monthly.items():
            test(set(shares) == {"0", "1"} and close(shares.values(), ".001"), f"Invalid monthly mix: {m}")

        activities = defaultdict(dict)
        for r in rows("share_of_work_related_messages_by_onet_iwa_country_quarter"):
            if r["country"] == "US":
                add(activities[r["quarter"]], r["iwa_cleaned"], share(r))
        latest_quarter = max(activities)
        test(sorted(activities) == sequence("2025-01-01", latest_quarter, 3), "Missing activity quarter")
        first_codes = set(activities[min(activities)])
        grouped = []
        for q, values in sorted(activities.items()):
            test(len(values) == 165 and set(values) == first_codes and "Other IWA" in values
                 and close(values.values(), ".00083"), f"Invalid activity distribution: {q}")
            totals = defaultdict(Decimal)
            for code, value in values.items():
                label = "Other IWA" if code == "Other IWA" else GWA_NAME_BY_ID[code.rsplit(".I", 1)[0]]
                totals[label] += value
            grouped.append({"quarter": q, "activities": {k: float(v) for k, v in sorted(totals.items())}})

        ranks, topics = defaultdict(dict), defaultdict(lambda: defaultdict(dict))
        for r in rows("usa_share_of_messages_by_state_quarter_rank"):
            add(ranks[r["quarter"]], r["state_code"], (r["state_name"], int(r["rank"])))
        for r in rows("usa_share_of_messages_by_topic_state_quarter"):
            add(topics[r["quarter"]][r["state_code"]], r["topic"], share(r))
        q = max(ranks.keys() & topics.keys())
        rank, topic = ranks[q], topics[q]
        test(set(rank) == set(topic) and len(rank) == 51 and "DC" in rank, "State coverage mismatch")
        test(sorted(r for _, r in rank.values()) == list(range(1, 52)), "Invalid rank ordering")
        test(all(len(v) == 7 and close(v.values(), ".004") for v in topic.values()), "Invalid topic mix")
        test(q == latest_quarter, "Newest activity and paired state quarter differ")
        states = []
        for code, (name, position) in sorted(rank.items(), key=lambda x: x[1][1]):
            best = sorted(topic[code].items(), key=lambda x: (-x[1], x[0]))[:3]
            states.append({"stateCode": code, "stateName": name, "rank": position,
                           "useIntensity": (51 - position) / 50,
                           "topTopics": [{"topic": t, "share": float(s)} for t, s in best]})

    meta = {"source": "OpenAI Signals (CC BY 4.0)", "version": "3.0",
            "releaseDate": release_date, "archiveSha256": hashlib.sha256(archive.read_bytes()).hexdigest()}
    return {
        ROOT / "src/data/openai-signals/us-individual-work.json": {
            **meta, "monthly": [{"month": m, "workShare": float(v["1"])} for m, v in sorted(monthly.items())],
            "quarterly": grouped,
        },
        ROOT / "src/data/risk/state-chatgpt-use.json": {
            **meta, "quarter": q, "stateCount": len(states), "states": states,
        },
    }


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("archive", type=Path)
    p.add_argument("--release-date", required=True, type=date.fromisoformat)
    p.add_argument("--check", action="store_true", help="Check tracked outputs exactly; don't write")
    args = p.parse_args()
    for path, data in datasets(args.archive, args.release_date.isoformat()).items():
        raw = json.dumps(data, indent=2, ensure_ascii=False) + "\n"
        if args.check:
            test(path.read_text() == raw, f"Snapshot drift: {path.name}")
        else:
            path.write_text(raw)
        print(path.relative_to(ROOT))


if __name__ == "__main__":
    main()
