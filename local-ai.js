(function localChat(){
 const get=id=>document.getElementById(id);
 const choice=get("localAgent"),status=get("localStatus"),transcript=get("localTranscript"),input=get("localMessage"),enable=get("localEnable"),send=get("localSend"),stop=get("localStop"),reset=get("localReset");
 let worker=null,ready=false,busy=false,history=[],pending="",agent=null,requestTimer=null;
 const clearTimer=()=>{if(requestTimer!==null){clearTimeout(requestTimer);requestTimer=null}};
 const state=()=>{enable.disabled=busy||ready;send.disabled=busy||!ready;input.disabled=busy;stop.disabled=!worker;reset.disabled=busy;choice.disabled=busy;};
 const say=(name,message)=>{const article=document.createElement("article"),head=document.createElement("strong"),p=document.createElement("p");head.textContent=name;if(name==="You")article.classList.add("user-message");p.textContent=message;article.append(head,p);transcript.append(article);transcript.scrollTop=transcript.scrollHeight;};
 const choose=()=>{agent=byId.get(choice.value);get("chatAgentName").textContent=agent.name;get("chatAgentDept").textContent=agent.department;get("chatIcon").textContent=shortCode(agent);history=[];pending="";transcript.replaceChildren();say(agent.name,"I can help with "+agent.mission.charAt(0).toLowerCase()+agent.mission.slice(1)+". Describe your challenge using fictional or anonymised information.");};
 records.forEach(a=>{const option=document.createElement("option");option.value=a.id;option.textContent=a.name+" · "+a.department;choice.append(option)});
 choice.onchange=choose;choose();
 window.shreedhaChat=id=>{if(busy){if(get("detail").open)get("detail").close();status.textContent="Stop the current operation before switching specialists.";location.hash="local-chat";return}if(byId.has(id)&&choice.value!==id){choice.value=id;choose()}if(get("detail").open)get("detail").close();location.hash="local-chat";choice.focus({preventScroll:true})};
 function halt(message){clearTimer();worker?.terminate();worker=null;ready=false;busy=false;if(pending){input.value=pending;pending="";say("System","Previous request was not completed. You can try again.")}status.textContent=message;state()}
 function watchdog(ms){clearTimer();requestTimer=setTimeout(()=>halt("The model took too long on this device. Try a desktop browser or copy a playbook instead."),ms)}
 function startLocalModel(){if(worker||busy||ready)return;busy=true;status.textContent="Preparing local AI. First use requires approximately 400 MB of downloads; Wi-Fi is recommended.";state();
  try{worker=new Worker(new URL("local-ai-worker.js",document.baseURI),{type:"module"});state();worker.onerror=()=>halt("Local AI failed to initialise. Try a recent desktop browser or copy a playbook instead.");
  worker.onmessage=({data:d})=>{
    if(d.type==="progress"){if(d.status==="progress"&&d.percent!==null)status.textContent="Downloading "+(d.file||"model")+" · "+d.percent+"%";else if(d.status==="initiate")status.textContent="Loading "+(d.file||"model resources")+"…";}
    else if(d.type==="ready"){clearTimer();ready=true;busy=false;status.textContent="Local AI ready. Messages are processed on your device.";state();input.focus()}
    else if(d.type==="generating"){status.textContent="Generating on your device…";watchdog(180000)}
    else if(d.type==="answer"){clearTimer();history.push({role:"user",content:pending},{role:"assistant",content:d.answer});history=history.slice(-6);pending="";say(agent.name,d.answer);busy=false;status.textContent="AI draft · verify before relying on it.";state();input.focus()}
    else if(d.type==="error"){halt("Local AI could not complete the request. Try again or use a playbook. ("+d.message+")")}
  };watchdog(600000);worker.postMessage({type:"load"});
  }catch{halt("Your browser could not start local AI. Try a recent desktop browser.")}}
 const consent=get("downloadConsent"), approve=get("confirmDownload"), decline=get("cancelDownload");
 enable.onclick=()=>{
  if(worker||busy||ready)return;
  if(!consent||!approve||!decline||typeof consent.showModal!=="function"){status.textContent="Download permission cannot be requested in this browser. Please use a recent browser or explore the free playbooks.";return}
  if(!consent.open){consent.showModal();decline.focus()}
 };
 if(consent&&approve&&decline){
  approve.onclick=()=>{if(!consent.open)return;consent.close();startLocalModel()};
  decline.onclick=()=>{consent.close();status.textContent="Download cancelled. No AI model was started. You can still use the playbooks.";enable.focus()};
  consent.addEventListener("cancel",()=>{status.textContent="Download cancelled. No AI model was started. You can still use the playbooks."});
 }
 get("localForm").onsubmit=e=>{e.preventDefault();if(!ready||busy)return;const question=input.value.trim();if(!question)return;pending=question;input.value="";say("You",question);busy=true;state();status.textContent="Preparing your response…";const prompt="You are Shreedha Consulting's fictional "+agent.name+". Mission: "+agent.mission+". Ask for missing inputs ("+agent.inputs+"). Output: "+agent.output+". Check: "+agent.check+". Give practical, concise HR guidance. Label assumptions. Never invent data or sources, request private employee data or make individual employment decisions. No external actions or live research. You are a small experimental model; recommend human review. Answer in English.";
  const messages=[{role:"system",content:prompt},...history.map(m=>({role:m.role,content:m.content.slice(0,1600)})),{role:"user",content:question}];watchdog(180000);worker.postMessage({type:"generate",messages})};
 stop.onclick=()=>halt("Local model stopped. Enable it again to continue.");
 reset.onclick=()=>{if(busy)return;input.value="";choose();status.textContent=ready?"Local AI ready. New conversation started.":"Conversation cleared. Enable local AI to chat."};
 state();
})();
