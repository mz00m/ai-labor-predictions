#!/usr/bin/env python3
"""
Fetch HuggingFace model download data by pipeline category.

Tracks the top models in categories that map to our industry domains:
  - automatic-speech-recognition → Creative & Media
  - document-question-answering → Legal & Compliance, Finance
  - text-to-image → Creative & Media
  - text-generation → Software & IT (code models)
  - text-classification → Healthcare (biomedical)

For code and biomedical groups, select up to ten keyword matches by model
name from the 200 most downloaded models in the corresponding pipeline.

Usage:
    python3 scripts/signals/fetch_huggingface.py
"""

import json
import tempfile
import time
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
OUTPUT_PATH = ROOT / "src" / "data" / "signals" / "huggingface_downloads.json"

HF_API = "https://huggingface.co/api/models"

# Categories to track, mapped to our industry keys
CATEGORIES = [
    {
        "pipeline_tag": "automatic-speech-recognition",
        "label": "Speech-to-Text",
        "industries": ["creative"],
        "top_n": 10,
    },
    {
        "pipeline_tag": "document-question-answering",
        "label": "Document QA",
        "industries": ["legal", "finance"],
        "top_n": 10,
    },
    {
        "pipeline_tag": "text-to-image",
        "label": "Image Generation",
        "industries": ["creative"],
        "top_n": 10,
    },
    {
        "pipeline_tag": "text-generation",
        "label": "Code Generation",
        "industries": ["software_it"],
        "top_n": 10,
        # Filter to code-focused models by searching for common code model names
        "filter_keywords": ["code", "starcoder", "codellama", "codegemma", "deepseek-coder", "qwen2.5-coder"],
    },
    {
        "pipeline_tag": "text-classification",
        "label": "Biomedical NLP",
        "industries": ["healthcare"],
        "top_n": 10,
        "filter_keywords": ["bio", "med", "clinical", "pubmed", "health"],
    },
]


def fetch_models(pipeline_tag: str, limit: int = 50) -> list[dict]:
    """Fetch models from HuggingFace API sorted by downloads."""
    import requests

    params = {
        "pipeline_tag": pipeline_tag,
        "sort": "downloads",
        "direction": "-1",
        "limit": limit,
    }
    resp = requests.get(HF_API, params=params, timeout=30)
    resp.raise_for_status()
    return resp.json()


def validate_models(models: list[dict], pipeline_tag: str, limit: int) -> None:
    """Check the entire ranked response before applying any name filters."""
    if not isinstance(models, list) or len(models) != limit:
        raise ValueError(f"{pipeline_tag}: expected {limit} ranked models")
    seen = set()
    previous = None
    for model in models:
        if not isinstance(model, dict) or model.get("pipeline_tag") != pipeline_tag:
            raise ValueError(f"{pipeline_tag}: invalid row or unexpected pipeline")
        model_id = model.get("id")
        if (not isinstance(model_id, str) or not all(model_id.split("/"))
                or model_id.count("/") > 1 or any(c.isspace() for c in model_id)
                or model_id in seen):
            raise ValueError(f"{pipeline_tag}: missing or duplicate model ID")
        seen.add(model_id)
        for key in ("downloads", "likes"):
            if type(model.get(key)) is not int or model[key] < 0:
                raise ValueError(f"{model_id}: invalid {key}")
        if previous is not None and model["downloads"] > previous:
            raise ValueError(f"{pipeline_tag}: rows out of download order")
        previous = model["downloads"]


def filter_models(models: list[dict], keywords: list[str] | None) -> list[dict]:
    """An account name can match a keyword even when the model does not."""
    if not keywords:
        return models
    return [
        model for model in models
        if any(word.lower() in model["id"].rsplit("/", 1)[-1].lower() for word in keywords)
    ]


def main():
    print("Fetching HuggingFace model data...\n")

    results = []
    for cat in CATEGORIES:
        tag = cat["pipeline_tag"]
        label = cat["label"]
        top_n = cat["top_n"]
        keywords = cat.get("filter_keywords")

        print(f"[{label}] pipeline_tag={tag}", end="")
        if keywords:
            print(f" (filtering: {', '.join(keywords)})", end="")
        print("...")

        # Fetch more if we need to filter
        fetch_limit = 200 if keywords else top_n
        models = fetch_models(tag, limit=fetch_limit)
        validate_models(models, tag, fetch_limit)
        models = filter_models(models, keywords)[:top_n]
        if not models:
            raise ValueError(f"{tag}: no matching models, review the keyword filter")

        model_entries = [{k: m[k] for k in ("id", "downloads", "likes")} for m in models]
        total_downloads = sum(m["downloads"] for m in models)
        total_likes = sum(m["likes"] for m in models)

        results.append({
            "pipelineTag": tag,
            "label": label,
            "industries": cat["industries"],
            "totalDownloads": total_downloads,
            "totalLikes": total_likes,
            "modelCount": len(model_entries),
            "models": model_entries,
        })

        print(f"  Models: {len(models)} | Downloads: {total_downloads:,} | Likes: {total_likes:,}\n")
        time.sleep(0.5)

    output = {
        "fetchedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "categories": results,
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", dir=OUTPUT_PATH.parent, delete=False) as f:
        temporary = Path(f.name)
        try:
            json.dump(output, f, indent=2)
            f.write("\n")
            f.close()
            temporary.replace(OUTPUT_PATH)
        finally:
            temporary.unlink(missing_ok=True)

    print(f"Wrote {len(results)} categories to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
