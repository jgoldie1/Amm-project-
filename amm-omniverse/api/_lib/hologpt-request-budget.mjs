// Per-request admission, not provider billing enforcement or cross-user rate limiting.
export function createHoloGPTRequestBudget({maxAttempts=4,maxElapsedMs=25000,clock=()=>performance.now()}={}){
 if(!Number.isInteger(maxAttempts)||maxAttempts<1||maxAttempts>8||!Number.isInteger(maxElapsedMs)||maxElapsedMs<1000||maxElapsedMs>60000)throw Error('Invalid provider budget')
 const started=clock()
 if(!Number.isFinite(started))throw Error('Invalid provider clock')
 let attempts=0
 const remaining=()=>Math.max(0,Math.floor(maxElapsedMs-(clock()-started)))
 return Object.freeze({
  canAttempt(){return attempts<maxAttempts&&remaining()>0},
  reserve(requestTimeoutMs){
   if(!Number.isFinite(requestTimeoutMs)||requestTimeoutMs<1)throw Error('Invalid provider timeout')
   if(attempts>=maxAttempts||remaining()<1)throw Error('Provider request budget exhausted')
   attempts++
   return Math.max(1,Math.min(Math.floor(requestTimeoutMs),remaining()))
  },
  snapshot(){return {attempts,maxAttempts,remainingMs:remaining(),billingVerified:false,globalQuotaEnforced:false}}
 })
}
export function safeProviderFailure(error){
 const status=Number(error?.status)
 if(status===429)return 'RATE_LIMITED'
 if(status===401||status===403)return 'PROVIDER_AUTH_FAILED'
 if(error?.name==='AbortError'||error?.name==='TimeoutError'||status===504)return 'PROVIDER_TIMEOUT'
 return 'PROVIDER_UNAVAILABLE'
}
