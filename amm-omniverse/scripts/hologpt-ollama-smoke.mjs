// Real local inference smoke; opt-in only, no external API or automatic download.
import {pathToFileURL} from 'node:url'
const ROOT='http://127.0.0.1:11434';
export async function checkLocalOllama({model='qwen3:0.6b',fetchImpl=fetch,now=Date.now}={}){
 if(typeof model!=='string'||!/^[a-z0-9][a-z0-9._-]*:[a-z0-9][a-z0-9._-]*$/i.test(model)||/cloud/i.test(model))throw Error('Local model tag required');
 const get=async(path,options={})=>{
  const r=await fetchImpl(ROOT+path,{...options,redirect:'error',signal:AbortSignal.timeout(120000)});
  if(!r.ok)throw Error('Local Ollama request failed: '+r.status);
  return r.json();
 };
 const inventory=await get('/api/tags');
 const installed=inventory.models?.find(x=>x.name===model&&typeof x.digest==='string'&&x.digest.length>0);
 if(!installed)throw Error('Model not installed; no download attempted');
 const start=now();
 const result=await get('/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,messages:[{role:'user',content:'Reply with a short greeting.'}],max_tokens:128,stream:false})});
 const answer=result.choices?.[0]?.message?.content;
 if(typeof answer!=='string'||!answer.trim())throw Error('Empty local model response');
 return {ok:true,model,digest:installed.digest,elapsedMs:now()-start,answerLength:answer.length,productionCertified:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.env.HOLOGPT_LOCAL_SMOKE!=='1'){console.error('Explicit HOLOGPT_LOCAL_SMOKE=1 required');process.exitCode=1;}
 else try{console.log(JSON.stringify(await checkLocalOllama({model:process.env.HOLOGPT_OLLAMA_MODEL||'qwen3:0.6b'})))}catch(e){console.error(e.message);process.exitCode=1;}
}
