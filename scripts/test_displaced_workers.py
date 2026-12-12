"""Offline checks. Run python3 -m unittest scripts.test_displaced_workers."""
import json
import unittest
from unittest.mock import patch

from scripts import build_displaced_workers as dws


def observation(weight, reason=3, difference=1):
    return 3, reason, weight * 10_000, [(weight + difference) * 10_000] * 160


class DisplacedWorkersTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(dws.OUTPUT.read_text())

    def test_distinct_populations_and_sources(self):
        dws.verify(self.data)
        published = self.data["published"]
        # BLS Table 8 uses workers with any tenure. These three reasons exhaust displacement.
        self.assertEqual(published["displaced"], 2_112_000 + 2_447_000 + published["abolished"])
        self.assertEqual(published["abolished"], 2_886_000)
        self.assertEqual([published[k] for k in ("reemployedPct", "unemployedPct", "outOfLaborForcePct")],
                         [67.8, 20.4, 11.8])
        public = self.data["national"]
        self.assertEqual((public["displacedMoe90"], public["abolishedMoe90"]), (335_000, 243_000))
        for key in ("displaced", "abolished"):
            self.assertLess(abs(public[key] / published[key] - 1), .005)

    def test_agreement_with_bls_profile_links(self):
        mapping = self.data["groupBySlug"]
        self.assertEqual(len(mapping), 337)
        self.assertEqual(mapping["registered-nurses"], "careEducation")
        self.assertEqual(mapping["computer-programmers"], "computing")
        self.assertEqual(mapping["electricians"], "trades")
        self.assertEqual(mapping["cooks"], "services")
        self.assertEqual(mapping["airline-and-commercial-pilots"], "production")
        self.assertNotIn("military-careers", mapping)
        # Several lines on one profile must resolve to the same pooled group.
        links = {"25-1000": {"slug": "a"}, "31-1000": {"slug": "a"},
                 "25-2000": {"slug": "b"}, "43-1000": {"slug": "b"}}
        self.assertEqual(dws.profile_groups(links), {"a": "careEducation"})
        lines = json.loads(dws.CROSSWALK.read_text())["bySoc"]
        self.assertEqual({line["slug"] for line in lines.values()} - mapping.keys(), {
            "library-technicians-and-assistants", "gaming-services-occupations",
            "funeral-service-occupations", "purchasing-managers-buyers-and-purchasing-agents",
        })

    def test_former_job_counts(self):
        # Independent aggregation by former occupation, in thousands of workers.
        expected = {
            "management": 603, "business": 421, "computing": 275, "professions": 291,
            "careEducation": 218, "services": 194, "sales": 162, "office": 293,
            "trades": 138, "production": 194,
        }
        self.assertEqual({k: v["abolished"] for k, v in self.data["groups"].items()},
                         {k: v * 1000 for k, v in expected.items()})
        self.assertEqual(set(dws.SOC_PREFIX), set(range(1, 23)))

    def test_replicate_variance_of_totals(self):
        # The two weight perturbations must cancel inside each replicate estimate.
        first = observation(2000, difference=50)
        second = observation(3500, difference=-50)
        self.assertEqual(dws.estimate([first, second]), (5500, 0))
        self.assertAlmostEqual(dws.estimate([first])[1], 100 * 1.645)
        first[3][0] += 10_000
        self.assertAlmostEqual(dws.estimate([first])[1], 1.645 * ((159 * 50**2 + 51**2) / 40)**0.5)

    def test_reason_is_subset_of_displaced(self):
        rows = [observation(3000)] * 30 + [observation(5000, 1), observation(6000, 2)]
        result = dws.summarize("test", rows)
        self.assertEqual((result["displaced"], result["abolished"]), (101_000, 90_000))
        self.assertEqual((result["sample"], result["abolishedSample"]), (32, 30))

    def test_reject_unstable_cells(self):
        for cases in ([observation(5000)] * 29, [observation(2000)] * 30,
                      [observation(5000, difference=1000)] * 30):
            with self.assertRaisesRegex(ValueError, "Pool or withhold"):
                dws.summarize("test", cases + [observation(5000, 1)] * 200)

    def test_displacement_recode_and_weight_matching(self):
        row = bytearray(b" " * 1222)
        row[814:821] = b"0000001"
        row[1002:1004], row[1024:1026] = b"03", b"03"
        row[1190:1200] = b"0030000000"
        row[1220:1222] = b"00"
        # A qualifying reason alone must not override the displacement recode.
        with patch.object(dws, "read_file", return_value=[bytes(row)] * 1590):
            with self.assertRaisesRegex(ValueError, "tally differs"):
                dws.records(None)
        row[1220:1222] = b"01"
        people = [bytes(row[:814]) + f"{i:07d}".encode() + bytes(row[821:]) for i in range(1590)]
        with patch.object(dws, "read_file", side_effect=[people, [b"0000001" + b"0" * 1610]]):
            with self.assertRaisesRegex(ValueError, "weights disagree"):
                dws.records(None)
