# Architecture Source of Truth

VedaOps implementation lives in this repo.

The architectural source of truth lives in:
`C:\dev\v-ecosystem-docs`

Code in this repo must implement that authority.
Code in this repo must not silently redefine architecture.

If a gap is found:
- identify it
- classify it
- route it back to the authority docs intentionally

This repository may contain implementation roadmap and control-layer documents.
Those documents govern execution in this repo.
They do not replace the architecture authority in `C:\dev\v-ecosystem-docs`.

## Audit and History Docs

The `audit/` folders inside `C:\dev\v-ecosystem-docs` are historical validation artifacts.
They record how the architecture was reviewed and corrected — not what the current architecture is.

When audit commentary and current authority docs differ, the current authority docs win.
Do not treat audit findings, gap summaries, or pre-code notes as live implementation requirements
once the relevant corrections have been applied to the actual authority docs.
