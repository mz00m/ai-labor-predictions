"""Proposals are immutable. Decisions are local operator actions, never MCP tools."""

import json
import math
import re
from datetime import date
from urllib.parse import urlsplit

from .corpus import aggregate
from .db import encode, fingerprint, now, transaction


def required(text, limit=4000):
    if not isinstance(text, str) or not text.strip() or len(text) > limit or "\0" in text:
        raise ValueError(f"Expected 1–{limit} characters")
    return text.strip()


def day(text):
    if date.fromisoformat(text).isoformat() != text:
        raise ValueError("Expected YYYY-MM-DD")
    return text


def number(value):
    if type(value) not in (int, float) or not math.isfinite(value):
        raise ValueError("Expected a finite number")
    return value


def validate(row, chart):
    kind, point = row["kind"], row["point"]
    day(point["date"])
    if kind == "overlays":
        if set(point) != {"label", "direction", "date"} or point["direction"] not in (
            "up",
            "down",
            "neutral",
        ):
            raise ValueError("An overlay needs only date, label and direction")
        required(point["label"], 120)
    elif kind == "history":
        if set(point) - {
            "date",
            "value",
            "metricType",
            "dataType",
            "sampleSize",
            "confidenceLow",
            "confidenceHigh",
            "standardErrorPP",
            "surveyCycle",
            "referenceStart",
            "publishedOn",
        }:
            raise ValueError("Unsupported point fields. Derived proxies require manual review.")
        if row["unit"] != chart["unit"]:
            raise ValueError("Unit mismatch. Reconsider as an overlay.")
        if point["metricType"] not in ("employment", "postings", "survey", "projection", "corporate"):
            raise ValueError("Unknown metric type")
        if point["dataType"] not in ("observed", "projected"):
            raise ValueError("Unknown data type")
        value = number(point["value"])
        if ("confidenceLow" in point or "confidenceHigh" in point) and not number(
            point["confidenceLow"]
        ) <= value <= number(point["confidenceHigh"]):
            raise ValueError("Invalid interval")
        if "sampleSize" in point and (type(point["sampleSize"]) is not int or point["sampleSize"] <= 0):
            raise ValueError("Expected positive integer sample size")
        if "standardErrorPP" in point and number(point["standardErrorPP"]) < 0:
            raise ValueError("Negative standard error")
        if "referenceStart" in point and day(point["referenceStart"]) > point["date"]:
            raise ValueError("Invalid reference period")
        if "publishedOn" in point:
            day(point["publishedOn"])
        if "surveyCycle" in point:
            required(point["surveyCycle"], 30)
        if chart["slug"] == "ai-adoption-rate":
            if not {"referenceStart", "surveyCycle", "publishedOn", "standardErrorPP"} <= point.keys():
                raise ValueError("BTOS requires reference dates, cycle, release and SE")
            if not 0 <= value <= 100 or point["publishedOn"] < point["date"]:
                raise ValueError("Invalid BTOS estimate or date")
    else:
        raise ValueError("Choose history or overlays")
    for old in chart.get(kind, []):
        if old["date"] == point["date"] and (
            row["source"] in old["sourceIds"]
            or (kind == "history" and chart["aggregationMethod"] == "latest")
        ):
            raise ValueError("Existing measurement. Revisions require separate editorial review.")


def check_source(metadata):
    if set(metadata) != {
        "title",
        "url",
        "publisher",
        "datePublished",
        "evidenceTier",
        "methodology",
        "qualifiers",
    }:
        raise ValueError(
            "New sources need title, url, publisher, datePublished, evidenceTier, methodology and qualifiers"
        )
    for key in metadata.keys() - {"evidenceTier"}:
        required(metadata[key])
    url = urlsplit(metadata["url"])
    if url.scheme != "https" or not url.hostname or url.username or url.password:
        raise ValueError("Expected a public HTTPS citation")
    day(metadata["datePublished"])
    tier = metadata["evidenceTier"]
    if type(tier) is not int or tier not in range(1, 5):
        raise ValueError("Expected tier 1–4")


def base_for(chart, source):
    return fingerprint([chart, source])


def inspect_row(db, payload):
    slug, sid = payload["chart"], payload["source"]
    chart = json.loads(db.one("SELECT body FROM charts WHERE slug=?", (slug,)))
    found = db.run("SELECT body FROM sources WHERE id=?", (sid,)).fetchone()
    source = json.loads(found[0]) if found else None
    return chart, source, base_for(chart, source)


def propose(
    chart: str,
    source: str,
    kind: str,
    point: dict,
    unit: str,
    population: str,
    quote: str,
    locator: str,
    author: str,
    new_source: dict | None = None,
) -> dict:
    """Stage a cited history point or overlay. Include exact quote or table transcription and locator.
    Point needs date plus value/metricType/dataType or label/direction. Source is a catalog ID.
    """
    if not re.fullmatch("[a-z0-9][a-z0-9_-]{0,127}", source):
        raise ValueError("Unsafe source ID")
    payload = {
        "chart": required(chart, 128),
        "source": source,
        "kind": kind,
        "point": point,
        "unit": required(unit, 250),
        "population": required(population),
        "quote": required(quote),
        "locator": required(locator),
        "new_source": new_source,
    }
    author = required(author, 100)
    with transaction(write=True) as db:
        graph, citation, base = inspect_row(db, payload)
        if citation is None:
            if not new_source:
                raise ValueError("Unknown source. Supply new_source metadata.")
            check_source(new_source)
        elif new_source is not None:
            raise ValueError("Cannot overwrite a catalog entry")
        validate(payload, graph)
        key = fingerprint([payload, base])
        # Competing updates to latest-only time series conflict even across publishers.
        shared = kind == "history" and graph["aggregationMethod"] == "latest"
        slot = fingerprint([chart, kind, point["date"], None if shared else source])
        old = db.run("SELECT status FROM proposals WHERE id=?", (key,)).fetchone()
        if not old:
            conflict = db.run(
                "SELECT id FROM proposals WHERE slot=? AND status IN ('pending','approved')", (slot,)
            ).fetchone()
            if conflict:
                raise ValueError("Conflicting proposal " + conflict[0])
            db.run(
                """INSERT INTO proposals(id,slot,base,payload,author,submitted,status)
                      VALUES(?,?,?,?,?,?,'pending')""",
                (key, slot, base, encode(payload), author, now()),
            )
        return {"id": key, "status": old[0] if old else "pending", "duplicate": bool(old)}


def queue(status: str = "pending", limit: int = 25, offset: int = 0) -> list[dict]:
    """Review pending, approved, rejected or withdrawn findings and the reason for each decision."""
    if (
        status not in ("pending", "approved", "rejected", "withdrawn")
        or not 1 <= limit <= 100
        or offset < 0
    ):
        raise ValueError("Invalid queue selection")
    with transaction() as db:
        rows = db.run(
            """SELECT id,payload,author,submitted,reviewer,reason,decided FROM proposals
                         WHERE status=? ORDER BY submitted,id LIMIT ? OFFSET ?""",
            (status, limit, offset),
        )
        return [
            {
                "id": i,
                "proposal": json.loads(p),
                "author": a,
                "submitted": t,
                "reviewer": r,
                "reason": s,
                "decided": d,
            }
            for i, p, a, t, r, s, d in rows
        ]


def preview(proposal: str) -> dict:
    """Compare before/after, stale state and references without writing any site data."""
    with transaction() as db:
        row = db.run("SELECT payload,base,status FROM proposals WHERE id=?", (proposal,)).fetchone()
        if not row:
            raise ValueError("Unknown proposal")
        payload = json.loads(row[0])
        graph, source, base = inspect_row(db, payload)
        citation = source or payload["new_source"]
        history = graph["history"]
        point = dict(payload["point"], evidenceTier=citation["evidenceTier"])
        updated = history + [point] if payload["kind"] == "history" else history
        return {
            "proposal": payload,
            "status": row[2],
            "stale": row[1] != base,
            "url": citation["url"],
            "stored": graph.get("currentValue"),
            "before": aggregate(graph, history),
            "after": aggregate(graph, updated),
            "caution": graph.get("disclaimer"),
        }


def decide(proposal: str, decision: str, reviewer: str, reason: str) -> dict:
    """Operator only. Record an approved, rejected or withdrawn decision after inspecting the original."""
    reviewer = required(reviewer, 100)
    reason = required(reason)
    if decision not in ("approved", "rejected", "withdrawn"):
        raise ValueError("Unknown decision")
    with transaction(write=True) as db:
        row = db.run(
            "SELECT payload,base,status,author FROM proposals WHERE id=?", (proposal,)
        ).fetchone()
        if not row or row[2] != ("approved" if decision == "withdrawn" else "pending"):
            raise ValueError("Unknown proposal or invalid transition")
        if decision == "approved":
            if row[3].casefold() == reviewer.casefold():
                raise ValueError("A separate reviewer is required")
            if row[1] != inspect_row(db, json.loads(row[0]))[2]:
                raise ValueError("Stale proposal. Reject and resubmit against the latest snapshot.")
        db.run(
            "UPDATE proposals SET status=?,reviewer=?,reason=?,decided=? WHERE id=?",
            (decision, reviewer, reason, now(), proposal),
        )
        _note(db, proposal, decision + ": " + reason, reviewer)
    return {"id": proposal, "status": decision}


def _note(db, topic, note, author):
    key = fingerprint([topic, note, author])
    db.run(
        "INSERT INTO memory VALUES (?,?,?,?,?) ON CONFLICT(id) DO NOTHING",
        (key, topic, note, author, now()),
    )
    return key


def remember(topic: str, note: str, author: str) -> dict:
    """Append a reusable research note, keyed by topic, publisher or source ID."""
    with transaction(write=True) as db:
        return {"id": _note(db, required(topic, 150), required(note), required(author, 100))}


def recall(topic: str, limit: int = 25) -> list[dict]:
    """Return recorded notes and decisions for an exact topic or proposal ID."""
    if not 1 <= limit <= 100:
        raise ValueError("Invalid limit")
    with transaction() as db:
        rows = db.run(
            "SELECT note,author,created FROM memory WHERE topic=? ORDER BY created DESC LIMIT ?",
            (topic, limit),
        )
        return [{"note": t, "author": a, "created": d} for t, a, d in rows]
