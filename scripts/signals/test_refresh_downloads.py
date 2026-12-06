from calendar import monthrange
from datetime import date
import unittest

from calculate_metrics import calculate_aai_history, trailing_contiguous
from refresh_downloads import full_months, month_offset


class FeedTests(unittest.TestCase):
    def test_missing_day_does_not_make_a_month(self):
        rows = [{"day": f"2026-11-{i:02d}", "downloads": 20} for i in range(1, 30)]
        self.assertEqual(full_months(rows, "npm", date(2026, 11, 1), date(2026, 11, 30)), [])
        rows += [{"day": "2026-11-30", "downloads": 20}]
        self.assertEqual(full_months(rows, "npm", date(2026, 11, 1), date(2026, 11, 30)),
                         [{"month": "2026-11", "downloads": 600}])

    def test_pypi_does_not_double_count_mirrors(self):
        rows = [dict(category=category, date=f"2024-02-{i:02d}", downloads=value)
                for category, value in [("with_mirrors", 100), ("without_mirrors", 2)]
                for i in range(1, monthrange(2024, 2)[1] + 1)]
        self.assertEqual(full_months(rows, "pypi", date(2024, 2, 1), date(2024, 2, 29))[0]["downloads"], 58)

    def test_rolling_growth_excludes_archive_gap(self):
        points = [{"month": m, "downloads": 100} for m in ("2026-03", "2026-07", "2026-08")]
        self.assertEqual(trailing_contiguous(points), points[1:])
        self.assertEqual(month_offset(date(2026, 1, 5), -1), date(2025, 12, 1))

    def test_index_requires_same_cohort(self):
        data = {"packages": [
            {"package": "a", "data": [{"month": "2026-10", "downloads": 100}, {"month": "2026-11", "downloads": 120}]},
            {"package": "b", "data": [{"month": "2026-10", "downloads": 100}, {"month": "2026-11", "downloads": 130}]},
            {"package": "c", "data": [{"month": "2026-10", "downloads": 100}]},
        ]}
        config = {"a": {"tier": "tier1"}, "b": {"tier": "tier2"}, "c": {"tier": "tier2"}}
        self.assertEqual(calculate_aai_history(data, config), [])


if __name__ == "__main__":
    unittest.main()
