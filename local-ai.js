(function localChat(document,window,records,byId,shortCode){
 const get=id=>document.getElementById(id);
 const choice=get("localAgent"),status=get("localStatus"),transcript=get("localTranscript"),input=get("localMessage"),enable=get("localEnable"),send=get("localSend"),stop=get("localStop"),reset=get("localReset"),form=get("localForm");
 const consent=get("downloadConsent"),approve=get("confirmDownload"),decline=get("cancelDownload");
 let fallback=get("localFallback");
 if(!fallback){fallback=document.createElement("button");fallback.id="localFallback";fallback.type="button";fallback.className="btn secondary";fallback.textContent="Use guided fallback";send.parentElement.insertBefore(fallback,send)}
 let notice=get("localComposerStatus");
 if(!notice){notice=document.createElement("p");notice.id="localComposerStatus";notice.className="chat-status";notice.setAttribute("role","status");form.append(notice)}
 let worker=null,ready=false,busy=false,mode="idle",history=[],queued="",pending="",pendingNode=null,answerNode=null,streamed="",agent=null,timer=null;
 const requirement=get("localActivationHint"),activate=get("localActivateFromChat");
 if(activate)activate.onclick=()=>openConsent(input.value.trim());
 const report=m=>{status.textContent=m;notice.textContent=m};
 const clearTimer=()=>{if(timer!==null){window.clearTimeout(timer);timer=null}};
 const state=()=>{if(requirement)requirement.hidden=ready||mode==="guided";if(activate)activate.disabled=busy||ready;enable.disabled=busy||ready;send.disabled=busy;input.disabled=busy;stop.disabled=!worker;reset.disabled=busy;choice.disabled=busy;fallback.disabled=false;fallback.textContent=busy?"Switch to guided mode":mode==="guided"?"Guided mode active":"Use guided fallback";send.textContent=busy?(ready?"Generating…":"Preparing AI…"):"Send message →"};
 const say=(name,message)=>{const article=document.createElement("article"),head=document.createElement("strong"),p=document.createElement("p");head.textContent=name;if(name==="You")article.classList.add("user-message");p.textContent=message;article.append(head,p);transcript.append(article);transcript.scrollTop=transcript.scrollHeight;return article};
 const choose=()=>{agent=byId.get(choice.value)||records[0];get("chatAgentName").textContent=agent.name;get("chatAgentDept").textContent=agent.department;get("chatIcon").textContent=shortCode(agent);history=[];queued="";pending="";pendingNode=null;answerNode=null;streamed="";transcript.replaceChildren();say(agent.name,"Describe your fictional or anonymised business challenge. I can help with "+agent.mission.charAt(0).toLowerCase()+agent.mission.slice(1)+".")};
 records.forEach(a=>{const o=document.createElement("option");o.value=a.id;o.textContent=a.name+" · "+a.department;choice.append(o)});choice.onchange=choose;choose();
 window.shreedhaChat=id=>{if(busy){if(get("detail").open)get("detail").close();report("Stop the current operation before switching specialists.");window.location.hash="local-chat";return}if(byId.has(id)&&choice.value!==id){choice.value=id;choose()}if(get("detail").open)get("detail").close();window.location.hash="local-chat";choice.focus({preventScroll:true})};
 function halt(message){clearTimer();const oldWorker=worker;worker=null;oldWorker?.terminate();ready=false;busy=false;mode="idle";const draft=pending||queued;if(draft){input.value=draft;pendingNode?.remove();answerNode?.remove();say("System","Your question has been retained. Retry local AI or choose the guided fallback.")}queued="";pending="";pendingNode=null;answerNode=null;streamed="";report(message+" You can use the guided fallback without a download.");state();input.focus()}
 function watchdog(ms){clearTimer();timer=window.setTimeout(()=>halt("Local AI has not made progress in time on this device."),ms)}
 function openConsent(question=""){if(worker||busy||ready)return;if(!consent||!approve||!decline||typeof consent.showModal!=="function"){report("This browser cannot request download permission. Use the guided fallback or a recent desktop browser.");return}if(!consent.open){queued=question;consent.showModal();decline.focus()}}
 function cancelConsent(){queued="";report(mode==="guided"?"Download cancelled. Guided mode remains available.":"Download cancelled. Your question is retained. Send again or use the guided fallback.");state();input.focus()}
 function remember(q,a){history.push({role:"user",content:q},{role:"assistant",content:a});history=history.slice(-6)}
 function generate(question){
  if(!worker||!ready||busy||!question)return;
  pending=question;input.value="";pendingNode=say("You",question);answerNode=say(agent.name,"Preparing a response…");streamed="";busy=true;state();report("Preparing your response on your device. You can switch to guided mode at any time.");
  const prompt="You are Shreedha Consulting’s fictional "+agent.name+". Mission: "+agent.mission+". Ask one focused diagnostic question if context is missing. Otherwise give a brief practical next step, in at most 60 words. Relevant inputs: "+agent.inputs+". Label assumptions. No invented facts, confidential employee data, individual employment decisions or external actions. Recommend human review. English.";
  const messages=[{role:"system",content:prompt},...history.slice(-4).map(m=>({role:m.role,content:m.content.slice(0,600)})),{role:"user",content:question}];
  watchdog(60000);try{worker.postMessage({type:"generate",messages})}catch{halt("Local AI could not start the request.")}
 }
 function startLocalModel(){
  if(worker||busy||ready)return;busy=true;mode="loading";report("Preparing local AI. First use may download approximately 400 MB. Your queued question will be sent on this device when ready.");state();
  try{
   const instance=new window.Worker(new window.URL("local-ai-worker.js?v=20261214-stream",document.baseURI),{type:"module"});worker=instance;state();
   instance.onerror=()=>{if(worker===instance)halt("Local AI failed to initialise.")};
   instance.onmessage=({data:d})=>{
    if(worker!==instance)return;
    if(d.type==="progress"){if(d.status==="progress"&&Number.isFinite(d.percent))report("Downloading "+(d.file||"model file")+" · "+Math.max(0,Math.min(100,d.percent))+"% (current file)");else if(d.status==="initiate")report("Loading "+(d.file||"model resources")+"…");else if(d.status==="done")report("Loaded "+(d.file||"a model resource")+". Preparing remaining resources…")}
    else if(d.type==="ready"){if(ready)return;clearTimer();ready=true;busy=false;mode="ai";const q=queued;queued="";report("Local AI ready. Messages are processed on your device.");state();if(q)generate(q);else input.focus()}
    else if(d.type==="generating"){report("Generating on your device · waiting for first words. Switch to guided mode if needed.");watchdog(60000)}
    else if(d.type==="delta"){if(!pending||!answerNode||typeof d.text!=="string"||!d.text)return;streamed+=d.text;answerNode.querySelector("p").textContent=streamed;transcript.scrollTop=transcript.scrollHeight;report("Writing your response…");watchdog(45000)}
    else if(d.type==="answer"){if(!pending)return;clearTimer();remember(pending,d.answer);pending="";pendingNode=null;if(answerNode)answerNode.querySelector("p").textContent=d.answer;else say(agent.name,d.answer);answerNode=null;streamed="";transcript.scrollTop=transcript.scrollHeight;busy=false;report("AI draft · verify before relying on it.");state();input.focus()}
    else if(d.type==="error")halt("Local AI could not complete the request. ("+String(d.message||"Unknown error")+")");
   };
   watchdog(600000);instance.postMessage({type:"load"});
  }catch{halt("Your browser could not start local AI.")}
 }
 function guidedAnswer(question){
  const prior=history.filter(m=>m.role==="user"),context=[...prior.map(m=>m.content),question].join(" ");
  const org=/restructur|reorgani[sz]|organi[sz]ation(?:al)? (?:design|structure)|reporting lines|span of control/i.test(context);
  if(!prior.length&&org)return "Before recommending a new structure, identify what the business needs to achieve. What is driving the restructuring: growth, cost pressure, slow decisions, unclear ownership, or a change in strategy? Also, roughly how large is the organisation and what is its current structure? Please use anonymised information.";
  if(!prior.length)return "Let's clarify the business problem before choosing a solution. For this specialist, useful inputs are: "+agent.inputs+". What outcome are you aiming for, and what constraints or evidence should we consider? Use anonymised information only.";
  if(prior.length===1&&org)return "Next, examine where work and decisions actually break down. Which functions or workflows are affected, and how would you know the new structure is working? Consider alternatives to restructuring, such as clearer decision rights or process redesign.";
  if(prior.length===1)return "Next, identify which part of the problem is supported by evidence and which is still a hypothesis. What have you already tried, what is blocking progress, and how would you measure success?";
  if(org)return "Use this working checklist to develop options:\n1. Confirm business strategy, customer needs and the operating model.\n2. Map current workflows, accountability and decision bottlenecks.\n3. Compare alternatives (clarify roles, redesign processes, or change structure).\n4. Assess costs, dependencies, transition risks and consultation obligations.\n5. Agree success measures and a review date.\nThis is a rule-based guide, not an analysis of your specific answers. Use local AI or a qualified adviser for a tailored recommendation.";
  return "Build your next-step brief around: "+agent.output+".\n1. State the business outcome and constraints.\n2. Separate evidence from assumptions.\n3. Compare at least two options, including doing nothing.\n4. Identify owners, risks, measures and a review date.\nQuality check: "+agent.check+".\nThis is a rule-based guide, not a tailored AI assessment.";
 }
 function sendGuided(q){input.value="";say("You",q);const answer=guidedAnswer(q);remember(q,answer);say("Guided fallback · not AI-generated",answer);report("Guided mode · no model download or API calls.");state();input.focus()}
 enable.onclick=()=>openConsent();
 if(consent&&approve&&decline){approve.onclick=()=>{if(!consent.open)return;consent.close();startLocalModel()};decline.onclick=()=>{consent.close();cancelConsent()};consent.addEventListener("cancel",cancelConsent)}
 form.onsubmit=e=>{e.preventDefault();if(busy)return;const q=input.value.trim();if(!q)return;if(ready)generate(q);else if(mode==="guided")sendGuided(q);else openConsent(q)};
 fallback.onclick=()=>{if(busy)halt("Local AI stopped. Switching to guided mode.");if(worker){clearTimer();const oldWorker=worker;worker=null;oldWorker.terminate();ready=false}if(mode!=="guided"){history=[];mode="guided";say("System","Guided fallback is a rule-based consultation guide, not a live AI model. No downloads or API charges.")}const q=input.value.trim();if(q)sendGuided(q);else{report("Guided mode ready. Enter your question and click Send message.");state();input.focus()}};
 stop.onclick=()=>halt("Local model stopped.");
 reset.onclick=()=>{if(busy)return;input.value="";choose();report(ready?"Local AI ready. New conversation started.":mode==="guided"?"Guided mode ready. New conversation started.":"To chat with an AI specialist, first enable free local AI and approve the download.");state()};
 report("To chat with an AI specialist, first enable free local AI and approve the download.");state();
})(document,window,records,byId,shortCode);
