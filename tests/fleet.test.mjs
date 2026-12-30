import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults as c,simulate,classify} from '../fleet.mjs';
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6+Math.abs(y)*1e-12,x+' vs '+y);
test('mixed call bill reconciles at fixed demand',()=>{
 const a=simulate({...c,repeats:0});
 near(a.calls,2200000);near(a.input,6.6e9);near(a.output,2.2e9);
 near(a.total,18480);
 near(simulate({...c,repeats:0,agents:500}).total,a.total);
 near(simulate({...c,repeats:0,calls:2}).total,2*a.total);
});
test('avoided calls, model routing and licensing are separate',()=>{
 const d={...c,seat:5,fixed:100};
 const a=simulate(d),b=simulate(d,{dedupe:true,retire:true,balance:true,route:true});
 near(a.calls-b.calls,b.avoided);near(a.subscriptions-b.subscriptions,b.retired*5);
 near(b.total,b.tokens+b.subscriptions+100);
 near(simulate(c,{retire:true}).total,simulate(c).total);
 assert.ok(b.shifted>0&&b.total<a.total);
});
test('ownership requires evidence and is independent of creator',()=>{
 const rows=simulate(c).rows;
 assert.equal(rows.filter(a=>a.scope==='Enterprise').length,300);
 assert.ok(rows.some(a=>a.creator==='Employee'&&a.scope==='Enterprise'));
 assert.equal(classify({teams:12}),'Unknown');
 for(const a of rows.filter(a=>a.peer))assert.equal(rows[Number(a.peer.slice(1))-1].peer,a.id);
});
test('no success gives no unit price and costs cannot go negative',()=>{
 for(const agents of [10,1000,5000]){
 const b=simulate({...c,agents,dormant:80,success:0},{balance:true,dedupe:true,route:true});
 assert.equal(b.unit,null);assert.ok(b.total>=0);near(b.calls,b.demand);
 }
});
test('balancing preserves the full call volume and FX only changes display',()=>{
 const a=simulate(c),b=simulate({...c,fx:100},{balance:true});
 near(a.calls,b.calls);near(a.total,b.total);
 assert.ok(b.excess<=a.excess);
});
test('agent count alone does not change requested compute even with repeat work',()=>{
 const a=simulate(c),b=simulate({...c,agents:500});
 near(a.calls,2310000);near(a.total,19404);
 near(b.calls,a.calls);near(b.total,a.total);
 assert.ok(b.completed<a.completed);
 const paid={...c,seat:5};
 const before=simulate(paid),after=simulate(paid,{retire:true});
 near(before.total-after.total,after.retired*5);near(before.calls,after.calls);
});
test('automated requests are independent of staffing',()=>{
 const input={...c,asks:0,automated:800000};
 near(simulate(input).demand,800000);near(simulate({...input,people:200}).calls,840000);
});
