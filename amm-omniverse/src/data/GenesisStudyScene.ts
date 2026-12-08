// Original conceptual learning scene, not a historical reconstruction or Scripture corpus.
export const GENESIS_STUDY_SCENE={
 id:'genesis-1-study',reference:'Genesis 1',truthLabel:'CONCEPTUAL SCRIPTURE STUDY — NOT A LITERAL OR SCIENTIFIC RECONSTRUCTION',
 stations:[
 {id:'light',label:'Light and darkness',z:-4,note:'Reflect on the passage’s description of light and darkness.'},
 {id:'land-water',label:'Land and water',z:-10,note:'Observe symbolic land and water shapes, then return to the source passage.'},
 {id:'living-world',label:'Living world',z:-16,note:'Reflect on living things and humanity’s responsibilities in the passage.'}
 ],
 bounds:{minZ:-18,maxZ:0},previewOnly:true,productionCertified:false,canCharge:false
} as const
export type GenesisStudyState={z:number;visited:string[]}
export const startGenesisStudy=():GenesisStudyState=>({z:0,visited:[]})
export function moveGenesisStudy(state:GenesisStudyState,step:1|-1):GenesisStudyState{
 if(step!==1&&step!==-1)throw Error('Invalid movement')
 return {...state,z:Math.max(GENESIS_STUDY_SCENE.bounds.minZ,Math.min(GENESIS_STUDY_SCENE.bounds.maxZ,state.z-step*2))}
}
export function nearbyGenesisStation(state:GenesisStudyState){
 return GENESIS_STUDY_SCENE.stations.find(s=>Math.abs(s.z-state.z)<=1)
}
export function inspectGenesisStation(state:GenesisStudyState):GenesisStudyState{
 const station=nearbyGenesisStation(state)
 if(!station)throw Error('Walk to a study station first')
 return state.visited.includes(station.id)?state:{...state,visited:[...state.visited,station.id]}
}
