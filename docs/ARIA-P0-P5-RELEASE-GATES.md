# ARIA P0–P5 delivery and release gates

Updated: 2026-12-21. ARIA is an experimental, synthetic-data-only learning project. No spending or paid infrastructure is authorized.

| Phase | Deliverable | Evidence / gate | Status |
|---|---|---|---|
| P0 — Reliability | Repair outdated website regression checks, verify current CI, review live desktop/mobile and endpoints | GitHub Actions passing, browser walkthrough on all nine pages, endpoint checks without credentials | **In progress**: regression tests updated; CI queued; live checks not established |
| P1 — Workforce intelligence | Explainable overlap, capacity, permissions and human oversight | Deterministic contract tests; independent review of thresholds and false positives | **In progress**: contract tests added; methodology not independently validated |
| P2 — Executive decision experience | One clear synthetic scenario, visual findings, limitations and actionable recommendations | Tested desktop/mobile flow and user comprehension | **Not complete** |
| P3 — Independent validation | Five external reviewers assess fictional scenarios | Consent-based feedback and documented findings, no private employer data | **Not complete**; cannot be represented as independently validated without real reviewers |
| P4 — A2A and ecosystem readiness | Validate synthetic interoperability fixtures and safe participation | Independently supplied fixture hashes, no secrets, no binding agent actions | **Not complete**; synthetic byte tests are not interoperability certification |
| P5 — Pilot release | Controlled, publicly documented synthetic-data pilot | P0–P4 gates pass, privacy/limits documented, release note and rollback path | **Blocked on prior gates** |

## Release rules

- Never claim independent validation from tests written by the project itself.
- Do not infer real cost savings or workforce decisions from fictional input.
- Do not submit live employee data, client records, secrets or credentials.
- No external publication, outreach, binding agreement, or new paid service without explicit approval.
- The site is not a verified enterprise-ready AI governance product.
- Record every test failure, limitation and release decision in GitHub.

## Current implementation evidence

- [Site regression tests](../tests/aria-site-regression.test.mjs)
- [Workforce contract tests](../tests/aria-workforce-contract.test.mjs)
- [CI workflow](../.github/workflows/aria-site-regression.yml)
- [Technical validation history](TECHNICAL-VALIDATION-HISTORY.md)

## Next verified checkpoints

1. Wait for GitHub Actions; inspect and fix any failed tests.
2. Execute actual desktop and mobile browser workflows, including form errors and keyboard navigation.
3. Check public endpoint behavior with non-sensitive synthetic requests.
4. Validate engine methodology against independent fictional benchmark cases.
5. Obtain five external reviewers before labeling P3 complete.
6. Reassess P4 and P5 only after evidence is available.
