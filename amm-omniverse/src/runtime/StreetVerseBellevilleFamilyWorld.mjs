// Original fictional campus, not a survey or real student location record.
export const BELLEVILLE_WORLD=Object.freeze({
 id:'belleville-family',name:'Belleville West inspired campus',fictional:true,privateByDefault:true,
 zones:[{id:'campus',x:0,z:0,w:34,d:20},{id:'track',x:55,z:0,w:40,d:24},{id:'soccer',x:55,z:45,w:40,d:24},{id:'gym',x:0,z:40,w:26,d:18},{id:'studio',x:-45,z:40,w:20,d:16},{id:'shops',x:-45,z:0,w:24,d:18},{id:'park',x:0,z:-45,w:34,d:20}],
 destinations:['chicago','east-st-louis','detroit'],
 missions:[{id:'track-training',role:'athlete',zone:'track'},{id:'pole-vault',role:'athlete',zone:'track'},{id:'soccer-practice',role:'creator-athlete',zone:'soccer'},{id:'wrestling-practice',role:'creator-athlete',zone:'gym'},{id:'music-session',role:'creator-athlete',zone:'studio'},{id:'budget-lesson',role:'all',zone:'shops'}]
});
export function createBellevillePreview(){return structuredClone(BELLEVILLE_WORLD)}
export function reviewFamilyPayment({amountCents,recipientAlias,guardianReview=false}={}){
 if(!Number.isSafeInteger(amountCents)||amountCents<=0||amountCents>100000||typeof recipientAlias!=='string'||!/^[a-zA-Z0-9_-]{1,32}$/.test(recipientAlias))throw Error('Invalid fictional payment request');
 return {amountCents,recipientAlias,guardianReview:guardianReview===true,simulation:true,status:'preview-only',moneyMoved:false,providerConnected:false,cashoutAuthorized:false,required:['licensed-provider-contract','legal-review','identity-and-age-verification','guardian-controls-if-applicable','fraud-and-dispute-controls','server-side-authorization','reconciliation']};
}
