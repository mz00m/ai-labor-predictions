"""Offline checks. Run python3 -m unittest scripts.test_local_job_flows."""
import gzip
import hashlib
import json
from pathlib import Path
import tempfile
import unittest

from scripts import build_local_job_flows as flows
from scripts import build_local_new_firms as firms


def row(year, fips="42", **changes):
    return dict({"periodicity": "Q", "seasonadj": "U", "geo_level": "S" if len(fips) == 2 else "C",
                 "geography": fips, "year": str(year), "quarter": "3",
                 "Emp": "150", "EmpEnd": "160", "FrmJbGn": "25", "FrmJbLs": "15", "FrmJbC": "10",
                 "sEmp": "1", "sEmpEnd": "1", "sFrmJbGn": "1", "sFrmJbLs": "1", "sFrmJbC": "1"},
                **changes)


class LocalJobFlowsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(flows.OUTPUT.read_text())

    def test_release_and_coverage(self):
        self.assertEqual(self.data["release"], "R2026Q4")
        self.assertEqual((self.data["period"], self.data["previousPeriod"]), ("Q3 2025", "Q3 2024"))
        mapped = json.loads((flows.DATA / "county-risk.json").read_text())["counties"]
        eligible = {c["fips"] for c in mapped if c["stateFips"] not in {"02", "26"}}
        self.assertEqual(set(self.data["states"]), {fips[:2] for fips in eligible})
        # Both quarters for Kalawao County, Hawaii, have publication flag 5.
        self.assertEqual(set(self.data["counties"]), eligible - {"15005"})
        self.assertEqual(len(self.data["counties"]), 3108)

    def test_pennsylvania_source_rows(self):
        # QWI private, all workers, all industries. Both state and county rows
        # come from qwi_pa_rh_f_gc_ns_op_u.csv in the Census archive.
        state = self.data["states"]["42"]
        self.assertEqual((state["gains"], state["losses"], state["net"]), (180535, 226236, -45701))
        local = self.data["counties"]["42003"]
        self.assertEqual((local["gains"], local["losses"], local["net"]), (20243, 27523, -7280))
        self.assertEqual((local["priorGains"], local["priorLosses"]), (21144, 27741))
        self.assertEqual((local["lossRate"], local["priorLossRate"]), (4.0393, 4.0871))

        self.assertEqual((local["hires"], local["priorHires"]), (93657, 95137))
        self.assertEqual((state["hires"], state["priorHires"]), (802677, 852155))

    def test_missing_hires_do_not_hide_published_job_changes(self):
        hidden = {k for k, row in self.data["counties"].items() if row["hires"] is None}
        self.assertEqual(hidden, {"31005", "31117", "13265"})
        pair = [row(2024, HirA="0", sHirA="1"), row(2025, HirA="99", sHirA="5")]
        state = flows.read_pair(pair, "42")["42"]
        self.assertEqual(state["priorHires"], 0)
        self.assertIsNone(state["hires"])
        self.assertEqual(state["gains"], 25)

    def test_business_dynamics_source_rows(self):
        data = json.loads(firms.OUTPUT.read_text())
        self.assertEqual(data["year"], 2023)
        places = data["places"]
        self.assertEqual(places["42003"], [1544, 23471, 8370, 1551, 23292])
        self.assertEqual(places["42"], [14288, 211009, 70042, 15253, 210907])
        self.assertEqual(places["02013"], [0, 34, 0, None, None])
        self.assertEqual(places["72001"][:3], [9, 138, 18])
        self.assertEqual(sum(len(k) == 5 for k in places), 3102)
        self.assertEqual(sum(len(k) == 2 for k in places), 51)
        self.assertNotIn("15005", places)
        for n, total, jobs, *_ in places.values():
            self.assertGreater(total, 0)
            self.assertGreaterEqual(min(n, jobs), 0)
            self.assertLessEqual(n, total)

    def test_all_rates_and_counts(self):
        for level in ("states", "counties"):
            for fips, r in self.data[level].items():
                with self.subTest(fips=fips):
                    for g, l, n, e, gr, lr in (
                        ("gains", "losses", "net", "averageEmployment", "gainRate", "lossRate"),
                        ("priorGains", "priorLosses", "priorNet", "priorAverageEmployment",
                         "priorGainRate", "priorLossRate"),
                    ):
                        self.assertGreater(r[e], 0)
                        self.assertGreaterEqual(min(r[g], r[l]), 0)
                        self.assertEqual(r[g] - r[l], r[n])
                        self.assertAlmostEqual(r[gr], 100 * r[g] / r[e], places=4)
                        self.assertAlmostEqual(r[lr], 100 * r[l] / r[e], places=4)

    def test_archive_filter_and_checksum(self):
        header = ("periodicity,seasonadj,geo_level,geography,ind_level,industry,ownercode,"
                  "sex,agegrp,race,ethnicity,education,firmage,firmsize,year,quarter,agg_level\n")
        line = "Q,U,S,42,A,00,A05,0,A00,A0,A0,E0,0,0,2025,3,1057\n"
        raw = (header + line + line.replace("A05", "A00") + line.replace(",00,", ",23,")
               + line.replace("A00", "A01") + line.replace("2025,3", "2025,4")).encode()
        with tempfile.TemporaryDirectory() as name:
            directory = Path(name)
            (directory / "csv").mkdir()
            (directory / "csv/pa.csv.gz").write_bytes(gzip.compress(raw))
            checksum = hashlib.md5(raw, usedforsecurity=False).hexdigest()
            selected = flows.read_archive(directory, "pa", checksum)
            self.assertEqual([r["ownercode"] for r in selected], ["A05"])
            with self.assertRaisesRegex(ValueError, "checksum"):
                flows.read_archive(directory, "pa", "wrong")

    def test_omit_incomplete_or_unsafe_county_without_changing_state(self):
        state = [row(2024), row(2025)]
        local = [row(2024, "42003")]
        self.assertNotIn("42003", flows.read_pair(state + local, "42"))
        for flag in ("-2", "-1", "5", "7", "9", "11", "12"):
            rows = state + local + [row(2025, "42003", sFrmJbLs=flag)]
            self.assertEqual(flows.read_pair(rows, "42"), flows.read_pair(state, "42"))
        rows = state + local + [row(2025, "42003", FrmJbGn="10", FrmJbLs="0")]
        pairs = flows.read_pair(rows, "42")
        self.assertEqual(pairs["42003"]["lossRate"], 0)
        self.assertEqual(pairs["42"]["lossRate"], round(100 * 15 / 155, 4))

    def test_wrong_period_duplicate_bad_geography_and_net(self):
        for extra in (row(2025, quarter="2"), row(2024), row(2025, "06001"),
                      row(2025, FrmJbC="8"), row(2025, seasonadj="S")):
            with self.assertRaises(ValueError):
                flows.read_pair([row(2024), extra], "42")
        # Counts in the release are independently rounded.
        self.assertEqual(flows.read_pair([row(2024), row(2025, FrmJbC="11")], "42")["42"]["net"], 10)


if __name__ == "__main__":
    unittest.main()
