import test from 'node:test';import assert from 'node:assert/strict';import {calculateRoi} from '../aria-roi.mjs';
const baseline={tasks:1000,quality:90,minutes:10,rate:800,realisation:100,operate:40000,review:20000,setup:10000};
test('illustrative full cost economics verifies 150 hours, INR 50000 net',()=>{const r=calculateRoi(baseline);assert.equal(r.accepted,900);assert.equal(r.hours,150);assert.equal(r.realised,120000);assert.equal(r.cost,70000);assert.equal(r.net,50000);assert.ok(Math.abs(r.roi-71.428571)<.000001)});
test('realisation affects net value; zero cost avoids false ROI',()=>{assert.equal(calculateRoi({...baseline,realisation:40}).net,-22000);assert.equal(calculateRoi({...baseline,operate:0,review:0,setup:0}).roi,null)});
test('invalid and unknown numeric values rejected',()=>{for(const x of [{quality:101},{tasks:1.2},{rate:NaN},{review:-1},{minutes:undefined}])assert.throws(()=>calculateRoi({...baseline,...x}));});
