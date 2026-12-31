import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// Synthetic, network-free browser exercise for the public case catalogue.
export async function testGovernanceLab(browser,widths){
  const files=new Set([
    'governance-lab.html','governance-lab.js','aria-site-nav.js',
    'aria-site-nav.css','aria-cosmic-theme.css','aria-visual-system.css','aria-cosmic-init.js','aria-workspace-quality.css','data/governance-cases.v1.json','assets/hrtechify-logo.png'
  ]);
  for(const width of widths){
    const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
    const unexpected=[];
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url());
      const file=url.pathname.slice(1);
      if(url.origin!=='https://aria.invalid'||!files.has(file)){unexpected.push(url.pathname);return route.abort();}
      const body=await readFile(new URL('../'+file,import.meta.url));
      const contentType=file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.json')?'application/json':file.endsWith('.png')?'image/png':'text/javascript';
      await route.fulfill({body,contentType});
    });
    try{
      await page.goto('https://aria.invalid/governance-lab.html');
      await page.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('100 matching cases'));
      assert.equal(await page.locator('#case-list article').count(),12);
      assert.equal(await page.locator('#count-total').innerText(),'100');
      assert.equal(await page.locator('#case-category option').count(),10);
      assert.equal(await page.locator('#aria-global-nav').count(),1);
      // A matching answer is hidden until visitor actively chooses.
      await page.locator('#case-list button').first().click();
      assert.equal(await page.locator('#detail-id').innerText(),'ARIA-WCU-0001 · legacy D2');
      assert.equal(await page.locator('#feedback').isVisible(),false);
      await page.locator('button[data-choice=allow]').click();
      assert.match(await page.locator('#feedback').innerText(),/matches the proposed review baseline/i);
      assert.match(await page.locator('#feedback').innerText(),/Transfer 18 points/i);
      await page.locator('button[data-choice=block]').click();
      assert.match(await page.locator('#feedback').innerText(),/differs from the proposed review baseline/i);
      assert.match(await page.locator('#challenge-link').getAttribute('href'),/Challenge%20ARIA-WCU-0001/);
      // Filter to a second category, verify count and page controls.
      await page.locator('#close-detail').click();
      await page.locator('#case-category').selectOption('RCA');
      await page.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('10 matching cases'));
      assert.equal(await page.locator('#case-list article').count(),10);
      await page.locator('#case-search').fill('owner');
      const count=await page.locator('#case-list article').count();
      assert.ok(count>0&&count<=10);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),true,'horizontal overflow at '+width);
      assert.deepEqual(unexpected,[]);
      console.log('Governance Lab interactive browser check passed',width);
    }finally{await page.close();}
  }
}
