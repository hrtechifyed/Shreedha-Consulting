'use strict';
const records=JSON.parse(document.getElementById('agentdata').textContent),byId=new Map(records.map(a=>[a.id,a]));
const routes=['home','local-chat'];let lastRoute=null;
function showPage(){
 const hash=location.hash.slice(1),route=hash==='cases'?'home':routes.includes(hash)?hash:(['team','studio'].includes(hash)?'local-chat':'home');
 document.querySelectorAll('main .page').forEach(page=>page.hidden=page.id!==route);
 const active=hash==='cases'?'cases':route;
 document.querySelectorAll('#navigation a').forEach(a=>{if(a.getAttribute('href')==='#'+active)a.setAttribute('aria-current',active==='cases'?'location':'page');else a.removeAttribute('aria-current')});
 if(hash==='cases'){
  const target=document.getElementById('cases');
  if(target)requestAnimationFrame(()=>{target.scrollIntoView({block:'start'});document.getElementById('cases-title')?.focus({preventScroll:true})});
 }else if(lastRoute!==route||hash==='home'){
  window.scrollTo(0,0);
  if(lastRoute!==null)document.getElementById(route).querySelector('h1,h2')?.focus({preventScroll:true});
 }
 lastRoute=route;
}
window.addEventListener('hashchange',showPage);showPage();
function openChallenge(question){
 const input=document.getElementById('localMessage');
 if(!input)return;
 location.hash='local-chat';
 if(input.disabled)return;
 if(input.value.trim()&&input.value.trim()!==question&&!window.confirm('Replace the question currently in your chat box?'))return;
 input.value=question;
 requestAnimationFrame(()=>input.focus({preventScroll:true}));
}
document.querySelectorAll('.guide-example').forEach(button=>button.addEventListener('click',()=>openChallenge(button.dataset.question)));
