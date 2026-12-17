"""Short write transactions. No publisher or model I/O inside a transaction."""

import json
import os
import sqlite3
from contextlib import contextmanager
from datetime import UTC, datetime
from hashlib import sha256
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "src/data"
SCHEMA = """
CREATE TABLE IF NOT EXISTS snapshot (id TEXT PRIMARY KEY, digest TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sources (id TEXT PRIMARY KEY, body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS charts (slug TEXT PRIMARY KEY, body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS findings (
    id TEXT PRIMARY KEY, kind TEXT NOT NULL, chart TEXT REFERENCES charts,
    observed TEXT, body TEXT NOT NULL, searchable TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS citations (
    finding TEXT REFERENCES findings, source TEXT REFERENCES sources,
    PRIMARY KEY (finding, source)
);
CREATE INDEX IF NOT EXISTS by_source ON citations(source);
CREATE INDEX IF NOT EXISTS by_chart ON findings(chart, kind);
CREATE TABLE IF NOT EXISTS proposals (
    id TEXT PRIMARY KEY, slot TEXT NOT NULL, base TEXT NOT NULL,
    payload TEXT NOT NULL, author TEXT NOT NULL, submitted TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected','withdrawn')),
    reviewer TEXT, reason TEXT, decided TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS open_slot ON proposals(slot) WHERE status IN ('pending','approved');
CREATE TABLE IF NOT EXISTS memory (
    id TEXT PRIMARY KEY, topic TEXT NOT NULL, note TEXT NOT NULL, author TEXT NOT NULL, created TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS checks (
    series TEXT NOT NULL, checked TEXT NOT NULL, digest TEXT, event TEXT NOT NULL, detail TEXT NOT NULL,
    PRIMARY KEY (series, checked)
);
"""


def encode(obj):
    return json.dumps(obj, ensure_ascii=False, sort_keys=True, allow_nan=False, separators=(",", ":"))


def fingerprint(obj):
    return sha256(encode(obj).encode()).hexdigest()


def now():
    return datetime.now(UTC).isoformat(timespec="microseconds")


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


class Store:
    def __init__(self, conn, pg):
        self.conn = conn
        self.pg = pg

    def sql(self, query):
        return query.replace("?", "%s") if self.pg else query

    def run(self, query, params=()):
        return self.conn.execute(self.sql(query), params)

    def batch(self, query, rows):
        cursor = self.conn.cursor()
        try:
            cursor.executemany(self.sql(query), rows)
        finally:
            cursor.close()

    def one(self, query, params=()):
        row = self.run(query, params).fetchone()
        if row is None:
            raise ValueError("No matching record. Check the ID or run sync first.")
        return row[0]


@contextmanager
def transaction(*, write=False, init=False):
    # Never inherit the web app's connection string.
    dsn = os.environ.get("JOBSDATA_RESEARCH_POSTGRES")
    if dsn:
        import psycopg

        conn = psycopg.connect(dsn, connect_timeout=10)
    else:
        path = Path(os.getenv("JOBSDATA_RESEARCH_DB", ROOT / ".research/engine.db"))
        if not init and not path.is_file():
            raise ValueError("No local research database. Run python3 -m research sync first.")
        path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        conn = sqlite3.connect(path, timeout=30)
    try:
        db = Store(conn, bool(dsn))
        if dsn:
            if write:
                db.run("SELECT pg_advisory_xact_lock(324196, 1)")
            else:
                db.run("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY")
            if init:
                db.run("CREATE SCHEMA IF NOT EXISTS jobsdata_research")
            db.run("SET LOCAL search_path = jobsdata_research")
        else:
            if not write:
                db.run("PRAGMA query_only=ON")
            if init:
                db.run("PRAGMA journal_mode=WAL")
            db.run("PRAGMA foreign_keys=ON")
            db.run("BEGIN IMMEDIATE" if write else "BEGIN")
        if init:
            for stmt in SCHEMA.split(";"):
                if stmt.strip():
                    db.run(stmt)
        yield db
        conn.commit()
    finally:
        conn.close()
