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
 const css=read('leadership.css'),html=read('legacy-explore.html');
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
 assert.match(nav,/Business value/);assert.match(nav,/Assess/);assert.match(nav,/Explore ARIA/);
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

test('simplified home follows Discover, Experience, Understand, Trust, Participate; archive remains reachable',()=>{
 const home=read('index.html');
 const ids=['discover','experience','understand','trust','participate'];
 const positions=ids.map(id=>home.indexOf('id="'+id+'"'));
 assert.ok(positions.every(x=>x>=0));assert.deepEqual(positions,[...positions].sort((a,b)=>a-b));
 assert.match(home,/id="aria42-sim"/);
 assert.match(home,/Illustrative scenarios only; no real agents or permissions are controlled/);
 assert.match(home,/not a certified production system/);
 assert.match(home,/Read evidence and limitations/);assert.match(home,/legacy-explore\.html/);
 assert.match(home,/Shreedha-Consulting\/issues\/17/);
 assert.match(home,/GitHub feedback is public/);
});
test('planner sliders have explicit associated labels separate from labelable outputs',()=>{
 const page=read('workforce-intelligence.html');
 for(const [id,out] of [['units','units-value'],['realization','real-value']]){
  assert.match(page,new RegExp('<label for="'+id+'">[^<]+</label> *<output id="'+out+'" for="'+id+'"></output><input[^>]+id="'+id+'"'));
 }
});
