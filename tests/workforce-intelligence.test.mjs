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
