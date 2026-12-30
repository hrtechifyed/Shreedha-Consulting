// Deterministic, fictional operating sandbox. All accounting values are integer INR.
export const DAYS=18, FX=90, TARGET=90000000, CAPITAL=500000;
export const POLICY=Object.freeze({maxContract:500000,minMargin:.35,maxCapacity:100,cashReserve:100000});
export const ROLES=Object.freeze({chair:'Human Chairman',ceo:'CEO',growth:'Growth',cfo:'Finance',coo:'Operations',chro:'People',cto:'Technology & risk',aria:'ARIA advisory'});
const SEED=[
 {id:'NEX',name:'Nexora',value:120000,advance:48000,spent:35000,remaining:30000,load:35,finish:2,est:65000,overdue:true},
 {id:'AAR',name:'Aarunya',value:90000,advance:36000,spent:25000,remaining:35000,load:30,finish:3,est:60000,overdue:true,rework:45000},
 {id:'BLU',name:'BluePeak',value:65000,advance:26000,spent:18000,remaining:25000,load:25,finish:4,est:43000}
];
const LEADS=[
 {id:'NOR',name:'Northstar',day:1,value:1000000,est:400000,phase:420000,phaseCost:210000,actual:190000,load:45,duration:3},
 {id:'ATL',name:'Atlas',day:2,value:300000,est:140000,actual:120000,load:20,duration:3,unsafe:true},
 {id:'VER',name:'Vertex',day:5,value:240000,est:100000,actual:110000,load:30,duration:3},
 {id:'SAF',name:'Saffron',day:8,value:480000,est:230000,actual:200000,load:45,duration:3},
 {id:'ORC',name:'Orchid',day:12,value:350000,est:155000,actual:130000,load:35,duration:3}
];
export const money=n=>{const sign=n<0?'−':'';const a=Math.abs(n);return sign+'$'+Math.round(a/FX).toLocaleString('en-US')+' ('+sign+'₹'+a.toLocaleString('en-IN')+')'};
const active=p=>['active','qa','rework'].includes(p.stage);
const push=(s,role,text,kind='talk',project=null,facts=null)=>s.events.push({day:s.day,seq:s.events.length+1,role,text,kind,project,...(facts?{facts}:{})});
export function initialState(){
 const s={day:0,cash:532000,projects:SEED.map(p=>({...p,stage:'active',contracted:true,estimated:p.est,accepted:false,receivable:0,collected:0,gate:'baseline contract'})),events:[],history:[]};
 push(s,'chair','Run within the fictional delegation: '+money(500000)+' per deal, ≥35% quoted margin, ≤100% capacity; never bypass authorization.','policy');
 push(s,'ceo','Three commitments are in progress. Let us protect delivery and win viable work.','talk');
 s.history.push({day:0,...metrics(s)});return s;
}
export function metrics(s){
 const contracts=s.projects.filter(p=>p.contracted),recognized=contracts.reduce((n,p)=>n+(p.accepted?p.value:0),0);
 const expenses=contracts.reduce((n,p)=>n+p.spent,0),advances=contracts.reduce((n,p)=>n+(p.accepted?0:p.advance),0);
 const advanceReceipts=contracts.reduce((n,p)=>n+p.advance,0),collections=contracts.reduce((n,p)=>n+p.collected,0);
 return {cash:s.cash,contracted:contracts.reduce((n,p)=>n+p.value,0),recognized,expenses,profit:recognized-expenses,advances,receivables:contracts.reduce((n,p)=>n+p.receivable,0),capacity:contracts.filter(active).reduce((n,p)=>n+p.load,0),pipeline:s.projects.filter(p=>!p.contracted&&p.stage!=='declined').reduce((n,p)=>n+p.value,0),active:contracts.filter(active).length,completed:contracts.filter(p=>p.stage==='paid').length,held:s.projects.filter(p=>p.stage==='hold').length,overdue:contracts.filter(p=>p.overdue&&active(p)).length,advanceReceipts,collections};
}
function spend(s,p,n){if(n<0||s.cash<n)throw Error('Fictional cash insufficient');s.cash-=n;p.spent+=n;push(s,'cfo',p.name+': expense '+money(n)+' paid.','cost',p.id,{amount:n,spent:p.spent});}
function accept(s,p){p.accepted=true;p.receivable=p.value-p.advance;p.stage='invoice';p.collectDay=s.day+1;p.overdue=false;push(s,'cto',p.name+': quality and evidence checks passed; fictional client acceptance recorded.','quality',p.id);push(s,'cfo',p.name+': recognized '+money(p.value)+'; invoice balance '+money(p.receivable)+'. Project '+(p.value>=p.spent?'profit ':'loss ')+money(p.value-p.spent)+'.',p.value>=p.spent?'profit':'loss',p.id,{value:p.value,spent:p.spent,profit:p.value-p.spent});if(p.spent>p.value){push(s,'aria',p.name+': actual modeled cost exceeds accepted value. Recommend Finance and Operations review rework and future pricing.','insight',p.id,{type:'loss',name:p.name,value:p.value,spent:p.spent,profit:p.value-p.spent});push(s,'cfo','Record the loss; review quality reserve before the next quote.','talk',p.id);}}
function service(s,p){
 if(p.stage==='invoice'&&p.collectDay<=s.day){s.cash+=p.receivable;p.collected+=p.receivable;push(s,'cfo',p.name+': collected '+money(p.receivable)+'. Cash updated.','cash',p.id);p.receivable=0;p.stage='paid';return}
 if(p.stage==='active'&&p.finish<=s.day){spend(s,p,p.remaining);p.remaining=0;p.stage='qa';p.qaDay=s.day+1;push(s,'coo',p.name+': deliverables ready; sent to quality review.','delivery',p.id);return}
 if(p.stage==='qa'&&p.qaDay<=s.day){
  if(p.rework){const n=p.rework;p.rework=0;p.stage='rework';p.qaDay=s.day+1;p.overdue=true;push(s,'cto',p.name+': evidence failed review. Rework required; delivery late.','risk',p.id);push(s,'aria',p.name+': quality gate failed; flag overdue work and extra cost. Recommend COO repair before acceptance.','insight',p.id,{type:'quality',name:p.name,before:'Quality check',cost:n,spent:p.spent});push(s,'coo','We will correct '+p.name+' before acceptance.','talk',p.id,{decision:'repair'});spend(s,p,n);return}
  accept(s,p);return
 }
 if(p.stage==='rework'&&p.qaDay<=s.day)accept(s,p);
}
function consider(s,p){
 if(p.stage==='prospect'){
  p.stage='review';p.reviewDay=s.day+1;
  push(s,'growth',p.name+': proposed engagement '+money(p.value)+'.','pipeline',p.id);
  if(p.value>POLICY.maxContract&&p.phase){push(s,'cfo','Full quote exceeds delegated limit; revise the scope.','risk',p.id);p.value=p.phase;p.est=p.phaseCost;p.load=30;push(s,'growth',p.name+': smaller phase proposed at '+money(p.value)+'.','pipeline',p.id)}
  return
 }
 if(p.stage!=='review'||p.reviewDay>s.day)return;
 const m=metrics(s),margin=(p.value-p.est)/p.value,capacity=m.capacity+p.load,commitment=s.projects.filter(active).reduce((n,q)=>n+Math.max(0,q.remaining||0)+(q.rework||0),0),freeCash=s.cash-commitment-p.est;
 push(s,'cfo',p.name+': quoted margin '+Math.round(margin*100)+'%; reserve test '+(freeCash>=POLICY.cashReserve?'passes.':'fails.'),'talk',p.id);
 push(s,'chro',p.name+': projected load '+capacity+'%; '+(capacity<=POLICY.maxCapacity?'team can cover it.':'team would be overloaded.'),'talk',p.id);
 push(s,'cto',p.unsafe?p.name+': authorization missing. Hold; no access or work.':p.name+': fictional scope authorization check passes.','risk',p.id);
 if(p.unsafe)push(s,'aria',p.name+': authorization gap detected. Recommend CEO hold and CTO obtain independently approved scope.','insight',p.id,{type:'authorization',name:p.name,value:p.value});
 else if(capacity>POLICY.maxCapacity)push(s,'aria',p.name+': '+capacity+'% projected utilization exceeds 100%. Recommend COO free capacity and Growth re-review.','insight',p.id,{type:'capacity',name:p.name,capacity,limit:POLICY.maxCapacity,value:p.value});
 else if(freeCash<POLICY.cashReserve||margin<POLICY.minMargin||p.value>POLICY.maxContract)push(s,'aria',p.name+': financial or delegation gate flagged. Recommend CFO review and CEO hold.','insight',p.id,{type:'financial',name:p.name,margin,freeCash,value:p.value});
 else push(s,'aria',p.name+': modeled workload, financial and authorization checks within policy. Recommend CEO review for scoped commitment; no automatic approval.','insight',p.id,{type:'cleared',name:p.name,capacity,limit:POLICY.maxCapacity,value:p.value});
 if(p.unsafe||p.value>POLICY.maxContract||margin<POLICY.minMargin||capacity>POLICY.maxCapacity||freeCash<POLICY.cashReserve){
  p.stage='hold';p.gate=p.unsafe?'Authorization missing':capacity>POLICY.maxCapacity?'Capacity exceeded':p.value>POLICY.maxContract?'Chairman approval required':margin<POLICY.minMargin?'Margin too low':'Cash reserve too low';
  if(p.gate==='Capacity exceeded'&&!p.retried)p.retryDay=s.day+4;
  push(s,'ceo',p.name+': HOLD — '+p.gate+'. Escalate; no contract or spend.','hold',p.id,{gate:p.gate,value:p.value});return;
 }
 push(s,'coo',p.name+': delivery slot reserved for the fictional engagement.','talk',p.id);
 p.stage='active';p.contracted=true;p.gate='Within fictional delegation';p.advance=Math.round(p.value*.4);p.spent=0;p.collected=0;p.receivable=0;p.accepted=false;p.remaining=p.actual;p.finish=s.day+p.duration;s.cash+=p.advance;
 push(s,'ceo',p.name+': simulated contract '+money(p.value)+' within standing fictional delegation. No actual approval or contract.','contract',p.id,{value:p.value,capacity,margin});
 push(s,'cfo',p.name+': advance '+money(p.advance)+' collected; liability until acceptance.','cash',p.id);
}
export function advanceDay(previous){
 if(previous.day>=DAYS)return previous;
 const s=structuredClone(previous);s.day++;
 for(const p of s.projects)if(p.contracted)service(s,p);
 for(const lead of LEADS.filter(l=>l.day===s.day)) {s.projects.push({...lead,stage:'prospect',contracted:false});push(s,'growth','New fictional lead: '+lead.name+'.','pipeline',lead.id);}
 for(const p of s.projects)if(!p.contracted){
  if(p.stage==='hold'&&p.retryDay===s.day&&!p.retried){p.stage='review';p.reviewDay=s.day;p.retried=true;push(s,'growth',p.name+': backlog has changed; ask the team to review the smaller phase again.','pipeline',p.id);}
  consider(s,p);
 }
 if(!s.events.some(e=>e.day===s.day)) {const m=metrics(s);push(s,'coo',m.active+' assignments active; '+m.capacity+'% utilization. Continue scheduled work.','talk');}
 if(s.day===DAYS){const m=metrics(s);push(s,'ceo','Cycle complete: '+m.completed+' paid engagements, '+m.held+' unresolved holds. Target remains a stretch, not a forecast.','summary');}
 const m=metrics(s);
 if(m.cash!==CAPITAL+m.advanceReceipts+m.collections-m.expenses||m.cash<0||m.capacity>POLICY.maxCapacity||m.receivables<0||m.advances<0)throw Error('Ledger invariant violated');
 s.history.push({day:s.day,...m});return s;
}
export function replay(){let s=initialState();while(s.day<DAYS)s=advanceDay(s);return s;}
