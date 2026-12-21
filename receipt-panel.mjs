import { sample } from './receipt-sample.mjs';
import { checkReceipt } from './receipt-check.mjs';

const byId = id => document.getElementById(id);
const receipt = byId('receiptText'), expected = byId('expected');
const verdict = byId('verdict'), report = byId('report');
let revision = 0;
function revealReceipt() {
  if (location.hash !== '#receipt') return;
  const panel = byId('receipt');
  panel.querySelector('details').open = true;
  panel.scrollIntoView({block:'start'});
}
window.addEventListener('hashchange', revealReceipt);
revealReceipt();

function reset() {
  revision++;
  byId("online").replaceChildren();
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

import {exampleId,resolvePublic} from './receipt-public.mjs';
async function lookup() {
  reset();
  const current=revision, panel=byId('online');
  panel.textContent='Checking public record…';
  const r=await resolvePublic(expected.value.trim(),receipt.value);
  if (current!==revision) return;
  panel.replaceChildren();
  function append(tag,text) {
    const el=document.createElement(tag);
    el.textContent=text;
    panel.append(el);
    return el;
  }
  append('p','ID — '+r.id_verdict+' · '+r.resolution);
  append('p','Signature — '+r.signature);
  append('p','Execution — '+r.execution);
  if (r.observed) {
    append('p',r.observed.scenario);
    append('pre',r.observed.output);
  }
  if (r.run) append('a','View witness run on GitHub').href=r.run;
  const details=append('details','');
  const title=document.createElement('summary');
  title.textContent='View public check details';
  const json=document.createElement('pre');
  json.textContent=JSON.stringify(r,null,2);
  details.append(title,json);
}
byId('resolve').onclick=lookup;
byId('witness').onclick=()=>{
  receipt.value='';
  expected.value=exampleId;
  lookup();
};
