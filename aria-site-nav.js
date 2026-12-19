(() => {
  'use strict';
  if(document.getElementById('aria-global-nav'))return;
  const items=[
    {label:'Home',href:'./',icon:'⌂',key:'index.html'},
    {label:'Try ARIA',href:'guided-tour.html',icon:'✦',key:'guided-tour.html'},
    {label:'Watch video',href:'./#film',icon:'▷',key:'video'},
    {label:'Explore',href:'explore.html',icon:'◎',key:'explore.html'},
    {label:'NoTechie',href:'technology-explained.html',icon:'?',key:'technology-explained.html'},
    {label:'Advanced',href:'workspace.html',icon:'⚙',key:'workspace.html'},
    {label:'Founder Centre',href:'founder-command-centre.html',icon:'◈',key:'founder-command-centre.html'}
  ];
  const path=location.pathname.split('/').pop()||'index.html';
  const nav=document.createElement('header');
  nav.id='aria-global-nav';
  nav.setAttribute('role','banner');
  nav.innerHTML='<a class="aria-global-brand" href="./" aria-label="ARIA homepage"><span class="aria-global-logo" aria-hidden="true">A</span><span class="aria-global-brandcopy">ARIA<small>Shreedha Consulting · HRTechify</small></span></a>';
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
  nav.appendChild(links);
  const skip=document.createElement('a');
  skip.className='aria-global-skip';
  skip.href='#aria-main-content';
  skip.textContent='Skip to content';
  nav.prepend(skip);
  const firstMain=document.querySelector('main');
  if(firstMain&&!firstMain.id)firstMain.id='aria-main-content';
  document.body.classList.add('aria-global-enabled');
  document.body.prepend(nav);
  const updateHeight=()=>{
    document.documentElement.style.setProperty('--aria-fixed-nav-height',Math.ceil(nav.getBoundingClientRect().height)+'px');
  };
  updateHeight();
  if('ResizeObserver' in window)new ResizeObserver(updateHeight).observe(nav);
  window.addEventListener('resize',updateHeight,{passive:true});
})();
