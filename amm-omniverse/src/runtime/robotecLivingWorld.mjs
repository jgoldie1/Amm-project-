export const robotecWorld=Object.freeze({id:'robotec',parent:'holotech-city',status:'prototype-policy',physicalControl:false,integrations:['GameVerse','StreetVerse','All American University','HoloForge','AI Cafe','Stubbs Mobility']})
export const robotecMissions=Object.freeze(['assemble','calibrate','warehouse-sort','accessibility-assist','rescue-simulation','maintenance'])
export function newRobotecSession(){return {stage:0,energy:100,xp:0,completed:false}}
export function completeRobotecMission(s,mission){if(s.completed||robotecMissions[s.stage]!==mission||s.energy<10)return s;return {...s,stage:s.stage+1,energy:s.energy-10,xp:s.xp+25,completed:s.stage+1===robotecMissions.length}}
export function robotecView(request,{ar=false,vr=false,clearSpace=false}={}){return clearSpace&&request==='ar'&&ar?'ar-table':clearSpace&&request==='vr'&&vr?'vr-seated':'screen'}
