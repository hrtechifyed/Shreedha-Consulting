import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {startSite,localOnly} from './local-site-server.mjs';
const site=await startSite(process.cwd());
const pages=['index.html','studio.html','transparency.html','founder-command-centre.html','workforce-assessment.html','mission-control.html','workspace.html','explore.html','technology-explained.html','agent-network.html','agent-access.html','operations.html','pilot.html'];
const widths=[390,1024,1440,1920];let passed=0;
const assertLightCardInk=async (loc)=>{const colors=await loc.evaluateAll(els=>els.map(el=>({ink:getComputedStyle(el).color,fill:getComputedStyle(el).webkitTextFillColor})));assert.ok(colors.length>0);for(const c of colors){assert.equal(c.ink,'rgb(23, 52, 81)');assert.equal(c.fill,c.ink);}};
const isGrid=loc=>loc.evaluate(el=>getComputedStyle(el).display==='grid');
try{
 for(const engine of [chromium,webkit]){
  const browser=await engine.launch({headless:true});
  try{
   for(const width of widths){
    const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});await localOnly(page,site.origin);
    try{
     for(const name of pages){
      await page.goto(site.origin+'/'+name,{waitUntil:'domcontentloaded'});await page.locator('#aria-global-nav').waitFor({state:'visible'});
      assert.equal(await page.locator('#aria-global-nav').count(),1,name+' single shared header');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+5),name+' no page overflow');
      const visibleHeader=page.locator('[data-aria-legacy-nav]');
      if(await visibleHeader.count())assert.equal(await visibleHeader.isVisible(),false,name+' redundant header hidden');
      if(name==='index.html'){
       assert.equal(await page.getByRole('link',{name:'Explore the Agent Network',exact:false}).count(),1);
       assert.equal(await page.getByRole('link',{name:'Watch agent interaction',exact:false}).count(),1);
       assert.equal(await page.locator('.hra-network-actions a').count(),2);
       if(width>=900)assert.ok(await isGrid(page.locator('#experience .aria-experience-grid')),'sample and optional decisions grouped in desktop grid');
       const details=page.locator('#experience details');await details.locator('summary').click();await details.getByRole('button',{name:'Ask for human approval',exact:true}).click();
       assert.match(await page.locator('#aria42-result').innerText(),/human review|approval/i);
       await page.locator('#aria42-next').click();assert.match(await page.locator('#aria42-count').innerText(),/Decision 2 of 3/);
      }else if(name==='studio.html'){
       assert.equal(await page.locator('.studio-guide-steps li').count(),3);
       await assertLightCardInk(page.locator('.studio-guide-steps li'));
       assert.equal(await page.locator('#fillExample').isVisible(),true);
       await page.locator('#fillExample').click();assert.match(await page.locator('#exampleHelp').innerText(),/draft created/i);
      }else if(name==='transparency.html'){
       const trust=page.locator('.aria-trust-intro');assert.ok(await trust.isVisible());
       assert.equal(await trust.locator('.trust-intro-fact').count(),2);
       await assertLightCardInk(trust.locator('.trust-intro-fact h2,.trust-intro-fact p'));
       assert.match(await trust.innerText(),/Independent live interoperability and formal human validation remain incomplete/);
       if(width>=900)assert.ok(await isGrid(trust),'desktop trust facts fill separate column');
       await trust.getByRole('link',{name:'Read technical evidence',exact:true}).click();assert.ok((await page.url()).endsWith('#trust-authorization'));
      }else if(name==='founder-command-centre.html'){
       const grid=page.locator('.founder-collab-grid');assert.equal(await grid.locator('.card').count(),4);
       assert.ok(await grid.locator('#scan').isVisible());assert.match(await grid.locator('#opps').innerText(),/will not contact anyone/);
       if(width>=900){const g=await grid.evaluate(el=>({n:getComputedStyle(el).gridTemplateColumns.split(' ').length,boxes:[...el.children].map(n=>({left:n.getBoundingClientRect().left,top:n.getBoundingClientRect().top}))}));assert.equal(g.n,2);assert.ok(g.boxes[2].left<g.boxes[3].left&&Math.abs(g.boxes[2].top-g.boxes[3].top)<3,'search and results on same desktop row');}
      }else if(name==='workforce-assessment.html'){
       assert.ok(await page.locator('.wa-decision').isVisible());assert.equal(await page.locator('.wa-agent-grid .card').count(),3);
       if(width>=1000)assert.ok(await isGrid(page.locator('.wa-review-grid')));
       await page.locator('#task').click();assert.match(await page.locator('#summary').innerText(),/Assignment state/);
       await page.locator('#team').click();assert.ok(await page.locator('.wa-decision').isVisible());
       if(width===1920){const pad=await page.locator('main>section').first().evaluate(el=>parseFloat(getComputedStyle(el).paddingLeft));assert.ok(pad<=80,'constrained main must not inherit viewport-wide gutter');}
      }else if(name==='mission-control.html'){
       assert.ok(await page.locator('.mission-heading-actions #live').isVisible(),'service badge retained outside hidden legacy header');
       await page.locator('#motion').click();assert.match(await page.locator('#motion').innerText(),/Resume motion/);
       assert.ok(await page.locator('#refresh').isVisible());
      }else if(name==='workspace.html'){
       assert.ok(await page.locator('.workspace-local-label').isVisible());assert.equal(await page.locator('body>aside .brandmark').isVisible(),false);
       assert.equal(await page.locator('#nav button').count(),8);
       await page.locator('#nav').getByRole('button',{name:'Dashboard',exact:true}).click();assert.ok(await page.locator('#overview').isVisible());
       await page.locator('#nav').getByRole('button',{name:'AI agents',exact:true}).click();assert.ok(await page.locator('#workforce').isVisible());
       await page.locator('#nav').getByRole('button',{name:'About this experiment',exact:true}).click();assert.ok(await page.locator('#home').isVisible());
      }else if(name==='explore.html'){
       assert.ok(await page.getByRole('link',{name:'Try a guided example',exact:true}).isVisible());
      }else if(name==='technology-explained.html'){
       assert.ok(await page.getByRole('link',{name:'Try a sample team',exact:false}).first().isVisible());
      }else{
       assert.equal(await page.locator('.aria-compact-orientation').count(),1,name+' combined guide and orientation');
       assert.equal(await page.locator('.aria-tool-orientation').count(),0,name+' no duplicate orientation');
       assert.ok(await page.locator('.aria-compact-orientation .guide-link').isVisible());
      }
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+5),name+' no page overflow after local interaction');
      console.log('PASS',engine.name(),width,name);passed++;
     }
    }finally{await page.close()}
   }
  }finally{await browser.close()}
 }
}finally{await site.close()}
assert.equal(passed,pages.length*widths.length*2);
console.log('PASSED',passed,'targeted responsive UX checks');
