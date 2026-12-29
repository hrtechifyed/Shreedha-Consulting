import { chromium } from 'playwright';
import { readdir, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {startSite,localOnly} from './local-site-server.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const pages=(await readdir(root)).filter(n=>n.endsWith('.html')).sort();
const widths=[375,768,1280],results=[];
await mkdir(path.join(root,'audit-results'),{recursive:true});
const site=await startSite(root);
const browser=await chromium.launch({headless:true});
for(const width of widths){
 const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
 await localOnly(page,site.origin);
 for(const name of pages){
  const problems=[];
  try{
   await page.goto(site.origin+'/'+name,{waitUntil:'domcontentloaded',timeout:20000});
   await page.waitForTimeout(180);
   const data=await page.evaluate(()=>{
    const visible=el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return s.visibility!=='hidden'&&s.display!=='none'&&r.width>1&&r.height>1};
    const rgb=str=>{const m=str.match(/rgba?\(([^)]+)\)/);return m?m[1].split(',').slice(0,3).map(Number):null};
    const L=c=>c.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
    const ratio=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
    const samples=[],selectors='h1,h2,h3,h4,p,legend,label,button,summary,a,input,textarea,select,small';
    for(const el of document.querySelectorAll(selectors)){
      if(!visible(el)||el.closest('svg,video,audio,[aria-hidden=true],:disabled')||el.closest('.aria-global-skip'))continue;
      const style=getComputedStyle(el),fg=rgb(style.color);
      if(!fg)continue;
      let node=el,bg=null;
      while(node){
       const st=getComputedStyle(node);if(st.backgroundImage!=='none')break;const v=rgb(st.backgroundColor),alpha=Number((st.backgroundColor.match(/rgba?\([^,]+,[^,]+,[^,]+,\s*([^)]+)\)/)||[])[1]??1);
       if(v&&alpha>.96){bg=v;break}
       node=node.parentElement;
      }
      if(!bg)continue; // Complex gradient/transparent layers: cannot measure reliably.
      const c=ratio(fg,bg),min=style.fontSize&&(parseFloat(style.fontSize)>=24||(parseFloat(style.fontSize)>=18.66&&parseInt(style.fontWeight)>=700))?3:4.5;
      if(c<min){samples.push({tag:el.tagName,selector:el.className?.toString().slice(0,50),text:(el.innerText||el.getAttribute('aria-label')||el.placeholder||'').trim().slice(0,55),contrast:Number(c.toFixed(2)),required:min})}
    }
    const header=document.querySelector('#aria-global-nav');
    const footer=document.querySelector('footer');
    const bottom=document.querySelector('.aria-mobile-bottom-dock');
    const overflow=document.documentElement.scrollWidth>innerWidth+5;
    const inputs=[...document.querySelectorAll('input:not([type=hidden]),textarea,select')].filter(visible);
    const unreadableInputs=inputs.filter(el=>{const s=getComputedStyle(el),fg=rgb(s.color),bg=rgb(s.backgroundColor);return !el.matches('[type=checkbox],[type=radio],[type=range],[type=file],:disabled')&&s.backgroundImage==='none'&&fg&&bg&&!s.backgroundColor.includes('rgba(')&&ratio(fg,bg)<4.5}).map(el=>({name:el.name||el.id||el.type,fg:getComputedStyle(el).color,bg:getComputedStyle(el).backgroundColor}));
    const unlabeled=inputs.filter(el=>!el.labels?.length&&!el.getAttribute('aria-label')&&!el.getAttribute('aria-labelledby')&&!el.placeholder).map(el=>el.name||el.id||el.type);
    const buttons=[...document.querySelectorAll('button,[role=button]')].filter(visible);
    const emptyButtons=buttons.filter(el=>!(el.innerText||el.getAttribute('aria-label')||el.title||'').trim()).map(el=>el.outerHTML.slice(0,130));
    return {title:document.title,header:!!header,footer:!!footer,bottom:!!bottom,overflow,contrast:samples.slice(0,30),contrastCount:samples.length,inputs:inputs.length,unreadableInputs,unlabeled:unlabeled.slice(0,10),emptyButtons:emptyButtons.slice(0,10)};
   });
   if(!data.header)problems.push('Missing shared header');
   if(!data.footer)problems.push('Missing footer');
   if(width===375&&!data.bottom)problems.push('Missing mobile dock');
   if(data.overflow)problems.push('Horizontal overflow');
   if(data.contrastCount)problems.push(data.contrastCount+' low-contrast text/control samples');
   if(data.unreadableInputs.length)problems.push(data.unreadableInputs.length+' unreadable inputs');
   if(data.unlabeled.length)problems.push(data.unlabeled.length+' unlabeled inputs');
   if(data.emptyButtons.length)problems.push(data.emptyButtons.length+' unlabeled buttons');
   results.push({page:name,width,status:problems.length?'FAIL':'PASS',problems,...data});
   if(problems.length&&width===375)await page.screenshot({path:path.join(root,'audit-results',name+'.png'),fullPage:true,animations:'disabled',timeout:12000}).catch(()=>{});
  }catch(e){results.push({page:name,width,status:'ERROR',problems:[String(e).slice(0,250)]})}
 }
 await page.close();
}
await browser.close();await site.close();
const lines=['# ARIA page-by-page browser audit','','Generated from Chromium with 375px, 768px and 1280px viewports.','Contrast measurements here cover opaque solid backgrounds only; the separate contrast-regression.mjs checks gradient stops and reports unresolved cases.','','| Page | Mobile | Tablet | Desktop |','|---|---|---|---|'];
for(const name of pages){const row=widths.map(w=>results.find(r=>r.page===name&&r.width===w));lines.push('| '+name+' | '+row.map(r=>r.status+(r.problems?.length?' ('+r.problems.length+')':'')).join(' | ')+' |')}
lines.push('','## Detailed findings');
for(const r of results.filter(x=>x.status!=='PASS'))lines.push('### '+r.page+' @ '+r.width+'px','- '+r.problems.join('; '),...(r.contrast||[]).slice(0,8).map(x=>'- Contrast '+x.contrast+':1 '+x.tag+' '+JSON.stringify(x.text)),'');
await writeFile(path.join(root,'audit-results','page-audit.json'),JSON.stringify(results,null,2));
await writeFile(path.join(root,'audit-results','page-audit.md'),lines.join('\n'));
const failures=results.filter(r=>r.status!=='PASS');
console.log('Audited '+pages.length+' pages at '+widths.length+' viewports ('+results.length+' page/viewport cases).');
console.log('PASS '+(results.length-failures.length)+'; FAIL/ERROR '+failures.length);
for(const r of failures)console.log(r.page+' '+r.width+'px: '+r.problems.join('; '));
if(failures.length)process.exitCode=1;
