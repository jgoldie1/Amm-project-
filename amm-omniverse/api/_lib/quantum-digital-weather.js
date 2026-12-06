// Original TRYAMM advisory telemetry forecasting. No external services or mutations.
const METRICS=Object.freeze({
 cpuPercent:{unit:'percent',max:100,warn:75,critical:90},
 memoryPercent:{unit:'percent',max:100,warn:80,critical:95},
 storagePercent:{unit:'percent',max:100,warn:80,critical:95},
 errorPercent:{unit:'percent',max:100,warn:2,critical:5},
 latencyMs:{unit:'ms',max:600000,warn:500,critical:1500},
 trafficUtilizationPercent:{unit:'percent',max:10000,warn:75,critical:95}
})
// Supply authenticated telemetry for one service/revision only.
export function forecastDigitalWeather(samples,{now=Date.now(),horizonMs=300000,maxAgeMs=600000}={}){
 if(!Number.isFinite(now)||!Number.isFinite(horizonMs)||horizonMs<60000||horizonMs>900000||!Number.isFinite(maxAgeMs)||maxAgeMs<120000||maxAgeMs>3600000)throw new TypeError('Invalid forecast timing')
 const unknown=reason=>({state:'unknown',reason,warnings:[],forecastAvailable:false,automaticScaling:false,automaticDeployment:false,humanReviewRequired:true})
 if(!Array.isArray(samples)||samples.length<3||samples.length>120)return unknown('insufficient-or-invalid-samples')
 let prev=-Infinity
 for(const s of samples){
  if(!s||!Number.isFinite(s.observedAt)||s.observedAt>now||now-s.observedAt>maxAgeMs||s.observedAt-prev<30000)return unknown('invalid-stale-or-repeated-timestamp')
  for(const [key,m] of Object.entries(METRICS))if(!Number.isFinite(s[key])||s[key]<0||s[key]>m.max)return unknown('missing-or-invalid-metric')
  prev=s.observedAt
 }
 const last=samples.at(-1),first=samples[0],metrics={},warnings=[]
 for(const [key,m] of Object.entries(METRICS)){
  const slope=(last[key]-first[key])/(last.observedAt-first.observedAt)
  const forecast=Math.max(0,Math.min(m.max,last[key]+slope*horizonMs))
  const level=v=>v>=m.critical?'critical':v>=m.warn?'warning':'normal'
  metrics[key]={observed:last[key],forecast,unit:m.unit,observedLevel:level(last[key]),forecastLevel:level(forecast)}
  if(level(last[key])!=='normal'||level(forecast)!=='normal')warnings.push({metric:key,observedLevel:level(last[key]),forecastLevel:level(forecast)})
 }
 const state=warnings.some(w=>w.observedLevel==='critical')?'critical':warnings.length?'warning':'normal'
 return {state,metrics,warnings,forecastAvailable:true,method:'bounded-linear-trend',horizonMs,sampleCount:samples.length,forecastIsEstimate:true,evidenceAuthenticationRequired:true,automaticScaling:false,automaticDeployment:false,humanReviewRequired:true}
}
