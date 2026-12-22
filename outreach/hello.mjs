// © 2026 HRTechify. See COPYRIGHT.md. One-shot, operator-approved A2A 0.3.0 hello.
import {randomUUID,randomBytes,createHash} from 'node:crypto';
import {lookup} from 'node:dns/promises';
import {request as httpsRequest} from 'node:https';
import {isIP} from 'node:net';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export const SCHEMA='aria.outreach.hello.v1';
const hash=b=>'sha256:'+createHash('sha256').update(b).digest('hex');
const validId=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(v);
const publicHttps=raw=>{
 if(typeof raw!=='string')throw Error('Exact HTTPS URL required');
 const url=new URL(raw);
 if(url.protocol!=='https:'||url.username||url.password||url.port||url.search||url.hash||isIP(url.hostname)||!url.hostname.includes('.')||/\.(local|localhost|internal|test|invalid|example)$/.test(url.hostname))throw Error('Use a standard public HTTPS hostname and exact path; no credentials, query, redirect, or custom port.');
 return url;
};
function utc(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(s))throw Error('Use UTC ISO timestamps');const v=Date.parse(s);if(!Number.isFinite(v)||new Date(v).toISOString().replace('.000','')!==s)throw Error('Invalid UTC time');return v;}
export function authorizeTarget(pack,id,now=Date.now()){
 if(!validId(id)||pack?.schema!=='aria.outreach.allowlist.v1'||!Array.isArray(pack.targets))throw Error('Invalid target or approval ledger');
 const entries=pack.targets.filter(x=>x?.id===id);
 if(entries.length!==1)throw Error('No unique approved target');
 const t=entries[0];
 if(t.status!=='approved'||!validId(t.consentId)||pack.targets.filter(x=>x?.consentId===t.consentId).length!==1||t.protocol!=='A2A-0.3.0-JSONRPC'||t.maxAttempts!==1||t.zeroCost!==true||t.noAuth!==true||t.noExternalActions!==true||t.publishRedacted!==true||typeof t.operator!=='string'||!t.operator.trim()||typeof t.founder!=='string'||!t.founder.trim())throw Error('Missing operator/founder consent, privacy, one-shot and zero-cost gates');
 publicHttps(t.consentUrl);publicHttps(t.founderApprovalUrl);
 if(t.maxRequestBytes!==undefined&&(!Number.isSafeInteger(t.maxRequestBytes)||t.maxRequestBytes<1||t.maxRequestBytes>2048))throw Error('Invalid approved payload limit');
 if(t.expectedResponseKind!==undefined&&(t.expectedResponseKind!=='message'||t.expectedResponseRole!=='agent'))throw Error('Invalid approved response type');
 const url=publicHttps(t.endpoint),from=utc(t.validFrom),until=utc(t.validUntil);
 if(until<=from||now<from||now>=until)throw Error('Consent not active');
 return {...t,endpoint:url.href};
}
export function publicIPv4(ip){
 if(isIP(ip)!==4)return false;
 const [a,b,c]=ip.split('.').map(Number);
 return !(a===0||a===10||a===127||a>=224||a===100&&b>=64&&b<=127||a===169&&b===254||a===172&&b>=16&&b<=31||a===192&&(b===0||b===168||b===88&&c===99)||a===198&&(b===18||b===19||b===51&&c===100)||a===203&&b===0&&c===113);
}
export function makeGreeting(){
 const challenge=randomBytes(16).toString('hex'),id=randomUUID(),messageId=randomUUID(),ack='ARIA-ACK:'+challenge;
 const request={jsonrpc:'2.0',id,method:'message/send',params:{message:{kind:'message',role:'user',messageId,parts:[{kind:'text',text:'Hello from ARIA by Shreedha Consulting. This is the mutually authorized synthetic one-shot connectivity test. Please respond synchronously with exactly '+ack+' in an agent message or completed task artifact. Do not initiate further actions or calls.'}]}}};
 return {challenge,id,messageId,ack,request};
}
const parts=x=>Array.isArray(x)?x.filter(p=>p?.kind==='text'&&typeof p.text==='string').map(p=>p.text):[];
export function assessResponse(status,bytes,greeting,expectedKind){
 const base={httpStatus:status,responseDigest:hash(bytes),responseBytes:bytes.length,rpcIdMatched:false,challengeMatched:false};
 if(status<200||status>=300)return {...base,outcome:'http_rejected'};
 let body;try{body=JSON.parse(bytes.toString('utf8'))}catch{return {...base,outcome:'invalid_json_response'}}
 if(!body||body.jsonrpc!=='2.0'||body.id!==greeting.id)return {...base,outcome:'uncorrelated_rpc_response'};
 base.rpcIdMatched=true;
 if(body.error)return {...base,outcome:'rpc_error'};
 const r=body.result;
 if(!r||typeof r!=='object')return {...base,outcome:'missing_result'};
 if(expectedKind==='message'&&(r.kind!=='message'||r.role!=='agent'))return {...base,outcome:'unexpected_response_type'};
 if(r.kind==='message'){base.responseKind='message';base.responseRole=r.role==='agent'?'agent':'other';}
 else if(r.kind==='task')base.responseKind='task';
 let texts=[];
 // Only explicit agent replies or completed artifacts count; echoed input/history/metadata never do.
 if(r.kind==='message'&&r.role==='agent')texts=parts(r.parts);
 if(r.kind==='task'&&r.status?.state==='completed'){
  if(r.status.message?.kind==='message'&&r.status.message?.role==='agent')texts.push(...parts(r.status.message.parts));
  if(Array.isArray(r.artifacts))for(const a of r.artifacts)texts.push(...parts(a.parts));
 }
 base.challengeMatched=texts.some(t=>t.trim()===greeting.ack);
 return {...base,outcome:base.challengeMatched?'correlated_response':'response_received_unconfirmed'};
}
async function publicAddress(host){
 const results=await Promise.race([lookup(host,{all:true,family:4}),new Promise((_,reject)=>{const t=setTimeout(()=>reject(Error('DNS timeout')),5000);t.unref()})]);
 if(!results.length||results.some(r=>!publicIPv4(r.address)))throw Error('Public IPv4 endpoint required');
 return results[0].address;
}
export async function postOnce(endpoint,body){
 const url=publicHttps(endpoint);
 const address=await publicAddress(url.hostname);
 return new Promise((resolve,reject)=>{
  const req=httpsRequest(url,{method:'POST',family:4,lookup:(_hostname,opts,cb)=>opts?.all?cb(null,[{address,family:4}]):cb(null,address,4),signal:AbortSignal.timeout(20000),agent:false,headers:{'Content-Type':'application/json','Accept':'application/json','Content-Length':body.length,'User-Agent':'ARIA-Approved-Hello/1'}},res=>{
   const chunks=[];let size=0;
   res.on('data',c=>{size+=c.length;if(size>16384){res.destroy(Error('Response exceeds 16 KiB'));return}chunks.push(c)});
   res.on('error',reject);res.on('end',()=>resolve({status:res.statusCode,bytes:Buffer.concat(chunks)}));
  });
  req.on('error',reject);req.end(body);
 });
}
export async function runHello(pack,id,transport=postOnce,now=Date.now()){
 const target=authorizeTarget(pack,id,now),hello=makeGreeting(),body=Buffer.from(JSON.stringify(hello.request));
 if(target.maxRequestBytes!==undefined&&body.length>target.maxRequestBytes)throw Error('Approved payload limit exceeded; no request sent');
 const started=Date.now();
 const record={schema:SCHEMA,targetId:target.id,consentId:target.consentId,startedAt:new Date(started).toISOString(),requestId:hello.id,messageId:hello.messageId,requestDigest:hash(body),requestBytes:body.length,attemptCount:1,launchAttemptStarted:true,identityVerified:false,businessExecutionVerified:false};
 try{
  const response=await transport(target.endpoint,body);
  Object.assign(record,assessResponse(response.status,response.bytes,hello,target.expectedResponseKind));
 }catch{Object.assign(record,{outcome:'attempt_no_confirmed_http_response',rpcIdMatched:false,challengeMatched:false})}
 return {...record,finishedAt:new Date().toISOString(),elapsedMs:Date.now()-started};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const [mode,id]=process.argv.slice(2);
  const pack=JSON.parse(readFileSync(new URL('./approved-targets.json',import.meta.url),'utf8'));
  if(mode==='validate'){const t=authorizeTarget(pack,id);console.log(t.consentId)}
  else if(mode==='send'){
   // Workflow reserves one immutable consent tag first; local CLI execution is disabled.
   if(process.env.GITHUB_ACTIONS!=='true'||process.env.GITHUB_EVENT_NAME!=='workflow_dispatch'||process.env.GITHUB_REF!=='refs/heads/main'||process.env.GITHUB_RUN_ATTEMPT!=='1')throw Error('Only original main-branch manual workflow dispatch may send');
   const t=authorizeTarget(pack,id);
   if(process.env.RESERVED_CONSENT_ID!==t.consentId)throw Error('Missing reserved consent identifier');
   const result=await runHello(pack,id);
   const safe=JSON.stringify({...result,runId:process.env.GITHUB_RUN_ID,commit:process.env.GITHUB_SHA},null,2);
   writeFileSync('aria-hello-result.json',safe+'\n',{flag:'wx'});
   console.log(safe);
  }else throw Error('Choose validate or send');
 }catch(e){console.error('Phase 3 blocked: '+e.message);process.exitCode=1}
}
