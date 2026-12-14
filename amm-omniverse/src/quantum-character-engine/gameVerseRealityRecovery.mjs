// Cross-catalog XR recovery overlay: existing registries remain authoritative.
import {chooseNuMericaMode} from './numericaXR.mjs'
export const RECOVERY_TITLES=Object.freeze([
 Object.freeze({id:'pandemic',title:'Pandemic',status:'original-source-recovery-required',genre:'historical recovery'}),
 Object.freeze({id:'world-war-ii',title:'World War II',status:'original-source-recovery-required',genre:'historical adventure'}),
 Object.freeze({id:'last-green-dragon',title:'The Last Green Dragon',status:'original-source-recovery-required',genre:'cinematic martial arts'})
])
export const GREEN_DRAGON_GAME_STYLES=Object.freeze(['panther','leopard','boar','snake','mantis','crane','eagle','tiger','dragon'])
export function planGameReality({gameId,mode='screen',capabilities={},registryIds=[]}={}){
 if(typeof gameId!=='string'||!Array.isArray(registryIds)||(!registryIds.includes(gameId)&&!RECOVERY_TITLES.some(g=>g.id===gameId)))throw Error('Unknown game')
 const recovery=RECOVERY_TITLES.some(g=>g.id===gameId)
 return {gameId,display:chooseNuMericaMode(mode,capabilities),status:recovery?'source-recovery-required':'adapter-review-required',sourceRecovered:!recovery?null:false,playableVerified:false,publicationAuthorized:false,spendAuthorized:false}
}
