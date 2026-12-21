// Offline subset of draft-zambo-aer1-26. Accept raw JSON so duplicate keys survive.
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const validId = x => typeof x === 'string' && uuid.test(x) && /[1-9a-f]/.test(x);
const fields = ['created_at','id','output_hash','provenance_class','receipt_schema_version','tool'];
const requireRule = (ok, reason) => { if (!ok) throw new Error(reason); };

export function parse(text) {
  requireRule(typeof text === 'string' && text.length <= 131072, 'Expected JSON text up to 128 Ki characters');
  let record;
  try { record = JSON.parse(text); } catch { throw new Error('Invalid JSON'); }
  // Syntax is already checked. Track object scopes and decode even escaped keys.
  const stack = [];
  for (const [token] of text.matchAll(/"(?:[^"\\]|\\.)*"\s*:?|[{}\[\]]/g)) {
    if (token === '{' || token === '[') stack.push(new Set());
    else if (token === '}' || token === ']') stack.pop();
    else if (token.endsWith(':')) {
      const key = JSON.parse(token.slice(0,-1));
      requireRule(!stack.at(-1).has(key), 'duplicate member name');
      stack.at(-1).add(key);
    }
    requireRule(stack.length <= 32, 'Nesting limit exceeded');
  }
  requireRule(record && typeof record === 'object' && !Array.isArray(record), 'Expected a bare receipt object');
  return record;
}

function checkTime(value) {
  const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d)(?:\.\d+)?(?:Z|[+-]([01]\d|2[0-3]):[0-5]\d)$/i.exec(value);
  requireRule(m, 'Invalid RFC 3339 timestamp');
  const [,y,month,day,h,min,s] = m.map(Number);
  const leap = y%4===0 && (y%100!==0 || y%400===0);
  const days = [0,31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  requireRule(s !== 60, 'leap-second timestamp');
  requireRule(day>0 && day<=days[month] && h<24 && min<60 && s<60, 'Invalid calendar date or time');
}

async function digest(bytes) {
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return 'sha256:' + Array.from(new Uint8Array(hash), b=>b.toString(16).padStart(2,'0')).join('');
}

export async function checkReceipt(text, expectedId = '') {
  const report = {
    structural_verdict:'not checked', id_verdict:'absent', id_reason:'No readable ID',
    output_hash:'not checked', metadata_hash:'not checked',
    anchors:[], anchor_review:'not checked', independent_review:'not checked',
    authorship:'not established', completion:'not established'
  };
  try {
    const r = parse(text);
    if (Object.hasOwn(r,'id')) {
      report.id_verdict = 'unverified';
      report.id_reason = 'No valid comparison made';
    }
    requireRule(validId(r.id), 'Expected a non-nil lowercase UUID');
    report.id_reason = 'No independent ID provided';
    if (expectedId) {
      if (!validId(expectedId)) report.id_reason = 'Invalid expected UUID';
      else {
        report.id_verdict = r.id === expectedId ? 'matched' : 'mismatched';
        report.id_reason = 'Compared with user-supplied ID only. Source independence is caller asserted.';
      }
    }
    const anchors = [...(Object.hasOwn(r,'anchor')?[r.anchor]:[]),
      ...(Object.hasOwn(r,'anchors')?[].concat(r.anchors):[])];
    report.anchors = anchors.map(()=>({present:true,evaluated:false,outcome:'not checked'}));
    report.anchor_review = anchors.length ? 'not checked' : 'absent';
    requireRule(r.receipt_schema_version === '0.4', 'Only schema 0.4 supported');
    const string = x => typeof x === 'string' && x.trim() && !/[\ud800-\udfff]/u.test(x);
    requireRule(r.tool && Object.keys(r.tool).sort().join() === 'name,scope,version' &&
      Object.values(r.tool).every(string), 'Expected tool name, version and scope');
    requireRule(string(r.created_at),'Missing creation time');
    checkTime(r.created_at);
    requireRule(['LOGGED BY AGENT','OBSERVED VIA GATEWAY','EXECUTED BY ZAMBO','EXECUTED BY ARIA'].includes(r.provenance_class),'Unsupported provenance class');
    requireRule(string(r.verification_status),'Missing producer status');
    report.producer_status = r.verification_status;
    report.observation = {tool:r.tool,created_at:r.created_at,provenance_class:r.provenance_class};
    requireRule(typeof r.canonical_bytes === 'string','Missing canonical_bytes');
    let raw;
    try { raw = atob(r.canonical_bytes); } catch { throw new Error('Invalid Base64'); }
    requireRule(btoa(raw) === r.canonical_bytes, 'Noncanonical Base64');
    const bytes = Uint8Array.from(raw, c=>c.charCodeAt(0));
    try { new TextDecoder('utf-8',{fatal:true}).decode(bytes); } catch { throw new Error('Invalid UTF-8'); }
    report.byte_length = bytes.length;
    requireRule(globalThis.crypto?.subtle, 'Web Crypto unavailable. Use HTTPS or localhost');
    const hashForm = x=>typeof x==='string' && /^sha256:[0-9a-f]{64}$/.test(x);
    requireRule(hashForm(r.output_hash),'Invalid output_hash format');
    report.computed_output = await digest(bytes);
    report.output_hash = report.computed_output === r.output_hash ? 'pass' : 'digest mismatch';
    if (!Object.hasOwn(r,'metadata_hash')) report.metadata_hash = 'missing required 0.4 hash';
    else {
      requireRule(hashForm(r.metadata_hash),'Invalid metadata_hash format');
      // Both key lists are fixed and already in code-point order.
      const block = Object.fromEntries(fields.map(k=>[k,r[k]]));
      const {name,scope,version} = r.tool;
      block.tool = {name,scope,version};
      const ascii = JSON.stringify(block).replace(/[\x7f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
      report.computed_metadata = await digest(new TextEncoder().encode(ascii));
      report.metadata_hash = report.computed_metadata === r.metadata_hash ? 'pass' : 'digest mismatch';
    }
    report.structural_verdict = report.output_hash==='pass' && report.metadata_hash==='pass' ? 'pass' : 'verification failed';
  } catch (e) {
    report.structural_verdict = 'rejected: '+e.message;
  }
  return report;
}
