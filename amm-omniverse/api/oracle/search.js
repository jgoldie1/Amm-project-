const clean=(v,n=400)=>String(v||'').trim().slice(0,n)
const backend=()=>String(process.env.AMM_BACKEND_URL||process.env.VITE_API_URL||'').trim().replace(/\/$/,'')
const verified=new Set(['verified','confirmed','official'])
function safeSource(value){
 try{const u=new URL(String(value||''));return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}
}
async function readJson(url,fetcher){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),8000)
 try{
  const r=await fetcher(url,{headers:{accept:'application/json'},cache:'no-store',signal:controller.signal,redirect:'error'})
  if(!r.ok)throw new Error('UPSTREAM_HTTP_ERROR')
  if(!String(r.headers.get('content-type')||'').includes('application/json'))throw new Error('UPSTREAM_NOT_JSON')
  return await r.json()
 }finally{clearTimeout(timer)}
}
function tokens(q){return [...new Set(clean(q,300).toLowerCase().split(/[^a-z0-9]+/).filter(x=>x.length>2))].slice(0,12)}
export function rankPublishedItems(rows,q,now=Date.now()){
 const words=tokens(q)
 if(!words.length)return []
 return rows.filter(item=>item&&item.live===true&&verified.has(item.verificationStatus||item.verification)&&item.privacyMode==='public'&&Number.isFinite(Date.parse(item.reviewedAt))&&Date.parse(item.reviewedAt)<=now&&Number.isFinite(Date.parse(item.expiresAt))&&Date.parse(item.expiresAt)>now)
 .map(item=>{
  const hay=[item.headline,item.summary,item.region,item.sourceName,item.lane,item.desk].map(x=>String(x||'').toLowerCase()).join(' ')
  const hits=words.reduce((n,w)=>n+(hay.includes(w)?1:0),0)
  const url=safeSource(item.sourceUrl||item.canonicalUrl||item.url)
  return {item,hits,url}
 }).filter(x=>x.hits>0&&x.url).sort((a,b)=>b.hits-a.hits||String(a.item.id).localeCompare(String(b.item.id))).slice(0,12).map(({item,hits,url})=>({
  id:clean(item.id,100),headline:clean(item.headline,240),summary:clean(item.summary,1200),region:clean(item.region,120),sourceName:clean(item.sourceName,160),sourceUrl:url,publishedAt:item.publishedAt||null,verification:item.verificationStatus||item.verification,live:true,score:hits
 }))
}
export async function queryOracle(q,{base=backend(),fetcher=fetch}={}){
 const empty={ok:true,source:'oracle-index',query:q,results:[],publicationAuthorized:false}
 let u
 try{u=new URL(base)}catch{}
 if(!u||!['http:','https:'].includes(u.protocol)||u.username||u.password||u.search||u.hash||u.hostname==='your-amm-backend.example.com')return {...empty,configured:false,degraded:true,indexStatus:'BACKEND_NOT_CONFIGURED',crawler:{configured:false,status:'BACKEND_NOT_CONFIGURED',publishAuthority:false}}
 const [index,crawl]=await Promise.allSettled([readJson(base+'/api/omni-news/items?live=true',fetcher),readJson(base+'/api/quantum-crawler/status',fetcher)])
 const data=index.status==='fulfilled'?index.value:null
 const rows=Array.isArray(data)?data:Array.isArray(data?.items)?data.items:null
 const crawler=crawl.status==='fulfilled'?crawl.value:null
 const status=['DISABLED','ENABLED_GATED'].includes(crawler?.status)?crawler.status:'UNAVAILABLE'
 const results=rows?rankPublishedItems(rows,q):[]
 return {...empty,configured:true,degraded:!rows||status==='UNAVAILABLE',indexStatus:!rows?'UNAVAILABLE':results.length?'MATCHES_FOUND':'NO_PUBLISHED_MATCHES',results,crawler:{configured:true,status,mode:status==='UNAVAILABLE'?null:'metadata-first',publishAuthority:false}}
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 if(!['GET','POST'].includes(req.method))return res.status(405).json({ok:false,error:'Method not allowed'})
 const q=clean(req.method==='GET'?req.query?.q:req.body?.q,300)
 if(!q)return res.status(400).json({ok:false,error:'q is required'})
 return res.status(200).json(await queryOracle(q))
}
