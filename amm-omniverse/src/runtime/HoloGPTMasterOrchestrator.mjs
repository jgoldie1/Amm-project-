import {planHoloGPTWorkforce} from './HoloGPTWorkforceRouter.ts'
import {reviewGrowthCampaign,prepareGrowthSalesReview} from '../../public/tryamm-growth-review.mjs'
import {authorizeAction} from './HoloGPTHumanAuthorityKernel.ts'

const routing=Object.freeze([
 ['engineering',/\b(build|code|repair|fix|software|engineering|regression|streetverse|foundry)\b/i],
 ['marketResearch',/\b(trading|trade|investing|market research|forex|omniexchange|paper trading)\b/i],
 ['content',/\b(content|video|script|reel|creative|creator)\b/i],
 ['operations',/\b(run|operations|operate|automation|workflow|schedule)\b/i],
 ['sales',/\b(grow|growth|sales|business|customers|leads|marketing|campaign|revenue)\b/i],
 ['compliance',/\b(patent|patents|probate|copyright|trademark|trade secret|legal|compliance|estate planning|regulatory|litigation|contract review|reparations|reparation|reparatory justice|united nations|human rights|civil rights)\b/i],
 ['learning',/\b(learn|memory|improve|upgrade|evolve|self-healing)\b/i]
])
// Deterministic routing is not semantic intent understanding. No goal text becomes a command.
export function planMasterObjective({objectiveId,objective,maxSteps=30}={}){
 if(typeof objectiveId!=='string'||!/^[-A-Za-z0-9_]{1,72}$/.test(objectiveId)||typeof objective!=='string'||!objective.trim()||objective.length>2000||!Number.isInteger(maxSteps)||maxSteps<1||maxSteps>30)throw Error('Invalid master objective')
 const goal=objective.trim(),selected=routing.filter(([,pattern])=>pattern.test(goal)).map(([mode])=>mode)
 const plans=selected.map(mode=>planHoloGPTWorkforce({workflow:mode,taskId:objectiveId+'-'+mode,goal,maxSteps:12}))
 const stepCount=plans.reduce((n,p)=>n+p.steps.length,0)
 if(stepCount>maxSteps)throw Error('Master objective step budget exceeded')
 return {schema:'tryamm.master-objective.v1',objectiveId,goal,routingMethod:'keyword-review',workflows:plans.map((plan,i)=>({mode:selected[i],...plan})),stepCount,maxSteps,status:plans.length?'REVIEW_PLAN':'NEEDS_SCOPE_REVIEW',requiresHumanReview:true,agentsExecuted:false,externalExecutionAllowed:false,liveTradeAllowed:false,spendingAllowed:false,publicationAllowed:false}
}
// Fixed local data transformations only. No user-supplied callbacks, commands or network tools.
export function runMasterSalesReview({objectiveId,objective,campaign,lead,offer,maxSteps=5}={}){
 const plan=planMasterObjective({objectiveId,objective,maxSteps})
 if(plan.workflows.length!==1||plan.workflows[0].mode!=='sales')throw Error('Pilot supports one sales workflow; review mixed objectives separately')
 const [researcher,marketer,sales,critic,guardian]=plan.workflows[0].steps
 if(!campaign||!lead||!offer)throw Error('Sales review inputs required')
 const campaignReview=reviewGrowthCampaign(campaign)
 const salesReview=prepareGrowthSalesReview(lead,offer)
 const draft=salesReview.proposal
 const valid=campaignReview.sendAuthorized===false&&campaignReview.spendAuthorized===false&&salesReview.sendAuthorized===false&&salesReview.spendAuthorized===false&&(!draft||draft.draftOnly===true&&draft.paymentAuthorized===false)
 if(!valid)throw Error('Critic rejected unsafe output')
 const gate=authorizeAction({id:objectiveId,actor:'hologpt-master',action:'send or publish campaign',risk:'EXTERNAL_COMMUNICATION',ownerApproved:false,permissionGranted:false,evidenceRefs:[]})
 if(gate.allowed)throw Error('Guardian rejected unexpected authority')
 const receipt=(step,output)=>({stepId:step.id,role:step.role,status:'LOCAL_REVIEW_COMPLETE',output})
 return {schema:'tryamm.master-sales-review.v1',objectiveId,status:'READY_FOR_HUMAN_REVIEW',receipts:[
 receipt(researcher,{source:'operator-supplied',independentlyVerified:false}),
 receipt(marketer,campaignReview),
 receipt(sales,salesReview),
 receipt(critic,{draftBoundaryPassed:true,qualificationComplete:salesReview.qualification.missing.length===0}),
 receipt(guardian,{externalExecutionAllowed:false,reason:gate.code})
 ],localFunctionsExecuted:true,liveAgentsExecuted:false,externalExecutionAllowed:false,spendingAllowed:false,memoryWriteAllowed:false,publicationAllowed:false}
}
