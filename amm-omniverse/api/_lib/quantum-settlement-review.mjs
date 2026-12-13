// Pure review of normalized test data. No signature validation, database writes or transfer authority.
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9:_-]{1,128}$/.test(v);
const units=v=>typeof v==='string'&&/^[1-9][0-9]{0,77}$/.test(v);
const time=v=>typeof v==='string'&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
export function reviewSettlement({intent,event,policy,seenEventIds=[],seenTransferIds=[],now}){
 if(!intent||!event||!policy||!time(now)||!time(intent.issuedAt)||!time(intent.expiresAt)||!time(event.paidAt))throw Error('Invalid settlement time');
 if(![intent.orderId,intent.provider,intent.invoiceId,intent.network,intent.assetId,intent.recipient,event.eventId,event.transferId].every(id))throw Error('Invalid settlement identifiers');
 if(!units(intent.baseUnits)||!units(event.baseUnits)||!Number.isSafeInteger(intent.grossUsdCents)||intent.grossUsdCents<=0||!Number.isSafeInteger(event.grossUsdCents)||event.grossUsdCents<=0)throw Error('Invalid settlement amount');
 if(!Array.isArray(seenEventIds)||!Array.isArray(seenTransferIds)||!seenEventIds.every(id)||!seenTransferIds.every(id))throw Error('Invalid replay evidence');
 if(!Number.isSafeInteger(policy.minConfirmations)||policy.minConfirmations<1||!Number.isSafeInteger(event.confirmations)||event.confirmations<0)throw Error('Invalid confirmation policy');
 const blockers=[];
 for(const key of ['orderId','provider','invoiceId','network','assetId','recipient','baseUnits','grossUsdCents'])if(intent[key]!==event[key])blockers.push('mismatch:'+key);
 if(policy.provider!==intent.provider||policy.network!==intent.network||policy.assetId!==intent.assetId)blockers.push('unapproved-route');
 if(policy.paused!==false)blockers.push('paused');
 if(event.status!=='settled')blockers.push('not-settled');
 if(event.confirmations<policy.minConfirmations)blockers.push('insufficient-finality');
 if(Date.parse(intent.expiresAt)<=Date.parse(intent.issuedAt)||Date.parse(event.paidAt)<Date.parse(intent.issuedAt)||Date.parse(event.paidAt)>=Date.parse(intent.expiresAt)||Date.parse(event.paidAt)>Date.parse(now))blockers.push('payment-outside-quote-window');
 if(seenEventIds.includes(event.eventId)||seenTransferIds.includes(event.transferId))blockers.push('possible-replay');
 return {status:blockers.length?'blocked':'eligible-for-authenticated-review',blockers,advisoryOnly:true,signatureVerified:false,chainVerified:false,replayProtectionPersisted:false,paymentVerified:false,ledgerWriteAuthorized:false,fulfillmentAuthorized:false,payoutAuthorized:false};
}
