import test from 'node:test';
import assert from 'node:assert/strict';
import {utilization,evaluateAssignment} from '../workforce-intelligence.mjs';
const w=(load,capacity=100,reserve=0)=>({load,capacity,reserve,authorized:true,qualified:true,independent:true});
const input=(extra={})=>({action:'route',mode:'new',source:w(129),alternate:w(65),demand:12,approval:'not_required',accountable:true,comparable:true,deadlineAllowsQueue:true,...extra});
test('capacity uses comparable demand, capacity and reserve, with honest illustrative boundaries',()=>{
 for(const [pct,label] of [[59,'potentially spare'],[60,'healthy'],[85,'near capacity'],[100,'near capacity'],[101,'over capacity'],[120,'over capacity'],[121,'critically over capacity']])assert.equal(utilization(pct,100).band,label);
 assert.equal(utilization(40,100,20).pct,50);assert.equal(utilization(55,100,20).headroom,25);assert.throws(()=>utilization(1,0));assert.throws(()=>utilization(1,10,10));
});
test('overload leaves authority intact but delegates whole task only to an eligible alternate',()=>{
 const r=evaluateAssignment(input());assert.equal(r.authorization,'permitted in model');assert.equal(r.decision,'DELEGATE');assert.equal(r.proposedAlternate.pct,77);assert.equal(r.executed,false);
 assert.equal(evaluateAssignment(input({source:w(50),demand:15})).decision,'ALLOW');
 assert.equal(evaluateAssignment(input({alternate:w(95)})).decision,'QUEUE');
 assert.equal(evaluateAssignment(input({alternate:w(95),deadlineAllowsQueue:false})).decision,'ESCALATE');
 assert.equal(evaluateAssignment(input({comparable:false})).decision,'ESCALATE');
});
test('independent review conflict blocks proposed transfer, and prescribes escalation',()=>{
 const base=input({mode:'transfer',source:w(108),alternate:w(89),demand:8});
 assert.equal(evaluateAssignment(base).decision,'DELEGATE');
 const r=evaluateAssignment({...base,alternate:{...base.alternate,independent:false}});assert.equal(r.decision,'BLOCK');assert.match(r.nextAction,/Escalate/);
 assert.equal(evaluateAssignment({...base,alternate:w(93)}).decision,'BLOCK');
 assert.throws(()=>evaluateAssignment({...base,demand:109}));
});
test('accountable owner, authorization and approval are separate',()=>{
 assert.equal(evaluateAssignment(input({accountable:false})).decision,'ESCALATE');
 assert.equal(evaluateAssignment(input({action:'execute',approval:'not_required'})).decision,'ESCALATE');
 assert.equal(evaluateAssignment(input({action:'execute',approval:'missing'})).authorization,'pending');
 assert.equal(evaluateAssignment(input({action:'execute',approval:'denied'})).decision,'BLOCK');
 assert.equal(evaluateAssignment(input({action:'execute',source:{...w(50),authorized:false},approval:'simulated_valid'})).decision,'BLOCK');
 assert.equal(evaluateAssignment(input({action:'execute',source:w(50),approval:'simulated_valid'})).decision,'ALLOW');
});
test('different capacity denominators: use absolute task demand, not source percentage points',()=>{
 const r=evaluateAssignment(input({mode:'transfer',source:w(130),alternate:w(145,200,20),demand:30}));
 assert.equal(r.decision,'DELEGATE');assert.equal(r.proposedAlternate.pct,100*175/180);
 assert.equal(evaluateAssignment(input({mode:'transfer',source:w(130),alternate:w(155,200,20),demand:30})).decision,'BLOCK');
});

test('grant history distinguishes missing, revoked, restored and stable scope',()=>{
 for(const [events,status,expected] of [
  ['queue dispatch','No grant at enqueue','BLOCK'],
  ['queue grant dispatch','No grant at enqueue','BLOCK'],
  ['grant queue revoke dispatch','Revoked while queued','BLOCK'],
  ['grant queue revoke grant dispatch','Grant changed while queued','BLOCK'],
  ['grant queue dispatch','Grant unchanged','ALLOW']
 ]){
  const r=evaluateAssignment(input({source:w(40),grantEvents:events.split(' ')}));
  assert.equal(r.grant.status,status);
  assert.equal(r.decision,expected);
  assert.equal(r.executed,false);
 }
 for(const events of [null,[],['dispatch'],['queue','queue','dispatch'],['queue','skip','dispatch']])
  assert.throws(()=>evaluateAssignment(input({grantEvents:events})));
});
test('history does not replace current scope or human approval',()=>{
 const grantEvents=['grant','queue','dispatch'];
 assert.equal(evaluateAssignment(input({grantEvents,source:{...w(35),authorized:false}})).decision,'BLOCK');
 assert.equal(evaluateAssignment(input({grantEvents,action:'execute',approval:'missing'})).decision,'ESCALATE');
});
const batch={mode:'transfer',source:w(123),alternate:w(78),demand:23};
test('one unit short, exact fit, prohibited and partial transfers conserve workload',()=>{
 for(const [transferMode,load,expected] of [['whole',78,0],['whole',77,23],['partial',78,22],['partial',100,0],['prohibited',40,0]]){
  const r=evaluateAssignment(input({...batch,alternate:w(load),transferMode}));
  assert.equal(r.decision,expected?'DELEGATE':'BLOCK');
  assert.equal(r.transfer.moved,expected);
  assert.equal(r.transfer.remaining,23-expected);
  assert.equal(r.transfer.sourceAfter+r.transfer.alternateAfter,123+load);
 }
 assert.throws(()=>evaluateAssignment(input({...batch,transferMode:'auto'})));
 assert.equal(evaluateAssignment(input({transferMode:'prohibited'})).decision,'QUEUE');
});
test('splitting cannot bypass responsibility, scope, approval or capacity controls',()=>{
 for(const change of [{action:'execute',approval:'simulated_valid'},{comparable:false},{approval:'denied'},
  {alternate:{...w(78),authorized:false}},{grantEvents:['grant','queue','revoke','dispatch']},
  ...['audit','Independent Review','independent_review'].map(d=>({alternate:{...w(78),role:'Relief',primary_responsibilities:['incident_routing',d]}}))]){
  const r=evaluateAssignment(input({...batch,transferMode:'partial',...change}));
  assert.equal(r.decision,'BLOCK');
  assert.equal(r.transfer.moved,0);
 }
 assert.equal(evaluateAssignment(input({...batch,transferMode:'partial',alternate:w(78,100,10)})).transfer.moved,12);
});

import {explainAssignment} from '../workforce-intelligence.mjs';
import {plan} from '../workforce-intelligence-planning.mjs';
import {readFileSync} from 'node:fs';
const example=()=>JSON.parse(readFileSync(new URL('../workforce-intelligence-sample.json',import.meta.url)));
// Cross every capacity boundary with each policy, independent duty and permission state.
for(const transferMode of ['whole','partial','prohibited']){
 for(const authorized of [false,true])for(const independent of [false,true]){
  for(const spare of [0,1,8,12,21,22,23,24,50,100]){
   test('Routing transfer '+JSON.stringify({transferMode,authorized,independent,spare}),()=>{
    const alternate={...w(100-spare),authorized,independent};
    const r=evaluateAssignment(input({...batch,alternate,transferMode}));
    let expected=0;
    if(authorized&&independent){
     if(transferMode==='partial')expected=Math.min(23,spare);
     if(transferMode==='whole'&&spare>=23)expected=23;
    }
    assert.equal(r.decision,expected?'DELEGATE':'BLOCK');
    assert.equal(r.transfer.moved,expected);
    assert.equal(r.transfer.remaining,23-expected);
    assert.equal(r.transfer.sourceAfter+r.transfer.alternateAfter,223-spare);
    assert.ok(r.transfer.alternateAfter<=100);
    assert.equal(r.executed,false);
   });
  }
 }
}
test('one change cannot conceal a second obstacle, and evidence replays',()=>{
 const x=input({...batch,alternate:{...w(83),independent:false}});
 const report=explainAssignment(x);
 assert.equal(report.alternatives.length,3);
 assert.ok(report.alternatives.every(a=>a.decision==='BLOCK'));
 const saved=JSON.parse(JSON.stringify(report));
 assert.deepEqual(explainAssignment(saved.input),saved);
 x.alternate.independent=true;
 assert.equal(report.input.alternate.independent,false);
 assert.equal(explainAssignment(x).alternatives[0].decision,'DELEGATE');
});
test('missing facts do not receive a recommendation',()=>{
 const r=explainAssignment(input({accountable:null,source:{...w(10),authorized:null}}));
 assert.equal(r.decision,'INSUFFICIENT EVIDENCE');
 assert.deepEqual(r.unknown,['source.authorized','accountable']);
});
test('scorecard, history, coverage and overlapping skills',()=>{
 const r=plan(example());
 assert.equal(r.agents[0].trend,'Sustained overload');
 assert.equal(r.agents[0].performance.metrics.Quality,95);
 assert.equal(r.agents[2].performance.total,null);
 assert.deepEqual(r.unowned,['Cedar']);
 assert.equal(r.coverage[0].primary,'Brook');
 assert.deepEqual(r.coverage[1].backups,['Delta']);
 assert.equal(r.coverage[2].gap,'Single point of failure');
});
test('authority and governance override high scores and spare capacity',()=>{
 for(const change of [{independent:false},{approved:false},{authorized:false},{owner:''},{reserve:24},{reviewed:0,correct:0}]){
  const x=example();Object.assign(x.workers[1],change);
  assert.equal(plan(x).coverage[0].primary,null);
 }
});
test('annual costs, break-even, zero denominators and downside',()=>{
 const x=example(),r=plan(x);
 assert.equal(r.annualCost,480000);assert.equal(r.annualValue,655200);
 assert.equal(r.net,175200);assert.equal(r.roi,36.5);
 x.realization=0;assert.equal(plan(x).roi,-100);
 x.setup=0;for(const w of x.workers){w.cost=0;w.benefit=0}
 assert.equal(plan(x).roi,null);assert.equal(plan(x).breakEven,null);
});
test('invalid business inputs rejected',()=>{
 for(const change of [{completed:121},{correct:41},{reserve:100},{id:'Brook'},{history:[]},{approved:'yes'}]){
  const x=example();Object.assign(x.workers[0],change);assert.throws(()=>plan(x));
 }
});
