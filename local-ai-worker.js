// Local inference only: no hosted inference API, no credentials, no prompt uploads.
let generator=null, loading=null, busy=false, Streamer=null;
const send=(type,data={})=>self.postMessage({type,...data});
async function load(){
 if(generator)return generator;
 if(loading)return loading;
 loading=(async()=>{
  const {pipeline,env,TextStreamer}=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1");
  Streamer=TextStreamer;
  env.allowLocalModels=false;env.useBrowserCache=true;
  if(env.backends?.onnx?.wasm)env.backends.onnx.wasm.numThreads=1;
  generator=await pipeline("text-generation","HuggingFaceTB/SmolLM2-360M-Instruct",{device:"wasm",dtype:"q4",progress_callback:p=>send("progress",{status:p.status,file:p.file,percent:Number.isFinite(p.progress)?Math.round(p.progress):null})});
  return generator;
 })();
 try{return await loading}finally{loading=null}
}
// Independent local role passes share one model; only the consultant response is streamed.
async function runRole(g,messages,maxTokens,onText){
 let streamed="";
 const streamer=new Streamer(g.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:chunk=>{
  if(typeof chunk==="string"&&chunk){streamed+=chunk;if(onText)onText(chunk)}
 }});
 const output=await g(messages,{max_new_tokens:maxTokens,do_sample:false,return_full_text:false,streamer});
 const value=output?.[0]?.generated_text;
 const answer=typeof value==="string"?value:Array.isArray(value)?value.filter(m=>m.role==="assistant").at(-1)?.content:null;
 const result=typeof answer==="string"&&answer.trim()?answer.trim():streamed.trim();
 if(!result)throw Error("The model returned an empty answer.");
 return result;
}
self.onmessage=async e=>{
 if(busy)return;busy=true;
 try{
  const g=await load(),d=e.data;
  if(d.type==="load"){send("ready");return}
  if(d.type!=="generate")throw Error("Unknown operation");
  const question=String(d.question||"").slice(0,1200);
  const history=Array.isArray(d.history)?d.history.slice(-4).map(m=>({role:m.role==="assistant"?"assistant":"user",content:String(m.content||"").slice(0,450)})):[];
  const specialists=Array.isArray(d.specialists)?d.specialists.slice(0,2):[];
  const notes=[];
  for(const role of specialists){
   send("consulting");
   const note=await runRole(g,[
    {role:"system",content:"You are an internal fictional HR adviser. Role: "+role.name+". Focus: "+role.mission+". Inputs: "+role.inputs+". Quality check: "+role.check+". Give one short diagnostic insight or missing question. No invented facts, individual employment decisions, private data requests or external actions."},
    ...history,{role:"user",content:question}
   ],36,()=>send("internal-progress"));
   notes.push(role.name+": "+note.slice(0,500));
  }
  send("generating");
  const instructions="You are Shreedha Consulting's front-facing AI sales and consulting adviser. Speak as one friendly consultant. Understand the client's goal first; ask one focused question if context is missing. If enough context, offer a concise next step or options. Treat internal notes as unverified suggestions; never show internal role names, handoffs or notes. No fabricated evidence, pricing, commitments, individual employment decisions or confidential data requests. Use only supplied context. Recommend human review. Keep replies under 60 words. English.";
  const messages=[{role:"system",content:instructions+(notes.length?"\nInternal advisory notes (not client-facing): "+notes.join(" | "):"")},...history,{role:"user",content:question}];
  const answer=await runRole(g,messages,96,text=>send("delta",{text}));
  send("answer",{answer});
 }catch(err){send("error",{message:String(err?.message||err).slice(0,240)})}finally{busy=false}
};
