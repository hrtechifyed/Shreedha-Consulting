(() => {
  'use strict';
  if(document.getElementById('aria-global-nav'))return;
  const items=[
    {label:'Home',href:'./',icon:'home',key:'index.html'},
    {label:'Business Value',href:'business-value.html',icon:'spark',key:'business-value.html'},
    {label:'Assess Agents',href:'assess-agents.html',icon:'people',key:'assess-agents.html'},
    {label:'Explore ARIA',href:'aria-explore.html',icon:'orbit',key:'aria-explore.html'},
    {label:'Transparency',href:'transparency.html',icon:'spark',key:'transparency.html'}
  ];
  const path=location.pathname.split('/').pop()||'index.html';
  document.body.classList.add('aria-page-'+path.replace(/[^a-z0-9]+/gi,'-').replace(/-$/,''));
  const nav=document.createElement('header');
  nav.id='aria-global-nav';
  nav.setAttribute('role','banner');
  nav.innerHTML='<div class="aria-hud-shell"><div class="aria-hud-scan" aria-hidden="true"></div><a class="aria-global-brand" href="./" aria-label="ARIA homepage"><span class="aria-global-logo" aria-hidden="true"><span class="aria-hud-core">A</span></span><span class="aria-global-brandcopy">ARIA <small>by Shreedha Consulting</small></span></a></div>';
  const links=document.createElement('nav');
  links.setAttribute('aria-label','ARIA site navigation');
  links.className='aria-global-links';
  const svgPaths={people:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6M21 20v-3a6 6 0 0 0-3-5"/>',home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',spark:'<path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/>',orbit:'<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-35 12 12)"/>'};
  const icon=name=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+svgPaths[name]+'</svg>';
  for(const item of items){
    const a=document.createElement('a');
    a.href=item.href;
    
    a.className='aria-global-link';
    a.innerHTML='<span aria-hidden="true" class="aria-global-icon"></span><span class="aria-global-label"></span>';
    a.querySelector('.aria-global-icon').innerHTML=icon(item.icon);
    a.querySelector('.aria-global-label').textContent=item.label;
    if(path===item.key){a.setAttribute('aria-current','page');a.classList.add('aria-global-active')}
    links.appendChild(a);
  }
  const more=document.createElement('details');
  more.className='aria-contact-menu aria-more-menu';
  more.innerHTML='<summary><span class="aria-menu-symbol" aria-hidden="true">◈</span> Explore more</summary><div class="aria-contact-panel"><strong>Learn and explore</strong><a href="transparency.html">Transparency &amp; Independent Review</a><a href="collaborate.html">Help validate ARIA</a><a href="workforce-intelligence.html">Workforce intelligence</a><a href="explore.html">How ARIA works</a><a href="technology-explained.html">AI explained simply</a><a href="strategy.html">Compare people and AI work models</a><a href="workforce-assessment.html">Check an AI team’s work</a><a href="agent-connector.html">Agent outreach &amp; evidence</a><a href="./#film">Watch the introduction</a><strong>For technical users</strong><a href="governance-lab.html">100 AI agent technical cases</a><a href="workforce-assessment.html#receipt">Check a digital receipt</a><a href="founder-command-centre.html">AI agent control room</a><a href="workspace.html">Advanced workspace</a><a href="case-study.html">Behind the build</a></div>';
  more.querySelector('summary').innerHTML='<span class="aria-menu-symbol" aria-hidden="true">☰</span><span class="aria-more-label">Explore more</span>';
  more.querySelector('summary').setAttribute('aria-label','Open ARIA menu');
  more.querySelector('.aria-contact-panel').insertAdjacentHTML('beforeend','<strong class="aria-mobile-menu-contact">Contact</strong><a class="aria-mobile-menu-contact" href="https://www.linkedin.com/in/anuragsinha1009/" target="_blank" rel="noopener noreferrer">Contact on LinkedIn</a><a class="aria-mobile-menu-contact" href="https://hrtechifyed.github.io/HRTECHIFY/" target="_blank" rel="noopener noreferrer">HRTechify website</a>');
  const contact=document.createElement('details');
  contact.className='aria-contact-menu';
  contact.innerHTML='<summary><span class="aria-menu-symbol" aria-hidden="true">✉</span> Contact us</summary><div class="aria-contact-panel"><strong>Get in touch</strong><p>Have a question or want to collaborate?</p><a href="https://www.linkedin.com/in/anuragsinha1009/" target="_blank" rel="noopener noreferrer">Anurag Sinha · LinkedIn</a><a href="https://hrtechifyed.github.io/HRTECHIFY/" target="_blank" rel="noopener noreferrer">HRTechify · Website</a></div>';
  // Highlight the appropriate parent destination on every page.
  const explorationPages=new Set(['aria-explore.html','collaborate.html','workforce-intelligence.html','hr-leadership-cases.html','guided-tour.html','explore.html','workforce-assessment.html','strategy.html','workspace.html','founder-command-centre.html','case-study.html','technology-explained.html','governance-lab.html','agent-connector.html']);
  if(explorationPages.has(path)){
    if(path!=='aria-explore.html'){const parent=links.querySelector('a[href="aria-explore.html"]');parent?.classList.add('aria-global-active');parent?.setAttribute('aria-current','location');}
    more.classList.add('aria-menu-active');
  }
  for(const menu of [more,contact]){
    menu.addEventListener('toggle',()=>{if(menu.open){for(const other of [more,contact])if(other!==menu)other.open=false;}});
  }
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){more.open=false;contact.open=false;}});
  const hud=nav.querySelector('.aria-hud-shell');
  hud.appendChild(links);
  hud.appendChild(more);
  hud.appendChild(contact);
  const signal=document.createElement('span');signal.className='aria-hud-signal';signal.textContent='● LEARNING DEMO';signal.setAttribute('aria-label','ARIA demonstration interface');hud.append(signal);
  document.addEventListener('click',event=>{if(!contact.contains(event.target))contact.open=false;if(!more.contains(event.target))more.open=false});
  const skip=document.createElement('a');
  skip.className='aria-global-skip';
  skip.href='#aria-main-content';
  skip.textContent='Skip to content';
  nav.prepend(skip);
  // The global HUD is the only site-wide navigation; page-local task controls remain.
  const firstMain=document.querySelector('main');
  if(firstMain&&!firstMain.id)firstMain.id='aria-main-content';
  document.body.classList.add('aria-global-enabled');
  document.body.prepend(nav);
  // Render the mobile dock outside the fixed header. iOS Safari otherwise
  // treats the dock as part of the header's containing/stacking context.
  const mobileDock=links.cloneNode(true);
  const mobileLabels=['Home','Value','Assess','Explore','Trust'];
  mobileDock.querySelectorAll('a').forEach((a,index)=>{
    a.setAttribute('aria-label',items[index].label);
    a.querySelector('.aria-global-label').textContent=mobileLabels[index];
  });
  mobileDock.className='aria-mobile-bottom-dock';
  mobileDock.setAttribute('aria-label','ARIA mobile navigation');
  mobileDock.querySelectorAll('a').forEach(a=>a.removeAttribute('tabindex'));
  document.body.appendChild(mobileDock);

  nav.querySelector('.aria-hud-shell').addEventListener('pointermove',event=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const rect=event.currentTarget.getBoundingClientRect();event.currentTarget.style.setProperty('--hud-x',((event.clientX-rect.left)/rect.width*100).toFixed(1)+'%')});
  const brandFooter=()=>{document.querySelectorAll('footer').forEach(footer=>{const existing=footer.querySelector('.aria-footer-logo, .aria-footer-hrtechify-logo');if(existing){existing.classList.add('aria-footer-hrtechify-logo');const image=existing.querySelector('img');if(image){image.src='assets/hrtechify-logo.png';image.alt='HRTechify logo';image.loading='eager';}return;}const a=document.createElement('a');a.className='aria-footer-hrtechify-logo';a.href='https://hrtechifyed.github.io/HRTECHIFY/';a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label','HRTechify website');const img=document.createElement('img');img.src='assets/hrtechify-logo.png';img.alt='HRTechify logo';img.loading='lazy';img.width=76;img.height=76;a.append(img);
    // Preserve page-specific disclosures and original rights text.
    const copyright=footer.querySelector('.aria-copyright-notice')||footer.querySelector('a[href$="COPYRIGHT.md"]')?.closest('p');
    if(!copyright)return;
    copyright.classList.add('aria-copyright-notice');
    const notes=[...footer.querySelectorAll('.footer-copyright,.footer-inner,.small,a[href*="huggingface.co"],p:not(.aria-copyright-notice)')].filter(el=>
      !copyright.contains(el)&&(!el.matches('p')||/Fictional examples only/.test(el.textContent)));
    if(path==='mission-control.html'){
      const disclosure=document.createElement('p');
      disclosure.textContent=footer.firstChild.textContent;
      notes.push(disclosure);
    }
    const stack=document.createElement('div');
    stack.className='aria-footer-stack';
    const title=document.createElement('strong');
    title.textContent='ARIA by Shreedha Consulting';
    const tagline=document.createElement('p');
    tagline.textContent='HRTechify — People • Technology • Growth';
    stack.append(title,tagline,...notes);
    footer.replaceChildren(stack,copyright);
    footer.insertBefore(a,copyright);
    const links=document.createElement('div');
    links.className='aria-footer-links';
    links.setAttribute('role','navigation');
    links.setAttribute('aria-label','Explore ARIA');
    links.append('Personal learning experiment');
    for(const [label,href] of [
      ['Home','./'],['NoTechie guide','technology-explained.html'],
      ['Try a guided example','guided-tour.html'],['Enterprise strategy simulator','strategy.html'],
      ['HR leadership cases','hr-leadership-cases.html'],['AI agent technical cases','governance-lab.html'],
      ['Advanced workspace','workspace.html']
    ]){
      const link=document.createElement('a');
      link.href=href;
      link.textContent=label;
      links.append(' · ',link);
    }
    const feature=document.createElement('div');
    feature.className='aria-footer-how-row';
    const how=document.createElement('a');
    how.className='aria-footer-how-link';
    how.href=path==='index.html'?'#transparency':'index.html#transparency';
    how.textContent='✧ Discover how ARIA works';
    feature.append(how);
    footer.append(links,feature);
  })};
  // Apply the shared footer after navigation setup; defer until markup is ready if needed.
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',brandFooter,{once:true});
  else brandFooter();

  const updateHeight=()=>{
    document.documentElement.style.setProperty('--aria-fixed-nav-height',Math.ceil(nav.getBoundingClientRect().height)+'px');
  };
  updateHeight();
  if('ResizeObserver' in window)new ResizeObserver(updateHeight).observe(nav);
  window.addEventListener('resize',updateHeight,{passive:true});
})();
