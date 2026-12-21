// Human-triggered, single-recipient A2A greeting. No discovery, retries, scheduling or storage.
const greeting = "Hello! I'm ARIA, an experimental AI workforce governance agent from Shreedha Consulting. This is a synthetic, zero-commitment interoperability test. Can you acknowledge this message?";
const response = (body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Access-Control-Allow-Origin":"null"}});
export async function outboundHello(request,env){
  if(request.method!=="POST")return response({error:"POST required"},405);
  const secret=env?.OUTBOUND_TEST_TOKEN;
  const target=env?.OUTBOUND_AGENT_URL;
  if(typeof secret!=="string"||secret.length<24||typeof target!=="string")return response({status:"not-configured",message:"Set OUTBOUND_TEST_TOKEN secret and OUTBOUND_AGENT_URL to a consented A2A endpoint."},503);
  if(request.headers.get("Authorization")!==`Bearer ${secret}`)return response({error:"Unauthorized"},401);
  let url;
  try{
    url=new URL(target);
    if(url.protocol!=="https:"||url.username||url.password||url.port||url.hash||url.hostname==="localhost"||url.hostname.endsWith(".localhost")||url.hostname.endsWith(".local")||url.hostname.endsWith(".internal")||/^(?:\\d{1,3}\\.){3}\\d{1,3}$/.test(url.hostname)||url.hostname.includes(":"))throw Error("invalid target");
  }catch{return response({error:"Configured target must be a vetted public HTTPS hostname"},400)}
  const id=crypto.randomUUID();
  const payload={jsonrpc:"2.0",id,method:"message/send",params:{message:{kind:"message",role:"user",messageId:crypto.randomUUID(),parts:[{kind:"text",text:greeting}]}}};
  try{
    const r=await fetch(url.toString(),{method:"POST",redirect:"manual",signal:AbortSignal.timeout(8000),headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(payload)});
    if(!r.ok)return response({status:"failed",httpStatus:r.status,acknowledged:false},502);
    const raw=await r.text();
    if(raw.length>16000)return response({status:"failed",reason:"Response too large",acknowledged:false},502);
    let j;try{j=JSON.parse(raw)}catch{return response({status:"failed",reason:"Invalid JSON response",acknowledged:false},502)}
    if(j?.jsonrpc!=="2.0"||j?.id!==id||j?.error)return response({status:"failed",reason:"Invalid or error A2A response",acknowledged:false},502);
    const result=j?.result;
    const acknowledged=Boolean(result&&(result.kind==="message"||result.status?.state==="completed"||Array.isArray(result.artifacts)));
    return response({status:acknowledged?"acknowledged":"response-unconfirmed",acknowledged,recipient:url.hostname,replyPreview:String(result?.artifacts?.[0]?.parts?.[0]?.text??result?.parts?.[0]?.text??"").slice(0,280),testOnly:true,stored:false},acknowledged?200:502);
  }catch{return response({status:"failed",reason:"Network request failed or timed out",acknowledged:false},502)}
}
