# ARIA 3.0 — Implementation preparation (NOT APPROVED FOR DEPLOYMENT)

Status: Design approved; implementation planning only. Branch: `feature/aria-3-experience-preparation`. This document is not evidence that any ARIA 3.0 feature has been implemented or validated.

## Release authorization boundary
- No merge to the GitHub Pages publishing branch, deployment, public preview, external outreach, agent test, or paid service without the founder's separate explicit authorization.
- Preserve the existing public site, routes, capability behavior, source evidence, independent review history, transparency content, copyright, and original HRTechify logo.
- Zero additional spend; prefer static HTML/CSS/JS and existing repository tooling. No new paid dependencies or credentials.
- Work in reviewable increments on a non-publishing branch. Keep rollout reversible.

## Current code baseline (inspected 2026-12-23)
- `index.html`: existing cinematic media, guided-tour entry, business value, assessments, and links.
- `aria-site-nav.js`: dynamically injects a shared top navigation, currently includes Home, Business Value, Assess Agents, Explore ARIA, and Transparency.
- `aria-site-nav.css`: fixed top navigation with multiple mobile overrides; current mobile UX requires consolidation, not additive patches.
- `transparency.html`: dedicated Transparency & Independent Review page; maintain source citations and evidence distinctions.
- Existing linked destinations include `guided-tour.html`, `business-value.html`, `assess-agents.html`, `aria-explore.html`, `workforce-intelligence.html`, `governance-lab.html`, `hr-leadership-cases.html`, `agent-connector.html`, `workspace.html`, and `collaborate.html`. Check route existence and inbound links during implementation; do not assume all are currently healthy.

## Information architecture
1. **Home**: clear purpose, cinematic introduction, primary CTA to first mission, secondary CTA to skip to workspace.
2. **Explore**: guided fictional missions, explainers, Decision Theatre, Decision Replay, business-value discovery.
3. **Workspace**: assessments, role/workload/authority reviews, business analysis, simulator and advanced tools. Clean professional light theme by default.
4. **More**: accessible drawer/index to Transparency & Independent Review, How ARIA Works, technical cases, collaboration, privacy, permissions and contact.
- On mobile, four persistent bottom destinations (Home, Explore, Workspace, More) with visible labels, safe-area padding, active state, and keyboard/screen-reader support. No fixed-bar overlap. On desktop, corresponding horizontal navigation.
- Transparency remains its own page and is linked contextually from decisions and assessments, not hidden exclusively under More.
- Preserve deep links and legacy URLs via links or explicit redirects only after verification.

## Guided first-visit mission (target ~60–90 seconds, not a hard timer)
State machine: welcome -> meet fictional agents -> present constrained task -> choose allow/block/escalate -> explain rule and human responsibility -> next step.
- Visible Skip introduction, Back, Replay and Exit actions. Returning users may skip intro; user can restart any time.
- Do not collect real employee records. Use synthetic fixed fixtures. No signup.
- Motion should be optional, reduced-motion aware, and never block progress.
- Every state has an explicit accessible title, progress indicator, primary action and recovery path.
- Distinguish visitor choice from ARIA's rule-derived recommendation.

## Decision Theatre / Replay
- First implement a pure deterministic adapter to the existing documented ARIA decision logic; do not duplicate decision rules in the UI.
- Replay changes exactly one scenario variable per step; show before/after inputs, recommendation, explanation, constraints, and relevant evidence.
- Treat missing permissions as fail-closed; human approval is necessary where required but does not replace permissions. Do not infer execution authorization from an illustrative result.
- Explicitly separate **action owner** (business leader and HR jointly for relevant talent decisions), **people process owner** (HR), **execution responsibility**, and **human approval authority**.
- Explain thresholds and source versions. No invented workload thresholds, financial benefits, or validation claims.
- If engine integration cannot be verified, keep the feature labelled a non-operational concept and block release of functional claims.

## Adaptive visual design
- Discover/Explore: midnight navy, mint accents, cinematic but lightweight network visuals.
- Workspace: professional pale background, teal/slate hierarchy, compact data-dense controls.
- Preserve same typography, spacing scale, identity, icon family and navigation semantics across modes.
- Use CSS variables scoped by mode, not unrelated theme files fighting for precedence.
- Preserve the original HRTechify logo in a centered, proportionate footer, brand name 'ARIA by Shreedha Consulting', HRTechify tagline, navigation, and permissions.
- Responsive: 320px mobile through desktop; safe-area insets; no horizontal overflow; touch targets >=44px; reduced motion; accessible focus; WCAG 2.2 AA target.

## Implementation work packages (each with tests and review)
**P1 Shell:** inventory routes/assets/scripts; consolidate shared navigation; implement mobile bottom bar; accessible More drawer; footer and theme tokens; route/deep-link tests.
**P2 Discovery:** purpose-first homepage, skippable motion, guided mission state machine with synthetic fixtures; accessibility and mobile tests.
**P3 Theatre:** deterministic rule adapter, scenario fixtures, replay diff, human-ownership/process-role explanations; unit/regression tests against documented decisions.
**P4 Workspace:** group existing tools without removing them; preserve URLs and assessment behavior; accessible responsive forms and results.
**P5 Evidence:** contextual evidence links, verified-vs-simulated labels, dedicated transparency page retained, review history unchanged.
**P6 Validation:** automated tests, visual mobile/desktop checks, 320/375/390/768/1280px viewport checks, keyboard and screen reader review, broken-link scan, reduced-motion check, data privacy review, regression suite and manual smoke tests.

## Hard acceptance gates
- First-time visitor can state purpose, start mission and reach a meaningful result without technical terminology.
- All primary nav destinations work with pointer, keyboard and touch; back/skip/replay behave correctly.
- No missing or oversized footer logo, nav/content overlap, clipped CTA, hidden active tab or horizontal overflow.
- All legacy capabilities, evidence links, provenance records, and copyright notices remain reachable.
- Synthetic-only default; no unapproved external requests, spending, public posts, or real HR data.
- Replay recommendations match existing documented rules and regression cases; limitations shown.
- CI green, independent manual checks recorded; no claims of external certification without independent evidence.
- Explicit founder approval is recorded before any merge or live publication.

## Suggested file layout (proposal, not created yet)
- `aria3/experience.js` — guided mission state machine
- `aria3/decision-adapter.js` — bridge to existing governance engine
- `aria3/theme.css` — adaptive design tokens and shell
- `aria3/navigation.js` — mobile/desktop accessible navigation
- `aria3/fixtures/` — versioned synthetic mission inputs
- `tests/aria3/` — navigation, accessibility, rule parity, replay, and regression tests

## First engineering task after implementation approval
Map the full repository's actual page/asset dependencies and existing decision-engine entrypoints, then build P1 on this branch. Do not alter default-branch HTML or shared CSS/JS. Submit a draft PR for review, with screenshots and test evidence, without merging.
