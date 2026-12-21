(() => {
  const deck = document.querySelector('#leadership');
  const hero = document.querySelector('main .wrap section.hero');
  if (!deck || !hero) return;
  hero.after(deck);
  const slides = [...deck.querySelectorAll('.ld-slide')];
  const toggle = deck.querySelector('.ld-toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches, visible = false, current = 0, timer;
  const markers = slides.map((slide, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', slide.querySelector('h2').textContent);
    button.onclick = () => show(i);
    deck.querySelector('.ld-dots').append(button);
    return button;
  });
  function schedule() {
    clearTimeout(timer);
    toggle.textContent = paused ? '▶ Play' : 'Ⅱ Pause';
    deck.querySelector('.ld-stage').setAttribute('aria-live', paused ? 'polite' : 'off');
    if (!paused && visible && !document.hidden) {
      timer = setTimeout(() => show(current + 1), 15000);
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
  deck.querySelector('.ld-prev').onclick = () => show(current - 1);
  deck.querySelector('.ld-next').onclick = () => show(current + 1);
  deck.addEventListener('keydown', e => {
    if (['ArrowRight','ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      show(current + (e.key === 'ArrowRight' ? 1 : -1));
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
    if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.5)) show(current + (dx < 0 ? 1 : -1));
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
