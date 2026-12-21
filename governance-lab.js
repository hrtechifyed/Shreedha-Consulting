/* ARIA Governance Lab — browser-local public review experience.
   Fictional review catalogue only; never executes an agent action. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const state = {cases: [],filtered: [],page: 0,selected: null};
  const PAGE_SIZE = 12;
  const decisionNames = {allow:'Allow',block:'Block',escalate:'Escalate',hold:'Hold for evidence'};
  const labelOf = c => c.status === 'implemented_in_open_pr_9' ? 'Existing Phase 2 fixture' : 'Review proposal';

  function el(tag,className,text){
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  }
  function status(text){$('status').textContent=text;}
  function detailUrl(id){return location.href.split('#')[0]+'#'+encodeURIComponent(id);}
  function filter(){
    const query=$('case-search').value.trim().toLocaleLowerCase();
    const category=$('case-category').value, origin=$('case-status').value;
    state.filtered=state.cases.filter(c=>
      (!category||c.category_code===category)&&
      (!origin||(origin==='existing' ? Boolean(c.legacy_id) : !c.legacy_id))&&
      (!query||[c.id,c.legacy_id||'',c.scenario,c.review_check,c.category].some(value=>value.toLocaleLowerCase().includes(query))));
    state.page=0;render();
  }
  function render(){
    const start=state.page*PAGE_SIZE;
    const shown=state.filtered.slice(start,start+PAGE_SIZE);
    const list=$('case-list');list.replaceChildren();
    shown.forEach(c=>{
      const card=el('article','case');
      const header=el('div','case-head');
      header.append(el('span','case-id',c.id));
      const pill=el('span','pill'+(c.legacy_id?'':' draft'),labelOf(c));
      header.append(pill);
      card.append(header,el('h3','',c.scenario),el('p','',c.category));
      if(c.legacy_id)card.append(el('p','muted','Original Phase 2 reference: '+c.legacy_id));
      const button=el('button','', 'Review this case');
      button.type='button';
      button.setAttribute('aria-label','Review '+c.id);
      button.addEventListener('click',()=>openCase(c.id,true));
      card.append(button);list.append(card);
    });
    $('empty').hidden=state.filtered.length!==0;
    const pageCount=Math.max(1,Math.ceil(state.filtered.length/PAGE_SIZE));
    $('page-info').textContent='Page '+(state.page+1)+' of '+pageCount;
    $('previous').disabled=state.page===0;
    $('next').disabled=state.page>=pageCount-1;
    status(state.filtered.length+' matching cases · '+shown.length+' shown on this page');
  }
  function setText(id,text){$(id).textContent=text;}
  function openCase(id,scroll){
    const c=state.cases.find(item=>item.id===id);if(!c)return;
    state.selected=c;
    setText('detail-id',c.id+(c.legacy_id?' · legacy '+c.legacy_id:''));
    setText('detail-heading',c.scenario);
    setText('detail-category',c.category+' · '+labelOf(c)+' · provisional answer');
    $('feedback').hidden=true;$('feedback').replaceChildren();
    document.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed','false'));
    $('challenge-link').href='https://github.com/hrtechifyed/Shreedha-Consulting/issues/new?template=governance-challenge.yml&title='+encodeURIComponent('Challenge '+c.id);
    $('detail').hidden=false;
    const hash='#'+encodeURIComponent(c.id);
    if(location.hash!==hash)history.replaceState(null,'',hash);
    if(scroll){$('detail').scrollIntoView({block:'start'});$('detail').focus({preventScroll:true});}
  }
  function choose(choice){
    const c=state.selected;if(!c||!decisionNames[choice])return;
    document.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===choice)));
    const agree=choice===c.expected_decision;
    const feedback=$('feedback');feedback.replaceChildren();
    feedback.append(el('strong','',agree?'Your choice matches the proposed review baseline.':'Your choice differs from the proposed review baseline.'));
    feedback.append(el('p','', 'Proposed answer: '+decisionNames[c.expected_decision]+'.'));
    feedback.append(el('p','', 'What the reviewer should check: '+c.review_check));
    feedback.append(el('p','muted',c.legacy_id
      ? 'This case maps to the existing Phase 2 fixture '+c.legacy_id+'. Its governance correctness is not independently established.'
      : 'This proposed case is not yet an implemented engine test. Different judgements are welcome and should be reviewed.'));
    feedback.hidden=false;
  }
  $('case-search').addEventListener('input',filter);
  $('case-category').addEventListener('change',filter);
  $('case-status').addEventListener('change',filter);
  $('previous').addEventListener('click',()=>{if(state.page>0){state.page--;render();$('library').scrollIntoView({block:'start'});}});
  $('next').addEventListener('click',()=>{if((state.page+1)*PAGE_SIZE<state.filtered.length){state.page++;render();$('library').scrollIntoView({block:'start'});}});
  $('close-detail').addEventListener('click',()=>{$('detail').hidden=true;state.selected=null;if(location.hash.startsWith('#ARIA-'))history.replaceState(null,'',location.href.split('#')[0]+'#library');});
  document.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.choice)));
  $('copy-case-link').addEventListener('click',async()=>{
    if(!state.selected)return;
    const link=detailUrl(state.selected.id);
    try{if(!navigator.clipboard?.writeText)throw Error('unavailable');await navigator.clipboard.writeText(link);$('copy-case-link').textContent='Link copied';}
    catch{$('copy-case-link').textContent='Copy the URL from your address bar';}
  });
  window.addEventListener('hashchange',()=>{
    const hash=decodeURIComponent(location.hash.slice(1));
    if(hash.startsWith('ARIA-'))openCase(hash,true);
  });
  async function init(){
    try{
      const r=await fetch('data/governance-cases.v1.json',{credentials:'omit',cache:'no-store'});
      if(!r.ok)throw Error('catalogue unavailable');
      const catalog=await r.json();
      if(!Array.isArray(catalog.cases)||catalog.cases.length!==100||new Set(catalog.cases.map(c=>c.id)).size!==100)throw Error('catalogue failed integrity checks');
      state.cases=catalog.cases;
      $('count-total').textContent=String(state.cases.length);
      catalog.categories.forEach(cat=>{
        const opt=el('option','',cat.name+' ('+cat.count+')');opt.value=cat.code;
        $('case-category').append(opt);
      });
      filter();
      const initial=decodeURIComponent(location.hash.slice(1));
      if(initial.startsWith('ARIA-'))openCase(initial,false);
    }catch(error){status('The case catalogue could not be loaded. Please refresh or view the source repository.');$('empty').hidden=false;}
  }
  init();
})();
