import {chromium,webkit} from 'playwright';import assert from 'node:assert/strict';import {startSite,localOnly} from './local-site-server.mjs';import {advanceDay,initialState,metrics,money,DAYS} from '../aria-company-model.mjs';
const site=await startSite(process.cwd());let n=0;
try{for(const engine of [chromium,webkit]){
 const opts={headless:true};if(engine===webkit&&process.env.ARIA_WEBKIT_WPE)opts.executablePath=process.env.ARIA_WEBKIT_WPE;
 const b=await engine.launch(opts);
 try{for(const width of [320,390,768,1440]){
 const page=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce'});await localOnly(page,site.origin);
 try{
 await page.goto(site.origin+'/index.html',{waitUntil:'domcontentloaded'});await page.locator('#aria-global-nav').waitFor();
 const nav=width>860?page.locator('#aria-global-nav .aria-global-links'):page.locator('.aria-mobile-bottom-dock');await nav.getByRole('link',{name:'Simulation',exact:true}).click();
 const dash=page.locator('#company-dashboard');await dash.getByRole('heading',{name:'Shreedha Consulting'}).waitFor();
 assert.equal(await page.locator('#anc-detail-role').getAttribute('open'),null);assert.equal(await page.locator('#run-day').innerText(),'Day 0 / 18');assert.equal(await page.locator('#run-cash').innerText(),money(532000));assert.equal(await dash.locator('.run-exec').count(),6);assert.match(await dash.locator('#run-current').innerText(),/CEO:/);
 const play=dash.locator('#run-play');await play.click();await page.waitForFunction(()=>document.querySelector('#run-day').textContent==='Day 1 / 18');await play.click();assert.equal(await play.getAttribute('aria-pressed'),'false');const paused=await page.locator('#run-day').innerText();await page.waitForTimeout(800);assert.equal(await page.locator('#run-day').innerText(),paused);
 await dash.locator('#run-reset').click();assert.equal(await page.locator('#run-day').innerText(),'Day 0 / 18');let s=initialState();
 for(let i=1;i<=DAYS;i++){await dash.locator('#run-next').click();s=advanceDay(s);const m=metrics(s);for(const k of ['cash','contracted','recognized','profit'])assert.equal(await dash.locator('#run-'+k).innerText(),money(m[k]),k+' day '+i);assert.equal(await dash.locator('#run-day').innerText(),'Day '+i+' / 18');assert.ok(await dash.locator('.run-message').count()<=6);assert.ok((await dash.locator('#run-current').innerText()).includes(s.events.at(-1).text));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'no page overflow at '+width)}
 assert.equal(await play.isEnabled(),false);assert.equal(await dash.locator('#run-next').isEnabled(),false);assert.match(await dash.locator('#run-projects').innerText(),/Atlas[\s\S]*On hold/);assert.equal(await dash.locator('#run-summary').isVisible(),true);
 await dash.getByText('Financial detail & pipeline',{exact:true}).click();for(const k of ['expenses','advances','receivables','pipeline'])assert.equal(await dash.locator('#run-'+k).innerText(),money(metrics(s)[k]));
 await dash.getByText('Complete decision and accounting trail',{exact:true}).click();assert.match(await dash.locator('#run-trace').innerText(),/Aarunya: recognized.*loss/);assert.match(await dash.locator('#run-trace').innerText(),/Atlas: HOLD/);assert.match(await dash.locator('#run-trace').innerText(),/ARIA advisory: Atlas: authorization gap/);
 await dash.getByText('Play as an executive instead ↓',{exact:true}).click();await page.locator('#corp-roles').waitFor();assert.notEqual(await page.locator('#anc-detail-role').getAttribute('open'),null);
 await dash.locator('#run-reset').click();assert.equal(await dash.locator('#run-cash').innerText(),money(532000));console.log('PASS company observer',engine.name(),width);n++;
 }finally{await page.close()}
 }}finally{await b.close()}
}}finally{await site.close()}
assert.equal(n,8);
