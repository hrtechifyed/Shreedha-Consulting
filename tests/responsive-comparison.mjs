import {chromium} from 'playwright';
import {readdir,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startSite,localOnly} from './local-site-server.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const pages=(await readdir(root)).filter(n=>n.endsWith('.html')).sort();
const viewports=[{label:'mobile',width:390,height:844},{label:'desktop',width:1440,height:900},{label:'wide',width:1920,height:1080}];
const out=path.join(root,'audit-results','responsive-comparison');
await mkdir(out,{recursive:true});
const site=await startSite(root),browser=await chromium.launch({headless:true});
const results=[];
try{
 for(const vp of viewports){
  const page=await browser.newPage({viewport:{width:vp.width,height:vp.height},deviceScaleFactor:1,reducedMotion:'reduce'});
  await localOnly(page,site.origin);
  try{
   for(const name of pages){
    const result={page:name,viewport:vp.label,width:vp.width,height:vp.height};
    try{
     await page.goto(site.origin+'/'+name,{waitUntil:'domcontentloaded',timeout:20000});
     await page.locator('#aria-global-nav').waitFor({state:'attached',timeout:5000});
     await page.waitForTimeout(100);
     const data=await page.evaluate(()=>{
      const px=v=>Math.round(v);
      const visible=el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return s.visibility!=='hidden'&&s.display!=='none'&&r.width>1&&r.height>1};
      const main=document.querySelector('main');
      const rect=main?.getBoundingClientRect();
      const header=document.querySelector('#aria-global-nav');
      const docHeight=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight);
      const panels=[...document.querySelectorAll('main article,main section,main .card,main .panel,main .tile')]
       .filter(el=>visible(el)&&el.getBoundingClientRect().width>=640&&el.getBoundingClientRect().height>=100
        &&el.innerText.trim().length>20&&el.innerText.trim().length<450
        &&!el.querySelector('article,section,.card,.panel,.tile,video,iframe,canvas,svg,img,form,table,ul,ol,input,select,textarea'));
      const compactCandidates=[];
      for(const el of panels){
       const box=el.getBoundingClientRect(),style=getComputedStyle(el);
       if(style.backgroundColor==='rgba(0, 0, 0, 0)'&&style.borderTopWidth==='0px')continue;
       let left=Infinity,right=-Infinity;
       const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
       let node;while((node=walker.nextNode())){
        if(!node.textContent.trim()||!visible(node.parentElement))continue;
        const range=document.createRange();range.selectNodeContents(node);
        for(const r of range.getClientRects()){if(r.width>2){left=Math.min(left,r.left);right=Math.max(right,r.right)}}
       }
       if(!Number.isFinite(left))continue;
       const span=right-left,unused=1-span/box.width;
       if(unused>=.38)compactCandidates.push({heading:(el.querySelector('h1,h2,h3,h4')?.innerText||el.innerText).trim().slice(0,70),panelWidth:px(box.width),textSpan:px(span),unusedPct:px(unused*100)});
      }
      return {title:document.title,documentHeight:docHeight,scrollScreens:Number((docHeight/innerHeight).toFixed(2)),scrollWidth:document.documentElement.scrollWidth,
       overflow:document.documentElement.scrollWidth>innerWidth+5,mainWidth:rect?px(rect.width):null,mainWidthPct:rect?px(rect.width/innerWidth*100):null,
       mainLeft:rect?px(rect.left):null,mainRightGutter:rect?px(innerWidth-rect.right):null,header:!!header,footer:!!document.querySelector('footer'),
       mobileDock:!!document.querySelector('.aria-mobile-bottom-dock')&&visible(document.querySelector('.aria-mobile-bottom-dock')),compactCandidates:compactCandidates.slice(0,12)};
     });
     Object.assign(result,data);
     const screenshotBase=name.replace(/\.html$/,'')+'-'+vp.label;
     if(vp.label!=='wide'){
      // Top and midpoint, not a claim of pixel-by-pixel full-page inspection.
      await page.screenshot({path:path.join(out,screenshotBase+'-top.jpg'),type:'jpeg',quality:76,animations:'disabled',timeout:12000});
      await page.evaluate(()=>window.scrollTo(0,Math.max(0,(document.documentElement.scrollHeight-innerHeight)*.5)));
      await page.waitForTimeout(70);
      await page.screenshot({path:path.join(out,screenshotBase+'-mid.jpg'),type:'jpeg',quality:76,animations:'disabled',timeout:12000});
      result.screenshots=[screenshotBase+'-top.jpg',screenshotBase+'-mid.jpg'];
     }
     result.status=!data.header||!data.footer||data.overflow||(vp.label==='mobile'&&!data.mobileDock)?'FAIL':'PASS';
    }catch(e){result.status='ERROR';result.error=String(e).slice(0,220)}
    results.push(result);
    console.log(result.status,name,vp.label,'height='+result.documentHeight,'width='+result.mainWidthPct+'%','density-candidates='+String(result.compactCandidates?.length??'unknown'));
   }
  }finally{await page.close()}
 }
}finally{await browser.close();await site.close()}
const lines=['# Mobile and desktop comparison','','Every root HTML page rendered in Chromium at 390×844, 1440×900 and 1920×1080. Mobile and desktop top/midpoint screenshots are included.','PASS covers overflow, shared navigation/footer, and the mobile dock; the separate full-page audit covers computed contrast, inputs and labels.','Density candidates are heuristic whitespace opportunities, not failures; generous paragraph line length or designed margins can be intentional.','','| Page | Mobile | Desktop | Wide desktop | Mobile / desktop scroll screens | Desktop / wide candidate count |','|---|---|---|---|---|---|'];
for(const name of pages){
 const [m,d,w]=viewports.map(v=>results.find(x=>x.page===name&&x.viewport===v.label));
 lines.push('| '+name+' | '+m.status+' | '+d.status+' | '+w.status+' | '+(m.scrollScreens??'—')+' / '+(d.scrollScreens??'—')+' | '+(d.compactCandidates?.length??'—')+' / '+(w.compactCandidates?.length??'—')+' |');
}
await writeFile(path.join(out,'comparison.json'),JSON.stringify(results,null,2));
await writeFile(path.join(out,'comparison.md'),lines.join('\n')+'\n');
const failures=results.filter(x=>x.status!=='PASS');
console.log('COMPARED '+pages.length+' pages × '+viewports.length+' widths; '+(results.length-failures.length)+' pass; '+failures.length+' fail/error');
console.log('DENSITY_CANDIDATES '+JSON.stringify(results.filter(x=>x.viewport==='wide'&&x.compactCandidates?.length).map(x=>({page:x.page,sections:x.compactCandidates.map(c=>({heading:c.heading,unusedPct:c.unusedPct}))}))));
if(failures.length){for(const r of failures)console.error(r.page,r.viewport,r.error??'layout gate');process.exitCode=1}
