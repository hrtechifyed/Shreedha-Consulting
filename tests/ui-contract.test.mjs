// ARIA 3.0 static UI contracts. Run: node --test tests/ui-contract.test.mjs
// These checks are NOT substitutes for browser, keyboard or screen-reader QA.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const pages=['index.html','guided-tour.html','technology-explained.html','case-study.html','transparency.html','assess-agents.html','business-value.html','collaborate.html','explore.html','workspace.html','mission-control.html','strategy.html','hr-leadership-cases.html','governance-lab.html','workforce-assessment.html','workforce-intelligence.html','enterprise-workflow.html'];
test('all audited pages load the shared UI quality layer',()=>{
 for(const page of pages)assert.match(read(page),/aria-workspace-quality\.css/,page);
});
test('shared layer retains keyboard focus, mobile sizing and reduced-motion support',()=>{
 const css=read('aria-workspace-quality.css');
 for(const fragment of [':focus-visible','max-width:680px','prefers-reduced-motion:reduce','aria-invalid=true'])assert.ok(css.includes(fragment),fragment);
});
test('mobile navigation is anchored to bottom and accounts for safe area',()=>{
 const css=read('aria-site-nav.css');
 assert.match(css,/aria-mobile-bottom-dock/);
 assert.match(css,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(css,/env\(safe-area-inset-bottom/);
});
test('first-time journey retains a guided entry and advanced opt-in',()=>{
 const js=read('aria-product-experience.js');
 assert.match(js,/Where would you like to start/);
 assert.match(js,/guided-tour\.html/);
 assert.match(js,/workspace\.html/);
});
test('workload protocol explicitly rejects unsupported global standards',()=>{
 const doc=read('docs/AGENT-WORKLOAD-MEASUREMENT-PROTOCOL.md');
 assert.match(doc,/not.*accepted industry standard/i);
 assert.match(doc,/p90 and p95/i);
 assert.match(doc,/permission.*approval/i);
});

test('homepage invites review without claiming pilot completion',()=>{
 const html=read('index.html');
 assert.match(html,/aria-review-invitation/);
 assert.match(html,/Five consenting human pilot attempts and a separate independent HR\/OD review are being sought; qualifying completion evidence remains unverified/);
 assert.match(html,/assess-agents\.html\?mode=example/);
 assert.match(html,/collaborate\.html/);
});
test('validation status keeps P6 partial and human pilot unverified',()=>{
 const doc=read('docs/ARIA-PILOT-AND-VALIDATION-STATUS.md');
 assert.match(doc,/partially verified/i);
 assert.match(doc,/five consenting human pilot attempts/i);
 assert.match(doc,/out of scope for this iteration/i);
});
