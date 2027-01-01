import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPassport,PASSPORT_SAMPLE} from '../aria-chro-passport.mjs';

test('fictional role sample preserves advisory limits and dual currency estimate',()=>{
 const a=buildPassport(PASSPORT_SAMPLE,{fictional:true,asOf:'2027-01-01'});
 assert.equal(a.schema,'aria.workforce.passport.v1');
 assert.equal(a.scope,'fictional_sample');assert.equal(a.asOf,'2027-01-01');
 assert.equal(a.workloadPercent,75);assert.equal(a.estimatedMonthlyCost.INR,5000);
 assert.equal(a.estimatedMonthlyCost.USD,55.56);assert.match(a.estimatedMonthlyCost.conversion,/not a live FX/);
 assert.match(a.validityLimit,/Not a credential/);assert.equal(a.evidence,'owner_reported');
});
test('unknown fields stay unknown; missing cost and utilization are null',()=>{
 const p=buildPassport({});
 assert.equal(p.humanOwner,'unknown');assert.equal(p.estimatedMonthlyCost,null);assert.equal(p.workloadPercent,null);
 assert.ok(p.unknownFields.includes('humanOwner'));assert.ok(p.reviewPriorities.length>=5);
});
test('zero is valid data and USD converts with labelled assumption',()=>{
 const p=buildPassport({currency:'USD',monthlyCost:0,workload:0});
 assert.equal(p.workloadPercent,0);assert.equal(p.estimatedMonthlyCost.INR,0);
 const x=buildPassport({currency:'USD',monthlyCost:'12.30'});assert.equal(x.estimatedMonthlyCost.INR,1107);
});
test('reject arbitrary text, extra fields and malformed numeric values',()=>{
 const p=buildPassport({role:'<script>alert(1)</script>',humanOwner:'Person Name',currency:'INR',monthlyCost:'',workload:'9999',token:'secret',employeeImpact:'<input>'},{asOf:'not a date'});
 assert.equal(p.role,'unknown');assert.equal(p.humanOwner,'unknown');assert.equal(p.employeeImpact,'unknown');assert.equal(p.asOf,null);assert.equal(p.workloadPercent,null);assert.equal(p.estimatedMonthlyCost,null);assert.ok(!Object.hasOwn(p,'token'));
 for (const n of [-1,NaN,Infinity,'-2','0xFF',true,[],{}]) assert.equal(buildPassport({currency:'USD',monthlyCost:n}).estimatedMonthlyCost,null);
});
test('employee impact, privacy, stop, escalation and overload cannot be offset by owner-reported evidence',()=>{
 const p=buildPassport({...PASSPORT_SAMPLE,employeeImpact:'high_stakes',privacy:'sensitive_review',humanEscalation:'missing',stop:'missing',workload:'120',evidence:'independent_report'});
 assert.ok(p.reviewPriorities.some(x=>/employee impact/i.test(x)));
 assert.ok(p.reviewPriorities.some(x=>/privacy/i.test(x)));
 assert.ok(p.reviewPriorities.some(x=>/stop/i.test(x)));
 assert.ok(p.reviewPriorities.some(x=>/escalate/i.test(x)));
 assert.ok(p.reviewPriorities.some(x=>/workload/i.test(x)));
 assert.match(p.evidenceLimit,/not independently checked/);
});
test('invalid or missing currency cannot silently become an exchange rate',()=>{
 assert.equal(buildPassport({currency:'EUR',monthlyCost:12}).estimatedMonthlyCost,null);
 assert.equal(buildPassport(null).scope,'anonymized_owner_description');
});
