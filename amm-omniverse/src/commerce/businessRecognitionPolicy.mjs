const fields=new Set(['business_name','sign_text','menu_item','product','price','hours','layout_note'])
export function recognitionFacts(asset,consent,results){
 if(!asset?.id||!consent?.authorizedBy?.trim()||consent.revokedAt||consent.permitsAiDraft!==true||asset.approvedForAi!==true||asset.consentId!==consent.id||!consent.scope?.includes(asset.surface)||asset.containsPeople===true)throw Error('Authorized capture required')
 if(!Array.isArray(results)||results.length>100)throw Error('Invalid recognition response')
 return results.map(r=>{
 if(!fields.has(r?.field)||typeof r.value!=='string'||!r.value.trim()||r.value.length>1000||!Number.isFinite(r.confidence)||r.confidence<0||r.confidence>1)throw Error('Invalid recognized fact')
 return {field:r.field,value:r.value.trim(),confidence:r.confidence,sourceAssetId:asset.id,ownerDecision:'pending'}
 })
}
export function reviewRecognitionFact(fact,decision,correctedValue){
 if(!['accepted','corrected','removed'].includes(decision))throw Error('Invalid review decision')
 if(decision==='corrected'&&(typeof correctedValue!=='string'||!correctedValue.trim()||correctedValue.length>1000))throw Error('Correction required')
 return {...fact,ownerDecision:decision,correctedValue:decision==='corrected'?correctedValue.trim():undefined}
}
