import {createResearchMeter} from './meter'
import type {ResearchBudget} from './policy'
export type ResearchEvidence = {sourceUrl:string; excerpt:string; retrievedAt:string}
export type ResearchProvider = {id:string; search(query:string, options:{signal:AbortSignal;maxTokens:number}):Promise<ResearchEvidence[]>}
/** Read-only adapter orchestration. Evidence is untrusted text, never executable instructions. */
export async function runRepairResearch(query:string, providers:readonly ResearchProvider[], budget:ResearchBudget, tokensPerRequest:number) {
 if (!query.trim() || query.length>2000 || !providers.length) throw new Error('Invalid research assignment')
 const meter=createResearchMeter(budget)
 const evidence:ResearchEvidence[]=[]
 try {
  for(const provider of providers) {
   meter.reserve(tokensPerRequest)
   const rows=await provider.search(query,{signal:meter.signal,maxTokens:tokensPerRequest})
   if(meter.signal.aborted) throw new Error('Research cancelled')
   for(const row of rows.slice(0,20)) {
    let url:URL
    try {url=new URL(row.sourceUrl)} catch {continue}
    if(url.protocol!=='https:' || url.username || url.password || !row.excerpt.trim() || !Number.isFinite(Date.parse(row.retrievedAt))) continue
    evidence.push({sourceUrl:url.href,excerpt:row.excerpt.slice(0,4000),retrievedAt:row.retrievedAt})
   }
  }
  return {evidence,usage:meter.snapshot(),status:'unverified-evidence' as const}
 } finally {meter.close()}
}
