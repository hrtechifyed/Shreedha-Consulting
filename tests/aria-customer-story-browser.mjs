import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {startSite,localOnly} from './local-site-server.mjs';
const site=await startSite(process.cwd());let count=0;await mkdir('visual-system-evidence',{recursive:true});
try{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try{for(const width of [320,390,768,1440]){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});await localOnly(p,site.origin);
  try{
   const contrast=el=>el.evaluate(node=>{const rgb=v=>v.match(/[\d.]+/g).slice(0,3).map(Number),lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const f=lum(rgb(getComputedStyle(node).color)),b=lum(rgb(getComputedStyle(node).backgroundColor));return(Math.max(f,b)+.05)/(Math.min(f,b)+.05)});
   const visual=engine===chromium&&[390,1440].includes(width);const shot=async(selector,name)=>{if(visual)await p.locator(selector).screenshot({path:'visual-system-evidence/story-'+width+'-'+name+'.png',animations:'disabled'})};const check=async(n)=>{await p.locator('#aria-global-nav').waitFor();assert.equal(await p.locator('#aria-story,.aria-story-rail,.aria-story-chapter-lead').count(),0,'no numbered instruction rail');assert.doesNotMatch(await p.locator('main').innerText(),/chapter\s+\d+\s+of\s+\d+|next chapter/i);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3));if(n!==1){await p.locator('.aria-story-next').waitFor();assert.equal(await p.locator('.aria-story-next a').count(),2);assert.ok(await contrast(p.locator('.aria-story-primary'))>=4.5,'related action contrast');} };
   await p.goto(site.origin+'/index.html');await check(1);await shot('#discover','01');
   const hero=await p.evaluate(()=>{const hero=document.querySelector('#discover');return{background:getComputedStyle(hero).backgroundColor,image:getComputedStyle(hero,'::before').backgroundImage,animation:getComputedStyle(hero,'::before').animationName}});assert.equal(hero.background,'rgb(255, 255, 255)');assert.equal(hero.image,'none');assert.equal(hero.animation,'none');await p.getByRole('link',{name:'Open simulation →',exact:true}).click();await p.locator('#company-dashboard').waitFor();await check(2);await shot('.aria-story-next','02');assert.match(p.url(),/#company-dashboard$/);
   for(let day=0;day<6;day++)await p.locator('#run-next').click();
   assert.match(await p.locator('#run-insight-consequence').innerText(),/120%.*30%.*₹4,20,000/);
   await p.locator('.aria-story-next').getByRole('link',{name:'Assess a sample team →',exact:true}).click();await p.locator('#ew-review').waitFor();await check(3);await shot('.aria-story-next','03');await shot('#ew-review-output','assessment');assert.match(await p.locator('#ew-review-output').innerText(),/129.0%/);
   const loads=await p.locator('#ew-review-output .ew-load-row').evaluateAll(rows=>rows.map(row=>({value:row.querySelector('.ew-load-value').textContent,kind:row.dataset.load,fill:parseFloat(row.querySelector('.ew-load-fill').style.width),marker:parseFloat(row.querySelector('.ew-load-marker').style.left)})));assert.deepEqual(loads.map(l=>[l.value,l.kind]),[['129.0%','over'],['72.2%','within'],['42.0%','within']]);assert.ok(loads[0].fill>loads[0].marker&&loads[1].fill<loads[1].marker&&loads[2].fill<loads[2].marker);assert.equal(await p.locator('.ew-finding-stat').count(),2);
   await p.getByRole('button',{name:'Compare who should do a task'}).click();await p.locator('#ew-confirm').check();await p.getByRole('button',{name:'Get my decision report'}).click();await p.locator('#ew-report').waitFor();assert.match(await p.locator('#ew-report-output').innerText(),/DELEGATE[\s\S]*Actions taken: 0/);assert.equal(await p.locator('#ew-report-output .ew-load-row').count(),3);assert.ok(await p.locator('#ew-report-output .ew-check-grid li[data-result=not-met]').count()>0);await shot('#ew-report-output','report');
   // No external call: the optional step is a safe, owner-operated setup, not a live test.
   await p.locator('.aria-story-next').getByRole('link',{name:'Test an agent (optional) →',exact:true}).click();await p.locator('#ew-connect').waitFor();await check(4);await shot('.aria-story-next','04');assert.equal(await p.locator('#ct-consent').isChecked(),false);
   await p.locator('.aria-story-next').getByRole('link',{name:'See recorded agent interactions →',exact:true}).click();await p.locator('#agent-network-overview').waitFor();await check(5);await shot('.aria-story-next','05');assert.match(await p.locator('#an-latest').innerText(),/Verified reply/);
   await p.locator('.aria-story-next').getByRole('link',{name:'Review the evidence and limits →',exact:true}).click();await p.locator('#trust-authorization').waitFor();await check(6);await shot('.aria-story-next','06');assert.match(await p.locator('.aria-trust-intro').innerText(),/Not yet verified/);
   await p.locator('.aria-story-next').getByRole('link',{name:'Start an assessment →',exact:true}).click();await p.locator('#ew-choice').waitFor();await check(3);
   await p.getByRole('button',{name:'Connect & test',exact:true}).click();await p.locator('#ew-connect').waitFor();await check(4);assert.equal(await p.locator('#ct-consent').isChecked(),false);
   await p.getByRole('button',{name:'Continue to team assessment (optional)'}).click();await p.locator('#ew-roster-panel').waitFor();await check(3);
   // Skip the optional agent setup without loss of navigation.
   await p.locator('.aria-story-next').getByRole('link',{name:'Explore the Agent Network →',exact:true}).click();await p.locator('#agent-network-overview').waitFor();await check(5);
   console.log('PASS full founder story',engine.name(),width);count++;
  }finally{await p.close()}
 }}finally{await browser.close()}
}}finally{await site.close()}
assert.equal(count,8);console.log('Customer story journeys:',count);
