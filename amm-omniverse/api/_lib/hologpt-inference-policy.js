// Server-side inference policy. Private mode is exclusive, not a preference.
export function inferencePolicy(env=process.env){
 const mode=String(env.HOLOGPT_INFERENCE_MODE||'hybrid').trim().toLowerCase();
 if(mode==='hybrid')return {mode,configured:true,cloudFallback:true};
 if(mode!=='local-only')return {mode:'invalid',configured:false,cloudFallback:false};
 const invalid=()=>({mode,configured:false,cloudFallback:false});
 const model=String(env.HOLOGPT_SELFHOST_MODEL||'').trim();
 const key=String(env.HOLOGPT_SELFHOST_API_KEY||'').trim();
 if(!model||model.length>200||/cloud/i.test(model))return invalid();
 let url;
 try{url=new URL(String(env.HOLOGPT_SELFHOST_BASE||'').trim());}catch{return invalid();}
 if(url.username||url.password||url.search||url.hash||!['/','/v1','/v1/'].includes(url.pathname))return invalid();
 const loopback=['127.0.0.1','localhost','[::1]'].includes(url.hostname);
 if(loopback?!['http:','https:'].includes(url.protocol):url.protocol!=='https:'||!key)return invalid();
 url.pathname='/v1/chat/completions';
 return {mode,configured:true,cloudFallback:false,endpoint:url.href,model,key,loopback};
}
export async function runPrivateInference({policy,messages,fetchImpl=fetch,timeoutMs=25000}){
 if(policy?.mode!=='local-only'||policy.configured!==true)throw Error('Private inference unavailable');
 const timeout=Number.isFinite(timeoutMs)?Math.max(1000,Math.min(60000,timeoutMs)):25000;
 const response=await fetchImpl(policy.endpoint,{method:'POST',redirect:'error',signal:AbortSignal.timeout(timeout),headers:{'Content-Type':'application/json',...(policy.key?{Authorization:'Bearer '+policy.key}:{})},body:JSON.stringify({model:policy.model,messages,max_tokens:2200,temperature:.35,stream:false})});
 if(!response.ok)throw Error('Private inference unavailable');
 const body=await response.json();
 const answer=body?.choices?.[0]?.message?.content;
 if(typeof answer!=='string'||!answer.trim())throw Error('Private inference returned no response');
 return {answer:answer.trim().slice(0,20000),provider:'hologpt-selfhost',model:policy.model};
}
