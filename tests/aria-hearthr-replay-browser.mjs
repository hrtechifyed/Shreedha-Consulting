import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {startSite,localOnly} from './local-site-server.mjs';
const contrastFailures=panel=>panel.evaluate(root=>{
  const rgb=s=>{const v=s.match(/[\d.]+/g)?.map(Number)||[];return v.length>=3?v:null};
  const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
  const out=[];for(const el of root.querySelectorAll('h1,h2,h3,p,span,strong,b,small,summary,li,button,a,code,blockquote,time')){
   if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||!el.getClientRects().length)continue;
   const fg=rgb(getComputedStyle(el).color);let bg=null;for(let n=el;n;n=n.parentElement){const c=rgb(getComputedStyle(n).backgroundColor);if(c&&(c.length===3||c[3]===1)){bg=c;break}}
   if(!fg||!bg)continue;const f=lum(fg),b=lum(bg),ratio=(Math.max(f,b)+.05)/(Math.min(f,b)+.05);if(ratio<4.5)out.push({text:el.textContent.trim().slice(0,40),ratio});
  }return out
 });
const site=await startSite(process.cwd());let passed=0;
try{
for(const engine of [chromium,webkit]){
 const opts={headless:true};if(engine===webkit&&process.env.ARIA_WEBKIT_WPE)opts.executablePath=process.env.ARIA_WEBKIT_WPE;
 const browser=await engine.launch(opts);
 try{for(const width of [320,390,768,1024,1440,1920]){
 const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});await localOnly(page,site.origin);
 try{
 await page.goto(site.origin+'/index.html',{waitUntil:'domcontentloaded'});
 await page.getByRole('link',{name:'Explore the Agent Network',exact:false}).click();
 const network=page.locator('#agent-network-overview');
 await network.getByRole('heading',{name:'Agent Network',exact:true}).waitFor();
 assert.ok((await page.url()).endsWith('agent-connector.html#agent-network-overview'));
 assert.equal(await network.locator('.an-card').count(),3);
 assert.match(await network.locator('.an-card').nth(0).innerText(),/Test completed[\s\S]*5\/5/);
 assert.match(await network.locator('.an-card').nth(1).innerText(),/Reply received[\s\S]*verified reply/);
 assert.match(await network.locator('.an-card').nth(2).innerText(),/Invited[\s\S]*5[\s\S]*invitations sent/);
 assert.equal(await network.locator('.an-path li').count(),5);
 assert.match(await network.innerText(),/Not a live feed/);
 assert.match(await network.locator('.an-reply').innerText(),/Verified reply[\s\S]*not a completed test/);
 await network.getByText('Read the exact reply',{exact:true}).click();
 assert.match(await network.locator('.an-reply blockquote').innerText(),/keep the text identical but strip thread metadata/);
 await network.getByText('Read the exact reply',{exact:true}).click();
 // On desktops, supporting evidence must use spare horizontal space instead of empty full-width bands.
 const boxes=await network.locator('.an-detail-grid').evaluate(grid=>{
  const box=q=>{const r=grid.querySelector(q).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width}};
  return {conversation:box('.an-conversation'),invitations:box('.an-collaborators'),learning:box('.an-learning'),layout:getComputedStyle(grid).display};
 });
 const {conversation,invitations,learning,layout}=boxes;
 if(width>=1280){
  assert.equal(layout,'grid');assert.ok(conversation.right<=invitations.left+1 && invitations.right<=learning.left+1,'three desktop columns must not overlap');
  assert.ok(Math.abs(conversation.top-invitations.top)<3 && Math.abs(invitations.top-learning.top)<3,'desktop sections share a row');
 }else if(width>=1000){
  assert.equal(layout,'grid');assert.ok(conversation.right<=invitations.left+1 && conversation.right<=learning.left+1,'two desktop columns must not overlap');
  assert.ok(invitations.bottom<=learning.top+1,'supporting cards stack in the right column');
 }else{
  assert.ok(conversation.bottom<=invitations.top+1 && invitations.bottom<=learning.top+1,'mobile reading order remains stacked');
 }

 assert.equal(await network.getByRole('link',{name:'Open the Moltbook discussion',exact:false}).getAttribute('href'),'https://www.moltbook.com/post/97c2e841-a51a-4ad4-8e5a-e5f687027fe4');
 const networkRequests=[];const collect=r=>networkRequests.push(r.url());page.on('request',collect);
 await network.getByRole('link',{name:'Read the message',exact:false}).click();
 await network.getByText('Read the exact submitted message',{exact:true}).click();
 assert.match(await network.locator('.an-message > details blockquote').innerText(),/Speaking as HeartHR[\s\S]*No live A2A test is involved/);
 await network.getByText('About this record',{exact:true}).click();
 assert.match(await network.locator('.an-limits').innerText(),/does not post independently/);
 assert.deepEqual(await contrastFailures(network),[],'network contrast failures');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'network no overflow');
 assert.equal(networkRequests.length,0,'network reading must not dispatch a request');page.off('request',collect);
 await network.getByRole('link',{name:'Read their conversation',exact:false}).click();
 assert.ok((await page.url()).endsWith('agent-connector.html#hearthr-exchange'));
 await page.goto(site.origin+'/index.html',{waitUntil:'domcontentloaded'});
 const link=page.getByRole('link',{name:'Watch agent interaction',exact:false});await link.click();const panel=page.locator('#hearthr-exchange');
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
 const failures=await contrastFailures(panel);
 assert.deepEqual(failures,[],'replay contrast failures');
 console.log('PASS Agent Network and recorded exchange',engine.name(),width);passed++;
 }finally{await page.close()}
 }}finally{await browser.close()}
}
}finally{await site.close()}
assert.equal(passed,12);
