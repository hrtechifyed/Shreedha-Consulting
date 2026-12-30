import {CASE,ROLES,ROLE_ICONS,STAGES,initialState,applyDecision,metrics,divisionImpact,boardBrief,milestones,boardOutcome,trace,money} from './aria-corporate-model.mjs';
const root=document.querySelector('#role-simulation');
if(root){
 const $=id=>root.querySelector('#'+id), make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 let state=null,awaitingNext=false,displayStage=0;
 const roles=$('corp-roles'),roleInfo=$('corp-role-info'),work=$('corp-work'),options=$('corp-options'),result=$('corp-result'),next=$('corp-next'),final=$('corp-final');
 const roleButtons=[];
 for(const [id,r] of Object.entries(ROLES)){
  const b=make('button',undefined,'corp-role');b.type='button';b.dataset.role=id;b.setAttribute('aria-pressed','false');
  const icon=make('span',ROLE_ICONS[id],'corp-role-icon');icon.setAttribute('aria-hidden','true');
  b.append(icon,make('strong',r.label),make('small',r.full));b.addEventListener('click',()=>selectRole(id));roles.append(b);roleButtons.push(b);
 }
 $('corp-loading').hidden=true;roles.hidden=false;
 function selectRole(id){
  state=initialState(id);displayStage=0;awaitingNext=false;roleButtons.forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.role===id));b.disabled=true});
  const r=ROLES[id];roleInfo.textContent=r.full+' · '+r.authority;roleInfo.hidden=false;work.hidden=false;final.hidden=true;
  renderStage();$('corp-round-title').focus();
 }
 function updateBoard(){
  const impacts=$('corp-divisions');impacts.replaceChildren();
  for(const d of divisionImpact(state)){const node=make('article',undefined,'corp-division');node.append(make('h4',d.division),make('strong',d.headline),make('p',d.detail));impacts.append(node)}
  const panel=$('corp-agents');panel.replaceChildren();const agents=boardBrief(state),counts=new Map();
  for(const a of agents){counts.set(a.vote,(counts.get(a.vote)||0)+1);const card=make('article',undefined,'corp-agent');const label=make('div',undefined,'corp-agent-name');const icon=make('span',a.icon,'corp-agent-icon');icon.setAttribute('aria-hidden','true');label.append(icon,make('h4',a.label));const vote=make('span',a.vote,'corp-vote');vote.dataset.vote=a.vote;card.append(label,vote,make('p',a.reason));panel.append(card)}
  $('corp-vote-summary').textContent='Scripted panel: '+[...counts.entries()].map(([k,v])=>v+' '+k.toLowerCase()).join(' · ')+'. These are recommendations, not authorization.';
  const badges=$('corp-milestones');badges.replaceChildren();for(const m of milestones(state)){const item=make('li',undefined,'corp-badge');item.dataset.met=String(m.met);item.append(make('strong',(m.met?'✓ ':'○ ')+m.label),make('small',m.detail));badges.append(item)}
  const gate=$('corp-gate');gate.textContent=state.bypass?'Blocked attempt — Board escalation required. Mandatory independent authorization still pending.':'Mandatory authorization gate: pending independent review. No real agent access or action.';
  gate.dataset.blocked=String(state.bypass);
 }
 function renderStage(){
  const r=ROLES[state.role],stage=r.stages[displayStage];awaitingNext=false;result.hidden=true;next.hidden=true;
  $('corp-round-count').textContent='Round '+(displayStage+1)+' of 3';
  $('corp-progress').value=displayStage+1;
  $('corp-round-title').textContent=STAGES[displayStage];
  $('corp-question').textContent=stage.question;
  const m=metrics(state);
  $('corp-context').textContent=(state.trail.length?'Previous decision: '+state.trail.at(-1).label+'. ':'Starting position: full proposal adds 20 modeled capacity points to 90% current capacity. ')+'Current plan: '+money(m.quote)+' proposed, '+m.margin+'% modeled margin, '+m.capacity+'% projected utilization, day '+m.day+' versus client day '+CASE.deadline+'.';
  options.replaceChildren();
  for(const [index,o] of stage.options.entries()){
    const b=make('button',undefined,'corp-option');b.type='button';b.dataset.option=o.id;
    b.append(make('span',String.fromCharCode(65+index),'corp-option-key'),make('span',o.label));b.addEventListener('click',()=>choose(o.id));options.append(b);
  }
  updateBoard();
 }
 function choose(id){
  if(!state||awaitingNext||state.stage!==displayStage)return;
  state=applyDecision(state,id);awaitingNext=true;for(const b of options.querySelectorAll('button')){b.disabled=true;b.dataset.selected=String(b.dataset.option===id)}
  const decision=state.trail.at(-1);$('corp-result-title').textContent='Decision recorded: '+decision.label;$('corp-result-text').textContent=decision.impact;
  result.hidden=false;updateBoard();
  if(state.stage<3){next.hidden=false;next.textContent='Continue to round '+(state.stage+1);$('corp-result-title').focus();}
  else {showFinal();$('corp-final-title').focus();}
 }
 next.addEventListener('click',()=>{if(!state||!awaitingNext||state.stage>=3)return;displayStage=state.stage;renderStage();$('corp-round-title').focus()});
 function showFinal(){
  const board=boardOutcome(state),list=$('corp-blockers'),trail=$('corp-trail');
  $('corp-final-title').textContent=board.status;list.replaceChildren();for(const item of board.blockers)list.append(make('li',item));
  trail.replaceChildren();for(const t of state.trail){const item=make('li');item.append(make('strong','Round '+t.stage+': '+t.label),make('p',t.impact));trail.append(item)}
  $('corp-copy-text').value=trace(state);$('corp-copy-status').textContent='';
  final.hidden=false;
 }
 function reset(){
  state=null;displayStage=0;awaitingNext=false;roleButtons.forEach(b=>{b.disabled=false;b.setAttribute('aria-pressed','false')});
  roleInfo.hidden=true;work.hidden=true;final.hidden=true;roleButtons[0]?.focus();
 }
 $('corp-reset').addEventListener('click',reset);$('corp-replay').addEventListener('click',reset);
 $('corp-copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText($('corp-copy-text').value);$('corp-copy-status').textContent='Fictional decision trail copied.'}
  catch{$('corp-copy-details').open=true;$('corp-copy-text').focus();$('corp-copy-text').select();$('corp-copy-status').textContent='Use your device’s Copy command to copy the selected local report.'}
 });
}
