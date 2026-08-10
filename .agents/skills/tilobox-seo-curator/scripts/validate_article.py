#!/usr/bin/env python3
"""Deterministic preflight checks for a TiloBox tutorial Markdown file."""

import argparse
import json
import re
import sys
from pathlib import Path


CLICHES = (
    "in today's world",
    "game-changer",
    "revolutionary",
    "seamless experience",
    "powerful solution",
    "robust solution",
    "streamline your workflow",
)


def repeated_paragraphs(text):
    seen = {}
    repeated = []
    for raw in re.split(r"\n\s*\n", text):
        paragraph = " ".join(raw.split()).lower()
        if len(paragraph) < 80 or paragraph.startswith(("#", "```")):
            continue
        if paragraph in seen:
            repeated.append(paragraph[:100])
        seen[paragraph] = True
    return repeated


def inspect(text):
    errors = []
    warnings = []
    headings = re.findall(r"^#{2,4}\s+.+$", text, re.MULTILINE)
    fences = text.count("```")
    urls = re.findall(r"https?://[^\s)>\]]+", text)

    if len(text) < 2500:
        errors.append("Current MCP contract requires at least 2,500 characters.")
    if len(text) > 20000:
        errors.append("Current MCP contract allows at most 20,000 characters.")
    if len(headings) < 6:
        errors.append("Current MCP contract requires at least six headings.")
    if not re.search(r"use cases?", text, re.IGNORECASE):
        errors.append("Current MCP contract requires a use-cases section.")
    if not re.search(r"install|setup|deploy|getting started", text, re.IGNORECASE):
        errors.append("Current MCP contract requires setup or installation guidance.")
    if fences < 2 or fences % 2:
        errors.append("Include at least one complete fenced code block.")
    if not urls:
        errors.append("Include at least one official source URL.")

    lowered = text.lower()
    for phrase in CLICHES:
        if phrase in lowered:
            warnings.append("Inspect generic phrase: {!r}.".format(phrase))

    for paragraph in repeated_paragraphs(text):
        warnings.append("Repeated non-trivial paragraph: {!r}.".format(paragraph))

    if re.search(r"\b(i|we) (tested|used|tried|found|experienced)\b", lowered):
        warnings.append("Verify or remove first-hand testing/experience claim.")
    if re.search(r"\b(guarantee|guaranteed|plagiarism-free|human-written)\b", lowered):
        warnings.append("Inspect unverifiable guarantee or authorship claim.")
    if len(set(headings)) != len(headings):
        warnings.append("Duplicate heading text detected.")

    return {
        "valid": not errors,
        "metrics": {
            "characters": len(text),
            "words": len(re.findall(r"\b\w+\b", text)),
            "headings": len(headings),
            "source_urls": len(set(urls)),
        },
        "errors": errors,
        "warnings": warnings,
        "limitations": [
            "Does not verify factual claims or URL availability.",
            "Does not compare against source text or the TiloBox corpus.",
            "Does not predict AI-detector or search-ranking outcomes.",
        ],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("article", type=Path, help="Markdown article to inspect")
    args = parser.parse_args()
    if not args.article.is_file():
        parser.error("article does not exist: {}".format(args.article))
    result = inspect(args.article.read_text(encoding="utf-8"))
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return 0 if result["valid"] else 1


if __name__ == "__main__":
    sys.exit(main())
