function intakePlan(draft,excerpt,max=1200){
 const a=String(draft||"").trim(),b=String(excerpt||"").trim();
 if(!b)return {error:"Select or enter some document text first."};
 const value=[a,b].filter(Boolean).join("\n\n");
 if(value.length>max)return {error:"Your message and selected document text exceed "+max+" characters. Select a shorter excerpt or edit your existing message."};
 return {value};
}
(function documentIntake(){
 const byId=id=>document.getElementById(id), dialog=byId("documentIntake"),open=byId("attachDocument"),file=byId("documentFile"),preview=byId("documentPreview"),status=byId("documentStatus"),apply=byId("useDocumentText"),cancel=byId("cancelDocument"),input=byId("localMessage");
 if(!dialog||!open||!file||!preview||!status||!apply||!cancel||!input)return;
 let run=0,libPromise=null;
 const MAX_BYTES=10*1024*1024,MAX_PAGES=25,MAX_PREVIEW=40000;
 const say=m=>status.textContent=m;
 function reset(){run++;file.value="";preview.value="";apply.disabled=true;say("Choose a document containing text. No file is sent to a server.")}
 function loadWord(){
  if(window.mammoth)return Promise.resolve(window.mammoth);
  if(!libPromise)libPromise=new Promise((resolve,reject)=>{
   const script=document.createElement("script");
   script.src="https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.10.0/mammoth.browser.min.js";
   script.crossOrigin="anonymous";
   script.onload=()=>window.mammoth?resolve(window.mammoth):reject(Error("Word reader unavailable."));
   script.onerror=()=>reject(Error("Word reader could not load. Check your connection."));
   document.head.append(script);
  }).catch(err=>{libPromise=null;throw err});
  return libPromise;
 }
 async function readPdf(bytes,ticket){
  const base="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/";
  const pdf=await import(base+"pdf.min.mjs");
  pdf.GlobalWorkerOptions.workerSrc=base+"pdf.worker.min.mjs";
  const task=pdf.getDocument({data:new Uint8Array(bytes),isEvalSupported:false,enableXfa:false,disableFontFace:true});
  let doc;
  try{
   doc=await task.promise;
   const total=doc.numPages,parts=[];
   let length=0,read=0;
   for(let i=1;i<=Math.min(total,MAX_PAGES);i++){
    if(ticket!==run)throw Error("Cancelled");
    say("Reading PDF page "+i+" of "+Math.min(total,MAX_PAGES)+"…");
    const page=await doc.getPage(i),text=await page.getTextContent();
    const str=text.items.map(item=>typeof item.str==="string"?item.str+(item.hasEOL?"\n":" "):"").join("").trim();
    if(str)parts.push(str);
    length+=str.length;read=i;page.cleanup();
    if(length>=MAX_PREVIEW)break;
   }
   return {text:parts.join("\n\n"),note:read<total?"Preview covers the first "+read+" of "+total+" pages. ": ""};
  }finally{await task.destroy().catch(()=>{})}
 }
 function selection(){return preview.selectionStart!==preview.selectionEnd?preview.value.slice(preview.selectionStart,preview.selectionEnd):preview.value}
 open.onclick=()=>{
  if(input.disabled||!dialog.showModal)return;
  reset();dialog.showModal();file.focus();
 };
 cancel.onclick=()=>dialog.close();
 dialog.addEventListener("close",reset);
 file.onchange=async()=>{
  const chosen=file.files?.[0],ticket=++run;preview.value="";apply.disabled=true;
  if(!chosen)return;
  const ext=chosen.name.toLowerCase().split(".").pop();
  if(!["pdf","docx"].includes(ext)){say("Choose a PDF or a Word .docx document. Older .doc files must be saved as .docx first.");return}
  if(!chosen.size||chosen.size>MAX_BYTES){say("Choose a non-empty file no larger than 10 MB.");return}
  say("Loading the document reader and extracting text on your device…");
  try{
   const bytes=await chosen.arrayBuffer();let result;
   if(ext==="pdf")result=await readPdf(bytes,ticket);
   else {const word=await loadWord();if(ticket!==run)return;const raw=await word.extractRawText({arrayBuffer:bytes});result={text:raw.value,note:raw.messages?.length?"The Word reader reported formatting or extraction warnings. Please verify the text. ":""}}
   if(ticket!==run)return;
   const text=String(result.text||"").replace(/\r\n?/g,"\n").replace(/[ \t]+\n/g,"\n").trim();
   if(!text){say("No readable text found. Scanned or image-only PDFs are not supported. Use a text-based file or paste a description.");return}
   preview.value=text.slice(0,MAX_PREVIEW);
   preview.setSelectionRange(0,0);
   apply.disabled=false;
   const limit=input.maxLength>0?input.maxLength:1200;
   say((result.note||"")+(text.length>MAX_PREVIEW?"Preview limited to the first "+MAX_PREVIEW.toLocaleString()+" characters. ":"")+"Review or edit the extracted text. "+(text.length>limit?"Select an excerpt of up to "+limit.toLocaleString()+" characters for your message.":"Use the text to add it to your message.")+" Nothing is submitted automatically.");
  }catch(err){if(ticket!==run)return;say("Could not read this document. It may be protected, damaged or unsupported, or the reader could not load. Try another file or paste your problem into the chat.")}
 };
 apply.onclick=()=>{
  if(input.disabled){say("Your consultant is busy. Try again after the current response.");return}
  const result=intakePlan(input.value,selection(),input.maxLength>0?input.maxLength:1200);
  if(result.error){say(result.error);return}
  input.value=result.value;dialog.close();input.focus({preventScroll:true});
 };
})();
