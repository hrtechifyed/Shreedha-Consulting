import {chromium} from 'playwright';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const pages=(await fs.readdir(root)).filter(name=>name.endsWith('.html'));
const browser=await chromium.launch({headless:true});
let failures=0;
const channels=color=>{const m=color.match(/rgba?\(([^)]+)\)/);return m?m[1].split(',').slice(0,3).map(Number):null};
const lum=rgb=>rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const surfaces=[
 {selector:'[data-page=technology-explained] .top .brand, [data-page=technology-explained] .top .brand span',background:[255,248,212],minimum:4.5,description:'guide wordmark and subtitle'},
 {selector:'.aria-cosmic-intro',background:[18,56,74],minimum:4.5,description:'intro text'},
 {selector:'.wi-output .wi-note, .wi-output summary, .wi-bars span',background:[33,49,65],minimum:4.5,description:'simulator results'},
 {selector:'.wi-finding-grid article span, .wi-maturity span, .wi-flow span',background:[170,235,219],minimum:4.5,description:'workforce labels'},
 {selector:'.leader-card h2, .leader-card h3',background:[19,44,58],minimum:4.5,description:'dark card heading'},
 {selector:'.leader-card p, .leader-card .leader-note',background:[19,44,58],minimum:4.5,description:'dark card description'},
 {selector:'.leader-card strong.metric',background:[19,44,58],minimum:3,description:'dark card metric'},
 {selector:'.leader-form label, .leader-form legend',background:[227,249,240],minimum:4.5,description:'light form label'},
 {selector:'.leader-kicker',background:[255,249,219],minimum:4.5,description:'light section kicker'},
 {selector:'.leader-action.secondary',background:[20,40,59],minimum:4.5,description:'dark secondary action'},
 {selector:'.aria-global-brandcopy, .aria-global-brandcopy small',background:[255,255,255],minimum:4.5,description:'brand'},
 {selector:'.aria-contact-menu>summary',background:[234,240,255],minimum:4.5,description:'menu'}
];
for(const width of [375,768,1280]){
 const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
 for(const name of pages){
  try{
   await page.goto(pathToFileURL(path.join(root,name)).href,{waitUntil:'domcontentloaded'});
   for(const item of surfaces){
    const samples=await page.locator(item.selector).evaluateAll(els=>els.filter(el=>{const st=getComputedStyle(el);return st.display!=='none'&&st.visibility!=='hidden'&&el.getClientRects().length>0}).slice(0,15).map(el=>({text:el.textContent.trim().slice(0,36),color:getComputedStyle(el).color})));
    for(const sample of samples){const rgb=channels(sample.color);if(!rgb||contrast(rgb,item.background)<item.minimum){failures++;console.error('CONTRAST',name,width,item.description,JSON.stringify(sample),rgb?contrast(rgb,item.background).toFixed(2):'unknown')}}
   }
  }catch(e){failures++;console.error('CONTRAST PAGE ERROR',name,width,String(e))}
 }
 await page.close();
}
await browser.close();
if(failures){console.error(failures+' contrast regressions');process.exitCode=1}
else console.log('Shared navigation, leader cards, form labels and dark controls passed contrast checks across all pages at 375, 768 and 1280px.');
