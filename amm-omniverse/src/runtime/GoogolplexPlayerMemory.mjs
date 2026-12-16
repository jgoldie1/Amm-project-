// Googolplex player memory: versioned local checkpoint, not a financial ledger.
export const GOOGOLPLEX_PLAYER_KEY='tryamm.googolplex.streetverse.player.v1'
export function readPlayerCheckpoint(storage){
 try{const value=JSON.parse(storage.getItem(GOOGOLPLEX_PLAYER_KEY)||'null');if(value?.version===1&&Number.isFinite(value.x)&&Number.isFinite(value.z))return value}catch{}
 return null
}
export function writePlayerCheckpoint(storage,x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false
 try{storage.setItem(GOOGOLPLEX_PLAYER_KEY,JSON.stringify({version:1,x,z,vehicle:false,updatedAt:new Date().toISOString()}));return true}catch{return false}
}
