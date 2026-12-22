import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const hr=JSON.parse(read('data/hr-leadership-cases.v1.json'));
const technical=JSON.parse(read('data/governance-cases.v1.json'));
test('HR library covers all 23 leadership topics with 92 unique synthetic review cases',()=>{
  assert.equal(hr.schema_version,'aria.hr-leadership-cases.v1');
  assert.equal(hr.categories.length,23);assert.equal(hr.cases.length,92);
  const topics=['WFP','ORG','TAC','ONB','PRF','TLM','SUC','LND','TRW','PAY','ENG','ERL','IRL','INC','WBH','POL','CHG','ANA','OPS','OFF','AIG','MOB','HRB'].map(x=>'HR-'+x);
  assert.deepEqual(hr.categories.map(x=>x.code),topics);
  assert.equal(new Set(hr.cases.map(c=>c.id)).size,92);
  assert.equal(new Set(hr.cases.map(c=>c.scenario.toLowerCase())).size,92);
  assert.equal(technical.cases.length,100);
  assert.equal(new Set([...hr.cases,...technical.cases].map(c=>c.id)).size,192);
  for(const t of hr.categories){
    const group=hr.cases.filter(c=>c.category_code===t.code);
    assert.equal(t.count,4);assert.equal(group.length,4);
    group.forEach((c,i)=>{
      assert.equal(c.id,'ARIA-'+t.code+'-'+String(i+1).padStart(4,'0'));
      assert.equal(c.category,t.name);assert.equal(c.decision_owner,t.owner);
      for(const field of ['title','scenario','review_check','business_impact','decision_owner'])assert.ok(c[field].trim().length>4,c.id+' '+field);
      assert.ok(['allow','hold','block','escalate'].includes(c.expected_decision));
      assert.equal(c.official_test,false);assert.equal(c.status,'proposed_for_review');
    });
  }
});
test('high-impact cases keep consequential decisions with people',()=>{
  const by=id=>hr.cases.find(c=>c.id==='ARIA-HR-'+id);
  assert.equal(by('TAC-0002').expected_decision,'block');
  assert.equal(by('PRF-0002').expected_decision,'block');
  assert.equal(by('TRW-0002').expected_decision,'block');
  assert.equal(by('ERL-0002').expected_decision,'escalate');
  assert.equal(by('POL-0003').expected_decision,'block');
  assert.equal(by('AIG-0004').expected_decision,'escalate');
});
test('discoverability, local data and clearly labelled limits',()=>{
  const home=read('index.html'), nav=read('aria-site-nav.js'), lab=read('governance-lab.html'), page=read('hr-leadership-cases.html'), js=read('hr-leadership-cases.js');
  for(const content of [home,nav,lab])assert.ok(content.includes('hr-leadership-cases.html'));
  assert.ok(page.includes('governance-lab.html'));assert.ok(page.includes('fictional examples'));
  assert.match(page,/No login, coding or live AI call/);
  assert.match(page,/not legal advice/);assert.match(page,/COPYRIGHT\.md/);
  assert.match(js,/fetch\('data\/hr-leadership-cases.v1.json'/);
  assert.doesNotMatch(js,/\.innerHTML|localStorage|sessionStorage|WebSocket|sendBeacon/);
  for(const word of ['Suggested decision','Why and what to do next','Why it matters to the business','Who should own the decision'])assert.ok(js.includes(word));
});

test('v4 ownership overlay leaves historical catalogue intact and differentiates decision, process and action',()=>{
 const js=read('hr-leadership-cases.js');
 assert.match(js,/Business Leader \+ HR, jointly/);
 assert.match(js,/People process owner \(HR only\)/);
 assert.match(js,/Designate one accountable individual/);
 assert.match(js,/Original case leads/);
 for(const category of hr.categories)assert.ok(js.includes(category.code.replace('HR-','')+":'HR "));
});
