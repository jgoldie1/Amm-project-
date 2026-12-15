import {canonicalTargetLanguage,prepareUniversalTranslation} from './QuantumUniversalTranslation.mjs';
// Planning only. Self-reported rights never authorize distribution.
export function planSongLocalization(input){
 if(!input||typeof input.title!=='string'||!input.title.trim()||input.title.length>120)throw Error('Invalid title');
 if(input.adaptationPermission!==true||input.compositionPermission!==true)throw Error('Composition and adaptation permissions required');
 if(input.reuseMaster===true&&input.masterPermission!==true)throw Error('Master permission required');
 if(input.syntheticVoice===true&&input.voiceConsent!==true)throw Error('Explicit voice consent required');
 const source=canonicalTargetLanguage(input.sourceTag);
 if(!Array.isArray(input.targets)||input.targets.length<1||input.targets.length>8)throw Error('Choose 1–8 target languages');
 const targets=[...new Set(input.targets.map(canonicalTargetLanguage))];
 if(targets.includes(source))throw Error('Target must differ from source');
 if(typeof input.lyrics!=='string'||!input.lyrics.trim()||input.lyrics.length>2000)throw Error('Enter 1–2000 characters of authorized lyrics');
 return {schema:'tryamm-song-localization-v1',title:input.title.trim(),source,versions:targets.map(targetTag=>({targetTag,request:prepareUniversalTranslation({text:input.lyrics,targetTag}),review:['meaning','rhyme','meter','melody','pronunciation','cultural adaptation','rights','human approval'],status:'planning-only'})),rightsVerified:false,renderAuthorized:false,distributionAuthorized:false,paymentAuthorized:false};
}
