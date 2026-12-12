"""Run offline with python3 -m unittest scripts.test_fetch_acs_county."""
import hashlib
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from scripts import fetch_acs_county as county


class CountyModelTests(unittest.TestCase):
    def test_c24010_reads_sex_specific_counts_and_published_total_margin(self):
        # Make the female and male estimates distinct and include another
        # geography. Published margins must never be added across leaves.
        fields = ["GEO_ID"] + [f"C24010_{kind}{i:03d}" for i in range(1, 74) for kind in "EM"]
        estimates = {1: 100, 5: 1, 41: 4, 8: 2, 44: 8, 15: 3, 51: 7, 17: 15, 54: 20, 56: 40}
        values = ["0500000US01001"]
        for i in range(1, 74):
            values.extend([str(estimates.get(i, 0)), "13" if i == 1 else "80"])
        raw = ("|".join(fields) + "\n0100000US|skip\n" + "|".join(values) + "\n").encode()
        names = {"01001": "Example"}
        with patch.object(county, "ACS_SHA256", hashlib.sha256(raw).hexdigest()):
            [row] = list(county.read_c24010(io.BytesIO(raw), names))
            self.assertEqual(row[:4], ("01001", "Example", 100, 13))
            groups = row[4]
            self.assertEqual(groups[("management",)], 5)
            self.assertEqual(groups[county.ACS_VARS[7]], 10)
            self.assertEqual(groups[county.ACS_VARS[14]], 10)
            self.assertEqual(groups[("healthcare",)], 75)
            self.assertEqual(sum(groups.values()), 100)
            with self.assertRaisesRegex(ValueError, "checksum"):
                list(county.read_c24010(io.BytesIO(raw + b"changed"), names))

    def test_pinned_release_and_independent_margins(self):
        data = json.loads(county.OUT_SUMMARY_PATH.read_text())
        self.assertEqual(data["year"], 2024)
        self.assertEqual(data["countyCount"], 3222)
        self.assertEqual(data["sourceSha256"], county.ACS_SHA256)
        totals = {c["fips"]: (c["totalEmployment"], c["employmentMoe"]) for c in data["counties"]}
        self.assertEqual(totals["48301"], (26, 28))
        self.assertEqual(totals["42003"], (636141, 3249))
        self.assertTrue(all(n > 0 and m > 0 for n, m in totals.values()))
        with self.assertRaisesRegex(ValueError, "pinned"):
            list(county.county_inputs({**data, "year": 2023}, None))

    def test_split_conserves_group_even_on_ties_and_uses_unrounded_weights(self):
        for slugs in (county.ACS_VARS[14], county.ACS_VARS[7]):
            weights = {s: {"totalJobs": 5} for s in slugs}
            for total in (1, 2, 3, 5, 50):
                split = list(county.split_group(total, slugs, weights))
                self.assertEqual(sum(n for _, _, n in split), total)
                for _, exact, n in split:
                    self.assertAlmostEqual(exact, total / len(slugs))
                    self.assertLess(abs(exact - n), 1)

    def test_model_version_drift_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "model versions"):
            county.load_sector_risk("stale")

    def test_cached_build_matches_outputs_and_rejects_stale_summary(self):
        with patch("sys.argv", ["fetch_acs_county.py", "--check"]), \
                patch.object(county.urllib.request, "urlopen", side_effect=AssertionError):
            county.main()
            with tempfile.TemporaryDirectory() as directory:
                stale = Path(directory, "county-risk.json")
                summary = json.loads(county.OUT_SUMMARY_PATH.read_text())
                summary["counties"][0]["weightedNetRisk100"] += 1
                stale.write_text(json.dumps(summary))
                with patch.object(county, "OUT_SUMMARY_PATH", stale), \
                        self.assertRaisesRegex(SystemExit, "Stale county data"):
                    county.main()


if __name__ == "__main__":
    unittest.main()
