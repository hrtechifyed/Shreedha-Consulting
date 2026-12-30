import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {startSite,localOnly} from './local-site-server.mjs';
const site=await startSite(process.cwd());let n=0;
const ratio=el=>el.evaluate(node=>{const rgb=value=>value.match(/[\d.]+/g).slice(0,3).map(Number),lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const fg=lum(rgb(getComputedStyle(node).color));let bg=node;while(bg&&getComputedStyle(bg).backgroundColor==='rgba(0, 0, 0, 0)')bg=bg.parentElement;const b=lum(rgb(getComputedStyle(bg).backgroundColor));return (Math.max(fg,b)+.05)/(Math.min(fg,b)+.05)});
try{
 for(const engine of [chromium,webkit]){
 const opts={headless:true};if(engine===webkit&&process.env.ARIA_WEBKIT_WPE)opts.executablePath=process.env.ARIA_WEBKIT_WPE;
 const b=await engine.launch(opts);
 try{for(const width of [320,390,768,1440]){
  const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce'});await localOnly(p,site.origin);
  try{
   await p.goto(site.origin+'/index.html');await p.locator('#aria-global-nav').waitFor();
   const homeLink=p.getByRole('link',{name:'Explore the company experiment',exact:true});
   assert.equal(await homeLink.isVisible(),true);
   assert.ok(await ratio(homeLink)>=4.5,'home CTA contrast');
   assert.ok(await ratio(p.locator('#ai-native-intro h2'))>=4.5,'home intro heading');
   await homeLink.click();await p.locator('#anc-choices').waitFor();
   assert.equal(await p.locator('h1').innerText(),'The AI-Native Company Experiment');
   assert.equal(await p.locator('.anc-chapters article').count(),6);
   assert.match(await p.locator('#snapshot').innerText(),/₹2.75L/);
   assert.match(await p.locator('#snapshot').innerText(),/₹5.32L/);
   assert.match(await p.locator('#growth').innerText(),/₹9Cr \/ \$1M/);
   assert.equal(await p.locator('#anc-results article:visible').count(),0);
   for(const id of ['approve','conditional','rescope','reject']){
    const button=p.locator('[data-decision="'+id+'"]');
    await button.focus();await p.keyboard.press('Enter');
    const result=p.locator('[data-result="'+id+'"]');
    assert.equal(await result.isVisible(),true);
    assert.equal(await p.locator('#anc-results article:visible').count(),1);
    assert.equal(await button.getAttribute('aria-pressed'),'true');
    assert.equal(await p.locator('#anc-choices [aria-pressed=true]').count(),1);
    assert.ok(await ratio(button)>=4.5,'selected button contrast');
    assert.ok(await ratio(result.locator('p').first())>=4.5,'result text contrast');
   }
   await p.getByRole('button',{name:'Reset decision'}).click();
   assert.equal(await p.locator('#anc-results article:visible').count(),0);
   assert.equal(await p.locator('[data-decision=approve]').evaluate(el=>el===document.activeElement),true);
   await p.getByText('Explore the proposed ₹47.25L pipeline',{exact:true}).click();
   assert.equal(await p.locator('.anc-portfolio dd').count(),8);
   assert.equal(await p.locator('.anc-portfolio [hidden]').count(),0);
   assert.ok(await ratio(p.locator('.anc-portfolio dt').first())>=4.5,'portfolio contrast');
   assert.ok(await ratio(p.locator('.anc-chapters h3').first())>=4.5,'chapter contrast');
   assert.ok(await ratio(p.locator('.anc-metrics dd').first())>=4.5,'metric contrast');
   assert.ok(await ratio(p.locator('.anc-roadmap li:last-child small'))>=4.5,'target milestone contrast');
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'no document overflow');
   assert.equal(await p.locator('footer .aria-footer-hrtechify-logo').count(),1);
   await p.reload();await p.locator('#anc-choices').waitFor();assert.equal(await p.locator('#anc-results article:visible').count(),0);
   await p.goto(site.origin+'/aria-explore.html');assert.equal(await p.getByRole('link',{name:'Explore the AI-Native Company Experiment',exact:true}).isVisible(),true);
   console.log('PASS AI-native company founder story',engine.name(),width);n++;
  }finally{await p.close()}
 }}finally{await b.close()}
 }
}finally{await site.close()}
console.log('AI-native founder journeys:',n);
