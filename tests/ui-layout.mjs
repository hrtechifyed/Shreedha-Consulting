import {chromium} from 'playwright';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';
import {startSite,localOnly} from './local-site-server.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const names=(await fs.readdir(root)).filter(name=>name.endsWith('.html'));
const site=await startSite(root);
const widths=[375,768,1280];const browser=await chromium.launch({headless:true});let failed=0;
for(const width of widths){
 const page=await browser.newPage({viewport:{width,height:850},deviceScaleFactor:1,reducedMotion:'reduce'});
 await localOnly(page,site.origin);
 for(const name of names){
  const url=site.origin+'/'+name;
  try{
   await page.goto(url,{waitUntil:'domcontentloaded',timeout:15000});
   await page.waitForTimeout(60);
   if(name==='legacy-explore.html'){
     const deck=page.locator('#leadership');
     await deck.scrollIntoViewIfNeeded({timeout:3000});
     const toggle=deck.locator('.ld-toggle');
     if(!(await toggle.innerText()).includes('Play'))throw Error('Reduced motion should start paused');
     for(let i=0;i<6;i++){
       const active=deck.locator('.ld-slide[aria-hidden=false]');
       const fits=await active.evaluate((el,i)=>{
         const stage=el.parentNode.getBoundingClientRect();
         return el===el.parentNode.children[i] && [...el.querySelectorAll('*')].every(node=>{
           const r=node.getBoundingClientRect();
           return r.left>=stage.left-2 && r.right<=stage.right+2 && r.bottom<=stage.bottom+2;
         });
       },i);
       if(!fits)throw Error('Carousel slide '+i+' clipped or inactive');
       await deck.locator('.ld-next').click({timeout:2500});
     }
     await deck.locator('.ld-prev').click({timeout:2500});
     if(await deck.locator('.ld-dots button:last-child').getAttribute('aria-current')!=='true')throw Error('Previous failed');
     if(width===1280){
       await page.clock.install();
       await page.emulateMedia({reducedMotion:'no-preference'});
       await page.waitForFunction(()=>document.querySelector('.ld-toggle').textContent.includes('Pause'),null,{timeout:2500});
       await page.clock.fastForward(15100);
       if(await deck.locator('.ld-dots button:first-child').getAttribute('aria-current')!=='true')throw Error('Autoplay failed');
       await toggle.click({timeout:2500});
       await page.clock.fastForward(15100);
       if(await deck.locator('.ld-dots button:first-child').getAttribute('aria-current')!=='true')throw Error('Pause failed');
       await page.emulateMedia({reducedMotion:'reduce'});
     }
   }
   const theme=await page.evaluate(()=>{
     const footer=document.querySelector('footer');
     const header=document.getElementById('aria-global-nav');
     return document.body.classList.contains('aria-cosmic') &&
       getComputedStyle(document.body).colorScheme==='light' &&
       !!footer && !!footer.querySelector('a[href$="COPYRIGHT.md"]') && footer.querySelectorAll('.aria-footer-hrtechify-logo').length===1 &&
       !!header && !!header.querySelector('.aria-global-brand') &&
       !!document.querySelector('.aria-mobile-bottom-dock');
   });
   if(!theme)throw Error('Shared theme, footer rights notice, or ARIA 4 navigation is missing');
   const issue=await page.evaluate(()=>{
    const root=document.documentElement,body=document.body;
    const viewport=window.innerWidth;
    const scrollWidth=Math.max(root.scrollWidth,body?.scrollWidth||0);
    const flagged=[...document.querySelectorAll('h1,h2,h3,p,.tile,.panel,.card,.option,.report-card')].filter(el=>{
      const style=getComputedStyle(el);if(style.display==='none'||style.visibility==='hidden')return false;
      const r=el.getBoundingClientRect();
      return r.width>viewport+3||r.right>viewport+10||r.left< -10;
    }).slice(0,6).map(el=>({tag:el.tagName,text:el.textContent.trim().slice(0,40),width:Math.round(el.getBoundingClientRect().width),right:Math.round(el.getBoundingClientRect().right)}));
    return {viewport,scrollWidth,flagged};
   });
   const overflow=issue.scrollWidth>width+5;
   const navCheck=await page.evaluate(()=>{
     const bar=document.getElementById('aria-global-nav');
     if(!bar)return {present:false};
     const box=bar.getBoundingClientRect();
     return {present:true,position:getComputedStyle(bar).position,top:box.top,height:box.height,links:bar.querySelectorAll('nav a').length};
   });
   await page.evaluate(()=>window.scrollTo(0,Math.min(900,document.documentElement.scrollHeight-window.innerHeight)));
   await page.waitForTimeout(35);
   const pinned=await page.evaluate(()=>{
     const bar=document.getElementById('aria-global-nav');
     return !!bar&&getComputedStyle(bar).position==='fixed'&&Math.abs(bar.getBoundingClientRect().top)<3;
   });
   const expectedVideo=name!=='index.html'||await page.evaluate(()=>{
     const video=document.querySelector('#aria-film-local');
     return !!video&&!!video.querySelector('source[src="ARIA3_web_720p.mp4"]');
   });
   const expectedPrivacy=name!=='guided-tour.html'||await page.evaluate(()=>{
     const box=document.querySelector('.aria-owner-privacy');
     return !!box&&box.textContent.includes('product owner');
   });
   if(overflow||!pinned||!expectedVideo||!expectedPrivacy){
     failed++;console.error('LAYOUT/ACCESSIBILITY CHECK',name,width,JSON.stringify({overflow,issue,navCheck,pinned,expectedVideo,expectedPrivacy}));
   }else console.log('OK',name,width,'scroll='+issue.scrollWidth,'nav='+navCheck.links,'pinned='+pinned);
   if(overflow&&failed<10){await fs.mkdir(path.join(root,'layout-failures'),{recursive:true});await page.screenshot({path:path.join(root,'layout-failures',name.replace('.html','')+'-'+width+'.png'),fullPage:true});}
  }catch(e){failed++;console.error('PAGE ERROR',name,width,String(e).slice(0,300));}
 }
 await page.close();
}
try {
  const {testReceiptPanel} = await import('./receipt-panel.mjs');
  await testReceiptPanel(browser, widths);
  const {testGovernanceLab} = await import('./governance-lab-browser.mjs');
  await testGovernanceLab(browser,widths);
  const {testHRLeadership} = await import('./hr-leadership-browser.mjs');
  await testHRLeadership(browser,widths);
} finally { await browser.close();await site.close(); }
if(failed){console.error(failed+' layout check(s) failed');process.exit(1);}
console.log('All ARIA pages passed horizontal-overflow checks across desktop, tablet and mobile.');
