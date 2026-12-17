"""Render an approved proposal as a reviewable, minimal git patch. No live writes."""

import json
import re
from datetime import UTC, datetime
from difflib import unified_diff

from .corpus import aggregate
from .db import DATA, ROOT, read, transaction
from .review import base_for, validate


def pretty(obj, level=0):
    return json.dumps(obj, ensure_ascii=False, allow_nan=False, indent=2).replace(
        "\n", "\n" + "  " * level
    )


def splice(text, key, value, index=None):
    """Change a top-level scalar or insert an entry without reserializing neighboring rows."""
    match = re.search(r'^  "' + re.escape(key) + r'":\s*', text, re.MULTILINE)
    if not match:
        raise ValueError("Unexpected JSON layout for " + key)
    start = match.end()
    decoder = json.JSONDecoder()
    old, end = decoder.raw_decode(text, start)
    expected = json.loads(text)
    if index is None:
        result = text[:start] + pretty(value) + text[end:]
        expected[key] = value
    elif isinstance(old, dict):
        if index in old:
            raise ValueError("Source already exists")
        record = json.dumps(index) + ": " + pretty(value, 2)
        result = text[: start + 1] + "\n    " + record + ("," if old else "") + text[start + 1 :]
        expected[key][index] = value
    else:
        pos = start + 1
        for i in range(index):
            pos = re.compile(r"[,\s]*").match(text, pos).end()
            _, pos = decoder.raw_decode(text, pos)
        result = (
            text[:pos]
            + ("," if index else "")
            + "\n    "
            + pretty(value, 2)
            + ("," if not index and old else "")
            + text[pos:]
        )
        expected[key].insert(index, value)
    if json.loads(result) != expected:
        raise ValueError("Non-local edit refused")
    return result


def diff(path, before, after):
    name = path.relative_to(ROOT).as_posix()
    lines = unified_diff(
        before.splitlines(True),
        after.splitlines(True),
        fromfile="a/" + name if before else "/dev/null",
        tofile="b/" + name,
    )
    return "".join(
        line if line.endswith("\n") else line + "\n\\ No newline at end of file\n" for line in lines
    )


def export(proposal: str) -> dict:
    """Generate one approved git patch on stdout. No checkout edits, commit, push or deploy."""
    return bundle([proposal])["updates"][0]


def bundle(proposals: list[str]) -> dict:
    """Generate ordered per-source patches against a common base. Apply in order without intervening edits."""
    if not 1 <= len(proposals) <= 100 or len(set(proposals)) != len(proposals):
        raise ValueError("Select 1–100 unique proposals")
    chart_paths = {read(p)["slug"]: p for p in DATA.glob("predictions/*/*.json")}
    registry_path = DATA / "confirmed-sources.json"
    initial = {registry_path: registry_path.read_text()}
    originals = json.loads(initial[registry_path])["sources"]
    updates = []

    def current(path):
        if path not in initial:
            initial[path] = path.read_text() if path.is_file() else ""
        return initial[path]

    with transaction() as db:
        for proposal in proposals:
            row = db.run("SELECT payload,base,status FROM proposals WHERE id=?", (proposal,)).fetchone()
            if not row or row[2] != "approved":
                raise ValueError("Only approved proposals can be exported")
            payload = json.loads(row[0])
            slug, sid = payload["chart"], payload["source"]
            chart_path = chart_paths[slug]
            content_path = DATA / "source-content" / (sid + ".json")
            src = originals.get(sid)
            content = read(content_path) if content_path.exists() else {}
            if row[1] != base_for(read(chart_path), dict(src, content=content) if src else None):
                raise ValueError("Checkout differs from the reviewed evidence")
            if not src and (content_path.exists() or content_path in initial):
                raise ValueError("Source content collision. Consolidate the source before exporting.")
            changes = render(payload, chart_path, content_path, registry_path, current)
            patch = "".join(diff(path, current(path), new) for path, new in changes.items())
            initial.update(changes)
            updates.append(
                {
                    "proposal": proposal,
                    "source": sid,
                    "chart": slug,
                    "combinedValue": json.loads(changes[chart_path])["currentValue"],
                    "patch": patch,
                }
            )
    return {"updates": updates}


def render(payload, chart_path, content_path, registry_path, current):
    changes = {}
    slug, sid, kind = payload["chart"], payload["source"], payload["kind"]
    registry_text = current(registry_path)
    registry = json.loads(registry_text)
    src = registry["sources"].get(sid)
    old = current(chart_path)
    chart = json.loads(old)
    validate(payload, chart)
    today = datetime.now(UTC).date().isoformat()
    registry_new = registry_text
    if src is None:
        meta = payload["new_source"].copy()
        summary = {
            "id": sid,
            "abstract": payload["quote"],
            "keyFindings": [payload["quote"]],
            "methodology": meta.pop("methodology"),
            "qualifiers": meta.pop("qualifiers"),
            "locator": payload["locator"],
            "population": payload["population"],
            "fetchedAt": today,
        }
        src = dict(
            id=sid,
            **meta,
            excerpt=payload["quote"],
            dateAdded=today,
            usedIn=[slug],
            verified=True,
            synthetic=False,
        )
        changes[content_path] = pretty(summary) + "\n"
        registry_new = splice(registry_new, "sources", src, sid)
        for key in ("totalSources", "verifiedCount"):
            registry_new = splice(registry_new, key, registry[key] + 1)
    elif slug not in src.get("usedIn", []):
        # Only replace this one registry entry and verify the parsed result.
        pat = re.search(r'^    "' + re.escape(sid) + r'":\s*', registry_new, re.MULTILINE)
        if not pat:
            raise ValueError("Unexpected source layout")
        _, end = json.JSONDecoder().raw_decode(registry_new, pat.end())
        src.setdefault("usedIn", []).append(slug)
        registry_new = registry_new[: pat.end()] + pretty(src, 2) + registry_new[end:]
        if json.loads(registry_new) != registry:
            raise ValueError("Unexpected registry edit")
    if registry_new != registry_text:
        registry_new = splice(registry_new, "lastUpdated", max(registry["lastUpdated"], today))
        changes[registry_path] = registry_new

    point = dict(payload["point"], sourceIds=[sid], evidenceTier=src["evidenceTier"])
    rows = chart[kind]
    index = next((i for i, p in enumerate(rows) if p["date"] > point["date"]), len(rows))
    updated = splice(old, kind, point, index)
    if not any(s["id"] == sid for s in chart["sources"]):
        citation = {k: v for k, v in src.items() if k not in ("verified", "synthetic", "usedIn")}
        updated = splice(updated, "sources", citation, len(chart["sources"]))
    if kind == "history":
        if aggregate(chart, rows) != chart["currentValue"]:
            raise ValueError("Resolve pre-existing aggregate drift separately before updating history")
        updated = splice(updated, "currentValue", aggregate(chart, rows + [point]))
    changes[chart_path] = updated
    stamp = DATA / "last-updated.json"
    text = current(stamp)
    if json.loads(text)["lastUpdated"] < today:
        changes[stamp] = splice(text, "lastUpdated", today)
    return changes
