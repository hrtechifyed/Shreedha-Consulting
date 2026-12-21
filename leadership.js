(() => {
  const deck = document.querySelector('#leadership');
  const hero = document.querySelector('main .wrap section.hero');
  if (!deck || !hero) return;
  hero.after(deck);
  const slides = [...deck.querySelectorAll('.ld-slide')];
  const toggle = deck.querySelector('.ld-toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches, visible = false, current = 0, timer;
  // Questions describe a decision or reflection, not just a metric.
  const prompts = [
    'Is our AI investment creating enough value?',
    'What could our people do with time freed up by AI?',
    'Where would AI make the biggest difference next?',
    'Are we improving quality—or creating more rework?',
    'Which AI agents should we grow, improve or retire?',
    'Where are we paying for AI we no longer need?'
  ];
  slides.forEach((slide, i) => {
    const heading = slide.querySelector('h2');
    if (heading && prompts[i]) heading.textContent = prompts[i];
  });
  // Dual-currency figures are illustrative, not live FX quotations.
  // Preserve INR as the source figure; USD is an approximate explanation.
  const illustrativeInrPerUsd = 92;
  const dualCurrency = [
    ['₹2.50', '$0.027'],
    ['₹2.16 crore', '~$234,800'],
    ['₹1.44 crore', '~$156,500'],
    ['₹3.60 crore', '~$391,300'],
    ['₹32 lakh', '~$34,800'],
    ['₹12 lakh', '~$13,000'],
    ['₹8 lakh', '~$8,700'],
    ['₹7 lakh', '~$7,600'],
    ['₹5 lakh', '~$5,400'],
    ['₹144 lakh', '~$156,500'],
    ['₹112 lakh', '~$121,700']
  ];
  slides.forEach(slide => {
    const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      let value = node.nodeValue;
      for (const [inr, usd] of dualCurrency) {
        value = value.replaceAll(inr, inr + ' (≈' + usd + ')');
      }
      if (value !== node.nodeValue) node.nodeValue = value;
    });
  });
  const currencyNote = document.createElement('p');
  currencyNote.className = 'ld-note ld-currency-note';
  currencyNote.textContent = 'Illustrative INR and approximate USD equivalents · assumed ₹' + illustrativeInrPerUsd + ' = $1 · not a live exchange rate.';
  deck.querySelector('.ld-footer').after(currencyNote);
  // Visual storytelling uses the existing synthetic slide values, never live telemetry.
  const sceneTypes=['value','time','teams','quality','agents','savings'];
  const sceneLabels=['Investment and value','Time returned to people','Teams to prioritise','Quality checkpoint','AI agent decisions','Cost optimisation'];
  const sceneIcons=['₹','◷','◎','✓','✦','↘'];
  slides.forEach((slide,i)=>{
    const chart=slide.querySelector('.ld-chart');
    if(!chart)return;
    const visual=document.createElement('div');
    visual.className='ld-visual ld-visual-'+sceneTypes[i];
    visual.setAttribute('aria-hidden','true');
    const top=document.createElement('div');
    top.className='ld-visual-top';
    const symbol=document.createElement('span');symbol.className='ld-visual-symbol';symbol.textContent=sceneIcons[i];
    const label=document.createElement('span');label.className='ld-visual-label';label.textContent=sceneLabels[i];
    top.append(symbol,label);visual.append(top);
    if(i===4){
      const field=document.createElement('div');field.className='ld-agent-field';
      const decisions=[['Expand',24,'mint'],['Retain',42,'lilac'],['Develop',20,'gold'],['Redeploy',14,'blue'],['Consolidate',12,'orange'],['Retire',8,'rose']];
      decisions.forEach(([name,count,color])=>{
        const node=document.createElement('div');node.className='ld-agent-node ld-agent-'+color;
        const dot=document.createElement('span');dot.className='ld-agent-avatar';dot.textContent='✦';
        const countEl=document.createElement('strong');countEl.textContent=count;
        const nameEl=document.createElement('small');nameEl.textContent=name;
        node.append(dot,countEl,nameEl);field.append(node);
      });
      visual.append(field);
    }else if(i===3){
      const rings=document.createElement('div');rings.className='ld-quality-rings';
      [['23%','Human review'],['87%','Right first time']].forEach(([value,name],j)=>{
        const ring=document.createElement('div');ring.className='ld-ring';
        ring.style.setProperty('--pct',parseInt(value,10)+'%');
        ring.style.setProperty('--ring-color',j?'var(--mint)':'var(--gold)');
        const center=document.createElement('div');center.className='ld-ring-center';
        const n=document.createElement('strong');n.textContent=value;
        const t=document.createElement('small');t.textContent=name;
        center.append(n,t);ring.append(center);rings.append(ring);
      });visual.append(rings);
    }else if(i===1){
      const bars=document.createElement('div');bars.className='ld-time-bars';
      [44,62,56,73,70,92,80,100].forEach((height,j)=>{const bar=document.createElement('span');bar.style.setProperty('--height',height+'%');bar.style.setProperty('--delay',j*65+'ms');bars.append(bar)});
      visual.append(bars);
      const text=document.createElement('div');text.className='ld-visual-caption';text.textContent='Illustrative trend · capacity released';visual.append(text);
    }else if(i===2){
      const teams=document.createElement('div');teams.className='ld-team-field';
      [['Service',100],['Finance',100],['Technology',75],['HR',64.5],['Sales',33.5],['Admin',0]].forEach(([name,score])=>{
        const item=document.createElement('div');item.className='ld-team-item';
        const dot=document.createElement('span');dot.className='ld-team-dot';dot.style.setProperty('--strength',score+'%');
        const nameEl=document.createElement('small');nameEl.textContent=name;
        item.append(dot,nameEl);teams.append(item);
      });visual.append(teams);
    }else{
      const orbit=document.createElement('div');orbit.className='ld-value-orbit';
      const core=document.createElement('div');core.className='ld-orbit-core';core.textContent=i===0?'2.5×':'₹32L';
      const satellites=i===0?[['COST','₹1.44Cr'],['VALUE','₹3.60Cr']]:[['BEFORE','₹144L'],['AFTER','₹112L']];
      satellites.forEach(([name,value],j)=>{
        const node=document.createElement('div');node.className='ld-orbit-satellite ld-orbit-satellite-'+j;
        const a=document.createElement('small');a.textContent=name;
        const b=document.createElement('strong');b.textContent=value;
        node.append(a,b);orbit.append(node);
      });visual.append(orbit);
    }
    chart.prepend(visual);
  });
  const markers = slides.map((slide, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', slide.querySelector('h2').textContent);
    button.onclick = () => { paused = true; show(i); };
    deck.querySelector('.ld-dots').append(button);
    return button;
  });
  function schedule() {
    clearTimeout(timer);
    toggle.textContent = paused ? '▶ Play' : 'Ⅱ Pause';
    deck.querySelector('.ld-stage').setAttribute('aria-live', paused ? 'polite' : 'off');
    if (!paused && visible && !document.hidden) {
      timer = setTimeout(() => show(current + 1), 4000);
    }
  }
  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.inert = i !== current;
      slide.classList.toggle('ld-current', i === current);
      slide.setAttribute('aria-hidden', String(i !== current));
      markers[i].setAttribute('aria-current', String(i === current));
    });
    schedule();
  }
  toggle.onclick = () => { paused = !paused; schedule(); };
  deck.querySelector('.ld-prev').onclick = () => { paused = true; show(current - 1); };
  deck.querySelector('.ld-next').onclick = () => { paused = true; show(current + 1); };
  deck.addEventListener('keydown', e => {
    if (['ArrowRight','ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      paused = true; show(current + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  deck.addEventListener('focusin', e => {
    if (e.target.matches(':focus-visible')) { paused = true; schedule(); }
  });
  let start;
  deck.addEventListener('touchstart', e => { start = e.touches[0]; }, {passive:true});
  deck.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.5)) { paused = true; show(current + (dx < 0 ? 1 : -1)); }
    start = null;
  });
  motion.addEventListener('change', () => { paused = motion.matches; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  show(0);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.5;
    schedule();
  }, {threshold:0.5}).observe(deck);
})();
