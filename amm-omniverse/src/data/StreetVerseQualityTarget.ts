// Target, not a claim of measured equivalence to or superiority over another game.
export const STREETVERSE_QUALITY_TARGET = {
  version:'streetverse-quality-v3',
  ambition:'Exceed the premium AAA open-world benchmark represented by GTA VI in selected immersive-action experiences, while preserving original TRYAMM identity and device-adaptive play.',
  tiers:['geometry-proof','interactive-preview','playable-alpha','release-candidate'],
  profiles:{
    low:{targetFps:30,maxFrameP95Ms:50,maxPixelRatio:1.5,device:'Chromebook / mobile'},
    high:{targetFps:60,maxFrameP95Ms:25,maxPixelRatio:2,device:'capable desktop'}
  },
  experienceRequirements:{
    architecture:'Recognizable streets, varied architecture, original high-detail PBR materials, enterable authorized or clearly fictional interiors, believable lighting, weather and reflections.',
    characters:'Consistent proportions, expressive faces, IK, locomotion blends, interaction alignment, wardrobe, crowd variation and animation transitions.',
    action:'Responsive walking, sprinting, jumping, parkour, swimming, driving, entering and exiting, contextual interactions, cinematic camera transitions and non-graphic action missions.',
    physics:'Stable vehicle handling, grounded movement, swept collision, navigation, object response and verified player recovery.',
    livingWorld:'Persistent NPC schedules, traffic, dynamic events, sports, businesses, jobs, missions and consequences.',
    immersion:'Spatial sound, environmental audio, dynamic lighting, first and third person cameras, optional AR/VR and holographic overlays on supported devices.',
    continuity:'Save/reload restores verified state; seamless district streaming and safe fallbacks.',
    differentiation:'CrossVerse creator tools, business twins, accessible one-hand controls and integrated holographic experiences.'
  },
  quantumExperience:{
    meaning:'First-party parallel construction, incremental builds, reusable scene state, deterministic verification and adaptive rendering; not a quantum computer or physical hologram claim.',
    sharedExperienceSurfaces:['StreetVerse','SportVerse','FaithVerse','HoloLab','HoloHuman','Holo LIVE','HoloMusic','CrossVerse','TRYAMM business twins','education','Time Machine World Foundry','Faith Chrono','Quantum Historical Internet'],
    presentationModes:['screen-3d','immersive-vr','immersive-ar','mixed-reality'],
    sharedSceneContract:'Same versioned scene assets and authorized world identity across presentations; presentation cannot grant commerce, security or publication authority.',
    headsetComfort:'Explicit user gesture, stationary inspection first, accessible alternatives, opt-in comfort locomotion, restore standard view on denial or exit.',
    releasePolicy:'Certify each presentation independently; never advertise physical headset, room anchors, spatial persistence, or passthrough as tested from a simulated browser result.'
  },
  benchmarkPolicy:{
    comparisonRequires:'Reproducible side-by-side gameplay tasks and same-device measurements where feasible; independent human review of visual fidelity, responsiveness and immersion.',
    noUnverifiedSuperiorityClaims:true,
    noCopiedGameAssets:true,
    noTradeoffThatBlocksAccessiblePlay:true
  },
  requiredReleaseEvidence:[
    'rights-and-provenance','recognizable-district-reference-review','detailed-materials-and-lighting',
    'character-rig-and-animation','walk-drive-enter-exit','collision-and-navigation','npc-and-traffic',
    'mission-completion','one-hand-and-touch-access','device-performance','crash-recovery','founder-visual-review',
    'action-input-response','parkour-and-movement','vehicle-physics','cinematic-camera-transitions',
    'environmental-audio','persistent-world-state','streaming-and-memory-budget','interior-interactions',
    'immersive-action-playtest','comparative-quality-review'
  ]
} as const
export type StreetVerseQualityGate=typeof STREETVERSE_QUALITY_TARGET.requiredReleaseEvidence[number]
// Coverage is not proof authenticity. Client reports never authorize a release.
export function assessStreetVerseQuality(passed:readonly string[]){
 const missing=STREETVERSE_QUALITY_TARGET.requiredReleaseEvidence.filter(g=>!passed.includes(g))
 return {missing,evidenceCoverageComplete:missing.length===0,productionCertified:false as const,publishAuthority:false as const}
}
export const GEOMETRY_PROOF_QUALITY = {
  targetVersion:STREETVERSE_QUALITY_TARGET.version,
  achievedTier:'geometry-proof',
  immersiveActionVerified:false,
  comparableAAAQualityVerified:false,
  productionCertified:false,
  publishAuthority:false
} as const
export function assertGeometryProofQuality(value:unknown){
 if(!value||typeof value!=='object')throw Error('Missing geometry quality classification')
 const v=value as Record<string,unknown>
 for(const [key,expected] of Object.entries(GEOMETRY_PROOF_QUALITY)){
  if(v[key]!==expected)throw Error('Invalid geometry quality classification: '+key)
 }
 return GEOMETRY_PROOF_QUALITY
}

export const XR_QUALITY_GATES={
 'immersive-vr':['real-headset-rendering','session-exit-recovery','comfort-and-motion-review','controller-or-accessible-input','device-performance'],
 'immersive-ar':['real-device-ar-rendering','permission-denial-recovery','spatial-scale-review','session-exit-recovery','device-performance'],
 'mixed-reality':['real-device-passthrough','spatial-anchor-accuracy','occlusion-and-room-safety','privacy-review','comfort-and-motion-review','session-exit-recovery','device-performance']
} as const
export function assessXRQuality(mode:keyof typeof XR_QUALITY_GATES,passed:readonly string[]){
 const missing=XR_QUALITY_GATES[mode].filter(g=>!passed.includes(g))
 return {mode,missing,evidenceCoverageComplete:missing.length===0,productionCertified:false as const,publishAuthority:false as const}
}

export const CHRONO_QUALITY_GATES=[
 'era-and-source-provenance','historical-uncertainty-labels','period-appropriate-assets',
 'archive-rights-review','timeline-state-isolation','return-portal-recovery',
 'historical-versus-fictional-separation','accessible-immersive-playtest'
] as const
export function assessChronoQuality(passed:readonly string[]){
 const missing=CHRONO_QUALITY_GATES.filter(g=>!passed.includes(g))
 return {missing,evidenceCoverageComplete:missing.length===0,productionCertified:false as const,publishAuthority:false as const}
}
