import {chromium} from 'playwright';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const names=['index.html','guided-tour.html','technology-explained.html','explore.html','mission-control.html','workspace.html','studio.html','agent-access.html','agent-connector.html','agent-network.html','operations.html','pilot.html','hr.html'];
const widths=[375,768,1280];const browser=await chromium.launch({headless:true});let failed=0;
for(const width of widths){
 const page=await browser.newPage({viewport:{width,height:850},deviceScaleFactor:1,reducedMotion:'reduce'});
 for(const name of names){
  const url=pathToFileURL(path.join(root,name)).href;
  try{
   await page.goto(url,{waitUntil:'domcontentloaded',timeout:15000});
   await page.waitForTimeout(60);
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
   if(overflow){failed++;console.error('LAYOUT OVERFLOW',name,width,JSON.stringify(issue));}
   else console.log('OK',name,width,'scroll='+issue.scrollWidth);
   if(overflow&&failed<10){await fs.mkdir(path.join(root,'layout-failures'),{recursive:true});await page.screenshot({path:path.join(root,'layout-failures',name.replace('.html','')+'-'+width+'.png'),fullPage:true});}
  }catch(e){failed++;console.error('PAGE ERROR',name,width,String(e).slice(0,300));}
 }
 await page.close();
}
await browser.close();
if(failed){console.error(failed+' layout check(s) failed');process.exit(1);}
console.log('All ARIA pages passed horizontal-overflow checks across desktop, tablet and mobile.');
