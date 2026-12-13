import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {createHash} from 'node:crypto';
import {compilePropertyProject} from '../amm-omniverse/src/lib/quantum-property-project.mjs';
import {exportPropertyGLB} from '../amm-omniverse/src/lib/quantum-property-glb.mjs';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
function normalize(options={}){
 const input={type:options.type??'apartment',title:options.title??'Chicago-inspired concept',westFloors:options.westFloors??4,eastFloors:options.eastFloors??5,showTransit:options.showTransit??true};
 compilePropertyProject(input);return input;
}
function build(input){
 const bytes=Buffer.from(exportPropertyGLB(compilePropertyProject(input)));
 if(bytes.length>98304)throw Error('Foundry artifact too large');
 return bytes;
}
if(!isMainThread){
 try{const bytes=build(workerData);parentPort.postMessage({ok:true,base64:bytes.toString('base64'),sha256:sha(bytes)});}
 catch{parentPort.postMessage({ok:false});}
}
export async function runFoundryWorker(options,{timeoutMs=5000}={}){
 if(!isMainThread||!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>30000)throw Error('Invalid worker options');
 const input=normalize(options);
 const worker=new Worker(new URL(import.meta.url),{workerData:input,env:{},execArgv:[],resourceLimits:{maxOldGenerationSizeMb:32,maxYoungGenerationSizeMb:8,stackSizeMb:2}});
 let timer;
 try{return await new Promise((resolve,reject)=>{
 timer=setTimeout(()=>reject(Error('Foundry worker timeout')),timeoutMs);
 worker.once('error',reject);
 worker.once('exit',()=>reject(Error('Foundry worker exited without artifact')));
 worker.once('message',reply=>{
 try{
 if(reply?.ok!==true||typeof reply.base64!=='string'||reply.base64.length>131072)throw Error('Foundry worker failed');
 const bytes=Buffer.from(reply.base64,'base64'),expected=build(input);
 if(!bytes.equals(expected)||sha(bytes)!==reply.sha256)throw Error('Artifact mismatch');
 resolve({task:'property-glb-v1',base64:reply.base64,sha256:reply.sha256});
 }catch(e){reject(e);}
 });
 });}finally{clearTimeout(timer);await worker.terminate();}
}
export async function runFoundryJob({store,options,workerBudget,timeoutMs=5000}={}){
 if(typeof store?.snapshot!=='function'||typeof store?.apply!=='function')throw Error('Store required');
 const input=normalize(options);
 if(!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>30000)throw Error('Invalid worker timeout');
 const id='foundry-'+sha(JSON.stringify({task:'property-glb-v1',input}));
 const job={id,kind:'foundry',priority:5,estimatedWh:1,resources:{memoryMiB:64,diskMiB:1,cpuSlots:1}};
 let state=await store.apply({type:'submit',id,job},store.snapshot().revision);
 const current=state.jobs.find(j=>j.id===id);
 if(current.state==='completed'&&current.foundryEvidence){
 const evidence=current.foundryEvidence;
 if(!Buffer.from(evidence.base64,'base64').equals(build(input)))throw Error('Stored artifact mismatch');
 return {status:'already-completed',id,evidence,publishApproved:false,gameplayVerified:false};
 }
 if(!['queued','paused'].includes(current.state))throw Error('Job not available');
 state=await store.apply({type:'start-simulation',id,available:workerBudget?.available,reserve:workerBudget?.reserve,energyBudgetWh:workerBudget?.energyBudgetWh},state.revision);
 const attempt=state.jobs.find(j=>j.id===id).attempts;
 const update=async event=>{
 const snapshot=store.snapshot(),active=snapshot.jobs.find(j=>j.id===id);
 if(active?.state!=='running'||active.attempts!==attempt)throw Error('Job ownership changed');
 return store.apply({...event,id},snapshot.revision);
 };
 try{
 const evidence=await runFoundryWorker(input,{timeoutMs});
 await update({type:'complete-foundry-artifact',evidence});
 return {status:'completed',id,evidence,publishApproved:false,gameplayVerified:false};
 }catch(e){try{await update({type:'fail'});}catch{}throw e;}
}
