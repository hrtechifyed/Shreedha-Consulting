(() => {
  'use strict';
  const choices = document.querySelector('#anc-choices');
  const status = document.querySelector('#anc-decision-status');
  const reset = document.querySelector('#anc-reset');
  if (!choices || !status || !reset) return;
  const buttons = [...choices.querySelectorAll('button[data-decision]')];
  const results = [...document.querySelectorAll('#anc-results [data-result]')];
  function choose(id) {
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.decision === id)));
    results.forEach(panel => { panel.hidden = panel.dataset.result !== id; });
    const selected = results.find(panel => panel.dataset.result === id);
    status.textContent = selected ? selected.querySelector('h3').textContent + '. Read the simulated consequences below.' : 'Choose a decision to explore its implications.';
    reset.hidden = !selected;
  }
  buttons.forEach(button => button.addEventListener('click', () => choose(button.dataset.decision)));
  reset.addEventListener('click', () => { choose(null); buttons[0].focus(); });
  choices.hidden = false;
  status.hidden = false;
  choose(null);
})();
