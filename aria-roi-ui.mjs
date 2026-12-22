import {calculateRoi} from './aria-roi.mjs';
const form=document.getElementById('roi-form'),result=document.getElementById('roi-result'),error=document.getElementById('roi-error');
const ids=['tasks','quality','minutes','rate','realisation','operate','review','setup'];
const number=n=>n.toLocaleString('en-IN',{maximumFractionDigits:1}),money=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:0}),usd=n=>'US$'+(n/92).toLocaleString('en-US',{maximumFractionDigits:0});
function render(){
 result.replaceChildren();error.textContent='';
 try{
  if(!form.checkValidity())throw Error('Complete all assumptions within their stated bounds.');
  const r=calculateRoi(Object.fromEntries(ids.map(id=>[id,document.getElementById(id).valueAsNumber])));
  for(const [name,value,sub] of [['Expected accepted outputs',number(r.accepted),'Expected volume, not measured'],['Productive hours released',number(r.hours),'Not necessarily cash saving'],['Gross potential value',money(r.gross),usd(r.gross)],['Realized value assumption',money(r.realised),usd(r.realised)],['Total cost',money(r.cost),usd(r.cost)],['Net economic value',money(r.net),usd(r.net)],['Estimated ROI',r.roi===null?'Not defined':number(r.roi)+'%',r.roi===null?'Zero cost denominator':'Conditional, not guaranteed']]){
   const card=document.createElement('div');card.className='leader-card';const label=document.createElement('small'),metric=document.createElement('strong'),note=document.createElement('small');label.textContent=name;metric.className='metric';metric.textContent=value;note.textContent=sub;card.append(label,metric,note);result.append(card);
  }
 }catch(e){error.textContent=e.message;}
}
form.addEventListener('submit',e=>{e.preventDefault();render()});form.addEventListener('input',render);render();
