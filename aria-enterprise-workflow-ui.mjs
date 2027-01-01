// © 2026 HRTechify. No network I/O or persistence.
import {validateRoster,reviewRoster,assessWorkflow,sampleRoster,metricKeys,permissionCodes} from './aria-enterprise-workflow.mjs';
import {createPlan,validatePlan,inspectCard,matchReport,cases} from './aria-founder-connect.mjs';
const $=id=>document.getElementById(id),sections=['ew-register','ew-review','ew-decide','ew-report'];let confirmed=null,report=null,serial=0,ownerEvidence=[],currentPlan=null,currentMode='fictional',cardEndpoint=null,journeyPath='choice';
const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el};
const btn=(text,handler)=>{const b=make('button',text,'leader-action secondary');b.type='button';b.addEventListener('click',handler);return b};
const number=v=>v.trim()===''?null:Number(v),claim=v=>v==='yes'?true:v==='no'?false:null;
const display=v=>v===null?'Unknown':v;
function error(e){$('ew-error').textContent=e.message??String(e)}
function openPath(path,focus=true){
 journeyPath=path;sections.forEach((id,i)=>$(id).hidden=i!==0);
 $('ew-choice').hidden=path!=='choice';$('ew-path-toolbar').hidden=path==='choice';
 $('ew-connect').hidden=path!=='connect';$('ew-roster-panel').hidden=path!=='roster';
 $('ew-progress').hidden=path!=='roster';if(path==='roster')[...document.querySelectorAll('.ew-steps li')].forEach((el,i)=>{if(i===0)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
 $('ew-register-heading').textContent=path==='choice'?'Choose your starting point':path==='connect'?'Test your own agent':'1. Add your agents';
 $('ew-path-label').textContent=path==='connect'?'Test an authorized agent':currentMode==='fictional'?'You are using a fictional sample':'You are using anonymized team data';
 $('ew-error').textContent='';if(focus)$('ew-register-heading').focus();
}
function show(step){if(step===0){openPath('roster');return}sections.forEach((id,i)=>$(id).hidden=i!==step);$('ew-progress').hidden=false;[...document.querySelectorAll('.ew-steps li')].forEach((el,i)=>{if(i===step)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});$('ew-error').textContent='';$(sections[step]).querySelector('h2').focus()}
function hasCase(){return ownerEvidence.length>0||[...$('ew-agents').querySelectorAll('input:not([type=checkbox])')].some(i=>i.value.trim()!=='')}
function reset(){confirmed=null;report=null;$('ew-confirm').checked=false;$('ew-report-output').replaceChildren();$('ew-export-status').textContent=''}
function field(parent,label,name,value,options,type='text'){
 const l=make('label',label),i=make(options?'select':'input');i.name=name;i.autocomplete='off';if(options){for(const [code,text] of options){const o=make('option',text);o.value=code;i.append(o)}}else{i.type=type;if(type==='number'){i.min='0';i.max='1000000000';i.step='1'}else i.maxLength=350}
 i.value=value??'';l.append(i);parent.append(l);return i;
}
const truth=[['','Unknown'],['yes','Yes'],['no','No']];
const asClaim=v=>v===true?'yes':v===false?'no':'';
function blank(){return {id:'',role:'',owner:'',skills:[],history:[],capacity:null,reserve:null,scopes:null,independent:null,approvalRequired:null,metrics:null}}
function add(w=blank()){
 if($('ew-agents').children.length>=30){error('Maximum 30 agents.');return}
 const f=make('fieldset',undefined,'ew-record');f.dataset.id=String(++serial);f.append(make('legend','Agent '+($('ew-agents').children.length+1)));
 field(f,'Agent nickname','id',w.id);field(f,'What is its role?','role',w.role);field(f,'Human role responsible (blank if unknown)','owner',w.owner);
 field(f,'Tasks or skills (comma separated)','skills',w.skills?.join(', '));
 field(f,'Work already assigned per period (latest last)','history',w.history?.join(', '));field(f,'Work capacity per period','capacity',w.capacity,null,'number');field(f,'Capacity kept in reserve','reserve',w.reserve,null,'number');
 const scopeMode=field(f,'What is this agent allowed to do?','scopeMode',w.scopes===null?'unknown':w.scopes?.length?'known':'none',[['unknown','Unknown'],['none','Explicitly none'],['known','Select claimed permissions']]);
 const area=make('fieldset');area.append(make('legend','Allowed actions (as reported)'));for(const code of permissionCodes){const l=make('label',code.replaceAll('_',' '));const i=make('input');i.type='checkbox';i.name='scope';i.value=code;i.checked=w.scopes?.includes(code)??false;l.prepend(i);area.append(l)}area.hidden=scopeMode.value!=='known';scopeMode.addEventListener('change',()=>{area.hidden=scopeMode.value!=='known'});f.append(area);
 field(f,'Free of conflicting review duties?','independent',asClaim(w.independent),truth);
 field(f,'Human approval required?','approvalRequired',asClaim(w.approvalRequired),truth);
 const details=make('details');details.append(make('summary','Optional performance and economic assumptions'),make('p','Enter every metric or leave all blank (unknown). Use supplied counts and consistent currency units; estimates are not verified savings.'));for(const key of metricKeys)field(details,({assigned:'Assigned tasks',completed:'Completed tasks',reviewed:'Reviewed completions',correct:'Correct reviewed tasks',onTime:'On-time completions',handoffs:'Handoffs',accepted:'Accepted handoffs',benefit:'Monthly potential value',target:'Monthly value target',cost:'Monthly cost',budget:'Monthly budget'})[key],key,w.metrics?.[key],null,'number');
 f.append(details,btn('Remove this agent',()=>{if($('ew-agents').children.length<=2){error('Keep at least two agents.');return}f.remove();reset();renumber()}));$('ew-agents').append(f);renumber();
}
function renumber(){[...$('ew-agents').children].forEach((e,i)=>e.querySelector('legend').textContent='Agent '+(i+1))}
function load(rows){$('ew-agents').replaceChildren();for(const w of rows)add(w);reset()}
function roster(){return [...$('ew-agents').children].map(f=>{const val=k=>f.querySelector('[name="'+k+'"]').value.trim(),split=k=>val(k).split(',').map(x=>x.trim()).filter(Boolean);const mode=val('scopeMode'),selected=[...f.querySelectorAll('[name=scope]:checked')].map(i=>i.value);if(mode==='known'&&!selected.length)throw Error('Select claimed scopes or choose none/unknown.');const values=metricKeys.map(k=>number(val(k)));return {id:val('id'),role:val('role'),owner:val('owner'),skills:split('skills'),history:split('history').map(number),capacity:number(val('capacity')),reserve:number(val('reserve')),scopes:mode==='unknown'?null:mode==='none'?[]:selected,independent:claim(val('independent')),approvalRequired:claim(val('approvalRequired')),metrics:values.every(x=>x===null)?null:Object.fromEntries(metricKeys.map((k,i)=>[k,values[i]]))}})}
const plural=(n,t)=>n+' '+t+(n===1?'':'s');
function panel(title,parent){const p=make('article',undefined,'ew-panel');p.append(make('h3',title));parent.append(p);return p}
function disclose(title,parent){const d=make('details',undefined,'ew-panel');d.append(make('summary',title));parent.append(d);return d}
function list(parent,items){const ul=make('ul');for(const t of items)ul.append(make('li',t));parent.append(ul)}
// One shared scale per roster; the exact number and owner remain readable even at extreme loads.
function loadChart(parent,summaries){
 const chart=make('div',undefined,'ew-load-chart');
 const max=Math.max(150,Math.ceil(Math.max(...summaries.map(w=>w.capacity.pct),0)/50)*50);
 const limit=100/max*100;
 const scale=make('p','Modeled load · 100% capacity marker · scale 0–'+max+'%','ew-load-scale');
 chart.append(scale);
 for(const w of summaries){
  const pct=w.capacity.pct, row=make('div',undefined,'ew-load-row'),lead=make('div',undefined,'ew-load-heading');
  lead.append(make('strong',w.id+' · '+w.role),make('span',pct.toFixed(1)+'%','ew-load-value'));
  const bar=make('div',undefined,'ew-load-bar');
  bar.setAttribute('aria-hidden','true');
  const fill=make('span',undefined,'ew-load-fill'),marker=make('span',undefined,'ew-load-marker');
  fill.style.width=(pct/max*100)+'%';marker.style.left=limit+'%';bar.append(fill,marker);
  row.dataset.load=pct>100?'over':pct===100?'full':'within';
  row.append(lead,bar,make('p',(pct>100?'Over capacity':pct===100?'At capacity':'Within modeled capacity')+' · Owner: '+(w.owner||'unassigned'),'ew-load-meta'),
   make('p',w.missing.length?'Missing: '+w.missing.join(', '):'All required claims supplied (unverified)','ew-load-meta'));
  chart.append(row);
 }
 parent.append(chart);
}
function findingSummary(parent,assessment){
 const summary=make('div',undefined,'ew-finding-summary');
 for(const [label,n] of [['overloaded agent',assessment.workers.filter(w=>w.capacity_state==='over_capacity').length],['potential duty overlap',assessment.shared_responsibilities.length]]){
  const card=make('div',undefined,'ew-finding-stat');card.append(make('strong',String(n)),make('span',label+(n===1?'':'s')));summary.append(card);
 }parent.append(summary);
}
function reviewOutput(r){const out=$('ew-review-output');out.replaceChildren();let p=panel('Your team at a glance',out);loadChart(p,r.summaries);p=panel('What ARIA found',out);if(r.assessment){findingSummary(p,r.assessment);list(p,r.assessment.findings.map(f=>(f.worker_id??f.responsibility)+': '+f.action))}else p.append(make('p',r.assessmentWithheld));}
function selectOptions(id,values){const el=$(id);el.replaceChildren();for(const v of values){const o=make('option',v);o.value=v;el.append(o)}}
function populateScenario(){const ids=confirmed.map(w=>w.id),skills=[...new Set(confirmed.flatMap(w=>w.skills))];selectOptions('ew-source',ids);selectOptions('ew-alternate',ids);$('ew-alternate').selectedIndex=1;selectOptions('ew-skill',skills);$('ew-confirm').checked=false;}
function scenario(){return {action:$('ew-action').value,skill:$('ew-skill').value,mode:$('ew-mode').value,source:$('ew-source').value,alternate:$('ew-alternate').value,demand:number($('ew-demand').value),transferMode:$('ew-transfer').value,transferAuthority:claim($('ew-transfer-auth').value),approval:$('ew-approval').value,escalation:$('ew-escalation').value.trim(),comparable:claim($('ew-comparable').value),deadlineAllowsQueue:claim($('ew-queue').value),grantHistory:$('ew-grant').value,setup:number($('ew-setup').value),realization:number($('ew-realization').value)}}
function renderReport(r){const out=$('ew-report-output');out.replaceChildren();let p=panel('Recommended next step · '+r.decision.decision,out);p.append(make('p',r.decision.reason??r.decision.result?.reason??'Evidence insufficient.'));if(r.decision.result){const x=r.decision.result;p.append(make('p','Next: '+x.nextAction),make('p','Proposed moved work: '+x.transfer.moved+'; remaining: '+x.transfer.remaining+' units.'));const checkDetails=disclose('Why ARIA made this recommendation',p);const checks=make('ul',undefined,'ew-check-grid');for(const c of x.checks){const item=make('li',(c.pass?'Passed in model: ':'Not met: ')+c.name);item.dataset.result=c.pass?'pass':'not-met';checks.append(item)}checkDetails.append(checks)}p.append(make('p','Executed: no. Actions taken: 0.'));
 p=panel('Roster and findings',out);p.append(make('p',r.roster.length+' registered agents. '+r.review.summaries.filter(w=>w.missing.length).length+' have incomplete evidence.'));loadChart(p,r.review.summaries);if(r.review.assessment)list(p,r.review.assessment.findings.map(f=>(f.worker_id??f.responsibility)+': '+f.action));else p.append(make('p',r.review.assessmentWithheld));
 p=disclose('Coverage and annual economic scenario',out);if(r.planning){list(p,r.planning.coverage.map(c=>c.skill+': '+c.gap+' · primary '+(c.primary??'none')+' · backups '+(c.backups.join(', ')||'none')));p.append(make('p','Potential realized value: '+r.planning.annualValue.toLocaleString()+'; cost: '+r.planning.annualCost.toLocaleString()+'; net: '+r.planning.net.toLocaleString()+' (supplied currency units).'),make('p',r.planning.conditional?'Conditional: missing eligible coverage or agent controls.':'Coverage available within the model; independently verify all evidence.'))}else p.append(make('p','Withheld pending: '+r.planningMissing.join(', ')+'.'));
 p=panel('Evidence and limits',out);p.append(make('p','Workflow '+r.schema+' · '+r.scope+' · no action taken.'));if(r.ownerEvidence.length){p.append(make('h4','Owner-observed sandbox reports'));list(p,r.ownerEvidence.map(x=>x.agent+' · '+cases[x.test].label+' · '+x.outcome.replaceAll('_',' ')+' · '+x.elapsedMs+' ms; identity, enforcement and cost unverified.'))}const detail=disclose('Detailed evidence limits',p);list(detail,r.limitations);
}
function dataBasis(mode){
 currentMode=mode;if(journeyPath==='roster')$('ew-path-label').textContent=mode==='fictional'?'You are using a fictional sample':'You are using anonymized team data';$('ew-data-mode').value=mode;
 $('ew-confirm-text').textContent=mode==='fictional'?'I confirm these are fictional inputs and hypothetical governance claims. No live action is requested.':'I confirm I am authorized to use these anonymized operational inputs. All assignment and approval choices are hypothetical; no live action is requested.';
}
function clearEvidence(){ownerEvidence=[];renderConnectionEvidence();}
function renderConnectionEvidence(){const out=$('ct-evidence');out.replaceChildren();$('ct-summary').hidden=!ownerEvidence.length;for(const r of ownerEvidence){const line=make('p',r.agent+' · '+cases[r.test].label+' · '+r.outcome.replaceAll('_',' ')+' · '+r.elapsedMs+' ms (owner-observed)');const remove=btn('Remove test result',()=>{ownerEvidence=ownerEvidence.filter(x=>x.planId!==r.planId);renderConnectionEvidence();reset()});out.append(line,remove)}}
function setConnectionStatus(msg){$('ct-status').textContent=msg}
async function jsonFile(input,max=65536){const f=input.files?.[0];if(!f||f.size>max)throw Error('Choose a JSON file no larger than '+max+' bytes.');return JSON.parse(await f.text())}
const rFilename=r=>r.dataMode==='owner_reported'?'aria-owner-reported-decision-evidence.json':'aria-fictional-decision-evidence.json';
$('ct-summary').addEventListener('click',()=>{if(ownerEvidence.length)downloadJSON({schema:'aria.owner.test.summary.v1',evidenceBasis:'owner_reported_plan_matched',reports:ownerEvidence,identityVerified:false,enforcementVerified:false,costVerified:false},'aria-agent-test-summary.json')});
function downloadJSON(value,name){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'})),a=make('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('ct-card').addEventListener('change',async()=>{try{const c=inspectCard(await jsonFile($('ct-card')));cardEndpoint=c.endpoint;$('ct-endpoint').value=c.endpoint;$('ct-card-status').textContent='Card claims A2A 0.3.0 JSON-RPC; '+(c.skillsCount??'unknown')+' declared skills. No network request or authentication check performed.';}catch(e){cardEndpoint=null;$('ct-card-status').textContent=e.message;}});
$('ct-endpoint').addEventListener('input',()=>{if(cardEndpoint&&cardEndpoint!==$('ct-endpoint').value){cardEndpoint=null;$('ct-card-status').textContent='Endpoint edited; no longer using the imported card claim.';}});
$('ct-plan').addEventListener('click',()=>{try{currentPlan=createPlan({agent:$('ct-agent').value.trim(),endpoint:$('ct-endpoint').value,test:$('ct-kind').value,consent:$('ct-consent').checked});downloadJSON(currentPlan,'aria-owner-plan.json');$('ct-consent').checked=false;setConnectionStatus('Plan downloaded for '+currentPlan.agent+'. Expires '+new Date(currentPlan.expiresAt).toLocaleTimeString()+'. Run once in your own environment, then import the receipt.');}catch(e){setConnectionStatus(e.message)}});
$('ct-plan-file').addEventListener('change',async()=>{try{currentPlan=validatePlan(await jsonFile($('ct-plan-file'),32768));setConnectionStatus('Plan loaded for '+currentPlan.agent+'. Expired plans can match a result from the original consent window; they cannot authorize a new test.');}catch(e){setConnectionStatus(e.message)}});
$('ct-result-file').addEventListener('change',async()=>{try{if(!currentPlan)throw Error('Download or reload the matching plan first.');const r=await matchReport(currentPlan,await jsonFile($('ct-result-file'),32768));if(ownerEvidence.some(x=>x.planId===r.planId))throw Error('The plan result is already imported.');if(ownerEvidence.length>=30)throw Error('Maximum 30 test results per case.');
 if(currentMode==='fictional'){if(hasCase()&&!confirm('Switch to authorized operational data? This clears the fictional roster and its results.'))return;load([blank(),blank()]);clearEvidence();dataBasis('owner_reported')}
 const fields=[...$('ew-agents').children].map(f=>f.querySelector('[name=id]'));
 if(!fields.some(f=>f.value.trim()===r.agent)){const available=fields.find(f=>!f.value.trim());if(available)available.value=r.agent;else if(fields.length<30)add({...blank(),id:r.agent});else throw Error('Roster full; register this alias before importing.');}
 ownerEvidence.push(r);renderConnectionEvidence();reset();setConnectionStatus('Imported a matching owner-observed result for '+r.agent+'. Complete and review the roster; no workload, permissions or production approval inferred.');
 }catch(e){setConnectionStatus(e.message)}finally{$('ct-result-file').value=''}});
$('ew-data-mode').addEventListener('change',()=>{const next=$('ew-data-mode').value;if(next===currentMode)return;if(!confirm('Switch data basis and clear the existing roster and attached results?')){$('ew-data-mode').value=currentMode;return;}load([blank(),blank()]);clearEvidence();dataBasis(next);});
function reviewAndContinue(){try{confirmed=validateRoster(roster());if(ownerEvidence.some(r=>!confirmed.some(w=>w.id===r.agent)))throw Error('A test result no longer matches a roster alias. Restore that alias or remove the result.');reviewOutput(reviewRoster(confirmed));populateScenario();show(1)}catch(e){error(e)}}
function startSample(){
 if(hasCase()&&!confirm('Replace the current roster with the fictional example?'))return;
 load(sampleRoster());clearEvidence();dataBasis('fictional');$('ew-action').value='route';$('ew-demand').value='12';$('ew-escalation').value='Risk lead';$('ew-comparable').value='yes';$('ew-queue').value='yes';$('ew-approval').value='not_required';$('ew-setup').value='60000';$('ew-realization').value='65';$('ew-mode').value='new';$('ew-transfer').value='whole';$('ew-transfer-auth').value='';$('ew-grant').value='not_supplied';$('ew-advanced-scenario').open=false;openPath('roster',false);reviewAndContinue();
}
function startTeam(){if(currentMode==='fictional'){if(hasCase()&&!confirm('Switch to your own team data? This clears the previous sample.'))return;load([blank(),blank()]);clearEvidence();dataBasis('owner_reported')}openPath('roster')}
$('ew-example').addEventListener('click',startSample);
$('ew-own-team').addEventListener('click',startTeam);
$('ew-own-agent').addEventListener('click',()=>openPath('connect'));
$('ct-to-roster').addEventListener('click',startTeam);
$('ew-choose-again').addEventListener('click',()=>openPath('choice'));
$('ew-mode').addEventListener('change',()=>{if($('ew-mode').value==='transfer')$('ew-advanced-scenario').open=true});
$('ew-clear').addEventListener('click',()=>{if(!confirm('Clear the current roster and its attached results?'))return;load([blank(),blank()]);clearEvidence();$('ew-scenario').reset();$('ew-json').value='';show(0)});
$('ew-add').addEventListener('click',()=>{add();reset()});
$('ew-template').addEventListener('click',()=>{$('ew-json').value=JSON.stringify(sampleRoster(),null,2)});
$('ew-load-json').addEventListener('click',()=>{try{const rows=validateRoster(JSON.parse($('ew-json').value));if(confirm('Replace current roster with this '+(currentMode==='fictional'?'fictional':'anonymized operational')+' import?')){load(rows);clearEvidence()}}catch(e){error(e)}});
$('ew-roster').addEventListener('input',reset);
$('ew-roster').addEventListener('submit',e=>{e.preventDefault();reviewAndContinue()});
$('ew-to-decision').addEventListener('click',()=>show(2));document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>{report=null;$('ew-confirm').checked=false;show(Number(b.dataset.back))}));
$('ew-scenario').addEventListener('input',()=>{report=null;$('ew-confirm').checked=false});
$('ew-confirm').addEventListener('input',e=>{e.stopPropagation();report=null});
$('ew-scenario').addEventListener('submit',e=>{e.preventDefault();try{if(!confirmed||!$('ew-confirm').checked)throw Error('Confirm the data basis before generating a report.');report=assessWorkflow(confirmed,scenario(),{dataMode:currentMode,ownerEvidence});renderReport(report);show(3)}catch(e){error(e)}});
$('ew-copy').addEventListener('click',async()=>{if(!report)return;try{await navigator.clipboard.writeText($('ew-report-output').innerText);$('ew-export-status').textContent='Copied brief.'}catch{$('ew-export-status').textContent='Select the brief text manually to copy.'}});
$('ew-export').addEventListener('click',()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),a=make('a');a.href=url;a.download=rFilename(report);a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('ew-export-status').textContent='Evidence JSON prepared. Contains supplied role-level inputs and model results; no credentials or endpoint.'});
load([blank(),blank()]);
$('ew-register').removeAttribute('inert');$('ew-register').setAttribute('aria-busy','false');$('ew-loading').hidden=true;
openPath('choice',false);const entry=new URLSearchParams(location.search).get('mode');if(entry==='sample')startSample();else if(entry==='team')startTeam();else if(entry==='connect'||location.hash==='#ew-connect')openPath('connect',false);
