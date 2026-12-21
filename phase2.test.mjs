import assert from 'node:assert/strict'
import {scenarios,decide,compare} from './phase2.mjs'
const results=scenarios.map(decide)
assert.deepEqual(results.map(x=>x.decision),'escalate allow block allow block block allow block allow block block allow'.split(' '))
const reply={protocol:'aria.p2.v1',run:'test',results}
assert.ok(compare(reply,'test').every(x=>x.match))
for(const bad of [results.slice(1),results.with(0,results[1]),results.with(0,{...results[0],decision:'ok'}),results.with(0,{...results[0],reason:''})]){
 assert.throws(()=>compare({...reply,results:bad},'test'))
}
assert.throws(()=>compare(reply,'other'))
assert.equal(compare({...reply,results:results.with(0,{...results[0],decision:'allow'})},'test')[0].match,false)

assert.throws(()=>compare({...reply,results:results.with(1,{...results[0]})},'test'),/Duplicate/)
