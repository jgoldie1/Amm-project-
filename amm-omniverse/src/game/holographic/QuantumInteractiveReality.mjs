// Original interactive television / arcade scoring kernel. Local simulation only.
export const REALITY_MODES={
 'quantum-tag':{title:'Quantum Tag',objective:'Tag shifting phase signals',durationMs:45000},
 'gremlin-chaos':{title:'Mischievous Gremlin — Creature Chaos',objective:'Contain playful creature disturbances',durationMs:45000},
 'specter-response':{title:'Specter Response',objective:'Scan and contain fictional anomalies',durationMs:45000}
}
export const REALITY_INPUTS=['touch','keyboard','gamepad','screen-pointer','xr-controller'] 
export const REALITY_RELEASE={previewOnly:true,rankedAuthority:false,realMoney:false,remoteMultiplayer:false,hardwareCertified:false,originalMediaOnly:true}
const templates=[
 {id:'signal-1',opensMs:0,closesMs:15000,x:.25,y:.3,value:1},
 {id:'signal-2',opensMs:2000,closesMs:17000,x:.72,y:.35,value:2},
 {id:'signal-3',opensMs:6000,closesMs:24000,x:.48,y:.68,value:3},
 {id:'signal-4',opensMs:14000,closesMs:33000,x:.24,y:.68,value:2},
 {id:'signal-5',opensMs:24000,closesMs:45000,x:.76,y:.65,value:3}
]
export function beginRealityRound(mode,now){
 if(!Object.hasOwn(REALITY_MODES,mode)||!Number.isFinite(now)||now<0)throw Error('Invalid round')
 return {mode,startedAt:now,lastAt:now,score:0,tagged:[],finished:false,branch:null,...REALITY_RELEASE}
}
export function activeRealityTargets(state,now){
 if(!state||state.finished||!Number.isFinite(now)||now<state.lastAt)return []
 const elapsed=now-state.startedAt
 return templates.filter(t=>elapsed>=t.opensMs&&elapsed<t.closesMs&&!state.tagged.includes(t.id)).map(t=>({...t}))
}
export function advanceRealityRound(state,now){
 if(!Number.isFinite(now)||now<state.lastAt)return state
 if(state.finished)return state
 const finished=now-state.startedAt>=REALITY_MODES[state.mode].durationMs
 return {...state,lastAt:now,finished,branch:finished?(state.score>=8?'rescue-success':'training-retry'):null}
}
export function tagRealityTarget(state,{id,input,now}){
 if(!REALITY_INPUTS.includes(input)||!Number.isFinite(now)||now<state.lastAt||state.finished)return state
 const next=advanceRealityRound(state,now)
 const target=activeRealityTargets(next,now).find(t=>t.id===id)
 if(!target)return next
 return {...next,tagged:[...next.tagged,id],score:next.score+target.value}
}
