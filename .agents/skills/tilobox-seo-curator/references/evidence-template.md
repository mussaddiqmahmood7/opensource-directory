# Private Evidence Ledger

Build these notes before drafting, then translate verified entries into the live
`evidenceManifest` object. Keep excerpts and the ledger out of public prose.

```md
# Candidate

- Name:
- Canonical GitHub repository:
- Official website/docs:
- Archived: false/uncertain
- Stars and access timestamp:
- Latest commit and access timestamp:

# Sources (3–10)

| URL | Kind                                                             | Accessed at | Fetchable? |
| --- | ---------------------------------------------------------------- | ----------- | ---------- |
|     | repository/readme/documentation/license/release/security/website |             |            |

# Reader task

- Intended reader:
- Input or starting state:
- Action:
- Observable outcome:

# Claims (5–40)

| Exact claim used in article | Cited source URL | Exact supporting excerpt |
| --------------------------- | ---------------- | ------------------------ |
|                             |                  |                          |

# Technical excerpts (1–12)

| Exact fenced block | Official source URL | Source location |
| ------------------ | ------------------- | --------------- |
|                    |                     |                 |

# Repository evidence

- URL:
- Stars:
- Latest commit ISO datetime:
- Archived: false

# License evidence

- Identifier:
- Official source URL:

# Release evidence

- Status: verified/no-releases
- Latest tag and published ISO datetime, when verified:
- Official releases URL:

# Exclusions

- Uncertain claims omitted:
- Checks unavailable:
```

Every evidence URL referenced by a claim, technical excerpt, repository, license, or
release record must also appear in `sources`. Article claim text must match the
manifest claim, the article must cite its source URL, and the supporting excerpt must
exist in the server-fetched source.

Do not submit an uncertain field as certain. If required evidence cannot be obtained,
skip the candidate.
