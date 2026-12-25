const fs=require('node:fs');const assert=require('node:assert/strict');const read=p=>fs.readFileSync(p,'utf8');const home=read('index.html'),tour=read('guided-tour.html'),nav=read('aria-site-nav.js');assert.match(home,/aria-product-experience\.js/);assert.match(home,/aria-product-experience\.css/);assert.match(tour,/quality-boundary/);assert.match(tour,/preparedReport/);assert.match(tour,/liveReport/);assert.match(nav,/aria-contact-menu/);assert.match(nav,/aria-mobile-bottom-dock/);assert.match(nav,/aria-footer-hrtechify-logo/);assert.match(nav,/hrtechify-logo\.png/);for(const p of ['aria-product-experience.js','aria-product-experience.css','aria-site-nav.css','workspace.html','PRODUCT-QUALITY-GATE.md'])assert.ok(fs.statSync(p).size>100,p+' missing');console.log('PASS: ARIA static UX/route/evidence smoke checks. Browser and user tests still required.');

for(const page of fs.readdirSync('.').filter(p=>p.endsWith('.html'))){
  assert.match(read(page),/© 2026 HRTechify[^\n]*COPYRIGHT\.md/,page+' needs a visible rights notice');
}
assert.ok(fs.existsSync('COPYRIGHT.md'));
assert.match(nav,/strategy\.html/);
const simulator=read('strategy.html');
assert.doesNotMatch(simulator,/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon/);
const inputs=[1000,50,25,20,150,50];
const modelSource=simulator.slice(simulator.indexOf('function model('),simulator.indexOf('const row='));
const model=require('node:vm').runInNewContext(modelSource+';model',{
  fields:inputs.map((_,i)=>[i]),teams:[['Operations',.5,.6],['Finance',.3,.4],['HR',.2,.3]],
  $:id=>({value:inputs[id],checked:true})
});
assert.equal(model(0,50).net,0);
assert.equal(model(1,0).cost,0);
assert.equal(model(1,50).net,690);
assert.equal(model(1,50).short,true);
assert.equal(model(2,50).short,false);
assert.equal(model(2,50).net,1530);
console.log('PASS: scenario economics, review capacity and page copyright checks');
require('node:child_process').execFileSync(process.execPath,['--test','tests/receipt.test.mjs','tests/public-receipt.test.mjs'],{stdio:'inherit'});
