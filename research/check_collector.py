"""Exercise the collector with a temporary restricted PostgreSQL role. Rolls back all changes."""

import os
from datetime import UTC, datetime, timedelta

from .db import ROOT, encode


def main():
    import psycopg

    with (
        psycopg.connect(os.environ["JOBSDATA_RESEARCH_TEST_POSTGRES"]) as conn,
        conn.transaction(force_rollback=True),
    ):
        conn.execute((ROOT / "research/collector.sql").read_text())
        conn.execute("CREATE ROLE check_collector_test NOLOGIN")
        conn.execute("GRANT USAGE ON SCHEMA jobsdata_research TO check_collector_test")
        conn.execute("GRANT SELECT, INSERT ON jobsdata_research.checks TO check_collector_test")
        conn.execute("GRANT SELECT ON jobsdata_research.latest_checks TO check_collector_test")
        conn.execute("SET LOCAL ROLE check_collector_test")
        key = "fixture-series"
        stamp = datetime.now(UTC) - timedelta(minutes=1)

        def accept(i, digest):
            item = {
                "series": key,
                "event": "page" if digest else "unverified",
                "digest": digest,
                "checked": (stamp + timedelta(seconds=i)).isoformat(timespec="microseconds"),
                "detail": {},
            }
            return conn.execute(
                "SELECT * FROM jobsdata_research.record_checks(%s::jsonb)", (encode([item]),)
            ).fetchone()

        assert accept(0, "a" * 64) == (key, "baseline", None)
        assert accept(0, "a" * 64)[1] == "duplicate"
        assert accept(1, None)[1] == "unverified"
        assert accept(2, "a" * 64) == (key, "unchanged", "unverified")
        assert accept(3, "b" * 64)[1] == "page_changed"
        assert accept(1, "c" * 64)[1] == "out_of_order"
        assert conn.execute(
            "SELECT event FROM jobsdata_research.latest_checks WHERE series=%s", (key,)
        ).fetchone() == ("page_changed",)
        try:
            with conn.transaction():
                accept(4, "bad")
        except psycopg.errors.RaiseException:
            pass
        else:
            raise AssertionError("Invalid digest accepted")
        assert conn.execute("""SELECT NOT has_table_privilege(current_user,'jobsdata_research.proposals','UPDATE')
            AND NOT has_table_privilege(current_user,'jobsdata_research.checks','DELETE')""").fetchone()[
            0
        ]
    print("Collector checks passed and rolled back.")


if __name__ == "__main__":
    main()
