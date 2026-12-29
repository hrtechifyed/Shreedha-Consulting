import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';
import {startSite,localOnly} from './local-site-server.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const pages=(await fs.readdir(root)).filter(name=>name.endsWith('.html')).sort();
const site=await startSite(root);
const browser=await chromium.launch({headless:true});
let failures=0, reviewed=0, unresolved=0;
try {
 for(const width of [375,768,1280]){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
  await localOnly(page,site.origin);
  for(const name of pages){
   await page.goto(site.origin+'/'+name,{waitUntil:'domcontentloaded'});
   // Audit default content and disclosures, including the shared navigation menu.
   await page.evaluate(()=>document.querySelectorAll('details').forEach(el=>el.open=true));
   const result=await page.evaluate(()=>{
    const parse=s=>[...s.matchAll(/rgba?\(([^)]+)\)/g)].map(m=>m[1].split(',').map(Number));
    const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
    const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
    const blend=(a,b)=>a.slice(0,3).map((v,i)=>v*(a[3]??1)+b[i]*(1-(a[3]??1)));
    function backgrounds(el){
     const s=getComputedStyle(el),solid=parse(s.backgroundColor)[0]??[0,0,0,0];
     if(s.backgroundImage.includes('url(')||s.backgroundImage.includes('image-set(')) return null;
     if(s.backgroundClip.includes('text'))return null;
     const stops=parse(s.backgroundImage);
     if(s.backgroundImage!=='none'&&(!stops.length||s.backgroundImage.split('gradient(').length>2))return null;
     if(stops.length&&stops.every(c=>(c[3]??1)===1))return stops;
     if((solid[3]??1)===1)return stops.length?stops.map(c=>blend(c,solid)):[solid];
     const underlying=el.parentElement?backgrounds(el.parentElement):[[255,255,255]];
     if(!underlying)return null;
     const base=underlying.map(b=>blend(solid,b));
     return stops.length?base.flatMap(b=>stops.map(c=>blend(c,b))):base;
    }
    const issues=[],unknown=[];
    let measured=0;
    for(const el of document.querySelectorAll('body *')){
     if(el.closest('svg,video,audio,script,style,template,[hidden],:disabled'))continue;
     const st=getComputedStyle(el);
     if(!el.getClientRects().length||st.visibility!=='visible'||st.display==='none'||el.closest('[aria-hidden=true]'))continue;
     if(el.closest('details:not([open])')&&!el.closest('summary'))continue;
     const direct=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
     const control=el.matches('input:not([type=hidden],[type=radio],[type=checkbox],[type=range],[type=file]),textarea,select');
     if(!direct&&!control)continue;
     if(el.closest('.aria-global-skip')&&el.getBoundingClientRect().bottom<0)continue;
     const label=direct||el.value||el.placeholder||el.getAttribute('aria-label')||el.id||el.tagName;
     const description={tag:el.tagName,cls:el.className.toString().slice(0,80),text:label.slice(0,65)};
     const fg=parse(st.color)[0], bg=backgrounds(el);
     // Non-solid imagery, text-clipped gradients, stacked gradients and opacity need visual review.
     if(!fg||!bg||[el,...ancestors(el)].some(n=>Number(getComputedStyle(n).opacity)<1)){unknown.push(description);continue}
     const minimum=parseFloat(st.fontSize)>=24||(parseFloat(st.fontSize)>=18.66&&parseInt(st.fontWeight)>=700)?3:4.5;
     const value=Math.min(...bg.map(b=>ratio(blend(fg,b),b)));
     measured++;
     if(value<minimum)issues.push({...description,ratio:Number(value.toFixed(2)),minimum,foreground:st.color,backgrounds:bg});
     if(control&&el.placeholder&&!el.value){
      const ps=getComputedStyle(el,'::placeholder'),pf=parse(ps.color)[0];
      if(pf){const pc=Math.min(...bg.map(b=>ratio(blend([...pf.slice(0,3),(pf[3]??1)*Number(ps.opacity)],b),b)));measured++;if(pc<4.5)issues.push({...description,placeholder:true,ratio:Number(pc.toFixed(2)),minimum:4.5});}
     }
    }
    function* ancestors(el){for(let p=el.parentElement;p;p=p.parentElement)yield p}
    return {issues,unknown,measured};
   });
   reviewed+=result.measured;unresolved+=result.unknown.length;failures+=result.issues.length;
   if(result.issues.length)console.error('CONTRAST',name,width,JSON.stringify(result.issues));
   if(result.unknown.length)console.log('VISUAL REVIEW',name,width,JSON.stringify(result.unknown.slice(0,10)), 'total',result.unknown.length);
   // Precise checks for the reported guide defects; the surface has only opaque gradient stops.
   if(name==='technology-explained.html'){
    const notice=page.locator('.aria-learning-guide .notice strong').filter({hasText:'How do I get a private token?'});
    if(await notice.count()!==1||!(await notice.isVisible())){failures++;console.error('Reported notice not found/visible',width)}
    if(await page.locator('header.top').isVisible()){failures++;console.error('Duplicate legacy header visible',width)}
   }
  }
  await page.close();
 }
} finally {await browser.close();await site.close()}
console.log(`Audited ${pages.length} pages × 3 viewports; measured ${reviewed} text samples, ${failures} failures, ${unresolved} samples require visual review.`);
if(failures)process.exitCode=1;
