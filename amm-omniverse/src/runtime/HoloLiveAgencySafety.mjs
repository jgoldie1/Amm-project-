// Use the existing moderation service; never treat client reports as verified evidence.
export const LIVE_REPORT_REASONS=Object.freeze(['harassment','hate','threat','minor-safety','scam-fraud','spam','privacy','cheating','other'])
export function prepareLiveSafetyReport({room,reason,observation='',messageId='',youthViewerOnly=false}={}){
 if(typeof room!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(room)||!LIVE_REPORT_REASONS.includes(reason)||typeof youthViewerOnly!=='boolean')throw Error('Invalid live report')
 if(typeof observation!=='string'||observation.length>1200||typeof messageId!=='string'||(messageId&&!/^[A-Za-z0-9_-]{1,100}$/.test(messageId)))throw Error('Invalid report details')
 if(youthViewerOnly&&(observation||messageId))throw Error('Youth quick reports do not include free text or identifiers')
 return {targetType:'live',targetId:room,roomName:room,reason,details:observation.trim()||undefined,messageIds:messageId?[messageId]:[],context:{source:'hololive-safety-desk',messageReferenceVerified:false,reviewRequired:true},accountSanctionAuthorized:false}
}
export const AGENCY_SAFETY_REVIEW=Object.freeze([
 'Confirm creator consent and current agency agreement.',
 'Assign trained room moderators with scoped permissions.',
 'Keep incident evidence private and restrict access to authorized reviewers.',
 'Provide a reporting channel independent of agency management.',
 'Use human review and appeal for account sanctions.',
 'Keep creator earnings and PK settlement separate from disciplinary decisions.',
 'Confirm applicable age and guardian controls before youth participation.'
])
