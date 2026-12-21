import {exampleId,resolvePublic} from '../receipt-public.mjs';
const r=await resolvePublic(process.argv[2]??exampleId);
console.log(JSON.stringify(r,null,2));
if(r.id_verdict!=='resolved'||!r.signature.startsWith('verified against')||!r.observed) process.exitCode=1;
