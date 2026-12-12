"""Run offline with python3 -m unittest scripts.test_build_county_comparison."""
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from zipfile import ZipFile

from scripts import build_county_comparison as comparison


class CountyComparisonTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(comparison.OUTPUT.read_text())
        cls.summary = json.loads(comparison.acs.OUT_SUMMARY_PATH.read_text())

    def test_recompute_including_pooled_groups_and_all_counties(self):
        with patch("sys.argv", ["build_county_comparison.py", "--check"]):
            comparison.main()
        groups = self.data["groups"]
        self.assertEqual(len(groups), 21)
        self.assertEqual(sum(g["rows"] for g in groups), 923)
        self.assertEqual(sum(g["employment"] for g in groups), 152_091_614)
        self.assertEqual(sum(g["flagged"] for g in groups), 26_865_835)
        categories = [slug for g in groups for slug in g["categories"]]
        self.assertEqual(len(categories), 24)
        self.assertEqual(len(set(categories)), 24)
        by_soc = {g["soc"]: g for g in groups}
        self.assertEqual(by_soc["15"]["categories"], ["computer-and-information-technology", "math"])
        self.assertEqual(by_soc["29+31"]["categories"], ["healthcare"])
        self.assertEqual(by_soc["13"]["share"], 1_566_730 / 10_351_429)

    def test_us_weighted_by_residents_excludes_puerto_rico(self):
        self.assertEqual(self.data["sourceSha256"], self.summary["sourceSha256"])
        counts = {c["fips"]: c["totalEmployment"] for c in self.summary["counties"]}
        shares = self.data["countyShares"]
        self.assertEqual(shares.keys(), counts.keys())
        self.assertEqual(len(shares), 3222)
        self.assertTrue(all(0 <= v <= 1 for v in shares.values()))
        self.assertEqual(shares["42003"], 0.19218158)
        self.assertEqual(shares["01001"], 0.18795848)
        self.assertEqual(shares["72001"], 0.18981612)
        us = {f: n for f, n in counts.items() if not f.startswith("72")}
        self.assertEqual(len(us), 3144)
        weighted = sum(shares[f] * n for f, n in us.items()) / sum(us.values())
        self.assertAlmostEqual(weighted, self.data["usShare"], delta=1e-8)
        self.assertEqual(self.data["usShare"], 0.18468489)

    def test_only_the_reviewed_malformed_code_is_accepted(self):
        row = {
            "occupation_code": "Jobs that will reorganize",
            "occupation_name": "Mathematicians",
            "archetype": comparison.FLAGGED,
            "estimated_2024_employment": "2,220",
        }
        self.assertEqual(comparison.occupation_code(row), "15-2021.00")
        for key in row:
            with self.subTest(field=key), self.assertRaisesRegex(ValueError, "Unexpected"):
                comparison.occupation_code({**row, key: "other"})

    def test_drift_is_rejected_for_both_zip_and_cached_weights(self):
        with tempfile.TemporaryDirectory() as tmp:
            release = Path(tmp) / "data.zip"
            with ZipFile(release, "w") as file:
                file.writestr(comparison.MEMBER, "changed")
            with self.assertRaisesRegex(ValueError, "checksum"):
                comparison.read_weights(release)
        weights = {g["soc"]: [g["rows"], g["employment"], g["flagged"]] for g in self.data["groups"]}
        weights["11"][2] += 1
        with self.assertRaisesRegex(ValueError, "pinned"):
            comparison.build(weights)


if __name__ == "__main__":
    unittest.main()
