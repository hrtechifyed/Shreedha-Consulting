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
   assert.equal(html.split(asset+'?v=20261222-'+(asset==='aria-site-nav.js'?'ui7':'ui6')).length,2,page+' must load the shared '+asset+' once');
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
test('navigation supports mobile, reduced motion and keyboard',()=>{
 const css=read('aria-site-nav.css'),js=read('aria-site-nav.js');
 assert.match(css,/@media\(max-width:600px\)/);
 assert.match(css,/prefers-reduced-motion/);
 assert.match(js,/Escape/);
 assert.match(js,/aria-global-skip/);
 assert.match(js,/aria-hud-shell/);
});
test('illustrative carousel data and validation claims stay qualified',()=>{
 const html=read('index.html'),js=read('leadership.js');
 assert.match(html,/Illustrative data/);
 assert.match(js,/illustrativeInrPerUsd = 92/);
 assert.match(html,/TECHNICAL-VALIDATION-HISTORY\.md/);
 assert.match(html,/do not amount to independent certification/);
});

test('one shared navigation and no redundant top-level menus',()=>{
 const css=read('aria-site-nav.css'),js=read('aria-site-nav.js');
 for(const page of ['index','guided-tour','explore','case-study','technology-explained']){
  assert.ok(css.includes('aria-page-'+page+'-html > header:not(#aria-global-nav)'),page+' legacy header must be suppressed');
 }
 assert.match(js,/aria-page-/);
 assert.match(css,/aria-page-strategy-html/);
 assert.match(css,/aria-page-workspace-html/);
});

test('command HUD is uniformly sized and menu links are not boxed',()=>{
 const css=read('aria-site-nav.css');
 assert.match(css,/max-width:1280px!important/);
 assert.match(css,/aria-global-link\{background:transparent!important;border:0!important/);
 assert.match(css,/aria-global-link::after/);
});

test('carousel does not reserve height for inactive slides',()=>{
 const css=read('leadership.css'),html=read('index.html');
 assert.match(css,/ld-slide\[aria-hidden="true"\]\{display:none!important\}/);
 assert.match(css,/ld-slide\[aria-hidden="false"\]\{display:grid!important/);
 assert.match(html,/leadership\.css\?v=20261221-compact/);
});
test('menu has vector icons on the three primary destinations',()=>{
 const js=read('aria-site-nav.js');
 assert.match(js,/const svgPaths=/);
 assert.match(js,/innerHTML=icon\(item.icon\)/);
});

test('shared spacing uses page gutters and consistent HUD width',()=>{
 const css=read('aria-cosmic-theme.css'),nav=read('aria-site-nav.css');
 assert.match(css,/--aria-page-gutter:clamp\(20px,4vw,64px\)/);
 assert.match(css,/--aria-content-max:1280px/);
 assert.match(css,/footer>\.wrap/);
 assert.match(nav,/max-width:1280px!important/);
});

test('dropdown wrapper itself cannot inherit boxed details styles',()=>{
 const css=read('aria-site-nav.css');
 assert.match(css,/> details\.aria-contact-menu,/);
 assert.match(css,/border:0!important;border-radius:0!important;outline:0!important/);
 assert.match(css,/background:transparent!important;background-image:none!important/);
 assert.match(css,/> \.aria-contact-panel\{/);
});

test('footer identity order and CTA contrast are shared',()=>{
 const nav=read('aria-site-nav.js'),css=read('aria-cosmic-theme.css');
 assert.match(nav,/ARIA by Shreedha Consulting/);
 assert.match(nav,/HRTechify — People • Technology • Growth/);
 assert.match(nav,/footer\.insertBefore\(a,copyright\)/);
 assert.match(css,/footer \.aria-footer-stack/);
 assert.match(css,/aria-footer-hrtechify-logo\{[^}]*width:84px!important;height:84px!important/);
 assert.doesNotMatch(css,/aria-footer-hrtechify-logo\{[^}]*width:max-content/);
 assert.match(css,/color:#092432!important/);
});

test('transparency separates independent structural checks from implementation, identity and completion',()=>{
 const html=read('index.html'),history=read('docs/TECHNICAL-VALIDATION-HISTORY.md');
 const section=html.slice(html.indexOf('id="transparency"'),html.indexOf('id="about"'));
 assert.match(section,/What has actually been checked/);
 for(const id of ['20595988','20589059','20589644','20597435']) {
   assert.ok(section.includes('#discussioncomment-'+id));
   assert.ok(history.includes('#discussioncomment-'+id));
 }
 for(const wording of ['The check covered the saved decision','does not prove','prototype branch','no independent ID confirmation','full Phase 2 experiment is not complete','not a final certification','PUBLIC-AI-PILOT.md'])assert.ok(section.includes(wording),wording);
 assert.match(history,/133 output bytes/);
 assert.match(history,/377 metadata bytes/);
 assert.match(history,/not the input utilization/);
 assert.match(history,/7739dfccae36193505fcdac1bcb0ba747f924c5f/);
});

test('Agent Link open review and pending blind validation remain distinct',()=>{
 const html=read('index.html'),history=read('docs/TECHNICAL-VALIDATION-HISTORY.md');
 for(const phrase of ['20599980','12 of 12 decisions agreed','open review, not a blind test','One partial pass','other eleven original evidence receipts','not independent results'])assert.ok(html.includes(phrase),phrase);
 assert.match(history,/12\/12/);assert.match(history,/Partial pass — audit isolation/);assert.match(history,/independent evaluation of these additions and blind results remain pending/i);
});

test('workforce tab links to new advisory and discloses original blind score',()=>{
 const nav=read('aria-site-nav.js'),page=read('workforce-intelligence.html'),home=read('index.html'),history=read('docs/TECHNICAL-VALIDATION-HISTORY.md');
 assert.match(nav,/href="workforce-intelligence\.html"/);
 assert.match(page,/10 \/ 14/);assert.match(page,/71\.4% agreement/);
 assert.match(page,/workforce-intelligence-ui\.mjs/);
 assert.match(home,/10\s*(?:of|\/)\s*14\s*decisions agreed|10\s*\/\s*14/i);
 assert.match(history,/10\/14 label agreement/);
 assert.match(page,/private answer key is not published/i);
 assert.match(page,/not a revised score/);
});

test('phase 3 status is reachable and does not expose arbitrary live send controls',()=>{
 const nav=read('aria-site-nav.js'),page=read('agent-connector.html'),allowlist=JSON.parse(read('outreach/approved-targets.json')),status=JSON.parse(read('outreach/status.json'));
 assert.ok(nav.includes('href="agent-connector.html"'));
 assert.match(page,/outreach\/status\.json/);
 assert.doesNotMatch(page,/method:\s*['"]POST['"]/);
 assert.match(page,/not identity verification/i);
 assert.equal(allowlist.schema,'aria.outreach.allowlist.v1');
 assert.ok(status.correlated_responses_verified<=status.live_attempts_verified);
});

test('leader journey keeps evidence before economics and custom assessment',()=>{
 const home=read('index.html'),nav=read('aria-site-nav.js'),a=read('assess-agents.html');
 assert.ok(home.indexOf('id="leader-evidence"')<home.indexOf('id="leader-value"'));
 assert.ok(home.indexOf('id="leader-value"')<home.indexOf('id="leader-assess"'));
 for(const page of ['business-value.html','assess-agents.html','aria-explore.html','collaborate.html'])assert.ok(existsSync(page));
 assert.match(nav,/Business Value/);assert.match(nav,/Assess Agents/);assert.match(nav,/Explore ARIA/);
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
