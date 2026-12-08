// VQuantum: bounded per-process admission. NOT a distributed rate limiter.
export function createAiAdmission({now=Date.now,windowMs=60000,globalLimit=60,anonymousLimit=6,userLimit=12,maxConcurrent=6,userConcurrent=2,maxKeys=256}={}){
 let global={count:0,until:0},inflight=0;
 const buckets=new Map();
 function acquire(userId){
  const t=now(),key=userId?'user:'+String(userId):'anonymous';
  if(t>=global.until)global={count:0,until:t+windowMs};
  for(const [k,b] of buckets)if(t>=b.until&&b.active===0)buckets.delete(k);
  let b=buckets.get(key);
  if(!b){if(buckets.size>=maxKeys)return {ok:false,retryAfter:1};b={count:0,until:t+windowMs,active:0};buckets.set(key,b);}
  if(t>=b.until){b.count=0;b.until=t+windowMs;}
  const limit=userId?userLimit:anonymousLimit;
  if(global.count>=globalLimit||b.count>=limit)return {ok:false,retryAfter:Math.max(1,Math.ceil(Math.max(global.count>=globalLimit?global.until-t:0,b.count>=limit?b.until-t:0)/1000))};
  if(inflight>=maxConcurrent||b.active>=(userId?userConcurrent:1))return {ok:false,retryAfter:1};
  global.count++;b.count++;inflight++;b.active++;
  let released=false;
  return {ok:true,release(){if(released)return;released=true;inflight--;b.active--;}};
 }
 return {acquire};
}
export const aiAdmission=createAiAdmission();
export function boundedAiBody(body){
 if(!body||typeof body!=='object'||Array.isArray(body)||typeof body.question!=='string')return false;
 try{return Buffer.byteLength(JSON.stringify(body),'utf8')<=96*1024&&body.question.length<=12000;}catch{return false;}
}
// Call an internal handler directly; never derive a network destination from user headers.
export async function invokeAiAnswer(handler,{authorization,body}){
 let status=200,data,headers={};
 await handler({method:'POST',headers:authorization?{authorization}:{},body},{
  setHeader(k,v){headers[k.toLowerCase()]=v;return this;},
  status(n){status=n;return this;},
  json(value){data=value;return this;}
 });
 return {status,data,headers};
}
