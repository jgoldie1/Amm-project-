import {authorizeAction} from './HoloGPTHumanAuthorityKernel.ts'
export const WORKFORCE_ROLES=Object.freeze({
 architect:'engineering',builder:'engineering',researcher:'engineering',
 trader:'execution',creator:'execution',operator:'execution',
 marketer:'growth',sales:'growth',memory:'growth',
 critic:'assurance',evolver:'assurance',guardian:'assurance'
} as const)
type Role=keyof typeof WORKFORCE_ROLES
const workflows={
 engineering:['researcher','architect','builder','critic','evolver','guardian'],
 marketResearch:['researcher','trader','critic','guardian'],
 content:['researcher','creator','marketer','critic','guardian'],
 operations:['architect','operator','critic','guardian'],
 sales:['researcher','marketer','sales','critic','guardian'],
 compliance:['researcher','memory','critic','guardian'],
 learning:['memory','critic','evolver','guardian']
} as const satisfies Record<string,readonly Role[]>
const outputs:Record<Role,string>={
 architect:'architecture-draft',builder:'patch-proposal',researcher:'source-review',
 trader:'market-research-or-paper-simulation',creator:'content-draft',operator:'workflow-plan',
 marketer:'campaign-draft',sales:'proposal-draft',memory:'retention-review',
 critic:'evidence-review',evolver:'upgrade-proposal',guardian:'approval-review'
}
export function planHoloGPTWorkforce(input:{workflow:string;taskId:string;goal:string;maxSteps:number}){
 if(!input||typeof input.workflow!=='string'||!Object.prototype.hasOwnProperty.call(workflows,input.workflow)||typeof input.taskId!=='string'||!/^[-A-Za-z0-9_]{1,100}$/.test(input.taskId)||typeof input.goal!=='string'||!input.goal.trim()||input.goal.length>2000||!Number.isInteger(input.maxSteps)||input.maxSteps<1||input.maxSteps>12)throw Error('Invalid workforce task')
 const roles=workflows[input.workflow as keyof typeof workflows]
 if(roles.length>input.maxSteps)throw Error('Workforce step budget exceeded')
 const steps=roles.map((role,index)=>({id:input.taskId+':'+(index+1),role,division:WORKFORCE_ROLES[role],output:outputs[role],dependsOn:index?[input.taskId+':'+index]:[],mode:'review-only' as const}))
 const gate=authorizeAction({id:input.taskId,actor:'hologpt-workforce',action:'publish or execute external action',risk:'PUBLICATION',ownerApproved:false,permissionGranted:false,evidenceRefs:[]})
 return {schema:'tryamm.workforce-plan.v1',taskId:input.taskId,goal:input.goal.trim(),steps,externalExecutionAllowed:gate.allowed,liveTradeAllowed:false,spendingAllowed:false,permissionChangeAllowed:false,memoryWriteAllowed:false,requiresHumanReview:true,agentsExecuted:false}
}
