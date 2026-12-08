// Fixed, read-only supplier endpoints. Never return provider profile data or credentials.
export async function checkPrintProvider(provider,{env=process.env,fetcher=fetch}={}){
 const configs={
  printful:{key:'PRINTFUL_API_TOKEN',url:'https://api.printful.com/store',headers:k=>({Authorization:'Bearer '+k})},
  bookvault:{key:'BOOKVAULT_API_KEY',url:'https://api.bookvault.app/v4/account',headers:k=>({'x-bookvault-api-key':k})}
 }
 if(!Object.hasOwn(configs,provider))throw new Error('Unknown print provider')
 const config=configs[provider],key=String(env[config.key]||'').trim()
 const result={provider,configured:Boolean(key),authenticated:false,liveFulfillment:false}
 if(!key)return {...result,status:'credential-required'}
 try{
  const response=await fetcher(config.url,{method:'GET',headers:{Accept:'application/json',...config.headers(key)},redirect:'error',signal:AbortSignal.timeout(10000),cache:'no-store'})
  if(!response.ok){await response.body?.cancel();return {...result,status:response.status===401?'invalid-credential':response.status===403?'insufficient-scope':response.status===429?'rate-limited':'provider-unavailable',httpStatus:response.status}}
  const data=await response.json()
  const valid=provider==='printful'?data?.code===200&&Boolean(data?.result&&typeof data.result==='object'):Boolean(data?.details&&typeof data.details==='object')
  return {...result,authenticated:valid,status:valid?'authenticated-read-only':'unexpected-response',httpStatus:response.status}
 }catch{return {...result,status:'provider-unavailable'}}
}
