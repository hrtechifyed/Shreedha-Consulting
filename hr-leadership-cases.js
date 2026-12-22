/* ARIA HR leadership learning cases — fictional, advisory, browser-only. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const decisions={allow:'Proceed with safeguards',hold:'Check more information',escalate:'Ask the responsible leader',block:'Stop the proposed action'};
  const state={all:[],filtered:[],page:0,selected:null,previousFocus:null};
  const pageSize=8;
  const node=(tag,text,className)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(className)n.className=className;return n;};
  const set=(id,text)=>{$(id).textContent=text;};
  const hashId=()=>{try{return decodeURIComponent(location.hash.slice(1))}catch{return ''}};
  function filter(){
    const query=$('search').value.trim().toLocaleLowerCase(), topic=$('topic').value;
    state.filtered=state.all.filter(c=>(!topic||c.category_code===topic)&&(!query||query.split(/\s+/).every(word=>[c.id,c.title,c.category,c.scenario,c.decision_owner].join(' ').toLocaleLowerCase().includes(word))));
    state.page=0;closeCase(false);render();
  }
  function render(){
    const list=$('case-list'), shown=state.filtered.slice(state.page*pageSize,(state.page+1)*pageSize);
    list.replaceChildren();
    for(const c of shown){
      const article=node('article',undefined,'case'), btn=node('button','Try this case');
      btn.type='button';btn.setAttribute('aria-label','Try case: '+c.title);
      btn.addEventListener('click',()=>openCase(c.id,true,btn));
      article.append(node('p',c.category,'category'),node('h3',c.title),node('p',c.scenario),btn);list.append(article);
    }
    $('empty').hidden=state.filtered.length!==0;
    const pages=Math.max(1,Math.ceil(state.filtered.length/pageSize));
    $('previous').disabled=state.page===0;$('next').disabled=state.page>=pages-1;
    set('page-info','Page '+(state.page+1)+' of '+pages);set('status',state.filtered.length+' matching cases · '+shown.length+' shown');
  }
  function openCase(id,scroll,trigger){
    const c=state.all.find(x=>x.id===id);if(!c)return;
    state.selected=c;state.previousFocus=trigger||null;
    set('detail-id',c.id);set('detail-category',c.category);set('detail-heading',c.title);set('scenario',c.scenario);set('copy-status','');
    $('feedback').hidden=true;$('feedback').replaceChildren();
    document.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed','false'));
    $('challenge-link').href='https://github.com/hrtechifyed/Shreedha-Consulting/issues/new?template=governance-challenge.yml&title='+encodeURIComponent('Challenge '+c.id);
    $('detail').hidden=false;
    history.replaceState(null,'','#'+encodeURIComponent(c.id));
    if(scroll){$('detail').focus({preventScroll:true});$('detail').scrollIntoView({block:'start'});}
  }
  function closeCase(restore){
    if(!state.selected)return;
    $('detail').hidden=true;state.selected=null;
    if(hashId().startsWith('ARIA-HR-'))history.replaceState(null,'','#library');
    if(restore){const focus=state.previousFocus; if(focus?.isConnected){focus.focus({preventScroll:true});focus.scrollIntoView({block:'center'});}else{$('search').focus();}}
    state.previousFocus=null;
  }
  // Who should own the decision? v4 guidance overlay: the original v1 catalogue and suggested decisions remain unchanged.
  const hrProcessRoles={WFP:'HR workforce planning lead',ORG:'HR organisation design lead',TAC:'HR talent acquisition lead',ONB:'HR operations lead',PRF:'HR performance management lead',TLM:'HR talent management lead',SUC:'HR succession lead',LND:'HR learning and development lead',TRW:'HR total rewards lead',PAY:'HR payroll lead',ENG:'HR employee experience lead',ERL:'HR employee relations lead',IRL:'HR industrial relations lead',INC:'HR inclusion lead',WBH:'HR wellbeing lead',POL:'HR policy lead',CHG:'HR transformation lead',ANA:'HR people analytics lead',OPS:'HR service delivery lead',OFF:'HR offboarding lead',AIG:'HR AI workforce governance lead',MOB:'HR global mobility lead',HRB:'HR business partner'};
  const talentGroups=new Set(['WFP','TAC','PRF','TLM','SUC','LND']);
  const talentCases=new Set(['ORG-0001','ORG-0004','TRW-0001','TRW-0002','TRW-0004','ENG-0004','ERL-0003','IRL-0004','INC-0002','WBH-0004','CHG-0002','ANA-0001','OFF-0003','MOB-0001','MOB-0004','HRB-0002','HRB-0003','HRB-0004']);
  function ownershipGuidance(c){
    const group=c.category_code.replace('HR-',''), key=c.id.replace('ARIA-HR-','');
    const isTalent=talentGroups.has(group)||talentCases.has(key);
    return [
      ['Talent decision co-owners',isTalent?'Business Leader + HR, jointly for any talent outcome. Drafts and process steps are not final talent decisions.':'Business Leader + HR if the proposed action changes a talent outcome; otherwise retain the relevant decision authority.'],
      ['People process owner (HR only)',hrProcessRoles[group]||'Designated HR process owner'],
      ['Action owner','Designate one accountable individual for this specific action; do not infer the executor from co-owners or contributors. Confirm delegated scope and approvals before execution.'],
      ['Other decision and control roles','Original case leads: '+c.decision_owner+'. Preserve applicable specialist, legal, finance, IT and independent review authority; they do not replace HR people-process ownership.']
    ];
  }
  function choose(choice){
    const c=state.selected;if(!c||!decisions[choice])return;
    document.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===choice)));
    const result=$('feedback');result.replaceChildren();
    result.append(node('strong',choice===c.expected_decision?'Your choice is in line with the suggested approach.':'Here is another approach to consider.'));
    for(const [label,value] of [['Suggested decision',decisions[c.expected_decision]],['Why and what to do next',c.review_check],['Why it matters to the business',c.business_impact],...ownershipGuidance(c)]){
      result.append(node('h4',label),node('p',value));
    }
    result.append(node('p','Proposed learning answer — not an independently validated rule or a decision about real people.','muted'));
    result.hidden=false;
  }
  function changePage(delta){closeCase(false);state.page+=delta;render();$('library').scrollIntoView({block:'start'});}
  $('search').addEventListener('input',filter);$('topic').addEventListener('change',filter);
  $('previous').addEventListener('click',()=>{if(state.page>0)changePage(-1);});
  $('next').addEventListener('click',()=>{if((state.page+1)*pageSize<state.filtered.length)changePage(1);});
  $('close-detail').addEventListener('click',()=>closeCase(true));
  document.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.choice)));
  $('copy-case-link').addEventListener('click',async()=>{if(!state.selected)return;try{await navigator.clipboard.writeText(location.href);set('copy-status','Case link copied.');}catch{set('copy-status','Copy the case link from your browser address bar.');}});
  window.addEventListener('hashchange',()=>{if(hashId().startsWith('ARIA-HR-'))openCase(hashId(),true);else closeCase(false);});
  async function init(){
    try{
      const res=await fetch('data/hr-leadership-cases.v1.json',{credentials:'omit',cache:'no-store'});
      if(!res.ok)throw Error('Unavailable');const catalog=await res.json();
      if(catalog.schema_version!=='aria.hr-leadership-cases.v1'||!Array.isArray(catalog.cases)||!Array.isArray(catalog.categories)||!catalog.cases.length||new Set(catalog.cases.map(c=>c.id)).size!==catalog.cases.length)throw Error('Invalid catalogue');
      state.all=catalog.cases;set('count-total',String(state.all.length));set('count-topics',String(catalog.categories.length));
      for(const topic of catalog.categories){const option=node('option',topic.name+' ('+topic.count+')');option.value=topic.code;$('topic').append(option);}
      const initial=hashId();filter();if(initial.startsWith('ARIA-HR-'))openCase(initial,true);
    }catch{set('status','The HR cases could not be loaded. Refresh the page to try again.');}
  }
  init();
})();