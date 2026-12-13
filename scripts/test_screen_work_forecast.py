"""Checks for the downloadable reading index and its displayed counts."""
import csv
import unittest

from scripts.screen_work_forecast import OUTPUT, STATS, index_stats, read, source_url


class ReadingIndexTest(unittest.TestCase):
    def test_excludes_missing_and_invalid_urls_from_distinct_count(self):
        urls = ["", None, "  ", "see note", "https://", "https://example.org",
                " https://example.org ", "http://example.com"]
        rows = [[None] * 4 + [source_url({"url": url}), "yes"] for url in urls]
        self.assertEqual(index_stats(rows), {
            "records": 8, "withUrl": 3, "distinctUrls": 2, "withNotes": 8,
        })

    def test_edition_counts_match_download_and_original_references(self):
        with OUTPUT.open(encoding="utf-8", newline="") as file:
            reader = csv.reader(file)
            headers = next(reader)
            rows = list(reader)
        self.assertEqual(headers[4:6], ["Source URL", "Detailed note"])
        self.assertEqual(len(rows), len({r[0] for r in rows}))
        self.assertEqual(read(STATS), index_stats(rows))
        for row in rows:
            self.assertEqual(len(row), len(headers))
            if not row[4]:
                self.assertTrue(row[7], row[0])


if __name__ == "__main__":
    unittest.main()
