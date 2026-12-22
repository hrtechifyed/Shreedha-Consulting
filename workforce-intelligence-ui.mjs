// © 2026 HRTechify. See COPYRIGHT.md.
import {explainAssignment} from './workforce-intelligence.mjs?v=3';
import {plan} from './workforce-intelligence-planning.mjs';
const $=id=>document.getElementById(id), num=id=>Number($(id).value), on=id=>$(id).checked;
const worker=prefix=>({...Object.fromEntries(['load','capacity','reserve'].map(k=>[k,num(prefix+'-'+k)])),...Object.fromEntries(['authorized','qualified','independent'].map(k=>[k,on(prefix+'-'+k)]))});
const fieldIds=['demand','source-load','source-capacity','source-reserve','alternate-load','alternate-capacity','alternate-reserve'];
const defaults={'unknown-scope':false,'history-choice':'none','transfer-policy':'whole','review-duty':false,action:'route',mode:'new',demand:12,'source-load':129,'source-capacity':100,'source-reserve':0,'alternate-load':65,'alternate-capacity':100,'alternate-reserve':0,'source-authorized':true,'source-qualified':true,'source-independent':true,'alternate-authorized':true,'alternate-qualified':true,'alternate-independent':true,accountable:true,comparable:true,deadline:true,approval:'not_required'};
const presets={
 revoked:{'source-load':60,'history-choice':'grant queue revoke dispatch'},
 split:{mode:'transfer',demand:23,'source-load':123,'alternate-load':78,'transfer-policy':'partial'},
 overload:{},independence:{mode:'transfer',demand:8,'source-load':108,'alternate-load':89,'review-duty':true},approval:{action:'execute','source-load':60,approval:'missing'},permission:{'source-authorized':false},ownership:{action:'monitor','source-load':60,accountable:false},fit:{'source-load':65}};
function apply(name){for(const [id,value] of Object.entries({...defaults,...presets[name]})){const el=$(id);if(typeof value==='boolean')el.checked=value;else el.value=value}for(const b of document.querySelectorAll('[data-preset]'))b.setAttribute('aria-pressed',String(b.dataset.preset===name));render()}
function bar(prefix,m){$(prefix+'-pct').textContent=m.pct.toFixed(1)+'%';const el=$(prefix+'-bar');el.style.width=Math.min(m.pct/180*100,100)+'%';el.dataset.over=String(m.pct>100)}
function render(){
 for(const id of fieldIds)$(id+'-value').textContent=$(id).value;
 $('transfer-summary').textContent='';$('changes').replaceChildren();$('decision-log').textContent='';
 try{
  const input={action:$('action').value,mode:$('mode').value,source:worker('source'),alternate:{...worker('alternate'),primary_responsibilities:on('review-duty')?['independent_review']:[]},
   transferMode:$('transfer-policy').value,grantEvents:$('history-choice').value==='none'?undefined:$('history-choice').value.split(' '),
   demand:num('demand'),approval:$('approval').value,accountable:on('accountable'),comparable:on('comparable'),deadlineAllowsQueue:on('deadline')};
  if(on('unknown-scope'))input[input.mode==='transfer'?'alternate':'source'].authorized=null;
  const report=explainAssignment(input);
  $('decision-log').textContent=JSON.stringify(report,null,2);
  if(report.unknown.length)throw Error('Confirm '+report.unknown.join(', ')+' before deciding.');
  const r=report.result;
  $('changes').replaceChildren(...report.alternatives.map(a=>{
   const p=document.createElement('p');
   p.textContent=a.label+' → '+a.decision+'. '+a.reason;
   return p;
  }));
  if(!report.alternatives.length)$('changes').textContent='No single change modeled for this case.';
  $('decision').textContent=r.decision;$('decision').dataset.kind=r.decision.toLowerCase();$('authorization').textContent=r.authorization;$('reason').textContent=r.reason;$('next').textContent=r.nextAction;
  const t=r.transfer;
  if($('mode').value==='transfer')$('transfer-summary').textContent='Proposed move: '+t.moved+' units · Retained: '+t.remaining+' · Resulting loads: '+t.sourceAfter+' and '+t.alternateAfter+' units.';
  bar('source',r.current);bar('source-projected',r.proposedSource);bar('alt',r.other);bar('alt-projected',r.proposedAlternate);
  $('source-band').textContent=r.current.band+' · '+r.current.effective+' effective units';$('alt-band').textContent=r.other.band+' · '+r.other.effective+' effective units';
  $('checks').replaceChildren(...r.checks.map(c=>{const li=document.createElement('li');li.dataset.pass=String(c.pass);li.textContent=(c.pass?'✓':'!')+' '+c.name;return li}));
 }catch(e){$('decision').textContent=on('unknown-scope')?'INSUFFICIENT EVIDENCE':'CHECK INPUT';$('decision').dataset.kind='escalate';$('authorization').textContent='Not evaluated';$('reason').textContent=e.message;$('next').textContent='Correct the input to continue.';$('checks').replaceChildren();for(const prefix of ['source','source-projected','alt','alt-projected']){$(prefix+'-pct').textContent='—';$(prefix+'-bar').style.width='0'}$('source-band').textContent='';$('alt-band').textContent=''}
}
$('wi-form').addEventListener('input',()=>{for(const b of document.querySelectorAll('[data-preset]'))b.setAttribute('aria-pressed','false');render()});
$('wi-form').addEventListener('submit',e=>e.preventDefault());
for(const b of document.querySelectorAll('[data-preset]'))b.addEventListener('click',()=>apply(b.dataset.preset));
$('reset').addEventListener('click',()=>apply('overload'));
apply('overload');

const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const pct=n=>n==null?'Unknown':+n.toFixed(1)+'%';
function element(parent,tag,copy,style){
 const el=document.createElement(tag);
 if(copy!=null)el.textContent=copy;
 if(style)el.className=style;
 parent.append(el);
 return el;
}
const results=$('portfolio-results');
let initial,records;
function showPlan(){
 results.replaceChildren();
 $('units-value').textContent=num('units');
 $('real-value').textContent=num('realization')+'%';
 try{
  const p=plan({...records,demand:num('units'),realization:num('realization')});
  const group=()=>element(results,'div',null,'wi-finding-grid');
  const coverage=group();
  for(const c of p.coverage){
   const card=element(coverage,'article');
   element(card,'span',c.skill);
   element(card,'h3',c.gap);
   element(card,'p','Primary · '+(c.primary??'None')+' / Backup · '+(c.backups.join(', ')||'None'));
   element(card,'small','Listed skill · '+(c.trained.join(', ')||'Nobody'));
  }
  element(results,'p',p.unowned.length?'Assign an accountable owner to '+p.unowned.join(', ')+'.':'All agents have a named owner.','wi-callout');
  element(results,'h3','Performance and capacity');
  const scores=group();
  for(const a of p.agents){
   const card=element(scores,'article');
   element(card,'span',a.id+' · '+(a.owner||'Unowned'));
   element(card,'h3',a.performance.total===null?'Score withheld':a.performance.total.toFixed(1)+' / 100');
   element(card,'p',a.trend+' · '+a.periods.map(m=>pct(m.pct)).join(' → '));
   element(card,'p',a.current.headroom+' units free · '+a.performance.qualitySample+' reviewed');
   element(card,'p',a.eligible?'Assignment checks passed. Check skill and capacity.':'Hold assignment. Check ownership, evidence and governance.');
   const details=element(card,'details');
   element(details,'summary','View six measures');
   for(const [k,v] of Object.entries(a.performance.metrics)){
    element(details,'small',k+' · '+pct(v));
    if(v!==null){
     const meter=element(details,'meter');meter.max=100;meter.value=Math.min(v,100);meter.setAttribute('aria-label',k);
    }
   }
   element(details,'p','Cost per completion · '+(a.performance.unitCost==null?'Unknown':money(a.performance.unitCost)));
  }
  element(results,'h3','Year-one economics');
  const finance=group();
  for(const [label,value] of [['Value used',money(p.annualValue)],['Total cost',money(p.annualCost)],['Net value',money(p.net)],['ROI',pct(p.roi)]]){
   const card=element(finance,'article');element(card,'span',label);element(card,'h3',value);
  }
  element(results,'p','Break-even share · '+pct(p.breakEven)+(p.conditional?' · Conditional estimate. Resolve governance or staffing gaps before relying on it.':' · Illustrative capacity value only.'),'wi-callout');
 }catch(e){results.textContent='Cannot assess these records. '+e.message}
}
function restore(){
 records=structuredClone(initial);
 $('units').value=records.demand;$('realization').value=records.realization;
 const {workers,setup,skills}=records;
 $('portfolio-data').value=JSON.stringify({skills,setup,workers},null,2);
 showPlan();
}
async function startPlanning(){
 const response=await fetch('./workforce-intelligence-sample.json');
 if(!response.ok)throw Error('Sample unavailable');
 initial=await response.json();
 restore();
 for(const id of ['units','realization'])$(id).addEventListener('input',showPlan);
 $('portfolio-reset').addEventListener('click',restore);
 $('portfolio-apply').addEventListener('click',()=>{
  try{records=JSON.parse($('portfolio-data').value);showPlan()}
  catch{records=null;results.textContent='Invalid JSON. Correct the records or restore the example.'}
 });
}
startPlanning().catch(()=>{results.textContent='Unable to load the fictional example. Reload this page.'});
