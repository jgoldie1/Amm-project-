import {routePractice} from '../../public/tryamm-wfh-practice.mjs';
import {canonicalTargetLanguage} from './QuantumUniversalTranslation.mjs';
// Advisory intake only. The server must independently verify consent, identity,
// availability, tenant membership and scope before creating a real support case.
const departments=Object.freeze({'nikki':'customer-support','pastor-kofi':'customer-support','logistics':'logistics-support','business-websites':'website-sales','streetverse':'customer-support','all-american-records':'customer-support'});
export const SUPPORT_DESTINATIONS=Object.freeze(Object.keys(departments));
export function prepareHumanSupportRequest(input){
 if(!input||!Object.hasOwn(departments,input.destination))throw Error('Unknown support destination');
 if(!['text','callback','video'].includes(input.channel))throw Error('Unknown support channel');
 if(input.consent!==true)throw Error('Explicit support request consent required');
 const language=canonicalTargetLanguage(input.language);
 const routing=routePractice({department:departments[input.destination],direction:'inbound',humanRequested:true});
 return Object.freeze({schema:'tryamm-support-intake-v1',destination:input.destination,department:departments[input.destination],channel:input.channel,language,route:routing.route,status:'draft-awaiting-server-verification',caseCreated:false,contactStored:false,callAuthorized:false,outreachAuthorized:false,paymentAuthorized:false});
}
