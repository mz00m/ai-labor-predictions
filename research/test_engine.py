"""Offline checks against the checked-out corpus. All writes use a temporary database."""

import json
import os
import shutil
import subprocess
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import patch

from . import corpus, monitor, review
from .analysis import compare_models, hiring, occupations
from .db import DATA, ROOT, read, transaction
from .documents import candidates, extract
from .export import bundle, export, splice


def example(key):
    return {
        "chart": "ai-business-formation",
        "source": "fixture-" + str(key),
        "kind": "history",
        "point": {"date": "2025-05-19", "metricType": "survey", "dataType": "observed", "value": 10},
        "unit": "% increase in firm formation",
        "population": "Fixture only",
        "quote": "Example series increased by 10%.",
        "locator": "Table 1",
        "author": "test",
        "new_source": {
            "title": "Test only",
            "publisher": "Fixture",
            "url": f"https://example.org/{key}",
            "datePublished": "2025-05-30",
            "evidenceTier": 2,
            "methodology": "Synthetic test",
            "qualifiers": "Do not ingest",
        },
    }


class Engine(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        folder = tempfile.TemporaryDirectory()
        cls.addClassCleanup(folder.cleanup)
        cls.folder = Path(folder.name)
        env = patch.dict(
            os.environ, JOBSDATA_RESEARCH_POSTGRES="", JOBSDATA_RESEARCH_DB=str(cls.folder / "test.db")
        )
        env.start()
        cls.addClassCleanup(env.stop)
        cls.initial = corpus.sync()

    def test_catalog_scope(self):
        sources, charts = corpus.load()
        self.assertEqual(self.initial["charts"], len(charts))
        self.assertEqual(self.initial["sources"], len(sources))
        self.assertEqual(
            self.initial["findings"]["history"], sum(len(c["history"]) for c in charts.values())
        )
        self.assertTrue(all(s["verified"] and not s.get("synthetic") for s in sources.values()))
        self.assertEqual(corpus.sync()["snapshot"], self.initial["snapshot"])
        self.assertTrue(all(i["issue"] == "aggregate" for i in corpus.audit()["issues"]))

    def test_atomic_resync(self):
        sources, charts = corpus.load()
        charts["ai-adoption-rate"]["title"] = "Simulate a changed checkout"
        with patch.object(corpus, "load", return_value=(sources, charts)):
            with self.assertRaisesRegex(ValueError, "Changed corpus"):
                corpus.sync()
            with (
                patch("research.db.Store.batch", side_effect=RuntimeError("interrupted")),
                self.assertRaises(RuntimeError),
            ):
                corpus.sync(expected=self.initial["snapshot"])
        self.assertEqual(corpus.status()["snapshot"], self.initial["snapshot"])

    def test_citations_and_literal_search(self):
        records = corpus.search(chart="ai-adoption-rate", kind="history", limit=2)
        first = records["results"][0]["evidence"]
        record = corpus.trace(first["sourceIds"][0])
        self.assertTrue(any(u["chart"] == "ai-adoption-rate" for u in record["uses"]))
        self.assertEqual(corpus.search("%_" * 8)["results"], [])
        self.assertNotEqual(
            records["results"][0]["id"],
            corpus.search(chart="ai-adoption-rate", kind="history", offset=1)["results"][0]["id"],
        )

    def test_simulation(self):
        self.assertIsNone(corpus.aggregate({}, []))
        self.assertEqual(
            corpus.aggregate({"aggregationMethod": "latest"}, [{"date": "2025-01-01", "value": 1.25}]),
            1.3,
        )
        self.assertTrue(all(r["before"] == r["after"] for r in corpus.simulate()))
        self.assertTrue(any(r["removed"] for r in corpus.simulate(exclude_proxies=True)))

    def test_idempotent_contention(self):
        with ThreadPoolExecutor(max_workers=12) as pool:
            results = list(
                pool.map(lambda i: review.propose(**dict(example(1), author=str(i))), range(24))
            )
        self.assertEqual(len({r["id"] for r in results}), 1)
        self.assertEqual(sum(not r["duplicate"] for r in results), 1)
        with self.assertRaisesRegex(ValueError, "Conflicting"):
            review.propose(**dict(example(1), quote="Different claim"))

    def test_parallel_different_findings(self):
        with ThreadPoolExecutor(max_workers=8) as pool:
            records = list(pool.map(lambda i: review.propose(**example(i)), range(100, 120)))
        self.assertEqual(len({r["id"] for r in records}), 20)

    def test_decisions_and_patch(self):
        key = review.propose(**example(2))["id"]
        with self.assertRaises(ValueError):
            export(key)
        self.assertFalse(review.preview(key)["stale"])
        with self.assertRaises(ValueError):
            review.decide(key, "approved", "test", "no")
        review.decide(key, "approved", "editor", "test only")
        data = export(key)["patch"]
        self.assertIn("fixture-2.json", data)
        self.assertLess(len(data), 7500)
        subprocess.run(["git", "apply", "--check", "-"], input=data, text=True, cwd=ROOT, check=True)
        review.decide(key, "withdrawn", "editor", "withdraw")
        self.assertEqual(len(review.recall(key)), 2)
        with self.assertRaises(ValueError):
            export(key)

    def test_overlay_from_existing_source(self):
        row = dict(
            example(3),
            kind="overlays",
            source="census-btos-ai-cycle-202624",
            new_source=None,
            point={"date": "2025-01-04", "direction": "neutral", "label": "Example only"},
        )
        key = review.propose(**row)["id"]
        p = review.preview(key)
        self.assertEqual(p["before"], p["after"])
        review.decide(key, "approved", "editor", "test")
        diff = export(key)["patch"]
        self.assertNotIn(
            "currentValue", "".join(line for line in diff.splitlines() if line.startswith("+"))
        )
        subprocess.run(["git", "apply", "--check", "-"], input=diff, text=True, cwd=ROOT, check=True)

    def test_ordered_bundle(self):
        keys = []
        for key in (22, 23):
            item = example(key)
            item["point"]["date"] = f"2025-05-{key}"
            pid = review.propose(**item)["id"]
            review.decide(pid, "approved", "editor", "test")
            keys.append(pid)
        with tempfile.TemporaryDirectory() as directory:
            local = Path(directory) / "src/data"
            for rel in [
                "confirmed-sources.json",
                "last-updated.json",
                "predictions/adoption/ai-business-formation.json",
            ]:
                (local / rel).parent.mkdir(parents=True, exist_ok=True)
                shutil.copy(DATA / rel, local / rel)
            for step in bundle(keys)["updates"]:
                subprocess.run(
                    ["git", "apply", "-"], input=step["patch"], cwd=directory, text=True, check=True
                )
                chart = read(local / "predictions/adoption/ai-business-formation.json")
                self.assertEqual(chart["currentValue"], step["combinedValue"])
                self.assertEqual(chart["currentValue"], corpus.aggregate(chart, chart["history"]))
                self.assertIn(step["source"], read(local / "confirmed-sources.json")["sources"])

    def test_stale_decision(self):
        key = review.propose(**example(4))["id"]
        with transaction(write=True) as db:
            db.run("UPDATE proposals SET base='stale' WHERE id=?", (key,))
        self.assertTrue(review.preview(key)["stale"])
        with self.assertRaisesRegex(ValueError, "Stale"):
            review.decide(key, "approved", "editor", "no")
        review.decide(key, "rejected", "editor", "evidence changed")

    def test_invalid_evidence(self):
        row = example(5)
        for changes in [
            {"unit": "dollars"},
            {"point": dict(row["point"], value=float("nan"))},
            {"source": "../unsafe"},
            {"quote": " "},
            {"point": dict(row["point"], confidenceHigh=1, confidenceLow=0)},
            {"new_source": dict(row["new_source"], url="file:///test")},
        ]:
            with self.assertRaises(ValueError):
                review.propose(**dict(row, **changes))

    def test_layout_safe_insert(self):
        original = '{\n  "x": [\n    "a\\u00e9",\n    "bé"\n  ]\n}'
        for i in range(3):
            text = splice(original, "x", "example", i)
            self.assertIn("a\\u00e9", text)
            self.assertEqual(json.loads(text)["x"][i], "example")

    def test_extraction(self):
        path = self.folder / "excerpt.html"
        path.write_text("<script>99%</script><p>Share 40.5%</p>")
        self.assertEqual(extract(str(path))["candidates"][0]["tokens"], ["40.5%"])
        self.assertEqual(candidates("A\fB\nC", "C")["candidates"][0]["page"], 2)

    def test_monitor_errors_do_not_replace_baseline(self):
        page = b"<p>New evidence</p>" * 10
        with patch.object(
            monitor, "fetch", side_effect=[page, TimeoutError("failed"), page, page + b"new release"]
        ):
            states = [monitor.scan(["indeed-ai-tracker"])[0]["event"] for _ in range(4)]
        self.assertEqual(states, ["baseline", "unverified", "unchanged", "page_changed"])
        self.assertEqual(monitor.events("indeed-ai-tracker")[0]["event"], "page_changed")
        with self.assertRaises(ValueError):
            monitor.scan(["https://example.org/"])

    def test_rotation_and_capture(self):
        from datetime import date, timedelta

        days = [monitor.rotation(date(2026, 12, 14) + timedelta(days=i)) for i in range(7)]
        self.assertEqual(set().union(*days), set(monitor.series()))
        self.assertTrue(all({monitor.RPS, monitor.CENSUS} <= set(day) for day in days))
        with (
            patch.object(monitor, "inspect", return_value=("page", "a" * 64, {})),
            patch.object(monitor, "transaction", side_effect=AssertionError),
        ):
            rows = monitor.capture(["google-atlas", "google-atlas", "bls-oews"])
        self.assertEqual(len(rows), 2)
        self.assertEqual(rows[0]["checked"], rows[1]["checked"])

    def test_historical_date_does_not_schedule_release(self):
        fake = {
            "sample": {
                "nextExpected": "No date as of December 12, 2026",
                "lastIngested": {"date": "2026-11-01"},
                "cadence": "annual",
                "url": "https://example.org",
                "targetGraphs": [],
                "publisher": "Test",
            }
        }
        with patch.object(monitor, "series", return_value=fake):
            self.assertEqual(monitor.schedule("2026-12-15"), [])

    def test_monitor_registry(self):
        tasks = monitor.schedule(due_only=False)
        self.assertEqual(len(tasks), len(monitor.series()))
        self.assertEqual(len({r["series"] for r in tasks}), len(tasks))

    def test_census_revision(self):
        rows = [
            {
                k: p[k]
                for k in (
                    "date",
                    "value",
                    "surveyCycle",
                    "referenceStart",
                    "publishedOn",
                    "standardErrorPP",
                )
            }
            for p in read(DATA / "predictions/adoption/ai-adoption-rate.json")["history"]
            if "surveyCycle" in p
        ]
        with (
            patch.object(monitor, "ZipFile") as book,
            patch.object(monitor, "run_path", return_value={"extract": lambda _: rows}),
        ):
            book.return_value.__enter__.return_value.infolist.return_value = []
            self.assertEqual(monitor.check_census(b"")[0], "matched")
            rows[0]["value"] += 1
            self.assertEqual(monitor.check_census(b"")[2]["differences"][0]["action"], "revision")
            rows.pop()
            with self.assertRaises(ValueError):
                monitor.check_census(b"")

    def test_labor_datasets(self):
        self.assertEqual(len(hiring(months=4)["observations"]), 4)
        self.assertGreater(occupations()["eligible"], 100)
        self.assertGreater(compare_models()["matched"], 300)


if __name__ == "__main__":
    unittest.main()
