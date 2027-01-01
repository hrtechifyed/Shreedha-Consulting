import {QUESTIONS,DIMENSIONS,SAMPLE_ANSWERS,evaluateHealth} from './aria-chro-health.mjs';
import {mountPassport} from './aria-chro-passport.mjs';
import {mountBenchmark} from './aria-chro-benchmark.mjs';
import {mountLearning,mountPilot} from './aria-chro-learning.mjs';

const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const button=(id,label,secondary=false)=>{const b=el('button',label,'chro-btn'+(secondary?' chro-secondary':''));b.type='button';b.id=id;return b};
function download(data,name){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
const severityLabels={critical:'Critical gap — pause',critical_unknown:'Critical evidence missing',gap:'Improvement needed',unknown:'Evidence missing'};
function mountHealth(container){
 let mode='owner_reported',last=null;
 const tools=el('div',undefined,'chro-actions'),sample=button('chro-sample','Load fictional example'),clear=button('chro-clear','Start my own assessment',true),evaluate=button('chro-evaluate','Get my health brief'),exportBtn=button('chro-download','Download health brief',true);exportBtn.disabled=true;
 const state=el('p','Your anonymized team · All answers start Not sure.','chro-note');state.id='chro-mode';state.setAttribute('role','status');
 tools.append(sample,clear);container.replaceChildren(tools,state);
 const grid=el('div',undefined,'chro-grid');grid.id='chro-questions';const inputs={};const guide=el('details',undefined,'chro-question-guide');guide.append(el('summary','Need help with the questions?'));const guideList=el('ul');guide.append(guideList);
 for(const d of DIMENSIONS){const group=el('fieldset',undefined,'chro-card'),legend=el('legend',d.label);group.append(legend);
  for(const q of QUESTIONS.filter(q=>q.dimension===d.id)){
   const wrap=el('div',undefined,'chro-field'),label=el('label',q.label+(q.critical?' · Critical safeguard':''));label.htmlFor='health-'+q.id;
   const help=el('span',q.help);help.id='help-'+q.id;const guideItem=el('li');guideItem.append(el('strong',q.label+' '),help);guideList.append(guideItem);
   const select=el('select');select.id='health-'+q.id;select.setAttribute('aria-describedby',help.id);
   for(const [value,text] of [['unknown','Not sure'],['yes','Yes'],['no','No']]){const opt=el('option',text);opt.value=value;select.append(opt)}
   inputs[q.id]=select;wrap.append(label,select);group.append(wrap);
  }grid.append(group);
 }container.append(grid,guide);
 const actions=el('div',undefined,'chro-actions');actions.append(evaluate,exportBtn);container.append(actions);
 const results=el('div',undefined,'chro-result');results.id='chro-health-result';results.hidden=true;results.setAttribute('role','region');results.setAttribute('aria-label','Health assessment result');results.setAttribute('tabindex','-1');container.append(results);
 const statusMessage=el('p');statusMessage.id='chro-health-status';statusMessage.setAttribute('role','status');container.append(statusMessage);
 const answers=()=>Object.fromEntries(QUESTIONS.map(q=>[q.id,inputs[q.id].value]));
 function resetResult(){last=null;results.hidden=true;results.replaceChildren();exportBtn.disabled=true;statusMessage.textContent='Answers changed. Update your brief.'}
 function render(focus=true){
  const values=answers();const r=evaluateHealth(values);last={schema:'aria.chro.health.v1',mode,answers:values,assessment:r,scope:'advisory self-report only; no individual employee data, monitoring, authorization or actions'};
  results.hidden=false;results.dataset.status=r.status;results.replaceChildren(el('p',mode==='fictional'?'Fictional example · local advisory brief':'Owner-reported inputs · local advisory brief','chro-kicker'),el('h3',r.label),el('p',r.summary));
  const counts=el('div',undefined,'chro-counts');for(const [key,label] of [['yes','Reported present'],['no','Reported gap'],['unknown','Not sure']]){const c=el('div');c.append(el('strong',String(r.counts[key])),el('span',label));counts.append(c)}results.append(counts);
  const dimensions=el('div',undefined,'chro-dimensions');for(const d of r.dimensions){const card=el('div',undefined,'chro-dimension'),meter=el('div',undefined,'chro-meter');meter.setAttribute('aria-hidden','true');for(const k of ['yes','no','unknown']){const part=el('span',undefined,k);part.style.width=(100*d[k]/(d.yes+d.no+d.unknown))+'%';meter.append(part)}card.append(el('strong',d.label),meter,el('small',`${d.yes} present · ${d.no} gap · ${d.unknown} unsure`));dimensions.append(card)}results.append(el('h3','Four dimensions — no composite score'),dimensions);
  if(r.findings.length){results.append(el('h3','Priorities for a responsible person'));const list=el('ol',undefined,'chro-findings');for(const f of r.findings){const row=el('li');row.dataset.severity=f.severity;row.append(el('span',severityLabels[f.severity],'chro-severity'),el('strong',f.title),el('p',f.action));list.append(row)}results.append(list)}
  results.append(el('p',r.limitations,'chro-note'),el('p','Actions executed: 0. Human owners must verify and decide.'));exportBtn.disabled=false;statusMessage.textContent='Health brief ready. '+r.label+'.';if(focus){results.focus({preventScroll:true});results.scrollIntoView({block:"start",behavior:"instant"});}
 }
 sample.addEventListener('click',()=>{mode='fictional';for(const q of QUESTIONS)inputs[q.id].value=SAMPLE_ANSWERS[q.id]??'unknown';state.textContent='Fictional example · Change any answer.';render(true)});
 clear.addEventListener('click',()=>{mode='owner_reported';for(const q of QUESTIONS)inputs[q.id].value='unknown';state.textContent='Your anonymized team · All answers start Not sure.';resetResult();statusMessage.textContent='Ready for your own assessment.'});
 for(const input of Object.values(inputs))input.addEventListener('change',resetResult);evaluate.addEventListener('click',()=>render());exportBtn.addEventListener('click',()=>{if(last)download(last,'aria-chro-health-brief.json')});
}
const keys=['health','passport','benchmark','learning','pilot'];
const mounts={health:()=>mountHealth($('chro-health-mount')),passport:()=>mountPassport($('chro-passport-mount')),benchmark:()=>mountBenchmark($('chro-benchmark-mount')),learning:()=>mountLearning($('chro-learning-mount')),pilot:()=>mountPilot($('chro-pilot-mount'))};
const loaded=new Set();
function openStep(key,focus){
 if(!keys.includes(key))key='health';
 for(const k of keys){$(k).hidden=k!==key;}
 for(const a of document.querySelectorAll('[data-chro-step]')){if(a.dataset.chroStep===key)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');}
 if(!loaded.has(key)){loaded.add(key);try{Promise.resolve(mounts[key]()).catch(()=>{$('chro-'+key+'-mount').textContent='This local tool could not load. Please reload the page and try again.';loaded.delete(key)})}catch{$('chro-'+key+'-mount').textContent='This local tool could not load. Please reload the page and try again.';loaded.delete(key)}}
 if(focus){$(key+'-title').focus({preventScroll:true});$(key).scrollIntoView({block:'start',behavior:'instant'})}
}
const fromHash=()=>location.hash.slice(1);
openStep(fromHash(),false);
window.addEventListener('hashchange',()=>openStep(fromHash(),true));
