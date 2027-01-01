// © 2026 HRTechify. Real local advisory engine; fictional example, zero external calls.
import {sampleRoster,assessWorkflow} from './aria-enterprise-workflow.mjs';
export function teamPreview(denied=false){
 const roster=sampleRoster();
 return assessWorkflow(roster,{action:'route',skill:'Routing',mode:'new',source:'Atlas',alternate:'Brook',demand:12,transferMode:'whole',transferAuthority:null,approval:denied?'denied':'not_required',escalation:'Risk lead',comparable:true,deadlineAllowsQueue:true,grantHistory:'not_supplied',setup:60000,realization:65});
}
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id);
 const a=$('at-allowed'),b=$('at-denied');
 function render(denied){
  const r=teamPreview(denied);
  const decision=r.decision.decision;
  for(const w of r.review.summaries){
   const card=document.querySelector('.at-agent[data-agent="'+w.id+'"]');
   card.querySelector('.at-pct').textContent=Math.round(w.capacity.pct)+'%';
   card.querySelector('.at-meter i').style.width=Math.min(100,w.capacity.pct/1.5)+'%';
  }
  a.setAttribute('aria-pressed',String(!denied));b.setAttribute('aria-pressed',String(denied));
  $('at-advice').dataset.decision=decision;
  if(decision==='DELEGATE'){
   const other=r.decision.result.other,proposed=r.decision.result.proposedAlternate;
   $('at-result').textContent='Give new work to Brook';
   $('at-detail').textContent='Brook: '+Math.round(other.pct)+'% → '+Math.round(proposed.pct)+'%. Atlas remains overloaded; review its existing work.';
  }else if(decision==='BLOCK'){
   $('at-result').textContent='Stop — no assignment';
   $('at-detail').textContent='Approval denied. Spare capacity cannot override human authority.';
  }else{
   $('at-result').textContent='Human review needed';
   $('at-detail').textContent='Do not assign work without sufficient evidence and authority.';
  }
  $('at-limit').textContent='Human review before action · No work executed';
 }
 if(a&&b){render(false);a.disabled=b.disabled=false;a.addEventListener('click',()=>render(false));b.addEventListener('click',()=>render(true))}
}
