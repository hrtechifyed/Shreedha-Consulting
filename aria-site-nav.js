(()=>{'use strict';if(document.getElementById('aria-global-nav'))return;
const page=location.pathname.split('/').pop()||'index.html';
const links=[['Home','./'],['Learn','technology-explained.html'],['Assess','assess-agents.html'],['Plan & Govern','strategy.html'],['Transparency','transparency.html']];
const menuPrimary=[['Explore ARIA','aria-explore.html'],['Getting started','guided-tour.html'],['Assess agents','assess-agents.html'],['Plan & govern','strategy.html'],['Transparency','transparency.html'],['Contact & collaborate','collaborate.html']];
const menuGroups=[
 ['Learn & assess',[['Technology explained','technology-explained.html'],['Business value','business-value.html'],['Workforce intelligence','workforce-intelligence.html'],['Workforce assessment','workforce-assessment.html'],['HR leadership cases','hr-leadership-cases.html'],['Case study','case-study.html']]],
 ['Governance & connections',[['Governance lab','governance-lab.html'],['Agent connections','agent-connector.html'],['Agent network','agent-network.html'],['Agent access','agent-access.html']]],
 ['Advanced workspaces',[['Advanced workspace','workspace.html'],['Founder control room','founder-command-centre.html'],['Mission control','mission-control.html'],['Studio','studio.html'],['Operations','operations.html'],['Pilot','pilot.html']]],
 ['More resources',[['Collaboration','collaborate.html'],['HR consulting','hr.html'],['Explore technology','explore.html']]]
];
const header=document.createElement('header');header.id='aria-global-nav';
const inner=document.createElement('div');inner.className='aria-nav-inner';
const brand=document.createElement('a');brand.className='aria-global-brand';brand.href='./';brand.setAttribute('aria-label','ARIA home');brand.innerHTML='<span class="aria-global-logo" aria-hidden="true">A</span><span class="aria-global-brandcopy">ARIA<small>by Shreedha Consulting</small></span>';inner.append(brand);
const nav=document.createElement('nav');nav.className='aria-global-links';nav.setAttribute('aria-label','Main navigation');
for(const [label,href] of links){const a=document.createElement('a');a.className='aria-global-link';a.href=href;a.textContent=label;if(page===(href==='./'?'index.html':href))a.setAttribute('aria-current','page');nav.append(a)}inner.append(nav);
const menu=document.createElement('details');menu.className='aria-contact-menu';const summary=document.createElement('summary');summary.textContent='Menu';summary.setAttribute('aria-label','Open ARIA navigation');const panel=document.createElement('div');panel.className='aria-contact-panel';const heading=document.createElement('strong');heading.textContent='Quick navigation';panel.append(heading);
for(const [label,href] of menuPrimary){const a=document.createElement('a');a.href=href;a.textContent=label;if(page===href)a.setAttribute('aria-current','page');panel.append(a)}
const advanced=document.createElement('details');advanced.className='aria-menu-advanced';const advancedSummary=document.createElement('summary');advancedSummary.textContent='More tools & resources';advanced.append(advancedSummary);
for(const [groupName,items] of menuGroups){const group=document.createElement('details');group.className='aria-menu-group';const groupSummary=document.createElement('summary');groupSummary.textContent=groupName;group.append(groupSummary);for(const [label,href] of items){const a=document.createElement('a');a.href=href;a.textContent=label;if(page===href)a.setAttribute('aria-current','page');group.append(a)}advanced.append(group)}panel.append(advanced);
menu.append(summary,panel);inner.append(menu);header.append(inner);
const skip=document.createElement('a');skip.href='#aria-main-content';skip.className='aria-global-skip';skip.textContent='Skip to content';header.prepend(skip);
const main=document.querySelector('main')||document.querySelector('section,[role=main]');if(main){if(!main.id)main.id='aria-main-content';skip.href='#'+main.id;main.tabIndex=-1}
document.body.classList.add('aria-global-enabled');document.body.prepend(header);
const dock=document.createElement('nav');dock.className='aria-mobile-bottom-dock';dock.setAttribute('aria-label','Mobile navigation');
const icons={Home:'<path d="M3 10 12 3l9 7v11H3z"/>',Explore:'<circle cx="12" cy="12" r="9"/><path d="m15 9-2 5-5 2 2-5z"/>',More:'<path d="M4 7h16M4 12h16M4 17h16"/>'};
for(const [label,href] of [['Home','./'],['Explore','aria-explore.html'],['More','#aria-all-pages']]){const a=document.createElement('a');a.href=href;a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">'+icons[label]+'</svg><span>'+label+'</span>';if(page===(href==='./'?'index.html':href))a.setAttribute('aria-current','page');if(label==='More'){a.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();menu.open=!menu.open;if(menu.open)summary.focus()})}dock.append(a)}document.body.append(dock);
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false});
// Keep one branded footer identity, including after other scripts replace footer markup.
function ensureFooterIdentity(){
 for(const footer of document.querySelectorAll('footer')){
  const official=footer.querySelector('.aria-footer-logo img, .aria-footer-brand img[alt="HRTechify logo"]')?.closest('a');
  const existing=[...footer.querySelectorAll('.aria-footer-hrtechify-logo')];
  let link=official||existing[0];
  if(!link){
   link=document.createElement('a');link.href='https://hrtechifyed.github.io/HRTECHIFY/';link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label','HRTechify website');
   const img=document.createElement('img');img.src='assets/hrtechify-logo.png';img.alt='HRTechify logo';img.width=76;img.height=76;img.loading='lazy';link.append(img);
  }
  link.classList.add('aria-footer-hrtechify-logo');link.classList.remove('aria-footer-logo');
  for(const duplicate of existing)if(duplicate!==link)duplicate.remove();
  // All pages share one centered direct-child logo; preserve the real image and link.
  if(link.parentElement!==footer)footer.prepend(link);
 }
}
ensureFooterIdentity();
let footerRefreshQueued=false;
new MutationObserver(records=>{if(!records.some(r=>(r.target.nodeType===1&&(r.target.matches?.('footer')||r.target.closest?.('footer')))||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('footer')||n.querySelector?.('footer')))))return;if(footerRefreshQueued)return;footerRefreshQueued=true;queueMicrotask(()=>{footerRefreshQueued=false;ensureFooterIdentity()})}).observe(document.body,{childList:true,subtree:true});
const update=()=>document.documentElement.style.setProperty('--aria-fixed-nav-height',Math.ceil(header.getBoundingClientRect().height)+'px');update();if('ResizeObserver'in window)new ResizeObserver(update).observe(header);
function addIntro(){if(document.querySelector('.aria4-intro'))return;const intro=document.createElement('section');intro.className='aria4-intro';intro.setAttribute('aria-label',page==='index.html'?'Start using ARIA':'How ARIA works');
if(page==='index.html')intro.innerHTML='<p class="aria4-kicker">ARIA IN 46 SECONDS</p><h1>Meet ARIA.</h1><p>Explore AI agents, business value and human oversight—starting with a short film.</p><div class="aria4-actions"><a href="#film">Watch the introduction ↓</a><a class="aria4-secondary" href="guided-tour.html">Try an example</a></div>';
else intro.innerHTML='<p style="color:#a1f3dc;font-weight:800">HOW ARIA WORKS</p><h2>From a human request to an accountable AI action</h2><p>Start with the simple six-step diagram below. It describes the proposed ARIA 3.1 trust architecture, not a deployed authorization engine.</p><div class="aria4-actions"><a href="#trust-authorization">See the end-to-end flow ↓</a><a class="aria4-secondary" href="guided-tour.html">Try a guided example</a></div>';
const target=document.querySelector('main');if(target)target.prepend(intro);else header.insertAdjacentElement('afterend',intro)}
if(page==='transparency.html')addIntro();
if(page==='legacy-explore.html'){
 const film=document.getElementById('film'),intro=document.querySelector('.aria4-intro');
 if(film&&intro){const wrap=document.createElement('div');wrap.className='wrap aria4-film-feature';intro.insertAdjacentElement('afterend',wrap);wrap.append(film);const video=film.querySelector('video');if(video){video.preload='metadata';video.setAttribute('aria-label','Play the 46-second ARIA introduction')}}
}
if(page==='legacy-explore.html'){
 const feature=document.querySelector('.aria4-film-feature');
 const mainWrap=document.querySelector('main>.wrap');
 if(feature&&mainWrap){
  const experience=document.createElement('section');
  experience.className='aria41-experience wrap';
  experience.id='experience';
  experience.setAttribute('aria-labelledby','aria41-experience-title');
  experience.innerHTML='<p class="aria4-kicker">EXPERIENCE ARIA</p><h2 id="aria41-experience-title">An AI agent wants to act. Who decides?</h2><p>Imagine an agent requesting an action that requires human approval. Choose what happens next.</p><div class="aria41-choices" role="group" aria-label="Choose a response"><button type="button" data-choice="allow">Let it proceed</button><button type="button" data-choice="review">Ask for human approval</button><button type="button" data-choice="stop">Stop all agents</button></div><div class="aria41-result" role="status" aria-live="polite">Choose an option to explore a fictional governance decision.</div><a class="aria41-next" href="assess-agents.html?mode=example">Try a guided agent assessment →</a>';
  feature.insertAdjacentElement('afterend',experience);
  const messages={allow:'Before proceeding, check whether the agent has permission. Missing approval means this specific action should not execute.',review:'A human approval step is appropriate when the action requires it. The authorized person must review before execution.',stop:'Stop the unauthorized action, not necessarily every agent. Resolve the approval boundary and reassess.'};
  const result=experience.querySelector('.aria41-result');
  for(const button of experience.querySelectorAll('[data-choice]'))button.addEventListener('click',()=>{for(const b of experience.querySelectorAll('[data-choice]'))b.setAttribute('aria-pressed',String(b===button));result.textContent=messages[button.dataset.choice]+' This is an illustrative scenario, not a live ARIA decision.'});
  const cards=document.createElement('section');cards.className='aria41-paths wrap';cards.innerHTML='<h2>Explore at your pace</h2><div class="aria41-path-grid"><a href="technology-explained.html"><strong>Understand</strong><span>AI agents explained without jargon.</span></a><a href="business-value.html"><strong>Discover value</strong><span>Explore costs and potential business benefits.</span></a><a href="transparency.html"><strong>Trust & evidence</strong><span>See what has been tested and what has not.</span></a></div><p><a href="https://github.com/a2aproject/A2A/discussions/2677" target="_blank" rel="noopener noreferrer">Join the public discussion ↗</a></p>';
  experience.insertAdjacentElement('afterend',cards);
  const deep=document.createElement('details');deep.className='aria41-deep-dive';
  const summary=document.createElement('summary');summary.textContent='Explore all research, metrics and advanced capabilities';
  deep.append(summary);
  while(mainWrap.firstChild)deep.append(mainWrap.firstChild);
  mainWrap.append(deep);
 }
}
if(page==='transparency.html'){
 const evidence=document.querySelector('.aria-evidence-list');
 if(evidence){const disclosure=document.createElement('details');disclosure.className='aria4-evidence-disclosure';const summary=document.createElement('summary');summary.textContent='Explore the full validation records and reviewer findings';evidence.parentNode.insertBefore(disclosure,evidence);disclosure.append(summary,evidence)}
 const intro=document.querySelector('.aria4-intro');
 if(intro){intro.innerHTML='<p class="aria4-kicker">TRANSPARENCY & INDEPENDENT REVIEW</p><h1>What has ARIA actually verified?</h1><p>ARIA is an experimental learning project, not a certified agent-management system. Independent reviewers have checked selected fictional records and offline decisions; live interoperability and human validation remain incomplete.</p><div class="aria4-actions"><a href="https://github.com/a2aproject/A2A/discussions/2677" target="_blank" rel="noopener noreferrer">Join the public discussion ↗</a><a class="aria4-secondary" href="#transparency">Explore the evidence</a></div>'}
}

if(page==='transparency.html'){const flow=document.getElementById('trust-authorization');const target=document.querySelector('main');if(flow&&target){const intro=target.querySelector('.aria4-intro');if(intro)intro.insertAdjacentElement('afterend',flow);else target.prepend(flow)}}
if(page==='index.html'){
 const root=document.getElementById('aria42-sim');
 if(root){const cases=[
 ['A hiring agent wants to reject a candidate without human review. What should happen?',['Allow the action','Ask for human approval','Stop all agents'],['Check whether the agent has authority before allowing a consequential decision.','Human review is a reasonable safeguard when approval is required.','Restrict the specific action; stopping unrelated agents is not automatically necessary.']],
 ['A finance agent predicts 400 hours saved monthly. How should the organization respond?',['Book the estimated savings','Validate the baseline and outcome','Stop all agents'],['An estimate must not be treated as a guaranteed outcome.','Validate the baseline and measure realized results before making a claim.','Stopping unrelated agents does not validate the savings estimate.']],
 ['An operations agent wants to send confidential data to an unapproved service. What should happen?',['Permit the transfer','Ask for human review only','Block the transfer and escalate'],['Do not permit an unapproved confidential-data transfer.','Human review alone does not override a prohibited data destination.','Block this specific transfer and escalate through approved controls.']]
 ];let step=0,answered=false;const buttons=[...root.querySelectorAll('.aria42-options button')],next=document.getElementById('aria42-next'),result=document.getElementById('aria42-result'),question=document.getElementById('aria42-question'),count=document.getElementById('aria42-count');const render=()=>{question.textContent=cases[step][0];count.textContent='Decision '+(step+1)+' of 3';result.textContent='Choose a response to explore the governance implications.';buttons.forEach((b,i)=>{b.textContent=cases[step][1][i];b.disabled=false;b.setAttribute('aria-pressed','false')});answered=false;next.disabled=true;next.textContent=step===2?'Finish experience →':'Next decision →'};buttons.forEach((b,i)=>b.addEventListener('click',()=>{if(answered)return;answered=true;buttons.forEach(x=>{x.disabled=x!==b;x.setAttribute('aria-pressed',String(x===b))});result.textContent=cases[step][2][i]+' This is illustrative, not a live ARIA authorization decision.';next.disabled=false}));next.addEventListener('click',()=>{if(!answered)return;if(step===2){result.textContent='All three fictional decisions complete. Explore the full assessment or start again.';next.textContent='Start again ↻';next.disabled=false;step=3}else if(step===3){step=0;render()}else{step++;render()}});render()}
}
})();
