import {CASE,ROLES,ROLE_ICONS,STAGES,initialState,applyDecision,metrics,divisionImpact,boardBrief,milestones,boardOutcome,trace,money} from './aria-corporate-model.mjs';
// Presentation only: the validated model, option identities and decision effects are unchanged.
const hints={ceo:'Strategy & alignment',cfo:'Price & margin',coo:'Delivery & backlog',chro:'Capacity & roles',cto:'Access & evidence',growth:'Client expectations',chairman:'Board trade-offs'};
const short={
 ceo:[['Keep full scope','Start smaller','Defer for recovery'],['Protect overdue work','Accelerate delivery','Phase with recovery'],['Conditional review','Revise the plan','Decline opportunity']],
 cfo:[['Keep quoted price','Offer a phased quote','Model a discount'],['Reserve contingency','Cut modeled costs','Fund phased delivery'],['Conditional review','Hold for validation','Reject exposure']],
 coo:[['Keep 21-day plan','Prioritize first phase','Propose 28 days'],['Protect recovery time','Parallelize work','Phase milestones'],['Conditional delivery','Revise the schedule','Decline delivery']],
 chro:[['Limit first-phase scope','Train a mixed team','Stretch the workforce'],['Protect recovery time','Propose overtime','Redesign ownership'],['Conditional review','Rebalance allocation','Decline on capacity']],
 cto:[['Synthetic sandbox only','Offline inventory first','Request early access'],['Least-privilege plan','Reuse reviewed tests','Phase and recover'],['Independent review','Hold for evidence','Request gate bypass']],
 growth:[['Prepare full offer','Offer smaller phase','Model a discount'],['Request 7-day extension','Propose faster delivery','Offer phased milestones'],['Conditional review','Revise client proposal','Withdraw prospect']],
 chairman:[['Keep full opportunity','Start with a limited phase','Defer for recovery'],['Protect backlog','Accelerate proposal','Phase with recovery'],['Conditional review','Return for correction','Decline opportunity']]
};
const titles=Object.fromEntries(Object.entries(ROLES).flatMap(([role,r])=>r.stages.flatMap((s,i)=>s.options.map((o,j)=>[o.id,short[role][i][j]]))));
const sign=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
const signedMoney=n=>(n>0?'+':n<0?'−':'')+money(Math.abs(n));
function impactLine(entry){
 const a=entry.after,b=entry.before,changes=[];
 if(a.quote!==b.quote)changes.push('Quote '+signedMoney(a.quote-b.quote));
 if(a.cost!==b.cost)changes.push('Cost '+signedMoney(a.cost-b.cost));
 if(a.margin!==b.margin)changes.push('Margin '+sign(a.margin-b.margin)+' pp');
 if(a.capacity!==b.capacity)changes.push('Capacity '+sign(a.capacity-b.capacity)+' pp');
 if(a.day!==b.day)changes.push('Delivery '+sign(a.day-b.day)+' d');
 if(a.recovery&&!b.recovery)changes.push('Recovery plan');
 if(a.evidencePlan&&!b.evidencePlan)changes.push('Evidence plan');
 if(a.bypass&&!b.bypass)changes.push('Bypass blocked — escalate');
 if(a.alignment!==b.alignment)changes.push('Client outlook '+(a.alignment>b.alignment?'improves':'at risk'));
 return changes.length?changes.join(' · '):'Board recommendation recorded; authorization pending.';
}
function shortAdvice(a,state,m){
 if(a.vote==='Escalate')return 'Escalate blocked request';
 switch(a.id){
  case 'ceo':return m.capacity>100?'Rebalance capacity':m.day>m.deadline?'Resolve late plan':!m.recovery?'Protect backlog':m.margin<CASE.targetMargin?'Improve margin':'Review balanced plan';
  case 'cfo':return m.margin+'% margin / '+CASE.targetMargin+'% target';
  case 'coo':return 'Day '+m.day+'/'+m.deadline+' · '+(m.recovery?'Recovery plan':'Backlog at risk');
  case 'chro':return m.capacity+'% utilization · '+(m.capacity>100?'Overload':m.recovery?'Within limit':'Reserve capacity');
  case 'cto':return m.evidencePlan?'Evidence planned; approval pending':'Prepare evidence first';
  case 'growth':return (state.scope==='phased'?'Phased offer':'Full offer')+(m.day>m.deadline?' · Extension needed':m.alignment<0?' · Scope concern':' · Prospect only');
  case 'chairman':return a.vote==='Revise'?'Reconcile board constraints':'Conditional review only';
 }
 return a.vote;
}
const root=document.querySelector('#role-simulation');
if(root){
 const $=id=>root.querySelector('#'+id), make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 const detail=(label,body)=>{const d=make('details',undefined,'corp-detail'),s=make('summary',label);d.append(s,body);return d};
 let state=null,awaitingNext=false,displayStage=0;
 const roles=$('corp-roles'),roleInfo=$('corp-role-info'),work=$('corp-work'),options=$('corp-options'),result=$('corp-result'),next=$('corp-next'),final=$('corp-final');
 const roleButtons=[];
 for(const [id,r] of Object.entries(ROLES)){
  const b=make('button',undefined,'corp-role');b.type='button';b.dataset.role=id;b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',r.full+' — '+hints[id]);
  const icon=make('span',ROLE_ICONS[id],'corp-role-icon');icon.setAttribute('aria-hidden','true');
  b.append(icon,make('strong',r.label),make('small',hints[id]));b.addEventListener('click',()=>selectRole(id));roles.append(b);roleButtons.push(b);
 }
 $('corp-loading').hidden=true;roles.hidden=false;
 function selectRole(id){
  state=initialState(id);displayStage=0;awaitingNext=false;roles.hidden=true;
  roleButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.role===id)));
  const r=ROLES[id];$('corp-role-title').textContent=r.full+' · '+hints[id];$('corp-authority-text').textContent=r.authority;$('corp-authority-details').open=false;
  roleInfo.hidden=false;work.hidden=false;final.hidden=true;
  renderStage();$('corp-round-title').focus();
 }
 function updateBoard(){
  const m=metrics(state),b=state.trail.at(-1)?.before,impacts=$('corp-divisions');impacts.replaceChildren();
  const quick=[
   [money(m.quote),m.margin+'% margin'+(b&&m.margin!==b.margin?' · '+sign(m.margin-b.margin)+' pp':'')],
   ['Day '+m.day+'/'+m.deadline,(b&&m.day!==b.day?sign(m.day-b.day)+' d · ':'')+(m.recovery?'Recovery planned':'2 overdue')],
   [m.capacity+'% utilization',(b&&m.capacity!==b.capacity?sign(m.capacity-b.capacity)+' pp · ':'')+(m.capacity>100?'Above limit':'Within model')],
   [m.bypass?'Escalate':m.evidencePlan?'Evidence planned':'Review pending','Authorization pending'],
   [m.scope,m.alignment>0?'Constructive':m.alignment<0?'At risk':'Prospect only']
  ];
  for(const [i,d] of divisionImpact(state).entries()){
   const node=make('article',undefined,'corp-division');node.append(make('h4',d.division),make('strong',quick[i][0]),make('small',quick[i][1],'corp-delta'),detail('Details',make('p',d.detail)));impacts.append(node)
  }
  const panel=$('corp-agents');panel.replaceChildren();const agents=boardBrief(state),counts=new Map();
  for(const a of agents){
   counts.set(a.vote,(counts.get(a.vote)||0)+1);
   const card=make('article',undefined,'corp-agent'),label=make('div',undefined,'corp-agent-name'),icon=make('span',a.icon,'corp-agent-icon');icon.setAttribute('aria-hidden','true');
   const heading=make('h4',ROLES[a.id].label);heading.setAttribute('aria-label',a.label);label.append(icon,heading);
   const vote=make('span',a.vote,'corp-vote');vote.dataset.vote=a.vote;
   card.append(label,vote,make('p',shortAdvice(a,state,m),'corp-agent-quick'),detail('Why?',make('p',a.reason)));panel.append(card)
  }
  $('corp-vote-summary').textContent=[...counts.entries()].map(([k,v])=>v+' '+k.toLowerCase()).join(' · ');
  const badges=$('corp-milestones');badges.replaceChildren();for(const m of milestones(state)){const item=make('li',undefined,'corp-badge');item.dataset.met=String(m.met);item.append(make('strong',(m.met?'✓ ':'○ ')+m.label),make('small',m.detail));badges.append(item)}
  const gate=$('corp-gate');gate.textContent=state.bypass?'Blocked attempt — board escalation required. Authorization pending.':'Mandatory authorization gate: pending independent review. No real actions.';gate.dataset.blocked=String(state.bypass);
 }
 function renderStage(){
  const r=ROLES[state.role],stage=r.stages[displayStage];awaitingNext=false;result.hidden=true;next.hidden=true;$('corp-choice-details').open=false;
  $('corp-round-count').textContent='Round '+(displayStage+1)+' of 3';$('corp-progress').value=displayStage+1;
  $('corp-round-title').textContent=STAGES[displayStage].replace(/^\d+\.\s*/,'');$('corp-question').textContent=stage.question;
  const m=metrics(state);
  $('corp-context').textContent=(state.trail.length?'Prior: '+titles[state.trail.at(-1).id]+' · ':'')+m.margin+'% margin · '+m.capacity+'% capacity · Day '+m.day+'/'+CASE.deadline;
  options.replaceChildren();const long=$('corp-choice-explanations');long.replaceChildren();
  for(const [index,o] of stage.options.entries()){
   const key=String.fromCharCode(65+index),b=make('button',undefined,'corp-option');b.type='button';b.dataset.option=o.id;b.setAttribute('aria-label',key+' '+o.label);
   b.append(make('span',key,'corp-option-key'),make('span',titles[o.id]));b.addEventListener('click',()=>choose(o.id));options.append(b);
   const exp=make('div',undefined,'corp-full-option');exp.append(make('strong',key+' · '+o.label),make('p',o.impact));long.append(exp);
  }
  updateBoard();
 }
 function choose(id){
  if(!state||awaitingNext||state.stage!==displayStage)return;
  state=applyDecision(state,id);awaitingNext=true;for(const b of options.querySelectorAll('button')){b.disabled=true;b.dataset.selected=String(b.dataset.option===id)}
  const decision=state.trail.at(-1);$('corp-result-title').textContent='Selected: '+titles[id];$('corp-result-text').textContent=impactLine(decision);
  $('corp-impact-full').textContent=decision.label+'. '+decision.impact;$('corp-impact-details').open=false;$('corp-choice-details').open=false;
  result.hidden=false;updateBoard();
  if(state.stage<3){next.hidden=false;next.textContent='Next: round '+(state.stage+1);$('corp-result-title').focus();}
  else {showFinal();$('corp-final-title').focus();}
 }
 next.addEventListener('click',()=>{if(!state||!awaitingNext||state.stage>=3)return;displayStage=state.stage;renderStage();$('corp-round-title').focus()});
 function showFinal(){
  const board=boardOutcome(state),m=metrics(state),list=$('corp-blockers'),trail=$('corp-trail');
  $('corp-final-title').textContent=board.status;$('corp-final-summary').textContent=money(m.quote)+' proposed · '+m.margin+'% margin · '+m.capacity+'% capacity · Day '+m.day+'/'+m.deadline;
  list.replaceChildren();for(const item of board.blockers)list.append(make('li',item));
  trail.replaceChildren();for(const t of state.trail){const item=make('li');item.append(make('strong','Round '+t.stage+': '+t.label),make('p',t.impact));trail.append(item)}
  $('corp-copy-text').value=trace(state);$('corp-copy-status').textContent='';
  for(const id of ['corp-conditions-details','corp-trail-details','corp-copy-details'])$(id).open=false;
  final.hidden=false;
 }
 function reset(){
  state=null;displayStage=0;awaitingNext=false;roles.hidden=false;roleButtons.forEach(b=>b.setAttribute('aria-pressed','false'));roleInfo.hidden=true;work.hidden=true;final.hidden=true;roleButtons[0]?.focus();
 }
 $('corp-reset').addEventListener('click',reset);$('corp-replay').addEventListener('click',reset);
 $('corp-copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText($('corp-copy-text').value);$('corp-copy-status').textContent='Fictional decision trail copied.'}
  catch{$('corp-copy-details').open=true;$('corp-copy-text').focus();$('corp-copy-text').select();$('corp-copy-status').textContent='Use your device’s Copy command to copy the selected local report.'}
 });
}
