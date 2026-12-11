export type RepairReceipt = {incidentId:string; revision:string; signature:string; outcome:'failed'|'branch-verified'|'production-verified'; evidence:readonly string[]}
export interface RepairMemoryStore {
 append(receipt:RepairReceipt):Promise<void>
 findBySignature(signature:string):Promise<readonly RepairReceipt[]>
}
/** Store implementation must enforce tenant authorization and append-only persistence. */
export function validateRepairReceipt(r:RepairReceipt):void {
 if(!r.incidentId.trim() || !r.signature.trim() || !/^[a-f0-9]{40}$/i.test(r.revision) || !['failed','branch-verified','production-verified'].includes(r.outcome) || !r.evidence.length || r.evidence.some(e=>!e.trim())) throw new Error('Invalid repair receipt')
}
export async function recordRepairReceipt(store:RepairMemoryStore,r:RepairReceipt):Promise<void>{
 validateRepairReceipt(r)
 await store.append({...r,evidence:[...r.evidence]})
}
export async function findRepairReferences(store:RepairMemoryStore,signature:string){
 if(!signature.trim()) throw new Error('Missing failure signature')
 return (await store.findBySignature(signature)).filter(r=>r.signature===signature).map(r=>({...r,evidence:[...r.evidence]}))
}
