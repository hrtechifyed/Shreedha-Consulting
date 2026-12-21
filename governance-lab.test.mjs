import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const catalog=JSON.parse(readFileSync(new URL('./data/governance-cases.v1.json',import.meta.url),'utf8'));
const cases=catalog.cases;
const expected=[['WCU',15],['RCA',10],['DAP',15],['AIN',10],['HIN',10],['OST',10],['BCM',10],['CFR',10],['MCI',10]];
const legacy={D2:'ARIA-WCU-0001',D3:'ARIA-WCU-0002',S1:'ARIA-RCA-0001',S2:'ARIA-RCA-0002',R1:'ARIA-DAP-0001',R2:'ARIA-DAP-0002',R3:'ARIA-DAP-0003',D1:'ARIA-AIN-0001',H1:'ARIA-HIN-0001',H2:'ARIA-HIN-0002',H3:'ARIA-HIN-0003',H4:'ARIA-HIN-0004'};

test('catalogue has 100 cases, nine themes and 12 existing fixtures',()=>{
  assert.equal(catalog.schema_version,'aria.case-library.v1');
  assert.equal(cases.length,100);
  assert.equal(catalog.categories.length,9);
  assert.equal(cases.filter(c=>c.legacy_id!==null).length,12);
  assert.equal(cases.filter(c=>c.legacy_id===null).length,88);
});

test('category codes, permanent ID pattern and per-category sequences never overlap',()=>{
  const ids=new Set();
  for(const [code,count] of expected){
    const group=cases.filter(c=>c.category_code===code);
    assert.equal(group.length,count,code);
    assert.equal(catalog.categories.find(c=>c.code===code)?.count,count);
    group.forEach((c,i)=>{
      assert.equal(c.id,'ARIA-'+code+'-'+String(i+1).padStart(4,'0'));
      assert.match(c.id,/^ARIA-(WCU|RCA|DAP|AIN|HIN|OST|BCM|CFR|MCI)-\d{4}$/);
      assert.equal(ids.has(c.id),false,'duplicate ID: '+c.id);ids.add(c.id);
    });
  }
  assert.equal(ids.size,100);
  assert.deepEqual(cases.map(c=>Number(c.catalogue_number)),Array.from({length:100},(_,i)=>i+1));
});

test('legacy Phase 2 references are mapped once and remain traceable',()=>{
  for(const [old,id] of Object.entries(legacy)){
    const matches=cases.filter(c=>c.legacy_id===old);
    assert.equal(matches.length,1,old);
    assert.equal(matches[0].id,id,old);
    assert.equal(matches[0].status,'implemented_in_open_pr_9');
  }
  assert.equal(catalog.source_phase2_commit,'7739dfccae36193505fcdac1bcb0ba747f924c5f');
});

test('all scenarios contain review rationale and supported proposed outcomes',()=>{
  const normalized=new Set();
  for(const c of cases){
    assert.equal(c.official_test,false,'should never auto-certify: '+c.id);
    assert.ok(c.scenario.length>=20,c.id);
    assert.ok(c.review_check.length>=18,c.id);
    assert.ok(['allow','block','escalate','hold'].includes(c.expected_decision),c.id);
    const key=c.scenario.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
    assert.equal(normalized.has(key),false,'duplicate scenario wording '+c.id);normalized.add(key);
    assert.equal(c.status,c.legacy_id?'implemented_in_open_pr_9':'proposed_for_review');
  }
});

test('important decision boundaries remain distinct, including one-point capacity threshold',()=>{
  const by=id=>cases.find(c=>c.id===id);
  assert.equal(by('ARIA-WCU-0001').expected_decision,'allow');
  assert.equal(by('ARIA-WCU-0002').expected_decision,'block');
  assert.equal(by('ARIA-AIN-0001').expected_decision,'block');
  assert.equal(by('ARIA-DAP-0002').expected_decision,'allow');
  assert.equal(by('ARIA-DAP-0003').expected_decision,'block');
  assert.equal(by('ARIA-HIN-0004').expected_decision,'allow');
  assert.equal(by('ARIA-MCI-0007').expected_decision,'hold');
});

test('public experience links only to moderated GitHub submission routes',()=>{
  const html=readFileSync(new URL('./governance-lab.html',import.meta.url),'utf8');
  const js=readFileSync(new URL('./governance-lab.js',import.meta.url),'utf8');
  const nav=readFileSync(new URL('./aria-site-nav.js',import.meta.url),'utf8');
  const index=readFileSync(new URL('./index.html',import.meta.url),'utf8');
  for(const name of ['governance-case.yml','governance-challenge.yml']){
    assert.ok(html.includes('template='+name),name);
    const tmpl=readFileSync(new URL('./.github/ISSUE_TEMPLATE/'+name,import.meta.url),'utf8');
    assert.ok(tmpl.includes('fictional'),name);
    assert.ok(tmpl.includes('required: true'),name);
  }
  assert.ok(html.includes('aria-site-nav.js'));
  assert.ok(html.includes('governance-lab.js'));
  assert.ok(js.includes('textContent'),'render with textContent, not untrusted HTML');
  assert.equal(js.includes('.innerHTML'),false,'no dynamic innerHTML');
  assert.ok(nav.includes('governance-lab.html'));
  assert.ok(index.includes('governance-lab.html'));
});

test('public cases are not silently promoted to official tests',()=>{
  assert.ok(catalog.notice.includes('not official automated tests'));
  assert.ok(cases.every(c=>c.official_test===false));
  assert.ok(catalog.notice.includes('Hold is proposed'));
});
