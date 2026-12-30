import test from 'node:test';import assert from 'node:assert/strict';
import {replay,initialState,advanceDay,metrics} from '../aria-company-model.mjs';
import {interventions} from '../aria-company-insights.mjs';
test('intervention is pending until decision and day close; no future facts leak',()=>{
 let s=initialState();s=advanceDay(s);const day2=advanceDay(s),events=day2.events,ins=events.find(e=>e.project==='NOR'&&e.kind==='insight'),hold=events.find(e=>e.project==='NOR'&&e.kind==='hold');
 assert.equal(interventions(events.filter(e=>e.seq<ins.seq),s.day).length,0);
 const detected=interventions(events.filter(e=>e.seq<=ins.seq),s.day)[0];
 assert.match(detected.detected,/120% vs 100%/);assert.match(detected.advice,/Hold; COO frees capacity/);assert.match(detected.decision,/Awaiting/);assert.equal(detected.status,'pending');
 const pending=interventions(events.filter(e=>e.seq<=hold.seq),s.day)[0];assert.match(pending.decision,/CEO held/);assert.match(pending.consequence,/day close pending/);
 const closed=interventions(events,day2.day)[0];assert.equal(closed.status,'held');assert.match(closed.consequence,/\$0 \(₹0\)/);
});
test('actual day-by-day consequences and independent contract progress',()=>{
 let s=initialState();for(let i=1;i<=6;i++)s=advanceDay(s);
 const records=interventions(s.events,s.day),north=records.find(i=>i.id==='NOR'),atlas=records.find(i=>i.id==='ATL'),aarunya=records.find(i=>i.id==='AAR');
 assert.match(north.detected,/120%/);assert.match(north.consequence,/120%.*30%.*₹4,20,000/);assert.equal(north.status,'acted');
 assert.match(atlas.detected,/Authorization missing/);assert.equal(atlas.status,'held');
 assert.match(aarunya.consequence,/₹1,05,000.*₹90,000.*₹15,000/);assert.match(aarunya.decision,/COO chose rework/);
 assert.equal(metrics(s).contracted,935000);assert.equal((metrics(s).contracted/90000000*100).toFixed(2),'1.04');
 const final=interventions(replay().events,18);assert.equal(final.length,4);assert.match(final.find(i=>i.id==='SAF').consequence,/105%.*45%.*₹4,80,000/);
 assert.equal(final.filter(i=>i.status==='held').length,1);
});
