import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

export async function testReceiptPanel(browser, widths) {
  for (const width of widths) {
    const page = await browser.newPage({viewport:{width,height:850}});
    page.setDefaultTimeout(5000);
    const files = ['workforce-assessment.html','receipt-panel.mjs','receipt-check.mjs',
      'receipt-sample.mjs','cloudflare-worker/src/workforce.mjs'];
    const unexpected = [];
    await page.route('**/*',async route=>{
      const url = new URL(route.request().url());
      const path = url.pathname.slice(1);
      if (url.origin!=='https://aria.invalid' || !files.includes(path)) {
        unexpected.push(url.pathname);
        return route.abort();
      }
      return route.fulfill({body:await readFile(new URL('../'+path,import.meta.url)),
        contentType:path.endsWith('.html')?'text/html; charset=utf-8':'text/javascript'});
    });
    try {
      await page.goto('https://aria.invalid/workforce-assessment.html');
      await page.click('#task');
      const before = await page.innerText('#results');
      assert.ok(before.includes('Evidence: supplied fixture'));
      await page.context().setOffline(true);
      await page.click('#receipt > details > summary');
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
      assert.deepEqual(unexpected,[]);
      console.log('Offline receipt panel passed',width);
    } finally { await page.close(); }
  }
}
