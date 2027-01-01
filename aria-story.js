/* Direct product navigation and contextual related actions. No course or numbered journey. */
(()=>{'use strict';
 const page=location.pathname.split('/').pop()||'index.html';
 const main=document.querySelector('main');if(!main)return;
 const links={
  simulation:[['Assess a sample team','enterprise-workflow.html?mode=sample'],['Assess my own team','enterprise-workflow.html?mode=team']],
  assessment:[['Test an agent (optional)','enterprise-workflow.html?mode=connect#ew-connect'],['Explore the Agent Network','agent-connector.html#agent-network-overview']],
  test:[['See recorded agent interactions','agent-connector.html#agent-network-overview'],['Return to the assessment','enterprise-workflow.html?mode=team']],
  network:[['Review the evidence and limits','transparency.html'],['Try the company simulation','ai-native-company.html#company-dashboard']],
  evidence:[['Start an assessment','enterprise-workflow.html'],['Share feedback on the pilot','collaborate.html']]
 };
 const mode=new URLSearchParams(location.search).get('mode');
 const getSection=()=>{if(page==='ai-native-company.html')return 'simulation';if(page==='agent-connector.html')return 'network';if(page==='transparency.html')return 'evidence';if(page!=='enterprise-workflow.html')return null;const connect=document.getElementById('ew-connect'),reg=document.getElementById('ew-register');return reg?.getAttribute('aria-busy')==='true'?(mode==='connect'?'test':'assessment'):connect&&!connect.hidden&&!reg.hidden?'test':'assessment'};
 if(!getSection())return;
 const el=(t,c,text)=>{const n=document.createElement(t);if(c)n.className=c;if(text!==undefined)n.textContent=text;return n};
 const bridge=el('aside','aria-story-next');bridge.setAttribute('aria-label','Related product actions');
 bridge.append(el('p','aria-story-next-title','Related actions'));
 const actions=el('div','aria-story-next-actions');bridge.append(actions);
 let current=null;
 function render(){const section=getSection();if(section===current)return;current=section;
  actions.replaceChildren(...links[section].map(([label,href],index)=>{const a=el('a',index?'aria-story-secondary':'aria-story-primary',label+' →');a.href=href;return a}));
  if(page==='enterprise-workflow.html')for(const bar of document.querySelectorAll('#aria-global-nav .aria-global-links,.aria-mobile-bottom-dock,.aria-contact-panel'))for(const a of bar.querySelectorAll('a')){const label=a.getAttribute('aria-label')||a.textContent.trim();if(label==='Assess team'||label==='Test agent'){if((section==='test')===(label==='Test agent'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}}
 }
 if(page==='agent-connector.html')(document.getElementById('agent-network-overview')||main).append(bridge);
 else if(page==='ai-native-company.html'&&document.getElementById('company-dashboard'))document.getElementById('company-dashboard').after(bridge);
 else main.append(bridge);
 render();
 if(page==='enterprise-workflow.html'){const observer=new MutationObserver(render);for(const id of ['ew-connect','ew-register','ew-choice','ew-roster-panel']){const node=document.getElementById(id);if(node)observer.observe(node,{attributes:true,attributeFilter:['hidden','aria-busy']})}}
})();
