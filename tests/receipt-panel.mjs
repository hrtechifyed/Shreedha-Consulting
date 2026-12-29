import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

export async function testReceiptPanel(browser, widths) {
  for (const width of widths) {
    const page = await browser.newPage({viewport:{width,height:850}});
    page.setDefaultTimeout(5000);
    const files = ['workforce-assessment.html','receipt-panel.mjs','receipt-check.mjs',
      'receipt-sample.mjs','receipt-public.mjs','cloudflare-worker/src/workforce.mjs',
      'aria-cosmic-theme.css','aria-cosmic-init.js','aria-workspace-quality.css','aria-site-nav.css','aria-site-nav.js','assets/hrtechify-logo.png'];
    const unexpected = [];
    await page.route('**/*',async route=>{
      const url = new URL(route.request().url());
      const path = url.pathname.slice(1);
      if (url.origin!=='https://aria.invalid' || !files.includes(path)) {
        unexpected.push(url.pathname);
        return route.abort();
      }
      return route.fulfill({body:await readFile(new URL('../'+path,import.meta.url)),
        contentType:path.endsWith('.png')?'image/png':path.endsWith('.html')?'text/html; charset=utf-8':path.endsWith('.css')?'text/css':'text/javascript'});
    });
    try {
      await page.goto('https://aria.invalid/workforce-assessment.html');
      await page.click('#task');
      const before = await page.innerText('#results');
      assert.ok(before.includes('Evidence: supplied fixture'));
      await page.context().setOffline(true);
      await page.goto('https://aria.invalid/workforce-assessment.html#receipt');
      if (!(await page.locator('#receipt > details').evaluate(el=>el.open))) await page.locator('#receipt > details > summary').click();
      await page.waitForSelector('#loadReceipt');
      await page.click('#loadReceipt');
      await page.click('#check');
      await page.waitForSelector('#verdict p');
      assert.match(await page.innerText('#verdict'),/pass.*unverified/s);
      await page.click('#report summary');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.fill('#expected','ac000000-0000-4000-8000-000000000000');
      assert.equal(await page.innerText('#verdict'),'');
      await page.click('#check');
      await page.waitForSelector('#verdict p');
      assert.match(await page.innerText('#verdict'),/mismatched/);
      await page.fill('#receiptText','{}');
      await page.click('#check');
      assert.match(await page.innerText('#verdict'),/rejected/);
      await page.click('#clearReceipt');
      assert.equal(await page.innerText('#results'),before);
      const id='4e51a708-7a36-4785-bb98-91f95201e176';
      const base='https://raw.githubusercontent.com/hrtechifyed/Shreedha-Consulting/3ac24d9a03dc48a7882721442571ebadfca4ac6f/receipts/'+id;
      await page.context().setOffline(false);
      for (const suffix of ['.json','.signed.json']) {
        await page.route(base+suffix,route=>route.fulfill({
          headers:{'Access-Control-Allow-Origin':'*'},
          body:readCache.get(suffix),contentType:'application/json'
        }));
      }
      const readCache=new Map();
      for (const suffix of ['.json','.signed.json'])
        readCache.set(suffix,await readFile(new URL('../receipts/'+id+suffix,import.meta.url)));
      await page.click('#witness');
      await page.locator('#online > p').first().waitFor();
      assert.match(await page.innerText('#online'),/resolved.*verified against pinned run key.*HTTP 200/s);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.click('#clearReceipt');
      assert.equal(await page.innerText('#online'),'');
      assert.deepEqual(unexpected,[]);
      console.log('Offline receipt panel passed',width);
    } finally { await page.close(); }
  }
}
