// Explicit virtual destination, never physical location or inferred ethnicity.
const regions=Object.freeze({'US-CHI':['en-US','USD','America/Chicago'],'JP-TYO':['ja-JP','JPY','Asia/Tokyo'],'FR-PAR':['fr-FR','EUR','Europe/Paris'],'NG-LOS':['en-NG','NGN','Africa/Lagos'],'CN-BJS':['zh-CN','CNY','Asia/Shanghai'],'AE-DXB':['ar-AE','AED','Asia/Dubai'],'MX-MEX':['es-MX','MXN','America/Mexico_City'],'BR-SAO':['pt-BR','BRL','America/Sao_Paulo'],'KR-SEL':['ko-KR','KRW','Asia/Seoul']});
export function regionalProfile({destination,preferredLanguage='en-US',mode='bilingual'}={}){
 if(!Object.hasOwn(regions,destination)||typeof preferredLanguage!=='string'||preferredLanguage.length>64||!['bilingual','preferred','regional'].includes(mode))throw new RangeError('Invalid regional settings');
 const [regionalLanguage,currency,timeZone]=regions[destination];
 const [playerLanguage]=Intl.getCanonicalLocales(preferredLanguage);
 if(!playerLanguage)throw new RangeError('Invalid language');
 return {destination,regionalLanguage,playerLanguage,npcLanguage:mode==='preferred'?playerLanguage:regionalLanguage,captionLanguage:mode==='regional'?regionalLanguage:playerLanguage,currency,timeZone,translationRequired:mode==='bilingual'&&playerLanguage!==regionalLanguage,translationVerified:false};
}
