import './fleet.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(name,'utf8');
const page=read('ai-native-company.html');
const js=read('aria-ai-native.js');
test('company operating model is discoverable and includes six business areas and the four scenario paths',()=>{
 assert.match(read('index.html'),/href="ai-native-company\.html#company-dashboard">Open simulation →/);
 assert.match(read('aria-explore.html'),/href="ai-native-company\.html"/);
 assert.equal((page.match(/class="anc-takeaway"/g)||[]).length,6);assert.doesNotMatch(page,/Six chapters|CHAPTER 0/i);
 assert.deepEqual([...page.matchAll(/data-decision="(.*?)"/g)].map(m=>m[1]),['approve','conditional','rescope','reject']);
 assert.deepEqual([...page.matchAll(/data-result="(.*?)"/g)].map(m=>m[1]),['approve','conditional','rescope','reject']);
 assert.match(page,/Nothing is submitted, signed or executed/);
 assert.doesNotMatch(js,/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage/);
 assert.match(page,/P6\) and five consenting human pilot attempts plus independent HR\/OD review \(P7\) remain unverified/);
});
test('snapshot and projected portfolio distinguish signed simulated business, pipeline, liabilities and recognized revenue',()=>{
 for(const text of ['30 Dec 2026','v14.0','₹2.75L','₹5.32L','₹1.10L','₹78K','Simulated recognized revenue</dt><dd><span class="anc-usd" data-inr="0">$0','Additional actual spend</dt><dd><span class="anc-usd" data-inr="0">$0','Pipeline is not contracted business'])assert.ok(page.includes(text),text);
 assert.equal(500000+110000-78000,532000);
 const portfolio=page.match(/<details class="anc-portfolio">[\s\S]*?<\/details>/)[0]; // lakh values
 const proposed=[...portfolio.matchAll(/<dd><span class="anc-usd" data-inr="([0-9]+)"/g)].map(m=>Number(m[1])/100000);
 assert.equal(proposed.length,8);assert.equal(proposed.reduce((a,b)=>a+b,0),47.25);
 assert.equal(47.25+2.75,50);
 assert.equal(5000000+10*1500000,20000000);
 assert.equal(20000000+15*2000000,50000000);
 assert.equal(50000000+16*2500000,90000000);
 assert.equal(1000000*90,90000000);
 assert.match(page,/This is not a current exchange-rate quote/);
 assert.match(page,/not actual revenue, valuation, customer acquisition or a forecast/);
});

test('all currency conversions are USD-first and numerically consistent with the fixed planning rate',()=>{
  const actual=[...page.matchAll(/data-inr="(\d+)">(\$[\d,]+)/g)];
  assert.ok(actual.length>=35,'all displayed values must be checked');
  for(const [,inr,usd] of actual){
    assert.equal(usd,'$'+Math.round(Number(inr)/90).toLocaleString('en-US'),inr);
  }
  const expected={275000:'$3,056',532000:'$5,911',110000:'$1,222',78000:'$867',4725000:'$52,500',1000000:'$11,111',400000:'$4,444',2500000:'$27,778',5000000:'$55,556',20000000:'$222,222',50000000:'$555,556',90000000:'$1,000,000'};
  for(const [inr,usd] of Object.entries(expected))assert.ok(page.includes('data-inr="'+inr+'">'+usd));
  for(const match of page.matchAll(/<dd><span class="anc-usd" data-inr="(\d+)">\$[\d,]+<\/span><small class="anc-inr">(₹[\d.LK]+)<\/small><\/dd>/g)){
    const [,inr,label]=match;const numeric=Number(label.slice(1).replace(/[LK]/,''))*(label.endsWith('L')?100000:label.endsWith('K')?1000:1);
    assert.equal(Math.round(numeric),Number(inr),label);
  }
  assert.match(page,/fixed planning assumption of ₹90 per USD, rounded to the nearest dollar, not live exchange rates/);
  assert.match(read('index.html'),/₹9 crore · planning assumption ₹90\/\$/);
});
test('explicit guided paths preserve both a local example and the existing own-team tools',()=>{
  assert.match(page,/href="#how-to-simulate">Start simulation/);assert.match(read('index.html'),/href="ai-native-company.html#how-to-simulate">How to simulate →/);
  assert.match(page,/How to simulate/);assert.match(page,/No signup/);
  assert.match(page,/Watch agents work/);assert.match(page,/Optional: Play as an executive/);assert.match(page,/Simulate your own company/);
  for(const link of ['href="#snapshot">See the starting dashboard','href="#chairman">Try the Chairman case','href="enterprise-workflow.html?mode=team">Assess my team','href="strategy.html">Compare operating models','href="enterprise-workflow.html?mode=connect#ew-connect">Test my agent (optional)'])assert.ok(page.includes(link),link);
  assert.match(page,/Replay another role/);
  assert.match(page,/they do not create a live company ledger/);
});
