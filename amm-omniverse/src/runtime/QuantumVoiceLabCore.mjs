// Shared Quantum VoiceLab device adapter. No owned neural synthesis weights or network voice calls.
export function selectQuantumLocalVoice(voices,{languageTag,preferredURI,deviceLanguage='en'}={}){
 const local=Array.isArray(voices)?voices.filter(v=>v?.localService===true&&typeof v.lang==='string'):[]
 const normalize=t=>{try{return Intl.getCanonicalLocales(t)[0].toLowerCase()}catch{return ''}}
 const target=languageTag?normalize(languageTag):''
 if(languageTag&&!target)return null
 const matches=v=>{const tag=normalize(v.lang);return Boolean(tag&&target&&(tag===target||(!target.includes('-')&&tag.split('-')[0]===target)))}
 const eligible=languageTag?local.filter(matches):local
 return eligible.find(v=>preferredURI&&v.voiceURI===preferredURI)||eligible.find(v=>normalize(v.lang)===normalize(deviceLanguage))||(!languageTag?eligible.find(v=>normalize(v.lang).split('-')[0]==='en'):null)||eligible[0]||null
}
export function quantumVoiceSettings(rate=1,pitch=1){
 const bound=v=>typeof v==='number'&&Number.isFinite(v)?Math.min(1.5,Math.max(.5,v)):1
 return {rate:bound(rate),pitch:bound(pitch)}
}
