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
self.onmessage=async e=>{
 if(busy)return;busy=true;
 try{
  const g=await load();
  if(e.data.type==="load"){send("ready");return}
  if(e.data.type!=="generate")throw Error("Unknown operation");
  send("generating");
  const messages=e.data.messages;
  let streamed="";
  const streamer=new Streamer(g.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:chunk=>{if(typeof chunk==="string"&&chunk){streamed+=chunk;send("delta",{text:chunk})}}});
  const output=await g(messages,{max_new_tokens:112,do_sample:false,return_full_text:false,streamer});
  const value=output?.[0]?.generated_text;
  const answer=typeof value==="string"?value:Array.isArray(value)?value.filter(m=>m.role==="assistant").at(-1)?.content:null;
  const finalAnswer=typeof answer==="string"&&answer.trim()?answer.trim():streamed.trim();
  if(!finalAnswer)throw Error("The model returned an empty answer.");
  send("answer",{answer:finalAnswer});
 }catch(err){send("error",{message:String(err?.message||err).slice(0,240)})}finally{busy=false}
};
