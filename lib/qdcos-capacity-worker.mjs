import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {planIndustrialWorkloads} from './qdcos-industrial-preflight.mjs';
const keys=['memoryMiB','diskMiB','cpuSlots'];
const resources=value=>Object.fromEntries(keys.map(k=>[k,value?.[k]]));
function normalize(input){
 if(!Array.isArray(input?.workloads)||input.workloads.length>100)throw Error('Invalid workload input');
 const data={available:resources(input.available),reserve:resources(input.reserve),energyBudgetWh:input.energyBudgetWh,workloads:input.workloads.map(w=>({id:w?.id,kind:w?.kind,priority:w?.priority,estimatedWh:w?.estimatedWh,resources:resources(w?.resources)}))};
 // Validate before launching. Only this fixed operation is permitted.
 planIndustrialWorkloads(data);
 return data;
}
if(!isMainThread){
 try{parentPort.postMessage({ok:true,report:planIndustrialWorkloads(workerData)});}
 catch{parentPort.postMessage({ok:false});}
}
export async function runCapacityWorker(input,{timeoutMs=5000}={}){
 if(!isMainThread||!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>30000)throw Error('Invalid worker options');
 const data=normalize(input);
 const worker=new Worker(new URL(import.meta.url),{workerData:data,env:{},execArgv:[],resourceLimits:{maxOldGenerationSizeMb:32,maxYoungGenerationSizeMb:8,stackSizeMb:2}});
 let timer;
 try{
  return await new Promise((resolve,reject)=>{
   timer=setTimeout(()=>reject(Error('Capacity worker timeout')),timeoutMs);
   worker.once('error',reject);
   worker.once('exit',()=>reject(Error('Capacity worker exited without result')));
   worker.once('message',reply=>{
    if(reply?.ok!==true){reject(Error('Capacity worker failed'));return;}
    const expected=planIndustrialWorkloads(data);
    if(JSON.stringify(reply.report)!==JSON.stringify(expected)){reject(Error('Capacity report mismatch'));return;}
    resolve({task:'capacity-analysis',report:reply.report,workerResultVerified:true,physicalExecutionAuthorized:false});
   });
  });
 }finally{clearTimeout(timer);await worker.terminate();}
}
