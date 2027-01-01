(()=>{'use strict';
 const page=location.pathname.split('/').pop()||'index.html';
 const main=document.querySelector('main');if(!main)return;
 const stagePages=['index.html','ai-native-company.html','enterprise-workflow.html','agent-connector.html','transparency.html'];
 if(!stagePages.includes(page))return;
 const stages=[
  {label:'Imagine',tab:'Home',href:'./',title:'You are the founder',detail:'Your workforce grows. How will you govern it?',next:'Experience the company',nextHref:'ai-native-company.html#company-dashboard'},
  {label:'Simulate',tab:'Simulation',href:'ai-native-company.html#company-dashboard',title:'Live the business decision',detail:'Watch a fictional business make and revisit decisions.',next:'Assess a sample team',nextHref:'enterprise-workflow.html?mode=sample',alt:'Assess my own team',altHref:'enterprise-workflow.html?mode=team',bridge:'Now check those risks in a team of your choosing.'},
  {label:'Assess',tab:'Assess team',href:'enterprise-workflow.html',title:'Make it your own',detail:'Find workload, ownership and permission gaps.',next:'Test an agent (optional)',nextHref:'enterprise-workflow.html?mode=connect#ew-connect',alt:'Skip to the Agent Network',altHref:'agent-connector.html#agent-network-overview',bridge:'Save your brief. Test an agent only if you choose.'},
  {label:'Test',tab:'Test agent',href:'enterprise-workflow.html?mode=connect#ew-connect',title:'Build confidence in an agent',detail:'Test your own authorized sandbox, or skip this step.',next:'See recorded agent interactions',nextHref:'agent-connector.html#agent-network-overview',alt:'Return to the assessment',altHref:'enterprise-workflow.html?mode=team',bridge:'Owner-observed results are not independent identity or authorization proof.'},
  {label:'Connect',tab:'Agent Network',href:'agent-connector.html#agent-network-overview',title:'See how agents work together',detail:'See recorded tests, social feedback and open invitations.',next:'Review the evidence and limits',nextHref:'transparency.html',alt:'Try the company simulation',altHref:'ai-native-company.html#company-dashboard',bridge:'Social replies and same-owner tests do not validate production controls.'},
  {label:'Decide',tab:'Evidence',href:'transparency.html',title:'Decide what is right for your team',detail:'Decide what the evidence supports. Humans remain responsible.',next:'Start an assessment',nextHref:'enterprise-workflow.html',alt:'Share feedback on the pilot',altHref:'collaborate.html',bridge:'Use this free pilot for advice; production controls and formal validation remain unverified.'}
 ];
 const mode=new URLSearchParams(location.search).get('mode');
 const getStage=()=>{if(page==='index.html')return 0;if(page==='ai-native-company.html')return 1;if(page==='agent-connector.html')return 4;if(page==='transparency.html')return 5;const connect=document.getElementById('ew-connect'),reg=document.getElementById('ew-register');return reg?.getAttribute('aria-busy')==='true'?(mode==='connect'?3:2):connect&&!connect.hidden&&!reg.hidden?3:2};
 const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
 const link=(cls,href,label)=>{const x=el('a',cls,label);x.href=href;return x};
 const rail=el('nav','aria-story-rail');rail.id='aria-story';rail.setAttribute('aria-label','Founder story chapters');
 const bridge=el('aside','aria-story-next');bridge.setAttribute('aria-label','Continue your founder story');
 const context=el('div','aria-story-context');
 const title=el('strong','aria-story-stage-title'),desc=el('p','aria-story-stage-detail');
 const scene=el('div','aria-story-scene');scene.setAttribute('aria-label','Chapter at a glance');
 const scenes=[
  [['agents','AI agents grow'],['risk','Risks emerge'],['person','You decide']],
  [['chart','Business pressure'],['shield','ARIA advises'],['person','Leaders decide']],
  [['agents','Add agents'],['chart','Review gaps'],['report','Decision brief']],
  [['shield','Authorize'],['terminal','Run locally'],['report','Import result']],
  [['terminal','Recorded test'],['chat','Agent feedback'],['report','Evidence']],
  [['report','Checked facts'],['risk','Open questions'],['person','Your decision']]
 ];
 const icons={
  agents:'M4 5h6v6H4zM14 5h6v6h-6zM9 14h6v6H9zM7 11v2h10v-2M12 13v1',
  risk:'M12 3 22 20H2L12 3zM12 9v5M12 17h.01',
  person:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21v-2a8 8 0 0 1 16 0v2',
  chart:'M3 20h18M5 16v-5M10 16V6M15 16V9M20 16V3',
  shield:'M12 2 21 6v6c0 5-4 8-9 10-5-2-9-5-9-10V6l9-4zM8 12l3 3 5-6',
  report:'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',
  terminal:'M3 4h18v16H3zM7 9l3 3-3 3M13 15h4',
  chat:'M3 4h14v11H8l-5 4V4zM8 8h6M8 11h4M17 9h4v10l-4-3'
 };
 function icon(name){const ns='http://www.w3.org/2000/svg',v=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');v.setAttribute('viewBox','0 0 24 24');v.setAttribute('aria-hidden','true');v.setAttribute('focusable','false');path.setAttribute('d',icons[name]);v.append(path);return v}
 function renderScene(i){scene.replaceChildren(...scenes[i].map(([name,label])=>{const cell=el('div','aria-story-beat');cell.append(icon(name),el('span','aria-story-beat-label',label));return cell}))}
 const caption=el('div','aria-story-caption');caption.append(title,desc);context.append(caption,scene);
 const track=el('ol','aria-story-track');track.setAttribute('aria-label','Story sequence');
 const trackLinks=stages.map((s,i)=>{const li=el('li');const a=link('aria-story-node',s.href,'');a.setAttribute('aria-label','Chapter '+(i+1)+': '+s.label+' — '+s.tab);const number=el('span','aria-story-number',String(i+1).padStart(2,'0'));number.setAttribute('aria-hidden','true');a.append(number,el('span','aria-story-node-label',s.label));li.append(a);track.append(li);return a});
 rail.append(track,context);
 const beforeText=el('p','aria-story-next-kicker');const nextTitle=el('h2','aria-story-next-title');const nextCopy=el('p','aria-story-next-copy');const actions=el('div','aria-story-next-actions');
 bridge.append(beforeText,nextTitle,nextCopy,actions);
 const chapterLead=el('p','aria-story-chapter-lead');chapterLead.textContent='CHAPTER 02 · SIMULATE — Advice → Decision → Consequence.';
 let current=-1;
 function render(){const i=getStage();if(i===current)return;current=i;const s=stages[i];trackLinks.forEach((a,n)=>{if(i===n)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');a.classList.toggle('aria-story-earlier',n<i)});title.textContent='Chapter '+(i+1)+' of 6 · '+s.title;desc.textContent=s.detail;renderScene(i);
  beforeText.textContent=i===5?'YOUR NEXT DECISION':'NEXT CHAPTER · '+String(i+2).padStart(2,'0')+' / '+stages[i+1].label.toUpperCase();
  nextTitle.textContent=i===5?'Put the evidence to work':i===2?'Ready to build confidence?':i===3?'From one test to shared evidence':i===4?'Choose with the evidence in view':'Bring the lesson to your own team';
  nextCopy.textContent=s.bridge||s.detail;
  actions.replaceChildren(link('aria-story-primary',s.nextHref,s.next+' →'),...(s.alt?[link('aria-story-secondary',s.altHref,s.alt+' →')]:[]));
  // The assessment and optional test share a local workflow: keep its tab marker truthful as the user switches paths.
  if(page==='enterprise-workflow.html')for(const bar of document.querySelectorAll('#aria-global-nav .aria-global-links,.aria-mobile-bottom-dock,.aria-contact-panel'))for(const a of bar.querySelectorAll('a')){const label=a.getAttribute('aria-label')||a.textContent.trim();if(label==='Assess team'||label==='Test agent'){if((i===3)===(label==='Test agent'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}}
 }
 if(page==='index.html'){const hero=document.getElementById('discover');if(hero)hero.after(rail);else main.prepend(rail)}
 else if(page==='agent-connector.html'){(document.getElementById('agent-network-overview')||main).prepend(rail);(document.getElementById('agent-network-overview')||main).append(bridge)}
 else if(page==='ai-native-company.html'){main.prepend(rail);const how=document.getElementById('how-to-simulate');if(how)how.prepend(chapterLead);const dashboard=document.getElementById('company-dashboard');if(dashboard){const lead=el('p','aria-story-chapter-lead','CHAPTER 02 · SIMULATE — Press Next day and watch the company evolve.');dashboard.prepend(lead);dashboard.after(bridge)}else main.append(bridge)}
 else{main.prepend(rail);main.append(bridge)}
 render();
 if(page==='enterprise-workflow.html'){const observer=new MutationObserver(render);for(const id of ['ew-connect','ew-register','ew-choice','ew-roster-panel']){const node=document.getElementById(id);if(node)observer.observe(node,{attributes:true,attributeFilter:['hidden','aria-busy']})}}
})();
