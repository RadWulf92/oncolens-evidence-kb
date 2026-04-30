# OncoLens Evidence KB

A static, visual knowledge base for trial-backed ORR, median PFS, and median OS across lung cancer, melanoma, and renal cell carcinoma subtypes.

Live site: https://radwulf92.github.io/oncolens-evidence-kb/

Open `index.html` in a browser. No build step is required.

## Edit The Dataset

Evidence records live in `data.js` and the verified expansion file `data-extra.js`. PubMed-specific reference links are enforced in `pubmed-overrides.js`.

Each record includes:

- `cancer`, `disease`, `subtype`, `biomarker`, and `line`
- `regimen`, `trial`, `phase`, `population`, and `n`
- `orr`, `pfs`, and `os` numeric values for visual bars
- `orrText`, `pfsText`, and `osText` for exact display text
- `ref`, which points to a keyed entry in `REFERENCES`
- `note`, for caveats such as immature OS, single-arm data, or subgroup context

Use `null` for numeric endpoints that are not reached, not estimable, not applicable, or not reported.

## Scope Note

This is an educational evidence browser, not a treatment guideline or medical advice. It is seeded with high-impact trial and regulatory-label sources and is designed so additional local guideline lines, rare subtypes, and real-world cohorts can be added row by row.

The first expansion pass added curative-intent/adjuvant settings, unresectable stage III disease, rare NSCLC fusions and mutations, later-line SCLC, melanoma adjuvant/neoadjuvant and post-PD-1 options, and adjuvant/later-line/non-clear-cell RCC.
