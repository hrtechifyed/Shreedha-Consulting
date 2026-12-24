import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {startSite,localOnly} from './local-site-server.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const site=await startSite(root);
try {
  for(const engine of [chromium,webkit]){
    const browser=await engine.launch({headless:true});
    try {
      for(const width of [320,375,390,430,768,1280]){
        const page=await browser.newPage({viewport:{width,height:844},isMobile:width<=430,hasTouch:width<=430});
        await localOnly(page,site.origin);
        try {
          for(const name of ['index.html','business-value.html','assess-agents.html','aria-explore.html','transparency.html']){
            await page.goto(site.origin+'/'+name,{waitUntil:'domcontentloaded'});
            const layout=await page.evaluate(()=>{
              const box=el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,height:r.height}};
              const header=document.querySelector('#aria-global-nav');
              const dock=document.querySelector('.aria-mobile-bottom-dock');
              const links=[...dock.querySelectorAll('a')];
              return {header:box(header),dock:box(dock),dockVisible:getComputedStyle(dock).display!=='none',headerLinksVisible:getComputedStyle(header.querySelector('.aria-global-links')).display!=='none',labels:links.map(a=>a.querySelector('.aria-global-label').textContent),linkBoxes:links.map(box),menu:box(header.querySelector('.aria-more-menu summary')),viewport:innerWidth};
            });
            const ctx=engine.name()+' '+name+' '+width+' '+JSON.stringify(layout);
            if(width<=700){
              assert.equal(layout.dockVisible,true,ctx);
              assert.equal(layout.headerLinksVisible,false,ctx);
              assert.deepEqual(layout.labels,['Home','Value','Assess','Explore','Trust'],ctx);
              assert.ok(layout.header.height<95,ctx);
              assert.ok(layout.menu.right<=width+1,ctx);
              assert.ok(layout.dock.left>=-1&&layout.dock.right<=width+1,ctx);
              for(const item of layout.linkBoxes)assert.ok(item.left>=-1&&item.right<=width+1&&item.right>item.left,ctx);
            }else assert.equal(layout.dockVisible,false,ctx);
          }
        }finally{await page.close()}
      }
    }finally{await browser.close()}
  }
}finally{await site.close()}
console.log('ARIA mobile navigation responsive contract passed');
