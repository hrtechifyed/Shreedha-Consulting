import { chromium, webkit } from 'playwright';
import { readdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {startSite,localOnly} from './local-site-server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pages = (await readdir(root)).filter(name => name.endsWith('.html')).sort();
let checked = 0;
const site=await startSite(root);
try {
// Mobile browser mode is important: desktop viewport tests can hide a zoom-out
// caused by an oversized intrinsic image. WebKit covers the iOS rendering engine.
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch({headless:true,...(engine===webkit&&process.env.ARIA_WEBKIT_WPE?{executablePath:process.env.ARIA_WEBKIT_WPE}:{})});
  try {
    for (const width of [320, 375, 390, 430]) {
      const page = await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3,reducedMotion:'reduce'});
      // This check is exclusively local; never call remote APIs or agents.
      await localOnly(page,site.origin);
      try {
        const targets = width === 375 || width === 390 ? pages : ['index.html','guided-tour.html'];
        for (const name of targets) {
          await page.goto(site.origin+'/'+name,{waitUntil:'domcontentloaded',timeout:15000});
          const logo=page.locator('footer :is(.aria-footer-hrtechify-logo,.aria-footer-logo)');
          // A dynamically inserted, initially offscreen footer can make WebKit's
          // actionability scroll wait indefinitely even with stable geometry.
          // Use a real scroll and assert visible placement + stable geometry.
          await logo.waitFor({state:'visible',timeout:5000});
          assert.equal(await logo.count(),1,engine.name()+' '+name+' '+width+' duplicate footer logo');
          await logo.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));
          await page.waitForFunction(()=>{const el=document.querySelector('footer :is(.aria-footer-hrtechify-logo,.aria-footer-logo)');if(!el)return false;const r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.width>0},null,{timeout:5000});
          await page.waitForFunction(()=>{const img=document.querySelector('footer :is(.aria-footer-hrtechify-logo,.aria-footer-logo) img');return img?.complete&&img.naturalWidth>0},null,{timeout:5000});
          const measure=()=>logo.evaluate(el=>{
            const box=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,height:r.height}};
            const footer=el.closest('footer'),img=el.querySelector('img');
            return {logo:box(el),image:box(img),footer:box(footer),naturalWidth:img.naturalWidth,layoutWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,visualWidth:window.visualViewport?.width??window.innerWidth,visualScale:window.visualViewport?.scale??1};
          });
          const result=await measure();
          await page.waitForTimeout(150);
          const settled=await measure();
          assert.deepEqual(settled,result,engine.name()+' '+name+' '+width+' unstable footer geometry');
          const context=engine.name()+' '+name+' '+width+' '+JSON.stringify(result);
          assert.ok(result.naturalWidth>0,context);
          assert.ok(Math.abs(result.logo.width-84)<1 && Math.abs(result.logo.height-84)<1,context);
          assert.ok(Math.abs(result.image.width-result.image.height)<1 && result.image.width<=84,context);
          assert.ok(result.logo.left>=result.footer.left-1 && result.logo.right<=result.footer.right+1,context);
          assert.ok(Math.abs((result.logo.left+result.logo.right)-(result.footer.left+result.footer.right))<3,context);
          assert.ok(result.footer.left>=-1 && result.footer.right<=width+1,context);
          assert.ok(result.layoutWidth<=width+1 && result.scrollWidth<=width+5 && result.visualWidth<=width+2 && Math.abs(result.visualScale-1)<.02,context);
          checked++;
          console.log('OK',engine.name(),name,width,'logo='+result.logo.width+'×'+result.logo.height);
        }
      } finally { await page.close(); }
    }
  } finally { await browser.close(); }
}
console.log('Mobile footer checks passed: '+checked);
} finally { await site.close(); }
