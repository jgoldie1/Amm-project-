import {createHash} from 'node:crypto';
import {arena} from './soulAscensionArena.mjs';
import {buildStudioProduction,podcastPlan,holoAdPlacement,virtualRiserCue} from './soulAscensionStudioOS.mjs';
const digest=b=>createHash('sha256').update(b).digest('hex');
const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,96}$/.test(v);
export function forgeStudioSet({studioId,program}={}){
 const plan=buildStudioProduction({studioId,program});
 const objects=[{id:'floor',position:[0,-.1,0],size:[32,.2,24],color:'#100c28'},...arena.zones.map(z=>({id:z.id,position:[z.x,.05,z.z],size:[z.width,.1,z.depth],color:'#382451'})),...plan.platforms.map(p=>({id:p.id,position:[p.x,p.height/2,p.z],size:[p.width,p.height,p.depth],color:'#7354a1'}))];
 return {studioId,objects,crowd:plan.crowd,cameras:plan.cues,sha256:digest(JSON.stringify(objects)),renderVerified:false};
}
export function compileStudioTimeline({studioId,program,bpm=112,fps=30,ads=[],risers=[]}={}){
 if(!Number.isFinite(bpm)||bpm<40||bpm>240||![24,25,30,60].includes(fps)||!Array.isArray(ads)||ads.length>32||!Array.isArray(risers)||risers.length>32)throw Error('invalid_timeline');
 const p=buildStudioProduction({studioId,program}),frames=p.durationSeconds*fps;
 const cues=p.cues.map(c=>({...c,frame:c.at*fps,beat:c.at*bpm/60,kind:'camera'}));
 for(const [items,validate,kind] of [[ads,holoAdPlacement,'ad'],[risers,virtualRiserCue,'riser']]){
 for(const entry of items){const data=validate(entry);if(kind==='ad'&&!data.eligibleForReview)throw Error('unverified_ad');if(!Number.isFinite(entry.at)||entry.at<0||entry.at+data.seconds>p.durationSeconds)throw Error('cue_outside_program');cues.push({kind,frame:Math.round(entry.at*fps),data});}
 }
 cues.sort((a,b)=>a.frame-b.frame);
 return {studioId,fps,bpm,frames,cues,liveStarted:false,renderVerified:false};
}
export function studioRightsReview({assetId,evidence={}}={}){
 if(!id(assetId))throw Error('invalid_asset');
 const required=['ownership','music','choreography','recording','likeness','distribution'];
 const missing=required.filter(k=>evidence[k]!==true);
 return {assetId,missing,eligibleForHumanReview:missing.length===0,publicationAuthorized:false};
}
export function createVaultReceipt({tenantId,assetId,bytes,revision=1}={}){
 if(!id(tenantId)||!id(assetId)||!Buffer.isBuffer(bytes)||bytes.length<1||bytes.length>64*1024*1024||!Number.isInteger(revision)||revision<1)throw Error('invalid_vault_asset');
 return {tenantId,assetId,revision,bytes:bytes.length,sha256:digest(bytes),persisted:false};
}
export function verifyVaultReceipt(receipt,bytes,{tenantId,assetId}={}){
 return Boolean(id(tenantId)&&id(assetId)&&receipt?.tenantId===tenantId&&receipt.assetId===assetId&&Buffer.isBuffer(bytes)&&receipt.bytes===bytes.length&&receipt.sha256===digest(bytes));
}
export function compilePodcastProduction(options){const p=podcastPlan(options);return {...p,audioFormat:{sampleRate:48000,channels:2},deliverables:['master-audio','video-master','transcript-review','reel-selection'],exported:false};}
export const studioCapabilities=Object.freeze(['set-forger','camera-director','crowd-planner','virtual-riser','timeline-sync','lighting-cues','podcast-planner','advertising-planner','rights-review','vault-integrity','license-manifest','super-regression']);
