import {DAYS,TARGET,ROLES,POLICY,money,initialState,advanceDay,metrics} from './aria-company-model.mjs';
import {interventions} from './aria-company-insights.mjs';
const $=id=>document.getElementById(id), root=$('company-dashboard');
if(root){
 let state=initialState(),pending=null,cursor=0,timer=null,playing=false,holdUntil=0,pinned='auto',lastOptions='';
 const icons={chair:'◈',ceo:'◆',growth:'↗',cfo:'₹',coo:'▣',chro:'◎',cto:'⬡',aria:'A'};
 const stageName={active:'Delivering',qa:'Quality check',rework:'Late · rework',invoice:'Invoiced',paid:'Paid',hold:'On hold',prospect:'Discovered',review:'In review'};
 const classes={profit:'good',cash:'good',contract:'good',loss:'bad',hold:'bad',risk:'warn',cost:'warn',insight:'run-insight'};
 function el(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
 function amount(id,n){const a=$('run-'+id);a.textContent=money(n);a.classList.toggle('run-negative',n<0);}
 function render(){
  const m=metrics(state),latest=pending?.events.slice(state.events.length,state.events.length+cursor)??[];
  $('run-day').textContent='Day '+(pending?.day??state.day)+' / '+DAYS;
  $('run-mode').textContent=state.day===DAYS?'Cycle complete':pending?'Agents in discussion':playing?'Running · day closed':'Paused · day closed';
  $('run-time').value=state.day;
  ['cash','contracted','recognized','profit','expenses','advances','receivables','pipeline'].forEach(k=>amount(k,m[k]));
  $('run-capacity').textContent=m.capacity+'%';$('run-active').textContent=m.active+' active · '+m.overdue+' overdue';
  $('run-done').textContent=m.completed+' paid';$('run-holds').textContent=m.held+' on hold';
  const progress=m.contracted/TARGET*100;$('run-target').value=m.contracted;$('run-target-label').textContent=money(m.contracted)+' contracted · '+progress.toFixed(2)+'% of $1M (₹9Cr)';
  const allEvents=[...state.events,...latest],recent=allEvents.slice(-6);
  const signals=interventions(allEvents,state.day),record=pinned==='auto'?signals.at(-1):signals.find(i=>i.id===pinned);
  const optionKey=signals.map(i=>i.id).sort().join('|'),picker=$('run-insight-picker');if(lastOptions!==optionKey){lastOptions=optionKey;picker.replaceChildren(el('option','Follow latest intervention'));picker.firstChild.value='auto';for(const i of [...signals].sort((a,b)=>a.day-b.day||a.id.localeCompare(b.id))){const o=el('option',i.name+' · Day '+i.day);o.value=i.id;picker.append(o)}picker.value=pinned;}
  $('run-insight-day').textContent=record?record.name+' · Day '+record.latest+' · '+(record.status==='pending'?'Pending':record.status==='held'?'Held':'Acted'):'Monitoring · awaiting first signal';
  $('run-insight-empty').hidden=!!record;$('run-insight-flow').hidden=!record;$('run-insight-select').hidden=signals.length<2;
  root.querySelector('.run-aria').classList.toggle('run-aria-active',!!record);
  if(record){['detected','advice','decision','consequence'].forEach(k=>$('run-insight-'+k).textContent=record[k]);}
  $('run-summary').hidden=state.day!==DAYS;
  if(state.day===DAYS){const ul=$('run-summary-list');ul.replaceChildren();for(const i of signals){const li=el('li');li.append(el('strong',i.name+': '),document.createTextNode(i.consequence));ul.append(li)}}

  const feed=$('run-feed');feed.replaceChildren();
  for(const evt of recent){const row=el('li',null,'run-message '+(classes[evt.kind]??''));row.append(el('span',icons[evt.role],'run-avatar'),el('div'));const body=row.lastChild;const heading=el('div',null,'run-msg-head');heading.append(el('strong',ROLES[evt.role]),el('small','Day '+evt.day+' · '+evt.kind));body.append(heading,el('p',evt.text));feed.append(row)}
  const current=recent.at(-1),now=$('run-current');now.replaceChildren();if(current)now.append(el('strong',ROLES[current.role]+': '),document.createTextNode(current.text));
  for(const item of root.querySelectorAll('[data-exec]'))item.classList.toggle('run-speaking',item.dataset.exec===recent.at(-1)?.role);
  const projects=$('run-projects');projects.replaceChildren();
  for(const p of state.projects){const row=el('li',null,'run-project');const head=el('div');head.append(el('strong',p.name),el('small',p.contracted?'Contracted':'Prospect only'));row.append(head,el('span',stageName[p.stage]??p.stage,'run-stage '+(p.stage==='hold'?'bad':p.stage==='paid'?'good':p.stage==='rework'?'warn':'')),el('span',money(p.value),'run-amount'));projects.append(row)}
  const lines=$('run-trace');lines.replaceChildren();
  for(const evt of state.events){const row=el('li','Day '+evt.day+' · '+ROLES[evt.role]+': '+evt.text);lines.append(row)}
  const chart=$('run-chart'),max=Math.max(...state.history.map(h=>Math.abs(h.profit)),100000),svgNS='http://www.w3.org/2000/svg';chart.replaceChildren();
  const zero=document.createElementNS(svgNS,'line');zero.setAttribute('x1','0');zero.setAttribute('x2','300');zero.setAttribute('y1','46');zero.setAttribute('y2','46');zero.setAttribute('stroke','#163451');zero.setAttribute('stroke-dasharray','4 4');chart.append(zero);
  state.history.forEach(h=>{const r=document.createElementNS(svgNS,'rect'),height=Math.abs(h.profit)/max*39;r.setAttribute('x',h.day*15.5+2);r.setAttribute('width','11');r.setAttribute('y',h.profit>=0?46-height:46);r.setAttribute('height',Math.max(.5,height));r.setAttribute('rx','2');r.setAttribute('fill',h.profit>=0?'#117b6c':'#b9292d');chart.append(r)});
  chart.setAttribute('aria-label','Illustrative cumulative profit or loss by day; current '+money(m.profit));
  $('run-play').textContent=playing?'Pause':'Watch company run';$('run-play').setAttribute('aria-pressed',String(playing));$('run-next').disabled=state.day===DAYS;$('run-play').disabled=state.day===DAYS;
 }
 function pause(){if(timer)clearInterval(timer);timer=null;playing=false;render()}
 function tick(){
  if(Date.now()<holdUntil)return;
  if(state.day>=DAYS){pause();return}
  if(!pending){pending=advanceDay(state);cursor=0;}
  cursor++;
  const shown=pending.events[state.events.length+cursor-1];if(shown?.kind==='insight'&&shown.facts?.type!=='cleared')holdUntil=Date.now()+2200;
  if(cursor>=pending.events.length-state.events.length){state=pending;pending=null;cursor=0;}
  render();
  if(state.day>=DAYS)pause();
 }
 function play(){if(playing){pause();return}if(state.day>=DAYS)return;playing=true;render();timer=setInterval(tick,650);tick()}
 $('run-play').addEventListener('click',play);
 $('run-next').addEventListener('click',()=>{pause();state=pending??advanceDay(state);pending=null;cursor=0;holdUntil=0;render()});
 $('run-reset').addEventListener('click',()=>{pause();state=initialState();pending=null;cursor=0;holdUntil=0;pinned='auto';render()});
 $('run-insight-picker').addEventListener('change',e=>{pinned=e.target.value;render()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
 root.querySelectorAll('a[data-pause]').forEach(a=>a.addEventListener('click',pause));
 render();
 // The company begins visibly when the visitor reaches it, unless reduced motion is requested.
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&['','#how-to-simulate','#company-dashboard'].includes(location.hash)){
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();if(!playing&&state.day===0)play()}},{threshold:.08});observer.observe(root);
 }
}
