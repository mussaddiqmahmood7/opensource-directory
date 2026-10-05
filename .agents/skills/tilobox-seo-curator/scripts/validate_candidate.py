#!/usr/bin/env python3
"""Preflight qualification validator for TiloBox candidate repositories.
Enforces the Pure Web Application Standard and checks against disqualified classes.
"""

import argparse
import json
import re
import sys

ALLOWED_CATEGORIES = {
    "taxi-logistics",
    "healthcare-medical",
    "salon-barber-booking",
    "education-schools",
    "restaurants-food",
    "hotels-hospitality",
    "gyms-fitness",
    "ecommerce-storefronts",
    "portfolios-personal",
    "landing-pages",
    "jobboards-realestate",
    "business-saas",
    "content-publishing",
}

DISQUALIFIED_PATTERNS = [
    (r"\bservice mesh\b", "DevOps / Service Mesh (not an end-user web application)"),
    (r"\b(kubernetes|k8s|helm chart|docker daemon|istio|consul)\b", "Cloud / Container plumbing"),
    (r"\b(npm package|pip package|composer package|go module|cargo crate|ruby gem)\b", "Code library / package"),
    (r"\b(sdk|client library|rest api client|wrapper library)\b", "Developer SDK / API client"),
    (r"\b(cli tool|command-line tool|terminal utility|tui|linter|code formatter)\b", "CLI / Terminal utility"),
    (r"\b(static site generator|documentation generator|ssg compiler)\b", "Static compiler (not a self-hosted web app)"),
    (r"\b(wpf|javafx|electron desktop|macos window|gtk desktop|qt desktop)\b", "Desktop-only application"),
    (r"\b(ui component|picker widget|modal widget|embed snippet|plugin package)\b", "Code widget / embed snippet"),
    (r"\b(trading bot|crypto wallet|hardware wallet|crypto portfolio)\b", "Crypto / Trading tool"),
    (r"\b(fine-tuning framework|llm training|weights runner|model runner)\b", "AI model training / CLI script"),
]


def validate_candidate(name: str, tagline: str, description: str, category: str):
    errors = []
    text = f"{name} {tagline} {description}".lower()

    # Category validation
    if category not in ALLOWED_CATEGORIES:
        errors.append(
            f"Invalid category '{category}'. Must be one of: {sorted(ALLOWED_CATEGORIES)}"
        )

    # Disqualification patterns
    for pattern, reason in DISQUALIFIED_PATTERNS:
        if re.search(pattern, text, re.IGNORECASE):
            errors.append(f"Disqualified: {reason} (matched pattern: {pattern})")

    # Anti-naive matching checks
    if category == "business-saas" and not re.search(r"\b(crm|erp|invoice|billing|helpdesk|kanban|analytics|accounting|saas|project management)\b", text, re.IGNORECASE):
        errors.append("Unverified Business Web SaaS: Text does not specify a real business web SaaS function.")

    if category == "taxi-logistics" and not re.search(r"\b(taxi|cab|fleet|dispatch|vehicle tracking)\b", text, re.IGNORECASE):
        errors.append("Unverified Taxi/Logistics: Must be a genuine taxi, cab, or fleet dispatch portal.")

    return {
        "candidate": name,
        "category": category,
        "qualified": len(errors) == 0,
        "errors": errors,
    }


def main():
    parser = argparse.ArgumentParser(description="Validate candidate against TiloBox Pure Web Application Standard.")
    parser.add_argument("--name", required=True, help="Candidate name")
    parser.add_argument("--tagline", default="", help="Candidate tagline")
    parser.add_argument("--description", default="", help="Candidate description")
    parser.add_argument("--category", required=True, help="Proposed category slug")

    args = parser.parse_args()
    res = validate_candidate(args.name, args.tagline, args.description, args.category)
    print(json.dumps(res, indent=2))
    return 0 if res["qualified"] else 1


if __name__ == "__main__":
    sys.exit(main())
