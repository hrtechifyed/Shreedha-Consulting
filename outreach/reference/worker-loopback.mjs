// Local-only adapter; no bindings with external effects, no deploy configuration.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const src=new URL('../../cloudflare-worker/src/index.js',import.meta.url);
const workerSource=await readFile(src,'utf8');
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(workerSource.replace("'./workforce.mjs'",JSON.stringify(new URL('./workforce.mjs',src).href))).toString('base64'));
const token='fixture-only-'+ 'x'.repeat(40);
const env={ARIA_TASK_TOKEN:token,TASK_RATE_LIMITER:{limit:async()=>({success:true})},AUTH_RATE_LIMITER:{limit:async()=>({success:true})},AI_ENABLED:'false'};
const server=createServer(async(req,res)=>{
 try{
  const chunks=[];let size=0;
  for await(const chunk of req){size+=chunk.length;if(size>8192){res.writeHead(413).end();return}chunks.push(chunk)}
  const r=await worker.fetch(new Request('http://127.0.0.1:'+server.address().port+req.url,{method:req.method,headers:req.headers,...(req.method==='POST'?{body:Buffer.concat(chunks)}:{})}),env);
  res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
 }catch{res.writeHead(500).end()}
});
server.listen(0,'127.0.0.1',()=>console.log(server.address().port));
