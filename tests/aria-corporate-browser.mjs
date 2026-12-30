import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {startSite,localOnly} from './local-site-server.mjs';
import {ROLES,initialState,applyDecision,boardOutcome,metrics} from '../aria-corporate-model.mjs';
const site=await startSite(process.cwd());let n=0;
const cases={
 chromium:[['ceo',['ceo-phase','ceo-recover','ceo-conditional']],['cfo',['cfo-discount','cfo-savings','cfo-hold']],['coo',['coo-delay','coo-recovery','coo-conditional']],['chro',['chro-phase','chro-protect','chro-conditional']]],
 webkit:[['cto',['cto-unsafe','cto-recover','cto-conditional']],['growth',['growth-full','growth-milestones','growth-conditional']],['chairman',['chair-phase','chair-phase-plan','chair-decline']],['ceo',['ceo-full','ceo-expedite','ceo-revise']]]
};
const contrast=el=>el.evaluate(node=>{const rgb=v=>v.match(/[\d.]+/g).slice(0,3).map(Number),lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const fg=lum(rgb(getComputedStyle(node).color));let bg=node;while(bg&&getComputedStyle(bg).backgroundColor==='rgba(0, 0, 0, 0)')bg=bg.parentElement;const b=lum(rgb(getComputedStyle(bg).backgroundColor));return(Math.max(fg,b)+.05)/(Math.min(fg,b)+.05)});
try{for(const engine of [chromium,webkit]){
 const opts={headless:true};if(engine===webkit&&process.env.ARIA_WEBKIT_WPE)opts.executablePath=process.env.ARIA_WEBKIT_WPE;const browser=await engine.launch(opts);
 try{for(const [index,width] of [320,390,768,1440].entries()){
 const [id,decisions]=cases[engine.name()][index],page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});await localOnly(page,site.origin);
 try{
 await page.goto(site.origin+'/index.html',{waitUntil:'domcontentloaded'});await page.locator('#aria-global-nav').waitFor();
 const nav=width>860?page.locator('#aria-global-nav .aria-global-links'):page.locator('.aria-mobile-bottom-dock');await nav.getByRole('link',{name:'Simulation',exact:true}).click();await page.getByRole('link',{name:'Start the corporate role simulation',exact:true}).click();
 const roles=page.locator('#corp-roles');await roles.waitFor();assert.equal(await roles.locator('button').count(),7);
 assert.equal(await page.locator('.corp-case-detail').getAttribute('open'),null);await page.locator('.corp-case-detail > summary').click();assert.match(await page.locator('.corp-case-detail').innerText(),/Requested deliverables/);await page.locator('.corp-case-detail > summary').click();
 const button=roles.locator('[data-role="'+id+'"]');assert.ok(await contrast(button)>=4.5,'role contrast');await button.focus();await page.keyboard.press('Enter');
 await page.locator('#corp-work').waitFor();assert.match(await page.locator('#corp-role-info').innerText(),new RegExp(ROLES[id].full.replace(/[.*+?^$]/g,'\\$&')));
 assert.equal(await page.locator('#corp-authority-details').getAttribute('open'),null);await page.locator('#corp-authority-details > summary').click();assert.ok((await page.locator('#corp-authority-text').innerText()).includes(ROLES[id].authority));await page.locator('#corp-authority-details > summary').click();
 let state=initialState(id);
 for(const [round,choice] of decisions.entries()){
   assert.equal(await page.locator('#corp-round-count').textContent(),'Round '+(round+1)+' of 3');
   assert.equal(await page.locator('#corp-agents article').count(),6);assert.equal(await page.locator('#corp-divisions article').count(),5);
   assert.equal(await page.locator('#corp-options button').count(),3);assert.equal(await page.locator('#corp-milestones li').count(),5);
   if(round>0){const prior=metrics(state),context=await page.locator('#corp-context').innerText();assert.match(context,/Prior:/);assert.ok(context.includes(prior.capacity+'% capacity'));}
   assert.equal(await page.locator('#corp-choice-details').getAttribute('open'),null);await page.locator('#corp-choice-details > summary').click();assert.equal(await page.locator('#corp-choice-explanations .corp-full-option').count(),3);await page.locator('#corp-choice-details > summary').click();
   const agentWhy=page.locator('#corp-agents article details').first(),divisionWhy=page.locator('#corp-divisions article details').first();assert.equal(await agentWhy.getAttribute('open'),null);assert.equal(await divisionWhy.getAttribute('open'),null);await agentWhy.locator('summary').click();assert.ok((await agentWhy.locator('p').innerText()).length>20);await agentWhy.locator('summary').click();await divisionWhy.locator('summary').click();assert.ok((await divisionWhy.locator('p').innerText()).length>20);await divisionWhy.locator('summary').click();
   const oldContext=await page.locator('#corp-divisions').innerText(),option=page.locator('[data-option="'+choice+'"]');assert.ok(await contrast(option)>=4.5,'option contrast');
   await option.focus();await page.keyboard.press('Enter');await page.locator('#corp-result').waitFor();state=applyDecision(state,choice);
   assert.match(await page.locator('#corp-result-title').innerText(),/Selected:/);
   assert.equal(await page.locator('#corp-impact-details').getAttribute('open'),null);await page.locator('#corp-impact-details > summary').click();assert.ok((await page.locator('#corp-impact-full').innerText()).includes(state.trail.at(-1).label));await page.locator('#corp-impact-details > summary').click();
   assert.ok(await option.isDisabled());assert.equal(await option.getAttribute('data-selected'),'true');
   assert.ok((await page.locator('#corp-gate').innerText()).includes('pending'));
   assert.equal(await page.locator('#corp-agents article').count(),6);assert.ok(await contrast(page.locator('#corp-agents h4').first())>=4.5,'agent contrast');
   assert.ok(await contrast(page.locator('#corp-divisions strong').first())>=4.5,'metric contrast');
   assert.ok(await contrast(page.locator('#corp-result-title'))>=4.5,'result contrast');
   // Some choices only change commercial stance; others affect several financial/capacity metrics.
   if(Object.keys(ROLES[id].stages[round].options.find(o=>o.id===choice).changes).some(k=>['cost','price','load','days','scope','recovery','bypass'].includes(k)))assert.notEqual(await page.locator('#corp-divisions').innerText(),oldContext);
   if(round<2)await page.locator('#corp-next').click();
 }
 const final=page.locator('#corp-final');await final.waitFor();assert.equal(await page.locator('#corp-final-title').innerText(),boardOutcome(state).status);assert.equal(await page.locator('#corp-trail-details').getAttribute('open'),null);await page.locator('#corp-trail-details > summary').click();assert.equal(await page.locator('#corp-trail li:visible').count(),3);
 assert.equal(await page.locator('#corp-conditions-details').getAttribute('open'),null);await page.locator('#corp-conditions-details > summary').click();assert.match(await page.locator('#corp-blockers').innerText(),/independent authorization is still pending/);
 assert.ok((await page.locator('#corp-copy-text').inputValue()).includes('Scripted executive agent recommendations'));
 await page.locator('#corp-copy').click();await page.locator('#corp-copy-status').waitFor();assert.match(await page.locator('#corp-copy-status').innerText(),/copied|Copy command/);
 await page.locator('#anc-detail-snapshot > summary').click();assert.match(await page.locator('#snapshot').innerText(),/\$3,056\s*₹2.75L/);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'no document overflow');
 await page.locator('#corp-replay').click();assert.equal(await page.locator('#corp-work').isVisible(),false);
 const other=id==='chairman'?'ceo':'chairman';await roles.locator('[data-role="'+other+'"]').click();assert.equal(await page.locator('#corp-round-count').textContent(),'Round 1 of 3');
 console.log('PASS corporate boardroom',engine.name(),width,id,boardOutcome(state).status);n++;
 }finally{await page.close()}
 }}finally{await browser.close()}
}}finally{await site.close()}
console.log('Corporate boardroom journeys:',n);
