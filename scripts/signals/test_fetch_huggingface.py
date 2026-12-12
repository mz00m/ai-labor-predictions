import json
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch

import fetch_huggingface as hf


def ranked(tag, limit):
    rows = [dict(id=f"owner/model-{i}", pipeline_tag=tag, downloads=limit-i, likes=0)
            for i in range(limit)]
    if tag == "text-classification":
        rows[0]["id"] = "ahmedrachid/FinancialBERT-Sentiment-Analysis"
        rows[-1]["id"] = "ncbi/MedCPT-Cross-Encoder"
    if tag == "text-generation":
        for i in range(20):
            rows[i]["id"] = f"owner/Coder-{i}"
    return rows


class HuggingFaceTests(unittest.TestCase):
    def setUp(self):
        self.enterContext(redirect_stdout(None))
        directory = self.enterContext(tempfile.TemporaryDirectory())
        self.output = Path(directory) / "snapshot.json"
        self.output.write_text("previous snapshot")
        self.enterContext(patch.object(hf, "OUTPUT_PATH", self.output))
        self.enterContext(patch.object(hf.time, "sleep", lambda _: None))

    @patch("fetch_huggingface.fetch_models", side_effect=ranked)
    def test_small_subset_of_full_ranking_excludes_account_matches(self, fetch):
        hf.main()
        groups = json.loads(self.output.read_text())["categories"]
        self.assertEqual([group["modelCount"] for group in groups], [10, 10, 10, 10, 1])
        fetch.assert_any_call("text-classification", limit=200)
        self.assertEqual(groups[-1]["models"][0]["id"], "ncbi/MedCPT-Cross-Encoder")
        self.assertEqual(groups[-1]["totalDownloads"], 1)

    def test_incomplete_or_failed_last_request_preserves_previous_snapshot(self):
        for failure in ("short", "network", "malformed", "empty"):
            def bad_last(tag, limit):
                rows = ranked(tag, limit)
                if tag != "text-classification":
                    return rows
                if failure == "network":
                    raise TimeoutError()
                if failure == "short":
                    return rows[1:]
                if failure == "malformed":
                    del rows[1]["likes"]  # Even a row outside the subset must validate.
                if failure == "empty":
                    rows[-1]["id"] = "owner/plain-classifier"
                return rows

            with self.subTest(failure=failure), patch.object(hf, "fetch_models", bad_last):
                with self.assertRaises((ValueError, TimeoutError)):
                    hf.main()
                self.assertEqual(self.output.read_text(), "previous snapshot")

    def test_reject_invalid_rankings(self):
        for bad in ({"pipeline_tag": "wrong"}, {"id": ""}, {"id": "owner/model-0"},
                    {"likes": False}, {"downloads": -1}, {"downloads": 1000}):
            rows = ranked("text-to-image", 10)
            rows[-1].update(bad)
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                hf.validate_models(rows, "text-to-image", 10)


if __name__ == "__main__":
    unittest.main()
