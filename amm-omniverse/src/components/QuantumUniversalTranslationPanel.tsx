import {useEffect,useRef,useState} from 'react'
import {COMMON_TARGET_LANGUAGES,canonicalTargetLanguage,prepareUniversalTranslation,acceptTranslationResponse} from '../runtime/QuantumUniversalTranslation.mjs'
import {getAccessToken} from '../services/supabaseClient'
const control={minHeight:48,padding:10,borderRadius:9,border:'1px solid #578ba4',background:'#102c3e',color:'#fff',fontSize:16,maxWidth:'100%',boxSizing:'border-box'} as const
function deviceLanguage(){try{return canonicalTargetLanguage(navigator.language)}catch{return 'en'}}
export default function QuantumUniversalTranslationPanel({onUseTranslation}:{onUseTranslation?:(text:string,tag:string)=>void}={}){
 const [target,setTarget]=useState(deviceLanguage),[source,setSource]=useState(''),[consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState(''),[output,setOutput]=useState<{text:string;original:string;tag:string}|null>(null)
 const pending=useRef<AbortController|null>(null)
 useEffect(()=>()=>pending.current?.abort(),[])
 function clear(){pending.current?.abort();pending.current=null;setBusy(false);setOutput(null);setStatus('')}
 async function translate(){
  if(!consent||pending.current)return
  let request
  try{request=prepareUniversalTranslation({text:source,targetTag:target.trim()})}catch(e){setStatus(e instanceof Error?e.message:'Invalid translation request');return}
  const controller=new AbortController();pending.current=controller;setBusy(true);setOutput(null);setStatus('Translating selected text…')
  const timeout=window.setTimeout(()=>controller.abort(),45000)
  try{
   const token=await getAccessToken()
   if(!token)throw Error('Sign in to use translation.')
   if(controller.signal.aborted)return
   const response=await fetch('/api/ai/answer',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify({question:request.question,providerPreference:'openai',role:'hologpt',history:[]}),signal:controller.signal})
   if(!response.ok)throw Error('Translation service unavailable.')
   const result=acceptTranslationResponse(await response.json())
   if(pending.current===controller&&!controller.signal.aborted){setOutput({text:result,original:request.original,tag:request.targetTag});setStatus('AI translation ready. Verify important meanings before use.')}
  }catch(e){if(pending.current===controller)setStatus(controller.signal.aborted?'Translation timed out. Original retained.':e instanceof Error?e.message:'Translation unavailable.')}
  finally{window.clearTimeout(timeout);if(pending.current===controller){pending.current=null;setBusy(false);if(controller.signal.aborted)setStatus('Translation timed out or cancelled. Original retained.')}}
 }
 return <section aria-label="Quantum Universal Translator" style={{padding:14,border:'1px solid #39798d',borderRadius:12,display:'grid',gap:10,background:'#081623',color:'#fff'}}><h2>Quantum Universal Translator</h2><p>Translate selected public or authorized text into your preferred language. Defaults to your browser language. Source-language detection and translation are AI-assisted, not certified.</p><label style={{display:'grid',gap:4}}>My language<select style={control} value={COMMON_TARGET_LANGUAGES.some(l=>l.tag===target)?target:'custom'} onChange={e=>{clear();setTarget(e.target.value==='custom'?'':e.target.value)}}><option value="custom">Other language / regional tag</option>{COMMON_TARGET_LANGUAGES.map(l=><option key={l.tag} value={l.tag}>{l.label}</option>)}</select></label><label style={{display:'grid',gap:4}}>Language tag (e.g. en-US, sw, zh-Hant)<input style={control} value={target} maxLength={50} onChange={e=>{clear();setTarget(e.target.value)}}/></label><label style={{display:'grid',gap:4}}>Original text or caption<textarea style={{...control,width:'100%'}} rows={4} maxLength={2000} value={source} onChange={e=>{clear();setConsent(false);setSource(e.target.value)}}/></label><label style={{display:'flex',alignItems:'center',gap:8,minHeight:48}}><input type="checkbox" checked={consent} onChange={e=>{clear();setConsent(e.target.checked)}}/>I authorize sending this selected text to the configured OpenAI service. Do not include private or sensitive information. Requests may incur provider charges.</label><button type="button" style={control} disabled={!consent||busy||!source.trim()} onClick={()=>void translate()}>Translate into my language</button>{busy&&<button type="button" style={control} onClick={clear}>Cancel</button>}<p role="status">{status}</p>{output&&<><h3>Original</h3><p dir="auto" style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{output.original}</p><h3>AI translation · {output.tag}</h3><p lang={output.tag} dir="auto" style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{output.text}</p>{onUseTranslation&&output.text.length<=2000?<button type="button" style={control} onClick={()=>onUseTranslation(output.text,output.tag)}>Use translation in rehearsal</button>:<small>Review the translated text before using it elsewhere.</small>}</>}<button type="button" style={control} onClick={()=>{clear();setSource('');setConsent(false)}}>Clear text and translation</button><small>Manual translation only. No automatic microphone capture, live caption import, external posting or guaranteed support for every language.</small></section>
}
