// DSSR-compatible design proposal: private review drafts, not findings or punitive decisions.
export const CONDUCT_REASONS=Object.freeze(['harassment','hate','threat','minor-safety','scam-fraud','cheating','privacy','other'])
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const opaque=/^[a-zA-Z0-9_-]{1,100}$/
export function prepareConductReport({cityId,reason,reportedUserId='',observation,mediaRef='',caption=''}={}){
 if(typeof cityId!=='string'||!opaque.test(cityId)||!CONDUCT_REASONS.includes(reason))throw Error('Invalid incident category or city')
 if(typeof reportedUserId!=='string'||(reportedUserId!==''&&!uuid.test(reportedUserId)))throw Error('Use a valid in-game account ID or leave it blank')
 if(typeof observation!=='string'||!observation.trim()||observation.length>1200||typeof caption!=='string'||caption.length>300||typeof mediaRef!=='string'||(mediaRef!==''&&!opaque.test(mediaRef))||(!mediaRef&&caption.trim()))throw Error('Invalid observation or evidence reference')
 return {targetType:'game',targetId:'streetverse:'+cityId,reportedUserId:reportedUserId||null,reason,details:observation.trim(),mediaRefs:mediaRef?[mediaRef]:[],context:{source:'streetverse-conduct-review',caption:caption.trim(),captionSource:'reporter-authored-unverified',mediaVerified:false,reviewRequired:true},reviewOnly:true,accountSanctionAuthorized:false,publicPostingAuthorized:false}
}
export function practiceTrafficTicket(scenario){
 const scenarios={parking:'A fictional car is parked in a marked loading area.',signal:'A fictional driver misses a traffic signal.',speed:'A fictional vehicle exceeds a posted game limit.'}
 if(!Object.prototype.hasOwnProperty.call(scenarios,scenario))throw Error('Unknown fictional incident')
 return {scenario,caption:scenarios[scenario],status:'fictional-training-draft',fineMinor:0,accountSanctionAuthorized:false,realPenaltyAuthorized:false,publicPostingAuthorized:false}
}
