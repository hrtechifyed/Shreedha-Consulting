(() => {
  'use strict';
  if(document.getElementById('aria-global-nav'))return;
  const items=[
    {label:'Home',href:'./',icon:'⌂',key:'index.html'},
    {label:'Try it',href:'guided-tour.html',icon:'✦',key:'guided-tour.html'},
    {label:'How it works',href:'explore.html',icon:'◎',key:'explore.html'}
  ];
  const path=location.pathname.split('/').pop()||'index.html';
  document.body.classList.add('aria-page-'+path.replace(/[^a-z0-9]+/gi,'-').replace(/-$/,''));
  const nav=document.createElement('header');
  nav.id='aria-global-nav';
  nav.setAttribute('role','banner');
  nav.innerHTML='<div class="aria-hud-shell"><div class="aria-hud-scan" aria-hidden="true"></div><a class="aria-global-brand" href="./" aria-label="ARIA homepage"><span class="aria-global-logo" aria-hidden="true"><span class="aria-hud-core">A</span></span><span class="aria-global-brandcopy">ARIA<small>AI WORKFORCE INTELLIGENCE</small></span></a></div>';
  const links=document.createElement('nav');
  links.setAttribute('aria-label','ARIA site navigation');
  links.className='aria-global-links';
  for(const item of items){
    const a=document.createElement('a');
    a.href=item.href;
    a.className='aria-global-link';
    a.innerHTML='<span aria-hidden="true" class="aria-global-icon"></span><span class="aria-global-label"></span>';
    a.querySelector('.aria-global-icon').textContent=item.icon;
    a.querySelector('.aria-global-label').textContent=item.label;
    if(path===item.key){a.setAttribute('aria-current','page');a.classList.add('aria-global-active')}
    links.appendChild(a);
  }
  const more=document.createElement('details');
  more.className='aria-contact-menu aria-more-menu';
  more.innerHTML='<summary>Explore more</summary><div class="aria-contact-panel"><strong>Explore ARIA</strong><a href="workforce-assessment.html">Workforce assessment</a><a href="workforce-assessment.html#receipt">Check a receipt</a><a href="strategy.html">Enterprise strategy simulator</a><a href="./#film">Watch the film</a><a href="technology-explained.html">Learn AI terms</a><a href="workspace.html">Advanced workspace</a><a href="founder-command-centre.html">AI Org</a><a href="case-study.html">Behind the build</a></div>';
  const contact=document.createElement('details');
  contact.className='aria-contact-menu';
  contact.innerHTML='<summary>Contact us</summary><div class="aria-contact-panel"><strong>Get in touch</strong><p>Have a question or want to collaborate?</p><a href="https://www.linkedin.com/in/anuragsinha1009/" target="_blank" rel="noopener noreferrer">Anurag Sinha · LinkedIn</a><a href="https://hrtechifyed.github.io/HRTECHIFY/" target="_blank" rel="noopener noreferrer">HRTechify · Website</a></div>';
  // Highlight the appropriate parent destination on every page.
  const explorationPages=new Set(['workforce-assessment.html','strategy.html','workspace.html','founder-command-centre.html','case-study.html','technology-explained.html']);
  if(explorationPages.has(path)){
    more.querySelector('summary').setAttribute('aria-current','page');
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
  const signal=document.createElement('span');signal.className='aria-hud-signal';signal.textContent='● EXPLORE MODE';signal.setAttribute('aria-label','ARIA demonstration interface');hud.append(signal);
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
  nav.querySelector('.aria-hud-shell').addEventListener('pointermove',event=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const rect=event.currentTarget.getBoundingClientRect();event.currentTarget.style.setProperty('--hud-x',((event.clientX-rect.left)/rect.width*100).toFixed(1)+'%')});
  const brandFooter=()=>{document.querySelectorAll('footer').forEach(footer=>{if(footer.querySelector('.aria-footer-hrtechify-logo'))return;const a=document.createElement('a');a.className='aria-footer-hrtechify-logo';a.href='https://hrtechifyed.github.io/HRTECHIFY/';a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label','HRTechify website');const img=document.createElement('img');img.src='https://hrtechifyed.github.io/GrowwithHR-Version2/assets/hrtechify-logo.png';img.alt='HRTechify logo';img.loading='lazy';img.width=76;img.height=76;a.append(img);footer.prepend(a)})};
  brandFooter();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',brandFooter,{once:true});
  const updateHeight=()=>{
    document.documentElement.style.setProperty('--aria-fixed-nav-height',Math.ceil(nav.getBoundingClientRect().height)+'px');
  };
  updateHeight();
  if('ResizeObserver' in window)new ResizeObserver(updateHeight).observe(nav);
  window.addEventListener('resize',updateHeight,{passive:true});
})();
