"""Offline checks for the work-context overlay. Run python3 -m unittest scripts.test_work_context."""
import json
import tempfile
import unittest
from pathlib import Path

from scripts import build_work_context as context


def cell(value, suppressed="N", source="Incumbent"):
    return {
        "Data Value": value, "Recommend Suppress": suppressed, "Domain Source": source,
        "Date": "08/2021", "N": "22",
    }


class WorkContextTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(context.OUTPUT.read_text())
        cls.rows = cls.data["bySlug"]

    def test_published_coverage_and_30_percent_constraint(self):
        context.check(self.data)
        inputs, _, _ = context.inputs()
        active = [row for row in inputs if row["onetCodes"]]
        self.assertEqual(len(active), 329)
        self.assertEqual(max(round(o["taskComposition"]["physical-manual"]
                                   + o["taskComposition"]["interpersonal"], 3) for o in active), .291)
        for key, valid, suppressed in (("faceToFace", 310, 31), ("proximity", 303, 43), ("hands", 298, 49)):
            rows = [profile[key] for profile in self.rows.values()]
            self.assertEqual(sum(row["pct"] is not None for row in rows), valid)
            self.assertEqual(sum(row["suppressed"] for row in rows), suppressed)

    def test_proximity_uses_both_responses_and_not_a_work_time_share(self):
        nurses = self.rows["registered-nurses"]
        self.assertEqual(nurses["proximity"]["pct"], 31.55 + 44.61)
        self.assertEqual(nurses["proximity"]["minSample"], 34)
        self.assertEqual(nurses["faceToFace"]["pct"], 96.25)
        self.assertEqual(nurses["hands"]["pct"], 51.77)
        # Employment weighting, never a pooled survey sample or a simple mean.
        teachers = self.rows["kindergarten-and-elementary-school-teachers"]["proximity"]
        expected = (111200 * (24.56 + 66.25) + 1419300 * (2.71 + 94.57)) / 1530500
        self.assertAlmostEqual(teachers["pct"], expected, delta=.0000005)
        self.assertEqual((teachers["firstYear"], teachers["lastYear"]), (2018, 2024))

    def test_zero_missing_and_suppressed_are_distinct(self):
        self.assertEqual(self.rows["accountants-and-auditors"]["proximity"]["pct"], 0)
        self.assertIsNone(self.rows["teacher-assistants"]["proximity"]["pct"])
        physicians = self.rows["physicians-and-surgeons"]["proximity"]
        self.assertIsNone(physicians["pct"])
        self.assertEqual(physicians["suppressed"], 1)
        self.assertLess(physicians["coverage"], .5)
        self.assertGreater(physicians["coverage"], 0)

    def test_suppression_applies_to_the_pair_and_coverage_uses_all_linked_jobs(self):
        profile = {"onetCodes": ["X.00", "Y.00"], "blsCodes": ["X", "Y", "Z"]}
        linked = {"X": {"jobs": 50}, "Y": {"jobs": 40}, "Z": {"jobs": 10}}
        metric = context.MEASURES["proximity"][0]
        records = {
            ("X.00", metric): {4: cell(36), 5: cell(14)},
            ("Y.00", metric): {4: cell(30), 5: cell(1, "Y")},
            ("Z.00", metric): {4: cell(30), 5: cell(60)},  # no activity match
        }
        result = context.summarize(profile, linked, records, "proximity")
        self.assertEqual((result["pct"], result["coverage"]), (50, .5))
        self.assertEqual((result["suppressed"], result["missing"]), (1, 1))
        linked["X"]["jobs"] -= 1
        self.assertIsNone(context.summarize(profile, linked, records, "proximity")["pct"])
        records["X.00", metric][4]["Recommend Suppress"] = "?"
        with self.assertRaisesRegex(ValueError, "reliability"):
            context.summarize(profile, linked, records, "proximity")

    def test_sensitivity_among_flagged_jobs_includes_ties_and_excludes_unknown(self):
        model = json.loads((context.DATA / "risk/occupation-risk.json").read_text())["occupations"]
        flagged = [o for o in model if o["archetype"] == "automation-risk"]
        self.assertEqual(len(flagged), 158)
        selected = [(self.rows[o["slug"]]["proximity"]["pct"], o["jobs"]) for o in flagged]
        self.assertEqual(sum(n for x, n in selected if x is None), 1_893_400)
        for threshold, count, jobs in ((40, 45, 18_640_800), (50, 28, 5_698_700), (60, 19, 3_507_700)):
            above = [n for x, n in selected if x is not None and x >= threshold]
            self.assertEqual((len(above), sum(above)), (count, jobs))
        self.assertEqual(sum(x == 50 for x, _ in selected), 2)

    def test_rejects_unreviewed_source_editions(self):
        with tempfile.TemporaryDirectory() as temp:
            source = Path(temp) / "new.zip"
            source.write_bytes(b"changed")
            with self.assertRaisesRegex(ValueError, "Unexpected ZIP"):
                context.read_context(source, set())


if __name__ == "__main__":
    unittest.main()
