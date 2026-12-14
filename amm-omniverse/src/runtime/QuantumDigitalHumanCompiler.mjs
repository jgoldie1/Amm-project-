// Original TRYAMM package compiler. No renderer or medical certification.
import {inspectRig,rigVaultRecord} from './QuantumUniversalRig.mjs'
import {createLivingState} from './QuantumLivingHumanState.mjs'
import {preparePerformance} from './QuantumHumanPerformance.mjs'
import {inspectRigBudget} from './QuantumAutonomousRig.mjs'
export function compileDigitalHuman({manifest,asset,state={},performances=[],measurements,limits}){
 const rig=inspectRig(manifest)
 const provenance=rigVaultRecord(asset)
 if(provenance.id!==rig.id)throw Error('Asset identity mismatch')
 const living=createLivingState(rig.id,state)
 const budget=inspectRigBudget(measurements,limits)
 const clips=rig.ready?performances.map(p=>preparePerformance({...p,id:rig.id,targetJoints:rig.joints})):[]
 const blockers=[]
 if(!rig.ready)blockers.push('rig-incompatible')
 if(!budget.withinBudget)blockers.push('resource-budget')
 blockers.push('rights-review','visual-calibration','renderer-acceptance')
 return {schema:1,id:rig.id,rig,provenance,living,budget,clips,blockers,packageReady:rig.ready&&budget.withinBudget,releaseReady:false}
}
export function captureRequirements({consent=false,mode,provider}){
 if(!['body','face','dance'].includes(mode))throw Error('Unknown capture mode')
 return {mode,provider:typeof provider==='string'?provider:null,allowed:consent===true,deviceConnected:false,captureImplemented:false}
}
export function performanceCatalogEntry({id,title,asset,permission}){
 if(typeof id!=='string'||!id.trim()||typeof title!=='string'||!title.trim())throw Error('Invalid catalog entry')
 return {id,title,asset:rigVaultRecord(asset),permission:permission===true,publicationReady:false}
}
export function stageRequirements({display,calibrated=false}){
 if(!['screen','webxr','external-holographic'].includes(display))throw Error('Unknown display')
 return {display,calibrated:calibrated===true,hardwareVerified:false,releaseReady:false}
}
export function appearanceControls({ageBlend=0}={}){
 if(!Number.isFinite(ageBlend)||ageBlend<0||ageBlend>1)throw Error('Invalid appearance blend')
 return {ageBlend,requiresAuthoredMorph:true,visualCertified:false}
}
