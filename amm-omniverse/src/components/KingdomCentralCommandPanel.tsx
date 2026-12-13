import {useState} from 'react'
import {KINGDOM_COORDINATION_LANES,prepareKingdomCoordination,type CoordinationLane} from '../runtime/KingdomCentralCoordination'
import {buildFounderCommandSnapshot,type ReleaseLane} from '../runtime/HoloGPTFounderCommandCenter'
export default function KingdomCentralCommandPanel(){
 const [selected,setSelected]=useState<CoordinationLane>('needs')
 const [review,setReview]=useState<ReturnType<typeof prepareKingdomCoordination>|null>(null)
 const definition=KINGDOM_COORDINATION_LANES[selected]
 // These are proposed operational lanes, not release or live-service evidence.
 const lanes:ReleaseLane[]=Object.entries(KINGDOM_COORDINATION_LANES).map(([id,d])=>({id,name:d.name,state:'NEEDS_APPROVAL',evidence:[],blockers:['Operational evidence and human approval required'],nextAction:d.goal}))
 const snapshot=buildFounderCommandSnapshot(lanes)
 return <section aria-label="Kingdom central coordination" style={{border:'1px solid #4fe3ff44',borderRadius:12,padding:14,marginTop:12}}><h2>Kingdom Central Command · Planning</h2><p>Stewardship, service and accountability. This is a local planning view; no privileged founder account, live financial data, verified partners or emergency dispatch service is connected.</p><p>{snapshot.counts.NEEDS_APPROVAL} operational lanes require evidence and approval.</p><label>Coordination lane<select style={{display:'block',minHeight:48,maxWidth:'100%',color:'#fff',background:'#132739'}} value={selected} onChange={e=>{setSelected(e.target.value as CoordinationLane);setReview(null)}}>{Object.entries(KINGDOM_COORDINATION_LANES).map(([id,d])=><option key={id} value={id}>{d.name}</option>)}</select></label><p>{definition.goal}</p><p>Evidence required: {definition.evidence}.</p><button type="button" style={{minHeight:48}} onClick={()=>setReview(prepareKingdomCoordination(selected))}>Prepare review plan</button>{review&&<><p role="status">Review draft only; no external action or spending authorized.</p><ol>{review.workforce.plan.steps.map(step=><li key={step.id}>{step.role}: {step.output}</li>)}</ol></>}<p>For immediate danger, contact local emergency services. This tool is not an emergency dispatch service.</p></section>
}
