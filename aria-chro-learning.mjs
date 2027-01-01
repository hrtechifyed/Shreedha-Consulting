// Browser-local CHRO education and voluntary design-partner invitation.
export const LEARNING_CASE = Object.freeze({
  title: 'The people team at a turning point',
  situation: 'A fictional HR operations team has agents drafting employee-query replies. Demand rises by 40%. Managers propose letting the agents resolve pay and leave disputes without review. Existing reviewers are already stretched, and employees report confusing answers.',
  question: 'As CHRO, what would you recommend to the founder?',
  choices: Object.freeze([
    Object.freeze({ id:'expand', label:'Expand autonomous resolution', outcome:'Faster apparent throughput, greater exposure', people:'Incorrect or inconsistent decisions could affect employees. Unclear ownership weakens trust.', operations:'Human review work may reappear as disputes and rework.', guidance:'Not recommended. Cost and speed are not substitutes for approval, fairness, and escalation.' }),
    Object.freeze({ id:'bound', label:'Keep sensitive decisions human-led; redesign the workflow', outcome:'A bounded redesign', people:'Employees can request human review. Pay, leave, and other consequential decisions stay with accountable people.', operations:'Agents draft routine replies; named reviewers, escalation paths, capacity and quality checks are planned before scale.', guidance:'Recommended for this fictional case. Measure accepted outcomes, rework, human workload and employee feedback before expanding.' }),
    Object.freeze({ id:'pause', label:'Pause all agent-assisted HR work', outcome:'Risk containment, with trade-offs', people:'Employees retain human access, but slower routine support may add pressure.', operations:'Capacity falls while the team investigates. Keep an explicit restart gate and ownership for remediation.', guidance:'A defensible temporary response if material risk cannot be bounded. Do not assume all routine assistive work is equally risky.' })
  ])
});

export function evaluateLearningChoice(choiceId) {
  return LEARNING_CASE.choices.find(choice => choice.id === choiceId) ?? null;
}

export const PILOT_ISSUE = 'https://github.com/hrtechifyed/Shreedha-Consulting/issues/77';
export const PILOT_WORKSHEET = `ARIA • 30-day CHRO design-partner worksheet (blank; fictional or anonymized role-level data only)
Do not include employer, employee, customer, contact details, credentials, or private records. Keep this file local unless you expressly choose to share a sanitized summary.

Day 0 — 10–15 minutes
Workflow and intended human benefit (generic):
Human owner role:
Sensitive decisions reserved for people:
Employee voice / escalation route:
Current reviewer workload (same period and measure):
Accepted outcomes, rework and cost (if known; otherwise unknown):
Health check finding and proposed safeguard:
Decision to test, named owner role and review date:

Day 30 — approximately 10 minutes
Comparable period and scope:
Reported outcomes, rework, workload and cost:
What changed, including uncertainty or adverse effects:
Was the safeguard adopted? What evidence supports that?
Employee feedback / safety concern (aggregate only, otherwise unknown):
Keep, revise or pause? Accountable role:
Optional improvement to ARIA:

All results self-reported; no automatic monitoring, employment decision, certification, or validated commercial outcome. Participation is voluntary and free. This design-partner exercise is separate from formal workforce pilot protocol P7.
`;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function link(label, href) {
  const node = element('a', label, 'chro-btn chro-secondary');
  node.href = href;
  if (href.startsWith('https://')) {
    node.target = '_blank';
    node.rel = 'noopener noreferrer';
  }
  return node;
}
function para(text, className) { return element('p', text, className); }
function action(label) {
  const node = element('button', label, 'chro-btn chro-secondary');
  node.type = 'button';
  return node;
}

export function mountLearning(container) {
  const card = element('article', '', 'chro-card');
  card.append(element('h3', LEARNING_CASE.title), para(LEARNING_CASE.situation), element('h4', LEARNING_CASE.question));
  const choices = element('div', '', 'chro-actions');
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', 'Choose a fictional CHRO decision');
  const result = element('div', '', 'chro-card');
  result.setAttribute('role', 'status');
  result.setAttribute('aria-live', 'polite');
  result.append(para('Choose a response to see the people and operating consequences.'));
  for (const choice of LEARNING_CASE.choices) {
    const button = action(choice.label);
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      const outcome = evaluateLearningChoice(choice.id);
      for (const sibling of choices.querySelectorAll('button')) sibling.setAttribute('aria-pressed', String(sibling === button));
      result.replaceChildren(element('h4', outcome.outcome), para('People: ' + outcome.people), para('Operations: ' + outcome.operations), para(outcome.guidance, 'chro-note'));
    });
    choices.append(button);
  }
  const routes = element('div', '', 'chro-actions');
  routes.append(link('Experience the company simulation', 'ai-native-company.html#company-dashboard'), link('Explore HR leadership cases', 'hr-leadership-cases.html#library'));
  card.append(choices, result, para('Fictional learning exercise, not a prediction, medical advice, employment determination, or actual execution.', 'chro-note'), routes);
  container.replaceChildren(card);
}

export function mountPilot(container) {
  const card = element('article', '', 'chro-card');
  card.append(element('h3','Free 30-day design-partner programme'), para('Try a people-first assessment using a fictional example or authorized anonymized role-level data. No integration, sign-in to this tool, or payment is required.'));
  const steps = element('div', '', 'chro-grid');
  const first = element('div', '', 'chro-card');
  first.append(element('h4','Day 0 · 10–15 minutes'), para('Run the health check. Record a baseline, one safety gap, accountable role and an improvement you would test.'));
  const follow = element('div', '', 'chro-card');
  follow.append(element('h4','Day 30 · revisit'), para('Repeat with the same scope. Compare accepted outcomes, rework, reviewer workload, cost and employee voice. Record uncertainty, setbacks and the decision to keep, revise or pause.'));
  steps.append(first, follow);
  const optin = element('label', '', 'chro-field');
  const checkbox = element('input');
  checkbox.type = 'checkbox';
  optin.append(checkbox, document.createTextNode(' I want to use the free, voluntary worksheet. I understand that any GitHub reply is public and I should share only a sanitized summary.'));
  const actions = element('div', '', 'chro-actions');
  const download = action('Download blank worksheet');
  download.disabled = true;
  download.addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([PILOT_WORKSHEET], {type:'text/plain;charset=utf-8'}));
    const a = element('a');
    a.href = url; a.download = 'aria-chro-design-partner-worksheet.txt';
    a.hidden = true; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
  checkbox.addEventListener('change', () => { download.disabled = !checkbox.checked; });
  const invitation = link('Open public pilot discussion', PILOT_ISSUE);
  actions.append(download, invitation);
  card.append(steps, para('Keep your worksheet local. Do not include employer, employee, customer, contact information, private records or credentials. This page sends nothing; you choose whether to post a sanitized summary via the public link.', 'chro-note'), optin, actions, para('Participation and follow-up are voluntary and unpaid. No customer, participant or partnership is confirmed here. The 30-day programme is distinct from the formal P7 five-task human pilot and independent HR/OD review; neither is enterprise certification.', 'chro-note'));
  container.replaceChildren(card);
}
