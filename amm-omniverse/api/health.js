export default async function health(req,res) {
  res.setHeader('Cache-Control','no-store')
  if(req.method !== 'GET') return res.status(405).json({ok:false})
  try {
    const response=await fetch('https://amm-project-d3zu.onrender.com/api/health',{
      redirect:'error',signal:AbortSignal.timeout(5000),headers:{accept:'application/json'}
    })
    if(!response.ok || !/^application\/json\b/i.test(response.headers.get('content-type')||'')) throw Error()
    const data=await response.json()
    if(data.ok!==true || data.service!=='TryAMM Creator Live + Music') throw Error()
    return res.status(200).json({ok:true,service:data.service,
      version:typeof data.version==='string'?data.version:'unknown',
      commit:/^[a-f0-9]{40}$/.test(data.commit||'')?data.commit:null,
      stripeConfigured:data.stripeConfigured===true})
  } catch {
    return res.status(503).json({ok:false,error:'TRYAMM unavailable or waking up. Retry shortly.'})
  }
}
