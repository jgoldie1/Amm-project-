import {compilePropertyProject} from './quantum-property-project.mjs';
import {compileBuildingServices} from './quantum-building-services.mjs';
const STAGES=Object.freeze(['planned','site-preview','building-preview','interior-preview','services-preview','completed-preview','maintenance-preview','renovated-preview']);
// Relative simulation ticks, not construction instructions, durations or real engineering approvals.
export function compilePropertyTimeline(options={}){
 const project=compilePropertyProject(options),services=compileBuildingServices(project);
 const stages=STAGES.map((stage,tick)=>({stage,tick,previous:tick?STAGES[tick-1]:null}));
 const parts=project.parts.map(p=>({id:p.id,visibleFrom:p.level==='street'||p.level==='transit'?1:p.kind==='room'||p.kind==='furniture'||p.kind==='light'?3:2}));
 const timeline={schema:'tryamm.property-timeline.v1',mode:'synthetic-4d-visualization',project,services,stages,parts,calendarVerified:false,constructionApproved:false,publishApproved:false};
 return timeline;
}
export function propertyStateAt(timeline,tick){
 if(timeline?.schema!=='tryamm.property-timeline.v1'||!Number.isInteger(tick)||tick<0||tick>=STAGES.length||timeline.stages[tick]?.stage!==STAGES[tick])throw Error('Invalid timeline tick');
 const ids=new Set(timeline.parts.filter(p=>p.visibleFrom<=tick).map(p=>p.id));
 return {tick,stage:STAGES[tick],project:{...timeline.project,parts:timeline.project.parts.filter(p=>ids.has(p.id))},conceptualServiceNetworkVisible:tick>=4,maintenanceOverlay:tick===6,renovationOverlay:tick===7,operationalSystemsVerified:false,physicalFabricationAuthorized:false,publishApproved:false};
}
export const PROPERTY_TIMELINE_STAGES=STAGES;
