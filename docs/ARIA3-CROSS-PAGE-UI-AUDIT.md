# ARIA 3.0 — cross-page UI quality audit (implementation branch)

**Scope:** 16 public HTML pages identified from the homepage navigation and workforce intelligence links, plus the shared cosmic theme and navigation. Source-level inspection, not a visual browser/device QA pass. **Status:** CSS baseline implemented in this branch; functional and visual regression testing still required. **Production:** unchanged.

## Page-level audit and risk
| Page | Observed source-level concern | Applied baseline |
| --- | --- | --- |
| index.html | Hero, educational cards, navigation, mixed CTA treatments | Responsive controls, keyboard focus, overflow |
| guided-tour.html | Multi-step guided buttons and content | Focus, disabled states, touch targets |
| technology-explained.html | Long educational sections and interactive inputs | Legible controls and overflow |
| case-study.html | Card-heavy information layout | Shared surface and text overflow baseline |
| transparency.html | Dense validation evidence and links | Tables, code blocks and focus |
| assess-agents.html | Form controls and multiple actions | Labels, inputs, buttons |
| business-value.html | Multi-field calculator | Field sizing, mobile font sizing |
| collaborate.html | Long explanatory content | Text wrapping, consistent focus |
| explore.html | Exploration cards and links | Content overflow, focus |
| workspace.html | Dense agent forms and many actions; highest risk of accidental destructive emphasis | Field spacing, button hierarchy baseline, destructive class support |
| mission-control.html | Dense operational controls | Focus, touch targets, disabled states |
| strategy.html | Independent inline light-theme styles and form elements | Cosmic-scoped shared form baseline; review page-specific contrast |
| hr-leadership-cases.html | Multiple interactive case controls | Consistent controls and keyboard states |
| governance-lab.html | Multiple case controls | Consistent controls and keyboard states |
| workforce-assessment.html | Assessment interactions | Field legibility and touch targets |
| workforce-intelligence.html | Simulator and planner with dense input groups | Responsive inputs, table overflow, focus |

## Changes implemented
- Added `aria-workspace-quality.css` and loaded it from all 16 pages.
- Scoped rules to `body.aria-cosmic` to avoid altering unrelated layouts.
- Normalized labels, field height, input contrast, focus indicators, button sizing, disabled and invalid states, horizontal overflow and mobile input font sizing.
- Added visually distinct destructive-action styling for explicit semantic classes / data-action attributes.
- Reduced motion for users requesting it.
- No JS, scoring logic, storage, auth, navigation behavior or published production assets changed.

## Unresolved issues / validation gates
1. **Screenshot-specific defect:** the screenshot's “Remove agent” and “Reporting role / accountable leader” strings were not found literally in `workspace.html`; they may be generated elsewhere. Locate the component at runtime and verify action separation and confirmation behavior. CSS alone does not add a deletion confirmation.
2. **Contrast:** verify labels, placeholder, alert, primary, secondary and danger controls on every page, including the strategy page's inline styles.
3. **Responsive:** test at 320, 375, 768, 1024 and 1440 px; confirm mobile navigation, keyboard and safe-area behavior.
4. **Functional:** test every form submission, validation, local persistence, reset, removal, simulation output, and link. No browser runs were performed as part of this source-only audit.
5. **Accessibility:** automated WCAG audit plus keyboard-only and screen-reader review.
6. **Cinematic experience:** first-visit journey and page transitions require a separate visual acceptance pass against the approved ARIA 3.0 specification; these CSS changes do not certify it.
7. **Release gate:** do not merge or deploy until review and explicit founder authorization.

The original screenshot demonstrates weak destructive-action hierarchy; it does not establish that every page has the same defect. The source-level changes are preventive consistency improvements, not a verified complete visual redesign.

## Follow-up remediation (PR #19, 23 December 2026)

- Implemented the approved **mobile bottom navigation** at widths up to 700px using five visible primary destinations, safe-area padding and a fixed bottom bar. The desktop header remains. **Browser behavior unverified**; test at 320, 375, 768, 1024 and 1440 px.
- Existing homepage script already offers role-based entry choices including **I am new to AI → guided tour**, and a separate advanced workspace entry. This was **source-verified only**; no first-visit usability study completed.
- Added `tests/ui-contract.test.mjs` static assertions for 16 shared stylesheet links, mobile nav CSS, onboarding links, focus and reduced motion. Run `node --test tests/ui-contract.test.mjs` (Node 24). The test has **not been executed** in this session; green CI is not claimed.
- Added `docs/AGENT-WORKLOAD-MEASUREMENT-PROTOCOL.md` to distinguish empirical task difficulty, p90/p95, resource use, reviewed quality and hard governance gates from illustrative workload bands.

### Explicitly unresolved

1. **Agent configuration screenshot:** original field and remove-button labels were not found in the inspected static workspace HTML; locate the exact rendering source and test confirmation semantics. Do not mark as fixed merely because shared CSS exists.
2. **Visual acceptance:** no local browser access to this GitHub branch was available. Contrast, mobile safe areas, input widths, clipping, focus, and cinematic transitions remain unverified.
3. **Functional acceptance:** run existing Playwright and Node suites, check failed CI, and inspect browser console before merging.
4. **No deployment:** keep PR #19 draft; require explicit founder approval to merge/deploy.

## CI triage and nonproduction preview (follow-up)

Observed at commit `0cac496da60b5adb744bcf3155216f148475e808`:
- **Passed:** ARIA byte-integrity regression, Product quality smoke checks, Governance Lab quality.
- **Failed:** ARIA site regression (published-evidence text assertions); ARIA visual layout checks (shared theme/footer checks, offline receipt fixture rejects new CSS, and missing footer-logo selector).
- **Fixed in branch:** `tests/receipt-panel.mjs` now explicitly allows `aria-workspace-quality.css` in its controlled offline fixture. Do not infer that the other visual failures are fixed.
- **Added:** `.github/workflows/aria-pr19-offline-preview.yml` — **manual dispatch only**, packages an offline static site ZIP as a GitHub Actions artifact. This does not publish a website or deploy a service. No run has been requested.
- **Pending:** inspect current CI run outcomes; resolve footer/theme and evidence-text regressions without modifying factual validation claims; review all page console errors; check exact agent removal source and confirmation semantics.

To view the offline preview after the manual workflow runs: download the `aria-pr19-offline-preview` artifact, unzip, run `python -m http.server 8000` inside the extracted folder, and open `http://localhost:8000`. Localhost is not a public deployment. Check the actual UI in a browser before any release decision.
