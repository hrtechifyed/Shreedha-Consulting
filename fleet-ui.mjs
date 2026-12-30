import {defaults,rates,simulate} from './fleet.mjs';
const el=k=>document.getElementById('f-'+k);
const c={...defaults}, plan={};
const fmt=(n,d=0,locale='en-US')=>n.toLocaleString(locale,{maximumFractionDigits:d});
const cash=n=>'₹'+fmt(n*c.fx,n<1?4:2,'en-IN')+' / $'+fmt(n,n<1?5:2);
const fields={
 core:[['people','Employees',100,50000,100],['agents','AI agents',10,5000,10],['managed','Enterprise-managed %',0,100],['asks','Daily asks per employee',0,100],['automated','Monthly customer and system asks',0,10000000,10000]],
 work:[['mix','Primary share % · remainder on Luna',0,100],['calls','LLM calls per ask',1,10],['input','Input tokens per call',100,20000,100],['output','Output tokens per call',100,5000,100],['days','Operating days',1,31],['capacity','Daily asks per active agent',10,1000,10],['success','Task success %',0,100],['dormant','Idle share %',0,80],['repeats','Avoidable repeats per 100 asks',0,50],['shift','Eligible primary calls to reroute %',0,100]],
 fin:[['fx','INR per USD',50,150],['budget','Monthly budget',0,50000000,50000],['seat','Monthly licence per agent',0,100],['fixed','Shared monthly infrastructure & tools',0,50000,100],['migration','One-time transition cost',0,100000,100]]
};
const filters={
 All:()=>true,Enterprise:a=>a.scope==='Enterprise',Individual:a=>a.scope==='Individual',
 Shared:a=>a.scope==='Shared across teams','Unknown owner':a=>!a.owner,
 'Employee-built, centrally managed':a=>a.creator==='Employee'&&a.scope==='Enterprise',
 'Possible overlap':a=>!!a.peer,'Over capacity':a=>a.load>1,Idle:a=>a.idle
};
const actions={balance:'Balance work within each department',retire:'Retire idle individual agents with owners',dedupe:'Suppress verified repeat requests',route:'Route selected Support and Operations calls to Luna'};
let offset=0, report='';
for(const [group,list] of Object.entries(fields)){
 el(group).innerHTML=list.map(([key,title,min,max,step=1])=>'<label>'+title+' <b id="f-v-'+key+'"></b><input type="range" id="f-'+key+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>').join('');
}
el('filter').innerHTML=Object.keys(filters).map(k=>'<option>'+k+'</option>').join('');
el('plan').innerHTML=Object.entries(actions).map(([k,label])=>'<label class="f-check"><input type="checkbox" id="f-'+k+'">'+label+'<small id="f-note-'+k+'"></small></label>').join('');
const line=(label,value)=>'<div class="f-row"><span>'+label+'</span><strong>'+value+'</strong></div>';
const lines=data=>data.map(([label,value])=>line(label,value)).join('');
const cost=x=>x.unit===null?'No successful tasks':cash(x.unit);
function inventory(rows){
 const visible=rows.filter(filters[el('filter').value]);
 if(offset>=visible.length)offset=0;
 el('prev').disabled=!offset;el('next').disabled=offset+4>=visible.length;
 el('range').textContent=visible.length?(offset+1)+'–'+Math.min(offset+4,visible.length)+' of '+fmt(visible.length):'No matching agents';
 el('list').innerHTML=visible.slice(offset,offset+4).map(r=>'<article><strong>'+r.id+' · '+r.task+'</strong><p>'+r.scope+' · '+r.teams+' team(s)<br>Created by '+r.creator.toLowerCase()+' · Owner: '+(r.owner||'unverified')+'<br>'+r.source+' · '+fmt(r.calls)+' calls · '+fmt(100*r.load,1)+'% load</p><b>'+cash(r.cost)+'</b><p>'+(r.peer?'Compare with '+r.peer+' for repeated work. ':'')+(!r.owner?'Verify ownership. ':r.idle?'Check dependencies before retirement. ':r.load>1?'Rebalance demand. ':'Monitor service quality. ')+'</p></article>').join('');
}
function render(){
 const assumptions=Object.values(fields).flat().map(([k,title])=>{
   const value=k==='budget'?cash(c.budget/c.fx):['seat','fixed','migration'].includes(k)?cash(c[k]):k==='fx'?'₹'+c.fx+' / $1':fmt(c[k]);
   el('v-'+k).textContent=value;
   return title+' · '+value;
 });
 const a=simulate(c),b=simulate(c,plan),rows=a.rows;
 const budget=c.budget/c.fx,delta=a.total-b.total;
 const count=k=>rows.filter(filters[k]).length;
 const pressure=count('Over capacity'),pairs=count('Possible overlap')/2;
 const bill=[['Estimated monthly operating cost',cash(a.total)],['Monthly budget',cash(budget)],[a.total>budget?'Over budget':'Budget remaining',cash(Math.abs(a.total-budget))],
 ['Business asks',fmt(c.people)+' × '+c.asks+' × '+c.days+' + '+fmt(c.automated)+' = '+fmt(a.demand)],['Assumed repeat asks',fmt(a.demand*c.repeats/100)],['Monthly LLM calls',fmt(a.calls)],['Agents over capacity',fmt(pressure)],['Possible overlap',pairs+' pairs'],['Cost per successful task',cost(a)]];
 el('bill').innerHTML='<p>'+bill[0][0]+'</p><strong class="f-value">'+bill[0][1]+'</strong>'+lines(bill.slice(1));
 const teams=[...new Set(rows.map(r=>r.team))].map(t=>[t,rows.filter(r=>r.team===t).reduce((n,r)=>n+r.cost,0)]).sort((x,y)=>y[1]-x[1]);
 el('chart').innerHTML='<h4>Monthly cost by team</h4>'+teams.map(([team,value])=>line(team,cash(value))+'<div class="f-track"><div style="width:'+100*value/(teams[0][1]||1)+'%"></div></div>').join('')+'<small>Excludes shared overhead. Bars scale to the largest team.</small>';
 const breakdown=[['Business asks',fmt(a.demand)],['Input tokens',fmt(a.input)],['Output tokens',fmt(a.output)],['LLM usage',cash(a.tokens)],['Licences',cash(a.subscriptions)],['Shared costs',cash(c.fixed)],['Annual run rate',cash(a.total*12)]];
 el('lines').innerHTML=lines(breakdown);
 const prices=rates.map(([i,o],j)=>[el('model').options[j].text,cash(i)+' input · '+cash(o)+' output']);
 el('prices').innerHTML=lines(prices);
 el('insight').textContent=count('Employee-built, centrally managed')+' employee-built agents have enterprise owners. '+count('Unknown owner')+' lack owner evidence. '+pairs+' pairs share a task, queue and reach. Compare their outputs before treating them as duplicates.';
 const counts=['Enterprise','Individual','Shared','Unknown owner'].map(k=>[k,count(k)]);
 el('counts').innerHTML=counts.map(([k,n])=>'<span>'+k+' <b>'+fmt(n)+'</b></span>').join('');
 inventory(rows);
 const notes={
 balance:pressure+' agents exceed capacity. Preserve team demand and check access before moving tasks.',
 retire:rows.filter(r=>r.idle&&r.scope==='Individual').length+' eligible. '+(c.seat?'Only paid licences generate savings.':'Licences are free here, so retirement saves no money.'),
 dedupe:pairs+' candidate pairs share task, queue and reach. Independent of pair count, the assumed '+c.repeats+'% extra asks are removed. Validate with request IDs first.',
 route:'Test '+c.shift+'% of eligible primary calls. Validate quality first. '+(c.model===2||!c.mix?'Already on Luna.':'')
 };
 for(const k in notes)el('note-'+k).textContent=notes[k];
 const active=Object.keys(actions).filter(k=>plan[k]);
 const transition=active.length?c.migration:0,net=delta*12-transition;
 const results=[
 ['Monthly cost',cash(a.total),cash(b.total)],['Annual operating cost',cash(a.total*12),cash(b.total*12)],
 ['Agents',fmt(c.agents),fmt(c.agents-b.retired)],['Above capacity',fmt(pressure),fmt(b.rows.filter(r=>r.load>1).length)],
 ['Successful tasks / month',fmt(a.completed),fmt(b.completed)],['Cost per success',cost(a),cost(b)]
 ].map(([label,before,after])=>[label,before+' → '+after]);
 results.push([delta>=0?'Monthly savings':'Monthly increase',cash(Math.abs(delta))],[b.total>budget?'Still over budget':'Budget remaining',cash(Math.abs(b.total-budget))],['Transition cost',cash(transition)],['First-year ROI',transition?fmt(net/transition*100,1)+'%':'No upfront investment']);
 const headline=active.length?'First-year net '+(net<0?'increase in cost':'savings'):'Select a change to compare';
 const risk=fmt(b.avoided)+' repeated asks removed · '+fmt(b.shifted*c.calls)+' calls shifted. '+(b.excess>0?fmt(b.excess)+' asks beyond capacity. Review service risk.':'Demand fits modeled capacity.');
 el('result').innerHTML='<p>'+headline+'</p><strong class="f-value">'+cash(Math.abs(net))+'</strong>'+lines(results)+'<p>'+risk+'</p>';
 report=['ARIA | Synthetic workforce scenario',el('industry').selectedOptions[0].textContent,el('model').selectedOptions[0].textContent+' + Luna',
 ...assumptions,'Prices per million tokens',...[...prices,...bill,...breakdown,...counts,...teams.map(([t,v])=>[t,cash(v)])].map(r=>r.join(': ')),
 ...active.map(k=>actions[k]+' — '+notes[k]),'Baseline → scenario',headline+' '+cash(Math.abs(net)),...results.map(r=>r.join(': ')),risk,
 'Synthetic estimates. No actual invoice, quality verification or agent changes.'].join('\n');
}
function reset(){
 Object.assign(c,defaults);
 for(const k in c){if(el(k).tagName==='SELECT')el(k).selectedIndex=c[k];else el(k).value=c[k]}
 for(const k in actions){plan[k]=false;el(k).checked=false}
 el('filter').selectedIndex=0;offset=0;render();
}
for(const k in c)el(k).oninput=()=>{c[k]=el(k).tagName==='SELECT'?el(k).selectedIndex:Number(el(k).value);offset=0;render()};
for(const k in actions)el(k).onchange=()=>{plan[k]=el(k).checked;render()};
el('filter').onchange=()=>{offset=0;render()};
el('prev').onclick=()=>{offset-=4;render()};
el('next').onclick=()=>{offset+=4;render()};
el('reset').onclick=reset;
el('source').onclick=()=>{el('method').open=true};
el('export').onclick=()=>{
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));
 link.download='ARIA-founder-scenario.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
reset();
