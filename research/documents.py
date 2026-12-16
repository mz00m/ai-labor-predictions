"""Local extraction and exact text location. Candidate lines still need interpretation."""

import re
import subprocess
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path


class VisibleText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = 0
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in ("style", "script", "noscript"):
            self.skip += 1
        if not self.skip and tag in ("p", "br", "li", "tr", "h1", "h2", "h3", "div", "section"):
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if tag in ("style", "script", "noscript"):
            self.skip = max(self.skip - 1, 0)
        if not self.skip and tag in ("td", "th"):
            self.parts.append("  ")

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(data)


def visible(text):
    parser = VisibleText()
    parser.feed(text)
    parser.close()
    return "".join(parser.parts)


def extract(path: str, query: str = "", limit: int = 30, offset: int = 0) -> dict:
    """Read a trusted PDF, HTML or UTF-8 file. Show numeric candidates or literal query matches."""
    if not 1 <= limit <= 200 or offset < 0:
        raise ValueError("Invalid pagination")
    with Path(path).open("rb") as handle:
        data = handle.read(25_000_001)
    if len(data) > 25_000_000:
        raise ValueError("Document exceeds 25 MB")
    if data.startswith(b"%PDF"):
        data_text = subprocess.run(
            ["pdftotext", "-layout", "-", "-"], input=data, capture_output=True, check=True, timeout=45
        ).stdout.decode("utf-8")
    else:
        data_text = data.decode("utf-8-sig")
        if path.lower().endswith((".htm", ".html")):
            data_text = visible(data_text)
    return dict(sha256=sha256(data).hexdigest(), **candidates(data_text, query, limit, offset))


def candidates(text: str, query: str = "", limit: int = 30, offset: int = 0) -> dict:
    """Locate quoted text or numeric candidate rows in supplied document text. Form feeds delimit pages."""
    if not 1 <= limit <= 200 or offset < 0 or len(text) > 25_000_000:
        raise ValueError("Invalid text or pagination")
    found = []
    for page, content in enumerate(text.split("\f"), 1):
        for line, raw in enumerate(content.splitlines(), 1):
            hits = re.findall(r"(?<!\w)[−+–-]?\$?\d[\d,]*(?:\.\d+)?%?", raw)
            matches = query.casefold() in raw.casefold() if query else bool(hits)
            if matches:
                found.append({"page": page, "line": line, "text": raw.strip(), "tokens": hits})
    return {
        "matches": len(found),
        "candidates": found[offset : offset + limit],
        "caution": "Line numbers refer to extracted text. Check column headers, units and qualifiers against the original.",
    }
