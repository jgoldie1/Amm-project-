import {searchLocalWorldCatalog} from '../_lib/oracle-local-world-index.js'

const clean=(v,n=400)=>String(v||'').trim().slice(0,n)
function backend(){
 const raw=String(process.env.AMM_BACKEND_URL||process.env.VITE_API_URL||'').trim()
 try{const u=new URL(raw);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.search||u.hash||u.hostname==='your-amm-backend.example.com')return null;return u.href.replace(/\/$/,'')}catch{return null}
}
async function readJson(url){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),8000)
 try{
  const r=await fetch(url,{headers:{accept:'application/json'},cache:'no-store',signal:controller.signal,redirect:'error'})
  if(!r.ok)throw new Error('BACKEND_HTTP_ERROR')
  const type=r.headers.get('content-type')||''
  if(!type.includes('application/json'))throw new Error('BACKEND_NOT_JSON')
  return await r.json()
 }finally{clearTimeout(timer)}
}
function tokens(q){return [...new Set(clean(q,300).toLowerCase().split(/[^a-z0-9]+/).filter(x=>x.length>2))].slice(0,12)}
function score(item,words){
 const hay=[item.headline,item.summary,item.region,item.sourceName,item.lane,item.desk].map(x=>String(x||'').toLowerCase()).join(' ')
 const matches=words.reduce((n,w)=>n+(hay.includes(w)?1:0),0)
 if(!matches)return 0
 return matches+(item.live?1:0)+((item.verificationStatus==='official'||item.verification==='official')?2:0)
}
function publicRow(item){
 return item&&item.live===true&&['verified','confirmed','official'].includes(item.verificationStatus||item.verification)&&['public','aggregated'].includes(item.privacyMode||item.privacy)
}
export async function searchOracle(q,{base=backend(),read=readJson}={}){
 const words=tokens(q)
 const localResults=searchLocalWorldCatalog(words)
 if(!base)return {ok:true,configured:false,degraded:true,source:'oracle-index',query:q,results:localResults,localResults,indexStatus:'BACKEND_NOT_CONFIGURED',crawler:{configured:false,status:'BACKEND_NOT_CONFIGURED',publishAuthority:false},liveAuthority:false}
 const [items,crawler]=await Promise.allSettled([
  read(base+'/api/omni-news/items?live=true'),read(base+'/api/quantum-crawler/status')
 ])
 const payload=items.status==='fulfilled'?items.value:null
 const rows=Array.isArray(payload)?payload:Array.isArray(payload?.items)?payload.items:null
 const indexStatus=rows===null?'UNAVAILABLE':'AVAILABLE'
 const crawlerData=crawler.status==='fulfilled'&&crawler.value&&typeof crawler.value.status==='string'?crawler.value:null
 const results=(rows||[]).filter(publicRow).map(item=>({item,score:score(item,words)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,12).map(({item,score})=>({
 id:item.id,headline:clean(item.headline,240),summary:clean(item.summary,1200),region:clean(item.region,120),sourceName:clean(item.sourceName,160),sourceUrl:item.sourceUrl||item.canonicalUrl||null,publishedAt:item.publishedAt||null,verification:item.verificationStatus||item.verification,live:true,score,sourceKind:'reviewed-oracle-index'
 }))
 return {ok:true,configured:true,degraded:indexStatus!=='AVAILABLE'||!crawlerData,source:'oracle-index',query:q,results:results.length?results:localResults,localResults,indexStatus,crawler:{configured:true,status:crawlerData?.status||'UNAVAILABLE',mode:crawlerData?.mode||null,publishAuthority:false},liveAuthority:false}
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 if(!['GET','POST'].includes(req.method))return res.status(405).json({ok:false,error:'Method not allowed'})
 const q=clean(req.method==='GET'?req.query?.q:req.body?.q,300)
 if(!q)return res.status(400).json({ok:false,error:'q is required'})
 return res.status(200).json(await searchOracle(q))
}
