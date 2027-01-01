import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {readdir,mkdir,writeFile} from 'node:fs/promises';
import {startSite,localOnly} from './local-site-server.mjs';
const site=await startSite(process.cwd());
const pages=(await readdir('.')).filter(n=>n.endsWith('.html')).sort();
const widths=[390,1440,1920];
const peerGroups='.founder-path-grid,.ew-choice-grid,.an-cards,.leader-grid,.aria42-grid,.anc-chapters,.anc-metrics,.run-kpis,.run-execs,.aria-start-grid,.wi-finding-grid,.wi-factors,.wi-outcomes,.wi-maturity,.har-outcomes,.aria-activity-metrics,.founder-collab-grid,.wa-agent-grid,#case-list,.landing-cards,.metrics,.grid,.steps,.how,#f-list';
const all=[],issues=[];await mkdir('visual-system-evidence',{recursive:true});
try{for(const engine of [chromium,webkit]){
 const browser=await engine.launch({headless:true});
 try{for(const width of widths){let checked=0;
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});await localOnly(p,site.origin);
  try{for(const name of pages){
   await p.goto(site.origin+'/'+name,{waitUntil:'domcontentloaded'});await p.locator('#aria-global-nav').waitFor();
   const result=await p.evaluate(({peerGroups,width})=>{
    const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom}};
    const vis=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
    const colors=e=>{const s=getComputedStyle(e);return [s.backgroundColor,s.color,s.borderTopColor]};
    const nav=width<=860?document.querySelector('.aria-mobile-bottom-dock'):document.querySelector('#aria-global-nav .aria-global-links');
    const report={width:innerWidth,scrollWidth:document.documentElement.scrollWidth,bodyBg:getComputedStyle(document.body).backgroundColor,navColors:[...nav.querySelectorAll('a')].filter(vis).map(colors),heading:document.querySelector('main h1')?.textContent.trim()??'',chapterLabel:/chapter\s+\d+\s+of\s+\d+|next chapter/i.test(document.body.innerText),groups:[],founder:null};
    for(const group of document.querySelectorAll(peerGroups)){
     if(!vis(group))continue;
     const gs=getComputedStyle(group);if(gs.display!=='grid')continue;
     const cols=gs.gridTemplateColumns.split(' ').map(x=>parseFloat(x)).filter(Number.isFinite);
     if(cols.length<2||Math.max(...cols)-Math.min(...cols)>3)continue;
     const children=[...group.children].filter(vis);
     if(children.length<2)continue;
     if(group.matches(".grid,.metrics,.steps,.how,.landing-cards,#f-list")&&!children.every(el=>el.matches("article,.card,.case,.tile,.metric,.step,.landing-card,.feature,.dept-card")))continue;
     // Deliberate spanning/two-panel layouts remain functional exceptions, not peer cards.
     if(children.some(el=>{const s=getComputedStyle(el);return s.gridColumnStart!=='auto'||s.gridColumnEnd!=='auto'||s.position==='absolute'}))continue;
     for(let i=0;i<children.length;i+=cols.length){
      const peers=children.slice(i,i+cols.length);if(peers.length<2)continue;
      const boxes=peers.map(box), spread=k=>Math.max(...boxes.map(b=>b[k]))-Math.min(...boxes.map(b=>b[k]));
      report.groups.push({group:group.id||group.className,row:i/cols.length,count:peers.length,topDelta:spread('y'),widthDelta:spread('w'),heightDelta:spread('h')});
     }
    }
    const cards=[...document.querySelectorAll('.founder-path-grid>.founder-path')];
    if(cards.length)report.founder=cards.map(c=>({card:box(c),heading:box(c.querySelector('h2')),note:box(c.querySelector('.founder-path-note')),primary:box(c.querySelector('.founder-path-action')),secondary:box(c.querySelector('.founder-card-secondary')),color:colors(c.querySelector('.founder-path-action')),background:getComputedStyle(c).backgroundColor,description:box(c.querySelector('.founder-path-description'))}));
    return report;
   },{peerGroups,width});
   checked++;const key=engine.name()+' '+width+' '+name;
   if(result.chapterLabel)issues.push(key+' visible chapter label');
   if(result.scrollWidth>result.width+5)issues.push(key+' overflow '+result.scrollWidth);
   if(result.bodyBg!=='rgb(245, 248, 252)')issues.push(key+' canvas '+result.bodyBg);
   if(!result.navColors.length||result.navColors.some(c=>!['rgb(233, 243, 251)','rgb(255, 255, 255)'].includes(c[0])||c[1]!=='rgb(32, 52, 74)'))issues.push(key+' navigation palette '+JSON.stringify(result.navColors));
   for(const g of result.groups){if(g.topDelta>3||g.widthDelta>3||g.heightDelta>3)issues.push(key+' peer cards '+JSON.stringify(g))}
   if(result.founder){
    const cards=result.founder;
    const spread=(arr,k)=>Math.max(...arr.map(a=>a[k]))-Math.min(...arr.map(a=>a[k]));
    if(cards.length!==4||spread(cards.map(x=>x.card),'h')>2||spread(cards.map(x=>x.card),'w')>2)issues.push(key+' unequal founder card boxes '+JSON.stringify(cards));
    const rows=width>=1051?[cards]:width>=601?[cards.slice(0,2),cards.slice(2)]:cards.map(c=>[c]);
    for(const row of rows){const base=row[0].card.y;
     if(row.length>1){for(const k of ['card','heading','note','primary','secondary'])if(spread(row.map(x=>x[k]),'y')>2)issues.push(key+' founder '+k+' misaligned');}
     for(const c of row){if(c.background!=='rgb(255, 255, 255)'||c.color[0]!=='rgb(8, 99, 186)'||Math.abs(c.primary.h-50)>2||Math.abs(c.secondary.h-38)>2)issues.push(key+' founder color or CTA size '+JSON.stringify(c));if(c.secondary.bottom>c.card.bottom+1)issues.push(key+' clipped founder card content')}
    }
    if(engine===chromium)await p.locator('#product-paths').screenshot({path:'visual-system-evidence/home-cards-'+width+'.png',animations:'disabled'});
   }
   if(engine===chromium&&['enterprise-workflow.html','agent-connector.html','aria-explore.html','ai-native-company.html'].includes(name)&&width===1440)await p.screenshot({path:'visual-system-evidence/'+name.replace('.html','')+'-1440.png',animations:'disabled'});
   all.push({engine:engine.name(),width,page:name,...result});
  }}finally{await p.close()}
  console.log('VISUAL SYSTEM',engine.name(),width,checked,'pages');
 }}finally{await browser.close()}
}}finally{await site.close()}
await writeFile('visual-system-evidence/geometry.json',JSON.stringify({checks:all.length,issues,all},null,2));
assert.equal(all.length,pages.length*widths.length*2);
for(const issue of issues)console.error(issue);
assert.equal(issues.length,0,'Peer card geometry / palette issues; see evidence');
console.log('PASSED',all.length,'visual system page-view cases; all peer card groups checked');
