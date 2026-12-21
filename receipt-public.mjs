import {checkReceipt, parse} from './receipt-check.mjs';

// Trust is pinned separately from the receipt and detached statement.
// Only explicitly published synthetic IDs ever leave the browser.
export const exampleId = '4e51a708-7a36-4785-bb98-91f95201e176';
const registry = new Map([[exampleId, {
  commit:'3ac24d9a03dc48a7882721442571ebadfca4ac6f',
  key:'MCowBQYDK2VwAyEAbgjtgvJHd3eb6dF9CUept1mrRnBdSIYL1nHij63D8Ew=',
  digest:'sha256:f650002cf34979098476bca64cc908d14a5c766dff3e480f52b9e3501b046b69',
  revision:'f09e4f94abb856bd8c124c457e8281d4ad308396',run:'50753246991',attempt:'1'
}]]);
const origin='https://raw.githubusercontent.com/hrtechifyed/Shreedha-Consulting/';
export function publicURL(id) {
  const pin=registry.get(id);
  return pin ? origin+pin.commit+'/receipts/'+id+'.json' : null;
}

function decode(value) {
  const bytes=atob(value);
  if (btoa(bytes)!==value) throw Error('Invalid encoding');
  return Uint8Array.from(bytes,x=>x.charCodeAt(0));
}
const utf8=bytes=>new TextDecoder('utf-8',{fatal:true}).decode(bytes);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function sameReceipt(a,b) {
  return Object.keys(a).length===Object.keys(b).length &&
    Object.keys(b).every(k=>Object.hasOwn(a,k) && (k==='tool'
      ? ['name','scope','version'].every(field=>a.tool[field]===b.tool[field])
      : same(a[k],b[k])));
}
async function read(url) {
  const response=await fetch(url,{redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',
    cache:'no-store',signal:AbortSignal.timeout(12000)});
  if (!response.ok || !response.body) throw Error('Unavailable');
  const reader=response.body.getReader();
  const bytes=new Uint8Array(131072);
  let size=0;
  for (;;) {
    const {done,value}=await reader.read();
    if (done) return utf8(bytes.subarray(0,size));
    if (size+value.length>bytes.length) { await reader.cancel(); throw Error('Response too large'); }
    bytes.set(value,size);
    size+=value.length;
  }
}

// Called only after explicit user action. The optional pasted receipt must match.
export async function resolvePublic(id, presented='') {
  const pin=registry.get(id), url=publicURL(id);
  const result={id_verdict:'unverified',resolution:'not registered',signature:'not checked',
    execution:'not established',completion:'not established'};
  if (!pin) return result;
  result.url=url;
  result.run='https://github.com/hrtechifyed/Shreedha-Consulting/actions/runs/'+pin.run;
  let text,record;
  try {
    text=await read(url);
    result.public_checks=await checkReceipt(text,id);
    record=parse(text);
    if(record.id!==id) return {...result,id_verdict:'mismatched',resolution:'wrong public ID'};
    if(result.public_checks.structural_verdict!=='pass') return {...result,resolution:'invalid public receipt'};
  } catch { return {...result,resolution:'public record unavailable or malformed'}; }
  if (presented.trim()) {
    result.presented_checks=await checkReceipt(presented);
    if(result.presented_checks.structural_verdict!=='pass') return {...result,resolution:'invalid pasted receipt'};
    const local=parse(presented);
    if(local.id!==id || local.output_hash!==record.output_hash)
      return {...result,id_verdict:'mismatched',resolution:'ID or output differs'};
    if(!sameReceipt(local,record)) return {...result,resolution:'pasted fields differ from public record'};
  }
  result.id_verdict='resolved';
  result.resolution='public record retrieved';
  let proof;
  try { proof=parse(await read(url.replace(/\.json$/,'.signed.json'))); }
  catch { return {...result,signature:'proof unavailable or malformed'}; }
  try {
    const key=await crypto.subtle.importKey('spki',decode(pin.key),'Ed25519',false,['verify']);
    const bytes=decode(proof.statement);
    const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
      b=>b.toString(16).padStart(2,'0')).join('');
    const valid=await crypto.subtle.verify('Ed25519',key,decode(proof.signature),bytes);
    if(!valid || 'sha256:'+digest!==pin.digest) return {...result,signature:'invalid signature or statement digest'};
    const s=parse(utf8(bytes));
    if(!sameReceipt(record,s.receipt) || s.profile!=='aria-http-witness-v1' ||
       s.run!==pin.run || s.attempt!==pin.attempt || s.revision!==pin.revision)
      return {...result,signature:'signed statement does not bind this record and run'};
    result.signature='verified against pinned run key';
    const body=parse(utf8(decode(record.canonical_bytes)));
    if(s.endpoint==='https://shreedha-a2a.hrtechifyed.workers.dev/public/try' &&
       s.method==='POST' && s.status===200 && s.request==='{"choices":[1,0,0]}' &&
       Date.parse(s.started)<=Date.parse(record.created_at) &&
       body.generated===true && body.mode==='live-ai' && body.build===record.tool.version &&
       typeof body.report==='string' && body.report.trim().length>=95) {
      result.execution='Witness observed HTTP 200 and a Worker-reported live AI response';
      result.observed={started:s.started,received:record.created_at,endpoint:s.endpoint,
        request:s.request,scenario:body.scenario,output:body.report};
    }
  } catch { return {...result,signature:'invalid evidence or Ed25519 unavailable'}; }
  return result;
}
