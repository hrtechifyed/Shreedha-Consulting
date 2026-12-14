function routeConsultation(question,history,byId){
 const routes=[
 ["organisation-design-agent",/\brestructur\w*|\breorgani[sz]\w*|organi[sz]ation(?:al)? (?:design|structure)|reporting lines|span of control|operating model/i],
 ["succession-planning-agent",/succession|leadership pipeline|critical roles/i],
 ["attrition-analysis-agent",/attrition|turnover|retention|employees leaving/i],
 ["performance-management-agent",/performance reviews?|performance management|appraisal|accountability|goal setting/i],
 ["leadership-development-agent",/leadership development|leadership programme|leadership program|first.time managers|manager training|develop.*managers/i],
 ["ai-adoption-agent",/\bai\b|automation|digital transformation|hr tech/i],
 ["headcount-planning-agent",/headcount|workforce planning|scale.*workforce|staffing/i],
 ["compensation-agent",/compensation|salary|pay structure|rewards|benefits/i],
 ["hiring-process-agent",/hiring|recruitment|talent acquisition|interview/i],
 ["culture-diagnostic-agent",/culture|engagement|employee experience|morale/i],
 ["change-management-agent",/change management|change adoption|resistance to change/i],
 ["hr-policy-agent",/hr policy|policies|compliance|labour|labor law/i],
 ["people-analytics-agent",/people analytics|hr metrics|workforce data|dashboard/i],
 ["hr-strategy-agent",/hr strategy|people strategy|business strategy/i]
 ];
 if(/^\s*(?:hi|hello|hey|good morning|good evening|thanks|thank you|what can you do|how (?:does|do) (?:this|you) work)[.!? ]*$/i.test(question))return [];
 const prior=history.filter(m=>m.role==="user").slice(-2).map(m=>m.content).join(" ");
 const matches=routes.filter(([,re])=>re.test(question));
 const chosen=matches.length?matches:routes.filter(([,re])=>re.test(prior));
 const max=/\b(?:compare|combine|both|trade.off|cross.functional)\b/i.test(question)?2:1;
 const ids=chosen.length?chosen.slice(0,max).map(([id])=>id):["business-diagnostic-agent"];
 return ids.map(id=>byId.get(id)).filter(Boolean).map(({name,mission,inputs,check})=>({name,mission,inputs,check}));
}
(function localChat(document,window,records,byId){
 const get=id=>document.getElementById(id);
 const status=get("localStatus"),transcript=get("localTranscript"),input=get("localMessage"),enable=get("localEnable"),send=get("localSend"),stop=get("localStop"),reset=get("localReset"),form=get("localForm");
 const consent=get("downloadConsent"),approve=get("confirmDownload"),decline=get("cancelDownload");
 // Guided mode temporarily disabled; keep its implementation for future reactivation.
 const GUIDED_MODE_ENABLED=false;
 const fallback=get("localFallback");
 if(fallback){fallback.hidden=!GUIDED_MODE_ENABLED;fallback.disabled=!GUIDED_MODE_ENABLED}
 let notice=get("localComposerStatus");
 if(!notice){notice=document.createElement("p");notice.id="localComposerStatus";notice.className="chat-status";notice.setAttribute("role","status");form.append(notice)}
 let worker=null,ready=false,busy=false,mode="idle",history=[],queued="",pending="",pendingNode=null,answerNode=null,streamed="",agent=null,timer=null;
 const requirement=get("localActivationHint"),activate=get("localActivateFromChat");
 if(activate)activate.onclick=()=>openConsent(input.value.trim());
 const report=m=>{status.textContent=m;notice.textContent=m};
 const clearTimer=()=>{if(timer!==null){window.clearTimeout(timer);timer=null}};
 const state=()=>{if(requirement)requirement.hidden=ready||mode==="guided";if(activate)activate.disabled=busy||ready;enable.disabled=busy||ready;send.disabled=busy;input.disabled=busy;stop.disabled=!worker;reset.disabled=busy;if(fallback){fallback.disabled=!GUIDED_MODE_ENABLED;fallback.hidden=!GUIDED_MODE_ENABLED;fallback.textContent=busy?"Switch to guided mode":mode==="guided"?"Guided mode active":"Use guided fallback";}send.textContent=busy?(ready?"Generating…":"Preparing AI…"):"Send message →"};
 const say=(name,message)=>{const article=document.createElement("article"),head=document.createElement("strong"),p=document.createElement("p");head.textContent=name;if(name==="You")article.classList.add("user-message");p.textContent=message;article.append(head,p);transcript.append(article);transcript.scrollTop=transcript.scrollHeight;return article};
 const agentName="Shreedha · AI Sales Consultant";
 const choose=()=>{history=[];queued="";pending="";pendingNode=null;answerNode=null;streamed="";transcript.replaceChildren();say(agentName,"Welcome to Shreedha Consulting! Tell me what you would like to achieve or what business challenge you are facing. I will help you clarify the issue and draw on our internal HR expertise where relevant.")};
 choose();
 window.shreedhaChat=()=>{window.location.hash="local-chat";if(!busy)input.focus({preventScroll:true})};
 function halt(message){clearTimer();const oldWorker=worker;worker=null;oldWorker?.terminate();ready=false;busy=false;mode="idle";const draft=pending||queued;if(draft){input.value=draft;pendingNode?.remove();answerNode?.remove();say("System","Your question has been retained. You can enable local AI again and retry.")}queued="";pending="";pendingNode=null;answerNode=null;streamed="";report(message+" Please retry local AI using a recent desktop browser.");state();input.focus()}
 function watchdog(ms){clearTimer();timer=window.setTimeout(()=>halt("Local AI has not made progress in time on this device."),ms)}
 function openConsent(question=""){if(worker||busy||ready)return;if(!consent||!approve||!decline||typeof consent.showModal!=="function"){report("This browser cannot request download permission. Please use a recent desktop browser.");return}if(!consent.open){queued=question;consent.showModal();decline.focus()}}
 function cancelConsent(){queued="";report("Download cancelled. Your question is retained. Enable local AI when you are ready.");state();input.focus()}
 function remember(q,a){history.push({role:"user",content:q},{role:"assistant",content:a});history=history.slice(-6)}
 function generate(question){
  if(!worker||!ready||busy||!question)return;
  pending=question;input.value="";pendingNode=say("You",question);answerNode=say(agentName,"Understanding your challenge…");streamed="";busy=true;state();report("Preparing your response on your device. You can stop AI at any time.");
  const specialists=routeConsultation(question,history,byId);
  const context=history.slice(-4).map(m=>({role:m.role,content:m.content.slice(0,450)}));
  watchdog(60000);try{worker.postMessage({type:"generate",question,history:context,specialists})}catch{halt("Local AI could not start the request.")}
 }
 function startLocalModel(){
  if(worker||busy||ready)return;busy=true;mode="loading";report("Preparing local AI. First use may download approximately 400 MB. Your queued question will be sent on this device when ready.");state();
  try{
   const instance=new window.Worker(new window.URL("local-ai-worker.js?v=20261214-long-input",document.baseURI),{type:"module"});worker=instance;state();
   instance.onerror=()=>{if(worker===instance)halt("Local AI failed to initialise.")};
   instance.onmessage=({data:d})=>{
    if(worker!==instance)return;
    if(d.type==="progress"){if(d.status==="progress"&&Number.isFinite(d.percent))report("Downloading "+(d.file||"model file")+" · "+Math.max(0,Math.min(100,d.percent))+"% (current file)");else if(d.status==="initiate")report("Loading "+(d.file||"model resources")+"…");else if(d.status==="done")report("Loaded "+(d.file||"a model resource")+". Preparing remaining resources…")}
    else if(d.type==="ready"){if(ready)return;clearTimer();ready=true;busy=false;mode="ai";const q=queued;queued="";report("Local AI ready. Messages are processed on your device.");state();if(q)generate(q);else input.focus()}
    else if(d.type==="reading-input"){report("Reading your input · section "+d.current+" of "+d.total+". You can stop AI at any time.");watchdog(60000)}
    else if(d.type==="consolidating-input"){report("Combining findings from your input…");watchdog(60000)}
    else if(d.type==="consulting"){report("Reviewing your challenge with our internal AI expertise…");watchdog(60000)}
    else if(d.type==="internal-progress"){if(pending)watchdog(45000)}
    else if(d.type==="generating"){report("Generating on your device · waiting for first words. You can stop AI if needed.");watchdog(60000)}
    else if(d.type==="delta"){if(!pending||!answerNode||typeof d.text!=="string"||!d.text)return;streamed+=d.text;answerNode.querySelector("p").textContent=streamed;transcript.scrollTop=transcript.scrollHeight;report("Writing your response…");watchdog(45000)}
    else if(d.type==="answer"){if(!pending)return;clearTimer();remember(typeof d.contextQuestion==="string"?d.contextQuestion:pending,d.answer);pending="";pendingNode=null;if(answerNode)answerNode.querySelector("p").textContent=d.answer;else say(agentName,d.answer);answerNode=null;streamed="";transcript.scrollTop=transcript.scrollHeight;busy=false;report(d.summarized?"AI draft based on condensed notes from all input sections · verify against your original document.":"AI draft · verify before relying on it.");state();input.focus()}
    else if(d.type==="error")halt("Local AI could not complete the request. ("+String(d.message||"Unknown error")+")");
   };
   watchdog(600000);instance.postMessage({type:"load"});
  }catch{halt("Your browser could not start local AI.")}
 }
 function guidedAnswer(question){
  const prior=history.filter(m=>m.role==="user"),context=[...prior.map(m=>m.content),question].join(" ");
  const org=/restructur|reorgani[sz]|organi[sz]ation(?:al)? (?:design|structure)|reporting lines|span of control/i.test(context);
  if(!prior.length&&org)return "Before recommending a new structure, identify what the business needs to achieve. What is driving the restructuring: growth, cost pressure, slow decisions, unclear ownership, or a change in strategy? Also, roughly how large is the organisation and what is its current structure? Please use anonymised information.";
  if(!prior.length)return "Let's clarify the business problem before choosing a solution. What outcome are you aiming for, and what constraints or evidence should we consider? Use anonymised information only.";
  if(prior.length===1&&org)return "Next, examine where work and decisions actually break down. Which functions or workflows are affected, and how would you know the new structure is working? Consider alternatives to restructuring, such as clearer decision rights or process redesign.";
  if(prior.length===1)return "Next, identify which part of the problem is supported by evidence and which is still a hypothesis. What have you already tried, what is blocking progress, and how would you measure success?";
  if(org)return "Use this working checklist to develop options:\n1. Confirm business strategy, customer needs and the operating model.\n2. Map current workflows, accountability and decision bottlenecks.\n3. Compare alternatives (clarify roles, redesign processes, or change structure).\n4. Assess costs, dependencies, transition risks and consultation obligations.\n5. Agree success measures and a review date.\nThis is a rule-based guide, not an analysis of your specific answers. Use local AI or a qualified adviser for a tailored recommendation.";
  return "Build your next-step brief:\n1. State the business outcome and constraints.\n2. Separate evidence from assumptions.\n3. Compare at least two options, including doing nothing.\n4. Identify owners, risks, measures and a review date.\nThis is a rule-based guide, not a tailored AI assessment.";
 }
 function sendGuided(q){if(!GUIDED_MODE_ENABLED)return;input.value="";say("You",q);const answer=guidedAnswer(q);remember(q,answer);say("Guided fallback · not AI-generated",answer);report("Guided mode · no model download or API calls.");state();input.focus()}
 enable.onclick=()=>openConsent();
 if(consent&&approve&&decline){approve.onclick=()=>{if(!consent.open)return;consent.close();startLocalModel()};decline.onclick=()=>{consent.close();cancelConsent()};consent.addEventListener("cancel",cancelConsent)}
 form.onsubmit=e=>{e.preventDefault();if(busy)return;const q=input.value.trim();if(!q)return;if(ready)generate(q);else if(GUIDED_MODE_ENABLED&&mode==="guided")sendGuided(q);else openConsent(q)};
 if(fallback)fallback.onclick=()=>{if(!GUIDED_MODE_ENABLED)return;if(busy)halt("Local AI stopped. Switching to guided mode.");if(worker){clearTimer();const oldWorker=worker;worker=null;oldWorker.terminate();ready=false}if(mode!=="guided"){history=[];mode="guided";say("System","Guided fallback is a rule-based consultation guide, not a live AI model. No downloads or API charges.")}const q=input.value.trim();if(q)sendGuided(q);else{report("Guided mode ready. Enter your question and click Send message.");state();input.focus()}};
 stop.onclick=()=>halt("Local model stopped.");
 reset.onclick=()=>{if(busy)return;input.value="";choose();report(ready?"Local AI ready. New conversation started.":mode==="guided"?"Guided mode ready. New conversation started.":"To chat with your AI sales consultant, first enable free local AI and approve the download.");state()};
 report("To chat with your AI sales consultant, first enable free local AI and approve the download.");state();
})(document,window,records,byId);
