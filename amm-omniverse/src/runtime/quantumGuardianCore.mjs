import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex');
const validId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,96}$/.test(x);
export function auditControls(controls){
 if(!Array.isArray(controls)||controls.length>10000)throw Error('invalid_controls');
 const seen=new Set(),findings=[];
 for(const c of controls){
 if(!c||!validId(c.id)||seen.has(c.id))throw Error('invalid_or_duplicate_control');seen.add(c.id);
 for(const [ok,kind] of [[typeof c.label==='string'&&c.label.trim(),'missing_accessible_label'],[c.bound===true,'unbound_control'],[c.keyboard===true,'keyboard_unverified'],[Number.isFinite(c.width)&&Number.isFinite(c.height)&&c.width>=44&&c.height>=44,'small_touch_target'],[c.obscured===false,'obstruction_unverified']])if(!ok)findings.push({id:c.id,kind});
 }
 return {count:controls.length,findings,pass:controls.length>0&&!findings.length,browserCertified:false};
}
export function auditRoutes(routes){
 if(!Array.isArray(routes)||routes.length>10000)throw Error('invalid_routes');
 const seen=new Set(),findings=[];
 for(const r of routes){if(!r||!validId(r.id)||seen.has(r.id))throw Error('invalid_route');seen.add(r.id);
 if(typeof r.path!=='string'||!/^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(r.path))findings.push({id:r.id,kind:'invalid_internal_path'});
 if(r.status!==200)if(r.expectedStatus!==401&&r.expectedStatus!==403||r.status!==r.expectedStatus)findings.push({id:r.id,kind:'unexpected_status'});
 if(r.destinationVerified!==true)findings.push({id:r.id,kind:'destination_unverified'});
 }return {count:routes.length,findings,pass:routes.length>0&&!findings.length};
}
export function compareRgba(a,b,{width,height,tolerance=8,maxChangedRatio=.01}={}){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>16000000||!(a instanceof Uint8Array)||!(b instanceof Uint8Array)||a.length!==width*height*4||b.length!==a.length||!Number.isFinite(tolerance)||tolerance<0||tolerance>255||!Number.isFinite(maxChangedRatio)||maxChangedRatio<0||maxChangedRatio>1)throw Error('invalid_visual_input');
 let changed=0;for(let i=0;i<a.length;i+=4)if([0,1,2,3].some(k=>Math.abs(a[i+k]-b[i+k])>tolerance))changed++;
 return {pixels:width*height,changed,ratio:changed/(width*height),pass:changed/(width*height)<=maxChangedRatio,baselineSha256:sha(a),actualSha256:sha(b)};
}
export function auditPerformance(samples,budget){
 if(!Array.isArray(samples)||!samples.length||samples.length>100000||!Number.isFinite(budget)||budget<=0||!samples.every(x=>Number.isFinite(x)&&x>=0))throw Error('invalid_performance_samples');
 const sorted=[...samples].sort((a,b)=>a-b),p95=sorted[Math.ceil(sorted.length*.95)-1];
 return {count:sorted.length,p95,budget,pass:p95<=budget};
}
export function sealExport(files){
 if(!Array.isArray(files)||!files.length||files.length>1000)throw Error('invalid_export');
 const names=new Set();let total=0;const entries=files.map(f=>{
 if(!f||!validId(f.id)||names.has(f.id)||!Buffer.isBuffer(f.bytes)||(total+=f.bytes.length)>128*1024*1024)throw Error('invalid_export_entry');names.add(f.id);return {id:f.id,bytes:f.bytes.length,sha256:sha(f.bytes)};
 }).sort((a,b)=>a.id.localeCompare(b.id));
 return {entries,sha256:sha(JSON.stringify(entries)),authenticated:false};
}
export function verifyExport(manifest,files){try{const current=sealExport(files);return current.sha256===manifest?.sha256&&JSON.stringify(current.entries)===JSON.stringify(manifest.entries);}catch{return false;}}
export function recoveryDecision({current,previous,expectedSha256,scopeApproved=false}={}){
 if(!Buffer.isBuffer(current)||!Buffer.isBuffer(previous)||!(/^[a-f0-9]{64}$/).test(expectedSha256||''))throw Error('invalid_recovery');
 if(sha(current)===expectedSha256)return {status:'healthy',writeAuthorized:false};
 if(sha(previous)!==expectedSha256||scopeApproved!==true)return {status:'blocked',writeAuthorized:false};
 return {status:'verified_restore_candidate',bytes:Buffer.from(previous),writeAuthorized:false};
}
export function releaseDecision(evidence){
 const required=['browser','security','authorization','ledger','accessibility','performance','recovery','exportIntegrity'];
 const missing=required.filter(k=>evidence?.[k]!==true);
 return {missing,eligibleForHumanReview:!missing.length,deploymentAuthorized:false,quantumHardwareUsed:false};
}
