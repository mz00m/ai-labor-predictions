"""Bounded publisher checks. Generic page changes are signals, never verified releases."""

import json
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, date, datetime, timedelta
from io import BytesIO
from runpy import run_path
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from zipfile import ZipFile

from scripts.autoresearch import check_rps as rps

from .db import DATA, ROOT, encode, fingerprint, now, read, transaction
from .documents import visible

DAYS = {
    "biweekly": 14,
    "monthly": 31,
    "quarterly": 92,
    "semiannual": 183,
    "annual": 366,
    "biennial": 800,
    "continuous": 7,
}
RPS = "bick-blandin-deming-rps"
CENSUS = "census-btos-ai"
WORKBOOK = "https://www.census.gov/hfp/btos/downloads/National.xlsx"
MAX_BYTES = 16_000_000


def series():
    return {row["id"]: row for row in read(DATA / "recurring-sources.json")["series"]}


def schedule(as_of: str = "", due_only: bool = True) -> list[dict]:
    """Find release checks by explicit day, falling back to cadence after a recorded sweep or release."""
    today = date.fromisoformat(as_of) if as_of else datetime.now(UTC).date()
    tasks = []
    for key, item in series().items():
        expected = item["nextExpected"]
        stamp = re.search(r"\b20\d\d-\d\d-\d\d\b", expected)
        day = re.search(
            r"\b(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, 20\d\d\b",
            expected,
        )
        last = date.fromisoformat(max(item["lastIngested"]["date"], item.get("lastSweep", "")))
        due = last + timedelta(days=DAYS[item["cadence"]])
        basis = "cadence"
        if stamp or day:
            explicit = (
                date.fromisoformat(stamp[0]) if stamp else datetime.strptime(day[0], "%B %d, %Y").date()
            )
            if explicit > last:
                due, basis = explicit, "calendar"
        if not due_only or today >= due:
            tasks.append(
                {
                    "series": key,
                    "due": due.isoformat(),
                    "basis": basis,
                    "publisher": item["publisher"],
                    "url": item["url"],
                    "charts": item["targetGraphs"],
                    "expected": expected,
                }
            )
    return sorted(tasks, key=lambda r: (r["due"], r["series"]))


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def fetch(url):
    # Only invoked with checkout registry entries or fixed primary-source endpoints.
    if urlsplit(url).scheme != "https":
        raise ValueError("Require HTTPS")
    request = Request(url, headers={"User-Agent": "JobsData research monitor (https://jobsdata.ai)"})
    with build_opener(NoRedirects()).open(request, timeout=20) as response:
        data = response.read(MAX_BYTES + 1)
        if not data or len(data) > MAX_BYTES:
            raise ValueError("Empty or oversized response")
        return data


def check_census(data):
    with ZipFile(BytesIO(data)) as book:
        if sum(i.file_size for i in book.infolist()) > 150_000_000:
            raise ValueError("Oversized workbook")
    extract = run_path(str(ROOT / "scripts/check-btos.py"))["extract"]
    rows = extract(BytesIO(data))
    chart = read(DATA / "predictions/adoption/ai-adoption-rate.json")
    local = {p["surveyCycle"]: p for p in chart["history"] if "surveyCycle" in p}
    if not rows or set(local) - {r["surveyCycle"] for r in rows}:
        raise ValueError("Publisher snapshot is incomplete or predates the checked-in series")
    differences = []
    for row in rows:
        old = local.get(row["surveyCycle"])
        if (
            not 0 <= row["value"] <= 100
            or row["standardErrorPP"] < 0
            or not row["referenceStart"] <= row["date"] <= row["publishedOn"]
        ):
            raise ValueError("Unexpected BTOS value or period")
        if not old or any(old.get(k) != v for k, v in row.items()):
            differences.append({"action": "revision" if old else "new", "record": row, "prior": old})
    return (
        "review" if differences else "matched",
        fingerprint(rows),
        {"url": WORKBOOK, "latest": rows[-1], "differences": differences},
    )


def inspect(key, item):
    if key == CENSUS:
        return check_census(fetch(WORKBOOK))
    if key == RPS:
        fred = {
            k: rps.parse_fred(fetch(rps.FRED + v).decode("utf-8-sig"), v) for k, v in rps.SERIES.items()
        }
        tracker = rps.parse_tracker(fetch(rps.TRACKER).decode("utf-8-sig"))
        history = read(DATA / "predictions/adoption/genai-work-adoption.json")["history"]
        review, detail = rps.compare(
            fred,
            tracker,
            history,
            read(DATA / "rps-tracker.json")["series"],
            datetime.now(UTC).date(),
        )
        return (
            "review" if review else "matched",
            fingerprint([str(tracker), str(fred)]),
            {"report": detail},
        )
    data = fetch(item["url"])
    text = " ".join(visible(data.decode("utf-8-sig")).split())
    if len(text) < 80 or any(
        s in text[:500].lower() for s in ("access denied", "just a moment", "captcha")
    ):
        raise ValueError("Page is blocked or too short to compare")
    return "page", fingerprint(text), {"url": item["url"], "characters": len(text)}


def scan(ids: list[str] | None = None, workers: int = 4) -> list[dict]:
    """Check selected registry IDs or all due publishers. Stores events, never publishes."""
    registry = series()
    selected = list(dict.fromkeys(ids if ids is not None else [r["series"] for r in schedule()]))
    if set(selected) - registry.keys() or not 1 <= workers <= 8:
        raise ValueError("Unknown series ID or workers outside 1–8")

    def probe(key):
        try:
            return inspect(key, registry[key])
        except Exception as exc:  # noqa: BLE001 - isolate publisher failures and report each one
            return "unverified", None, {"error": str(exc)[:300]}

    with ThreadPoolExecutor(max_workers=workers) as pool:
        results = list(pool.map(probe, selected))
    events = []
    with transaction(write=True) as db:
        for key, (event, digest, detail) in zip(selected, results):
            previous = db.run(
                """SELECT digest FROM checks WHERE series=? AND digest IS NOT NULL
                                 ORDER BY checked DESC LIMIT 1""",
                (key,),
            ).fetchone()
            if event == "page":
                event = (
                    "baseline"
                    if not previous
                    else ("unchanged" if previous[0] == digest else "page_changed")
                )
            stamp = now()
            db.run("INSERT INTO checks VALUES (?,?,?,?,?)", (key, stamp, digest, event, encode(detail)))
            events.append(
                {
                    "series": key,
                    "checked": stamp,
                    "event": event,
                    "detail": detail,
                    "charts": registry[key]["targetGraphs"],
                }
            )
    return events


def events(series_id: str = "", limit: int = 25) -> list[dict]:
    """Review publisher check history including revisions, ambiguous changes and failures."""
    if not 1 <= limit <= 100:
        raise ValueError("Invalid limit")
    with transaction() as db:
        rows = db.run(
            """SELECT series,checked,digest,event,detail FROM checks
                         WHERE (?='' OR series=?) ORDER BY checked DESC LIMIT ?""",
            (series_id, series_id, limit),
        )
        return [
            {"series": k, "checked": t, "digest": h, "event": e, "detail": json.loads(d)}
            for k, t, h, e, d in rows
        ]
