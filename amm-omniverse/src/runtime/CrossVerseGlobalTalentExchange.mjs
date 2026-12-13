import {GLOBAL_SOCIAL_REVIEW} from './CrossVerseGlobalSocialCatalog.mjs'
export const GLOBAL_AGENCY_REGIONS=Object.freeze(['North America','Africa','Asia','Latin America','Europe','Caribbean'])
export const TALENT_LANES=Object.freeze(['creator','musician','agency','business','digital-performer'])
export const GLOBAL_LANGUAGES=Object.freeze(['en','es','fr','pt','ar','sw','zh','ja','ko','hi'])
export const GLOBAL_CREATOR_DESTINATIONS=Object.freeze(['tryamm','youtube','twitch','tiktok','kick','bigo','facebook','custom-rtmp','instagram','discord','snapchat',...GLOBAL_SOCIAL_REVIEW.map(d=>d.id)])
export const DELIVERY_PROFILES=Object.freeze([{id:'audio-first',label:'Audio-first',targetKbps:96},{id:'low',label:'Low-bandwidth video',targetKbps:500},{id:'standard',label:'Standard video',targetKbps:1500}].map(Object.freeze))
const modes=['recruitment','collaboration','pk','sponsorship']
export function planGlobalTalentExchange({region,lane,language,platform,mode,profile,captions=true,consent=false}={}){
 if(!GLOBAL_AGENCY_REGIONS.includes(region)||!TALENT_LANES.includes(lane)||!GLOBAL_LANGUAGES.includes(language)||!GLOBAL_CREATOR_DESTINATIONS.includes(platform)||!modes.includes(mode)||typeof captions!=='boolean'||typeof consent!=='boolean')throw Error('Invalid talent planning choice')
 const delivery=DELIVERY_PROFILES.find(p=>p.id===profile)
 if(!delivery)throw Error('Invalid delivery profile')
 const regional=GLOBAL_SOCIAL_REVIEW.find(d=>d.id===platform)
 const tasks=['Confirm creator opt-in and age eligibility','Review language, accessibility and regional cultural context','Verify platform permissions and approved publishing method','Review recording, likeness and music rights','Assign authorized moderators and independent reporting channel','Confirm contract terms and provider-native earnings']
 if(mode==='pk')tasks.push('Review fair competition and scoring; no wager or external gift conversion')
 if(mode==='sponsorship')tasks.push('Review sponsor agreement, disclosure, placement rights and verified attribution')
 if(mode==='recruitment')tasks.push('Prepare opt-in invitation; do not scrape profiles or send unsolicited messages')
 return {region,lane,language,platform,mode,delivery,captionsRequested:captions,consentSelfReported:consent,providerCategory:regional?.category||'existing-review-choice',tasks,consentVerified:false,providerAuthorized:false,contactAuthorized:false,broadcastAuthorized:false,translationAvailable:false,competitionAuthorized:false,sponsorAgreementVerified:false,settlementAuthorized:false,externalExecution:false}
}
export function reviewProviderRevenue(records){
 if(!Array.isArray(records)||records.length>100)throw Error('Invalid review rows')
 const totals=new Map(),seen=new Set()
 for(const r of records){
  if(!r||!GLOBAL_CREATOR_DESTINATIONS.includes(r.platform)||!['USD','EUR','GBP','JPY','CNY','KRW','INR','BRL','ZAR','KES','NGN','GHS','XOF','XAF','JMD'].includes(r.currency)||!Number.isSafeInteger(r.amountMinor)||r.amountMinor<0||r.amountMinor>100000000000||typeof r.reference!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(r.reference))throw Error('Invalid revenue review row')
  const id=JSON.stringify([r.platform,r.reference]);if(seen.has(id))throw Error('Duplicate provider reference');seen.add(id)
  const key=JSON.stringify([r.platform,r.currency]),previous=totals.get(key)
  totals.set(key,{platform:r.platform,currency:r.currency,reportedMinor:(previous?.reportedMinor||0)+r.amountMinor})
 }
 return {totals:[...totals.values()],source:'operator-reported-unverified',fxConverted:false,providerVerified:false,payable:false,transferAuthorized:false}
}
