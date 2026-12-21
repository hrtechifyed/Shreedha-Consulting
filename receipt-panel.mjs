import { sample } from './receipt-sample.mjs';
import { checkReceipt } from './receipt-check.mjs';

const byId = id => document.getElementById(id);
const receipt = byId('receiptText'), expected = byId('expected');
const verdict = byId('verdict'), report = byId('report');
let revision = 0;

function reset() {
  revision++;
  verdict.replaceChildren();
  report.hidden = true;
  report.open = false;
  byId('reportText').textContent = '';
}
receipt.oninput = expected.oninput = reset;
function load(value) {
  reset();
  receipt.value = value;
  expected.value = '';
  receipt.focus();
}
byId('loadReceipt').onclick = () => load(sample);
byId('clearReceipt').onclick = () => load('');
byId('check').onclick = async () => {
  reset();
  const current = revision;
  const r = await checkReceipt(receipt.value, expected.value.trim());
  if (current !== revision) return;
  const line = (msg, warn=false) => {
    const p = document.createElement('p');
    p.className = warn ? 'card warn' : 'card';
    p.textContent = msg;
    verdict.append(p);
  };
  line('Local structure and hashes — '+r.structural_verdict, r.structural_verdict !== 'pass');
  line('Output — '+r.output_hash+' · Metadata — '+r.metadata_hash+' · Anchors — '+r.anchor_review);
  line('Receipt ID — '+r.id_verdict+'. '+r.id_reason, r.id_verdict==='mismatched');
  if (r.observation) line('Reported source — '+r.observation.provenance_class+' · '+r.observation.tool.name+' · '+r.observation.tool.scope+' · '+r.observation.created_at);
  byId('reportText').textContent = JSON.stringify(r,null,2);
  report.hidden = false;
};
