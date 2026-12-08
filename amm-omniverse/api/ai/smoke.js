import answerHandler from './answer.js';
import {invokeAiAnswer} from '../_lib/vquantum-ai-admission.js';
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='GET')return res.status(405).json({ok:false,error:'Method not allowed'});
  const started=Date.now();
  try{
    const response=await invokeAiAnswer(answerHandler,{body:{question:'In two or three sentences, explain what HoloGPT does inside TRYAMM and identify yourself as HoloGPT.',history:[]}});
    const data=response.data||{};
    if(response.headers['retry-after'])res.setHeader('Retry-After',response.headers['retry-after']);
    const answer=String(data?.answer||'').trim();
    const ok=response.status===200&&data?.ok===true&&data?.degraded!==true&&answer.length>=40;
    return res.status(ok?200:response.status===429?429:503).json({
      ok,
      service:'HoloGPT full-response smoke',
      provider:data?.provider||null,
      model:data?.model||null,
      degraded:data?.degraded===true,
      answerLength:answer.length,
      latencyMs:Date.now()-started,
      authenticated:data?.authenticated===true,
      providerErrors:Array.isArray(data?.providerErrors)?data.providerErrors.slice(0,10):[],
      time:new Date().toISOString(),
      failure:ok?null:(data?.providerError||data?.error||'No verified generative response')
    });
  }catch{
    return res.status(503).json({ok:false,service:'HoloGPT full-response smoke',provider:null,degraded:true,answerLength:0,latencyMs:Date.now()-started,providerErrors:[],failure:'AI smoke unavailable',time:new Date().toISOString()});
  }
}
