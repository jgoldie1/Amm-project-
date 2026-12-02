export const footballModes=Object.freeze(['traditional','holographic'])
export const careerStages=Object.freeze(['locker-room','pregame','match','halftime','postgame','interview','press-conference','brand-negotiation','career-review'])
export function createFootballCareer(mode='traditional'){
 if(!footballModes.includes(mode))throw Error('Unknown mode')
 return {mode,stage:0,form:'athlete',energy:100,completed:false}
}
export function shiftMascot(state,team,{ranked=false}={}){
 if(state.mode!=='holographic'||state.completed||careerStages[state.stage]!=='match'||state.energy<25||!team?.approvedMascotId)return state
 if(typeof team.approvedMascotId!=='string'||!team.approvedMascotId.trim())return state
 return {...state,form:state.form==='athlete'?team.approvedMascotId:'athlete',energy:state.form==='athlete'?state.energy-25:state.energy,competitiveBonus:0}
}
export function advanceCareer(state){
 if(state.completed)return state
 return {...state,stage:Math.min(state.stage+1,careerStages.length-1),form:'athlete',completed:state.stage===careerStages.length-1}
}
export function previewBrandOffer({brand,amount,deliverables}={}){
 if(typeof brand!=='string'||!brand.trim()||!Number.isSafeInteger(amount)||amount<0||!Array.isArray(deliverables)||!deliverables.length||deliverables.some(d=>typeof d!=='string'||!d.trim()))throw Error('Invalid offer')
 return {brand,amount,deliverables:[...deliverables],currency:'GAME_POINTS',status:'fictional-preview',payable:false}
}
export function immersiveFootballMode(request,{ar=false,vr=false,clearSpace=false}={}){
 if(request==='ar'&&ar&&clearSpace)return 'ar-table'
 if(request==='vr'&&vr&&clearSpace)return 'vr-seated'
 return 'screen'
}
