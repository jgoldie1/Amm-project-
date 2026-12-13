import {useEffect,useState} from 'react';
import {renderEffectPreview,type PreviewEffect} from '../lib/music/effect-preview.mjs';
const effects:PreviewEffect[]=['reverb','delay','chorus','flanger','phaser','distortion','eq'];
export default function AniyahEffectPreview({bpm,genre}:{bpm:number;genre:string}){
 const [type,setType]=useState<PreviewEffect>('reverb');
 const [strength,setStrength]=useState(.3);
 const [result,setResult]=useState<ReturnType<typeof renderEffectPreview>|null>(null);
 const [urls,setUrls]=useState<{dry:string;wet:string}|null>(null);
 const [error,setError]=useState('');
 useEffect(()=>{
  if(!result){setUrls(null);return}
  const dry=URL.createObjectURL(new Blob([result.dryWav],{type:'audio/wav'}));
  const wet=URL.createObjectURL(new Blob([result.wetWav],{type:'audio/wav'}));
  setUrls({dry,wet});
  return ()=>{URL.revokeObjectURL(dry);URL.revokeObjectURL(wet)};
 },[result]);
 useEffect(()=>{setResult(null);setError('')},[bpm,genre,type,strength]);
 const render=()=>{try{setResult(renderEffectPreview({bpm,genre,type,strength}));setError('')}catch{setResult(null);setError('Preview could not render. Check the tempo and effect settings.')}};
 return <section aria-label="Quantum Audio Effects" style={{display:'grid',gap:12,marginTop:24,padding:16,border:'1px solid currentColor',borderRadius:12}}>
  <h2>Quantum Audio Effects</h2>
  <p>Compare an original two-bar instrumental before and after an effect. Offline preview only; not a microphone effect or mastering-grade plugin. Both versions use the same peak-protection gain. Start playback at a comfortable volume.</p>
  <label htmlFor="aniyah-effect-type">Audio effect</label>
  <select id="aniyah-effect-type" style={{minHeight:48}} value={type} onChange={e=>setType(e.target.value as PreviewEffect)}>{effects.map(effect=><option key={effect} value={effect}>{effect==='eq'?'Equalizer':effect[0].toUpperCase()+effect.slice(1)}</option>)}</select>
  <label htmlFor="aniyah-effect-strength">Effect strength: {Math.round(strength*100)}%</label>
  <input id="aniyah-effect-strength" type="range" min={0} max={1} step={.05} value={strength} onChange={e=>setStrength(Number(e.target.value))}/>
  <button type="button" style={{minHeight:48}} onClick={render}>Render effect comparison</button>
  {error&&<p role="alert">{error}</p>}
  {result&&urls&&<div style={{display:'grid',gap:8}}>
   <p role="status">Dry and processed WAV ready · {result.durationSeconds.toFixed(2)} seconds</p>
   <h3>Dry original</h3><audio aria-label="Dry original" controls preload="metadata" src={urls.dry} style={{width:'100%'}} onPlay={e=>{e.currentTarget.parentElement?.querySelectorAll('audio').forEach(a=>{if(a!==e.currentTarget)a.pause()})}}/><a href={urls.dry} download="aniyah-dry-preview.wav">Download dry WAV</a>
   <h3>Processed preview</h3><audio aria-label="Processed preview" controls preload="metadata" src={urls.wet} style={{width:'100%'}} onPlay={e=>{e.currentTarget.parentElement?.querySelectorAll('audio').forEach(a=>{if(a!==e.currentTarget)a.pause()})}}/><a href={urls.wet} download="aniyah-effect-preview.wav">Download processed WAV</a>
   <button type="button" style={{minHeight:48}} onClick={()=>setResult(null)}>Clear comparison</button>
  </div>}
 </section>;
}
