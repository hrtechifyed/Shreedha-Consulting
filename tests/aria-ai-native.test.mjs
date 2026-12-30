import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(name,'utf8');
const page=read('ai-native-company.html');
const js=read('aria-ai-native.js');
test('founder story is discoverable and includes six chapters and the four scenario paths',()=>{
 assert.match(read('index.html'),/href="ai-native-company\.html">Explore the company experiment/);
 assert.match(read('aria-explore.html'),/href="ai-native-company\.html"/);
 assert.equal([...page.matchAll(/class="anc-number"/g)].length,6);
 assert.deepEqual([...page.matchAll(/data-decision="(.*?)"/g)].map(m=>m[1]),['approve','conditional','rescope','reject']);
 assert.deepEqual([...page.matchAll(/data-result="(.*?)"/g)].map(m=>m[1]),['approve','conditional','rescope','reject']);
 assert.match(page,/Nothing is submitted, signed or executed/);
 assert.doesNotMatch(js,/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage/);
 assert.match(page,/P6\) and five consenting human pilot attempts plus independent HR\/OD review \(P7\) remain unverified/);
});
test('snapshot and projected portfolio distinguish signed simulated business, pipeline, liabilities and recognized revenue',()=>{
 for(const text of ['30 Dec 2026','v14.0','₹2.75L','₹5.32L','₹1.10L','₹78K','Simulated recognized revenue</dt><dd>₹0','Additional actual spend</dt><dd>₹0','Pipeline is not contracted business'])assert.ok(page.includes(text),text);
 assert.equal(500000+110000-78000,532000);
 const portfolio=page.match(/<details class="anc-portfolio">[\s\S]*?<\/details>/)[0]; // lakh values
 const proposed=[...portfolio.matchAll(/<dd>₹([0-9.]+)L<\/dd>/g)].map(m=>Number(m[1]));
 assert.equal(proposed.length,8);assert.equal(proposed.reduce((a,b)=>a+b,0),47.25);
 assert.equal(47.25+2.75,50);
 assert.equal(5000000+10*1500000,20000000);
 assert.equal(20000000+15*2000000,50000000);
 assert.equal(50000000+16*2500000,90000000);
 assert.equal(1000000*90,90000000);
 assert.match(page,/This is not a current exchange-rate quote/);
 assert.match(page,/not actual revenue, valuation, customer acquisition or a forecast/);
});
