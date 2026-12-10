// Local inference only: no hosted inference API, no credentials, no prompt uploads.
let generator=null, loading=null, busy=false;
const send=(type,data={})=>self.postMessage({type,...data});
async function load(){
 if(generator)return generator;
 if(loading)return loading;
 loading=(async()=>{
  const {pipeline,env}=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1");
  env.allowLocalModels=false;env.useBrowserCache=true;
  if(env.backends?.onnx?.wasm)env.backends.onnx.wasm.numThreads=1;
  generator=await pipeline("text-generation","HuggingFaceTB/SmolLM2-360M-Instruct",{device:"wasm",dtype:"q4",progress_callback:p=>send("progress",{status:p.status,file:p.file,percent:Number.isFinite(p.progress)?Math.round(p.progress):null})});
  return generator;
 })();
 try{return await loading}finally{loading=null}
}
self.onmessage=async e=>{
 if(busy)return;busy=true;
 try{
  const g=await load();
  if(e.data.type==="load"){send("ready");return}
  if(e.data.type!=="generate")throw Error("Unknown operation");
  send("generating");
  const messages=e.data.messages;
  const output=await g(messages,{max_new_tokens:256,do_sample:false,return_full_text:false});
  const value=output?.[0]?.generated_text;
  const answer=typeof value==="string"?value:Array.isArray(value)?value.filter(m=>m.role==="assistant").at(-1)?.content:null;
  if(typeof answer!=="string"||!answer.trim())throw Error("The model returned an empty answer.");
  send("answer",{answer:answer.trim()});
 }catch(err){send("error",{message:String(err?.message||err).slice(0,240)})}finally{busy=false}
};
