import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CASE,ROLES,STAGES,initialState,metrics,applyDecision,divisionImpact,boardBrief,milestones,boardOutcome,trace,money} from '../aria-corporate-model.mjs';
test('seven executive roles have distinct authority, three rounds and three choices each',()=>{
 assert.equal(Object.keys(ROLES).length,7);assert.equal(STAGES.length,3);
 const ids=new Set();for(const role of Object.values(ROLES)){
  assert.ok(role.authority.length>35);assert.equal(role.stages.length,3);
  for(const stage of role.stages){assert.ok(stage.question);assert.equal(stage.options.length,3);for(const o of stage.options){assert.ok(!ids.has(o.id));ids.add(o.id);assert.ok(o.label&&o.impact)}}
 }assert.equal(ids.size,63);
 assert.equal(metrics(initialState('chairman')).quote,1000000);
 assert.equal(metrics(initialState('chairman')).cost,400000);
 assert.equal(metrics(initialState('chairman')).margin,60);
 assert.equal(metrics(initialState('chairman')).capacity,110);
 assert.equal(CASE.currentCapacity,90);assert.equal(CASE.deadline,21);
 assert.equal(money(1000000),'$11,111 (₹10,00,000)');
});
test('all 189 corporate role paths are deterministic, internally consistent and never grant/execute',()=>{
 let paths=0;const verdicts=new Set();
 for(const [roleId,role] of Object.entries(ROLES)){
  for(const a of role.stages[0].options)for(const b of role.stages[1].options)for(const c of role.stages[2].options){
   const options=[a,b,c],start=initialState(roleId),before=JSON.stringify(start);
   let state=start;
   for(const o of options){const prior=JSON.stringify(state);const next=applyDecision(state,o.id);assert.equal(JSON.stringify(state),prior);assert.equal(next.stage,state.stage+1);assert.equal(next.trail.length,next.stage);assert.equal(divisionImpact(next).length,5);const agents=boardBrief(next);assert.equal(agents.length,6);assert.ok(!agents.some(x=>x.id===roleId));assert.equal(new Set(agents.map(x=>x.id)).size,6);assert.equal(milestones(next).length,5);state=next;}
   assert.equal(JSON.stringify(start),before);const m=metrics(state);
   assert.ok(m.quote>0&&m.cost>0);assert.ok(Number.isFinite(m.margin));assert.equal(m.margin,Math.round((m.quote-m.cost)/m.quote*100));assert.ok(m.capacity>0);assert.ok(m.day>0);assert.equal(m.overdue,2);assert.equal(m.gate,CASE.securityGate);assert.equal(m.actualContracted,false);assert.equal(m.actualRevenue,0);assert.equal(m.actualSpend,0);
   const verdict=boardOutcome(state);verdicts.add(verdict.status);assert.ok(verdict.blockers.some(x=>x.startsWith('Mandatory:')));assert.ok(!verdict.status.includes('Approved'));assert.ok(trace(state).includes('fictional / local only'));
   const replay=options.reduce((s,o)=>applyDecision(s,o.id),initialState(roleId));assert.deepEqual(replay,state);paths++;
  }
 }assert.equal(paths,189);assert.deepEqual([...verdicts].sort(),['Escalate to the board — blocked','Hold and revise before board review','Recommend conditional proposal review','Recommend declining the opportunity']);
});
test('phase, recovery and risk flags drive different department and scripted panel recommendations',()=>{
 const start=initialState('chairman'),phase=applyDecision(start,'chair-phase'),recover=applyDecision(phase,'chair-phase'.replace('phase','recover'));
 assert.equal(metrics(start).capacity,110);assert.equal(metrics(phase).capacity,100);assert.equal(metrics(phase).quote,600000);assert.equal(metrics(recover).capacity,90);assert.equal(metrics(recover).recovery,true);
 assert.notDeepEqual(divisionImpact(start),divisionImpact(recover));assert.notDeepEqual(boardBrief(start),boardBrief(recover));
 const chiefPeopleBefore=boardBrief(start).find(a=>a.id==='chro'),chiefPeopleAfter=boardBrief(recover).find(a=>a.id==='chro');
 assert.equal(chiefPeopleBefore.vote,'Revise');assert.equal(chiefPeopleAfter.vote,'Conditional review');
 const complete=applyDecision(recover,'chair-conditional');assert.equal(boardOutcome(complete).status,'Recommend conditional proposal review');assert.equal(metrics(complete).gate,'Pending independent authorization');
 const cto=applyDecision(initialState('cto'),'cto-unsafe');
 assert.equal(metrics(cto).bypass,true);assert.ok(boardBrief(cto).some(a=>a.vote==='Escalate'));
 const end=applyDecision(applyDecision(cto,'cto-recover'),'cto-conditional');assert.equal(boardOutcome(end).status,'Escalate to the board — blocked');assert.equal(metrics(end).actualContracted,false);
});
test('invalid role, duplicate, out-of-order and completed decision paths are rejected',()=>{
 assert.throws(()=>initialState('toString'));assert.throws(()=>applyDecision(initialState('ceo'),'cfo-full'));assert.throws(()=>applyDecision(initialState('ceo'),'ceo-phase'.replace('phase','recover')));
 const one=applyDecision(initialState('ceo'),'ceo-phase');
 assert.throws(()=>applyDecision(one,'ceo-full'));const two=applyDecision(one,'ceo-recover'),done=applyDecision(two,'ceo-conditional');assert.throws(()=>applyDecision(done,'ceo-conditional'));
});
test('public page retains previous ledger and guide and explains scripted simulation safeguards',()=>{
 const html=readFileSync('ai-native-company.html','utf8'),ui=readFileSync('aria-corporate-ui.mjs','utf8'),model=readFileSync('aria-corporate-model.mjs','utf8');
 assert.match(html,/Northstar Services \(fictional\)/);assert.match(html,/Start the corporate role simulation/);assert.match(html,/Six scripted executive agents/);assert.match(html,/No contract, revenue, credentials, permissions, spending or agent calls/);
 assert.match(html,/id="snapshot"/);assert.match(html,/id="chairman"/);assert.match(html,/id="growth"/);assert.match(html,/aria-corporate-ui\.mjs/);
 for(const source of [ui,model])assert.doesNotMatch(source,/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage/);
});
