import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {startSite,localOnly} from './local-site-server.mjs';
const site=await startSite(process.cwd());let passed=0;
try{
for(const engine of [chromium,webkit]){
 const opts={headless:true};if(engine===webkit&&process.env.ARIA_WEBKIT_WPE)opts.executablePath=process.env.ARIA_WEBKIT_WPE;
 const browser=await engine.launch(opts);
 try{for(const width of [320,390,768,1440]){
 const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});await localOnly(page,site.origin);
 try{
 await page.goto(site.origin+'/index.html',{waitUntil:'domcontentloaded'});const link=page.getByRole('link',{name:'Watch agent interaction',exact:false});await link.click();const panel=page.locator('#hearthr-exchange');
 await panel.getByRole('heading',{name:'HeartHR ↔ ARIA'}).waitFor();
 assert.ok((await page.url()).endsWith('agent-connector.html#hearthr-exchange'));
 assert.equal(await panel.locator('.hra-stage[aria-current="step"]').count(),1);
 assert.equal(await panel.locator('.hra-stage:visible').count(),3,'all three conversation bubbles readable without playback');
 assert.match(await panel.locator('.hra-local-review').innerText(),/not transmitted/i);
 await panel.getByText('See the exact synthetic request data',{exact:true}).click();
 assert.match(await panel.locator('.hra-fixture').innerText(),/120%[\s\S]*75%[\s\S]*30%/);
 await panel.getByText('See the exact synthetic request data',{exact:true}).click();
 await page.waitForTimeout(500);assert.match(await panel.locator('#hra-current').innerText(),/^1 of 3/);
 const requests=[];page.on('request',r=>requests.push(r.url()));
 await panel.getByRole('button',{name:'Next',exact:true}).click();assert.match(await panel.locator('#hra-current').innerText(),/^2 of 3/);
 await panel.getByRole('button',{name:'Next',exact:true}).click();assert.match(await panel.locator('#hra-current').innerText(),/all five/);
 assert.equal(await panel.locator('#hra-next').isEnabled(),false);
 await panel.getByRole('button',{name:'Previous',exact:true}).click();assert.match(await panel.locator('#hra-current').innerText(),/^2 of 3/);
 await panel.getByRole('button',{name:'Play replay',exact:true}).click();
 await panel.getByRole('button',{name:'Pause replay',exact:true}).click();
 assert.match(await panel.locator('#hra-current').innerText(),/^2 of 3/);
 await panel.locator('#hra-next').click();await panel.getByRole('button',{name:'Replay exchange'}).click();
 assert.match(await panel.locator('#hra-current').innerText(),/^1 of 3/);
 await panel.getByRole('button',{name:'Pause replay'}).click();
 await panel.getByText('Inspect the recorded evidence',{exact:true}).click();
 assert.ok(await panel.getByRole('link',{name:'View the redacted public record'}).isVisible());
 assert.equal(await panel.locator('.hra-stage').count(),3);assert.match(await panel.locator('.hra-from-aria .hra-findings').innerText(),/120%[\s\S]*75%[\s\S]*30%/);
 assert.equal(requests.length,0,'replay controls must not send any request');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'no overflow');
 const failures=await panel.evaluate(root=>{
  const rgb=s=>{const v=s.match(/[\d.]+/g)?.map(Number)||[];return v.length>=3?v:null};
  const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
  const out=[];for(const el of root.querySelectorAll('h2,h3,p,span,strong,b,small,summary,li,button,a,code')){
   if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||!el.getClientRects().length)continue;
   const fg=rgb(getComputedStyle(el).color);let bg=null;for(let n=el;n;n=n.parentElement){const c=rgb(getComputedStyle(n).backgroundColor);if(c&&(c.length===3||c[3]===1)){bg=c;break}}
   if(!fg||!bg)continue;const f=lum(fg),b=lum(bg),ratio=(Math.max(f,b)+.05)/(Math.min(f,b)+.05);if(ratio<4.5)out.push({text:el.textContent.trim().slice(0,40),ratio});
  }return out
 });
 assert.deepEqual(failures,[],'replay contrast failures');
 console.log('PASS recorded exchange',engine.name(),width);passed++;
 }finally{await page.close()}
 }}finally{await browser.close()}
}
}finally{await site.close()}
assert.equal(passed,8);
