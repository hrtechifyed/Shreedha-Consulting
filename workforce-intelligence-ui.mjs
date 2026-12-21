// © 2026 HRTechify. See COPYRIGHT.md.
import {evaluateAssignment} from './workforce-intelligence.mjs';
const $=id=>document.getElementById(id), num=id=>Number($(id).value), on=id=>$(id).checked;
const worker=prefix=>({...Object.fromEntries(['load','capacity','reserve'].map(k=>[k,num(prefix+'-'+k)])),...Object.fromEntries(['authorized','qualified','independent'].map(k=>[k,on(prefix+'-'+k)]))});
const fieldIds=['demand','source-load','source-capacity','source-reserve','alternate-load','alternate-capacity','alternate-reserve'];
const defaults={action:'route',mode:'new',demand:12,'source-load':129,'source-capacity':100,'source-reserve':0,'alternate-load':65,'alternate-capacity':100,'alternate-reserve':0,'source-authorized':true,'source-qualified':true,'source-independent':true,'alternate-authorized':true,'alternate-qualified':true,'alternate-independent':true,accountable:true,comparable:true,deadline:true,approval:'not_required'};
const presets={overload:{},independence:{mode:'transfer',demand:8,'source-load':108,'alternate-load':89,'alternate-independent':false},approval:{action:'execute','source-load':60,approval:'missing'},permission:{'source-authorized':false},ownership:{action:'monitor','source-load':60,accountable:false},fit:{'source-load':65}};
function apply(name){for(const [id,value] of Object.entries({...defaults,...presets[name]})){const el=$(id);if(typeof value==='boolean')el.checked=value;else el.value=value}for(const b of document.querySelectorAll('[data-preset]'))b.setAttribute('aria-pressed',String(b.dataset.preset===name));render()}
function bar(prefix,m){$(prefix+'-pct').textContent=m.pct.toFixed(1)+'%';const el=$(prefix+'-bar');el.style.width=Math.min(m.pct/180*100,100)+'%';el.dataset.over=String(m.pct>100)}
function render(){
 for(const id of fieldIds)$(id+'-value').textContent=$(id).value;
 try{
  const r=evaluateAssignment({action:$('action').value,mode:$('mode').value,source:worker('source'),alternate:worker('alternate'),demand:num('demand'),approval:$('approval').value,accountable:on('accountable'),comparable:on('comparable'),deadlineAllowsQueue:on('deadline')});
  $('decision').textContent=r.decision;$('decision').dataset.kind=r.decision.toLowerCase();$('authorization').textContent=r.authorization;$('reason').textContent=r.reason;$('next').textContent=r.nextAction;
  bar('source',r.current);bar('source-projected',r.proposedSource);bar('alt',r.other);bar('alt-projected',r.proposedAlternate);
  $('source-band').textContent=r.current.band+' · '+r.current.effective+' effective units';$('alt-band').textContent=r.other.band+' · '+r.other.effective+' effective units';
  $('checks').replaceChildren(...r.checks.map(c=>{const li=document.createElement('li');li.dataset.pass=String(c.pass);li.textContent=(c.pass?'✓':'!')+' '+c.name;return li}));
 }catch(e){$('decision').textContent='CHECK INPUT';$('decision').dataset.kind='escalate';$('authorization').textContent='Not evaluated';$('reason').textContent=e.message;$('next').textContent='Correct the input to continue.';$('checks').replaceChildren();for(const prefix of ['source','source-projected','alt','alt-projected']){$(prefix+'-pct').textContent='—';$(prefix+'-bar').style.width='0'}$('source-band').textContent='';$('alt-band').textContent=''}
}
$('wi-form').addEventListener('input',()=>{for(const b of document.querySelectorAll('[data-preset]'))b.setAttribute('aria-pressed','false');render()});
$('wi-form').addEventListener('submit',e=>e.preventDefault());
for(const b of document.querySelectorAll('[data-preset]'))b.addEventListener('click',()=>apply(b.dataset.preset));
$('reset').addEventListener('click',()=>apply('overload'));
apply('overload');
