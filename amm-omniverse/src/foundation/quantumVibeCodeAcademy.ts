import { ACADEMY_BUSINESS_FLYWHEEL, FLYWHEEL_TRUTH } from './academyBusinessFlywheel.ts';
export const VIBE_CODE_MISSIONS = [
 {id:'starter',title:'Build an accessible landing page',track:'web',checks:['build','keyboard-navigation','mobile-layout','source-license']},
 {id:'business',title:'Configure a Business-in-a-Box demo',track:'commerce',checks:['build','mobile-layout','catalog-validation','payment-disabled']},
 {id:'agent',title:'Create a review-only HoloGPT workflow',track:'ai',checks:['build','unit-tests','permission-boundary','no-external-actions']},
 {id:'world',title:'Build an original virtual-world asset',track:'3d',checks:['asset-validation','performance-budget','source-license','runtime-preview']},
 {id:'creative',title:'Produce an original creative demo',track:'media',checks:['asset-validation','source-license','export-validation','accessibility-review']},
 {id:'assurance',title:'Repair and reproduce a software defect',track:'qa',checks:['reproduction','regression-test','build','independent-review']},
] as const;
const ref=(x:unknown):x is string=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x);
export function reviewVibeCodeMission(input:{missionId:string;revision:string;contributorRef:string;evidence:{check:string;artifactRef:string;outcome:'pass'|'fail'}[]}){
 const mission=VIBE_CODE_MISSIONS.find(m=>m.id===input?.missionId);
 if(!mission||!ref(input.contributorRef)||typeof input.revision!=='string'||!/^[a-f0-9]{40}$/.test(input.revision)||!Array.isArray(input.evidence)||input.evidence.length>mission.checks.length)throw Error('Invalid mission review');
 const checks:readonly string[]=mission.checks,seen=new Set<string>(),artifacts=new Set<string>();
 const passed=new Set<string>();
 for(const e of input.evidence){
  if(!e||!checks.includes(e.check)||seen.has(e.check)||!ref(e.artifactRef)||artifacts.has(e.artifactRef)||!['pass','fail'].includes(e.outcome))throw Error('Invalid or duplicate evidence');
  seen.add(e.check);artifacts.add(e.artifactRef);if(e.outcome==='pass')passed.add(e.check);
 }
 const missing=checks.filter(c=>!passed.has(c));
 return {missionId:mission.id,revision:input.revision,contributorRef:input.contributorRef,reportedPassed:passed.size,required:checks.length,missing,disposition:missing.length?'NEEDS_WORK':'READY_FOR_MENTOR_REVIEW',evidenceAuthenticated:false,credentialIssued:false,paidWorkAuthorized:false,productionAccessAuthorized:false,payoutAuthorized:false};
}
export const VIBE_CODE_PROGRAM={flywheel:ACADEMY_BUSINESS_FLYWHEEL,truth:FLYWHEEL_TRUTH,trainingDoesNotGuaranteePaidWork:true,productionRequiresSeparateApproval:true,contributorRightsRequireAgreement:true} as const;
