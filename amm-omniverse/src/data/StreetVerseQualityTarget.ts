// Proposed engineering targets, not measured performance or a production certification.
export const STREETVERSE_QUALITY_TARGET = {
  version:'streetverse-quality-v1',
  ambition:'Cinematic living open world; original TRYAMM identity; device-adaptive quality',
  tiers:['geometry-proof','interactive-preview','playable-alpha','release-candidate'],
  profiles:{
    low:{targetFps:30,maxFrameP95Ms:50,maxPixelRatio:1.5,device:'Chromebook / mobile'},
    high:{targetFps:60,maxFrameP95Ms:25,maxPixelRatio:2,device:'capable desktop'}
  },
  requiredReleaseEvidence:[
    'rights-and-provenance','recognizable-district-reference-review','detailed-materials-and-lighting',
    'character-rig-and-animation','walk-drive-enter-exit','collision-and-navigation','npc-and-traffic',
    'mission-completion','one-hand-and-touch-access','device-performance','crash-recovery','founder-visual-review'
  ]
} as const
export type StreetVerseQualityGate=typeof STREETVERSE_QUALITY_TARGET.requiredReleaseEvidence[number]
// Evaluates evidence coverage only; trusted server/release review must validate evidence authenticity.
export function assessStreetVerseQuality(passed:readonly string[]){
 const missing=STREETVERSE_QUALITY_TARGET.requiredReleaseEvidence.filter(g=>!passed.includes(g))
 return {missing,evidenceCoverageComplete:missing.length===0,productionCertified:false as const,publishAuthority:false as const}
}
