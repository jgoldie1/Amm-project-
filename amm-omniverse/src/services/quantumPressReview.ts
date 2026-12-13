// Local reference review only: no platform scraping, generated pitches or submission.
export type PressTopic='software'|'digital-worlds'|'accessibility'|'small-business'|'creative-production'
const topics:readonly PressTopic[]=['software','digital-worlds','accessibility','small-business','creative-production']
const id=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(v)
export type PressOpportunity={id:string;platform:'qwoted'|'haro'|'other';topic:PressTopic;deadlineMs:number;sourceRef:string}
export type PressEvidence={id:string;topic:PressTopic;sourceRef:string;scope:'public'|'private';kind:'engineering-test'|'published-research'|'customer-metric'|'founder-experience'}
export function reviewPressOpportunities(input:{nowMs:number;opportunities:PressOpportunity[];evidence:PressEvidence[];expertiseTopics:PressTopic[]}){
 if(!input||!Number.isSafeInteger(input.nowMs)||input.nowMs<0||!Array.isArray(input.opportunities)||input.opportunities.length>100||!Array.isArray(input.evidence)||input.evidence.length>200||!Array.isArray(input.expertiseTopics)||input.expertiseTopics.length>topics.length||!input.expertiseTopics.every(t=>topics.includes(t)))throw Error('Invalid review inputs')
 const seen=new Set<string>()
 const publicEvidence=input.evidence.filter(e=>{
  if(!e||!id(e.id)||!id(e.sourceRef)||seen.has(e.id)||!topics.includes(e.topic)||!['public','private'].includes(e.scope)||!['engineering-test','published-research','customer-metric','founder-experience'].includes(e.kind))throw Error('Invalid or duplicate evidence')
  seen.add(e.id);return e.scope==='public'
 })
 seen.clear()
 return input.opportunities.map(o=>{
  if(!o||!id(o.id)||!id(o.sourceRef)||seen.has(o.id)||!['qwoted','haro','other'].includes(o.platform)||!topics.includes(o.topic)||!Number.isSafeInteger(o.deadlineMs)||o.deadlineMs<0)throw Error('Invalid or duplicate opportunity')
  seen.add(o.id)
  const references=publicEvidence.filter(e=>e.topic===o.topic).map(e=>({id:e.id,sourceRef:e.sourceRef,kind:e.kind}))
  const state=o.deadlineMs<=input.nowMs?'EXPIRED':!input.expertiseTopics.includes(o.topic)?'SKIP_EXPERTISE':!references.length?'NEEDS_EVIDENCE':'HUMAN_REVIEW'
  return {id:o.id,platform:o.platform,sourceRef:o.sourceRef,deadlineMs:o.deadlineMs,state,references,expertiseVerified:false,evidenceVerified:false,platformPolicyVerified:false,pitchGenerationAuthorized:false,submissionAuthorized:false,publicationAuthorized:false,requiresHumanAuthorship:true}
 }).sort((a,b)=>a.deadlineMs-b.deadlineMs)
}
