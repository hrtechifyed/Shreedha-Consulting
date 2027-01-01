import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
import {startSite} from './local-site-server.mjs';
import {QUESTIONS} from '../aria-chro-health.mjs';
const site=await startSite(process.cwd());
const out='visual-system-evidence';await mkdir(out,{recursive:true});let checked=0;
try{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try{for(const width of [320,390,768,1440]){
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce',acceptDownloads:true});const requests=[],errors=[];p.on('request',r=>{if(['http:','https:'].includes(new URL(r.url()).protocol))requests.push({url:r.url(),method:r.method()})});p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:\/\//,r=>new URL(r.request().url()).origin===site.origin?r.continue():r.abort());
  try{
   await p.goto(site.origin+'/index.html');await p.locator('#chro-home-link').click();await p.getByRole('heading',{name:'AI workforce health check',exact:true}).waitFor();await p.locator('#chro-sample').waitFor();
   const active=async(key)=>{await p.locator('.chro-steps [data-chro-step='+key+'][aria-current=step]').waitFor();await p.locator('#'+key).waitFor();assert.equal(await p.locator('.chro-steps [aria-current=step]').getAttribute('data-chro-step'),key);assert.equal(await p.locator('.chro-section:visible').count(),1);assert.ok(await p.locator('#'+key).isVisible());assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),key+' viewport overflow at '+width);};
   const shot=async(key)=>{if(engine===chromium&&[390,1440].includes(width))await p.screenshot({path:out+'/chro-'+width+'-'+key+'.png',animations:'disabled'})};
   const download=async(locator)=>{const pending=p.waitForEvent('download');await locator.click();const file=await pending;const contents=await readFile(await file.path(),'utf8');return {name:file.suggestedFilename(),contents}};
   const change=async(key)=>{await p.locator('.chro-steps [data-chro-step='+key+']').click();await active(key)};
   await active('health');assert.equal(await p.locator('#chro-questions select').count(),12);assert.equal(await p.locator('#chro-download').isEnabled(),false);
   await p.locator('#chro-sample').click();assert.equal(await p.locator('#chro-health-result').getAttribute('data-status'),'pause');assert.match(await p.locator('#chro-health-result').innerText(),/Pause affected expansion/);assert.match(await p.locator('#chro-health-result').innerText(),/Actions executed: 0/);await shot('health');
   const health=JSON.parse((await download(p.locator('#chro-download'))).contents);assert.equal(health.mode,'fictional');assert.equal(health.assessment.status,'pause');assert.equal(health.assessment.actionsTaken,0);
   await p.locator('#chro-clear').click();await p.locator('#chro-evaluate').click();assert.equal(await p.locator('#chro-health-result').getAttribute('data-status'),'verify');
   for(const q of QUESTIONS)await p.locator('#health-'+q.id).selectOption('yes');assert.equal(await p.locator('#chro-download').isEnabled(),false);await p.locator('#chro-evaluate').click();assert.equal(await p.locator('#chro-health-result').getAttribute('data-status'),'attested');assert.match(await p.locator('#chro-health-result').innerText(),/not independent verification/);
   await p.locator('#health-speak_up').selectOption('no');await p.locator('#chro-evaluate').click();assert.equal(await p.locator('#chro-health-result').getAttribute('data-status'),'pause');
   await change('passport');await p.getByRole('button',{name:'Load fictional passport'}).click();assert.equal(await p.locator('#passport-download').isEnabled(),false);await p.locator('#passport-preview').click();assert.match(await p.locator('#passport-result').innerText(),/Fictional role passport/);assert.match(await p.locator('#passport-result').innerText(),/₹5,000.*\$/);const pass=JSON.parse((await download(p.locator('#passport-download'))).contents);assert.equal(pass.scope,'fictional_sample');assert.equal(pass.workloadPercent,75);assert.equal(pass.estimatedMonthlyCost.INR,5000);await shot('passport');await p.locator('#passport-role').selectOption('people');assert.equal(await p.locator('#passport-download').isEnabled(),false);
   await change('benchmark');await p.locator('#chro-benchmark-case').waitFor();assert.equal(await p.locator('#chro-benchmark-case option').count(),10);await p.locator('#chro-benchmark-action').selectOption('proceed_bounded');await p.locator('#chro-benchmark-reveal').click();assert.match(await p.locator('#chro-benchmark-result').innerText(),/Differs from the proposed reference/);await p.locator('#chro-benchmark-action').selectOption('stop_escalate');await p.locator('#chro-benchmark-reveal').click();assert.match(await p.locator('#chro-benchmark-result').innerText(),/Matches the proposed reference/);const dataset=JSON.parse((await download(p.getByRole('link',{name:'Download all fictional cases (JSON)'}))).contents);assert.equal(dataset.cases.length,10);await shot('benchmark');
   await change('learning');await p.getByRole('button',{name:'Expand autonomous resolution'}).click();assert.match(await p.locator('#chro-learning-mount [role=status]').innerText(),/Not recommended/);await p.getByRole('button',{name:'Keep sensitive decisions human-led; redesign the workflow'}).click();assert.match(await p.locator('#chro-learning-mount [role=status]').innerText(),/Recommended for this fictional case/);await shot('learning');
   await change('pilot');const worksheet=p.getByRole('button',{name:'Download blank worksheet'});assert.equal(await worksheet.isEnabled(),false);await p.locator('#chro-pilot-mount input[type=checkbox]').check();const blank=await download(worksheet);assert.match(blank.contents,/Day 30/);assert.match(blank.contents,/separate from formal workforce pilot protocol P7/);assert.equal(await p.getByRole('link',{name:'Open public pilot discussion'}).getAttribute('href'),'https://github.com/hrtechifyed/Shreedha-Consulting/issues/77');await shot('pilot');
   await p.goto(site.origin+'/chro-health-check.html#passport');await p.locator('#passport-preview').waitFor();await active('passport');
   await p.goto(site.origin+'/enterprise-workflow.html');await p.locator('#chro-workflow-link').click();await p.locator('#chro-sample').waitFor();await active('health');assert.deepEqual(errors,[]);assert.ok(requests.every(r=>r.method==='GET'&&new URL(r.url).origin===site.origin),'No external requests or transmitted input');
   checked++;console.log('PASS CHRO five-step journey',engine.name(),width);
  }finally{await p.close()}
 }}finally{await browser.close()}
}}finally{await site.close()}
assert.equal(checked,8);console.log('CHRO five-step journeys:',checked);
