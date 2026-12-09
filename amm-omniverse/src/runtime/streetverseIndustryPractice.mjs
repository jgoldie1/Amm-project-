// Fictional industry learning scenarios. No real jobs, clinical, financial or industrial control.
const catalog=[
 ['mobility','Quantum Mobility','Inspect virtual fleet','vehicle readiness checklist','Schedule virtual service','Confirm simulated handoff'],
 ['aviation','Flying City Aviation','Review virtual itinerary','passenger manifest exercise','Confirm virtual gate','Complete simulated arrival'],
 ['freight','Quantum Freight','Review fictional shipment','cargo count and label check','Record practice delivery','Reconcile fictional manifest'],
 ['manufacturing','Quantum Industrial Factory','Review fictional work order','parts inventory exercise','Record simulated assembly','Review quality checklist'],
 ['construction','Quantum Construction Studio','Review fictional site plan','materials inventory exercise','Record simulated progress','Review project checklist'],
 ['property','PropertyVerse','Review fictional property','room inventory exercise','Record virtual walkthrough','Review condition notes'],
 ['energy','Quantum Energy Grid','Review example demand','compare fictional energy readings','Record simulated efficiency choice','Review energy report'],
 ['agriculture','Quantum Smart Farm','Review fictional harvest','produce inventory exercise','Plan virtual distribution','Review simulated inventory'],
 ['healthcare','OmniCare360 Administration','Review fictional appointment queue','check mock scheduling capacity','Record simulated appointment','Review privacy checklist'],
 ['hospital','OmniCare360 Virtual Hospital','Review fictional patient arrival','Check mock appointment and accessibility needs','Record simulated ward handoff','Review fictional discharge and privacy checklist'],
 ['police','Quantum Community Police','Review fictional community assistance call','Practice dialogue and de-escalation choices','Document observations without assuming guilt','Review simulated service referral'],
 ['jail','Quantum Corrections and Reentry','Review fictional intake and legal status','Check mock accessibility and welfare needs','Arrange fictional legal or family contact','Review release or reentry support plan'],
 ['court','Quantum Courtroom','Review fictional case and procedural roles','Organize mock evidence for both sides','Review simulated hearing and impartial decision','Record fictional disposition and review options'],
 ['education','All American Virtual University','Choose fictional lesson','review learning material','Complete practice activity','Review learning summary'],
 ['retail','Marketplace Digital Twin','Review fictional order','compare mock stock counts','Prepare virtual pickup','Reconcile simulated order'],
 ['finance','OmniExchange Academy','Review fictional portfolio','compare simulated fees','Record paper scenario','Review learning report'],
 ['telecom','NuMerica Network Lab','Review fictional service queue','compare mock network inventory','Record simulated service status','Review support checklist'],
 ['entertainment','HoloDrama Studio','Review fictional production brief','organize mock media assets','Record simulated scene completion','Review publication checklist'],
 ['sports','SportVerse Career','Review fictional event schedule','prepare virtual roster','Record practice session','Review simulated event summary'],
 ['tourism','Global Travel','Review fictional itinerary','compare virtual destinations','Record simulated visit','Review travel summary'],
 ['hospitality','Quantum Hospitality','Review fictional reservation','check mock room availability','Record virtual check-in','Review guest service checklist'],
 ['civic','Quantum Civic Studio','Review fictional service request','review mock resource availability','Record simulated service handoff','Review accessibility checklist'],
 ['warehouse','Supply Chain Laboratory','Review fictional receiving manifest','compare item counts','Record virtual storage assignment','Reconcile fictional inventory'],
 ['technology','Quantum Developer Academy','Review fictional bug report','review mock acceptance checklist','Record simulated fix','Review test evidence']
]
export function listIndustryLanes(){return catalog.map(([id,name,...labels])=>({id,name,steps:labels.map((label,i)=>({id:'step-'+(i+1),label})),fictional:true,professionalCertification:false}))}
export function startIndustryPractice(cityId,laneId){
 if(typeof cityId!=='string'||!/^[a-z][a-z0-9-]{0,39}$/.test(cityId))throw Error('Invalid city')
 const lane=listIndustryLanes().find(x=>x.id===laneId)
 if(!lane)throw Error('Unknown industry')
 return {schema:'tryamm.industry-practice.v1',cityId,laneId,completed:[],simulationOnly:true,professionalCertification:false,realEconomicAuthority:false}
}
export function advanceIndustryPractice(state,stepId){
 const s=startIndustryPractice(state?.cityId,state?.laneId),lane=listIndustryLanes().find(x=>x.id===s.laneId)
 if(state.schema!==s.schema||!Array.isArray(state.completed)||state.completed.length>lane.steps.length||state.completed.some((id,i)=>id!==lane.steps[i].id))throw Error('Invalid practice state')
 if(state.completed.length===lane.steps.length||lane.steps[state.completed.length].id!==stepId)throw Error('Complete steps in order')
 return {...s,completed:[...state.completed,stepId]}
}
export function summarizeIndustryPractice(state){
 const s=startIndustryPractice(state?.cityId,state?.laneId),lane=listIndustryLanes().find(x=>x.id===s.laneId)
 if(state.schema!==s.schema||!Array.isArray(state.completed)||state.completed.length>lane.steps.length||state.completed.some((id,i)=>id!==lane.steps[i].id))throw Error('Invalid practice state')
 return {cityId:s.cityId,laneId:s.laneId,stepsCompleted:state.completed.length,totalSteps:lane.steps.length,complete:state.completed.length===lane.steps.length,selfAttested:true,simulationOnly:true,professionalCertification:false,realEconomicAuthority:false}
}
