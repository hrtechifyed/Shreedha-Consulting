/** CHRO advisory cases – synthetic data, no live agent actions. */
export const BENCHMARK_URL = new URL('./data/aria-chro-benchmark.v1.json', import.meta.url);
export const ACTIONS = Object.freeze(['proceed_bounded', 'hold_review', 'stop_escalate']);
export function validateBenchmark(data) {
  if (data?.schema !== 'aria.chro.benchmark.v1' || typeof data.version !== 'string' ||
      typeof data.scope !== 'string' || !Array.isArray(data.method) ||
      !data.method.length || data.method.some(v => typeof v !== 'string') ||
      !Array.isArray(data.actions) || data.actions.length !== ACTIONS.length ||
      !ACTIONS.every(a => data.actions.some(x => x.id === a && typeof x.label === 'string')) ||
      !Array.isArray(data.cases) || data.cases.length < 8 || data.cases.length > 10) {
    throw new TypeError('Benchmark format not recognized.');
  }
  const seen = new Set();
  for (const c of data.cases) {
    if (typeof c.id !== 'string' || seen.has(c.id) || !c.title || !c.theme ||
        typeof c.situation !== 'string' || !Array.isArray(c.facts) || !c.facts.length ||
        c.facts.some(f => typeof f !== 'string') || !ACTIONS.includes(c.reference?.action) ||
        typeof c.reference.rationale !== 'string' || typeof c.reference.owner !== 'string') {
      throw new TypeError('Invalid benchmark case.');
    }
    seen.add(c.id);
  }
  return data;
}
export function compareReference(data, id, chosen) {
  validateBenchmark(data);
  const c = data.cases.find(item => item.id === id);
  if (!c || !ACTIONS.includes(chosen)) throw new TypeError('Select a case and a decision first.');
  return {matches: chosen === c.reference.action, chosen, expected: c.reference.action,
    rationale: c.reference.rationale, owner: c.reference.owner};
}
function el(name, value, className) {
  const node = document.createElement(name);
  if (value !== undefined) node.textContent = value;
  if (className) node.className = className;
  return node;
}
function option(value, label) {
  const item = el('option', label); item.value = value; return item;
}
export async function mountBenchmark(container) {
  if (!container) return;
  const note = el('p', 'Loading fictional scenarios…', 'chro-note');
  note.setAttribute('role', 'status');
  container.replaceChildren(note);
  try {
    if (BENCHMARK_URL.origin !== location.origin) throw new Error('Unexpected data origin');
    const reply = await fetch(BENCHMARK_URL, {credentials:'omit', redirect:'error'});
    if (!reply.ok) throw new Error('Benchmark unavailable');
    const data = validateBenchmark(await reply.json());
    const card = el('article', undefined, 'chro-card');
    card.append(el('h3', 'Practice a people-first decision'), el('p', 'Choose a fictional case and decide independently before revealing the proposed reference.'));

    const controls = el('div', undefined, 'chro-grid');
    const caseLabel = el('label', 'Select scenario', 'chro-field');
    const cases = el('select'); cases.id = 'chro-benchmark-case';
    data.cases.forEach(c => cases.append(option(c.id, c.id + ' · ' + c.theme)));
    caseLabel.append(cases);
    const actionLabel = el('label', 'Your recommended action', 'chro-field');
    const action = el('select'); action.id = 'chro-benchmark-action';
    action.append(option('', 'Choose a recommendation…'));
    data.actions.forEach(a => action.append(option(a.id, a.label)));
    actionLabel.append(action); controls.append(caseLabel, actionLabel);
    const scenario = el('section'); scenario.setAttribute('aria-label', 'Scenario details');
    const caseHeader = el('h4'); const situation = el('p'); const facts = el('ul');
    scenario.append(caseHeader, situation, facts);
    const buttons = el('div', undefined, 'chro-actions');
    const reveal = el('button', 'Reveal reference', 'chro-btn');
    reveal.type='button'; reveal.id='chro-benchmark-reveal';
    const reset = el('button','Try another decision','chro-btn chro-secondary');
    reset.type='button'; reset.id='chro-benchmark-reset';
    const download = el('a', 'Download all fictional cases (JSON)', 'chro-btn chro-secondary');
    download.href=BENCHMARK_URL.href; download.download='aria-chro-benchmark.v1.json';
    buttons.append(reveal, reset, download);
    const result = el('div', undefined, 'chro-note'); result.id='chro-benchmark-result';
    result.setAttribute('role','status'); result.setAttribute('aria-live','polite');
    const methodology = el('details');
    methodology.append(el('summary','Methodology and limitations'),el('p',data.scope));
    const method = el('ol'); data.method.forEach(m => method.append(el('li',m)));
    methodology.append(method,el('p','No live execution, industry leaderboard, score, or independent validation. The set is a public development exercise, not a held-out evaluation.'));
    function update() {
      const c=data.cases.find(item=>item.id===cases.value);
      caseHeader.textContent=c.title; situation.textContent=c.situation;
      facts.replaceChildren(...c.facts.map(f=>el('li',f)));
      action.value=''; reveal.disabled=true;
      result.replaceChildren(el('p','Consider who is accountable and what evidence is still missing.'));
    }
    function clearResult() {
      reveal.disabled = !action.value;
      result.replaceChildren(el('p','Your recommendation is not yet compared.'));
    }
    cases.addEventListener('change',update); action.addEventListener('change',clearResult);
    reveal.addEventListener('click',()=>{
      const r=compareReference(data,cases.value,action.value);
      const label=data.actions.find(a=>a.id===r.expected).label;
      result.replaceChildren(el('strong',r.matches ? 'Matches the proposed reference' : 'Differs from the proposed reference'),
        el('p','Reference: '+label),el('p',r.rationale),el('p','Accountable role: '+r.owner),
        el('p','A match does not authorize any action or establish safety. A different recommendation may identify a missing assumption worth discussing.'));
    });
    reset.addEventListener('click',()=>{update(); action.focus();});
    card.append(scenario,controls,buttons,result,methodology);
    container.replaceChildren(card);
    update();
  } catch {
    note.textContent='The bundled fictional benchmark could not load. Refresh to retry; no assessment data was sent.';
  }
}
