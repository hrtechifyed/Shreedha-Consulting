// One separately approved public-demo compatibility test; not Phase 3.
import {randomBytes,randomUUID,createHash} from 'node:crypto';
import {postOnce} from './hello.mjs';
const endpoint='https://a2a-inspector.davidcjw.com/api/demo-agent';
const validUntil='2026-12-22T02:30:00Z';
if(process.env.GITHUB_ACTIONS!=='true'||process.env.GITHUB_EVENT_NAME!=='push'||process.env.GITHUB_REF!=='refs/heads/main'||process.env.GITHUB_RUN_ATTEMPT!=='1'||process.env.DEMO_CONSENT_RESERVED!=='yes'||Date.now()>=Date.parse(validUntil))throw Error('One-shot demo consent not active');
const challenge=randomBytes(16).toString('hex');
const id=randomUUID(), messageId=randomUUID();
const greeting='Hello from ARIA by Shreedha Consulting. Synthetic compatibility test. Please echo this greeting. Challenge: '+challenge;
const body=Buffer.from(JSON.stringify({jsonrpc:'2.0',id,method:'message/send',params:{message:{kind:'message',role:'user',messageId,parts:[{kind:'text',text:greeting}],metadata:{skillId:'echo'}}}}));
const digest=x=>'sha256:'+createHash('sha256').update(x).digest('hex');
const summary={schema:'aria.public-demo.compat.v1',target:'A2A Inspector Echo Agent',documentedProtocol:'0.2.5',endpoint,requestId:id,requestBytes:body.length,requestDigest:digest(body),attempts:1,startedAt:new Date().toISOString(),rpcIdMatched:false,exactEchoMatched:false,phase3Validation:false,externalAgentIdentityVerified:false,autonomousReasoningVerified:false,runId:process.env.GITHUB_RUN_ID,commit:process.env.GITHUB_SHA};
try{
 const r=await postOnce(endpoint,body);
 Object.assign(summary,{httpStatus:r.status,responseBytes:r.bytes.length,responseDigest:digest(r.bytes)});
 if(r.status>=200&&r.status<300){
  const j=JSON.parse(r.bytes.toString('utf8'));
  summary.rpcIdMatched=j?.jsonrpc==='2.0'&&j.id===id;
  const task=j?.result;
  summary.taskState=task?.status?.state==='completed'?'completed':'not_completed';
  summary.exactEchoMatched=Boolean(summary.rpcIdMatched&&!j?.error&&task?.kind==='task'&&task?.status?.state==='completed'&&Array.isArray(task.artifacts)&&task.artifacts.some(a=>Array.isArray(a?.parts)&&a.parts.some(p=>p?.kind==='text'&&p.text===greeting)));
  summary.outcome=summary.exactEchoMatched?'correlated_demo_echo':'response_received_unconfirmed';
 }else summary.outcome='http_rejected';
}catch{summary.outcome='no_confirmed_echo';}
summary.finishedAt=new Date().toISOString();
console.log(JSON.stringify(summary,null,2));
if(!summary.exactEchoMatched)process.exitCode=1;
