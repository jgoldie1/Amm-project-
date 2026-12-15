// Advisory routing only. No automatic broadcast, payment, or rights approval.
export const ENTERTAINMENT_CHANNELS=Object.freeze(['soul-ascension','soul-train-2-planning','all-american-records','musicverse','all-american-radio','streetverse-radio','holostreaming','omnilive','holostudios']);
export function reviewEntertainmentRelease(input){
 if(!input||typeof input.title!=='string'||!input.title.trim()||input.title.length>120)throw Error('Invalid title');
 if(!Array.isArray(input.channels)||!input.channels.length||input.channels.length>ENTERTAINMENT_CHANNELS.length||input.channels.some(c=>!ENTERTAINMENT_CHANNELS.includes(c)))throw Error('Invalid channel selection');
 const channels=[...new Set(input.channels)];
 const required=['composition','master','performance','likeness','territory','broadcast'];
 if(channels.includes('soul-train-2-planning'))required.push('brand-license');
 const missing=required.filter(k=>input.reviewed?.[k]!==true);
 return Object.freeze({title:input.title.trim(),channels:Object.freeze(channels),missing:Object.freeze(missing),status:missing.length?'review-required':'human-approval-required',rightsVerified:false,broadcastAuthorized:false,paymentAuthorized:false,publishAuthorized:false});
}
