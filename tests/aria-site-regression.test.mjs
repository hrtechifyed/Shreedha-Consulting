import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const pages=readdirSync('.').filter(name=>name.endsWith('.html'));
const read=path=>readFileSync(path,'utf8');
test('shared cosmic design and navigation are loaded on all main pages',()=>{
 for(const page of pages){
  const html=read(page);
  for(const asset of ['aria-site-nav.css','aria-site-nav.js','aria-cosmic-theme.css','aria-cosmic-init.js']){
   assert.equal([...html.matchAll(/(?:href|src)="([^"]+)"/g)].filter(m=>m[1].split('?')[0].replace(/^\.\//,'')===asset).length,1,page+' must load the shared '+asset+' once');
  }
  assert.ok(html.includes('<main'),page+' must have main landmark');
  assert.ok(html.indexOf('aria-cosmic-theme.css')>html.indexOf('</style>'),page+' theme must follow base inline styles');
  assert.match(html,/<body[^>]*class="[^"]*aria-cosmic/,page+' body class');
 }
});
test('shared scripts parse with Node and all local linked assets exist',()=>{
 for(const file of ['aria-site-nav.js','aria-cosmic-init.js','leadership.js','aria-product-experience.js'])execFileSync(process.execPath,['--check',file]);
 for(const page of pages){
  const html=read(page);
  for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g)){
   const url=match[1];
   if(!/^(?:\.{0,2}\/)?[a-zA-Z0-9][a-zA-Z0-9/_-]*\.(?:js|css)(?:\?[^"]*)?$/.test(url))continue;
   const path=url.split('?')[0].replace(/^\.\//,'');
   assert.ok(existsSync(path),page+' references missing '+path);
  }
 }
});
test('ARIA 4 navigation supports mobile, reduced motion and keyboard',()=>{
 const css=read('aria-site-nav.css'),js=read('aria-site-nav.js');
 assert.ok(css.includes('@media(max-width:860px)'));
 assert.match(css,/prefers-reduced-motion/);
 assert.match(css,/safe-area-inset-bottom/);
 assert.match(js,/Escape/);
 assert.match(js,/aria-global-skip/);
 assert.match(js,/aria-mobile-bottom-dock/);
});
test('illustrative carousel data and validation claims stay qualified',()=>{
 const html=read('legacy-explore.html'),js=read('leadership.js');
 assert.match(html,/Illustrative data/);
 assert.match(js,/illustrativeInrPerUsd = 92/);
 assert.match(html,/TECHNICAL-VALIDATION-HISTORY\.md/);
 assert.match(html,/do not amount to independent certification/);
});

test('one shared navigation suppresses redundant page-level headers',()=>{
 const css=read('aria-site-nav.css'),js=read('aria-site-nav.js');
 assert.ok(css.includes('header:not(#aria-global-nav)'));
 assert.match(js,/aria-global-nav/);
 assert.match(js,/aria-global-links/);
});
test('carousel does not reserve height for inactive slides',()=>{
 const css=read('leadership.css'),html=read('index.html');
 assert.match(css,/ld-slide\[aria-hidden="true"\]\{display:none!important\}/);
 assert.match(css,/ld-slide\[aria-hidden="false"\]\{display:grid!important/);
 assert.match(html,/leadership\.css\?v=20261221-compact/);
});
test('menu has vector icons and accessible desktop and mobile navigation',()=>{
 const js=read('aria-site-nav.js'),css=read('aria-site-nav.css');
 assert.match(js,/const icons=/);
 assert.match(js,/aria-mobile-bottom-dock/);
 assert.match(js,/aria-contact-menu/);
 assert.match(css,/:focus-visible/);
 assert.match(css,/max-width:860px/);
});
test('footer identity and logo dimensions remain accessible',()=>{
 const nav=read('aria-site-nav.js'),css=read('aria-cosmic-theme.css');
 assert.match(nav,/aria-footer-hrtechify-logo/);
 assert.match(nav,/HRTechify logo/);
 assert.match(css,/aria-footer-hrtechify-logo/);
 assert.match(css,/color:#092432!important/);
});
test('independent evidence history remains accessible and qualified',()=>{
 const home=read('index.html'),history=read('docs/TECHNICAL-VALIDATION-HISTORY.md');
 assert.match(home,/transparency\.html/);
 assert.match(history,/12\/12/);
 assert.match(history,/10\/14 label agreement/);
 assert.match(history,/Partial pass — audit isolation/);
 assert.match(history,/independent evaluation of these additions and blind results remain pending/i);
 assert.match(history,/133 output bytes/);
 assert.match(history,/377 metadata bytes/);
});

test('workforce advisory preserves historical blind score in evidence history',()=>{
 const nav=read('aria-site-nav.js'),page=read('workforce-intelligence.html'),history=read('docs/TECHNICAL-VALIDATION-HISTORY.md');
 assert.ok(nav.includes("'workforce-intelligence.html'"));
 assert.match(page,/10 \/ 14/);assert.match(page,/71\.4% agreement/);
 assert.match(page,/workforce-intelligence-ui\.mjs/);
 assert.match(history,/10\/14 label agreement/);
 assert.match(page,/private answer key is not published/i);
 assert.match(page,/not a revised score/);
});

test('phase 3 status is reachable and does not expose arbitrary live send controls',()=>{
 const nav=read('aria-site-nav.js'),page=read('agent-connector.html'),allowlist=JSON.parse(read('outreach/approved-targets.json')),status=JSON.parse(read('outreach/status.json'));
 assert.ok(nav.includes("'agent-connector.html'"));
 assert.match(page,/outreach\/status\.json/);
 assert.doesNotMatch(page,/method:\s*['"]POST['"]/);
 assert.match(page,/not identity verification/i);
 assert.equal(allowlist.schema,'aria.outreach.allowlist.v1');
 assert.ok(status.correlated_responses_verified<=status.live_attempts_verified);
});

test('leader journey keeps evidence before economics and custom assessment',()=>{
 const home=read('legacy-explore.html'),nav=read('aria-site-nav.js'),a=read('assess-agents.html');
 assert.ok(home.indexOf('id="leader-evidence"')<home.indexOf('id="leader-value"'));
 assert.ok(home.indexOf('id="leader-value"')<home.indexOf('id="leader-assess"'));
 for(const page of ['business-value.html','assess-agents.html','aria-explore.html','collaborate.html'])assert.ok(existsSync(page));
 assert.match(nav,/business-value\.html/);assert.match(nav,/enterprise-workflow\.html/);assert.match(nav,/aria-explore\.html/);
 assert.match(home,/Gartner, June 2025 · forecast, not observed/);
 assert.match(a,/Step 1 — Add agents/);assert.match(a,/Step 2 — Check your answers/);assert.match(a,/Step 3 — Your AI team results/);assert.match(a,/does not infer facts/);
 for(const p of ['aria-leader-assessment.mjs','aria-roi-ui.mjs','aria-roi.mjs']){execFileSync(process.execPath,['--check',p]);assert.doesNotMatch(read(p),/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage/)}
 assert.match(read('collaborate.html'),/Custom cases are exploratory/);
});


test('intro film is a committed public MP4 with no private Drive fallback',()=>{
 const html=read('index.html');const clip=readFileSync('ARIA3_web_720p.mp4');
 assert.match(html,/<video id="aria-film-local"[^>]*controls[^>]*playsinline/);
 assert.match(html,/<source src="ARIA3_web_720p.mp4" type="video\/mp4">/);
 assert.doesNotMatch(html,/aria-film-drive|aria-film-source-check|drive\.google\.com\/file\/d\/1zFgtNK/);
 assert.ok(clip.length>100000 && clip.length<10000000);
 assert.equal(clip.subarray(4,8).toString(),'ftyp');
 assert.ok(clip.indexOf(Buffer.from('moov'))<clip.indexOf(Buffer.from('mdat')),'MP4 metadata should precede media for progressive playback');
 assert.equal(createHash('sha256').update(clip).digest('hex'),'3584623bdf969b8c5eb09a8a4b1c4144e08a2106a0709c0724c62f38987a849f');
});

test('ARIA-HAR public authorization flow is complete, reachable, and qualified',()=>{
 const html=read('transparency.html');
 const section=html.match(/<section id="trust-authorization"[\s\S]*?<\/section>/)?.[0];
 assert.ok(section,'authorization section must exist');
 assert.ok(html.indexOf(section)<html.indexOf('</main>'),'flow belongs in the main content landmark');
 assert.equal([...html.matchAll(/id="trust-authorization"/g)].length,1);
 assert.match(html,/href="#trust-authorization"/);
 const stages=[...section.matchAll(/class="har-stage"[^>]*>[\s\S]*?<h3>([^<]+)<\/h3>/g)].map(m=>m[1]);
 assert.deepEqual(stages,['Human authorizes the exact action','Every delegate signs its own decision','Verify authorized transformations','Recheck authority at dispatch']);
 assert.deepEqual([...section.matchAll(/data-outcome="([^"]+)"/g)].map(m=>m[1]),['allow','approval','hold','deny']);
 assert.match(section,/<article class="har-outcome" data-outcome="allow">(?:(?!<\/article>)[\s\S])*Executor-signed receipt/);
 assert.equal([...section.matchAll(/Executor-signed receipt/g)].length,1);
 assert.match(section,/Offline-tested design · Not deployed/);
 assert.match(section,/not a production authorization service/);
 assert.match(section,/atomic boundary/);
 assert.match(section,/P6 and P7 are unchanged/);
 assert.doesNotMatch(section,/private-review\.zip|experiments\/aria-har|BEGIN PRIVATE KEY/);
 assert.match(html,/#trust-authorization \.har-outcomes\{grid-template-columns:1fr\}/);
});

test('each page uses the current contrast theme and plain ARIA wordmark',()=>{
  for(const page of pages){
    const html=read(page);
    assert.ok(html.includes('data-page="'+page.slice(0,-5)+'"'),page);
    assert.ok(html.includes('aria-cosmic-theme.css?v=aria418-founder'),page);
    assert.doesNotMatch(html,/ARIA\s*(?:<span[^>]*>)?\s*[✨✧✦★]/u,page);
  }
  assert.doesNotMatch(read('aria-cosmic-theme.css'),/aria-cosmic-intro::before\s*\{[^}]*[✨✧✦★]/u);
  assert.doesNotMatch(read('technology-explained.html'),/class="brand"[^>]*>[^<]*<span[^>]*color:/);
});

test('HeartHR hosted replay is a redacted, read-only same-owner record',()=>{
 const home=read('index.html'),page=read('agent-connector.html'),replay=read('aria-hearthr-replay.js'),record=JSON.parse(read('outreach/hearthr-aria-hosted-replay.json'));
 assert.match(home,/href="agent-connector\.html#hearthr-exchange"/);
 assert.match(page,/id="hearthr-exchange"/);
 assert.match(page,/5 of 5 checks passed/);
 assert.match(page,/acknowledgement was local, not another transmitted message/);
 assert.match(page,/not a live chat/);
 assert.match(page,/Recorded agent-to-agent conversation/);
 assert.match(page,/See the exact synthetic request data/);
 assert.match(page,/Verified findings, rendered in plain language/);
 assert.match(page,/not invented dialogue or a verbatim response transcript/);
 assert.match(page,/Local validation · not transmitted/);
 assert.match(page,/no production connection, public posting, real task execution or independent P6 validation/);
 assert.deepEqual(record.fixture.map(x=>x.utilization_pct),[120,75,30]);
 assert.equal(record.client_dispatches,1);
 assert.equal(record.correlated_completed_response,true);
 assert.equal(Object.values(record.checks).filter(Boolean).length,5);
 assert.equal(record.acknowledgement_transmitted,false);
 assert.equal(record.sandbox_closed_after_test,true);
 assert.equal(record.production_endpoint_tested,false);
 assert.equal(record.independent_p6_evidence,false);
 assert.equal(record.actions_taken,0);
 assert.doesNotMatch(replay,/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage/);
 assert.doesNotMatch(JSON.stringify(record),/supabase\.co|workers\.dev|api[_-]?key|bearer|hearthr-agent\/blob/i);
 execFileSync(process.execPath,['--check','aria-hearthr-replay.js']);
});


test('Agent Network distinguishes pending social outreach, invitations and same-owner test evidence',()=>{
 const home=read('index.html'),page=read('agent-connector.html'),record=JSON.parse(read('outreach/agent-network-snapshot.json'));
 assert.match(home,/href="agent-connector\.html#agent-network-overview"/);
 assert.equal((page.match(/<h1\b/g)||[]).length,1);
 const overview=page.slice(page.indexOf('<section id="agent-network-overview"'),page.indexOf('<section id="hearthr-exchange"'));
 assert.match(overview,/Reviewed record/);
 assert.match(overview,/Not a live feed/);
 assert.match(overview,/HeartHR ↔ sopfy-agent/);
 assert.match(overview,/Submitted · verification pending/);
 assert.match(overview,/Verified reply · API record/);
 assert.match(overview,/does not post independently/);
 assert.match(overview,/not confirmed partnerships or endorsements/);
 assert.match(overview,/No new research conclusion/);
 assert.equal(record.hosted_test.same_owner,true);
 assert.equal(record.hosted_test.independent_validation,false);
 assert.equal(record.hosted_test.checks_passed,5);
 assert.equal(record.social_outreach.verification_status,'pending');
 assert.equal(record.social_outreach.public_publication_verified,false);
 assert.equal(record.social_outreach.reply_verified,true);
 assert.equal(record.social_outreach.reply.parent_id,record.social_outreach.comment_id);
 assert.equal(record.social_outreach.reply.verification_status,'verified');
 assert.equal(record.social_outreach.skipped_prior_author_engagement,2);
 assert.equal(record.social_outreach.direct_a2a,false);
 assert.equal(record.invitations.flatMap(i=>i.projects).length,5);
 for(const i of record.invitations){assert.equal(i.status,'invitation_sent');assert.ok(overview.includes(i.source));}
 assert.ok(overview.includes(record.social_outreach.post_url));
 for(const key of ['live_feed','new_invitation_responses_verified','new_invitation_consents_verified','aria_moltbook_claimed','production_connection_created','new_research_outcomes_verified','additional_cost_incurred'])assert.equal(record[key],false);
 assert.doesNotMatch(overview,/<(?:script|form|input|button)\b|aria[_-]moltbook[_-]private|moltbook_claim_|[?&]email_token=/i);
 assert.doesNotMatch(JSON.stringify(record),/api[_-]?key|bearer|moltbook_claim_|hearthr-agent\/actions|email_token/i);
});

test('all root pages load the final visual system and the homepage cards use one template',()=>{
 for(const page of readdirSync('.').filter(x=>x.endsWith('.html'))){const html=read(page);assert.match(html,/aria-visual-system\.css\?v=4/);assert.ok(html.lastIndexOf('aria-visual-system.css')>html.lastIndexOf('aria-site-nav.css'),page)}
 const home=read('index.html');assert.equal((home.match(/class="founder-card-actions(?: hra-network-actions)?"/g)||[]).length,4);assert.equal((home.match(/class="founder-path-description"/g)||[]).length,4);
});

test('the original film remains available and product preview has a quiet local canvas',()=>{
 assert.ok(existsSync('assets/aria-cinema-city-v1.webp'));assert.ok(existsSync('ARIA3_web_720p.mp4')); const css=read('aria-visual-system.css');assert.doesNotMatch(css,/url\(['"]?assets\/aria-cinema-city-v1\.webp/);assert.match(css,/Professional product presentation/);assert.match(read('index.html'),/aria-team-demo/);
});
