import {createFamilyWorld} from './StreetVerseFamilyAvatarNetwork.mjs';
export const NIKKI_LOGISTICS=Object.freeze({id:'nikki-logistics',name:'Nikki Francis Logistics',owner:'Nikki Francis',city:'Detroit',region:'Michigan',fictional:true});
const LOGISTICS_ZONES=Object.freeze([{id:'receiving',x:0,z:0,w:34,d:20},{id:'inventory',x:55,z:0,w:30,d:20},{id:'packing',x:55,z:45,w:30,d:20},{id:'dispatch',x:0,z:40,w:26,d:18},{id:'delivery',x:-45,z:40,w:20,d:16}].map(Object.freeze));
const LOGISTICS_GOALS=Object.freeze(LOGISTICS_ZONES.map(z=>z.id));
export const ISAIAH_TV=Object.freeze({id:'isaiah-tv',name:'Isaiah AI TV',owner:'Isaiah',fictional:true});
const TV_ZONES=Object.freeze([{id:'newsroom',x:0,z:0,w:34,d:20},{id:'production',x:55,z:0,w:30,d:20},{id:'starverse',x:55,z:45,w:30,d:20},{id:'broadcast',x:0,z:40,w:26,d:18},{id:'sports-media',x:-45,z:40,w:20,d:16}].map(Object.freeze));
export const ENTERPRISE_PREVIEWS=Object.freeze([{"id":"jacobie-college","name":"Jacobie Visions","owner":"Jacobie","missions":["orientation","design-lab","internship","client-project","capstone"]},{"id":"lateasia-beauty","name":"LaTeasia BeautyVerse","owner":"LaTeasia","missions":["salon-consultation","beauty-studio","product-display","creator-campaign","salon-management"]},{"id":"tasha-enterprise","name":"Tasha Ash business preview","owner":"Tasha Ash","missions":["business-planning","service-catalog","customer-care","beauty-event","project-review"]},{"id":"raymond-financial","name":"Raymond Jarreau Financial Solutions","owner":"Raymond Jarreau","missions":["financial-literacy","insurance-basics","retirement-education","legacy-planning","omnicare-navigation"]},{"id":"tryamm-founder","name":"TRYAMM Business Command Center","owner":"TRYAMM","missions":["business-plan","funding-readiness","compliance-review","customer-contract","launch-review"]}].map(e=>Object.freeze({...e,missions:Object.freeze(e.missions),fictional:true})));
export const ROLES=Object.freeze(['broadcaster','musician','athlete']);
const goals={broadcaster:['campus','studio','gym'],musician:['campus','soccer','studio'],athlete:['campus','track','gym']};
export function startReality(worldId='belleville-family',role='athlete'){
 if(!ROLES.includes(role))throw Error('Unknown role');
 if(worldId===NIKKI_LOGISTICS.id)return {worldId,role:'logistics-owner',company:NIKKI_LOGISTICS,zones:structuredClone(LOGISTICS_ZONES),position:{x:0,z:-12},completed:[],xp:0,fictionalCredits:0};
 if(worldId===ISAIAH_TV.id)return {worldId,role:'media-owner',company:ISAIAH_TV,zones:structuredClone(TV_ZONES),position:{x:0,z:-12},completed:[],xp:0,fictionalCredits:0};
 const enterprise=ENTERPRISE_PREVIEWS.find(e=>e.id===worldId);
 if(enterprise)return {worldId,role:'enterprise-owner',company:enterprise,zones:LOGISTICS_ZONES.map((z,i)=>({...z,id:enterprise.missions[i]})),position:{x:0,z:-12},completed:[],xp:0,fictionalCredits:0};
 const {world}=createFamilyWorld(worldId);
 return {worldId,role,zones:world.zones,position:{x:0,z:-12},completed:[],xp:0};
}
export function campusWalls(zones){
 return zones.filter(z=>!['track','soccer','park'].includes(z.id)).flatMap(z=>{
 const half=(z.w-4)/2;
 return [{x:z.x,z:z.z+z.d/2,w:z.w,d:.35},{x:z.x-z.w/2,z:z.z,w:.35,d:z.d},{x:z.x+z.w/2,z:z.z,w:.35,d:z.d},{x:z.x-(z.w+4)/4,z:z.z-z.d/2,w:half,d:.35},{x:z.x+(z.w+4)/4,z:z.z-z.d/2,w:half,d:.35}];
 });
}
export function moveReality(state,dx,dz){
 if(!Number.isFinite(dx)||!Number.isFinite(dz))throw Error('Invalid movement');
 const length=Math.hypot(dx,dz),scale=length>3?3/length:1;
 const walls=campusWalls(state.zones),steps=Math.max(1,Math.ceil(Math.min(length,3)/.15));
 let {x,z}=state.position;
 const clear=(a,b)=>!walls.some(w=>Math.abs(a-w.x)<w.w/2+.42&&Math.abs(b-w.z)<w.d/2+.42);
 const bound=v=>Math.max(-85,Math.min(85,v));
 for(let i=0;i<steps;i++){
 const nx=bound(x+dx*scale/steps),nz=bound(z+dz*scale/steps);
 if(clear(nx,nz)){x=nx;z=nz;}else{break;}
 }
 return {...state,position:{x,z}};
}
export function nextGoal(state){return (state.worldId===NIKKI_LOGISTICS.id?LOGISTICS_GOALS:state.worldId===ISAIAH_TV.id?TV_ZONES.map(z=>z.id):state.role==='enterprise-owner'?state.company.missions:goals[state.role]).find(id=>!state.completed.includes(id))||null}
export function completeRealityGoal(state){
 const id=nextGoal(state);if(!id)return state;
 const zone=state.zones.find(z=>z.id===id);
 if(!zone||Math.abs(state.position.x-zone.x)>zone.w/2||Math.abs(state.position.z-zone.z)>zone.d/2)return state;
 return {...state,completed:[...state.completed,id],xp:state.xp+25,...(state.company?{fictionalCredits:state.fictionalCredits+(state.completed.length+1===state.zones.length?100:0)}:{})};
}
