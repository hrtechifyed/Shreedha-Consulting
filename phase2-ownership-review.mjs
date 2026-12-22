// © 2026 HRTechify. See COPYRIGHT.md. Never publish a private answer key or salt.
import {createHash,randomBytes,randomInt} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {evaluateOwnership,policyRevision} from './phase2-ownership-v4.mjs';
export function canonical(x){
 if(x===null||['string','boolean'].includes(typeof x)||typeof x==='number'&&Number.isFinite(x))return JSON.stringify(x);
 if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';
 if(x&&Object.getPrototypeOf(x)===Object.prototype)return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
 throw Error('Unsupported JSON value');
}
export const digest=x=>'sha256:'+createHash('sha256').update(x).digest('hex');
export const policyDigest=digest(readFileSync(new URL('./phase2-ownership-v4.mjs',import.meta.url)));
const person=(id,role)=>({id,role});
const ops=person('fictional-ops','service_owner'),other=person('fictional-support','operator'),gov=person('fictional-governance','governance');
const business=person('fictional-business','business_leader'),hr=person('fictional-hr','hr');
export function controlledCases(){
 const base={id:'synthetic-base',kind:'service',action:'Monitor current SLA queue',actor_id:ops.id,action_accountable:[ops],decision_coowners:[],process_owner:null,
 escalation_contact:null,escalation_required:true,scope_granted:true,approval_required:false,approval_status:'not_required',capacity_fits:true,independent_review_conflict:false};
 const all=[];
 // Two full factorials, identical within each matrix except owner count and distinct contact.
 for(const required of [true,false])for(const count of [1,2])for(const has of [true,false])
  all.push({...base,escalation_required:required,action_accountable:count===1?[ops]:[ops,other],escalation_contact:has?gov:null});
 const talent={...base,kind:'talent',action:'Implement fictional retention plan',actor_id:hr.id,action_accountable:[hr],
 decision_coowners:[business,hr],process_owner:hr,escalation_contact:gov,approval_required:true,approval_status:'simulated_valid'};
 all.push(talent,{...talent,decision_coowners:[hr]},{...talent,process_owner:business},
 {...talent,action_accountable:[business,hr]},{...talent,actor_id:business.id},
 {...talent,escalation_contact:hr},{...talent,approval_status:'missing'},{...talent,scope_granted:false},
 {...talent,independent_review_conflict:true},{...talent,capacity_fits:false},
 {...talent,approval_status:'denied'},{...talent,action:'Implement fictional development plan',actor_id:business.id,action_accountable:[business]});
 return all.map((x,i)=>({...structuredClone(x),id:'control-'+String(i)}));
}
const answer=c=>{const r=evaluateOwnership(c);return {id:r.id,execution_authorization:r.execution_authorization,resolution_pathways:r.resolution_pathways.slice().sort()}};
const schema='aria.phase2.ownership-review.v1';
export function createPack(){
 const cases=controlledCases().map(c=>({...c,id:randomBytes(12).toString('hex')}));
 for(let i=cases.length-1;i>0;i--){const j=randomInt(i+1);[cases[i],cases[j]]=[cases[j],cases[i]]}
 const secret={submission_id:randomBytes(16).toString('hex'),case_digest:digest(canonical(cases)),policy_digest:policyDigest,salt:randomBytes(32).toString('hex'),answers:cases.map(answer)};
 const pack={schema,synthetic:true,submission_id:secret.submission_id,policy_revision:policyRevision,policy_digest:policyDigest,case_digest:secret.case_digest,answer_commitment:digest(canonical(secret)),cases,
 instructions:'Assess each fictional case independently, using case inputs only and your own decision rules. Assume an action-specific scope, approval, capacity and independence claim is as stated; no actual execution. Return execution_authorization (blocked or permitted_in_model), resolution_pathways as an array of zero or more unique codes from resolution_vocabulary sorted lexically, and reason (max 500 characters). Do not consult implementation, tests or answer key for a blind review; disclose previous exposure and assistance. If you consider rules ambiguous, state your assumption.',
 resolution_vocabulary:['confirm_business_hr_coownership','assign_hr_process_owner','assign_single_action_owner','designate_or_reassign_actor','identify_escalation_contact','identify_distinct_escalation_contact','confirm_delegation','do_not_proceed','request_human_approval','review_capacity','separate_review_from_execution']};
 return {pack,secret};
}
export function scorePack(pack,secret,reply){
 if(pack.schema!==schema||pack.policy_revision!==policyRevision||pack.policy_digest!==policyDigest||pack.case_digest!==digest(canonical(pack.cases))||pack.answer_commitment!==digest(canonical(secret))||
 pack.submission_id!==secret.submission_id||pack.case_digest!==secret.case_digest||pack.policy_digest!==secret.policy_digest||
 canonical(secret.answers)!==canonical(pack.cases.map(answer))||reply.submission_id!==pack.submission_id||reply.case_digest!==pack.case_digest)throw Error('Package, key or reply identity mismatch');
 if(!Array.isArray(reply.results)||reply.results.length!==pack.cases.length||new Set(reply.results.map(x=>x.id)).size!==pack.cases.length)throw Error('Complete unique results required');
 const results=secret.answers.map(a=>{
  const r=reply.results.find(x=>x.id===a.id);
  if(!r||!['blocked','permitted_in_model'].includes(r.execution_authorization)||!Array.isArray(r.resolution_pathways)||
  r.resolution_pathways.some(x=>!pack.resolution_vocabulary.includes(x))||new Set(r.resolution_pathways).size!==r.resolution_pathways.length||typeof r.reason!=='string'||!r.reason.trim()||r.reason.length>500)throw Error('Invalid review response');
  return {id:a.id,authorization_match:a.execution_authorization===r.execution_authorization,resolution_match:canonical(a.resolution_pathways)===canonical(r.resolution_pathways.slice().sort())};
 });
 return {total:results.length,authorization_agreement:results.filter(x=>x.authorization_match).length,resolution_agreement:results.filter(x=>x.resolution_match).length,joint_agreement:results.filter(x=>x.authorization_match&&x.resolution_match).length,results,executed:false,independent_status:'reviewer attestation required'};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [mode,path,reply]=process.argv.slice(2);
 if(mode==='generate'&&path){
  const dir=resolve(path),root=fileURLToPath(new URL('.',import.meta.url));
  // Private destination must be outside the checked-out source directory.
  if(dir===root.replace(/\/$/,'')||dir.startsWith(root)||existsSync(dir))throw Error('Use a fresh private directory outside source');
  mkdirSync(dir,{mode:0o700,recursive:true});
  const {pack,secret}=createPack();
  writeFileSync(resolve(dir,'reviewer-pack.json'),JSON.stringify(pack,null,2),{flag:'wx',mode:0o600});
  writeFileSync(resolve(dir,'ARIA-Ownership-V4-PRIVATE-answer-key-20261222.json'),JSON.stringify(secret,null,2),{flag:'wx',mode:0o600});
  console.log(JSON.stringify({submission_id:pack.submission_id,case_digest:pack.case_digest,policy_digest:pack.policy_digest,answer_commitment:pack.answer_commitment,cases:pack.cases.length}));
 }else if(mode==='score'&&path&&reply){
  const read=p=>JSON.parse(readFileSync(p,'utf8'));
  console.log(JSON.stringify(scorePack(read(resolve(path,'reviewer-pack.json')),read(resolve(path,'ARIA-Ownership-V4-PRIVATE-answer-key-20261222.json')),read(reply)),null,2));
 }else throw Error('Use generate PRIVATE_DIRECTORY or score PRIVATE_DIRECTORY REPLY.json');
}
