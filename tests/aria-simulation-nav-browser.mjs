import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {startSite,localOnly} from './local-site-server.mjs';
const site=await startSite(process.cwd());let n=0;
const target='/ai-native-company.html#how-to-simulate';
const labels=['','Simulation','Assess team','Test agent','Agent Network','Evidence'];
const contrast=el=>el.evaluate(node=>{const rgb=v=>v.match(/[\d.]+/g).slice(0,3).map(Number),lum=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const st=getComputedStyle(node),fg=lum(rgb(st.color)),bg=lum(rgb(st.backgroundColor));return(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)});
const inViewport=el=>el.evaluate(node=>{const r=node.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=-1&&r.right<=innerWidth+1&&node.scrollWidth<=node.clientWidth+2});
try{for(const engine of [chromium,webkit]){
const opts={headless:true};if(engine===webkit&&process.env.ARIA_WEBKIT_WPE)opts.executablePath=process.env.ARIA_WEBKIT_WPE;const browser=await engine.launch(opts);
try{for(const width of [320,390,768,861,1024,1440]){
const p=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});await localOnly(p,site.origin);
try{
 await p.goto(site.origin+'/index.html',{waitUntil:'domcontentloaded'});await p.locator('#aria-global-nav').waitFor();
 const nav=p.locator('#aria-global-nav .aria-global-links');
 const dock=p.locator('.aria-mobile-bottom-dock');
 const menu=p.locator('.aria-contact-menu');
 assert.deepEqual(await nav.locator('a').allTextContents(),labels);
 assert.deepEqual(await dock.locator('a span').allTextContents(),['Simulation','Assess','Test','Network','More']);
 const bar=width>860?nav:dock;
 const home=bar.getByRole('link',{name:'Home',exact:true});
 assert.ok(await home.locator('svg').isVisible());
 assert.equal(await bar.locator('a').first().getAttribute('aria-label'),'Home');
 const palette=a=>a.evaluate(el=>{const s=getComputedStyle(el);return [s.backgroundColor,s.color,s.borderTopColor]});
 const menuPalette=await palette(menu.locator('summary').first());
 assert.deepEqual(menuPalette,['rgb(233, 243, 251)','rgb(32, 52, 74)',width<=860?'rgb(193, 216, 239)':'rgba(0, 0, 0, 0)']);
 for(const button of await bar.locator('a').all()){
   const [bg,fg,border]=await palette(button);
   assert.equal(fg,'rgb(32, 52, 74)');
   if(width<=860){assert.equal(bg,'rgb(233, 243, 251)');assert.equal(border,'rgb(193, 216, 239)');}
   else {assert.equal(border,'rgba(0, 0, 0, 0)');if(await button.getAttribute('aria-current'))assert.equal(bg,'rgb(233, 243, 251)');else assert.ok(['rgb(255, 255, 255)','rgb(233, 243, 251)'].includes(bg));}
   assert.ok(await contrast(button)>=4.5,'nav contrast');
   assert.ok(await inViewport(button),JSON.stringify(await button.evaluate(el=>({label:el.getAttribute("aria-label")||el.textContent,box:el.getBoundingClientRect().toJSON(),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,viewport:innerWidth,font:getComputedStyle(el).fontSize,child:el.querySelector("span")?.getBoundingClientRect().toJSON()}))));
 }
 const sim=width>860?nav.getByRole('link',{name:'Simulation',exact:true}):dock.getByRole('link',{name:'Simulation',exact:true});
 assert.equal(await sim.isVisible(),true);assert.ok(await contrast(sim)>=4.5);assert.ok(await inViewport(sim));
 if(width<=860){
   await menu.locator('summary').first().click();
   const menuLinks=menu.locator('.aria-contact-panel > .aria-menu-primary-link');
   assert.deepEqual(await menuLinks.allTextContents(),labels);
   assert.equal(await menuLinks.first().getAttribute('aria-current'),'page');
   const direct=menuLinks.nth(1);assert.ok(await inViewport(direct));assert.ok(await contrast(direct)>=4.5);
   await direct.click();
 } else{
   for(const item of await nav.locator('a').all())assert.ok(await inViewport(item),'desktop primary item inside viewport');
   assert.ok(await inViewport(menu.locator('summary').first()),'menu inside desktop viewport');
   await sim.click();
 }
 await p.locator('#anc-how-heading').waitFor();assert.equal(new URL(p.url()).pathname+new URL(p.url()).hash,target);
 assert.equal(await nav.locator('[aria-current=page]').innerText(),'Simulation');
 assert.equal(await dock.locator('[aria-current=page]').innerText(),'Simulation');
 assert.equal(await dock.locator('[data-section-active=true]').count(),0);
 if(width<=860){
   await dock.getByRole('link',{name:'More',exact:true}).click();
   assert.equal(await menu.locator('.aria-contact-panel > a').nth(1).getAttribute('aria-current'),'page');
   await menu.locator('.aria-contact-panel > a').first().click();
   assert.match(p.url(),/127\.0\.0\.1:\d+\/$/);
   await dock.getByRole('link',{name:'Simulation',exact:true}).click();
   await p.locator('#anc-how-heading').waitFor();
   assert.equal(new URL(p.url()).pathname+new URL(p.url()).hash,target);
   assert.ok(await inViewport(dock.getByRole('link',{name:'Simulation',exact:true})));
 }
 await p.locator('#aria-global-nav .aria-global-brand').click();await p.locator('#discover').waitFor();
 assert.match(p.url(),/127\.0\.0\.1:\d+\/$/);
 assert.equal(await nav.locator('[aria-current=page]').getAttribute('aria-label'),'Home');
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'no overflow');
 console.log('PASS Home-first navigation',engine.name(),width);n++;
}finally{await p.close()}
}}finally{await browser.close()}
}}finally{await site.close()}
console.log('Home-first navigation journeys:',n);
