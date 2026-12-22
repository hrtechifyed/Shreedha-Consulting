// Illustrative agent workforce economics; no network I/O.
export function calculateRoi({tasks,quality,minutes,rate,realisation,operate,review,setup}){
 const fields={tasks:[1,1e6],quality:[0,100],minutes:[0,1440],rate:[0,1e6],realisation:[0,100],operate:[0,1e9],review:[0,1e9],setup:[0,1e9]};
 const values={tasks,quality,minutes,rate,realisation,operate,review,setup};
 for(const [name,[min,max]] of Object.entries(fields)){const v=values[name];if(!Number.isFinite(v)||v<min||v>max)throw Error('Invalid assumption: '+name);}
 if(!Number.isInteger(tasks))throw Error('Task count must be a whole number.');
 const accepted=tasks*quality/100,hours=accepted*minutes/60,gross=hours*rate,realised=gross*realisation/100,cost=operate+review+setup,net=realised-cost;
 return {accepted,hours,gross,realised,cost,net,roi:cost===0?null:net/cost*100};
}
