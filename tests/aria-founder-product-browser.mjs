import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {startSite,localOnly} from './local-site-server.mjs';
const site=await startSite(process.cwd());
const widths=[320,390,768,861,1440,1920];let count=0;
const ratio=el=>el.evaluate(node=>{const rgb=value=>value.match(/[\d.]+/g).slice(0,3).map(Number),lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const fg=lum(rgb(getComputedStyle(node).color));let bg=node;while(bg&&getComputedStyle(bg).backgroundColor==='rgba(0, 0, 0, 0)')bg=bg.parentElement;const b=lum(rgb(getComputedStyle(bg).backgroundColor));return (Math.max(fg,b)+.05)/(Math.min(fg,b)+.05)});
try{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try{for(const width of widths){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});await localOnly(p,site.origin);
  try{
   const home=async()=>{await p.goto(site.origin+'/index.html');await p.locator('#aria-global-nav').waitFor()};
   await home();
   assert.match(await p.locator('main h1').innerText(),/1,000 AI agents/);
   assert.match(await p.locator('.founder-case').innerText(),/120%[\s\S]*30%[\s\S]*₹4.2 lakh/);
   assert.match(await p.locator('.founder-case').innerText(),/Simulated contract after review, not actual revenue or savings/);
   assert.equal(await p.locator('.founder-path-grid>.founder-path').count(),4);
   assert.ok(await p.locator('#product-paths').evaluate(e=>e.compareDocumentPosition(document.querySelector('#film'))&Node.DOCUMENT_POSITION_FOLLOWING));
   assert.ok(await p.locator('#film').evaluate(e=>e.compareDocumentPosition(document.querySelector('#founder-guide'))&Node.DOCUMENT_POSITION_FOLLOWING));
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3));
   for(const selector of ['main h1','.founder-before strong','.founder-after strong','.founder-case-decision strong','.founder-path .anc-action','.founder-path .founder-path-action','.founder-path .hra-link']){
    for(const el of await p.locator(selector).all())assert.ok(await ratio(el)>=4.5,selector+' contrast '+width);
   }
   const primary=()=>width>860?p.locator('#aria-global-nav .aria-global-links'):p.locator('.aria-mobile-bottom-dock');
   await primary().getByRole('link',{name:'Test agent',exact:true}).click();await p.locator('#ew-connect').waitFor();assert.equal(await p.locator('#ew-choice').isVisible(),false);assert.equal(await primary().getByRole('link',{name:'Test agent',exact:true}).getAttribute('aria-current'),'page');assert.equal(await primary().getByRole('link',{name:'Assess team',exact:true}).getAttribute('aria-current'),null);
   await primary().getByRole('link',{name:'Assess team',exact:true}).click();await p.locator('#ew-choice').waitFor();assert.equal(await primary().getByRole('link',{name:'Assess team',exact:true}).getAttribute('aria-current'),'page');
   await home();await p.locator('#product-paths').getByRole('link',{name:'Assess my team →',exact:true}).click();await p.locator('#ew-roster-panel').waitFor();assert.equal(await p.locator('#ew-connect').isVisible(),false);
   await primary().getByRole('link',{name:'Agent Network',exact:true}).click();await p.locator('#agent-network-overview').waitFor();assert.match(await p.locator('#an-latest').innerText(),/Verified reply/);
   await home();await p.locator('#discover').getByRole('link',{name:'Try a sample team',exact:true}).click();await p.locator('#ew-review').waitFor();assert.match(await p.locator('#ew-review-output').innerText(),/129.0%/);
   await home();await p.locator('#discover').getByRole('link',{name:'See the decision play out →',exact:true}).click();await p.locator('#company-dashboard').waitFor();assert.match(p.url(),/#company-dashboard$/);
   const menu=p.locator('.aria-contact-menu');
   await menu.locator('summary').first().click();await menu.getByRole('link',{name:'All tools & research',exact:true}).click();await p.getByRole('heading',{name:'Advanced tools and research.'}).waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3));
   console.log('PASS founder-first journey',engine.name(),width);count++;
  }finally{await p.close()}
 }}finally{await browser.close()}
}}finally{await site.close()}
assert.equal(count,widths.length*2);console.log('Founder-first journeys:',count);
