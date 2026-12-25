# ARIA 4.0 — Whole-site simplification audit and migration map

**Status:** development branch only; no merge, deployment, production preview, or browser verification. The shared navigation refactor affects every page loading `aria-site-nav.js` and `aria-site-nav.css`. Other legacy page-specific styles and duplicate navigations still require audit and removal before release.

## Current inventory (GitHub main tree, 25 root HTML pages)
- **Home:** index.html.
- **Learn:** guided-tour.html, technology-explained.html, aria-explore.html, explore.html, case-study.html.
- **Assess:** assess-agents.html, workforce-assessment.html, workforce-intelligence.html, agent-network.html.
- **Plan & Govern:** business-value.html, strategy.html, governance-lab.html, hr-leadership-cases.html, hr.html.
- **Transparency:** transparency.html, collaborate.html, agent-connector.html, agent-access.html.
- **Advanced tools:** workspace.html, founder-command-centre.html, mission-control.html, studio.html, operations.html, pilot.html.

No page has been removed, renamed, or redirected. All 25 remain discoverable via the shared menu, subject to individual page loading the shared navigation script. Existing A2A, audit, receipts, simulations, worker and governance code is untouched.

## User journeys
1. First-time visitor → Home → guided example → Learn / Assess → next action.
2. Business leader → Plan & Govern → strategy simulation → governance cases → limitations.
3. HR reviewer → Assess → workforce assessment → evidence / Transparency.
4. Technical reviewer → Menu → Advanced workspace / governance lab / agent connector → evidence.
5. Independent reviewer → Transparency → end-to-end schematic → documentation → collaboration.

## Implemented in this branch
- Replaced legacy shared HUD CSS with one maintainable stylesheet, including mobile safe-area, focus states, accessible tap targets, scroll offsets and reduced-motion behavior.
- Replaced shared navigation script with five desktop destinations and three mobile dock destinations; all secondary pages accessible from one menu.
- Added first-time explanation and four plain-language starting choices on the homepage; added a Transparency shortcut to the existing six-step trust flow.
- No paid dependency, runtime A2A changes or production security claims.

## Release blockers and validation plan
- Check all 25 pages for shared asset inclusion and functioning navigation; eliminate any conflicting page-local header, dock, and CSS.
- Check at 320, 375, 390, 768, 1024, 1440 px: no horizontal overflow, no clipped labels, no overlays obscuring content, safe-area padding.
- Verify keyboard tab order, Escape-to-close, visible focus, accessible menu labels, screen-reader landmarks, touch targets, reduced motion.
- Verify every original workflow, route, tool and form still works; test deep links to #trust-authorization and existing anchors.
- Run site regression, product smoke, mobile-footer, layout, leader-journey, security and offline P6 contract suites on the exact PR head. Historical CI passes do not count as new validation.
- Create a nonproduction preview artifact from the branch and inspect actual rendered screenshots before founder approval.
- Do not merge or deploy until explicit authorization. P6 remains partially verified and live test consent is consumed.
