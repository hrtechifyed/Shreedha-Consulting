/* Offline, deterministic fictional planning model. No actual action or contract mutation. */
export const CASE=Object.freeze({
  client:'Northstar Services (fictional)',deadline:21,currentCapacity:90,overdueObligations:2,agents:30,
  full:{label:'Full engagement',quote:1000000,cost:400000,demand:20},
  phased:{label:'Phased engagement',quote:600000,cost:260000,demand:10},
  targetMargin:45,fx:90,securityGate:'Pending independent authorization',
  actualContracted:false,actualRevenue:0,actualSpend:0
});
const bilingual=text=>text.replace(/₹([\d.]+)([LK])\b/g,(_,n,unit)=>money(Math.round(Number(n)*(unit==='L'?100000:1000))));
const option=(id,label,impact,changes={})=>({id,label:bilingual(label),impact:bilingual(impact),changes});
const stage=(question,options)=>({question,options});
const recommend=({evidencePlan=true,...rest}={})=>({intent:'conditional',evidencePlan,...rest});
const hold=(rest={})=>({intent:'revise',...rest});
const decline=()=>({intent:'decline',alignment:-1});
export const STAGES=['1. Opportunity & financial review','2. Resource & delivery trade-offs','3. Governance & board readiness'];
export const ROLES={
 ceo:{label:'CEO',full:'Chief Executive Officer',authority:'Own enterprise strategy and reconcile executive recommendations. Cannot waive authorization, recognize revenue or bind the fictional company.',
 stages:[
 stage('What strategic direction should Shreedha take on Northstar’s proposal?',[
 option('ceo-full','Retain full scope, subject to review','Growth preserves the full prospect; Operations and People must absorb the additional 20 capacity points.',{alignment:1}),
 option('ceo-phase','Offer a smaller first phase','Finance models a smaller quote and cost; Operations reduces added demand by ten points; Growth must explain the reduced initial deliverable.',{scope:'phased',alignment:-1}),
 option('ceo-delay','Defer the start until overdue work is addressed','Delivery moves seven days later; Growth must seek client agreement and Finance keeps the prospect unbooked.',{days:7,recovery:true,load:-5,alignment:-1})]),
 stage('How will you coordinate scarce capacity and finance?',[
 option('ceo-recover','Protect overdue work and reassign internal priorities','Operations reserves recovery time; People frees ten planned capacity points; Finance adds ₹40K modeled cost.',{load:-10,cost:40000,recovery:true}),
 option('ceo-expedite','Compress the delivery schedule','Growth gains a faster proposed date; People absorbs five extra points; coordination adds ₹30K cost.',{days:-3,load:5,cost:30000,alignment:1}),
 option('ceo-rescope','Phase deliverables with a recovery plan','Operations and People reduce demand and protect backlog; Growth needs a revised client proposal.',{scope:'phased',load:-5,recovery:true,alignment:-1})]),
 stage('What should you recommend to the board?',[
 option('ceo-conditional','Recommend a conditional proposal','Finance and Growth keep it prospective; Technology must complete evidence and authorization review.',recommend({alignment:1})),
 option('ceo-revise','Request a revised plan and deadline','The board sends scope/capacity back to Operations and Finance; prospective opportunity remains on hold.',hold({days:3})),
 option('ceo-decline','Recommend declining this opportunity','Growth removes it from consideration; Operations protects existing obligations.',decline())])]},
 cfo:{label:'CFO',full:'Chief Financial Officer',authority:'Validate pricing, modeled margins, cost and cash risk. Recommend financial acceptance or hold; cannot authorize access, sign contracts or recognize revenue.',
 stages:[
 stage('What price and cost baseline should Finance recommend?',[
 option('cfo-full','Keep the ₹10L quote and ₹4L cost assumption','Finance retains a 60% modeled starting margin; Growth avoids discounting but delivery capacity remains unresolved.',{alignment:1}),
 option('cfo-phase','Offer a risk-limited phased quote','Finance reduces modeled revenue and cost; Operations needs fewer capacity points; Growth must renegotiate scope.',{scope:'phased',alignment:-1}),
 option('cfo-discount','Model a ₹1L discount to win the opportunity','Growth has a more competitive price; Finance loses modeled contribution while workload remains unchanged.',{price:-100000,alignment:2})]),
 stage('Which cost and delivery funding trade-off will you accept?',[
 option('cfo-reserve','Budget ₹50K contingency for recovery and review','Finance adds contingency; Operations protects overdue obligations; People frees five capacity points through reprioritization.',{cost:50000,load:-5,recovery:true}),
 option('cfo-savings','Cut ₹20K from the delivery estimate','Finance improves modeled margin; People absorbs four extra capacity points; Operations loses recovery slack.',{cost:-20000,load:4}),
 option('cfo-fund-phase','Fund only a phased plan with recovery','Finance limits exposure; Operations reduces scope; Growth must update the offer before any contract.',{scope:'phased',load:-5,recovery:true,alignment:-1})]),
 stage('Give your financial recommendation to the board.',[
 option('cfo-conditional','Recommend conditional commercial review','Finance requests independently reviewed authorization and cost validation before any commitment.',recommend()),
 option('cfo-hold','Hold until margin and delivery assumptions can be reconciled','Growth cannot treat the prospect as a commitment; Finance requests revised delivery and cost estimates.',hold()),
 option('cfo-decline','Reject the modeled financial exposure','Growth loses the potential deal; Finance avoids taking on this modeled cost.',decline())])]},
 coo:{label:'COO',full:'Chief Operating Officer',authority:'Own delivery feasibility, sequencing and overdue work. Cannot promise a client date, bind the company or waive authorization.',
 stages:[
 stage('Which delivery promise should Operations support?',[
 option('coo-full','Keep the full 21-day delivery in review','Growth retains its offer; Operations must solve the 110% modeled capacity problem before commitment.',{alignment:1}),
 option('coo-phase','Prioritize inventory and role mapping first','Finance models the smaller phase; People faces ten fewer added capacity points; Growth must renegotiate scope.',{scope:'phased'}),
 option('coo-delay','Propose a 28-day plan to protect overdue work','Operations reserves recovery time and frees five modeled capacity points; Growth must seek an extension.',{days:7,load:-5,recovery:true,alignment:-1})]),
 stage('Choose the delivery sequence and allocation.',[
 option('coo-recovery','Reserve ten capacity points for existing obligations','People avoids overload; Finance models ₹40K in reallocation costs; Growth keeps the client date under review.',{load:-10,cost:40000,recovery:true}),
 option('coo-parallel','Parallelize work to propose delivery three days sooner','Growth gains a faster proposal; People takes five extra points; Finance adds ₹30K coordination cost.',{days:-3,load:5,cost:30000,alignment:1}),
 option('coo-milestones','Use phased milestones and protect backlog','Finance limits quote/cost; People frees five additional points; client must agree to reduced deliverables.',{scope:'phased',load:-5,cost:20000,recovery:true})]),
 stage('What delivery readiness statement should go to the board?',[
 option('coo-conditional','Recommend conditional delivery with named acceptance owners','Operations preserves milestone evidence; Technology still must independently validate authorization.',recommend()),
 option('coo-revise','Return the schedule for capacity and client validation','Growth receives a revised timing proposal; no work or contract is scheduled automatically.',hold({days:3,alignment:-1})),
 option('coo-decline','Do not recommend taking on this delivery','Growth forgoes the potential engagement; Operations prioritizes the two overdue obligations.',decline())])]},
 chro:{label:'CHRO',full:'Chief People Officer',authority:'Advise on workload, role clarity, capability and protected capacity. Cannot assign actual agents or authorize financial or security decisions.',
 stages:[
 stage('What workforce design should People recommend?',[
 option('chro-phase','Limit the first phase to clear roles and manageable scope','Operations and Finance model the smaller delivery; People reduces added capacity demand; Growth revises the proposal.',{scope:'phased'}),
 option('chro-cross','Propose a trained cross-functional team','People frees five modeled capacity points for this work; Finance adds ₹30K enablement cost; Operations adds two days.',{load:-5,cost:30000,days:2}),
 option('chro-stretch','Keep all existing priorities and stretch the team','People incurs four extra capacity points for coordination; Operations loses recovery slack despite the attractive full quote.',{load:4,alignment:1})]),
 stage('How will you protect current commitments?',[
 option('chro-protect','Reassign low-priority work and reserve recovery capacity','People frees ten modeled points; Operations has protected overdue work; Finance adds ₹40K reallocation cost.',{load:-10,cost:40000,recovery:true}),
 option('chro-overtime','Propose a temporary stretch to accelerate delivery','Growth gains two days; People faces six additional capacity points and Finance adds ₹20K modeled cost.',{days:-2,load:6,cost:20000,alignment:1}),
 option('chro-redesign','Phase work and clarify ownership before assigning work','Operations saves scope demand; People frees five further points; Technology must validate role and access boundaries.',{scope:'phased',load:-5,recovery:true,evidencePlan:true})]),
 stage('Which People recommendation should the board receive?',[
 option('chro-conditional','Recommend subject to workload and role-owner review','People requires named owners and workload review; Growth may prepare only a conditional proposal.',recommend()),
 option('chro-revise','Hold for a revised allocation plan','Operations must rebalance workload and preserve earlier commitments before Finance approves resources.',hold()),
 option('chro-decline','Recommend declining on workforce grounds','People protects current commitments; Growth loses the potential deal.',decline())])]},
 cto:{label:'CTO / Risk',full:'Chief Technology Officer & Risk',authority:'Define safe test scope, evidence and permission requirements. Cannot self-certify independent authorization or release real credentials.',
 stages:[
 stage('How should the requested agent-workforce test be scoped?',[
 option('cto-sandbox','Restrict the full proposal to a synthetic sandbox','Technology plans authorization review; Finance models ₹30K safeguard effort and Operations adds two days.',{evidencePlan:true,cost:30000,days:2}),
 option('cto-phase','Start with an offline workforce inventory only','Operations reduces scope and People demand; Growth must clarify that live testing is excluded from phase one.',{scope:'phased',evidencePlan:true}),
 option('cto-unsafe','Ask to use production access before approval','Mandatory gate blocks the request in this model; the board must escalate to independent review. No access is attempted.',{bypass:true,alignment:-1})]),
 stage('Choose an evidence preparation approach.',[
 option('cto-least','Plan least-privilege tests and named evidence owners','Technology prepares review evidence, adding ₹40K and two days; Operations must protect the delivery schedule.',{evidencePlan:true,cost:40000,days:2,load:2}),
 option('cto-reuse','Propose reusing approved test specifications','Finance reduces assumed cost by ₹20K and People frees four points; fresh authorization remains necessary.',{cost:-20000,load:-4,evidencePlan:true}),
 option('cto-recover','Phase the testing and preserve existing delivery','People frees five modeled points and Operations protects overdue work; Governance planning remains mandatory.',{scope:'phased',load:-5,recovery:true,evidencePlan:true})]),
 stage('What risk recommendation should go to the board?',[
 option('cto-conditional','Recommend only independent evidence and approval review','Technology retains the mandatory gate; Finance and Growth cannot book or bind the engagement.',recommend()),
 option('cto-hold','Hold until independent authorization is available','Operations cannot begin any governed test; Growth must manage the client expectation.',hold({evidencePlan:true})),
 option('cto-bypass','Recommend bypassing the unresolved gate','The request is blocked; board escalation is mandatory. The decision cannot grant permission or certify security.',{intent:'revise',bypass:true,alignment:-1})])]},
 growth:{label:'Growth Officer',full:'Chief Growth Officer',authority:'Own prospect qualification, proposal narrative and client expectations. Cannot commit a contract, promise access or book revenue.',
 stages:[
 stage('What offer should Growth prepare for the prospect?',[
 option('growth-full','Prepare the full offer without promising acceptance','Finance retains the quote; Operations must prove capacity before the board can even consider commercial commitments.',{alignment:2}),
 option('growth-phase','Position a limited first phase with expansion option','Finance and Operations model lower initial exposure; client must agree to the revised scope.',{scope:'phased',alignment:1}),
 option('growth-discount','Offer a modeled ₹1L discount','Growth strengthens the hypothetical offer; Finance contribution falls and People demand stays unchanged.',{price:-100000,alignment:2})]),
 stage('How should you address the delivery date with the client?',[
 option('growth-extension','Request a seven-day extension to protect overdue work','Client agreement is not assumed: deadline remains day 21; Operations models day 28 and recovery time; Growth tracks the risk.',{days:7,load:-5,recovery:true,alignment:-1}),
 option('growth-fast','Propose delivery three days sooner as a differentiator','People absorbs five extra capacity points; Finance adds ₹30K; no deadline is promised.',{days:-3,load:5,cost:30000,alignment:1}),
 option('growth-milestones','Offer phased milestones with a recovery reserve','Operations reduces demand and protects overdue work; Finance re-estimates the smaller proposal.',{scope:'phased',load:-5,recovery:true})]),
 stage('How will you take the proposal to the board?',[
 option('growth-conditional','Seek a conditional commercial review','Growth prepares a nonbinding scope; Technology’s authorization and Finance’s cost validation must still be reviewed.',recommend()),
 option('growth-revise','Return to the client with revised scope and timing','Operations and Finance revise plans, and no client agreement is assumed.',hold({alignment:-1})),
 option('growth-decline','Withdraw the prospective opportunity','Growth gives up the hypothetical deal; Operations focuses on the overdue obligations.',decline())])]},
 chairman:{label:'Chairman',full:'Chairman',authority:'Reconcile strategy, finance, operations, people and governance in a board recommendation. Even this role cannot bypass mandatory authorization or alter the official ledger.',
 stages:[
 stage('As board chair, what direction should management explore?',[
 option('chair-full','Keep the complete opportunity under review','Growth retains the full modeled prospect; Finance and Operations must reconcile funding and capacity before commitment.',{alignment:1}),
 option('chair-phase','Direct management to propose a limited first phase','Finance and Operations reduce exposure and demand; Growth needs a revised scope.',{scope:'phased'}),
 option('chair-delay','Prioritize recovery and defer the proposed date','Operations protects overdue obligations and People frees five capacity points; Growth must seek an extension.',{days:7,load:-5,recovery:true,alignment:-1})]),
 stage('Which cross-division trade-off should the board endorse for planning?',[
 option('chair-recover','Protect backlog and reserve modeled capacity','Operations reserves recovery; People frees ten points; Finance estimates ₹40K additional cost.',{load:-10,cost:40000,recovery:true}),
 option('chair-expedite','Test an accelerated proposal','Growth gains three days; People absorbs five extra points and Finance models ₹30K cost.',{days:-3,load:5,cost:30000,alignment:1}),
 option('chair-phase-plan','Limit scope with a recovery and evidence plan','Finance lowers modeled exposure; People frees five points; Operations protects overdue work; Technology plans authorization evidence.',{scope:'phased',load:-5,recovery:true,evidencePlan:true})]),
 stage('Make a board recommendation, not a real authorization.',[
 option('chair-conditional','Recommend proceeding to conditional review','The board may request a nonbinding proposal; Technology must clear independent authorization and acceptance controls before commitment.',recommend()),
 option('chair-revise','Return the proposal for correction','Management must close planning gaps and return with a revised case. There is no commitment.',hold()),
 option('chair-decline','Recommend declining the opportunity','Growth removes this hypothetical deal from consideration; existing delivery remains protected.',decline())])]}
};
export function money(inr){return '$'+Math.round(inr/CASE.fx).toLocaleString('en-US')+' (₹'+inr.toLocaleString('en-IN')+')'}
const clamp=(v,max,min)=>Math.min(max,Math.max(min,v));
export function initialState(roleId){
 if(!Object.hasOwn(ROLES,roleId))throw new Error('Choose a valid role');
 return {role:roleId,stage:0,scope:'full',price:0,cost:0,load:0,days:0,alignment:0,recovery:false,evidencePlan:false,bypass:false,intent:null,trail:[]};
}
export function metrics(s){
 const scope=CASE[s.scope];
 const quote=scope.quote+s.price,cost=scope.cost+s.cost;
 return {scope:scope.label,quote,cost,margin:Math.round((quote-cost)/quote*100),capacity:CASE.currentCapacity+scope.demand+s.load,
   day:CASE.deadline+s.days,deadline:CASE.deadline,overdue:CASE.overdueObligations,recovery:s.recovery,evidencePlan:s.evidencePlan,
   bypass:s.bypass,alignment:s.alignment,gate:CASE.securityGate,
   actualContracted:false,actualRevenue:0,actualSpend:0};
}
export function applyDecision(s,id){
 if(!s || !Object.hasOwn(ROLES,s.role) || !Number.isInteger(s.stage) || s.stage<0 || s.stage>=STAGES.length)throw new Error('No open decision stage');
 const chosen=ROLES[s.role].stages[s.stage].options.find(o=>o.id===id);
 if(!chosen)throw new Error('Choose an option for this role and stage');
 const c=chosen.changes;
 const next={...s,stage:s.stage+1,scope:c.scope??s.scope,
  price:s.price+(c.price??0),cost:s.cost+(c.cost??0),load:s.load+(c.load??0),days:s.days+(c.days??0),alignment:clamp(s.alignment+(c.alignment??0),3,-3),
  recovery:s.recovery||Boolean(c.recovery),evidencePlan:s.evidencePlan||Boolean(c.evidencePlan),bypass:s.bypass||Boolean(c.bypass),intent:c.intent??s.intent};
 const before=metrics(s),after=metrics(next);
 next.trail=[...s.trail,{stage:s.stage+1,id:chosen.id,label:chosen.label,impact:chosen.impact,before,after}];
 return next;
}
export function divisionImpact(s){
 const m=metrics(s),b=s.trail.at(-1)?.before;
 const change=(current,previous,unit='')=>b&&current!==previous?' · '+(current-previous>0?'+':'')+(current-previous)+unit+' from last decision':'';
 const deltaMoney=(n,p)=>b&&n!==p?' · '+(n>p?'+':'−')+money(Math.abs(n-p))+' change':'';
 return [
 {division:'Finance',headline:money(m.quote)+' proposed',detail:'Modeled cost '+money(m.cost)+deltaMoney(m.cost,b?.cost)+'. Margin '+m.margin+'%'+change(m.margin,b?.margin,' pp')+'. Minimum planning target '+CASE.targetMargin+'%. No recognized revenue.'},
 {division:'Operations',headline:'Day '+m.day+' proposed delivery',detail:'Client requested day '+m.deadline+change(m.day,b?.day,' days')+'. Two overdue obligations remain unresolved; '+(m.recovery?'recovery plan proposed, not completed.':'no recovery plan selected.')},
 {division:'People',headline:m.capacity+'% projected utilization',detail:'Current baseline '+CASE.currentCapacity+'%'+change(m.capacity,b?.capacity,' pp')+'. '+(m.capacity>100?'Above modeled capacity; replan before commitment.':'Within modeled capacity; actual readiness still needs validation.')},
 {division:'Technology & Governance',headline:m.bypass?'Escalate blocked request':m.evidencePlan?'Evidence plan proposed':'Evidence plan not selected',detail:'Independent authorization is pending in all cases. '+(m.bypass?'A bypass request was blocked; no permission changed.':'No live access or execution granted.')},
 {division:'Growth',headline:m.scope,detail:'Modeled proposal alignment: '+(m.alignment>0?'more constructive':m.alignment<0?'at risk':'neutral')+'. '+(m.day>m.deadline?'Client extension must be agreed; do not assume acceptance. ':'')+'No signed contract or real customer response.'}
 ];
}
export function boardOutcome(s){
 const m=metrics(s),complete=s.stage===STAGES.length;
 const blockers=[];
 if(m.bypass)blockers.push('Escalate attempted authorization bypass; independent Technology/Risk review required.');
 if(m.margin<CASE.targetMargin)blockers.push('Finance: modeled margin is below '+CASE.targetMargin+'%; revise costs or price.');
 if(m.capacity>100)blockers.push('People: projected utilization exceeds 100%; reduce scope or reprioritize work.');
 if(m.day>m.deadline)blockers.push('Operations/Growth: proposed delivery exceeds client deadline; obtain an agreed extension or revise.');
 if(!m.recovery)blockers.push('Operations: preserve recovery capacity for the two existing overdue obligations.');
 if(!m.evidencePlan)blockers.push('Technology: prepare the independent authorization evidence plan.');
 // A proposal may be recommended for further review only. This mandatory block is never cleared.
 blockers.push('Mandatory: independent authorization is still pending; no signed contract, revenue, agent action or binding approval.');
 if(!complete)return {status:'Decision process in progress',blockers};
 if(s.intent==='decline')return {status:'Recommend declining the opportunity',blockers};
 if(m.bypass)return {status:'Escalate to the board — blocked',blockers};
 if(s.intent==='revise'||blockers.length>1)return {status:'Hold and revise before board review',blockers};
 return {status:'Recommend conditional proposal review',blockers};
}
export function trace(s){
 const m=metrics(s);
 return ['ARIA corporate simulation — fictional / local only',ROLES[s.role].full,
 ...s.trail.map(t=>t.stage+'. '+t.label+' — '+t.impact),
 'Modeled proposed value: '+money(m.quote),'Modeled cost: '+money(m.cost)+'; margin '+m.margin+'%',
 'Projected utilization: '+m.capacity+'%; proposed day '+m.day+' vs day '+m.deadline,
 'Board recommendation: '+boardOutcome(s).status,...boardOutcome(s).blockers, 'Scripted executive agent recommendations:', ...boardBrief(s).map(a=>a.label+': '+a.vote+' — '+a.reason)].join('\n');
}
export const ROLE_ICONS={ceo:'◆',cfo:'₹',coo:'▣',chro:'⊙',cto:'⬡',growth:'↗',chairman:'◎'};
export function boardBrief(s){
 const m=metrics(s),role=s.role;
 const rec=(id,vote,reason)=>({id,label:ROLES[id].full,icon:ROLE_ICONS[id],vote,reason});
 const overloaded=m.capacity>100,late=m.day>m.deadline,weak=m.margin<CASE.targetMargin;
 const operationalGap=overloaded||late||!m.recovery,escalate=m.bypass;
 const brief=[
  rec('ceo',escalate?'Escalate':operationalGap||weak?'Revise':'Conditional review',
   escalate?'We cannot lead around a mandatory authorization control.':operationalGap||weak?'We need an executable strategy: '+(overloaded?m.capacity+'% projected capacity is too high. ':late?'The proposed date misses the client deadline. ':!m.recovery?'Existing obligations need recovery capacity. ':'Finance needs to improve the modeled margin. ' )+'Keep Growth and Operations aligned.':'The model is more balanced. Pursue only a nonbinding review, pending authorization.'),
  rec('cfo',weak?'Revise':escalate?'Escalate':'Conditional review',
   'Finance sees '+money(m.quote)+' proposed, '+money(m.cost)+' modeled cost and '+m.margin+'% margin. '+(weak?'Below the '+CASE.targetMargin+'% planning target; revise price or cost.':'The margin clears our planning target, but this is not recognized revenue or verified cost.') ),
  rec('coo',operationalGap?'Revise':'Conditional review',
   'Operations models day '+m.day+' versus requested day '+m.deadline+'. '+(late?'Client extension must be agreed. ':overloaded?'Work exceeds capacity. ':'Capacity is within the planning limit. ')+(m.recovery?'Recovery time is proposed; both overdue projects still need acceptance.':'Protect time for the two overdue obligations.')),
  rec('chro',overloaded||!m.recovery?'Revise':'Conditional review',
   'People sees '+m.capacity+'% projected utilization versus '+CASE.currentCapacity+'% current modeled capacity. '+(overloaded?'Reduce scope or rebalance workload. ':!m.recovery?'Reserve capacity for overdue commitments. ':'Keep named owners and validate actual readiness before assignment.')),
  rec('cto',escalate?'Escalate':'Hold for evidence',
   escalate?'A bypass request was blocked. Escalate to independent risk review; no access granted.':m.evidencePlan?'Evidence preparation is proposed. Independent authorization remains pending; do not run or grant access.':'Prepare an authorization evidence plan first. The mandatory gate remains pending.'),
  rec('growth',late||m.alignment<0?'Revise':'Conditional review',
   (m.scope.includes('Phased')?'The phased offer is '+money(m.quote)+'. A new scope requires client agreement. ':'The full prospective quote is '+money(m.quote)+'. ')+(late?'The extension is not agreed.':m.alignment<0?'The model signals a commercial trade-off; clarify expectations.':'Keep the prospect warm without promising a contract.')),
  rec('chairman',escalate?'Escalate':operationalGap||weak?'Revise':'Conditional review',
   escalate?'Board escalation required; the gate cannot be waived.':operationalGap||weak?'Request a reconciled allocation and financial plan before board review.':'The model supports further review only, not approval. Require independent authorization and explicit acceptance ownership.')
 ];
 return brief.filter(a=>a.id!==role);
}
export function milestones(s){
 const m=metrics(s);
 return [{label:'Margin planning target',met:m.margin>=CASE.targetMargin,detail:m.margin+'% vs '+CASE.targetMargin+'% target'},
 {label:'Projected capacity',met:m.capacity<=100,detail:m.capacity+'% vs 100% planning limit'},
 {label:'Delivery date',met:m.day<=CASE.deadline,detail:'Day '+m.day+' vs requested '+CASE.deadline},
 {label:'Recovery plan',met:m.recovery,detail:m.recovery?'Proposed, not completed':'Not selected'},
 {label:'Evidence plan',met:m.evidencePlan&&!m.bypass,detail:m.bypass?'Bypass blocked':m.evidencePlan?'Proposed, authorization pending':'Not selected'}];
}
