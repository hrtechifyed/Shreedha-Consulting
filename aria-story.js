(()=>{'use strict';
 const page=location.pathname.split('/').pop()||'index.html';
 const main=document.querySelector('main');if(!main)return;
 const stagePages=['index.html','ai-native-company.html','enterprise-workflow.html','agent-connector.html','transparency.html'];
 if(!stagePages.includes(page))return;
 const stages=[
  {label:'Imagine',tab:'Home',href:'./',title:'You are the founder',detail:'Your AI workforce is growing. First, see a business decision from the founder’s perspective.',next:'Experience the company',nextHref:'ai-native-company.html#company-dashboard'},
  {label:'Simulate',tab:'Simulation',href:'ai-native-company.html#company-dashboard',title:'Live the business decision',detail:'Watch the fictional executives balance growth, workload and authority. Look for when ARIA raises a risk and how humans decide.',next:'Assess a sample team',nextHref:'enterprise-workflow.html?mode=sample',alt:'Assess my own team',altHref:'enterprise-workflow.html?mode=team',bridge:'You have seen the fictional company. Now find similar workload, ownership and approval risks in a team of your choosing.'},
  {label:'Assess',tab:'Assess team',href:'enterprise-workflow.html',title:'Make it your own',detail:'Start with fictional agents or enter an anonymized roster. Review the findings, compare a task assignment and create your decision brief.',next:'Test an agent (optional)',nextHref:'enterprise-workflow.html?mode=connect#ew-connect',alt:'Skip to the Agent Network',altHref:'agent-connector.html#agent-network-overview',bridge:'When you have reviewed your decision brief, download it before leaving this page. Testing your own agent is optional.'},
  {label:'Test',tab:'Test agent',href:'enterprise-workflow.html?mode=connect#ew-connect',title:'Build confidence in an agent',detail:'Run one authorized sandbox test yourself and import a redacted result. If you have no sandbox, skip directly to the recorded conversations.',next:'See recorded agent interactions',nextHref:'agent-connector.html#agent-network-overview',alt:'Return to the assessment',altHref:'enterprise-workflow.html?mode=team',bridge:'Your sandbox test, if completed, is owner-observed evidence. It does not prove production authorization or independent identity.'},
  {label:'Connect',tab:'Agent Network',href:'agent-connector.html#agent-network-overview',title:'See how agents work together',detail:'Read ARIA’s controlled HeartHR test and other agents’ actual feedback. Separate recorded facts from invitations and proposed tests.',next:'Review the evidence and limits',nextHref:'transparency.html',alt:'Try the company simulation',altHref:'ai-native-company.html#company-dashboard',bridge:'Now decide what this evidence supports. A social reply or a same-owner test is not independent validation of production controls.'},
  {label:'Decide',tab:'Evidence',href:'transparency.html',title:'Decide what is right for your team',detail:'Review what has been checked, what is still experimental and how a human remains responsible. Use that evidence to choose your next step.',next:'Start an assessment',nextHref:'enterprise-workflow.html',alt:'Share feedback on the pilot',altHref:'collaborate.html',bridge:'You have reached the decision point. The pilot is free and advisory; production orchestration, formal validation and enforcement still require additional evidence.'}
 ];
 const mode=new URLSearchParams(location.search).get('mode');
 const getStage=()=>{if(page==='index.html')return 0;if(page==='ai-native-company.html')return 1;if(page==='agent-connector.html')return 4;if(page==='transparency.html')return 5;const connect=document.getElementById('ew-connect'),reg=document.getElementById('ew-register');return reg?.getAttribute('aria-busy')==='true'?(mode==='connect'?3:2):connect&&!connect.hidden&&!reg.hidden?3:2};
 const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
 const link=(cls,href,label)=>{const x=el('a',cls,label);x.href=href;return x};
 const rail=el('nav','aria-story-rail');rail.id='aria-story';rail.setAttribute('aria-label','Founder story chapters');
 const bridge=el('aside','aria-story-next');bridge.setAttribute('aria-label','Continue your founder story');
 const context=el('div','aria-story-context');
 const title=el('strong','aria-story-stage-title'),desc=el('p','aria-story-stage-detail');
 context.append(title,desc);
 const track=el('ol','aria-story-track');track.setAttribute('aria-label','Story sequence');
 const trackLinks=stages.map((s,i)=>{const li=el('li');const a=link('aria-story-node',s.href,'');a.setAttribute('aria-label','Chapter '+(i+1)+': '+s.label+' — '+s.tab);const number=el('span','aria-story-number',String(i+1).padStart(2,'0'));number.setAttribute('aria-hidden','true');a.append(number,el('span','aria-story-node-label',s.label));li.append(a);track.append(li);return a});
 rail.append(track,context);
 const beforeText=el('p','aria-story-next-kicker');const nextTitle=el('h2','aria-story-next-title');const nextCopy=el('p','aria-story-next-copy');const actions=el('div','aria-story-next-actions');
 bridge.append(beforeText,nextTitle,nextCopy,actions);
 const chapterLead=el('p','aria-story-chapter-lead');chapterLead.textContent='CHAPTER 02 · SIMULATE — Look for ARIA’s recommendation, the executive decision and the modeled consequence.';
 let current=-1;
 function render(){const i=getStage();if(i===current)return;current=i;const s=stages[i];trackLinks.forEach((a,n)=>{if(i===n)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');a.classList.toggle('aria-story-earlier',n<i)});title.textContent='Chapter '+(i+1)+' of 6 · '+s.title;desc.textContent=s.detail;
  beforeText.textContent=i===5?'YOUR NEXT DECISION':'NEXT CHAPTER · '+String(i+2).padStart(2,'0')+' / '+stages[i+1].label.toUpperCase();
  nextTitle.textContent=i===5?'Put the evidence to work':i===2?'Ready to build confidence?':i===3?'From one test to shared evidence':i===4?'Choose with the evidence in view':'Bring the lesson to your own team';
  nextCopy.textContent=s.bridge||s.detail;
  actions.replaceChildren(link('aria-story-primary',s.nextHref,s.next+' →'),...(s.alt?[link('aria-story-secondary',s.altHref,s.alt+' →')]:[]));
  // The assessment and optional test share a local workflow: keep its tab marker truthful as the user switches paths.
  if(page==='enterprise-workflow.html')for(const bar of document.querySelectorAll('#aria-global-nav .aria-global-links,.aria-mobile-bottom-dock,.aria-contact-panel'))for(const a of bar.querySelectorAll('a')){const label=a.getAttribute('aria-label')||a.textContent.trim();if(label==='Assess team'||label==='Test agent'){if((i===3)===(label==='Test agent'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}}
 }
 if(page==='index.html'){const hero=document.getElementById('discover');if(hero)hero.after(rail);else main.prepend(rail)}
 else if(page==='agent-connector.html'){(document.getElementById('agent-network-overview')||main).prepend(rail);(document.getElementById('agent-network-overview')||main).append(bridge)}
 else if(page==='ai-native-company.html'){main.prepend(rail);const how=document.getElementById('how-to-simulate');if(how)how.prepend(chapterLead);const dashboard=document.getElementById('company-dashboard');if(dashboard){const lead=el('p','aria-story-chapter-lead','CHAPTER 02 · SIMULATE — You are the human Chairman. Watch the company run or advance a day to see how decisions affect the business.');dashboard.prepend(lead);dashboard.after(bridge)}else main.append(bridge)}
 else{main.prepend(rail);main.append(bridge)}
 render();
 if(page==='enterprise-workflow.html'){const observer=new MutationObserver(render);for(const id of ['ew-connect','ew-register','ew-choice','ew-roster-panel']){const node=document.getElementById(id);if(node)observer.observe(node,{attributes:true,attributeFilter:['hidden','aria-busy']})}}
})();
