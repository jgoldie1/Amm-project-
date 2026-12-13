import {createHash} from 'node:crypto'
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(v)
const rev=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v)
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const signals=v=>Array.isArray(v)&&v.length>0&&v.length<=64&&v.every(id)&&new Set(v).size===v.length
// Defensive classification of reviewed symptom identifiers only. No executable
// payloads, network probes or automatic security actions. Caller authenticates evidence.
export function classifyDigitalVariant({tenantId,applicationId,revision,taxonomy,observation,now=Date.now(),maxAgeMs=300000}={}){
 if(!id(tenantId)||!id(applicationId)||!rev(revision)||!Number.isSafeInteger(now)||!Number.isSafeInteger(maxAgeMs)||maxAgeMs<1||maxAgeMs>900000||!taxonomy||!id(taxonomy.version)||!Array.isArray(taxonomy.families)||taxonomy.families.length>200)throw new TypeError('Invalid radar policy')
 const seen=new Set()
 for(const f of taxonomy.families){
  if(!f||!id(f.familyId)||seen.has(f.familyId)||!signals(f.requiredSignals)||!Array.isArray(f.variants)||f.variants.length>100)throw new TypeError('Invalid defensive taxonomy')
  seen.add(f.familyId)
  const variants=new Set()
  for(const v of f.variants){if(!v||!id(v.variantId)||variants.has(v.variantId)||!signals(v.signals)||!f.requiredSignals.every(s=>v.signals.includes(s)))throw new TypeError('Invalid variant taxonomy');variants.add(v.variantId)}
 }
 const base={tenantId,applicationId,revision,taxonomyVersion:taxonomy.version,automaticContainment:false,automaticDeployment:false,protectionVerified:false,requiresAuthenticatedEvidence:true}
 if(!observation||observation.tenantId!==tenantId||observation.applicationId!==applicationId||observation.revision!==revision||!hash(observation.evidenceDigest)||!Number.isSafeInteger(observation.observedAt)||observation.observedAt>now||now-observation.observedAt>maxAgeMs||!signals(observation.signals))return {...base,state:'unknown-evidence',matches:[]}
 const present=new Set(observation.signals)
 const families=taxonomy.families.filter(f=>f.requiredSignals.every(s=>present.has(s)))
 const matches=families.map(f=>({familyId:f.familyId,variants:f.variants.filter(v=>v.signals.length===present.size&&v.signals.every(s=>present.has(s))).map(v=>v.variantId).sort()})).sort((a,b)=>a.familyId.localeCompare(b.familyId))
 const patternId=createHash('sha256').update(JSON.stringify(['tryamm-variant-radar-v1',tenantId,applicationId,taxonomy.version,[...present].sort()])).digest('hex')
 const state=matches.length===0?'unknown-pattern':matches.length>1||matches[0].variants.length>1?'ambiguous-pattern':matches[0].variants.length===1?'known-pattern':'related-unverified-variant'
 return {...base,state,patternId,matches,reviewRequired:true,regressionCoverageRequired:true}
}
