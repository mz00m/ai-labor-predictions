"""Offline tests: python3 -B -m unittest discover -s scripts/autoresearch -p test_check_rps.py"""

from contextlib import redirect_stderr
from datetime import date
from decimal import Decimal
from io import StringIO
import unittest
from unittest.mock import patch

import check_rps as rps


class RpsTests(unittest.TestCase):
    def setUp(self):
        self.today = date(2026, 12, 12)
        self.tracker = rps.parse_tracker("""
            <div>GenAI usage</div><div>60.8% of adults</div> August 2026
            GenAI adoption by workers 40.5% of workers August 2026
        """)
        self.fred = {
            key: rps.parse_fred(f"observation_date,{key}\n2026-07-01,{rate}", key)
            for key, rate in [("work", "40.5455"), ("overall", "60.8064")]
        }
        self.history = [
            {"date": "2026-08-01", "value": 40.5, "sourceIds": ["fred-rps-genai-q3-2026"]},
            {"date": "2026-09-01", "value": 32, "sourceIds": ["other-survey"]},
        ]
        self.chart = [{"date": "Aug 2026", "work": 40.5, "overall": 60.8}]

    def compare(self):
        return rps.compare(self.fred, self.tracker, self.history, self.chart, self.today)

    def test_rounding_field_month_and_other_surveys(self):
        self.assertFalse(self.compare()[0])

    def test_duplicate_local_wave_cannot_hide_a_conflict(self):
        self.chart.insert(0, dict(self.chart[0], work=44.0))
        with self.assertRaisesRegex(ValueError, "duplicate quarter"):
            self.compare()

    def test_new_wave_requires_review_and_rerun_is_identical(self):
        self.tracker = (date(2026, 11, 1), self.tracker[1])
        for key, value in self.tracker[1].items():
            self.fred[key][rps.quarter(self.tracker[0])] = value
        first = self.compare()
        self.assertTrue(first[0])
        self.assertEqual(first, self.compare())

    def test_current_revision_and_old_vintage_are_separate(self):
        self.fred["work"][rps.quarter(date(2026, 5, 1))] = Decimal("45.2")
        current, report = self.compare()
        self.assertFalse(current)
        self.assertIn("2026 Q2 prediction work: missing, current FRED 45.2%", report)
        self.chart[0]["overall"] = 60.7
        self.assertTrue(self.compare()[0])

    def test_stale_or_inconsistent_publishers_fail_closed(self):
        self.today = date(2027, 5, 1)
        with self.assertRaisesRegex(ValueError, "stale"):
            self.compare()
        self.today = date(2026, 12, 12)
        self.tracker[1]["work"] = Decimal("42.1")
        with self.assertRaisesRegex(ValueError, "disagree"):
            self.compare()

    def test_bad_response_never_means_up_to_date(self):
        with self.assertRaises(ValueError):
            rps.parse_tracker("<div>Loading…</div>")
        for rows in ("", "2026-07-01,101", "2026-07-01,42\n2026-07-01,43"):
            with self.assertRaises(ValueError):
                rps.parse_fred("observation_date,work\n" + rows, "work")
        with patch.object(rps, "get", side_effect=TimeoutError()), redirect_stderr(StringIO()):
            self.assertEqual(rps.main(), 2)


if __name__ == "__main__":
    unittest.main()
