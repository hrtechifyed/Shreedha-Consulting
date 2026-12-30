import {chromium} from 'playwright';
import {startSite,localOnly} from './local-site-server.mjs';
import assert from 'node:assert/strict';
const site=await startSite(process.cwd());
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined});
try{
for(const width of [320,375,768,1280]){
 const p=await b.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
 await localOnly(p,site.origin);
 p.setDefaultTimeout(5000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(site.origin+'/ai-native-company.html#how-to-simulate');
 await p.locator('#f-bill strong').first().waitFor();
 const bill=()=>p.locator('#f-bill strong').first().innerText();
 const base=await bill();assert.match(base,/₹.*\$/);
 await p.locator('#f-people').fill('8000');assert.notEqual(await bill(),base);
 await p.locator('#f-dedupe').check();await p.locator('#f-route').check();
 await p.locator('#f-filter').selectOption({label:'Unknown owner'});
 assert.match(await p.locator('#f-list').innerText(),/unverified/);
 await p.locator('#fleet details').evaluateAll(items=>items.forEach(e=>e.open=true));
 await p.locator('#f-fx').fill('100');await p.locator('#f-model').selectOption({index:1});
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 const download=p.waitForEvent('download');await p.locator('#f-export').click();
 assert.equal((await download).suggestedFilename(),'ARIA-founder-scenario.txt');
 await p.locator('#f-reset').click();assert.equal(await bill(),base);
 assert.deepEqual(errors,[]);console.log(width,base);await p.close();
}
}finally{await b.close();await site.close()}
