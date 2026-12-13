import {useEffect,useState} from 'react';
import QPHBeginnerClassroom from './QPHBeginnerClassroom';
import QPHCodeQuest from './QPHCodeQuest';
import QPHTeacherStudio from './QPHTeacherStudio';
import QuantumBrowserIDE from './QuantumBrowserIDE';
import QuantumHebrewKeyboard from './QuantumHebrewKeyboard';
import {VIBE_CODE_MISSIONS,reviewVibeCodeMission} from '../foundation/quantumVibeCodeAcademy';
import {buildWorkshopWebsite,reviewContributorReadiness,CONTRIBUTOR_REVIEW_CONTROLS,VIBE_MEMBERSHIPS,type WorkshopTheme} from '../foundation/vibeCodeStarterWorkshop';
const button={minHeight:48,padding:12,borderRadius:10,border:'1px solid #7494bb',background:'#142c49',color:'#fff',cursor:'pointer'} as const;
export default function VibeCodeAcademy(){
 const [title,setTitle]=useState('My first business');
 const [headline,setHeadline]=useState('Welcome to our business');
 const [description,setDescription]=useState('An original website built in the Vibe Code workshop.');
 const [services,setServices]=useState('Website design\nCreative services');
 const [theme,setTheme]=useState<WorkshopTheme>('ocean');
 const [html,setHtml]=useState('');
 const [url,setUrl]=useState('');
 const [error,setError]=useState('');
 const [reported,setReported]=useState<string[]>([]);
 const [missionId,setMissionId]=useState<string>('starter');
 const [revision,setRevision]=useState('');
 const [evidence,setEvidence]=useState<Record<string,string>>({});
 const [missionResult,setMissionResult]=useState<ReturnType<typeof reviewVibeCodeMission>|null>(null);
 const [missionError,setMissionError]=useState('');
 const mission=VIBE_CODE_MISSIONS.find(m=>m.id===missionId)!;
 const readiness=reviewContributorReadiness(reported);
 useEffect(()=>{if(!html){setUrl('');return}const u=URL.createObjectURL(new Blob([html],{type:'text/html'}));setUrl(u);return()=>URL.revokeObjectURL(u)},[html]);
 const build=()=>{try{setHtml(buildWorkshopWebsite({title,headline,description,services:services.split('\n').map(s=>s.trim()).filter(Boolean),theme}).html);setError('')}catch{setHtml('');setError('Complete the website fields and enter one to six service lines.')}};
 const review=()=>{try{setMissionResult(reviewVibeCodeMission({missionId,revision,contributorRef:'local-training-review',evidence:mission.checks.filter(c=>evidence[c]?.trim()).map(c=>({check:c,artifactRef:evidence[c].trim(),outcome:'pass'}))}));setMissionError('')}catch{setMissionResult(null);setMissionError('Use a 40-character commit SHA and distinct opaque artifact references.')}};
 return <main style={{minHeight:'100dvh',background:'#081727',color:'#f4f7ff',padding:16,fontFamily:'system-ui'}}>
 <div style={{maxWidth:900,margin:'auto',display:'grid',gap:24}}>
 <header><a href="/" style={{color:'#a8dcff'}}>Return home</a><h1>Quantum Vibe Code Army</h1><p>Learn, build, test and prepare original projects for independent review. Local training preview — no account enrollment or paid work is activated.</p></header>
 <QuantumHebrewKeyboard />
 <QPHCodeQuest />
 <a href="/streetverse?core=1&amp;character=jacobie&amp;world=greenville&amp;codequest=1" style={{...button,textDecoration:"none",display:"block"}}>Play StreetVerse campus Hebrew coding adventure</a>
 <details><summary style={{minHeight:48,cursor:'pointer'}}>Open Teacher Studio</summary><QPHTeacherStudio /></details>
 <QPHBeginnerClassroom />
 <QuantumBrowserIDE />
 <section aria-label="Starter website workshop" style={{display:'grid',gap:10}}>
 <h2>Build your first website</h2><p>Use your own business text. The generator creates a static HTML file with no scripts, tracking, external assets or forms.</p>
 <label htmlFor="vibe-title">Business title</label><input id="vibe-title" maxLength={80} value={title} onChange={e=>{setTitle(e.target.value);setHtml('')}}/>
 <label htmlFor="vibe-headline">Headline</label><input id="vibe-headline" maxLength={120} value={headline} onChange={e=>{setHeadline(e.target.value);setHtml('')}}/>
 <label htmlFor="vibe-description">Description</label><textarea id="vibe-description" maxLength={600} value={description} onChange={e=>{setDescription(e.target.value);setHtml('')}}/>
 <label htmlFor="vibe-services">Services (one per line)</label><textarea id="vibe-services" maxLength={726} value={services} onChange={e=>{setServices(e.target.value);setHtml('')}}/>
 <label htmlFor="vibe-theme">Color theme</label><select id="vibe-theme" value={theme} onChange={e=>{setTheme(e.target.value as WorkshopTheme);setHtml('')}}><option value="ocean">Ocean</option><option value="garden">Garden</option><option value="slate">Slate</option></select>
 <button type="button" style={button} onClick={build}>Build training website</button>
 {error&&<p role="alert">{error}</p>}
 {html&&<><p role="status">Local website generated. Not published.</p><iframe title="Training website preview" sandbox="" srcDoc={html} style={{width:'100%',height:340,border:0,background:'white'}}/>{url&&<a href={url} download="vibe-code-starter.html" style={{color:'#a8dcff'}}>Download training HTML</a>}</>}
 </section>
 <section aria-label="Developer mission review" style={{display:'grid',gap:10}}>
 <h2>Developer missions</h2><label htmlFor="vibe-mission">Mission</label><select id="vibe-mission" value={missionId} onChange={e=>{setMissionId(e.target.value);setEvidence({});setMissionResult(null)}}>{VIBE_CODE_MISSIONS.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select>
 <label htmlFor="vibe-revision">Project commit SHA</label><input id="vibe-revision" maxLength={40} value={revision} onChange={e=>{setRevision(e.target.value);setMissionResult(null)}}/>
 <p>Enter references to reported passing checks. Do not enter private documents or credentials. References are not independently verified.</p>
 {mission.checks.map(c=><div key={c} style={{display:'grid',gap:4}}><label htmlFor={'vibe-check-'+c}>{c}</label><input id={'vibe-check-'+c} maxLength={80} value={evidence[c]||''} onChange={e=>{setEvidence(old=>({...old,[c]:e.target.value}));setMissionResult(null)}}/></div>)}
 <button type="button" style={button} onClick={review}>Review mission evidence</button>{missionError&&<p role="alert">{missionError}</p>}{missionResult&&<p role="status">{missionResult.reportedPassed}/{missionResult.required} reported checks · {missionResult.disposition}. No credential or production access granted.</p>}
 </section>
 <section aria-label="Contributor readiness"><h2>Contributor protection checklist</h2><p>Self-reported preparation only. Independent approval is required even when complete.</p>
 {CONTRIBUTOR_REVIEW_CONTROLS.map(c=><label key={c} style={{display:'flex',alignItems:'center',gap:10,minHeight:48}}><input type="checkbox" checked={reported.includes(c)} onChange={e=>setReported(old=>e.target.checked?[...old,c]:old.filter(x=>x!==c))}/>{c.replaceAll('-',' ')}</label>)}
 <p role="status">{readiness.reportedComplete}/{readiness.required} reported controls · {readiness.disposition}</p><p>Production access, payments and billing remain disabled.</p></section>
 <section aria-label="Proposed memberships"><h2>Proposed memberships</h2>{VIBE_MEMBERSHIPS.map(p=><p key={p.id}>{p.title}: {p.monthlyCents?'$'+p.monthlyCents/100+'/month':'Free'}</p>)}<p>Illustrative prices; enrollment and computing allowances are not active.</p></section>
 </div></main>;
}
