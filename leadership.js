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
      timer = setTimeout(() => show(current + 1), 8000);
    }
  }
  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.inert = i !== current;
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
