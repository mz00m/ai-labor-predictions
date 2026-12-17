"""Read the public catalog and active charts without changing the website."""

import json
import math
import re
from collections import Counter
from datetime import date

from .db import DATA, encode, fingerprint, read, transaction


def load():
    catalog = read(DATA / "confirmed-sources.json")["sources"]
    sources = {}
    for sid, item in catalog.items():
        if item.get("verified") is not True or item.get("synthetic") or item.get("_action") == "REMOVE":
            continue
        path = DATA / "source-content" / (sid + ".json")
        content = read(path) if path.is_file() else {}
        if item["id"] != sid or content.get("id", sid) != sid:
            raise ValueError(f"Source ID mismatch: {sid}")
        sources[sid] = dict(item, content=content)
    charts = {}
    for path in sorted(DATA.glob("predictions/*/*.json")):
        chart = read(path)
        if chart["slug"] in charts:
            raise ValueError("Duplicate chart slug")
        charts[chart["slug"]] = chart
    if not sources or not charts:
        raise ValueError("Empty corpus")
    return sources, charts


def sync(expected: str = "") -> dict:
    """Atomically index the checkout. Pass the previous snapshot to replace a changed index."""
    sources, charts = load()
    version = fingerprint([sources, charts])
    rows, links = {}, []

    def add(kind, chart, stamp, evidence, ids):
        key = fingerprint([kind, chart, evidence, sorted(ids)])
        if not ids or any(s not in sources for s in ids):
            raise ValueError(f"Missing or excluded citation in {chart}: {ids}")
        if key in rows:
            return
        text = " ".join(
            [encode(evidence), chart or ""]
            + [sources[s]["title"] + " " + sources[s]["publisher"] for s in ids]
        )
        rows[key] = (key, kind, chart, stamp, encode(evidence), text.casefold())
        links.extend((key, sid) for sid in sorted(set(ids)))

    for sid, source in sources.items():
        for text in source["content"].get("keyFindings", []):
            add("summary", None, None, {"text": text, "sourceIds": [sid]}, [sid])
    for slug, chart in charts.items():
        for key in ("history", "overlays"):
            for point in chart.get(key, []):
                add(key, slug, point["date"], point, point["sourceIds"])

    with transaction(write=True, init=True) as db:
        old = db.run("SELECT digest FROM snapshot WHERE id='corpus'").fetchone()
        if not old or old[0] != version:
            if old and old[0] != expected:
                raise ValueError("Changed corpus. Review and pass expected=" + old[0])
            for table in ("citations", "findings", "sources", "charts", "snapshot"):
                db.run("DELETE FROM " + table)
            db.batch("INSERT INTO sources VALUES (?,?)", [(k, encode(v)) for k, v in sources.items()])
            db.batch("INSERT INTO charts VALUES (?,?)", [(k, encode(v)) for k, v in charts.items()])
            db.batch("INSERT INTO findings VALUES (?,?,?,?,?,?)", list(rows.values()))
            db.batch("INSERT INTO citations VALUES (?,?)", links)
            db.run("INSERT INTO snapshot VALUES ('corpus',?)", (version,))
    return status()


def status() -> dict:
    """Current snapshot and coverage. Summary text is editorial, not a verbatim quote."""
    with transaction() as db:
        return {
            "snapshot": db.one("SELECT digest FROM snapshot WHERE id='corpus'"),
            "sources": db.one("SELECT count(*) FROM sources"),
            "charts": db.one("SELECT count(*) FROM charts"),
            "findings": dict(db.run("SELECT kind,count(*) FROM findings GROUP BY kind")),
            "proposals": dict(db.run("SELECT status,count(*) FROM proposals GROUP BY status")),
            "series": len(read(DATA / "recurring-sources.json")["series"]),
        }


def search(
    query: str = "", source: str = "", chart: str = "", kind: str = "", limit: int = 10, offset: int = 0
) -> dict:
    """Find evidence by literal words, citation, slug and kind (summary, history or overlays)."""
    if not 1 <= limit <= 100 or offset < 0 or len(query) > 300:
        raise ValueError("Invalid pagination or query")
    terms, values = [], []
    for field, value in [("f.chart", chart), ("f.kind", kind), ("c.source", source)]:
        if value:
            terms.append(field + "=?")
            values.append(value)
    if len(query.split()) > 16:
        raise ValueError("Search accepts at most 16 terms")
    for word in query.casefold().split():
        terms.append(r"f.searchable LIKE ? ESCAPE '!'")
        values.append("%" + re.sub(r"([!%_])", r"!\1", word) + "%")
    sql = """SELECT DISTINCT f.id,f.kind,f.chart,f.observed,f.body
             FROM findings f JOIN citations c ON f.id=c.finding"""
    if terms:
        sql += " WHERE " + " AND ".join(terms)
    sql += " ORDER BY f.observed DESC NULLS LAST, f.id LIMIT ? OFFSET ?"
    with transaction() as db:
        rows = db.run(sql, (*values, limit + 1, offset)).fetchall()
        hits = [
            {"id": i, "kind": k, "chart": g, "evidence": json.loads(body)}
            for i, k, g, _, body in rows[:limit]
        ]
        ids = sorted({sid for r in hits for sid in r["evidence"]["sourceIds"]})
        references = {}
        if ids:
            marks = ",".join("?" for _ in ids)
            for sid, body in db.run(f"SELECT id,body FROM sources WHERE id IN ({marks})", ids):
                obj = json.loads(body)
                references[sid] = {
                    k: obj.get(k)
                    for k in ("title", "url", "publisher", "datePublished", "evidenceTier")
                }
        return {
            "results": hits,
            "sources": references,
            "next": offset + limit if len(rows) > limit else None,
        }


def trace(source: str) -> dict:
    """Show methodology, qualifications, original link and actual chart dependencies."""
    with transaction() as db:
        record = json.loads(db.one("SELECT body FROM sources WHERE id=?", (source,)))
        rows = db.run(
            """SELECT chart,kind,count(*) FROM findings JOIN citations ON finding=id
                         WHERE source=? AND chart IS NOT NULL GROUP BY chart,kind ORDER BY chart,kind""",
            (source,),
        )
        return {"source": record, "uses": [{"chart": c, "kind": k, "count": n} for c, k, n in rows]}


def aggregate(chart, points):
    """Mirror src/lib/prediction-stats.ts, including JavaScript rounding and stable date order."""
    if not points:
        return None
    points = sorted(points, key=lambda p: p["date"])
    if chart["aggregationMethod"] == "latest":
        value = points[-1]["value"]
    else:
        stamps = [date.fromisoformat(p["date"]).toordinal() for p in points]
        span = stamps[-1] - stamps[0] or 1
        numerator = denominator = 0
        for p, stamp in zip(points, stamps):
            weight = {1: 4, 2: 2, 3: 1, 4: 0.5}[p["evidenceTier"]]
            weight *= 1 + (stamp - stamps[0]) / span * 0.5
            weight *= min(2, 1 + (math.log10(max(p.get("sampleSize", 0), 100)) - 2) / 3)
            weight *= 0.5 if p.get("isProxy") else 1
            numerator += p["value"] * weight
            denominator += weight
        value = numerator / denominator
    return math.floor(value * 10 + 0.5) / 10


def simulate(
    chart: str = "",
    exclude_sources: list[str] | None = None,
    exclude_proxies: bool = False,
    observed_only: bool = False,
) -> list[dict]:
    """Recompute chart statistics with exclusions. Never alters the site or its editorial headlines."""
    excluded = set(exclude_sources or [])
    with transaction() as db:
        for source in excluded:
            db.one("SELECT id FROM sources WHERE id=?", (source,))
        results = []
        for slug, body in db.run("SELECT slug,body FROM charts ORDER BY slug"):
            if chart and slug != chart:
                continue
            c = json.loads(body)
            points = [
                p
                for p in c["history"]
                if not excluded.intersection(p["sourceIds"])
                and not (exclude_proxies and p.get("isProxy"))
                and (not observed_only or p.get("dataType") == "observed")
            ]
            results.append(
                {
                    "chart": slug,
                    "unit": c["unit"],
                    "method": c["aggregationMethod"],
                    "before": aggregate(c, c["history"]),
                    "after": aggregate(c, points),
                    "removed": len(c["history"]) - len(points),
                    "remaining": len(points),
                    "caution": c.get("disclaimer"),
                }
            )
        if not results:
            raise ValueError("Unknown chart")
        return results


def audit() -> dict:
    """Check linkage, ranges, ordering and aggregate integrity. Does not attest to primary sources."""
    issues = []
    with transaction() as db:
        for slug, body in db.run("SELECT slug,body FROM charts ORDER BY slug"):
            c = json.loads(body)
            known = {s["id"] for s in c["sources"]}
            value = aggregate(c, c["history"])
            if value != c.get("currentValue"):
                issues.append(
                    {
                        "chart": slug,
                        "issue": "aggregate",
                        "computed": value,
                        "stored": c.get("currentValue"),
                    }
                )
            for kind in ("overlays", "history"):
                rows = c.get(kind, [])
                if rows != sorted(rows, key=lambda r: r["date"]):
                    issues.append({"chart": slug, "issue": "order", "kind": kind})
                for p in rows:
                    if set(p["sourceIds"]) - known:
                        issues.append({"chart": slug, "issue": "citation", "record": p})
                    if kind == "history" and not (
                        p.get("confidenceLow", p["value"])
                        <= p["value"]
                        <= p.get("confidenceHigh", p["value"])
                    ):
                        issues.append({"chart": slug, "issue": "range", "record": p})
        missing = [s for s, b in db.run("SELECT id,body FROM sources") if not json.loads(b)["content"]]
    return {
        "counts": dict(Counter(i["issue"] for i in issues)),
        "issues": issues,
        "missingContent": missing,
    }
