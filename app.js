'use strict';
const records=JSON.parse(document.getElementById('agentdata').textContent),byId=new Map(records.map(a=>[a.id,a]));
const routes=['home','local-chat','cases'];let lastRoute=null;
function showPage(){
 const hash=location.hash.slice(1),route=routes.includes(hash)?hash:(['team','studio'].includes(hash)?'local-chat':'home');
 document.querySelectorAll('main .page').forEach(page=>page.hidden=page.id!==route);
 document.querySelectorAll('#navigation a').forEach(a=>{if(a.getAttribute('href')==='#'+route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(lastRoute!==route){window.scrollTo(0,0);if(lastRoute!==null)document.getElementById(route).querySelector('h1,h2')?.focus({preventScroll:true});lastRoute=route}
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
const cases=[
 ['Retention challenge','A fictional 500-person technology company has 15% annual attrition. What should we investigate before deciding how to improve retention?'],
 ['Scaling workforce','A fictional company wants to grow from 200 to 500 employees within two years. Help us assess the workforce and operating model changes needed.'],
 ['Leadership pipeline','A fictional manufacturer wants to strengthen succession for critical leadership roles. How should we start?']
];
const list=document.getElementById('caseList');
if(list)cases.forEach(([title,body])=>{
 const button=document.createElement('button');button.type='button';
 const label=document.createElement('span');label.className='tag';label.textContent='PRACTICE CASE';
 const heading=document.createElement('strong');heading.textContent=title;
 const description=document.createElement('span');description.className='muted';description.textContent=body;
 const action=document.createElement('span');action.className='case-link';action.textContent='Discuss with our consultant →';
 button.append(label,heading,description,action);button.onclick=()=>openChallenge(body);list.append(button)
});
