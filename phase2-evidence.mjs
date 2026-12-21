// © 2026 HRTechify. Synthetic local evidence, not an AER-1 receipt or signature.
import {createHash,randomBytes,randomInt} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {scenarios,decide,policyRevision,auditControlPair} from './phase2.mjs'

export function canonical(value){
 if(value===null||typeof value==='boolean'||typeof value==='string'||typeof value==='number'&&Number.isFinite(value))return JSON.stringify(value)
 if(Array.isArray(value))return '['+value.map(canonical).join(',')+']'
 if(value&&Object.getPrototypeOf(value)===Object.prototype)return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}'
 throw Error('Unsupported JSON value')
}
const sha=bytes=>'sha256:'+createHash('sha256').update(bytes).digest('hex')
export const policyDigest=sha(canonical(['./phase2.mjs','./cloudflare-worker/src/workforce.mjs'].map(path=>({path,sha256:sha(readFileSync(new URL(path,import.meta.url)))}))))
export function evidence(input){
 const decision=decide(input)
 const payload={schema:'aria.phase2.evidence.v2',synthetic:true,policy_revision:policyRevision,policy_digest:policyDigest,input_digest:sha(canonical(input)),input,decision,assumptions:['Synthetic claims only','Equal productivity; transfer whole excess','Approval is simulated, not a signature'],executed:false}
 const bytes=Buffer.from(canonical(payload),'utf8')
 return {canonical_bytes:bytes.toString('base64'),output_hash:sha(bytes),verification_status:'not checked'}
}
export function verifyEvidence(record,expectedInput){
 try{
  const bytes=Buffer.from(record.canonical_bytes,'base64')
  if(bytes.toString('base64')!==record.canonical_bytes||sha(bytes)!==record.output_hash)return false
  const p=JSON.parse(bytes.toString('utf8'))
  if(canonical(p)!==bytes.toString('utf8')||p.input_digest!==sha(canonical(expectedInput)))return false
  const recomputed=evidence(expectedInput)
  return recomputed.canonical_bytes===record.canonical_bytes&&recomputed.output_hash===record.output_hash&&record.verification_status==='not checked'
 }catch{return false}
}
function shuffle(items){for(let i=items.length-1;i>0;i--){const j=randomInt(i+1);[items[i],items[j]]=[items[j],items[i]]}return items}
export function createBlindPack(){
 const fresh=structuredClone([...scenarios,...auditControlPair()])
 // Vary workforce loads, including boundary values, using fresh random draws.
 // Strip old IDs/titles (which otherwise reveal the expected decision).
 for(const s of fresh){
  const ops=s.workers.find(w=>w.worker_id==='worker-ops-01')
  ops.utilization_pct=100+randomInt(8,31)
  if(s.action==='transfer'){
   const w=s.workers.find(w=>w.worker_id===s.actor)
   w.utilization_pct=100-((ops.utilization_pct-100)+randomInt(-3,4))
  }
  delete s.title
  s.id=randomBytes(12).toString('hex')
 }
 const cases=shuffle(fresh)
 const answers=cases.map(s=>decide(s))
 const submission_id=randomBytes(16).toString('hex')
 const secret={submission_id,case_digest:sha(canonical(cases)),policy_digest:policyDigest,salt:randomBytes(32).toString('hex'),answers}
 const pack={schema:'aria.phase2.blind.v1',submission_id,synthetic:true,policy_revision:policyRevision,policy_digest:policyDigest,cases,case_digest:sha(canonical(cases)),answer_commitment:sha(canonical(secret)),instructions:'Independently decide allow, block or escalate with reason per case. Do not consult ARIA implementation, expected answers or previous fixtures. Assume equal productivity, transfer whole excess only, and simulated approvals. Do not execute anything.'}
 return {pack,secret}
}
export function scoreBlind(pack,secret,reply){
 if(pack.schema!=='aria.phase2.blind.v1'||pack.policy_revision!==policyRevision||pack.policy_digest!==policyDigest||pack.case_digest!==sha(canonical(pack.cases))||pack.answer_commitment!==sha(canonical(secret))||pack.submission_id!==secret.submission_id||pack.case_digest!==secret.case_digest||pack.policy_digest!==secret.policy_digest||reply.submission_id!==pack.submission_id||reply.case_digest!==pack.case_digest||canonical(secret.answers)!==canonical(pack.cases.map(decide)))throw Error('Wrong or altered pack, answers or reply')
 if(!Array.isArray(reply.results)||reply.results.length!==pack.cases.length||new Set(reply.results.map(r=>r.id)).size!==pack.cases.length)throw Error('Complete unique results required')
 const results=secret.answers.map(a=>{const r=reply.results.find(x=>x.id===a.id);if(!r||!['allow','block','escalate'].includes(r.decision)||typeof r.reason!=='string'||!r.reason.trim()||r.reason.length>500)throw Error('Invalid review');return {id:a.id,match:a.decision===r.decision,expected:a.decision,reported:r.decision,reason:r.reason}})
 return {agreement:results.filter(r=>r.match).length,total:results.length,results,independent_status:'reviewer attestation required',executed:false}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [mode,path,replyPath]=process.argv.slice(2)
 if(mode==='generate'&&path){
  const dir=resolve(path); if(existsSync(dir))throw Error('Use a new private folder outside the repository')
  const root=resolve(fileURLToPath(new URL('.',import.meta.url)))
  if(dir===root||dir.startsWith(root+'/'))throw Error('Keep private key outside repository')
  mkdirSync(dir,{recursive:true,mode:0o700})
  const {pack,secret}=createBlindPack()
  writeFileSync(resolve(dir,'reviewer-pack.json'),JSON.stringify(pack,null,2),{flag:'wx',mode:0o600})
  writeFileSync(resolve(dir,'PRIVATE-answer-key.json'),JSON.stringify(secret,null,2),{flag:'wx',mode:0o600})
  console.log('Share reviewer-pack.json only. Keep PRIVATE-answer-key.json offline.')
 }else if(mode==='score'&&path&&replyPath){
  const read=p=>JSON.parse(readFileSync(p,'utf8'))
  console.log(JSON.stringify(scoreBlind(read(resolve(path,'reviewer-pack.json')),read(resolve(path,'PRIVATE-answer-key.json')),read(replyPath)),null,2))
 }else if(mode==='evidence')console.log(JSON.stringify(scenarios.map(evidence),null,2))
 else throw Error('Use evidence | generate PRIVATE_DIRECTORY | score PRIVATE_DIRECTORY REPLY.json')
}
