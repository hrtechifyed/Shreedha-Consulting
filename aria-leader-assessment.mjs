// Local, user-confirmed seven-field assessment; no network I/O or persistence.
import {assessInput} from './cloudflare-worker/src/workforce.mjs';
const $=id=>document.getElementById(id), form=$('agent-form'), list=$('agents'), review=$('case-review'), report=$('executive-report');
let approvedInput=null,counter=0;
const example=[
 {worker_id:'research-01',role:'Research coordinator',primary_responsibilities:['research','quality review'],utilization_pct:110,delegated_permissions:['READ_QUEUE'],human_approval_required:false,reporting_to:'operations lead'},
 {worker_id:'service-02',role:'Service coordinator',primary_responsibilities:['request routing','quality review'],utilization_pct:75,delegated_permissions:['READ_QUEUE','DRAFT_CHANGE'],human_approval_required:true,reporting_to:'service lead'},
 {worker_id:'review-03',role:'Independent reviewer',primary_responsibilities:['audit check'],utilization_pct:30,delegated_permissions:['READ_REPORT'],human_approval_required:false,reporting_to:'audit lead'}];
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function invalidate(){approvedInput=null;review.hidden=true;report.hidden=true;$('confirm-check').checked=false;$('report-output').replaceChildren();}
function field(label,name,value,kind='text'){
 const l=node('label',label),i=kind==='select'?node('select'):node('input');i.name=name;i.required=true;i.autocomplete='off';if(kind==='select'){for(const [v,t] of [['','Choose yes or no'],['yes','Yes'],['no','No']]){const o=node('option',t);o.value=v;i.append(o)}}else{i.type=kind;if(kind==='number'){i.min='0';i.max='10000';i.step='any'}else i.maxLength=160;}i.value=value??'';l.append(i);return l;
}
function permissionField(values){
 const box=node('fieldset',undefined,'aria-permission-group');box.append(node('legend','What is this agent allowed to do?'));
 const entries=[['READ_QUEUE','View queue'],['READ_REPORT','View reports'],['DRAFT_CHANGE','Draft'],['CHANGE','Change'],['SEND','Send'],['NONE','None']];
 for(const [code,label] of entries){const wrap=node('label',undefined,'aria-permission-choice'),input=node('input');input.type='checkbox';input.name='permission_choice';input.value=code;input.checked=code==='NONE'?values?.length===0:!!values?.includes(code);wrap.append(input,document.createTextNode(' '+label));box.append(wrap);}
 box.addEventListener('change',event=>{const inputs=[...box.querySelectorAll('input')];if(event.target.value==='NONE'&&event.target.checked)inputs.filter(i=>i.value!=='NONE').forEach(i=>i.checked=false);if(event.target.value!=='NONE'&&event.target.checked)inputs.find(i=>i.value==='NONE').checked=false;});
 box.append(node('small','Select every action this agent may perform. Choose None if it has no permissions.'));return box;
}
function add(data={}){
 if(list.children.length>=30){$('case-error').textContent='Maximum 30 agents per assessment.';return}
 const f=node('fieldset');f.dataset.agent=String(++counter);const legend=node('legend','Agent '+list.children.length+'');f.append(legend);
 const inputs=node('div',undefined,'worker-fields');
 inputs.append(field('Agent nickname (no real names)','worker_id',data.worker_id),field('Role','role',data.role),field('What does this agent do? (separate duties with commas)','primary_responsibilities',data.primary_responsibilities?.join(', ')),field('How busy is this agent? (% of capacity)','utilization_pct',data.utilization_pct,'number'),permissionField(data.delegated_permissions),field('Must a person approve its work before it acts?','human_approval_required',typeof data.human_approval_required==='boolean'?(data.human_approval_required?'yes':'no'):'','select'),field('Which job role is responsible for it?','reporting_to',data.reporting_to));
 const remove=node('button','Remove agent','leader-action secondary danger');remove.type='button';remove.setAttribute('aria-label','Remove agent '+list.children.length);remove.addEventListener('click',()=>{if(!window.confirm('Remove this agent from your assessment?'))return;if(list.children.length<=1){$('case-error').textContent='Keep at least one agent.';return}f.remove();renumber();invalidate()});
 const actions=node('div',undefined,'aria-agent-actions');actions.append(remove);f.append(inputs,actions);list.append(f);renumber();invalidate();
}
function renumber(){[...list.children].forEach((f,i)=>{f.querySelector('legend').textContent='Agent '+(i+1)});}
function reset(rows){list.replaceChildren();counter=0;for(const row of rows)add(row);$('case-error').textContent='';invalidate();}
function split(s){return s.split(',').map(x=>x.trim()).filter(Boolean);}
function gather(){
 if(!form.checkValidity())throw Error('Complete the required fields. Unknown approval or utilization cannot be assumed.');
 return [...list.querySelectorAll(':scope > fieldset')].map(f=>{
  const val=k=>f.querySelector('[name="'+k+'"]').value.trim();
  const selected=[...f.querySelectorAll('[name=permission_choice]:checked')].map(i=>i.value);
  if(!selected.length)throw Error('Agent '+f.querySelector('legend').textContent+': select permissions or None.');
  return {worker_id:val('worker_id'),role:val('role'),primary_responsibilities:split(val('primary_responsibilities')),utilization_pct:f.querySelector('[name=utilization_pct]').valueAsNumber,delegated_permissions:selected.includes('NONE')?[]:selected,human_approval_required:val('human_approval_required')==='yes',reporting_to:val('reporting_to')};
 });
}
function reviewInputs(e){
 e.preventDefault();invalidate();$('case-error').textContent='';
 try{
  const rows=gather(),json=JSON.stringify(rows);
  try{assessInput('Synthetic fixture '+json)}catch(error){throw Error('Check agent details: '+error.message)} // validate without displaying decisions.
  approvedInput=json;
  $('review-cards').replaceChildren();
  for(const r of rows){const c=node('article',undefined,'leader-card');c.append(node('h3',r.worker_id+' · '+r.role),node('p','Duties: '+r.primary_responsibilities.join(', ')),node('p','Utilization: '+r.utilization_pct+'%'),node('p','Permissions: '+(r.delegated_permissions.join(', ')||'None claimed')),node('p','Human approval: '+(r.human_approval_required?'required':'not required in supplied data')),node('p','Reports to: '+r.reporting_to));$('review-cards').append(c)}
  $('review-json').textContent=JSON.stringify(rows,null,2);review.hidden=false;$('review-heading').focus();
 }catch(err){$('case-error').textContent=err.message}
}
function render(r){
 const out=$('report-output');out.replaceChildren();const m=node('div',undefined,'leader-metrics');
 const over=r.workers.filter(w=>w.capacity_state==='over_capacity').length,low=r.workers.filter(w=>w.capacity_state==='low_utilization').length,within=r.workers.length-over-low;
 for(const [name,value] of [['Agents supplied',r.workers.length],['Within illustrative band',within],['Over capacity',over],['Low utilization',low],['Shared responsibility groups',r.shared_responsibilities.length],['Permissions needing review',r.workers.filter(w=>w.permission_check!=='read_only_claims'||w.human_approval_required).length]]){
  const c=node('div',undefined,'leader-card');c.append(node('small',name),node('strong',String(value),'metric'));m.append(c)
 }
 out.append(node('p',over+' agent(s) over capacity, '+low+' with spare capacity, '+r.shared_responsibilities.length+' shared duty group(s).','leader-note'),node('p','These workload bands are illustrative: below 50% is low, 50–100% is within range, above 100% is over capacity.','leader-note'),m,node('h3','Capacity by agent'));
 const cards=node('div',undefined,'leader-grid');
 for(const w of r.workers){const c=node('div',undefined,'leader-card'),band=node('div',undefined,'leader-bar'),bar=node('span');bar.style.width=Math.min(100,w.utilization_pct)+'%';bar.style.background=w.capacity_state==='over_capacity'?'#d96565':w.capacity_state==='low_utilization'?'#dfab47':'#2c9d84';band.setAttribute('aria-hidden','true');band.append(bar);c.append(node('h3',w.worker_id),node('strong',w.utilization_pct+'%','metric'),band,node('p',w.capacity_state.replaceAll('_',' ')),node('p','Permission check: '+w.permission_check.replaceAll('_',' ')));cards.append(c)}
 out.append(cards,node('h3','Recommended leadership actions'));
 const actions=node('ul');for(const f of r.findings)actions.append(node('li',(f.priority==='high'?'High: ':'Review: ')+(f.worker_id||f.responsibility)+' — '+f.action));if(!r.findings.length)actions.append(node('li','No findings under these illustrative checks; independently verify inputs and controls.'));out.append(actions,node('h3','Methodology and limitations'));
 const limits=node('ul');for(const line of r.limitations)limits.append(node('li',line));out.append(limits,node('p','Evidence: '+r.evidence_status.replaceAll('_',' ')+'. Actions taken: '+r.actions_taken.length+'. Human leadership owns all actual decisions.','leader-note'));
 const copy=node('button','Copy report','leader-action secondary');copy.type='button';copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(out.innerText);copy.textContent='Copied'}catch{copy.textContent='Select the report text to copy'}});out.append(copy);report.hidden=false;$('report-heading').focus();
}
form.addEventListener('submit',reviewInputs);form.addEventListener('input',invalidate);
$('add-agent').addEventListener('click',()=>add());$('example').addEventListener('click',()=>reset(example));$('start-fresh').addEventListener('click',()=>{if(!window.confirm('Clear all entered agents and start again?'))return;$('challenge').value='';reset([{}])});$('challenge').addEventListener('input',invalidate);
$('confirm-form').addEventListener('submit',e=>{e.preventDefault();if(!approvedInput||!$('confirm-check').checked)return;try{if(JSON.stringify(gather())!==approvedInput){invalidate();throw Error('Inputs changed; review again.')}render(assessInput('Synthetic fixture '+approvedInput));}catch(err){$('case-error').textContent=err.message}});
const mode=new URLSearchParams(location.search).get('mode');reset(mode==='example'?example:[{}]);
