# ARIA — Public technical validation history

This is a factual, append-only-by-convention record of technical checks. Git commits and GitHub Actions runs are the primary auditable evidence. A passing synthetic test does **not** validate the external AER1 fixture or a live ARIA deployment.

| Date (UTC) | Scope | Evidence | Result | Limitations |
| --- | --- | --- | --- | --- |
| 2026-12-21 | Synthetic byte-integrity regression introduced | [Test source](../tests/a2a-byte-integrity.test.mjs), [CI workflow](../.github/workflows/aria-byte-regression.yml) | Committed; CI outcome to be checked | Uses synthetic 202-byte payload and synthetic 330-byte metadata. Does not assert the external fixture digest, §3.1 semantic fields, or interoperability compliance. |

## Protocol for future entries

For each change, append the date, fixture provenance (synthetic or independently supplied), exact input byte length, expected SHA-256, observed SHA-256, test command, commit SHA, GitHub Actions run URL, result and unresolved limitations. Never silently rewrite prior failures. Do not publish tokens, credentials or sensitive data.

## External fixture follow-up

The discussion reports a Base64-decoded 202-byte payload and 330-byte §3.1 metadata block. To turn those into *canonical* regression tests, obtain the exact independently approved Base64 and metadata bytes, pin their expected SHA-256 values, and verify them against the source. Until then, synthetic length/digest tests are narrower than external interoperability validation.
