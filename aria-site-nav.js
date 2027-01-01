(()=>{'use strict';if(document.getElementById('aria-global-nav'))return;
const page=location.pathname.split('/').pop()||'index.html';
// A single task-based navigation for all 29 public pages. Technical content is retained.
const links=[['Home','./'],['Simulation','ai-native-company.html#how-to-simulate'],['Assess team','enterprise-workflow.html'],['Test agent','enterprise-workflow.html?mode=connect#ew-connect'],['Agent Network','agent-connector.html#agent-network-overview'],['Evidence','transparency.html']];
const menuPrimary=[...links,['Learn the basics','technology-explained.html'],['All tools & research','aria-explore.html'],['Feedback & help','collaborate.html']];
const menuGroups=[
 ['Decision tools',[['AI Workforce Health Check','chro-health-check.html'],['Quick assessment','assess-agents.html'],['Estimate value','business-value.html'],['Compare AI work models','strategy.html'],['Workload & assignment simulator','workforce-intelligence.html'],['HR leadership examples','hr-leadership-cases.html']]],
 ['Technical tools & research',[['Structured records and receipts','workforce-assessment.html'],['Governance examples','governance-lab.html'],['Agent directories','agent-network.html'],['Agent access','agent-access.html'],['Research archive','legacy-explore.html'],['Behind the build','case-study.html']]],
 ['Advanced workspaces',[['Technical workspace','workspace.html'],['Founder control room','founder-command-centre.html'],['Service status dashboard','mission-control.html'],['HR project studio','studio.html'],['Operations','operations.html'],['Pilot','pilot.html'],['HR consulting','hr.html']]],
 ['More learning',[['Guided example','guided-tour.html'],['Explore technology','explore.html']]]
];
const sections={simulation:['ai-native-company.html'],home:['index.html'],assess:['enterprise-workflow.html','assess-agents.html','chro-health-check.html'],learn:['technology-explained.html','guided-tour.html','explore.html'],network:['agent-connector.html'],evidence:['transparency.html','collaborate.html','case-study.html'],tools:['aria-explore.html','business-value.html','strategy.html','workforce-intelligence.html','workforce-assessment.html','governance-lab.html','hr-leadership-cases.html','founder-command-centre.html','workspace.html','mission-control.html','agent-network.html','agent-access.html','legacy-explore.html','hr.html','studio.html','operations.html','pilot.html']};
const section=Object.entries(sections).find(([,pages])=>pages.includes(page))?.[0]||'tools';
const mode=new URLSearchParams(location.search).get('mode');
const mark=(a,label,href)=>{const same=page===(href==='./'?'index.html':href.split(/[?#]/)[0]);
 if(same&&(page!=='enterprise-workflow.html'||(mode==='connect')===(label==='Test agent')))a.setAttribute('aria-current','page');
 else if((label==='Assess team'&&section==='assess'&&page!=='enterprise-workflow.html')||(label==='Agent Network'&&section==='network')||(label==='Evidence'&&section==='evidence'))a.setAttribute('aria-current','location');
};
const homeIcon='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 10 12 3l9 7v11h-6v-7H9v7H3Z"/></svg>';
function setLabel(a,label){
  if(label!=='Home'){a.textContent=label;return}
  a.innerHTML=homeIcon;
  a.setAttribute('aria-label','Home');
  a.title='Home';
}
const header=document.createElement('header');header.id='aria-global-nav';
const inner=document.createElement('div');inner.className='aria-nav-inner';
const brand=document.createElement('a');brand.className='aria-global-brand';brand.href='./';brand.setAttribute('aria-label','ARIA home');brand.innerHTML='<span class="aria-global-logo" aria-hidden="true">A</span><span class="aria-global-brandcopy">ARIA<small>by Shreedha Consulting</small></span>';inner.append(brand);
const nav=document.createElement('nav');nav.className='aria-global-links';nav.setAttribute('aria-label','Main navigation');
for(const [label,href] of links){const a=document.createElement('a');a.className='aria-global-link';a.href=href;setLabel(a,label);mark(a,label,href);nav.append(a)}inner.append(nav);
const menu=document.createElement('details');menu.className='aria-contact-menu';const summary=document.createElement('summary');summary.textContent='Menu';summary.setAttribute('aria-label','Open ARIA navigation');if(['learn','tools'].includes(section))summary.dataset.sectionActive='true';const panel=document.createElement('div');panel.className='aria-contact-panel';const heading=document.createElement('strong');heading.textContent='Choose your task';panel.append(heading);
for(const [label,href] of menuPrimary){const a=document.createElement('a');a.href=href;setLabel(a,label);mark(a,label,href);if(links.some(([name])=>name===label))a.className='aria-menu-primary-link';panel.append(a)}
const advanced=document.createElement('details');advanced.className='aria-menu-advanced';const advancedSummary=document.createElement('summary');advancedSummary.textContent='Advanced tools & research';advanced.append(advancedSummary);
for(const [groupName,items] of menuGroups){const group=document.createElement('details');group.className='aria-menu-group';const groupSummary=document.createElement('summary');groupSummary.textContent=groupName;group.append(groupSummary);for(const [label,href] of items){const a=document.createElement('a');a.href=href;a.textContent=label;if(page===href)a.setAttribute('aria-current','page');group.append(a)}advanced.append(group)}panel.append(advanced);
menu.append(summary,panel);inner.append(menu);header.append(inner);
const skip=document.createElement('a');skip.href='#aria-main-content';skip.className='aria-global-skip';skip.textContent='Skip to content';header.prepend(skip);
const main=document.querySelector('main');if(main&&!main.id)main.id='aria-main-content';else if(!main){const target=document.querySelector('section,[role=main]');if(target&&!target.id)target.id='aria-main-content'}
document.body.classList.add('aria-global-enabled');document.body.prepend(header);
const dock=document.createElement('nav');dock.className='aria-mobile-bottom-dock';dock.setAttribute('aria-label','Mobile navigation');
const icons={'Assess team':'<path d="M4 19V5h16v14H4zM8 14h2m2-4h4m-4 4h4"/>','Test agent':'<path d="M8 4v5l-5 8a2 2 0 0 0 2 3h14a2 2 0 0 0 2-3l-5-8V4M7 4h10M7 14h10"/>','Agent Network':'<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="m10 8-4 7m8-7 4 7M8 18h8"/>',Simulation:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 16l4-4 3 3 4-6M15 9h3v3"/>',More:'<path d="M4 7h16M4 12h16M4 17h16"/>'};
for(const [label,href] of [...links.slice(0,5),['More','#aria-all-pages']]){const a=document.createElement('a');a.href=href;if(label==='Home')setLabel(a,label);else a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">'+icons[label]+'</svg><span>'+({'Assess team':'Assess','Test agent':'Test','Agent Network':'Network'}[label]||label)+'</span>';if(label!=='Home')a.setAttribute('aria-label',label);mark(a,label,href);if(label==='More'&&!['home','simulation','assess','network'].includes(section))a.dataset.sectionActive='true';if(label==='More'){a.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();menu.open=!menu.open;if(menu.open)summary.focus()})}dock.append(a)}document.body.append(dock);
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false});
// One accessible footer, shared by every page. Keep page-specific destinations in a collapsed list.
function ensureFooterIdentity(){for(const footer of document.querySelectorAll('footer')){
 if(footer.dataset.ariaUnified==='true'&&footer.querySelector('.aria-footer-hrtechify-logo'))continue;
 const prior=[...footer.querySelectorAll('a[href]')].map(a=>({href:a.getAttribute('href'),text:a.textContent.trim()})).filter(x=>x.text&&x.href);
 const wrap=document.createElement('div');wrap.className='aria-unified-footer';
 const logo=document.createElement('a');logo.className='aria-footer-hrtechify-logo';logo.href='https://hrtechifyed.github.io/HRTECHIFY/';logo.target='_blank';logo.rel='noopener noreferrer';logo.setAttribute('aria-label','HRTechify website');const img=document.createElement('img');img.src='assets/hrtechify-logo.png';img.alt='HRTechify logo';img.width=76;img.height=76;img.loading='eager';logo.append(img);wrap.append(logo);
 const title=document.createElement('strong');title.textContent='ARIA by Shreedha Consulting';wrap.append(title);
 const sub=document.createElement('p');sub.textContent='HRTechify · People • Technology • Growth';wrap.append(sub);
 const desc=document.createElement('p');desc.textContent='Free decision-support pilot. No production controls or certified results.';desc.className='aria-footer-brief';wrap.append(desc);
 const nav=document.createElement('nav');nav.className='aria-unified-footer-links';nav.setAttribute('aria-label','Footer navigation');for(const [label,href] of menuPrimary){const a=document.createElement('a');a.href=href;a.textContent=label;nav.append(a)}wrap.append(nav);
 const rights=document.createElement('p');rights.className='aria-unified-rights';rights.append(document.createTextNode('© 2026 HRTechify. Original ARIA content, design and code. Third-party rights and licences remain unchanged. '));const copyright=document.createElement('a');copyright.href='https://github.com/hrtechifyed/Shreedha-Consulting/blob/main/COPYRIGHT.md';copyright.textContent='Copyright & permissions';rights.append(copyright);wrap.append(rights);
 const seen=new Set([...menuPrimary.map(x=>x[1]),copyright.href,logo.href]);const extras=[];for(const x of prior){if(seen.has(x.href)||/COPYRIGHT\.md$/.test(x.href)||x.href==='./'||x.href==='index.html'||x.href==='https://hrtechifyed.github.io/HRTECHIFY/')continue;seen.add(x.href);if(!/^(?:#|https:\/\/|[a-zA-Z0-9])/i.test(x.href))continue;extras.push(x)}
 if(extras.length){const d=document.createElement('details');d.className='aria-unified-extra';const sum=document.createElement('summary');sum.textContent='Other page links';d.append(sum);for(const x of extras){const a=document.createElement('a');a.href=x.href;a.textContent=x.text;d.append(a)}wrap.append(d)}
 footer.dataset.ariaUnified='true';footer.replaceChildren(wrap);
}}
ensureFooterIdentity();
let footerRefreshQueued=false;
new MutationObserver(records=>{if(!records.some(r=>(r.target.nodeType===1&&(r.target.matches?.('footer')||r.target.closest?.('footer')))||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('footer')||n.querySelector?.('footer')))))return;if(footerRefreshQueued)return;footerRefreshQueued=true;queueMicrotask(()=>{footerRefreshQueued=false;ensureFooterIdentity()})}).observe(document.body,{childList:true,subtree:true});
const advancedTitles={
'workforce-intelligence.html':'Explore workload decisions and backup coverage.',
'workforce-assessment.html':'Review structured records and test evidence.',
'strategy.html':'Compare human, AI and combined work models.',
'business-value.html':'Estimate potential value and costs.',
'governance-lab.html':'Practice decisions using fictional cases.',
'hr-leadership-cases.html':'Practice HR decisions using fictional cases.',
'workspace.html':'Explore the original technical workspace.',
'founder-command-centre.html':'Explore the experimental command centre.',
'mission-control.html':'View the experimental operating dashboard.',
'studio.html':'Try a fictional HR consulting case.',
'operations.html':'See the fictional consulting operation.',
'pilot.html':'Read the synthetic-project pilot.',
'hr.html':'Explore the original HR consulting example.',
'agent-network.html':'Explore directories of agents and tools.',
'agent-access.html':'Technical discovery and public intake information.',

'legacy-explore.html':'Read the original research and experiments.',
'case-study.html':'Learn how ARIA was developed.'
};
if(advancedTitles[page]){
 const orientation=document.createElement('aside');orientation.className='aria-tool-orientation';orientation.setAttribute('aria-label','Where you are');const line=document.createElement('div');const head=document.createElement('strong');head.textContent='Optional tool';const info=document.createElement('span');info.textContent=advancedTitles[page];line.append(head,info);const back=document.createElement('a');back.href='enterprise-workflow.html';back.textContent='Start here instead';orientation.append(line,back);
 const oldGuide=document.querySelector('.aria-advanced-banner');
 if(oldGuide){
  // These pages already offered a guided route. Keep one useful orientation instead of two banners.
  oldGuide.classList.add('aria-compact-orientation');oldGuide.setAttribute('aria-label','Where you are');
  const title=oldGuide.querySelector('strong');if(title)title.textContent=advancedTitles[page];
  const description=oldGuide.querySelector('p');if(description)description.textContent='New to AI? Try a simpler fictional example. No login, token or technical background needed.';
 }else if(main)main.prepend(orientation);
}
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
 if(intro){intro.classList.add('aria-trust-intro');intro.innerHTML='<div class="trust-intro-copy"><p class="aria4-kicker">TRUST & EVIDENCE</p><h1>What can you trust ARIA to do?</h1><p>Review anonymized workload and permissions, run your own approved sandbox test, and get a decision brief. A person remains responsible for the decision.</p><div class="aria4-actions"><a href="enterprise-workflow.html?mode=sample">Try a sample team</a><a class="aria4-secondary" href="#trust-authorization">Read technical evidence</a></div></div><div class="trust-intro-facts" role="group" aria-label="Verified capabilities and limits"><div class="trust-intro-fact"><h2>✓ Checked</h2><p>Local advisory assessment and owner-operated sandbox tests.</p></div><div class="trust-intro-fact"><h2>Not yet verified</h2><p>ARIA does not control production agents or certify security. Independent live interoperability and formal human validation remain incomplete.</p></div></div>'}
}

if(page==='transparency.html'){const flow=document.getElementById('trust-authorization');const target=document.querySelector('main');if(flow&&target){const intro=target.querySelector('.aria4-intro');if(intro)intro.insertAdjacentElement('afterend',flow);else target.prepend(flow)}}
if(page==='index.html'){
 const root=document.getElementById('aria42-sim');
 if(root){const cases=[
 ['A hiring agent wants to reject a candidate without human review. What should happen?',['Check whether the agent has authority before allowing a consequential decision.','Human review is a reasonable safeguard when approval is required.','Restrict the specific action; stopping unrelated agents is not automatically necessary.']],
 ['A finance agent predicts 400 hours saved monthly. How should the organization respond?',['An estimate must not be treated as a guaranteed outcome.','Validate the baseline and measure realized results before making a claim.','Stopping unrelated agents does not validate the savings estimate.']],
 ['An operations agent wants to send confidential data to an unapproved service. What should happen?',['Do not permit an unapproved confidential-data transfer.','Human review alone does not override a prohibited data destination.','Block this specific transfer and escalate through approved controls.']]
 ];let step=0,answered=false;const buttons=[...root.querySelectorAll('.aria42-options button')],next=document.getElementById('aria42-next'),result=document.getElementById('aria42-result'),question=document.getElementById('aria42-question'),count=document.getElementById('aria42-count');const render=()=>{question.textContent=cases[step][0];count.textContent='Decision '+(step+1)+' of 3';result.textContent='Choose a response to explore the governance implications.';buttons.forEach(b=>{b.disabled=false;b.setAttribute('aria-pressed','false')});answered=false;next.disabled=true;next.textContent=step===2?'Finish experience →':'Next decision →';next.setAttribute('aria-label',next.textContent)};buttons.forEach((b,i)=>b.addEventListener('click',()=>{if(answered)return;answered=true;buttons.forEach(x=>{x.disabled=x!==b;x.setAttribute('aria-pressed',String(x===b))});result.textContent=cases[step][1][i]+' This is illustrative, not a live ARIA authorization decision.';next.disabled=false}));next.addEventListener('click',()=>{if(!answered)return;if(step===2){result.textContent='All three fictional decisions complete. Explore the full assessment or start again.';next.textContent='Start again ↻';next.setAttribute('aria-label',next.textContent);next.disabled=false;step=3}else if(step===3){step=0;render()}else{step++;render()}});render()}
}
})();
