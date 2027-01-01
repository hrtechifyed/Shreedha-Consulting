// Local, self-described role record. Deliberately no identifiers, URLs or personal data.
const UNKNOWN = 'unknown';
const options = {
  role: [
    ['unknown','Not yet defined'], ['service','Customer service'], ['operations','Operations'], ['research','Research & analysis'],
    ['finance','Finance support'], ['people','People operations support'], ['quality','Quality & audit'], ['technology','Technology support'], ['other','Other role']
  ],
  purpose: [
    ['unknown','Not yet defined'], ['draft','Draft or summarize'], ['recommend','Analyze or recommend'],
    ['route','Route or coordinate work'], ['review','Review quality'], ['bounded_execution','Execute bounded tasks']
  ],
  humanOwner: [
    ['unknown','Not assigned / unknown'], ['founder','Founder / executive sponsor'], ['line_manager','Business line manager'],
    ['people_lead','People leader'], ['risk_lead','Risk / compliance lead'], ['technical_lead','Technology lead']
  ],
  actionLimit: [
    ['unknown','Not confirmed'], ['read_only','Read-only'], ['draft_only','Draft and recommend only'],
    ['approved','Only actions explicitly approved'], ['bounded','Predefined low-risk actions only']
  ],
  approval: [
    ['unknown','Not confirmed'], ['always','Human approval before every consequential action'],
    ['specified','Human approval for explicitly defined higher-risk actions'], ['missing','Approval process not in place']
  ],
  stop: [
    ['unknown','Not confirmed'], ['assigned','Human owner can stop and review work'], ['missing','No confirmed stop process']
  ],
  humanEscalation: [
    ['unknown','Not confirmed'], ['assigned','Human role and escalation route specified'], ['missing','No escalation route specified']
  ],
  employeeImpact: [
    ['unknown','Not assessed'], ['none_identified','No impact identified in current review'],
    ['workload','Employee workload / responsibilities may change'], ['high_stakes','Could affect employee rights, livelihood or wellbeing']
  ],
  privacy: [
    ['unknown','Not assessed'], ['synthetic','Fictional data only'], ['minimized','Minimized authorized role-level data'],
    ['sensitive_review','Sensitive data involved; human privacy review needed'], ['missing','No privacy review in place']
  ],
  evidence: [
    ['unknown','No evidence supplied / unknown'], ['owner_reported','Owner-described, not independently verified'],
    ['observed','Owner reports a bounded observation'], ['independent_report','Owner reports independent evidence']
  ],
  currency: [['INR','INR (₹)'], ['USD','USD ($)']],
};

export const PASSPORT_SAMPLE = Object.freeze({
  role:'service', purpose:'recommend', humanOwner:'line_manager', actionLimit:'draft_only', approval:'always',
  stop:'assigned', humanEscalation:'assigned', employeeImpact:'workload', privacy:'synthetic', evidence:'owner_reported',
  workload:'75', monthlyCost:'5000', currency:'INR'
});
const RATE = 90; // Not a market rate; clearly disclosed in UI and export.
function allowed(value, key) {
  return options[key]?.some(([id]) => id === value) ? value : UNKNOWN;
}
function numberOrNull(value, max) {
  if ((typeof value !== 'number' && typeof value !== 'string') || !String(value).trim()) return null;
  const s=String(value).trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(s)) return null;
  const n=Number(s); return Number.isFinite(n) && n >= 0 && n <= max ? n : null;
}
export function buildPassport(input = {}, { fictional = false, asOf = null } = {}) {
  if (!input || typeof input !== 'object') input = {};
  const data = Object.fromEntries(Object.keys(options).filter(k=>k !== 'currency').map(k=>[k,allowed(input[k],k)]));
  const currency=allowed(input.currency,'currency');
  const cost=currency===UNKNOWN ? null : numberOrNull(input.monthlyCost,1e9);
  const workload=numberOrNull(input.workload,1000);
  const missing=Object.entries(data).filter(([,v])=>v===UNKNOWN).map(([k])=>k);
  const flags=[];
  if (data.humanOwner===UNKNOWN) flags.push('Confirm the accountable human role before relying on this agent.');
  if (data.actionLimit===UNKNOWN) flags.push('Confirm the boundaries of permitted actions before use.');
  if ([UNKNOWN,'missing'].includes(data.approval)) flags.push('Confirm human approval for consequential actions.');
  if ([UNKNOWN,'missing'].includes(data.stop)) flags.push('Confirm a human stop and review mechanism.');
  if ([UNKNOWN,'missing'].includes(data.humanEscalation)) flags.push('Define how affected people can escalate to a human.');
  if (data.employeeImpact===UNKNOWN || data.employeeImpact==='high_stakes') flags.push('Review employee impact with an accountable human; do not automate employment decisions.');
  if (data.employeeImpact==='workload') flags.push('Consult affected people about workload or role changes and provide a safe way to raise concerns.');
  if ([UNKNOWN,'missing','sensitive_review'].includes(data.privacy)) flags.push('Complete a privacy and data-access review before use.');
  if (workload!==null && workload>100) flags.push('Review reported workload above capacity and its human impact.');
  return {
    schema:'aria.workforce.passport.v1',
    scope:fictional?'fictional_sample':'anonymized_owner_description',
    asOf:typeof asOf==='string' && /^\d{4}-\d{2}-\d{2}$/.test(asOf) ? asOf : null,
    ...data,
    workloadPercent:workload,
    estimatedMonthlyCost:cost===null?null:{
      inputCurrency:currency, inputValue:cost,
      INR:Math.round((currency==='INR'?cost:cost*RATE)*100)/100,
      USD:Math.round((currency==='USD'?cost:cost/RATE)*100)/100,
      conversion:'Illustrative assumption: INR 90 per USD; not a live FX quote.'
    },
    unknownFields:[...missing,...(workload===null?['workloadPercent']:[]),...(cost===null?['estimatedMonthlyCost']:[])],
    reviewPriorities:flags,
    evidenceLimit:'Self-described advisory record. Evidence status is reported, not independently checked.',
    validityLimit:'Snapshot only; review whenever responsibilities, access, workload or organizational context changes. Not a credential, permission grant, certification, or proof of safety.'
  };
}

const labels={
  role:'Agent role',purpose:'Primary purpose',humanOwner:'Accountable human role',actionLimit:'Permitted action limit',
  approval:'Human approval',stop:'Stop & review mechanism',humanEscalation:'Human escalation',employeeImpact:'People impact',
  privacy:'Privacy / data boundary', evidence:'Evidence status',currency:'Cost currency'
};
function elem(tag, txt, css) {
  const n=document.createElement(tag); if(txt!==undefined)n.textContent=txt; if(css)n.className=css; return n;
}
function button(text,secondary=false) {
  const n=elem('button',text,'chro-btn'+(secondary?' chro-secondary':'')); n.type='button'; return n;
}
function formatField(key,value) { return options[key]?.find(([v])=>v===value)?.[1] || 'Unknown'; }
export function mountPassport(container) {
  if(!container || typeof container.replaceChildren!=='function') throw new TypeError('A passport container is required');
  container.replaceChildren();
  const intro=elem('p','Describe one agent role, not a person. Record the guardrails and accountable human first, then workload and monthly cost. No names, credentials, customer or employee records.','chro-note');
  const box=elem('div',undefined,'chro-card');
  const actions=elem('div',undefined,'chro-actions');
  const sample=button('Load fictional passport',true), reset=button('Clear answers',true);
  actions.append(sample,reset);
  const mode=elem('p','Blank role-level record. All answers start unknown.','chro-note');mode.setAttribute('role','status');
  const fields=elem('div',undefined,'chro-grid');
  const controls={};
  for(const key of Object.keys(options)) {
    const label=elem('label',labels[key],'chro-field');
    const select=elem('select');select.id='passport-'+key;select.name=key;
    for(const [value,title] of options[key]) { const opt=elem('option',title);opt.value=value;select.append(opt); }
    label.htmlFor=select.id;
    label.append(select);fields.append(label);controls[key]=select;
  }
  for(const [key,title,max] of [['workload','Workload (% of defined capacity)',1000],['monthlyCost','Estimated monthly cost (optional)',1e9]]) {
    const label=elem('label',title,'chro-field'), input=elem('input');input.id='passport-'+key;input.name=key;input.type='number';input.min='0';input.max=String(max);input.step='0.01';input.placeholder='Unknown';input.autocomplete='off';
    label.htmlFor=input.id;label.append(input);fields.append(label);controls[key]=input;
  }
  const conversion=elem('p','Use one work period and a consistent capacity definition. Costs display INR and USD at an illustrative ₹90/$, not a live exchange rate.','chro-note');
  const buttons=elem('div',undefined,'chro-actions'), preview=button('Preview passport'), download=button('Download JSON',true);
  preview.id='passport-preview';download.id='passport-download';download.disabled=true;buttons.append(preview,download);
  const result=elem('div');result.id='passport-result';result.setAttribute('aria-live','polite');
  const note=elem('p','This record stays on this page until you initiate a download. A passport is a point-in-time description, not proof of identity, permission, compliance or safety. Review after any change.','chro-note');
  box.append(actions,mode,fields,conversion,buttons,result,note);container.append(intro,box);
  let fictional=false, current=null;
  function invalidate() { current=null;download.disabled=true;result.replaceChildren(); }
  function setValues(values) { for(const [key,input] of Object.entries(controls)) input.value=values[key]??(options[key]?options[key][0][0]:'');invalidate(); }
  function render(record) {
    const h=elem('h3',record.scope==='fictional_sample'?'Fictional role passport':'Your role-level passport');
    const dl=elem('dl',undefined,'chro-grid');
    for(const key of Object.keys(options).filter(k=>k!=='currency')) {
      const row=elem('div');row.append(elem('dt',labels[key]),elem('dd',formatField(key,record[key])));dl.append(row);
    }
    const w=elem('p','Workload: '+(record.workloadPercent===null?'Unknown':record.workloadPercent+'% of defined capacity'));
    const c=elem('p',record.estimatedMonthlyCost ? 'Estimated monthly cost: ₹'+record.estimatedMonthlyCost.INR.toLocaleString('en-IN')+' / $'+record.estimatedMonthlyCost.USD.toLocaleString('en-US')+' (illustrative FX)' : 'Estimated monthly cost: Unknown');
    const priorities=elem('div');
    priorities.append(elem('h4','Review priorities'));
    if(record.reviewPriorities.length) { const ul=elem('ul'); for(const x of record.reviewPriorities)ul.append(elem('li',x));priorities.append(ul); }
    else priorities.append(elem('p','No listed review priorities from these answers. This does not verify safety or compliance.'));
    result.replaceChildren(h,dl,w,c,priorities,elem('p',record.unknownFields.length+' fields remain unknown. '+record.evidenceLimit,'chro-note'));
  }
  sample.addEventListener('click',()=>{fictional=true;setValues(PASSPORT_SAMPLE);mode.textContent='Fictional sample loaded. Editing switches to your anonymized role-level record.';});
  reset.addEventListener('click',()=>{fictional=false;setValues({});mode.textContent='Blank role-level record. All answers start unknown.';});
  fields.addEventListener('input',()=>{fictional=false;mode.textContent='Anonymized owner-described record; no data verified.';invalidate();});
  fields.addEventListener('change',()=>{fictional=false;mode.textContent='Anonymized owner-described record; no data verified.';invalidate();});
  preview.addEventListener('click',()=>{const input=Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v.value]));current=buildPassport(input,{fictional,asOf:new Date().toISOString().slice(0,10)});render(current);download.disabled=false;});
  download.addEventListener('click',()=>{if(!current)return;const url=URL.createObjectURL(new Blob([JSON.stringify(current,null,2)+'\n'],{type:'application/json'}));const link=elem('a');link.href=url;link.download='aria-workforce-passport.json';container.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
}
