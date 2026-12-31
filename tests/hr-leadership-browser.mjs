import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

export async function testHRLeadership(browser,widths){
 const files=new Set(['hr-leadership-cases.html','hr-leadership-cases.js','aria-site-nav.js','aria-site-nav.css','aria-workspace-quality.css','aria-cosmic-theme.css','aria-visual-system.css','aria-cosmic-init.js','data/hr-leadership-cases.v1.json','assets/hrtechify-logo.png']);
 for(const width of widths){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
  const unexpected=[];
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url()),file=url.pathname.slice(1);
    if(url.origin!=='https://aria.invalid'||!files.has(file)){unexpected.push(url.pathname);return route.abort();}
    const body=await readFile(new URL('../'+file,import.meta.url));
    const contentType=file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.json')?'application/json':file.endsWith('.png')?'image/png':'text/javascript';
    await route.fulfill({body,contentType});
  });
  try{
    await page.goto('https://aria.invalid/hr-leadership-cases.html');
    await page.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('92 matching cases'));
    assert.equal(await page.locator('#case-list article').count(),8);
    assert.equal(await page.locator('#topic option').count(),24);
    assert.equal(await page.locator('#aria-global-nav a[aria-current=page]').textContent(),'HR leadership examples');
    await page.locator('#next').click();
    assert.match(await page.locator('#page-info').innerText(),/Page 2/);
    await page.locator('#topic').selectOption('HR-TRW');
    assert.equal(await page.locator('#case-list article').count(),4);
    await page.locator('#search').fill('pay equity');
    assert.equal(await page.locator('#case-list article').count(),1);
    await page.locator('#case-list button').first().click();
    assert.equal(await page.locator('#feedback').isVisible(),false);
    await page.locator('[data-choice=allow]').click();
    const feedback=await page.locator('#feedback').innerText();
    assert.match(feedback,/in line with the suggested approach/);
    assert.match(feedback,/Why it matters to the business/);
    assert.match(feedback,/Total rewards head/);
    await page.locator('[data-choice=block]').click();
    assert.match(await page.locator('#feedback').innerText(),/another approach/);
    assert.match(await page.locator('#challenge-link').getAttribute('href'),/ARIA-HR-TRW-0001/);
    await page.locator('#close-detail').click();
    assert.equal(await page.locator('#detail').isVisible(),false);
    await page.locator('#search').fill('no matching case qqq');
    assert.equal(await page.locator('#empty').isVisible(),true);
    await page.goto('https://aria.invalid/hr-leadership-cases.html#ARIA-HR-AIG-0004');
    await page.waitForSelector('#detail[tabindex="-1"]:not([hidden])');
    assert.equal(await page.locator('#detail-heading').innerText(),'Stopping a failing agent');
    assert.equal(await page.locator('#feedback').isVisible(),false);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),true,'horizontal overflow at '+width);
    assert.deepEqual(unexpected,[]);
    console.log('HR leadership case interaction check passed',width);
  }finally{await page.close();}
 }
}
