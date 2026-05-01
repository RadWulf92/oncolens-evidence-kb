# OncoLens Evidence KB

A static, visual knowledge base for trial-backed ORR, median PFS, median OS, and DOR across major solid tumour subtypes and treatment settings.

Live trials-only site: https://radwulf92.github.io/oncolens-evidence-kb/

Separate thoracic real-world atlas: https://radwulf92.github.io/oncolens-evidence-kb/thoracic/

Open `index.html` in a browser. No build step is required.

## Edit The Dataset

Evidence records live in `data.js`, `data-extra.js`, and the pan-solid-tumour expansion file `data-solid.js`. PubMed-specific reference links are enforced in `pubmed-overrides.js`.
FDA, EMA, and NICE approval badges live in `regulatory.js` and were checked against official agency/HTA sources on 1 May 2026.

The thoracic real-world atlas is a separate static app under `thoracic/`. It reuses the thoracic trial backbone from the root app, then adds curated real-world, registry, access-program, external-control, and selected prospective rare-thoracic datasets in `thoracic/thoracic-rwe.js`.

Each record includes:

- `cancer`, `disease`, `subtype`, `biomarker`, and `line`
- `regimen`, `trial`, `phase`, `population`, and `n`
- `orr`, `pfs`, and `os` numeric values for visual bars
- `orrText`, `pfsText`, and `osText` for exact display text
- `ref`, which points to a keyed entry in `REFERENCES`
- `note`, for caveats such as immature OS, single-arm data, or subgroup context
- an optional regulatory badge layer keyed by record `id`

Use `null` for numeric endpoints that are not reached, not estimable, not applicable, or not reported.

## Scope Note

This is an educational evidence browser, not a treatment guideline or medical advice. It is seeded with high-impact trial and regulatory-label sources and is designed so additional local guideline lines, rare subtypes, and real-world cohorts can be added row by row.

The expansion passes added curative-intent/adjuvant settings, unresectable stage III disease, rare molecular targets, later-line disease, and a broad solid-tumour evidence layer spanning breast, GI, hepatobiliary, GU, GYN, head and neck, endocrine, sarcoma/GIST, CNS, neuroendocrine, mesothelioma, skin, and tumour-agnostic settings.
